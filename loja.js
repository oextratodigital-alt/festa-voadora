{
// ===== Ajustes da loja =====
const WHATS='5551986114344';          // número que recebe os pedidos, com DDI e DDD, só dígitos
const CENTAVOS=990;         // preço do convite, em centavos
const SERVIDOR='https://festa-voadora.oextratodigital.workers.dev/';         // endereço do servidor que libera os convites, terminado em /
const CHAVE={x:'5QZZKdJYSmhHGV49NfZH-j3EFoog_4nyyZAy7xxAqcg',y:'BekfPlfR4GOTPeI90vGT05LHsxIi5cWVFZw8cD95x9g'};          // chave pública do servidor: {x,y}. Serve só para conferir, não é secreta
const ENDERECO='https://festavoadora.pages.dev/'; // endereço principal do site
// ===========================
const PRECO='R$ '+(CENTAVOS/100).toFixed(2).replace('.',',');
const $=i=>document.getElementById(i),CAMPOS=['nome','idade','data','hora','local','end','fone','msg','premio'];
const MAX={nome:20,idade:2,data:10,hora:5,local:60,end:120,fone:20,msg:160,premio:60};
const cod=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([o.tema,...CAMPOS.map(k=>o[k])])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=s=>{try{const a=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));if(!Array.isArray(a))return null;
  const o={tema:Object.hasOwn(TEMAS,a[0])?a[0]:'ceu'};CAMPOS.forEach((k,i)=>o[k]=String(a[i+1]??'').slice(0,MAX[k]));return o}catch{return null}};
// pedidos deste navegador: {id:{d:dados da festa, v:convite assinado, q:quando}}
const lerPed=()=>{try{return JSON.parse(localStorage.getItem('fv-pedidos'))||{}}catch{return{}}};
const umPed=id=>{const p=lerPed();return Object.hasOwn(p,id)?p[id]:null};
const gravaPed=(id,p)=>{try{localStorage.setItem('fv-pedidos',JSON.stringify({...lerPed(),[id]:p}));return !!umPed(id)}catch{return false}};
const chama=async(rota,corpo)=>{const r=await fetch(SERVIDOR+'api/'+rota,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corpo),signal:AbortSignal.timeout(20000)});const d=await r.json();if(!r.ok)throw new Error(d.erro);return d};
// convite só abre com a assinatura do servidor, que só assina depois do pagamento
const abre=async v=>{try{const[c,ref,s,x]=v.split('.');if(!s||x!==undefined||!CHAVE)return null;const b=q=>Uint8Array.from(atob(q.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const k=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',...CHAVE},{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  return await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,b(s),new TextEncoder().encode(c+'.'+ref))?dec(c):null}catch{return null}};
const NAO={passou:'Esta festa já aconteceu, então o convite não pode mais ser alterado. Para outra festa, é preciso comprar outro convite.',dados:'Os dados deste navegador não são os da compra. Peça ajuda pelo WhatsApp.',correcoes:'Este convite já foi corrigido 5 vezes. Peça ajuda pelo WhatsApp.',nome:'A correção vale para acertar o nome da mesma criança. Para outra criança, é preciso comprar outro convite.',limite:'Muitas tentativas seguidas. Tente de novo daqui a uma hora.',inexistente:'Não encontramos esta compra. Peça ajuda pelo WhatsApp.'};
const base=()=>location.origin+location.pathname.replace(/[^/]*$/,''),antigo=location.hostname.endsWith('github.io'),site=()=>antigo?ENDERECO:base();
// o nome no link é só enfeite: quem vale é o código no fim (curto) ou a parte assinada (longo)
const linkDe=(nome,v,k)=>{const n=nome.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(k)return site()+(n?n+'-':'')+k;return site()+'#'+(n?`festa-de-${n}&`:'')+'v='+v};
const ajuda=(id,d,extra='')=>`https://wa.me/${WHATS}?text=`+encodeURIComponent(`Oi! Preciso de ajuda com o convite. ${extra}${id?`Compra ${id}. `:''}${d?'\n\nPedido: '+cod(d):''}`);
const busca=new URLSearchParams(location.search);
const curto=antigo?null:/^\/(?:.*-)?([2-9a-km-np-z]{10})$/.exec(location.pathname.toLowerCase())?.[1];
// ?de=nome marca de qual link de divulgação a pessoa veio. Vale por 30 dias neste navegador, e o último link ganha
const DE=(()=>{const n=(busca.get('de')||'').toLowerCase();try{if(/^[a-z0-9-]{1,24}$/.test(n))localStorage.setItem('fv-de',JSON.stringify({n,q:Date.now()}));const g=JSON.parse(localStorage.getItem('fv-de'));if(g&&Date.now()-g.q<2592e6)return g.n}catch{}return/^[a-z0-9-]{1,24}$/.test(n)?n:'direto'})();
const hash=location.hash.slice(1),ehConv=h=>/(^|&)[vc]=/.test(h);
// endereço antigo leva ao novo, menos para quem tem compra guardada neste navegador
if(antigo&&!busca.has('order_nsu')&&!busca.has('pedido')&&!Object.keys(lerPed()).length)location.replace(ENDERECO+location.search+location.hash);
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(ehConv(hash)||hash=='painel'||h=='painel'||/^vendas=/.test(h)||/^vendas=/.test(hash)||ehConv(h))location.reload()});
const st=(t,p)=>{$('et').textContent=t;$('ep').textContent=p};
if(ehConv(hash)||curto){ // convite recebido por um convidado: só o jogo, em tela cheia
  const acha=async()=>{if(!curto)return hash.replace(/^(.*&)?[vc]=/,'');const r=await fetch(SERVIDOR+'api/ver/'+curto,{signal:AbortSignal.timeout(20000)});if(r.ok)return(await r.json()).convite;if(r.status==404)return'';throw 0};
  $('loja').hidden=true;
  acha().then(abre).then(o=>{
    if(!o){$('entrega').hidden=false;$('eajuda').hidden=true;return st('Este convite não abriu',curto?'Confira se o link está completo. Convites saem do ar 30 dias depois da festa.':'O link pode ter sido cortado. Peça o link completo para quem convidou você.')}
    document.title=`Convite de ${o.nome}`;document.body.replaceChildren();document.body.className='full';
    const p=document.createElement('div');p.className='phone';document.body.append(p);criarJogo(p,o);
    const a=document.createElement('a');a.className='lk quero';a.href=site()+'?de=convite';a.target='_blank';a.rel='noopener';a.textContent='Quero um convite assim';p.querySelector('.card').append(a)}).catch(()=>{$('entrega').hidden=false;$('eajuda').hidden=true;st('O convite não carregou','Confira sua internet e tente de novo.');$('edenovo').hidden=false;$('edenovo').textContent='Tentar de novo';$('edenovo').onclick=()=>location.reload()});
}else if(SERVIDOR&&(busca.has('order_nsu')||busca.has('pedido'))){ // volta do pagamento
  $('loja').hidden=true;$('entrega').hidden=false;
  const id=busca.get('order_nsu')||busca.get('pedido');
  const mostra=p=>{const l=linkDe(p.d.nome,p.v,p.k);history.replaceState(null,'','?pedido='+encodeURIComponent(id));
    st(`O convite de ${p.d.nome} está pronto!`,'Este link é o mesmo para todos os convidados. Mande no grupo ou um por um, para quantas pessoas quiser. As confirmações chegam no seu WhatsApp. O link também fica guardado neste navegador.');
    $('elink').value=l;$('eok').hidden=false;$('eajuda').href=ajuda(id,p.d);
    $('ezap').href='https://wa.me/?text='+encodeURIComponent(`Você foi convidado para o aniversário de ${p.d.nome}! Jogue para abrir o convite: ${l}`);$('eabre').href=l;
    $('ecopia').onclick=async()=>{try{await navigator.clipboard.writeText(l);$('ecopia').textContent='Copiado'}catch{$('elink').select()}};
    $('ecorr').onclick=()=>{try{sessionStorage.setItem('fv-corrige',id);localStorage.setItem('fv-rascunho',JSON.stringify(p.d))}catch{}location.href=base()+'#monte'}};
  const confere=async()=>{
    const p=umPed(id);$('eajuda').href=ajuda(id,p?.d);$('edenovo').hidden=true;
    if(!p)return st('Abra no navegador da compra','Os dados da festa ficaram no navegador em que você montou o convite. Abra o site nele, ou peça ajuda pelo WhatsApp.');
    if(p.v){if(!p.k)try{const r=await chama('convite',{id,c:cod(p.d)});if(r.curto){p.k=r.curto;gravaPed(id,p)}}catch{}return mostra(p)}
    if(busca.get('transaction_nsu')){p.tx=busca.get('transaction_nsu');p.slug=busca.get('slug')||'';gravaPed(id,p)}
    st('Confirmando o pagamento','Isso leva alguns segundos.');
    for(let i=0;i<5;i++){if(i)await new Promise(r=>setTimeout(r,2500));
      let r;try{r=await chama('convite',{id,c:cod(p.d),tx:p.tx,slug:p.slug})}catch{continue}
      if(r.convite){p.v=r.convite;p.k=r.curto;gravaPed(id,p);return mostra(p)}
      if(NAO[r.situacao])return st('Não deu para liberar o convite',NAO[r.situacao])}
    st('Ainda não encontramos o pagamento','Se você já pagou, espere um minuto e confira de novo. Se não aparecer, fale com a gente.');$('edenovo').hidden=false};
  $('edenovo').onclick=confere;confere();
}else if(hash=='painel'){ // ajuda a quem pagou e não recebeu; o servidor confere o pagamento
  $('loja').hidden=true;$('painel').hidden=false;
  $('gerar').onclick=async()=>{const t=$('ped').value,m=/Pedido:\s*([\w-]+)/.exec(t),id=/FV-[0-9a-f-]{36}/.exec(t)?.[0],o=m&&dec(m[1]);$('res').hidden=true;
    if(!o||!id){$('perro').textContent='Não encontrei a compra na mensagem. Cole a mensagem inteira, até o fim.';return}
    $('perro').textContent='Conferindo o pagamento.';
    try{const r=await chama('convite',{id,c:m[1]});
      if(!r.convite){$('perro').textContent=r.situacao=='aguardando'?'Esta compra ainda não consta como paga. Não envie o convite. Confira a venda no app da InfinitePay.':(NAO[r.situacao]||'Não deu para liberar.');return}
      $('perro').textContent='';$('res').hidden=false;$('resumo').textContent=`Pagamento confirmado. ${o.nome}, ${o.idade} anos, ${o.data.split('-').reverse().join('/')} às ${o.hora}.`;
      $('resp').value=`Pagamento confirmado, obrigado! Aqui está o convite de ${o.nome}:\n\n${linkDe(o.nome,r.convite,r.curto)}\n\nÉ só encaminhar esse link para os convidados.`
    }catch{$('perro').textContent='O servidor não respondeu. Tente de novo em um minuto.'}};
  $('copiar').onclick=async()=>{try{await navigator.clipboard.writeText($('resp').value);$('copiar').textContent='Copiado'}catch{$('resp').select()}};
}else if(/^vendas=/.test(hash)){ // painel de quem vende: visitas e vendas por link de divulgação
  $('loja').hidden=true;$('vendas').hidden=false;
  const td=(l,t)=>{const c=document.createElement('td');c.textContent=t;l.append(c)};
  chama('vendas',{k:hash.slice(7)}).then(r=>{
    $('vtot').textContent=`${r.origens.reduce((s,o)=>s+o.vendas,0)} vendas, R$ ${(r.origens.reduce((s,o)=>s+o.centavos,0)/100).toFixed(2).replace('.',',')} no total`;
    r.origens.forEach(o=>{const l=document.createElement('tr');td(l,o.de);td(l,o.visitas);td(l,o.pedidos);td(l,o.vendas);$('vtab').append(l)})
  }).catch(e=>{$('vtot').textContent=e.message=='chave inválida'?'Este endereço do painel não está completo.':'O servidor não respondeu. Tente de novo em um minuto.'});
  $('vnome').oninput=()=>{const n=$('vnome').value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,24);$('vlink').value=n?ENDERECO+'?de='+n:''};
  $('vcopia').onclick=async()=>{try{await navigator.clipboard.writeText($('vlink').value);$('vcopia').textContent='Copiado'}catch{$('vlink').select()}};
}else{
  // uma visita por aba; se falhar, a loja segue igual
  try{if(SERVIDOR&&sessionStorage.getItem('fv-visita')!=DE){sessionStorage.setItem('fv-visita',DE);chama('visita',{de:DE}).catch(()=>{})}}catch{}
  const s=new Date();s.setDate(s.getDate()+21+(6-s.getDay()));
  let D={tema:'ceu',nome:'Lucas',idade:'6',data:[s.getFullYear(),s.getMonth()+1,s.getDate()].map(n=>String(n).padStart(2,'0')).join('-'),hora:'16:00',local:'Salão Arco-Íris',end:'Rua das Flores, 100',fone:'',msg:'Venha brincar com a gente! Vai ter bolo, pula-pula e muito brigadeiro.',premio:''};
  try{const g=JSON.parse(localStorage.getItem('fv-rascunho'));if(g&&Object.hasOwn(TEMAS,g.tema))D={...D,...g}}catch{}
  CAMPOS.forEach(k=>$(k).value=D[k]);$('tempremio').checked=!!D.premio;
  const jogo=criarJogo($('phone'),D);
  const sair=document.createElement('button');sair.className='ic sair';sair.ariaLabel='Voltar à página';sair.hidden=true;sair.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';jogo.el.append(sair);
  const cheio=v=>{document.body.classList.toggle('full',v);sair.hidden=!v;if(!v)jogo.inicio()};sair.onclick=()=>cheio(false);addEventListener('keydown',e=>{if(e.key=='Escape')cheio(false)});
  $('jogar1').onclick=()=>{if(innerWidth<821)cheio(true);jogo.comecar()};
  $('preco').textContent=PRECO;
  // quem pagou e fechou a página encontra o convite aqui quando volta ao site
  const ultimo=Object.entries(lerPed()).sort((a,b)=>b[1].q-a[1].q)[0]||null;
  if(SERVIDOR&&ultimo){const[id,p]=ultimo,f=$('volta'),pinta=()=>{f.hidden=false;f.textContent=p.v?`Ver o convite de ${p.d.nome}`:`O convite de ${p.d.nome} foi pago? Toque para receber`};f.href=base()+'?pedido='+encodeURIComponent(id);pinta();
    if(!p.v)chama('convite',{id,c:cod(p.d),tx:p.tx,slug:p.slug}).then(r=>{if(r.convite){p.v=r.convite;p.k=r.curto;gravaPed(id,p);pinta()}}).catch(()=>{})}
  function muda(){CAMPOS.forEach(k=>D[k]=$(k).value.trim().slice(0,MAX[k]));$('cpremio').hidden=!$('tempremio').checked;if(!$('tempremio').checked)D.premio='';jogo.mudar({...D});try{localStorage.setItem('fv-rascunho',JSON.stringify(D))}catch{}
    document.querySelectorAll('#tg button').forEach(b=>b.ariaPressed=String(b.dataset.t==D.tema));
    $('comprar').hidden=!SERVIDOR;$('passos2').hidden=$('jaera').hidden=!SERVIDOR;$('pnota').textContent=SERVIDOR?'':'As vendas ainda não estão abertas. Teste à vontade.';$('jaera').href=ultimo?ajuda(ultimo[0],ultimo[1].d,'Já paguei e não recebi. '):ajuda('',D,'Já paguei e não recebi. ')}
  let corrige=null;try{corrige=sessionStorage.getItem('fv-corrige')}catch{}if(!umPed(corrige)?.v)corrige=null;
  if(corrige)$('comprar').textContent='Salvar correção';
  const erro=t=>{$('cerro').textContent=t};
  $('comprar').onclick=async()=>{
    muda();const hoje=new Date(),h=[hoje.getFullYear(),hoje.getMonth()+1,hoje.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
    const falta=!D.nome?['nome','Escreva o nome da criança.']:!D.data?['data','Escolha a data da festa.']:D.data<h?['data','A data da festa já passou.']:!D.hora?['hora','Escolha o horário.']:!(D.local||D.end)?['local','Escreva onde vai ser a festa.']:!/^\d{10,13}$/.test(D.fone.replace(/\D/g,''))?['fone','Escreva seu WhatsApp com DDD, para receber as confirmações.']:$('tempremio').checked&&!D.premio?['premio','Escreva o prêmio ou desmarque essa opção.']:null;
    if(falta){erro(falta[1]);$(falta[0]).focus();return}erro('');
    const b=$('comprar'),nome=b.textContent;b.disabled=true;b.textContent=corrige?'Salvando':'Abrindo o pagamento';
    try{
      if(corrige){const p=umPed(corrige),r=await chama('convite',{id:corrige,c:cod(D),anterior:p.v});
        if(!r.convite){erro(NAO[r.situacao]||'Não deu para salvar. Peça ajuda pelo WhatsApp.');return}
        gravaPed(corrige,{...p,d:{...D},v:r.convite,k:r.curto});try{sessionStorage.removeItem('fv-corrige')}catch{}location.href=base()+'?pedido='+encodeURIComponent(corrige);return}
      // sem lugar para guardar o pedido o cliente pagaria e não receberia: para antes de cobrar
      if(!gravaPed('teste',{})){erro('Este navegador bloqueia o armazenamento. Abra o site em outro navegador para comprar.');return}
      const l=lerPed();delete l.teste;localStorage.setItem('fv-pedidos',JSON.stringify(l));
      const r=await chama('comprar',{c:cod(D),de:DE}),u=new URL(r.url);if(u.protocol!='https:')throw new Error('endereço inválido');
      gravaPed(r.id,{d:{...D},q:Date.now()});location.href=u.href
    }catch{erro(corrige?'Não deu para salvar agora. Tente de novo em um minuto.':'Não conseguimos abrir o pagamento agora. Tente de novo ou peça ajuda pelo WhatsApp.')
    }finally{b.disabled=false;b.textContent=nome}};
  $('tg').innerHTML=Object.entries(TEMAS).map(([k,v])=>`<button type="button" data-t="${k}"><canvas width="400" height="440"></canvas><span>${v.nome}</span></button>`).join('');
  const posters=()=>document.querySelectorAll('#tg button').forEach(b=>cartaz(b.firstChild,b.dataset.t,D.idade));
  posters();document.fonts?.ready.then(posters);
  $('tg').onclick=e=>{const b=e.target.closest('button');if(b){D.tema=b.dataset.t;muda()}};
  $('f').oninput=muda;$('f').onsubmit=e=>{e.preventDefault();muda();cheio(true);jogo.inicio()};muda();
}
window.__cod=cod;
}
