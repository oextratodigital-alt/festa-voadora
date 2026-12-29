{
// ===== Ajustes da loja =====
const WHATS='5551986114344';          // número que recebe os pedidos, com DDI e DDD, só dígitos
const CENTAVOS=990;         // preço do convite, em centavos
const TAG='';              // InfiniteTag da InfinitePay, sem o $. Vazio = venda manual pelo WhatsApp
// ===========================
const PRECO='R$ '+(CENTAVOS/100).toFixed(2).replace('.',',');
const $=i=>document.getElementById(i),CAMPOS=['nome','idade','data','hora','local','end','fone','msg'];
const MAX={nome:20,idade:2,data:10,hora:5,local:60,end:120,fone:20,msg:160};
const cod=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([o.tema,...CAMPOS.map(k=>o[k])])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=s=>{try{const a=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));if(!Array.isArray(a))return null;
  const o={tema:Object.hasOwn(TEMAS,a[0])?a[0]:'ceu'};CAMPOS.forEach((k,i)=>o[k]=String(a[i+1]??'').slice(0,MAX[k]));return o}catch{return null}};
// pedidos deste navegador: {id:{d:dados da festa, pago:{...}}}
const API='https://api.checkout.infinitepay.io/';
const lerPed=()=>{try{return JSON.parse(localStorage.getItem('fv-pedidos'))||{}}catch{return{}}};
const gravaPed=(id,p)=>{try{localStorage.setItem('fv-pedidos',JSON.stringify({...lerPed(),[id]:p}));return !!lerPed()[id]}catch{return false}};
const chama=async(rota,corpo)=>{const r=await fetch(API+rota,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corpo),signal:AbortSignal.timeout(20000)});return r.json()};
const base=()=>location.origin+location.pathname;
const ajuda=(id,d,extra='')=>`https://wa.me/${WHATS}?text=`+encodeURIComponent(`Oi! Preciso de ajuda com o convite. ${extra}${id?`Compra ${id}. `:''}${d?'\n\nPedido: '+cod(d):''}`);
const busca=new URLSearchParams(location.search);
const emArtifact=/claude/.test(location.hostname)||!location.protocol.startsWith('http');
const hash=location.hash.slice(1),pronto=hash.startsWith('c=')?dec(hash.slice(2)):null;
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(pronto||hash=='painel'||h=='painel'||h.startsWith('c='))location.reload()});
if(pronto){ // convite entregue ao cliente: só o jogo, em tela cheia
  document.title=`Convite de ${pronto.nome}`;document.body.replaceChildren();document.body.className='full';
  const p=document.createElement('div');p.className='phone';document.body.append(p);criarJogo(p,pronto);
}else if(TAG&&(busca.has('order_nsu')||busca.has('pedido'))){ // volta do pagamento
  $('loja').hidden=true;$('entrega').hidden=false;
  const id=busca.get('order_nsu')||busca.get('pedido'),st=(t,p)=>{$('et').textContent=t;$('ep').textContent=p};
  const mostra=p=>{const l=base()+'#c='+cod(p.d);history.replaceState(null,'','?pedido='+encodeURIComponent(id));
    st(`O convite de ${p.d.nome} está pronto!`,'Envie este link para os convidados. Ele também fica guardado neste navegador.');
    $('elink').value=l;$('eok').hidden=false;$('eajuda').href=ajuda(id,p.d);
    $('ezap').href='https://wa.me/?text='+encodeURIComponent(`Você foi convidado para o aniversário de ${p.d.nome}! Jogue para abrir o convite: ${l}`);$('eabre').href=l;
    $('ecopia').onclick=async()=>{try{await navigator.clipboard.writeText(l);$('ecopia').textContent='Copiado'}catch{$('elink').select()}};
    $('ecorr').onclick=()=>{try{sessionStorage.setItem('fv-corrige',id);localStorage.setItem('fv-rascunho',JSON.stringify(p.d))}catch{}location.href=base()+'#monte'}};
  const confere=async()=>{
    const p=Object.hasOwn(lerPed(),id)?lerPed()[id]:null;$('eajuda').href=ajuda(id,p?.d);$('edenovo').hidden=true;
    if(p?.pago)return mostra(p);
    const q={handle:TAG,order_nsu:id,transaction_nsu:busca.get('transaction_nsu')||'',slug:busca.get('slug')||''};
    st('Confirmando o pagamento','Isso leva alguns segundos.');
    for(let i=0;i<4;i++){if(i)await new Promise(r=>setTimeout(r,2500));
      let r;try{r=await chama('payment_check',q)}catch{continue}
      if(r?.success===true&&r.paid===true&&+r.amount>=CENTAVOS){
        if(!p)return st('Pagamento confirmado','Os dados da festa ficaram no navegador em que você montou o convite. Abra este mesmo endereço nele, ou peça ajuda pelo WhatsApp.');
        p.pago={t:q.transaction_nsu,s:q.slug};gravaPed(id,p);return mostra(p)}}
    st('Ainda não encontramos o pagamento','Se você já pagou, espere um minuto e confira de novo. Se não aparecer, fale com a gente.');$('edenovo').hidden=false};
  $('edenovo').onclick=confere;confere();
}else if(hash=='painel'){
  $('loja').hidden=true;$('painel').hidden=false;
  // dados do Pix ficam só neste aparelho; nunca vão para o site
  const PX=['ptipo','pchave','pnome','pcidade'];let px={};try{px=JSON.parse(localStorage.getItem('fv-pix'))||{}}catch{}
  PX.forEach(k=>{if(px[k])$(k).value=px[k]});$('pixbox').open=!px.pchave;
  const limpa=(s,n)=>s.normalize('NFD').replace(/[^\x20-\x7e]/g,'').trim().slice(0,n).trim();
  function pix(){const t=$('ptipo').value;let c=$('pchave').value.trim();if(t=='tel'){c=c.replace(/\D/g,'');c='+'+(c.length>11?c:'55'+c)}else if(t=='doc')c=c.replace(/\D/g,'');else c=c.toLowerCase();
    const ok={tel:/^\+55\d{10,11}$/,doc:/^(\d{11}|\d{14})$/,email:/^\S+@\S+\.\S+$/,ale:/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/}[t].test(c),n=limpa($('pnome').value,25),m=limpa($('pcidade').value,15);if(!ok||!n||!m)return'';
    const f=(i,v)=>i+String(v.length).padStart(2,'0')+v,val=PRECO.replace(/[^\d,]/g,'').replace(',','.');
    const s=f('00','01')+f('26',f('00','br.gov.bcb.pix')+f('01',c))+f('52','0000')+f('53','986')+f('54',val)+f('58','BR')+f('59',n)+f('60',m)+f('62',f('05','***'))+'6304';
    let r=0xffff;for(const b of s){r^=b.charCodeAt(0)<<8;for(let i=0;i<8;i++)r=r&0x8000?(r<<1^0x1021)&0xffff:r<<1&0xffff}return s+r.toString(16).toUpperCase().padStart(4,'0')}
  function mostraPix(){const c=pix();$('codpix').value=c;$('copix').disabled=!c;$('pixav').textContent=c?'Dados do Pix completos.':'Preencha a chave, o nome e a cidade para gerar o código com o valor.'}
  PX.forEach(k=>$(k).oninput=()=>{PX.forEach(k=>px[k]=$(k).value);try{localStorage.setItem('fv-pix',JSON.stringify(px))}catch{}mostraPix()});mostraPix();
  $('gerar').onclick=()=>{const m=/Pedido:\s*([\w-]+)/.exec($('ped').value),o=m&&dec(m[1]);$('res').hidden=!o;$('perro').textContent=o?'':'Não encontrei o código do pedido. Cole a mensagem inteira, até o fim.';if(!o)return;
    $('resumo').textContent=`${o.nome}, ${o.idade} anos. Tema ${TEMAS[o.tema].nome}. ${o.data.split('-').reverse().join('/')} às ${o.hora}. ${o.local}, ${o.end}`;
    $('cob').value=`Oi! Recebi seu pedido do convite de ${o.nome}. O valor é ${PRECO}, por Pix. Vou mandar o código na próxima mensagem: é só copiar e colar no app do seu banco, na opção Pix copia e cola. Assim que o pagamento cair, envio o link do convite.`;
    $('resp').value=`Pagamento confirmado, obrigado! Aqui está o convite de ${o.nome}:\n\n${emArtifact?'[endereço do site]':location.origin+location.pathname}#c=${cod(o)}\n\nÉ só encaminhar esse link para os convidados. Se precisar corrigir algum dado, me avise.`};
  for(const[b,c]of[['copiar','resp'],['cocob','cob'],['copix','codpix']])$(b).onclick=async()=>{try{await navigator.clipboard.writeText($(c).value);const t=$(b).textContent;$(b).textContent='Copiado';setTimeout(()=>$(b).textContent=t,1500)}catch{$(c).select()}};
}else{
  const s=new Date();s.setDate(s.getDate()+21+(6-s.getDay()));
  let D={tema:'ceu',nome:'Lucas',idade:'6',data:[s.getFullYear(),s.getMonth()+1,s.getDate()].map(n=>String(n).padStart(2,'0')).join('-'),hora:'16:00',local:'Salão Arco-Íris',end:'Rua das Flores, 100',fone:'',msg:'Venha brincar com a gente! Vai ter bolo, pula-pula e muito brigadeiro.'};
  try{const g=JSON.parse(localStorage.getItem('fv-rascunho'));if(g&&Object.hasOwn(TEMAS,g.tema))D={...D,...g}}catch{}
  CAMPOS.forEach(k=>$(k).value=D[k]);
  const jogo=criarJogo($('phone'),D);
  const sair=document.createElement('button');sair.className='ic sair';sair.ariaLabel='Voltar à página';sair.hidden=true;sair.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';jogo.el.append(sair);
  const cheio=v=>{document.body.classList.toggle('full',v);sair.hidden=!v;if(!v)jogo.inicio()};sair.onclick=()=>cheio(false);addEventListener('keydown',e=>{if(e.key=='Escape')cheio(false)});
  $('jogar1').onclick=()=>{if(innerWidth<821)cheio(true);jogo.comecar()};
  $('preco').textContent=PRECO;
  function muda(){CAMPOS.forEach(k=>D[k]=$(k).value.trim().slice(0,MAX[k]));jogo.mudar({...D});try{localStorage.setItem('fv-rascunho',JSON.stringify(D))}catch{}
    document.querySelectorAll('#tg button').forEach(b=>b.ariaPressed=String(b.dataset.t==D.tema));
    $('pedir').hidden=!WHATS||!!TAG;$('comprar').hidden=!TAG;$('passos').hidden=!WHATS||!!TAG;$('passos2').hidden=!TAG;$('jaera').hidden=!TAG;$('jaera').href=ajuda('',D,'Já paguei e não recebi. ');$('pnota').textContent=WHATS?'':'Os pedidos ainda não estão abertos. Teste à vontade.';
    $('pedir').href=`https://wa.me/${WHATS}?text=`+encodeURIComponent(`Oi! Quero o convite-jogo de ${D.nome}, tema ${TEMAS[D.tema].nome}, por ${PRECO}.\n\nPedido: ${cod(D)}`)}
  let corrige=null;try{corrige=sessionStorage.getItem('fv-corrige')}catch{}if(!lerPed()[corrige]?.pago)corrige=null;
  if(corrige)$('comprar').textContent='Salvar correção';
  const erro=t=>{$('cerro').textContent=t};
  $('comprar').onclick=async()=>{
    muda();const hoje=new Date(),h=[hoje.getFullYear(),hoje.getMonth()+1,hoje.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
    const falta=!D.nome?['nome','Escreva o nome da criança.']:!D.data?['data','Escolha a data da festa.']:D.data<h?['data','A data da festa já passou.']:!D.hora?['hora','Escolha o horário.']:!(D.local||D.end)?['local','Escreva onde vai ser a festa.']:!/^\d{10,13}$/.test(D.fone.replace(/\D/g,''))?['fone','Escreva seu WhatsApp com DDD, para receber as confirmações.']:null;
    if(falta){erro(falta[1]);$(falta[0]).focus();return}erro('');
    if(corrige){gravaPed(corrige,{...lerPed()[corrige],d:{...D}});try{sessionStorage.removeItem('fv-corrige')}catch{}location.href=base()+'?pedido='+encodeURIComponent(corrige);return}
    const b=$('comprar');b.disabled=true;b.textContent='Abrindo o pagamento';
    try{const id='FV-'+crypto.randomUUID().slice(0,13);
      if(!gravaPed(id,{d:{...D}}))throw new Error('sem armazenamento');
      // só valor e descrição genérica vão para a InfinitePay; os dados da festa ficam neste navegador
      const r=await chama('links',{handle:TAG,order_nsu:id,redirect_url:base(),items:[{quantity:1,price:CENTAVOS,description:'Convite-jogo de aniversário'}]});
      const u=new URL(r.url||r.link||r.checkout_url);if(u.protocol!='https:')throw new Error('endereço inválido');location.href=u.href;setTimeout(()=>{b.disabled=false;b.textContent='Comprar convite'},4000)
    }catch{erro('Não conseguimos abrir o pagamento agora. Tente de novo ou peça ajuda pelo WhatsApp.');b.disabled=false;b.textContent='Comprar convite'}};
  $('tg').innerHTML=Object.entries(TEMAS).map(([k,v])=>`<button type="button" data-t="${k}"><canvas width="400" height="440"></canvas><span>${v.nome}</span></button>`).join('');
  const posters=()=>document.querySelectorAll('#tg button').forEach(b=>cartaz(b.firstChild,b.dataset.t,D.idade));
  posters();document.fonts?.ready.then(posters);
  $('tg').onclick=e=>{const b=e.target.closest('button');if(b){D.tema=b.dataset.t;muda()}};
  $('f').oninput=muda;$('f').onsubmit=e=>{e.preventDefault();muda();cheio(true);jogo.inicio()};muda();
}
window.__cod=cod;
}
