// Só para links de convite: põe o nome da criança na prévia do WhatsApp e pede aos buscadores que não indexem.
export async function onRequestGet({ request, params, env, next }) {
  const r = await next(), k = /^(?:.*-)?([2-9a-km-np-z]{10})$/.exec(String(params.convite).toLowerCase())?.[1];
  if (!k || !(r.headers.get('content-type') || '').includes('text/html')) return r;
  let nome = '';
  try {
    const d = await fetch((env.SERVIDOR || 'https://festa-voadora.oextratodigital.workers.dev/') + 'api/ver/' + k, { signal: AbortSignal.timeout(3000) });
    if (d.ok) nome = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob((await d.json()).convite.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))[1];
  } catch {}
  const s = new Response(r.body, r); s.headers.set('X-Robots-Tag', 'noindex, nofollow'); s.headers.set('Cache-Control', 'no-store');
  let w = new HTMLRewriter().on('link[rel=canonical]', { element(e) { e.remove(); } }).on('head', { element(e) { e.append('<meta name="robots" content="noindex,nofollow">', { html: true }); } });
  if (nome) {
    const t = 'Você foi convidado para a festa de ' + nome;
    w = w.on('title', { element(e) { e.setInnerContent(t); } }).on('meta[property="og:title"]', { element(e) { e.setAttribute('content', t); } })
      .on('meta[property="og:description"],meta[name=description]', { element(e) { e.setAttribute('content', 'Jogue para descobrir quando é a festa.'); } });
  }
  return w.transform(s);
}
