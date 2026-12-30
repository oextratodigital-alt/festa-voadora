// Servidor da Festa Voadora (Cloudflare Workers). Só ele libera convites:
// confere o pagamento na InfinitePay e assina o convite com uma chave que nunca sai daqui.
// Do pedido guarda só número, resumo criptográfico e situação. O convite pago fica cifrado com uma
// chave tirada do próprio link e é apagado 30 dias depois da festa.
import { DurableObject } from 'cloudflare:workers';
import { decodifica, valida, distancia } from './regras.js';

const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const txt = s => new TextEncoder().encode(s);
const ALG = { name: 'ECDSA', namedCurve: 'P-256' }, ASS = { name: 'ECDSA', hash: 'SHA-256' };
const DIA = 864e5, CORRECOES = 5, LETRAS = '23456789abcdefghijkmnpqrstuvwxyz'; // 32 letras, sem as que confundem

export class Loja extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS pedidos(id TEXT PRIMARY KEY, criado INTEGER, resumo TEXT, preco INTEGER, pago INTEGER DEFAULT 0, tx TEXT UNIQUE, correcoes INTEGER DEFAULT 0, nome_mudou INTEGER DEFAULT 0)`);
    this.sql.exec('CREATE TABLE IF NOT EXISTS convites(busca TEXT PRIMARY KEY, dado BLOB, expira INTEGER)');
    // de qual link de divulgação veio cada visita e pedido; só contagem, nada sobre a pessoa
    this.sql.exec('CREATE TABLE IF NOT EXISTS visitas(dia TEXT, de TEXT, n INTEGER, PRIMARY KEY(dia,de))');
    this.sql.exec('CREATE TABLE IF NOT EXISTS origens(id TEXT PRIMARY KEY, de TEXT)');
    this.vezes = new Map();
    ctx.blockConcurrencyWhile(async () => {
      let k = await ctx.storage.get('chave');
      if (!k) {
        const par = await crypto.subtle.generateKey(ALG, true, ['sign', 'verify']);
        k = { priv: await crypto.subtle.exportKey('jwk', par.privateKey), pub: await crypto.subtle.exportKey('jwk', par.publicKey) };
        await ctx.storage.put('chave', k);
      }
      let g = await ctx.storage.get('segredo');
      if (!g) { g = crypto.getRandomValues(new Uint8Array(32)); await ctx.storage.put('segredo', g); }
      this.segredo = await crypto.subtle.importKey('raw', g, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      this.pub = { kty: 'EC', crv: 'P-256', x: k.pub.x, y: k.pub.y };
      this.kPriv = await crypto.subtle.importKey('jwk', k.priv, ALG, false, ['sign']);
      this.kPub = await crypto.subtle.importKey('jwk', this.pub, ALG, false, ['verify']);
    });
  }
  // no máximo `max` chamadas por hora para cada origem
  limite(quem, max) {
    const h = Math.floor(Date.now() / 36e5), k = quem + '|' + h;
    if (this.vezes.size > 5000) this.vezes.clear();
    const n = (this.vezes.get(k) || 0) + 1; this.vezes.set(k, n); return n <= max;
  }
  // link curto: o código do pedido é sempre o mesmo, então a correção aparece no link já enviado
  async guarda(id, c, v) {
    const expira = Math.min(Date.parse(decodifica(c).data) + 30 * DIA, Date.now() + 730 * DIA);
    if (!(expira > Date.now())) return;
    const m = new Uint8Array(await crypto.subtle.sign('HMAC', this.segredo, txt('link|' + id))), cod = [...m.slice(0, 10)].map(b => LETRAS[b & 31]).join('');
    const iv = crypto.getRandomValues(new Uint8Array(12)), cifra = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await this.cofre(cod, 'encrypt'), txt(v)));
    const dado = new Uint8Array(12 + cifra.length); dado.set(iv); dado.set(cifra, 12);
    this.sql.exec('INSERT OR REPLACE INTO convites VALUES(?,?,?)', await this.resumo('busca', cod), dado.buffer, expira);
    if (!await this.ctx.storage.getAlarm()) await this.ctx.storage.setAlarm(Date.now() + DIA);
    return cod;
  }
  async cofre(cod, uso) { return crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', txt('cofre|' + cod)), 'AES-GCM', false, [uso]); }
  async ver(cod, ip) {
    const k = 'erros' + ip + '|' + Math.floor(Date.now() / 36e5);
    if (this.vezes.get(k) > 60) return null; // chutou códigos demais nesta hora
    const l = this.sql.exec('SELECT dado FROM convites WHERE busca=? AND expira>?', await this.resumo('busca', cod), Date.now()).toArray()[0];
    if (!l) { this.limite('erros' + ip, 60); return null; }
    const d = new Uint8Array(l.dado);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, await this.cofre(cod, 'decrypt'), d.slice(12)));
  }
  // faxina diária: apaga convites vencidos e pedidos velhos
  limpa() {
    this.sql.exec('DELETE FROM convites WHERE expira<=?', Date.now());
    this.sql.exec('DELETE FROM pedidos WHERE (pago=0 AND criado<?) OR criado<?', Date.now() - 30 * DIA, Date.now() - 400 * DIA);
    this.sql.exec('DELETE FROM origens WHERE id NOT IN (SELECT id FROM pedidos)');
    this.sql.exec('DELETE FROM visitas WHERE dia<?', new Date(Date.now() - 400 * DIA).toISOString().slice(0, 10));
  }
  async alarm() {
    this.limpa();
    if (this.sql.exec('SELECT 1 FROM convites LIMIT 1').toArray().length) await this.ctx.storage.setAlarm(Date.now() + DIA);
  }
  async entrega(id, c) { const convite = await this.assina(id, c); return { situacao: 'pago', convite, curto: await this.guarda(id, c, convite) }; }
  chave() { return this.pub; }
  resumo(id, c) { return crypto.subtle.digest('SHA-256', txt(id + '|' + c)).then(b64u); }
  pedido(id) { return this.sql.exec('SELECT * FROM pedidos WHERE id=?', String(id)).toArray()[0]; }
  visita(de, ip) {
    if (!this.limite('visita' + ip, 30)) return;
    const dia = new Date().toISOString().slice(0, 10);
    // teto de links diferentes por dia, para ninguém encher o banco com nomes inventados
    if (this.sql.exec('SELECT COUNT(*) n FROM visitas WHERE dia=?', dia).one().n >= 300 && !this.sql.exec('SELECT 1 FROM visitas WHERE dia=? AND de=?', dia, de).toArray().length) return;
    this.sql.exec('INSERT INTO visitas VALUES(?,?,1) ON CONFLICT(dia,de) DO UPDATE SET n=n+1', dia, de);
  }
  async vendas(k) {
    if (typeof k != 'string' || !this.env.PAINEL || b64u(await crypto.subtle.digest('SHA-256', txt(k))) != this.env.PAINEL) return null;
    const t = {}, l = de => t[de] ??= { de, visitas: 0, pedidos: 0, vendas: 0, centavos: 0 };
    for (const r of this.sql.exec('SELECT de, SUM(n) n FROM visitas GROUP BY de')) l(r.de).visitas = r.n;
    for (const r of this.sql.exec("SELECT COALESCE(o.de,'sem-marca') de, COUNT(*) n, SUM(p.pago) v, SUM(p.pago*p.preco) c FROM pedidos p LEFT JOIN origens o ON o.id=p.id GROUP BY 1")) Object.assign(l(r.de), { pedidos: r.n, vendas: r.v, centavos: r.c });
    return Object.values(t).sort((a, b) => b.vendas - a.vendas || b.visitas - a.visitas);
  }
  async criar(c, ip, de) {
    if (!this.limite('criar' + ip, 15)) return null;
    this.limpa();
    const id = 'FV-' + crypto.randomUUID();
    this.sql.exec('INSERT INTO pedidos(id,criado,resumo,preco) VALUES(?,?,?,?)', id, Date.now(), await this.resumo(id, c), +this.env.CENTAVOS);
    this.sql.exec('INSERT INTO origens VALUES(?,?)', id, de);
    return id;
  }
  // pergunta à InfinitePay; nunca acredita no navegador nem no aviso recebido
  async confirmar(id, tx, slug) {
    const p = this.pedido(id);
    if (!p) return 'inexistente';
    if (p.pago) return 'pago';
    if (typeof tx != 'string' || typeof slug != 'string' || !tx || !slug || tx.length > 100 || slug.length > 200) return 'aguardando';
    const r = await fetch(this.env.PAGADOR + 'payment_check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ handle: this.env.TAG, order_nsu: id, transaction_nsu: tx, slug }), signal: AbortSignal.timeout(10000) });
    if (r.status >= 500 || r.status == 429) throw new Error('InfinitePay indisponível');
    const d = await r.json().catch(() => ({}));
    if (d.success !== true || d.paid !== true || !(d.amount >= p.preco) || !(d.paid_amount >= p.preco)) return 'aguardando';
    // a mesma transação não paga dois pedidos
    if (this.sql.exec('SELECT id FROM pedidos WHERE tx=? AND id<>?', tx, id).toArray().length) return 'aguardando';
    this.sql.exec('UPDATE pedidos SET pago=1, tx=? WHERE id=?', tx, id);
    return 'pago';
  }
  async assina(id, c) {
    const corpo = c + '.' + (await this.resumo('ref', id)).slice(0, 16);
    return corpo + '.' + b64u(await crypto.subtle.sign(ASS, this.kPriv, txt(corpo)));
  }
  async confere(v) {
    const [c, ref, s, resto] = String(v).split('.');
    if (!s || resto !== undefined) return null;
    try { return await crypto.subtle.verify(ASS, this.kPub, deB64u(s), txt(c + '.' + ref)) ? { c, ref } : null; } catch { return null; }
  }
  async convite({ id, c, tx, slug, anterior }, ip) {
    if (!this.limite('convite' + ip, 200)) return { situacao: 'limite' };
    const s = await this.confirmar(id, tx, slug);
    if (s != 'pago') return { situacao: s };
    const novo = await this.resumo(id, c), ant = anterior ? await this.confere(anterior) : null, ref = (await this.resumo('ref', id)).slice(0, 16);
    const p = this.pedido(id); // lido depois das esperas: daqui até o UPDATE nada se intromete
    if (p.resumo == novo) return this.entrega(id, c);
    if (!ant || ant.ref != ref) return { situacao: 'dados' };
    if (p.correcoes >= CORRECOES) return { situacao: 'correcoes' };
    // depois da festa não há o que corrigir: evita reaproveitar a compra em outra festa
    const antes = decodifica(ant.c), depois = decodifica(c);
    if (antes.data < new Date(Date.now() - 864e5).toISOString().slice(0, 10)) return { situacao: 'passou' };
    const dist = distancia(antes.nome, depois.nome), max = Math.min(antes.nome.trim().length, depois.nome.trim().length) < 5 ? 1 : 2;
    if (dist > max || (dist && p.nome_mudou)) return { situacao: 'nome' };
    this.sql.exec('UPDATE pedidos SET resumo=?, correcoes=correcoes+1, nome_mudou=MAX(nome_mudou,?) WHERE id=?', novo, dist ? 1 : 0, id);
    return this.entrega(id, c);
  }
}

export default {
  async fetch(req, env) {
    // SITE pode ter mais de um endereço, separados por espaço; quem compra volta para o endereço de onde saiu
    const sites = env.SITE.split(' '), site = sites.find(s => new URL(s).origin == req.headers.get('Origin')) || sites[0];
    const u = new URL(req.url), cors = { 'Vary': 'Origin', 'Access-Control-Allow-Origin': new URL(site).origin, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', 'Cache-Control': 'no-store' };
    const diz = (d, status = 200) => Response.json(d, { status, headers: cors });
    if (req.method == 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const loja = env.LOJA.get(env.LOJA.idFromName('loja')), ip = req.headers.get('CF-Connecting-IP') || '';
    try {
      if (req.method == 'GET' && u.pathname == '/api/chave') return diz(await loja.chave());
      const cod = /^\/api\/ver\/([2-9a-km-np-z]{10})$/.exec(u.pathname)?.[1];
      if (req.method == 'GET' && cod) { const convite = await loja.ver(cod, ip); return convite ? diz({ convite }) : diz({ erro: 'não encontrado' }, 404); }
      if (req.method != 'POST') return diz({ erro: 'não encontrado' }, 404);
      const t = await req.text(); if (t.length > 8000) return diz({ erro: 'grande demais' }, 413);
      let b; try { b = JSON.parse(t); } catch { b = null; } if (!b || typeof b != 'object') return diz({ erro: 'pedido inválido' }, 400);
      if (u.pathname == '/api/aviso') { // aviso da InfinitePay: vale só como gatilho para conferir
        const s = await loja.confirmar(b.order_nsu, b.transaction_nsu, b.invoice_slug ?? b.slug);
        return diz({ ok: s == 'pago' }, s == 'aguardando' ? 400 : 200);
      }
      const de = /^[a-z0-9-]{1,24}$/.test(b.de) ? b.de : 'direto';
      if (u.pathname == '/api/visita') { await loja.visita(de, ip); return diz({ ok: true }); }
      if (u.pathname == '/api/vendas') { const v = await loja.vendas(b.k); return v ? diz({ origens: v }) : diz({ erro: 'chave inválida' }, 403); }
      if (!valida(b.c)) return diz({ erro: 'dados da festa inválidos' }, 400);
      if (u.pathname == '/api/convite') return diz(await loja.convite({ id: b.id, c: b.c, tx: b.tx, slug: b.slug, anterior: b.anterior }, ip));
      if (u.pathname == '/api/comprar') {
        if (!env.TAG) return diz({ erro: 'vendas fechadas' }, 503);
        const id = await loja.criar(b.c, ip, de); if (!id) return diz({ erro: 'muitas tentativas' }, 429);
        const r = await fetch(env.PAGADOR + 'links', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000),
          body: JSON.stringify({ handle: env.TAG, order_nsu: id, redirect_url: site, webhook_url: u.origin + '/api/aviso', items: [{ quantity: 1, price: +env.CENTAVOS, description: 'Convite-jogo de aniversário' }] }) });
        const d = await r.json(), url = d.url;
        if (!r.ok || !/^https:\/\//.test(url)) { console.log('links', r.status, JSON.stringify(d).slice(0, 300)); return diz({ erro: 'pagamento indisponível' }, 502); }
        return diz({ id, url });
      }
      return diz({ erro: 'não encontrado' }, 404);
    } catch (e) { console.log(u.pathname, String(e)); return diz({ erro: 'tente de novo' }, 503); }
  }
};
