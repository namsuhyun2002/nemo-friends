{
const $=i=>document.getElementById(i),NAME=['삐약이','노을이','초롱이'],SIZE=[10,15,20],KEY='nemo-friends-v1';
const LV=DATA.map((d,i)=>{const n=SIZE[i],s=[...d.sol].map(Number),runs=a=>{const o=[];let k=0;for(const v of [...a,0])if(v)k++;else if(k)o.push(k),k=0;return o.length?o:[0]};
 const row=r=>s.slice(r*n,r*n+n),col=c=>s.filter((_,j)=>j%n===c),I=[...Array(n).keys()];return{n,s,col:d.col,R:I.map(r=>runs(row(r))),C:I.map(c=>runs(col(c))),runs}});
// 한 줄에서 확실히 정해지는 칸 찾기 (0 모름, 1 칠함, 2 빈칸)
function line(cl,a){const n=a.length,c=cl[0]?cl:[],m=new Map(),y=Array(n).fill(0);
 const go=(i,k)=>{if(i>=n)return k===c.length;const q=i*99+k;if(m.has(q))return m.get(q);let ok=false;
  if(a[i]!==1&&go(i+1,k)){ok=true;y[i]|=2}
  const L=c[k];if(L&&i+L<=n&&!a.slice(i,i+L).includes(2)&&a[i+L]!==1&&go(i+L+1,k+1)){ok=true;for(let j=i;j<i+L;j++)y[j]|=1;if(i+L<n)y[i+L]|=2}
  m.set(q,ok);return ok};return go(0,0)?y.map(v=>v===3?0:v):null}
self.NEMO={LV,line};
const blank=i=>({g:Array(SIZE[i]**2).fill(0),t:0,h:0,done:false});
let S={cur:0,snd:false,lv:[0,1,2].map(blank)},undo=[],redo=[],tool=1,zoom=false,hand=false,cur=-1,kb=false,c=20,cells=[],drag=null,L,G,timers=[];
const load=d=>{if(d&&d.lv&&d.lv.length===3&&d.lv.every((l,i)=>l.g&&l.g.length===SIZE[i]**2))S={...S,...d}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const say=t=>$('msg').textContent=t;
let ac;const beep=(f,d=.07,w=0)=>{if(!S.snd)return;try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+w;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}};
const fmt=t=>`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;

// ---- 반짝이 효과
const calm=matchMedia('(prefers-reduced-motion:reduce)'),fx=$('fx'),X=fx.getContext('2d'),COL=['#ffd23f','#ff6fa5','#fff','#7be0ff','#c79bff','#ffe98a'],R=Math.random;
let P=[],wand=null,raf=0,last=0,idle=0,known=[];
const fit=()=>{const d=Math.min(2,devicePixelRatio||1);fx.width=innerWidth*d;fx.height=innerHeight*d;X.setTransform(d,0,0,d,0,0)};fit();addEventListener('resize',fit);
const shape=(k,s)=>{X.beginPath();if(k===0){X.moveTo(0,-s);for(let i=1;i<=4;i++){const a=i*Math.PI/2-Math.PI/2;X.quadraticCurveTo(0,0,Math.cos(a)*s,Math.sin(a)*s)}}
 else if(k===1){X.moveTo(0,s*.8);X.bezierCurveTo(-s*1.5,-s*.2,-s*.7,-s*1.1,0,-s*.35);X.bezierCurveTo(s*.7,-s*1.1,s*1.5,-s*.2,0,s*.8)}
 else if(k===2)X.arc(0,0,s*.45,0,7);
 else for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?s*.48:s;X.lineTo(Math.cos(a)*q,Math.sin(a)*q)}};
const add=p=>{if(calm.matches)return;if(P.length<520)P.push({vx:0,vy:0,g:0,k:0,s:8,l:.7,a:0,o:R()*6,w:(R()-.5)*8,c:COL[R()*COL.length|0],...p});if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
const burst=(x,y,n,v,s,o={})=>{for(let i=0;i<n;i++){const a=(i+R()*.7)/n*6.283,q=v*(.45+R()*.75);add({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,s:s*(.55+R()*.8),k:[0,0,3,2,1][R()*5|0],l:.45+R()*.5,...(typeof o==='function'?o():o)})}};
const ring=(x,y,s,c,l=.6)=>add({x,y,k:9,s,c,l,w:0});
function tick(t){const dt=Math.min(.04,(t-last)/1000);last=t;X.clearRect(0,0,innerWidth,innerHeight);
 if(wand)wand(t);
 P=P.filter(p=>(p.a+=dt)<p.l);
 for(const p of P){p.vx*=1-1.8*dt;p.vy=p.vy*(1-1.8*dt)+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.o+=p.w*dt;const q=p.a/p.l;if(q<0)continue;
  if(p.k===9){X.globalAlpha=1-q;X.strokeStyle=p.c;X.lineWidth=7*(1-q)+1;X.beginPath();X.arc(p.x,p.y,p.s*(1-(1-q)**3),0,7);X.stroke();continue}
  const z=p.s*(q<.2?q*5:1)*(q>.55?(1-q)/.45:1);if(z<.3)continue;X.save();X.translate(p.x,p.y);X.rotate(p.o);X.globalAlpha=1;X.fillStyle=p.c;shape(p.k,z);X.fill();if(p.c==='#fff'||p.s>9){X.lineWidth=1.2;X.strokeStyle='#ff8fc0';X.stroke()}X.restore()}
 X.globalAlpha=1;raf=P.length||wand?requestAnimationFrame(tick):0;if(!raf)X.clearRect(0,0,innerWidth,innerHeight)}
const mid=j=>{const b=cells[j].getBoundingClientRect(),v=$('view').getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;return x<v.left||x>v.right||y<v.top||y>v.bottom?null:[x,y]};
const spark=(j,n=6)=>{const m=mid(j);if(m){burst(...m,n,110+c*2,Math.max(6,c*.34),{g:160});ring(...m,c*.95,'#ffd23f',.35)}};
const pyo=(f=1047,n=10,gap=.045)=>{const st=[0,2,4,7,9];for(let i=0;i<n;i++)beep(f*2**((st[i%5]+12*(i/5|0))/12),.22,i*gap)};
const later=(f,ms)=>timers.push(setTimeout(f,ms));
const pretty=(el,t,d0=0)=>{el.innerHTML=`<b class="sr"></b>${[...t].map((h,i)=>`<span aria-hidden="true" style="--d:${d0+i*45}ms"></span>`).join('')}`;el.firstChild.textContent=t;[...el.querySelectorAll('span')].forEach((e,i)=>e.textContent=[...t][i])};
const lineIds=k=>{const n=L.n;return[...Array(n).keys()].map(i=>k<n?k*n+i:i*n+k-n)};
const lineOK=k=>L.runs(lineIds(k).map(j=>G.g[j]===1)).join()===(k<L.n?L.R[k]:L.C[k-L.n]).join();
const learn=()=>known=[...Array(2*L.n).keys()].map(lineOK);
function cheer(){const was=known;learn();const n=L.n,hit=known.flatMap((v,k)=>v&&!was[k]?[k]:[]);if(!hit.length||G.done||calm.matches)return;pyo(1175,6,.05);
 for(const k of hit){const cu=(k<n?$('cl'):$('ct')).children[k%n];cu.classList.remove('yay');void cu.offsetWidth;cu.classList.add('yay');
  lineIds(k).forEach((j,i)=>{const e=cells[j],d=i*(420/n);e.style.setProperty('--d',d+'ms');e.classList.remove('hop');void e.offsetWidth;e.classList.add('hop');later(()=>{const m=mid(j);if(m)burst(...m,3,90,Math.max(7,c*.36),{g:-70})},d);later(()=>e.classList.remove('hop'),d+600)})}}
const box=()=>$('card').getBoundingClientRect();
function twinkles(){clearInterval(idle);idle=setInterval(()=>{if(document.hidden||!G.done)return;const b=box();for(let i=0;i<2;i++){const side=R()<.6,x=side?(R()<.5?b.left+R()*26:b.right-R()*26):b.left+R()*b.width,y=side?b.top+R()*b.height:b.top+R()*30;add({x,y,vy:-25-R()*30,s:9+R()*11,l:.9+R()*.6,k:[0,0,3,1][R()*4|0]})}},330)}
function reveal(){const a=$('art'),n=L.n,T=1900,mx=n*.72;a.className='';a.innerHTML='';clearInterval(idle);$('t3').hidden=true;$('card').classList.remove('go2');$('msg').className='';say('뾰로롱…');
 cells.forEach((e,j)=>{e.classList.remove('win','hop');void e.offsetWidth;e.style.setProperty('--k','#'+L.col.substr(j*3,3));e.style.setProperty('--d',Math.hypot((j/n|0)-n/2+.5,j%n-n/2+.5)/mx*T+'ms');e.classList.add('win')});
 pyo(523,20,.09);const t0=performance.now();let em=0;
 // 별 지팡이가 가운데에서 빙글빙글 바깥으로
 wand=t=>{const q=Math.max(0,Math.min(1,(t-t0)/T)),b=$('gr').getBoundingClientRect(),w=b.width*.68*q,an=q*6.283*3.2,x=b.left+b.width/2+Math.cos(an)*w,y=b.top+b.height/2+Math.sin(an)*w;
  if(t-em>14){em=t;for(let i=0;i<3;i++)add({x:x+(R()-.5)*14,y:y+(R()-.5)*14,vx:(R()-.5)*90,vy:(R()-.5)*90,g:90,s:6+R()*11,l:.6+R()*.6,k:[0,3,1,0][R()*4|0]})}
  X.save();X.translate(x,y);X.rotate(t/140);const z=24+Math.sin(t/60)*5;X.fillStyle='#fff';shape(3,z*1.35);X.fill();X.fillStyle='#ffd23f';X.strokeStyle='#ff6fa5';X.lineWidth=3;X.lineJoin='round';shape(3,z);X.fill();X.stroke();X.restore();if(q>=1)wand=null};
 add({x:-99,y:-99,l:.1});
 later(()=>{const b=box(),x=b.left+b.width/2,y=b.top+b.height/2,w=b.width;a.innerHTML=ART[S.cur]('a');a.className='show magic';void $('card').offsetWidth;$('card').classList.add('go2');pyo(1047,14,.04);[523,659,784].forEach(f=>beep(f,.7));
  ring(x,y,w*.75,'#fff',.8);later(()=>ring(x,y,w*.9,'#ff6fa5',.9),110);later(()=>ring(x,y,w,'#ffd23f',1),220);
  burst(x,y,90,w*2.1,19,()=>({l:.9+R()*.8,g:120}));later(()=>burst(x,y,50,w*1.3,15,()=>({l:.9+R()*.7,g:140,k:R()<.5?1:0})),260);
  for(let i=0;i<70;i++)later(()=>add({x:R()*innerWidth,y:-15,vx:(R()-.5)*70,vy:120+R()*160,g:190,s:8+R()*10,l:1.8+R()*1.3,k:[0,3,1,3][R()*4|0]}),350+i*28);
  arrive(true)},T+150)}
function arrive(big){const nm=NAME[S.cur],all=S.lv.every(l=>l.done),t=all?`${nm} 등장! 세 친구를 모두 만났어요.`:`안녕, 나는 ${nm}!`;ui();stages();const m=$('msg');m.className='big';if(big){pretty(m,t,350);$('s'+S.cur).firstChild.classList.add('new')}else say(t);if(!calm.matches)twinkles()}
$('art').onclick=e=>{const v=$('art').firstElementChild;if(!v)return;v.classList.remove('jump');void v.getBoundingClientRect();v.classList.add('jump');pyo(1319,7,.04);burst(e.clientX,e.clientY,22,330,15,()=>({k:[1,1,0,3][R()*4|0],g:-60,l:.7+R()*.6}));ring(e.clientX,e.clientY,80,'#ff6fa5',.5)};
$('magic').onclick=()=>{if(calm.matches)return;$('card').scrollIntoView({block:'nearest'});reveal()};
addEventListener('click',e=>{const b=e.target.closest?.('button');if(b&&e.detail){burst(e.clientX,e.clientY,9,190,10,{g:120})}});

function stages(){$('stages').innerHTML=LV.map((l,i)=>`<button id="s${i}" aria-pressed="${i===S.cur}"><span class="th">${S.lv[i].done?ART[i]('t'+i):'?'}</span><span>${i+1}단계<small>${l.n}×${l.n}${S.lv[i].done?' · '+NAME[i]:S.lv[i].g.some(Boolean)?' · 푸는 중':''}</small></span></button>`).join('');LV.forEach((_,i)=>$('s'+i).onclick=()=>open(i))}
function stat(){$('nm').textContent=G.done?`${NAME[S.cur]}를 만났어요`:`${S.cur+1}단계`;$('hn').textContent=G.h?`힌트 ${G.h}번`:'';$('tm').textContent=fmt(G.t)}
function open(i){clearInterval(idle);wand=null;P=[];$('card').classList.remove('go2');$('msg').className='';timers.forEach(clearTimeout);timers=[];S.cur=i;L=LV[i];G=S.lv[i];undo=[];redo=[];cur=-1;kb=false;drag=null;zoom=false;hand=false;build();if(G.done)finish(true);else say('');save()}
function size(){const n=L.n,k=Math.max(...L.R.map(r=>r.length),...L.C.map(r=>r.length))*.82+.35,w=$('card').clientWidth-24;
 c=Math.floor((w-4)/(n+k));if(zoom)c=Math.max(28,Math.round(c*1.7));const K=Math.floor(k*c),b=$('bd');
 b.style.setProperty('--c',c+'px');b.style.setProperty('--f',c*(c<18?.72:.6)+'px');b.style.gridTemplate=`${K}px ${n*c+4}px / ${K}px ${n*c+4}px`;b.style.width=K+n*c+4+'px';$('gr').style.gridTemplateColumns=`repeat(${n},${c}px)`;}
function build(){const n=L.n,cu=a=>a.map(r=>`<div class="cu">${r.map(v=>`<i>${v}</i>`).join('')}</div>`).join('');
 $('ct').innerHTML=cu(L.C);$('cl').innerHTML=cu(L.R);$('ct').style.paddingLeft='2px';$('cl').style.paddingTop='2px';
 $('gr').innerHTML=G.g.map((_,j)=>`<div class="x${j%n%5===4&&j%n<n-1?' r5':''}${(j/n|0)%5===4&&(j/n|0)<n-1?' b5':''}"></div>`).join('');cells=[...$('gr').children];
 $('art').className='';$('art').innerHTML='';$('co').textContent='';$('view').classList.toggle('z',zoom);size();cells.forEach((_,j)=>paint(j));for(let q=0;q<n;q++)clue(q,q);learn();ui();stages();stat()}
function ui(){const d=G.done;$('t1').hidden=$('t2').hidden=d;$('t3').hidden=!d;$('fill').setAttribute('aria-pressed',!hand&&tool===1);$('mark').setAttribute('aria-pressed',!hand&&tool===2);$('hand').setAttribute('aria-pressed',hand);$('hand').hidden=!zoom;$('zoom').setAttribute('aria-pressed',zoom);$('zoom').textContent=zoom?'원래 크기':'크게 보기';
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;$('snd').textContent=S.snd?'소리 끄기':'소리 켜기';$('snd').setAttribute('aria-pressed',S.snd);
 const nx=[1,2,0].map(o=>(S.cur+o)%3).find(i=>!S.lv[i].done);$('next').hidden=nx===undefined;if(nx!==undefined){$('next').textContent=`${nx+1}단계 하러 가기`;$('next').onclick=()=>open(nx)}}
function paint(j){const e=cells[j].classList;e.toggle('f',G.g[j]===1);e.toggle('m',G.g[j]===2);e.remove('bad')}
function clue(r,q){const n=L.n,ok=(a,b)=>L.runs(a.map(v=>v===1)).join()===b.join();
 $('cl').children[r].classList.toggle('ok',ok(G.g.slice(r*n,r*n+n),L.R[r]));$('ct').children[q].classList.toggle('ok',ok(G.g.filter((_,j)=>j%n===q),L.C[q]))}
function set(j,v){G.g[j]=v;paint(j);clue(j/L.n|0,j%L.n)}
function commit(ch){ch=ch.filter(x=>x[1]!==x[2]);if(!ch.length)return;undo.push(ch);redo=[];after();cheer()}
function after(){save();ui();if(!G.done&&L.s.every((v,j)=>(G.g[j]===1)===!!v))finish(false)}
function finish(now){G.done=true;save();point(-1);const a=$('art');zoom=hand=false;$('view').classList.remove('z');size();stat();
 if(now||calm.matches){a.innerHTML=ART[S.cur]('a');a.className='show';arrive(false);return}
 $('t1').hidden=$('t2').hidden=true;reveal()}
function point(j){if(cur>=0&&cells[cur]){cells[cur].classList.remove('cur');$('cl').children[cur/L.n|0].classList.remove('on');$('ct').children[cur%L.n].classList.remove('on')}
 cur=j;if(j>=0){if(kb)cells[j].classList.add('cur');$('cl').children[j/L.n|0].classList.add('on');$('ct').children[j%L.n].classList.add('on')}}
const at=(e,clamp)=>{const b=$('gr').getBoundingClientRect(),n=L.n;let x=Math.floor((e.clientX-b.left-2)/c),y=Math.floor((e.clientY-b.top-2)/c);if(clamp){x=Math.max(0,Math.min(n-1,x));y=Math.max(0,Math.min(n-1,y))}else if(x<0||y<0||x>=n||y>=n)return -1;return y*n+x};
const bd=$('bd'),gr=$('gr');
bd.addEventListener('contextmenu',e=>e.preventDefault());
bd.addEventListener('pointerdown',e=>{if(G.done||drag||e.button>2)return;kb=false;
 if(hand){drag={pan:1,id:e.pointerId,x:e.clientX,y:e.clientY,l:$('view').scrollLeft,t:$('view').scrollTop};bd.setPointerCapture(e.pointerId);return}
 if(!gr.contains(e.target))return;const j=at(e);if(j<0)return;bd.setPointerCapture(e.pointerId);const t=e.button===2?2:tool,from=G.g[j];drag={id:e.pointerId,j,from,v:from===t?0:t,ch:[],ax:null};stroke(j)});
function stroke(k){const n=L.n,d=drag;let dx=k%n-d.j%n,dy=(k/n|0)-(d.j/n|0);if(!d.ax&&(dx||dy))d.ax=Math.abs(dx)>=Math.abs(dy)?'x':'y';if(d.ax==='x')dy=0;else dx=0;const m=Math.abs(dx+dy),st=dx?Math.sign(dx):Math.sign(dy)*n;let hit=0;
 for(let i=0;i<=m;i++){const j=d.j+i*st;if(G.g[j]===d.from&&!d.ch.some(x=>x[0]===j)){d.ch.push([j,d.from,d.v]);set(j,d.v);hit=1;if(d.v===1)spark(j)}}
 for(const x of d.ch.slice()){const i=(x[0]-d.j)/(st||1);if(m?(i<0||i>m||i%1):x[0]!==d.j){set(x[0],x[1]);d.ch.splice(d.ch.indexOf(x),1)}}
 if(hit)d.v===1?pyo(784*2**(Math.min(m,14)/12),3,.035):beep(d.v===2?380:280);point(d.j+m*st);$('co').textContent=m+1}
bd.addEventListener('pointermove',e=>{if(!drag){if(e.pointerType==='mouse'&&!G.done){const j=at(e);if(j!==cur||kb){const old=kb;if(old&&j<0)return;point(-1);kb=false;point(j)}}return}
 if(e.pointerId!==drag.id)return;if(drag.pan){$('view').scrollLeft=drag.l-e.clientX+drag.x;$('view').scrollTop=drag.t-e.clientY+drag.y;return}stroke(at(e,true))});
const up=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;$('co').textContent='';if(!d.pan){if(e.pointerType!=='mouse')point(-1);commit(d.ch);if(G.t===0&&!G.done)say('')}};
bd.addEventListener('pointerup',up);bd.addEventListener('pointercancel',up);bd.addEventListener('pointerleave',()=>{if(!drag&&!kb)point(-1)});
gr.addEventListener('keydown',e=>{if(G.done)return;const n=L.n,D={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(D){e.preventDefault();let j=Math.max(cur,0);const o=kb&&cur>=0;point(-1);kb=true;if(o){const x=(j%n+D[0]+n)%n,y=((j/n|0)+D[1]+n)%n;j=y*n+x}point(j);cells[j].scrollIntoView({block:'nearest',inline:'nearest'});say(`${(j/n|0)+1}줄 ${j%n+1}칸, ${['빈칸','칠함','X표'][G.g[j]]}`)}
 else if(cur>=0&&!e.ctrlKey&&!e.metaKey&&(e.code==='Space'||e.key==='Enter'||e.code==='KeyX')){e.preventDefault();const t=e.code==='KeyX'?2:1,o=G.g[cur],v=o===t?0:t,j=cur;set(j,v);v===1?(spark(j),pyo(784,3,.035)):beep(380);commit([[j,o,v]])}});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'&&!G.done){e.preventDefault();step(e.shiftKey)}});
function step(fw){const a=fw?redo:undo,b=fw?undo:redo,ch=a.pop();if(!ch)return;for(const x of ch)set(x[0],fw?x[2]:x[1]);b.push(ch);say('');after();learn()}
$('undo').onclick=()=>step(false);$('redo').onclick=()=>step(true);
$('fill').onclick=()=>{tool=1;hand=false;ui()};$('mark').onclick=()=>{tool=2;hand=false;ui()};$('hand').onclick=()=>{hand=true;ui()};
$('zoom').onclick=()=>{zoom=!zoom;hand=false;$('view').classList.toggle('z',zoom);size();ui()};
$('snd').onclick=()=>{S.snd=!S.snd;save();ui();beep(700,.15)};
const wrong=()=>G.g.flatMap((v,j)=>(v===1&&!L.s[j])||(v===2&&L.s[j])?[j]:[]);
$('check').onclick=()=>{const w=wrong();w.forEach(j=>cells[j].classList.add('bad'));say(w.length?`틀린 칸이 ${w.length}개 있어요. 분홍색 칸을 고쳐 보세요.`:'지금까지 모두 맞았어요!')};
$('hint').onclick=()=>{const n=L.n,w=wrong();let j=-1,t='';
 if(w.length){j=w[0];t='틀린 칸이 있어서 하나 고쳤어요.'}
 else for(let k=0;k<2*n&&j<0;k++){const r=k%2?null:k>>1,q=k>>1,id=[...Array(n).keys()].map(i=>r===null?i*n+q:r*n+i),f=line(r===null?L.C[q]:L.R[r],id.map(i=>G.g[i]));if(!f)continue;const i=f.findIndex((v,i)=>v===1&&!G.g[id[i]]);if(i>=0){j=id[i];t=r===null?`위쪽 숫자 ${q+1}번째 세로줄을 보면 이 칸을 알 수 있어요.`:`왼쪽 숫자 ${r+1}번째 가로줄을 보면 이 칸을 알 수 있어요.`}}
 if(j<0){j=L.s.findIndex((v,i)=>v&&!G.g[i]);t='이 칸은 칠하는 칸이에요.'}if(j<0)return;
 const o=G.g[j],v=L.s[j]?1:2;G.h++;set(j,v);const e=cells[j];e.classList.remove('tip');void e.offsetWidth;e.classList.add('tip');setTimeout(()=>e.classList.remove('tip'),2500);e.scrollIntoView({block:'nearest',inline:'nearest'});say(t);stat();spark(j,16);pyo(1047,8,.045);commit([[j,o,v]])};
let arm=0;$('reset').onclick=()=>{if(!arm){$('reset').textContent='정말 지울까요?';arm=setTimeout(()=>{arm=0;$('reset').textContent='처음부터'},3000);return}clearTimeout(arm);arm=0;$('reset').textContent='처음부터';S.lv[S.cur]=blank(S.cur);open(S.cur)};
$('again').onclick=()=>{S.lv[S.cur]=blank(S.cur);open(S.cur)};
setInterval(()=>{if(!document.hidden&&!G.done&&G.g.some(Boolean)){G.t++;$('tm').textContent=fmt(G.t);if(G.t%5===0)save()}},1000);
let first=true;const ro=new ResizeObserver(()=>{if(first){first=false;return}if(!drag)size()});
const hot=self.claude?.hot;try{load(JSON.parse(localStorage.getItem(KEY)))}catch{}
hot?.snapshot?.(()=>S);const start=d=>{load(d);open(S.cur)};
if(!calm.matches)pretty(document.querySelector('h1'),'네모네모 친구들');open(S.cur);ro.observe($('card'));if(hot?.ready)hot.ready(start);else if(hot?.data)start(hot.data);
}
