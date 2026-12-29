{
// ===== Ajustes da loja =====
const WHATS='5551986114344';          // número que recebe os pedidos, com DDI e DDD, só dígitos
const PRECO='R$ 19,90';
// ===========================
const $=i=>document.getElementById(i),CAMPOS=['nome','idade','data','hora','local','end','fone','msg'];
const MAX={nome:20,idade:2,data:10,hora:5,local:60,end:120,fone:20,msg:160};
const cod=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([o.tema,...CAMPOS.map(k=>o[k])])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=s=>{try{const a=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));if(!Array.isArray(a))return null;
  const o={tema:Object.hasOwn(TEMAS,a[0])?a[0]:'ceu'};CAMPOS.forEach((k,i)=>o[k]=String(a[i+1]??'').slice(0,MAX[k]));return o}catch{return null}};
const emArtifact=/claude/.test(location.hostname)||!location.protocol.startsWith('http');
const hash=location.hash.slice(1),pronto=hash.startsWith('c=')?dec(hash.slice(2)):null;
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(pronto||hash=='painel'||h=='painel'||h.startsWith('c='))location.reload()});
if(pronto){ // convite entregue ao cliente: só o jogo, em tela cheia
  document.title=`Convite de ${pronto.nome}`;document.body.replaceChildren();document.body.className='full';
  const p=document.createElement('div');p.className='phone';document.body.append(p);criarJogo(p,pronto);
}else if(hash=='painel'){
  $('loja').hidden=true;$('painel').hidden=false;
  $('gerar').onclick=()=>{const m=/Pedido:\s*([\w-]+)/.exec($('ped').value),o=m&&dec(m[1]);$('res').hidden=!o;$('perro').textContent=o?'':'Não encontrei o código do pedido. Cole a mensagem inteira, até o fim.';if(!o)return;
    $('resumo').textContent=`${o.nome}, ${o.idade} anos. Tema ${TEMAS[o.tema].nome}. ${o.data.split('-').reverse().join('/')} às ${o.hora}. ${o.local}, ${o.end}`;
    $('resp').value=`Pagamento confirmado, obrigado! Aqui está o convite de ${o.nome}:\n\n${emArtifact?'[endereço do site]':location.origin+location.pathname}#c=${cod(o)}\n\nÉ só encaminhar esse link para os convidados. Se precisar corrigir algum dado, me avise.`};
  $('copiar').onclick=async()=>{try{await navigator.clipboard.writeText($('resp').value);$('copiar').textContent='Copiado'}catch{$('resp').select()}};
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
    $('pedir').hidden=!WHATS;$('pnota').textContent=WHATS?'Pagamento por Pix. O link chega na conversa depois da confirmação.':'Os pedidos ainda não estão abertos. Teste à vontade.';
    $('pedir').href=`https://wa.me/${WHATS}?text=`+encodeURIComponent(`Oi! Quero o convite-jogo de ${D.nome}, tema ${TEMAS[D.tema].nome}.\n\nPedido: ${cod(D)}`)}
  $('tg').innerHTML=Object.entries(TEMAS).map(([k,v])=>`<button type="button" data-t="${k}"><canvas width="400" height="440"></canvas><span>${v.nome}</span></button>`).join('');
  const posters=()=>document.querySelectorAll('#tg button').forEach(b=>cartaz(b.firstChild,b.dataset.t,D.idade));
  posters();document.fonts?.ready.then(posters);
  $('tg').onclick=e=>{const b=e.target.closest('button');if(b){D.tema=b.dataset.t;muda()}};
  $('f').oninput=muda;$('f').onsubmit=e=>{e.preventDefault();muda();cheio(true);jogo.inicio()};muda();
}
window.__cod=cod;
}
