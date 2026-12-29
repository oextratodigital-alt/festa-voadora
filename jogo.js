// Motor do convite-jogo. criarJogo(elemento, dados) monta tudo dentro do elemento.
const TEMAS={
  ceu:{nome:'Céu',de:['#2aa7e6','#8f7bea'],ate:['#b9ecff','#ffc4dc'],item:['brig','presente','cupcake']},
  mar:{nome:'Fundo do mar',de:['#0a4f9e','#19b8c9'],ate:['#0c8fb8','#a5f3e6'],item:['concha','presente','estrela']},
  espaco:{nome:'Espaço',de:['#1c1250','#5a1f8a'],ate:['#4a2a9c','#ff6fa8'],item:['estrela','presente','cristal']},
  dino:{nome:'Dinossauro',de:['#f28a2e','#f4694c'],ate:['#ffd76b','#ffe9a8'],item:['folha','presente','ovo']}
};
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2;
const letrasDe=n=>[...String(n).trim().split(/\s+/)[0].toUpperCase()].filter(c=>/\p{L}/u.test(c)).slice(0,12);
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');

// ---------- desenho ----------
const bola=(c,x,y,r,f,ry)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,ry||r,0,0,TAU);c.fill()};
const poli=(c,f,...p)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](p[i],p[i+1]);c.closePath();c.fill()};
const caixa=(c,x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const risco=(c,cor,l,...p)=>{c.strokeStyle=cor;c.lineWidth=l;c.lineCap='round';c.beginPath();for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](p[i],p[i+1]);c.stroke()};
function rosto(c,x,y,g,r,bravo){
  for(const s of[-1,1]){bola(c,x+s*g,y,r,'#fff');bola(c,x+s*g*.9,y+r*.15,r*.55,'#1d2350');bola(c,x+s*g*.9-r*.2,y-r*.15,r*.18,'#fff');
    if(bravo)risco(c,'#1d2350',r*.45,x+s*g*1.6,y-r*1.6,x+s*g*.5,y-r*.9)}
  c.strokeStyle='#1d2350';c.lineWidth=r*.4;c.lineCap='round';c.beginPath();
  bravo?c.arc(x,y+r*2.6,r*.9,Math.PI*1.15,Math.PI*1.85):c.arc(x,y+r*1.1,r*.9,.2,Math.PI-.2);c.stroke()
}
function texto(c,t,x,y,s,f,borda){c.font=`${s}px "Lilita One",Nunito,sans-serif`;c.textAlign='center';c.textBaseline='middle';
  if(borda){c.strokeStyle=borda;c.lineWidth=s*.18;c.lineJoin='round';c.strokeText(t,x,y)}c.fillStyle=f;c.fillText(t,x,y)}
function estrela(c,r,f){c.fillStyle=f;c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.5:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fill()}

const ITENS={
  brig(c){poli(c,'#ff4f7b',-13,2,13,2,9,14,-9,14);for(let i=-2;i<2;i++)poli(c,'#ffb3c7',i*6+2,3,i*6+5,3,i*4.6+4,14,i*4.6+1,14);bola(c,0,-2,12,'#5b2c1a');bola(c,-4,-6,3,'#8a4a2e');
    [[-6,1],[0,-10],[6,-3],[2,3],[-1,-4],[8,2]].forEach(([x,y],i)=>bola(c,x,y,1.7,['#ffd23f','#fff','#ff8fab'][i%3]))},
  presente(c){caixa(c,-12,-6,24,19,3,'#7a4be0');caixa(c,-14,-11,28,8,3,'#9b6ff5');c.fillStyle='#ffd23f';c.fillRect(-3,-11,6,24);
    for(const s of[-1,1]){c.save();c.translate(s*5,-14);c.rotate(s*.5);bola(c,0,0,6,'#ffd23f',3.6);c.restore()}},
  cupcake(c){poli(c,'#19b8c9',-11,1,11,1,8,14,-8,14);bola(c,-6,-2,7,'#ffc1d3');bola(c,6,-2,7,'#ffc1d3');bola(c,0,-7,8,'#ffdce6');bola(c,0,-15,3.6,'#e8274f')},
  concha(c){c.fillStyle='#ffb3a0';c.beginPath();c.moveTo(0,13);c.arc(0,0,14,Math.PI*.95,Math.PI*2.05);c.closePath();c.fill();for(const x of[-8,0,8])risco(c,'#f2745c',2,0,11,x,-9+Math.abs(x)*.4);caixa(c,-5,9,10,5,2,'#f2745c')},
  estrela(c){estrela(c,15,'#ffd23f');bola(c,-3.5,0,1.7,'#1d2350');bola(c,3.5,0,1.7,'#1d2350')},
  cristal(c){poli(c,'#5ff0e0',0,-15,11,-3,0,15,-11,-3);poli(c,'#c6fff8',0,-15,4,-3,0,15,-4,-3)},
  folha(c){c.save();c.rotate(.6);bola(c,0,0,8,'#2f9e44',14);risco(c,'#a9e34b',2,0,-10,0,15);c.restore()},
  ovo(c){bola(c,0,0,11,'#fff6e0',14);bola(c,-4,-5,3,'#ff7a59');bola(c,4,1,3.4,'#19b8c9');bola(c,-3,7,2.4,'#ffd23f')}
};
const PERIGO={
  ceu:[(c,t)=>{poli(c,'#ffd23f',-3,14,9,14,3,24,10,24,-5,42,0,28,-7,28);for(const[x,y,r]of[[-20,2,15],[20,2,15],[-7,-8,18],[10,-6,16],[0,6,18]])bola(c,x,y,r,'#5b6b93');rosto(c,0,0,8,5,1)},
    (c,t)=>{const a=Math.sin(t*14)*13;poli(c,'#c9304f',-6,-2,-30,-8-a,-16,8);poli(c,'#c9304f',6,-2,30,-8-a,16,8);bola(c,0,0,16,'#ef4565');bola(c,0,6,10,'#ffc1a6');poli(c,'#ffb020',-5,4,5,4,0,13);rosto(c,0,-4,6,4.5,1)}],
  mar:[(c,t)=>{for(let i=-2;i<3;i++)risco(c,'#f59ac9',4,i*7,6,i*7+Math.sin(t*5+i)*5,20,i*7-Math.sin(t*5+i)*4,34);c.fillStyle='#e85aa8';c.beginPath();c.arc(0,4,23,Math.PI,0);c.closePath();c.fill();bola(c,-9,-9,4,'#ffb8dc');rosto(c,0,-4,7,4.5,1)},
    (c,t)=>{for(let i=0;i<12;i++){const a=i*TAU/12;poli(c,'#e07b00',Math.cos(a-.15)*19,Math.sin(a-.15)*19,Math.cos(a)*30,Math.sin(a)*30,Math.cos(a+.15)*19,Math.sin(a+.15)*19)}bola(c,0,0,21,'#ffab2e');bola(c,0,9,13,'#fff0c9',9);rosto(c,0,-5,8,5.5,1)}],
  espaco:[(c,t)=>{c.save();c.rotate(t);poli(c,'#8d7a96',-24,-6,-10,-23,10,-21,25,-5,20,15,2,24,-18,17);bola(c,-8,-6,6,'#66566e');bola(c,9,7,5,'#66566e');bola(c,7,-11,3,'#66566e');c.restore();rosto(c,0,0,7,4.5,1)},
    (c,t)=>{bola(c,0,-7,14,'#a8f0ff',15);bola(c,0,-6,8,'#58c96b');bola(c,-3,-8,2,'#1d2350');bola(c,3,-8,2,'#1d2350');bola(c,0,5,30,'#c9c3e8',10);bola(c,0,2,24,'#9d92d6',5);for(let i=-2;i<3;i++)bola(c,i*11,8,2.6,Math.sin(t*9+i)>0?'#ffd23f':'#ff4f7b')}],
  dino:[(c,t)=>{const a=Math.sin(t*10)*14;poli(c,'#8b3fa0',-5,0,-36,-8-a,-22,9);poli(c,'#8b3fa0',5,0,36,-8-a,22,9);bola(c,0,2,13,'#b15ac7',16);poli(c,'#8b3fa0',-7,-9,0,-27,7,-9);poli(c,'#ffb020',-5,4,5,4,0,18);rosto(c,0,-3,6,4,1)},
    (c,t)=>{poli(c,'#ffb020',-14,-6,0,-44-Math.sin(t*16)*5,14,-6);poli(c,'#ff5a36',-19,-2,-8,-32,6,-8,12,-30,19,-2);bola(c,0,5,20,'#5a3a36');bola(c,-9,12,4,'#ff7a36');bola(c,10,10,3,'#ff7a36');rosto(c,0,2,7,4.5,1)}]
};
const HEROI={
  ceu(c,t,n){risco(c,'#7a4a21',2,-17,6,-10,30);risco(c,'#7a4a21',2,17,6,10,30);bola(c,0,-20,33,'#ff4f7b',36);bola(c,0,-20,21,'#ffd23f',36);bola(c,0,-20,9,'#ff4f7b',36);bola(c,-15,-36,5,'#fff9',9);
    bola(c,0,-18,14,'#fff');texto(c,n,0,-17,19,'#1d2350');bola(c,0,25,8,'#f0b48a');rosto(c,0,24,3,2);caixa(c,-13,29,26,17,5,'#b87333');risco(c,'#7a4a21',3,-12,34,12,34)},
  mar(c,t,n){const a=Math.cos(t*20)*9;bola(c,0,41,Math.abs(a)+3,'#ffd23f',4);caixa(c,-4,32,8,9,2,'#b8862b');poli(c,'#e0a800',-20,14,-37,34,-14,31);poli(c,'#e0a800',20,14,37,34,14,31);bola(c,0,-2,25,'#ffd23f',38);bola(c,-13,-20,4,'#fff9',9);
    bola(c,0,-13,15,'#c98f00');bola(c,0,-13,12,'#bdf3ff');bola(c,0,-9,7.5,'#f0b48a');rosto(c,0,-11,3,2);bola(c,0,17,11,'#fff');texto(c,n,0,18,15,'#1d2350')},
  espaco(c,t,n){const f=12+Math.sin(t*30)*5;poli(c,'#ff7a1a',-11,30,0,42+f,11,30);poli(c,'#ffd23f',-6,30,0,34+f,6,30);poli(c,'#ff4f7b',-17,8,-33,33,-13,29);poli(c,'#ff4f7b',17,8,33,33,13,29);
    c.fillStyle='#f4f2ff';c.beginPath();c.moveTo(0,-46);c.quadraticCurveTo(27,-12,15,32);c.lineTo(-15,32);c.quadraticCurveTo(-27,-12,0,-46);c.fill();c.fillStyle='#ff4f7b';c.beginPath();c.moveTo(0,-46);c.quadraticCurveTo(10,-34,14,-24);c.lineTo(-14,-24);c.quadraticCurveTo(-10,-34,0,-46);c.fill();
    bola(c,0,-8,12,'#7a4be0');bola(c,0,-8,9.5,'#bdf3ff');bola(c,0,-5,6.5,'#f0b48a');rosto(c,0,-7,2.6,1.9);texto(c,n,0,18,17,'#7a4be0')},
  dino(c,t,n){[[-17,-42,'#ff4f7b'],[17,-42,'#19b8c9'],[0,-54,'#ffd23f']].forEach(([x,y,f],i)=>{const q=x+Math.sin(t*2+i)*3;risco(c,'#fff',1.5,q,y+14,0,2);bola(c,q,y,13,f,16);if(i==2)texto(c,n,q,y,15,'#1d2350')});
    poli(c,'#2f9e44',10,14,36,30,12,33);for(const s of[-1,1]){caixa(c,s*10-5,32,10,12,4,'#2f9e44')}bola(c,0,20,18,'#4cc35c',19);bola(c,0,26,11,'#d8f5a2',12);bola(c,0,0,17,'#4cc35c',15);
    for(const x of[-9,0,9])poli(c,'#ff9e2c',x-4,-11,x,-20,x+4,-11);rosto(c,0,-2,7,5);bola(c,-11,6,3,'#ff9e9e');bola(c,11,6,3,'#ff9e9e');for(const s of[-1,1])risco(c,'#2f9e44',5,s*14,15,s*21,9+Math.sin(t*6)*3)}
};
function fundo(c,k,W,H,d,p,t){
  const T=TEMAS[k],g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,mix(T.de[0],T.de[1],p));g.addColorStop(1,mix(T.ate[0],T.ate[1],p));c.fillStyle=g;c.fillRect(0,0,W,H);
  const cic=(i,v,span)=>((i*137.5+d*v)%(span)+span)%span-120,x=i=>(i*173+60)%W;
  if(k=='ceu'){bola(c,W*.8,H*.17,60,'#fff3');bola(c,W*.8,H*.17,38,'#fff0b0');
    for(let i=0;i<9;i++){const v=i%3?.25:.5,y=cic(i,v,H+240),r=i%3?15:25;c.fillStyle=i%3?'#ffffff70':'#ffffffc0';c.beginPath();for(const[a,b,q]of[[-1.3,.2,.8],[0,0,1.15],[1.3,.2,.85]]){c.moveTo(x(i)+a*r+q*r,y+b*r);c.arc(x(i)+a*r,y+b*r,q*r,0,TAU)}c.fill()}}
  if(k=='mar'){for(let i=0;i<5;i++){const a=i*95-20+Math.sin(t*.4+i)*14;poli(c,'#ffffff14',a,0,a+34,0,a+110,H,a+20,H)}
    for(let i=0;i<18;i++){const y=H-((i*83+t*(20+i*2)-d*.1)%(H+40)+H+40)%(H+40);c.strokeStyle='#ffffff80';c.lineWidth=1.5;c.beginPath();c.arc(x(i)+Math.sin(t+i)*6,y,3+i%4*2,0,TAU);c.stroke()}
    for(let i=0;i<5;i++){const y=cic(i,.4,H+240),l=i%2;c.save();c.translate(l?W:0,y);c.scale(l?-1:1,1);for(let j=0;j<3;j++){risco(c,['#ff7a8a88','#ffb34788','#c77dff88'][(i+j)%3],13-j*2,-5,j*16,22+j*8,j*13-10,30+j*9,j*12-30);}c.restore()}}
  if(k=='espaco'){for(let i=0;i<46;i++){const y=cic(i,.1+i%4*.08,H+120);c.globalAlpha=.45+.5*Math.sin(t*2+i)**2;bola(c,x(i)+i%7,y,1+i%3*.7,'#fff')}c.globalAlpha=1;
    [['#ff9e6b','#ffd0a6',34],['#4cc3f0','#a8ecff',22],['#f071b2','#ffc0de',28]].forEach(([a,b,r],i)=>{const y=cic(i*3+1,.3,H+240),q=[60,330,290][i];bola(c,q,y,r,a);bola(c,q-r*.3,y-r*.3,r*.45,b);if(!i){c.strokeStyle='#ffe3b0';c.lineWidth=5;c.beginPath();c.ellipse(q,y,r*1.7,r*.45,-.3,-.35,Math.PI+.35);c.stroke()}})}
  if(k=='dino'){bola(c,W*.22,H*.18,46,'#fff4c0');for(let i=0;i<4;i++){const y=cic(i*2,.2,H+240);poli(c,'#a8452e55',x(i)-80,y+80,x(i)-18,y-20,x(i)+18,y-20,x(i)+80,y+80);poli(c,'#ff5a3677',x(i)-18,y-20,x(i)+18,y-20,x(i)+9,y+8,x(i)-7,y)}
    for(let i=0;i<7;i++){const y=cic(i,.55,H+240),l=i%2;c.save();c.translate(l?W+4:-4,y);c.scale(l?-1:1,1);for(let j=-2;j<3;j++){c.save();c.rotate(j*.42);bola(c,34,0,36,j%2?'#2f9e44':'#55b849',8);c.restore()}c.restore()}}
}
function cartaz(cv,k,n){const c=cv.getContext('2d'),s=cv.width/200;c.setTransform(s,0,0,s,0,0);fundo(c,k,400,460,40,.12,1);c.save();c.translate(100,112);c.scale(1.35,1.35);HEROI[k](c,1,n);c.restore();
  [[36,48],[166,64],[38,168],[164,170]].forEach(([x,y],i)=>{c.save();c.translate(x,y);if(i<2)c.scale(.8,.8);i==1?PERIGO[k][1](c,1):ITENS[TEMAS[k].item[i%3]](c);c.restore()})}

// ---------- jogo ----------
function criarJogo(raiz,dados0){
  let D=dados0,est='inicio',W=400,H=700,esc=1,letras=[],pegas=[],obj=[],part=[],pop=[],px=200,alvo=200,d=0,prox=0,t=0,tj=0,pts=0,seq=0,inv=0,tremor=0,ultLetra=0,fileira=0,vit=0,ant=0,mudo=false,ac,vivo=true,flutua=0;
  const el=document.createElement('div');el.className='game';
  el.innerHTML=`<canvas tabindex="0" aria-label="Jogo: arraste o dedo ou use as setas para os lados e junte as letras do nome"></canvas>
  <button class="ic som" type="button" aria-label="Desligar o som"></button>
  <div class="ov inicio"><div><small class="i1"></small><div class="lil i2"></div><small class="i3"></small></div><div><small style="margin-bottom:12px">Arraste para voar e junte as letras do nome</small><button class="jogar" type="button">Jogar</button><br><button class="pular" type="button">Ver o convite</button></div></div>
  <div class="ov conv" hidden><div class="card"><div class="top"><div class="lil c1"></div><div class="pts"></div></div><div class="q c2"></div><p class="l c3"></p><p class="l c4"></p><p class="premio c5"></p>
  <a class="lk mapa" target="_blank" rel="noopener">Ver no mapa</a><a class="lk agenda" target="_blank" rel="noopener">Pôr na agenda</a>
  <label>Seu nome<input class="rn" maxlength="40" autocomplete="off"></label><label style="margin-top:10px">Quantas pessoas vão<input class="rq" type="number" inputmode="numeric" min="1" max="999" value="1"></label>
  <a class="btn sim" target="_blank" rel="noopener">Confirmar no WhatsApp</a><button class="sec denovo" type="button">Jogar</button></div></div>`;
  raiz.replaceChildren(el);
  const $=q=>el.querySelector(q),cv=$('canvas'),c=cv.getContext('2d');
  const icone=()=>{$('.som').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/>${mudo?'<path d="M17 9l5 6M22 9l-5 6"/>':'<path d="M17 8.5a5 5 0 010 7M19.5 6a9 9 0 010 12"/>'}</svg>`;$('.som').ariaLabel=mudo?'Ligar o som':'Desligar o som'};icone();
  $('.som').onclick=()=>{mudo=!mudo;icone()};
  const nota=(f,dur=.12,tipo='triangle',q=0,v=.12)=>{if(mudo||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),i=ac.currentTime+q;o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(v,i);g.gain.exponentialRampToValueAtTime(.001,i+dur);o.connect(g).connect(ac.destination);o.start(i);o.stop(i+dur)};
  const ESC=[523,587,659,784,880,1047,1175,1319];
  function tam(){const r=el.getBoundingClientRect();if(!r.width)return;const q=Math.min(devicePixelRatio||1,2);cv.width=r.width*q;cv.height=r.height*q;
    // em telas largas o mundo cresce para os lados, mantendo ao menos 560 de altura
    H=Math.max(560,400*r.height/r.width);esc=cv.height/H;W=cv.width/esc;px=Math.min(px,W);}
  const ro=new ResizeObserver(tam);ro.observe(el);
  function textos(){
    const nome=D.nome||'Festa',id=+D.idade;$('.i1').textContent='Você recebeu um convite de';$('.i2').textContent=nome;
    $('.c1').textContent=id?`${nome} faz ${id} ${id==1?'ano':'anos'}!`:`Festa de ${nome}!`;
    const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(D.data||''),hm=/^(\d\d):(\d\d)$/.exec(D.hora||'');let q='';
    if(m){const dt=new Date(+m[1],m[2]-1,+m[3],hm?+hm[1]:12,hm?+hm[2]:0);q=dt.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});q=q[0].toUpperCase()+q.slice(1);if(hm)q+=`, às ${+hm[1]}h${hm[2]=='00'?'':hm[2]}`;
      const f=x=>x.getFullYear()+[x.getMonth()+1,x.getDate()].map(n=>String(n).padStart(2,'0')).join('')+'T'+[x.getHours(),x.getMinutes()].map(n=>String(n).padStart(2,'0')).join('')+'00';
      $('.agenda').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Aniversário de '+nome)+'&dates='+f(dt)+'/'+f(new Date(+dt+4*36e5))+'&location='+encodeURIComponent(D.end||D.local||'')}
    $('.agenda').hidden=!m;$('.c2').textContent=q;$('.c3').textContent=[D.local,D.end].filter(Boolean).join(', ');$('.c4').textContent=D.msg||'';
    $('.i3').hidden=$('.c5').hidden=!D.premio;$('.i3').textContent=`Quem fizer mais pontos ganha: ${D.premio}`;$('.c5').textContent=`Quem fizer mais pontos ganha: ${D.premio}. Jogue e confirme a presença para seus pontos valerem.`;
    $('.mapa').hidden=!D.end;$('.mapa').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([D.local,D.end].filter(Boolean).join(', '));
    letras=letrasDe(D.nome);if(!letras.length)letras=[...'FESTA'];sim()}
  function sim(){let f=String(D.fone||'').replace(/\D/g,'');if(f.length==10||f.length==11)f='55'+f;const ok=f.length>=12,n=$('.rn').value.trim(),q=Math.max(1,Math.min(999,Math.round(+$('.rq').value)||1));
    $('.sim').hidden=!ok;$('.sim').href=`https://wa.me/${f}?text=`+encodeURIComponent(`Oi! ${n?'Aqui é '+n+'. ':''}Confirmo presença na festa de ${D.nome||'aniversário'}: ${q} ${q==1?'pessoa':'pessoas'}.${vit?` Fiz ${pts} pontos no jogo do convite!`:''}`)}
  $('.rn').oninput=$('.rq').oninput=sim;
  function comecar(){ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume?.();est='jogo';pegas=letras.map(()=>0);obj=[];part=[];pop=[];pts=seq=inv=tj=d=vit=fileira=0;prox=100;ultLetra=0;px=alvo=W/2;$('.inicio').hidden=$('.conv').hidden=true;cv.focus({preventScroll:true})}
  function convite(){est='convite';$('.inicio').hidden=true;$('.conv').hidden=false;$('.conv').scrollTop=0;$('.pts').textContent=vit?`Você fez ${pts} pontos`:'Você foi convidado!';$('.denovo').textContent=vit?'Jogar de novo':'Jogar';sim()}
  $('.jogar').onclick=$('.denovo').onclick=comecar;$('.pular').onclick=()=>{vit=0;convite()};
  const mira=e=>{if(est=='jogo'){const r=cv.getBoundingClientRect();alvo=(e.clientX-r.left)/r.width*W}};
  cv.onpointerdown=e=>{cv.setPointerCapture?.(e.pointerId);mira(e)};cv.onpointermove=mira;
  const tec={};cv.onkeydown=e=>{if(/^Arrow(Left|Right)$|^[adAD]$/.test(e.key)){tec[/Left|a/i.test(e.key)&&!/Right/.test(e.key)?'e':'d']=1;e.preventDefault()}};cv.onkeyup=e=>{tec[/Left|a/i.test(e.key)&&!/Right/.test(e.key)?'e':'d']=0};cv.onblur=()=>{tec.e=tec.d=0};
  const faixa=()=>{const l=Math.min(W,520);return[(W-l)/2+42,(W+l)/2-42]};
  const rnd=(a,b)=>a+Math.random()*(b-a);
  function nascer(){
    const[a,b]=faixa(),falta=pegas.indexOf(0),ini=-60,larg=b-a,dif=Math.min(1,tj/30);
    const ritmo=Math.min(4.5,Math.max(2.2,34/letras.length));
    if(falta>=0&&tj-ultLetra>ritmo&&!obj.some(o=>o.k=='L')){ultLetra=tj;obj.push({k:'L',i:falta,x:rnd(a+15,b-15),y:ini,r:27});prox=d+120;return}
    fileira++;
    if(fileira%2){const n=5,x0=rnd(a,b),am=rnd(-1,1)*larg*.4,item=TEMAS[D.tema].item[fileira%3|0];for(let i=0;i<n;i++)obj.push({k:'I',v:item,x:Math.max(a,Math.min(b,x0+am*Math.sin(i/n*Math.PI))),y:ini-i*42,r:17});prox=d+n*42+50}
    else{const dois=larg>250&&Math.random()<.25+dif*.4,x=rnd(a,b),mv=Math.random()<dif*.6?rnd(30,55):0;const nv=(x)=>obj.push({k:'P',v:Math.random()*2|0,x,bx:x,mv,y:ini,r:21,f:rnd(0,6)});nv(x);if(dois)nv(x<W/2?Math.min(b,x+larg*.55):Math.max(a,x-larg*.55));prox=d+130}
  }
  const CON=['#ff4f7b','#ffd23f','#19b8c9','#7a4be0','#fff'];
  const chuva=(x,y,n,v=200)=>{for(let i=0;i<(calmo?n/4:n);i++){const a=rnd(0,TAU),q=rnd(.3,1)*v;part.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,v:rnd(.6,1.5),c:CON[i%5],g:rnd(0,6)})}};
  const avisa=(s,x,y,g=24)=>pop.push({s,x:Math.max(60,Math.min(W-60,x)),y,v:1,g});
  function passo(dt){
    t+=dt;const hy=H*.74;
    if(est=='inicio'){px=W/2+Math.sin(t*.8)*Math.min(90,W*.22);d+=40*dt}
    else if(est=='convite')d+=25*dt;
    else{
      const vel=calmo?170:190+Math.min(1,tj/35)*95;tj+=dt;d+=vel*dt;inv-=dt;tremor=Math.max(0,tremor-dt*3);
      if(est=='jogo'){if(tec.e||tec.d)alvo=px+((tec.d||0)-(tec.e||0))*70;const[a,b]=faixa();alvo=Math.max(a-14,Math.min(b+14,alvo));px+=(alvo-px)*Math.min(1,dt*11);if(d>prox)nascer();
        if(tj>75&&pegas.includes(0)){pegas=pegas.map(()=>1);ganhou()}}
      else{flutua+=dt;if(flutua>1.7){convite()}}
      for(const o of obj){o.y+=vel*dt;if(o.mv){o.x=o.bx+Math.sin(t*1.8+o.f)*o.mv}
        if(est!='jogo'||o.fim)continue;const dx=o.x-px,dy=Math.min(Math.abs(o.y-hy+20),Math.abs(o.y-hy-14)),q=o.r+(o.k=='P'?16:26);
        if(dx*dx+dy*dy<q*q){
          if(o.k=='I'){o.fim=1;seq++;const m=1+Math.min(4,seq/6|0);pts+=10*m;nota(ESC[seq%8],.1);chuva(o.x,o.y,4,90);if(seq%6==0&&seq<=24)avisa('x'+m,o.x,o.y-20,30)}
          else if(o.k=='L'){o.fim=1;pegas[o.i]=1;pts+=100;chuva(o.x,o.y,22);avisa('+100',o.x,o.y-24);[0,2,4].forEach((n,i)=>nota(ESC[n+1],.18,'triangle',i*.07,.15));if(!pegas.includes(0)){pts+=500;ganhou()}}
          else if(inv<=0){inv=1.3;seq=0;tremor=calmo?0:1;avisa('Opa!',px,hy-60);nota(140,.25,'sawtooth',0,.09);navigator.vibrate?.(60)}}}
      obj=obj.filter(o=>!o.fim&&o.y<H+80)}
    for(const p of part){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.v-=dt}part=part.filter(p=>p.v>0);
    for(const p of pop){p.y-=46*dt;p.v-=dt*1.1}pop=pop.filter(p=>p.v>0)}
  function ganhou(){est='fim';vit=1;flutua=0;obj=obj.filter(o=>o.k!='P');chuva(W/2,H*.4,130,420);[0,2,3,5,7].forEach((n,i)=>nota(ESC[n],.3,'triangle',i*.12,.16))}
  function pinta(){
    c.setTransform(esc,0,0,esc,0,0);const p=est=='jogo'||est=='fim'?Math.min(1,pegas.filter(Boolean).length/letras.length):est=='convite'?1:0;
    pinta.p=(pinta.p??p)+(p-(pinta.p??p))*.04;fundo(c,D.tema,W,H,d,pinta.p,t);
    if(tremor)c.translate(Math.sin(t*70)*tremor*6,0);
    for(const o of obj){c.save();c.translate(o.x,o.y);
      if(o.k=='I'){c.rotate(Math.sin(t*3+o.y*.01)*.15);c.scale(1.15,1.15);ITENS[o.v](c)}else if(o.k=='P')PERIGO[D.tema][o.v](c,t+o.f);
      else{const s=1+Math.sin(t*7)*.06;c.scale(s,s);bola(c,0,0,37,'#ffffff55');bola(c,0,0,29,'#fff');bola(c,0,0,25,'#ff4f7b');texto(c,letras[o.i],0,2,32,'#fff')}c.restore()}
    if(est!='convite'){const y=H*(est=='inicio'?.52:.74)-(est=='fim'?flutua**2*H*.42:0);c.save();c.translate(px,y+Math.sin(t*3)*4);c.rotate(est=='jogo'?Math.max(-.3,Math.min(.3,(alvo-px)*.004)):Math.sin(t*1.5)*.06);if(est=='inicio')c.scale(1.5,1.5);if(inv>0&&est=='jogo')c.globalAlpha=Math.sin(t*28)>0?.45:1;HEROI[D.tema](c,t,D.idade||'');c.restore()}
    for(const q of part){c.save();c.globalAlpha=Math.min(1,q.v*2);c.translate(q.x,q.y);c.rotate(q.g+t*5);c.fillStyle=q.c;c.fillRect(-4,-2.5,8,5);c.restore()}
    for(const q of pop){c.globalAlpha=Math.min(1,q.v*2);texto(c,q.s,q.x,q.y,q.g,'#fff','#1d2350');c.globalAlpha=1}
    if(est=='jogo'||est=='fim'){const n=letras.length,l=Math.min(42,(Math.min(W,520)-24)/n),x0=W/2-l*n/2;
      letras.forEach((s,i)=>{caixa(c,x0+i*l+2,62,l-4,l*1.08,l*.24,pegas[i]?'#ffd23f':'#1d235066');texto(c,s,x0+i*l+l/2,62+l*.57,l*.68,pegas[i]?'#1d2350':'#ffffff88')});
      texto(c,String(pts),W/2,34,30,'#fff','#1d2350')}
  }
  function laco(a){if(!vivo)return;const dt=Math.min(.04,(a-ant)/1000||0);ant=a;passo(dt);pinta();requestAnimationFrame(laco)}
  textos();tam();requestAnimationFrame(laco);
  return{el,comecar,convite,
    mudar(n){D=n;textos();if(est=='jogo'||est=='fim'){est='inicio';$('.inicio').hidden=false}},
    inicio(){est='inicio';$('.conv').hidden=true;$('.inicio').hidden=false},
    estado:()=>({est,W,H,px,obj,letras,pegas,pts,tj})}
}
