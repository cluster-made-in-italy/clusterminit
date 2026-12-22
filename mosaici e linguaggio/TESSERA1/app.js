let P={a:16,w:1.6,W:200,H:200,cut:null};let FELT=null;
{
const $=id=>document.getElementById(id),TP=2*Math.PI;
const fmt=(x,d=0)=>Number(x).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
// ---------- materiali e trame ----------
const COLS=[['Naturale','#cdbb9c','#e6d8bd','#a8977a'],['Antracite','#4a4642','#6b665f','#2f2c29'],['Porfido','#8e2f35','#b35a4c','#6a1f26'],['Serpentino','#3f5d4b','#6c8a72','#2b4235']];
function tex(base,light,dark,n,seed,soft){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<n;i++){const x=r()*256,y=r()*256,a=r()*TP,L=(soft?10:6)+r()*(soft?22:14);g.strokeStyle=r()<.5?light:dark;g.globalAlpha=(soft?.18:.3)+r()*.35;g.lineWidth=.5+r()*(soft?1.2:.8);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+.7)*L/2,y+Math.sin(a+.7)*L/2,x+Math.cos(a)*L,y+Math.sin(a)*L);g.stroke()}return c}
const TEX={};function texFor(ci){if(!TEX[ci]){const[_,b,l,d]=COLS[ci];const mix=(h,t)=>{const n=parseInt(h.slice(1),16),R=n>>16,G=n>>8&255,B=n&255;return`rgb(${Math.round(R+(255-R)*t)},${Math.round(G+(255-G)*t)},${Math.round(B+(255-B)*t)})`};
 TEX[ci]={dense:tex(b,l,d,3200,7,false),soft:tex(mix(b,.45),mix(l,.5),mix(b,.2),1600,11,true)}}return TEX[ci]}
// ---------- processi ----------
const PROC={
 feltratura:{n:'Feltratura differenziata',d:'Le tessere sono feltrate a fondo e diventano dense e rigide; tra una tessera e l’altra il feltro resta leggero e fa da cerniera. Nessun foro: il pannello resta continuo.'},
 restringimento:{n:'Restringimento differenziato',d:'Strati con ritiro diverso, uniti con l’agugliatura: dove il ritiro è maggiore il pannello si chiude e le tessere restano in rilievo. Dopo il trattamento il feltro parte dallo stato chiuso e si apre in trazione.'},
 filati:{n:'Deposizione di filati',d:'Fibre e filati deposti lungo i contorni delle tessere, per esempio con la stampante a getto di fibra STAGEF di Trafi, e fissati con l’agugliatura su un feltro leggero o su un tessuto: il telaio di filato irrigidisce la tessera, il supporto lavora da cerniera.'},
 finissaggio:{n:'Finissaggio selettivo',d:'Un prodotto bio-based applicato solo sulle tessere le irrigidisce; il resto del feltro rimane morbido. Si usa chimica solo dove serve.'},
 taglio:{n:'Taglio (riferimento)',d:'Il metodo della letteratura: tagli laser in un feltro finito. È il termine di confronto: semplice, ma i tagli riducono la resistenza a trazione.'}};
// ---------- motore: dati del motivo ----------
const dataOf=i=>tsData(CAT[i]);
const cutIdx=D=>(P.cut??D.cut0)*(D.N-1);
function strainD(D,q){const ci=cutIdx(D),fc=tsFrame(D,ci),fi=ci+q*(D.N-1-ci),f=tsFrame(D,fi),rel=x=>({ex:(1+x.ex)/(1+fc.ex)-1,ey:(1+x.ey)/(1+fc.ey)-1}),s=rel(f),h=Math.max(.5,(D.N-1)*.004),a=rel(tsFrame(D,fi-h)),b=rel(tsFrame(D,fi+h)),dx=b.ex-a.ex;
 const{A1,A2}=MECH.unpack(D.M,f.X),det=Math.abs(A1[0]*A2[1]-A1[1]*A2[0]);return{ex:s.ex,ey:s.ey,nu:Math.abs(dx)>1e-7?-(b.ey-a.ey)/dx:NaN,fi,open:1-D.uA/det}}
function maxStrain(D){let mx=0,my=0;for(let i=0;i<=20;i++){const s=strainD(D,i/20);mx=Math.max(mx,s.ex);my=Math.max(my,s.ey)}return[mx,my]}
function geom(D,fi,hw,hh,a){const o=P.a;P.a=a;const G=tsGeom(fi,hw,hh,D);P.a=o;return G}
// ---------- disegno del motivo con un processo ----------
function poly(g,V,F){g.beginPath();V.forEach((p,i)=>{const q=F(p);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath()}
function drawPat(g,G,proc,ci,F,k,a,w,box){const T=texFor(ci),pd=g.createPattern(T.dense,'repeat'),ps=g.createPattern(T.soft,'repeat');
 g.fillStyle=proc==='taglio'?'#1d1a17':ps;g.fillRect(box[0],box[1],box[2],box[3]);
 const vis=G.T.filter(t=>{const c=F(t.c);return c[0]>box[0]-a*k*2&&c[0]<box[0]+box[2]+a*k*2&&c[1]>box[1]-a*k*2&&c[1]<box[1]+box[3]+a*k*2});
 if(proc==='restringimento'){vis.forEach(t=>{g.save();g.translate(k*a*.06,k*a*.08);poly(g,t.v,F);g.fillStyle='rgba(0,0,0,.35)';g.fill();g.restore()})}
 vis.forEach(t=>{poly(g,t.v,F);
  if(proc==='filati'){g.fillStyle=pd;g.globalAlpha=.55;g.fill();g.globalAlpha=1;g.strokeStyle=['#5b3a26','#e6dccb','#f2dcc9','#dbe6d2'][ci];g.lineWidth=Math.max(1.4,a*k*.1);g.lineJoin='round';g.stroke();g.strokeStyle='rgba(60,30,20,.5)';g.lineWidth=Math.max(.5,a*k*.025);g.setLineDash([Math.max(2,a*k*.08),Math.max(2,a*k*.06)]);g.stroke();g.setLineDash([]);return}
  g.fillStyle=pd;g.fill();
  if(proc==='restringimento'){const c=F(t.c),r=a*k*.7,gr=g.createRadialGradient(c[0]-r*.3,c[1]-r*.35,r*.05,c[0],c[1],r*1.1);gr.addColorStop(0,'rgba(255,255,255,.32)');gr.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=gr;g.fill()}
  if(proc==='finissaggio'){g.fillStyle='rgba(176,138,62,.33)';g.fill();const c=F(t.c),gr=g.createLinearGradient(c[0]-a*k/2,c[1]-a*k/2,c[0]+a*k/2,c[1]+a*k/2);gr.addColorStop(0,'rgba(255,255,255,.28)');gr.addColorStop(.5,'rgba(255,255,255,0)');g.fillStyle=gr;g.fill()}
  g.strokeStyle=proc==='taglio'?'rgba(0,0,0,.5)':'rgba(0,0,0,.25)';g.lineWidth=1;g.stroke()});
 if(proc==='taglio'||proc==='feltratura'){const r=Math.max(1.2,w*k/2);G.H.forEach(h=>{const p=F(h);if(p[0]<box[0]-5||p[0]>box[0]+box[2]+5||p[1]<box[1]-5||p[1]>box[1]+box[3]+5)return;g.beginPath();g.arc(p[0],p[1],r,0,TP);g.fillStyle=proc==='taglio'?pd:'rgba(255,255,255,.18)';g.fill()})}}
// ---------- laboratorio ----------
const L={m:1,proc:'feltratura',ci:0,s:.55,t:3,shr:0,play:null};
function chips(el,sel,onPick){el.innerHTML=CAT.map((c,i)=>`<button class="chip" data-i="${i}" aria-pressed="${i===sel}"><canvas width="140" height="140"></canvas>${TILES.find(t=>t.id===c.id).l}</button>`).join('');
 FELT=texFor(L.ci).dense;el.querySelectorAll('.chip').forEach(b=>{tsThumb(b.querySelector('canvas'),CAT[+b.dataset.i]);b.onclick=()=>onPick(+b.dataset.i)})}
function seg(el,items,cur,on){el.innerHTML=items.map(([v,l])=>`<button class="b" data-v="${v}" aria-pressed="${String(v)===String(cur)}">${l}</button>`).join('');el.querySelectorAll('button').forEach(b=>b.onclick=()=>on(b.dataset.v))}
function labUI(){chips($('motL'),L.m,i=>{L.m=i;P.cut=null;labUI();drawLab()});seg($('prL'),Object.entries(PROC).map(([k,v])=>[k,v.n]),L.proc,v=>{L.proc=v;labUI();drawLab()});
 seg($('colL'),COLS.map((c,i)=>[i,c[0]]),L.ci,v=>{L.ci=+v;labUI();drawLab()});$('pInfo').textContent=PROC[L.proc].d;
 const D=dataOf(L.m);$('mInfo').textContent=`${TILES.find(t=>t.id===CAT[L.m].id).l} · ${D.descr} · ${D.dof===1?'1 grado di libertà':D.dof+' gradi di libertà'}`}
function sliders(){[['aL','oA','a',' mm'],['wL','oW','w',' mm'],['tL','oT','t',' mm'],['pL','oP','W',' mm'],['rL','oR','shr',' %']].forEach(([i,o,k,u])=>{const e=$(i),f=()=>{const v=+e.value;if(k==='t')L.t=v;else if(k==='shr')L.shr=v/100;else if(k==='W'){P.W=P.H=v}else P[k]=v;$(o).textContent=fmt(v,k==='w'||k==='t'?1:0)+u+(k==='W'?' × '+v+' mm':'')};e.oninput=()=>{f();drawLab()};f()});
 $('sL').oninput=()=>{L.s=+$('sL').value;drawLab()};}
function drawLab(){const cv=$('cvL'),g=cv.getContext('2d'),W=cv.width,H=cv.height,D=dataOf(L.m),st=strainD(D,L.s),[mx,my]=maxStrain(D);
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#f0e9dd';g.fillRect(0,0,W,H);const k=Math.min((W-60)/(P.W*(1+mx)),(H-60)/(P.H*(1+my))),cx=W/2,cy=H/2,F=p=>[cx+p[0]*k,cy-p[1]*k];
 const ae=P.a*(1-L.shr),we=P.w*(1-L.shr),pw=P.W*(1+st.ex)*k,ph=P.H*(1+st.ey)*k,box=[cx-pw/2,cy-ph/2,pw,ph];const G=geom(D,st.fi,P.W*(1+st.ex)/2+3*ae,P.H*(1+st.ey)/2+3*ae,ae);
 g.save();g.beginPath();g.rect(...box);g.clip();drawPat(g,G,L.proc,L.ci,F,k,ae,we,box);g.restore();
 g.strokeStyle='#8e2f35';g.setLineDash([6,5]);g.strokeRect(cx-P.W*k/2,cy-P.H*k/2,P.W*k,P.H*k);g.setLineDash([]);
 g.fillStyle='#4a4038';g.font='22px IBM Plex Sans,sans-serif';g.fillText('◀',box[0]-28,cy+8);g.fillText('▶',box[0]+pw+8,cy+8);
 $('oS').textContent=fmt(100*st.ex,1)+' %';
 $('kL').innerHTML=[[fmt(100*st.ex,1)+' %','allungamento'],[fmt(100*st.ey,1)+' %','allargamento'],[isNaN(st.nu)?'—':fmt(st.nu,2),'coeff. di Poisson'],[fmt(100*st.open,0)+' %','area aperta'],[fmt(P.W*(1+st.ex),0)+' × '+fmt(P.H*(1+st.ey),0),'mm ora'],[fmt(ae,1)+' mm','tessera dopo il ritiro']].map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join('');
 checks($('ckL'),D,ae,we,L.t,P.W);if(L.shr>0)$('ckL').insertAdjacentHTML('beforeend',`<li class="w">Il ritiro del ${fmt(100*L.shr,0)}% riduce la tessera da ${fmt(P.a,1)} a ${fmt(ae,1)} mm e la cerniera da ${fmt(P.w,1)} a ${fmt(we,1)} mm. Per ottenere tessere di ${fmt(P.a,1)} mm il motivo va disegnato a ${fmt(P.a/(1-L.shr),1)} mm.</li>`);chart(D)}
function checks(el,D,a,w,t,Wd){const m=[],r=w/a;
 if(!D.ok)m.push(['e','Con queste tessere non c’è un meccanismo.']);
 m.push(D.dof>1?['w',`${D.dof} gradi di libertà: il percorso mostrato è quello che allunga di più; nel feltro la via la sceglie la rigidezza delle cerniere.`]:['','Un solo grado di libertà: movimento determinato.']);
 m.push(r<.05?['e','Cerniera sotto il 5% del lato: rischio di strappo.']:r>.2?['w','Cerniera sopra il 20% del lato: le tessere ruotano poco.']:['','Cerniera tra il 5 e il 20% del lato della tessera.']);
 m.push(w<t/2?['w','Cerniera più stretta di metà spessore: nel feltro spesso tende a lavorare a taglio anziché a flessione.']:['','Cerniera non più stretta di metà spessore.']);
 m.push(Wd/a<5?['w','Meno di 5 tessere sul lato: il bordo pesa molto sul comportamento.']:['',`${fmt(Wd/a,0)} tessere sul lato.`]);
 el.innerHTML=m.map(([c,s])=>`<li class="${c}">${s}</li>`).join('')}
function chart(D){const cv=$('chL'),g=cv.getContext('2d'),W=cv.width,H=cv.height,pts=[...Array(41)].map((_,i)=>strainD(D,i/40)),xm=Math.max(.05,...pts.map(p=>p.ex)),ys=pts.map(p=>p.ey).concat(pts.map(p=>-.3*p.ex)),y0=Math.min(0,...ys),y1=Math.max(.02,...ys);
 g.clearRect(0,0,W,H);const X=x=>50+x/xm*(W-70),Y=y=>H-30-(y-y0)/(y1-y0)*(H-50);g.strokeStyle='#bbb';g.lineWidth=1;g.beginPath();g.moveTo(50,Y(0));g.lineTo(W-20,Y(0));g.moveTo(50,10);g.lineTo(50,H-30);g.stroke();
 g.fillStyle='#8a8178';g.font='16px IBM Plex Sans,sans-serif';g.fillText('allungamento',W-130,H-8);g.fillText('allargamento',56,22);g.fillText(fmt(100*xm,0)+' %',X(xm)-40,H-8);
 g.strokeStyle='#8a8178';g.setLineDash([6,5]);g.beginPath();g.moveTo(X(0),Y(0));g.lineTo(X(xm),Y(-.3*xm));g.stroke();g.setLineDash([]);
 g.strokeStyle='#8e2f35';g.lineWidth=3;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(X(p.ex),Y(p.ey)):g.moveTo(X(p.ex),Y(p.ey)));g.stroke();
 const s=strainD(D,L.s);g.fillStyle='#8e2f35';g.beginPath();g.arc(X(s.ex),Y(s.ey),6,0,TP);g.fill()}
function play(btn,key,setter,draw){if(L[key]){cancelAnimationFrame(L[key]);L[key]=null;btn.textContent=btn.dataset.l;return}btn.dataset.l=btn.textContent;btn.textContent='Ferma';const t0=performance.now();
 const f=t=>{const q=.5-.5*Math.cos((t-t0)/2200*Math.PI);setter(q);draw();L[key]=requestAnimationFrame(f)};L[key]=requestAnimationFrame(f)}
$('playL').onclick=()=>play($('playL'),'play',q=>{L.s=q;$('sL').value=q},drawLab);
// ---------- realizzazioni ----------
const APPS=[
 {id:'tomaia',n:'Tomaia di calzatura',m:12,proc:'restringimento',ci:1,a:10,w:1.2,t:2.5,gsm:450,W:270,H:130,
  path:'M-135,60 L-132,-45 C-130,-62 -112,-66 -100,-56 C-85,-42 -62,-36 -40,-38 C0,-42 40,-24 80,-4 C112,12 133,24 135,42 L135,60 Z',
  uso:'La tomaia si tende in calzata e si piega a ogni passo. Un feltro auxetico si allarga dove viene tirato, invece di restringersi, e segue meglio le superfici a doppia curvatura del piede.',
  req:['Resistenza ad abrasione e flessione ripetuta','Traspirabilità e comfort','Cuciture e incollaggi su feltro strutturato'],chi:'Brand di calzature; utilizzatore per componenti; calzaturifici tramite le open call FSTP.'},
 {id:'soletta',n:'Soletta e sottopiede',m:1,proc:'feltratura',ci:0,a:8,w:1,t:5,gsm:900,W:270,H:100,
  path:'M-128,8 C-138,-28 -106,-46 -70,-41 C-25,-36 20,-48 70,-50 C115,-52 140,-26 134,6 C128,36 96,47 60,44 C20,40 -20,32 -60,40 C-100,48 -122,34 -128,8 Z',
  uso:'Feltratura densa sotto tallone e avampiede, morbida altrove. Nei materiali auxetici la letteratura riporta una maggiore resistenza all’indentazione: per i feltri va verificata.',
  req:['Ritorno elastico sotto carico ciclico','Gestione dell’umidità (la lana assorbe vapore)','Lavabilità e stabilità dimensionale'],chi:'Brand di calzature o di plantari; open call FSTP per laboratori ortopedici.'},
 {id:'ginocchiera',n:'Ginocchiera e protezioni',m:2,proc:'filati',ci:1,a:14,w:2,t:6,gsm:1100,W:180,H:230,
  path:'M0,-115 C60,-115 90,-80 90,-20 C90,50 50,100 0,115 C-50,100 -90,50 -90,-20 C-90,-80 -60,-115 0,-115 Z',
  uso:'Il ginocchio piegato è una cupola: un pannello che si allarga in entrambe le direzioni la segue senza pieghe. Il telaio di filato sulle tessere distribuisce il carico.',
  req:['Assorbimento d’urto misurato con prove normate','Durata della cerniera in flessione','Lavaggio'],chi:'Brand di abbigliamento sportivo o da lavoro; utilizzatori nel settore dei dispositivi di protezione.'},
 {id:'pannello',n:'Pannello fonoassorbente d’arredo',m:10,proc:'feltratura',ci:2,a:30,w:3,t:10,gsm:1500,W:600,H:600,
  path:'M-280,-300 L280,-300 Q300,-300 300,-280 L300,280 Q300,300 280,300 L-280,300 Q-300,300 -300,280 L-300,-280 Q-300,-300 -280,-300 Z',
  uso:'Un pannello che si tende su un telaio curvo senza grinze e porta un motivo di origine cosmatesca. La lana è già impiegata nei pannelli fonoassorbenti; l’effetto del motivo sull’assorbimento va misurato.',
  req:['Coefficiente di assorbimento acustico','Reazione al fuoco per l’arredo','Stabilità del motivo nel tempo'],chi:'Aziende dell’arredo e del contract; produttore di feltri per la scala industriale.'},
 {id:'borsa',n:'Borsa conformabile',m:8,proc:'filati',ci:2,a:18,w:1.8,t:3,gsm:600,W:300,H:220,
  path:'M-150,-110 L150,-110 L128,100 Q125,110 115,110 L-115,110 Q-125,110 -128,100 Z',
  uso:'Il corpo della borsa si apre quando viene caricato e torna alla forma iniziale: un accessorio moda che mostra la struttura invece di nasconderla.',
  req:['Resistenza delle cerniere al carico','Aspetto e mano del feltro','Ritorno alla forma'],chi:'Brand di accessori moda; laboratori di pelletteria e accessori tramite FSTP.'},
 {id:'polsiera',n:'Supporto ortopedico (polsiera)',m:0,proc:'finissaggio',ci:0,a:8,w:1,t:2.5,gsm:420,W:220,H:90,
  path:'M-100,-45 L100,-45 Q110,-45 110,-35 L110,35 Q110,45 100,45 L-100,45 Q-110,45 -110,35 L-110,-35 Q-110,-45 -100,-45 Z M58,-8 a16,12 0 1,0 0.1,0 Z',
  uso:'Il polso ha sezioni che cambiano: un supporto auxetico si allarga dove si tende senza stringere altrove. Le tessere sono irrigidite con il finissaggio selettivo bio-based.',
  req:['Compatibilità con la pelle della finitura bio-based','Se è un dispositivo medico, si applica il regolamento europeo sui dispositivi medici','Lavaggio e igiene'],chi:'Utilizzatore del settore ortopedico; open call FSTP per PMI di dispositivi.'}];
APPS.push(
 {id:'tessuto',n:'Tessuto per capospalla',m:4,proc:'filati',ci:2,a:20,w:2,t:1.5,gsm:380,W:480,H:560,mat:'supporto in tessuto, fibre e filati rigenerati deposti',
  path:'M-200,-280 L200,-280 L215,-150 Q188,-110 200,-60 L240,280 L-240,280 L-200,-60 Q-188,-110 -215,-150 Z',
  uso:'È il mercato che i clienti di Trafi hanno premiato con STAGEF: tessuti decorati in rilievo e capispalla con motivi di filo o fibre. Se il motivo deposto lungo i contorni delle tessere è anche un meccanismo auxetico, il tessuto si allarga dove si tende (spalle, gomiti, schiena) e segue il corpo in movimento.',
  req:['Mano e drappeggio del tessuto con il motivo','Tenuta del fissaggio per agugliatura al lavaggio','Ripetibilità del motivo su capi pre-tagliati'],chi:'Brand di moda e capispalla; confezioni e laboratori tramite le open call FSTP.'},
 {id:'interno',n:'Tessuto d’interno (rivestimento)',m:6,proc:'finissaggio',ci:3,a:24,w:2.4,t:2,gsm:450,W:520,H:480,mat:'tessuto d’arredo con finissaggio selettivo bio-based',
  path:'M-260,240 L-260,-120 C-260,-220 -160,-240 0,-240 C160,-240 260,-220 260,-120 L260,240 Z',
  uso:'Rivestimento per sedute, schienali e testiere imbottite, o tendaggio: un tessuto che si allarga in entrambe le direzioni segue le doppie curvature dell’imbottito con meno grinze, tagli e cuciture.',
  req:['Resistenza all’abrasione per l’arredo (prove Martindale)','Reazione al fuoco','Solidità del colore alla luce'],chi:'Aziende dell’arredo e del contract, editori di tessuti d’arredo.'});
const R={i:0,s:.5,m:null,proc:null,play:null};
function appCfg(){const A=APPS[R.i];return{...A,m:R.m??A.m,proc:R.proc??A.proc}}
function realUI(){seg($('apps'),APPS.map((a,i)=>[i,a.n]),R.i,v=>{R.i=+v;R.m=null;R.proc=null;realUI();drawReal()});const A=appCfg();
 $('infoR').innerHTML=`<h2>${A.n}</h2><p>${A.uso}</p><h3>Configurazione proposta</h3>
 <p class="note">Motivo</p><select id="rM" class="b" style="width:100%">${CAT.map((c,i)=>`<option value="${i}" ${i===A.m?'selected':''}>${TILES.find(t=>t.id===c.id).l} · ${dataOf(i).descr.split(' (')[0]}</option>`).join('')}</select>
 <p class="note">Processo</p><select id="rP" class="b" style="width:100%">${Object.entries(PROC).map(([k,v])=>`<option value="${k}" ${k===A.proc?'selected':''}>${v.n}</option>`).join('')}</select>
 <p style="font-size:14px">Tessera ${A.a} mm · cerniera ${fmt(A.w,1)} mm · spessore ${fmt(A.t,1)} mm · ${A.gsm} g/m² · ${A.mat||'lana rigenerata '+COLS[A.ci][0].toLowerCase()}</p>
 <h3>Requisiti da provare</h3><ul class="chk">${A.req.map(r=>`<li class="w">${r}</li>`).join('')}</ul><h3>Chi serve nel consorzio</h3><p style="font-size:14px">${A.chi}</p><h3>Verifiche</h3><ul class="chk" id="ckR"></ul>`;
 $('rM').onchange=e=>{R.m=+e.target.value;realUI();drawReal()};$('rP').onchange=e=>{R.proc=e.target.value;drawReal()}}
function drawReal(){const A=appCfg(),cv=$('cvR'),g=cv.getContext('2d'),W=cv.width,H=cv.height,D=dataOf(A.m),st=strainD(D,R.s),[mx,my]=maxStrain(D);
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#f0e9dd';g.fillRect(0,0,W,H);const ex=A.id==='borsa'?60:0,k=Math.min((W-80)/(A.W*(1+mx)),(H-80)/(A.H*(1+my)+ex)),cx=W/2,cy=H/2+ex*k/2,F=p=>[cx+p[0]*k,cy-p[1]*k],sx=1+st.ex,sy=1+st.ey;
 const path=new Path2D(A.path),G=geom(D,st.fi,A.W*sx/2+3*A.a,A.H*sy/2+3*A.a,A.a),box=[cx-A.W*sx*k/2,cy-A.H*sy*k/2,A.W*sx*k,A.H*sy*k];
 g.save();g.translate(cx,cy);g.scale(k*sx,k*sy);g.clip(path,'evenodd');g.setTransform(1,0,0,1,0,0);drawPat(g,G,A.proc,A.ci,F,k,A.a,A.w,box);g.restore();
 g.save();g.translate(cx,cy);g.scale(k*sx,k*sy);g.lineWidth=2/(k*Math.min(sx,sy));g.strokeStyle='#241c16';g.stroke(path);g.restore();
 if(A.id==='borsa'){g.strokeStyle='#241c16';g.lineWidth=Math.max(3,6*k);g.beginPath();g.ellipse(cx,cy-110*k*sy,70*k*sx,55*k*sy,0,Math.PI,TP);g.stroke()}
 g.save();g.translate(cx,cy);g.scale(k,k);g.setLineDash([5/k,4/k]);g.strokeStyle='rgba(142,47,53,.7)';g.lineWidth=1.5/k;g.stroke(path);g.restore();
 const area=pathArea(A);$('oSR').textContent=fmt(100*st.ex,1)+' %';
 $('kR').innerHTML=[[fmt(A.W*sx,0)+' × '+fmt(A.H*sy,0),'mm ora (tratteggio: a riposo)'],[fmt(100*st.ex,1)+' %','allungamento'],[fmt(100*st.ey,1)+' %','allargamento'],[isNaN(st.nu)?'—':fmt(st.nu,2),'coeff. di Poisson'],[fmt(area*A.gsm/1e4,0)+' g','massa indicativa ('+fmt(area,0)+' cm²)']].map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join('');
 checks($('ckR'),D,A.a,A.w,A.t,Math.min(A.W,A.H))}
const PA={};function pathArea(A){if(PA[A.id])return PA[A.id];const c=document.createElement('canvas'),g=c.getContext('2d'),p=new Path2D(A.path),n=160;let hit=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=-A.W/2+(i+.5)*A.W/n,y=-A.H/2+(j+.5)*A.H/n;if(g.isPointInPath(p,x,y,'evenodd'))hit++}return PA[A.id]=hit/(n*n)*A.W*A.H/100}
$('sR').oninput=()=>{R.s=+$('sR').value;drawReal()};
$('playR').onclick=()=>play($('playR'),'playR',q=>{R.s=q;$('sR').value=q},drawReal);
$('toLab').onclick=()=>{const A=appCfg();L.m=A.m;L.proc=A.proc;L.ci=A.ci;P.a=A.a;P.w=A.w;L.t=A.t;P.W=P.H=Math.min(400,Math.max(80,Math.round(Math.min(A.W,A.H)/10)*10));$('aL').value=A.a;$('wL').value=A.w;$('tL').value=A.t;$('pL').value=P.W;sliders();labUI();show('lab');drawLab()};
// ---------- progetto ----------
const FUN=[['1. Materiali rinnovabili',[[0,'Produttore europeo di lana rigenerata da riciclo meccanico di materiali pre- e post-consumo, con LCA o EPD dei propri materiali.']]],
 ['2. Chimica sostenibile',[[1,'ITM-CNR, Istituto per la Tecnologia delle Membrane','scienza dei materiali e delle membrane, materiali sostenibili, trattamento e riuso delle acque di processo'],[0,'Fornitore di formulazioni bio-based o da sottoprodotti per il finissaggio tessile, capace di produrle in quantità industriali.']]],
 ['3. Brand',[[0,'Marchio europeo di calzature, abbigliamento sportivo, accessori moda o arredo, disposto a sviluppare e provare i prodotti dimostratori.']]],
 ['4. Utilizzatori commerciali',[[0,'Produttore di componenti (calzatura, arredo, protezioni, ortopedia) che integra i feltri nei propri prodotti e li valida in produzione.']]],
 ['5. Tecnologia di processo',[[1,'Trafi Creatività Tessile','agugliatura, feltratura differenziata, finissaggio selettivo, macchinari non convenzionali'],[0,'Costruttore europeo di linee di agugliatura con un centro di prova, per adattare le macchine a schemi di agugliatura programmabili.']]],
 ['6. Scala industriale',[[1,'Trafi Creatività Tessile','linea pilota'],[0,'Produttore di feltri da fibre rigenerate su scala industriale, per le prove su linea.']]],
 ['Ricerca, prove, ambiente',[[1,'Università Iuav di Venezia','design dei motivi e dei prodotti'],[0,'Università o centro di ricerca con esperienza su non tessuti auxetici e prove meccaniche.'],[0,'Gruppo di ricerca su LCA, Life Cycle Costing e valutazione della biodiversità.']]],
 ['Diffusione e formazione',[[1,'Cluster Tecnologico Nazionale Made in Italy','europrogettazione, coinvolgimento delle imprese, valorizzazione'],[1,'ITS MITA','formazione e buone pratiche']]]];
$('fun').innerHTML=FUN.map(([t,l])=>`<div><b style="font-size:20px">${t}</b>${l.map(x=>x[0]?`<span style="display:block;font-size:14px;color:var(--ink);margin-top:4px">● ${x[1]} <em class="mut" style="font-size:12px">${x[2]}</em></span>`:`<span style="display:block;font-size:13px;color:var(--mut);margin-top:4px">◌ <em>Da individuare:</em> ${x[1]}</span>`).join('')}</div>`).join('');
const WP=[['WP1 Coordinamento',1,36],['WP2 Requisiti e materie prime',1,9],['WP3 Motivi e gemello digitale',1,18],['WP4 Processi',4,24],['WP5 Pilota e linea industriale',16,34],['WP6 Prove e qualità',6,36],['WP7 LCA e biodiversità',6,36],['WP8 Business case, FSTP, formazione',1,36]];
const MS=[[1,'TRL 5 di partenza'],[9,'Specifiche'],[12,'1ª open call FSTP'],[20,'TRL 6 su linea pilota'],[24,'2ª open call FSTP'],[34,'TRL 7 in ambiente industriale']];
$('gantt').style.overflowX='auto';$('gantt').innerHTML=`<div style="min-width:560px;display:grid;grid-template-columns:minmax(120px,240px) minmax(0,1fr);gap:4px 10px;font-size:13px">${WP.map(([n,a,b])=>`<span>${n}</span><span style="position:relative;height:18px;background:var(--bg);border-radius:4px"><i style="position:absolute;left:${(a-1)/36*100}%;width:${(b-a+1)/36*100}%;top:3px;bottom:3px;background:${n.startsWith('WP5')?'#8e2f35':n.startsWith('WP4')||n.startsWith('WP3')?'#b08a3e':'#6e6155'};border-radius:3px"></i></span>`).join('')}<span class="mut">Tappe</span><span style="position:relative;height:${MS.length*18}px">${MS.map(([m,t],i)=>`<i style="position:absolute;left:${(m-.5)/36*100}%;top:${i*18}px;font-style:normal;white-space:nowrap;font-size:12px;${m>24?'transform:translateX(-100%)':''}">◆ M${m} ${t}</i>`).join('')}</span><span></span><span class="mut" style="display:flex;justify-content:space-between"><span>M1</span><span>M12</span><span>M24</span><span>M36</span></span></div>`;
let tipo='impresa';function calc(){const eu=+$('eu').value,fs=+$('fs').value,F=eu*1e6*fs/100;$('oEU').textContent=fmt(eu,1)+' M€';$('oFS').textContent=fs+' %';
 $('kF').innerHTML=[[fmt(F/1e6,2)+' M€','a PMI esterne'],[Math.ceil(F/150000),'PMI almeno (a 150 k€ ciascuna)'],[fmt((eu*1e6-F)/1e6,2)+' M€','al consorzio']].map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join('');
 const c=[1,2,3,4].map(i=>+$('c'+i).value);[1,2,3,4].forEach(i=>$('o'+i).textContent=fmt(c[i-1])+' k€');const dir=c[0]+c[1]+c[2],ind=.25*dir,tot=dir+ind+c[3],rate=tipo==='impresa'?.7:1,con=tot*rate;
 $('kC').innerHTML=[[fmt(ind)+' k€','indiretti (25%)'],[fmt(tot)+' k€','costi ammissibili'],[fmt(con)+' k€','contributo UE'],[fmt(tot-con)+' k€','a carico del partner']].map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join('')}
['eu','fs','c1','c2','c3','c4'].forEach(i=>$(i).oninput=calc);
function tipoUI(){seg($('tipo'),[['impresa','Impresa (70%)'],['nonprofit','Università o non profit (100%)']],tipo,v=>{tipo=v;tipoUI();calc()})}
// ---------- schede ----------
function show(t){document.querySelectorAll('nav.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));document.querySelectorAll('section.tab').forEach(s=>s.classList.toggle('on',s.id===t));if(t==='real')drawReal();if(t==='lab')drawLab()}
document.querySelectorAll('nav.tabs button').forEach(b=>b.onclick=()=>show(b.dataset.t));
labUI();sliders();drawLab();realUI();tipoUI();calc();
window.TS_APP={L,R,APPS,drawLab,drawReal,strainD,dataOf,show};
}
