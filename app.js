const $=q=>document.querySelector(q),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const load=(k,d)=>{try{return JSON.parse(localStorage[k])}catch(e){return d}};
let DB=load('rc_users',{}),me=load('rc_me',null),G=null,pc,dc,mic;
const save=()=>{localStorage.rc_users=JSON.stringify(DB);localStorage.rc_me=JSON.stringify(me)};
const U=()=>DB[me];
/* engine */
const VAL={p:100,n:320,b:330,r:500,q:900,k:0},side=p=>p=='.'?'':p<'a'?'w':'b',other=c=>c=='w'?'b':'w';
const start=()=>({b:[...'rnbqkbnrpppppppp'+'.'.repeat(32)+'PPPPPPPPRNBQKBNR'],t:'w',c:'KQkq',ep:-1,h:0});
const DIR={n:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};DIR.q=DIR.k=[...DIR.b,...DIR.r];
const at=(x,y)=>x>=0&&x<8&&y>=0&&y<8?y*8+x:-1;
function attacked(b,s,by){const x=s%8,y=s>>3,is=(i,t)=>i>=0&&side(b[i])==by&&t.includes(b[i].toLowerCase()),py=y+(by=='w'?1:-1);
if(is(at(x-1,py),'p')||is(at(x+1,py),'p'))return true;
for(const[dx,dy]of DIR.n)if(is(at(x+dx,y+dy),'n'))return true;
for(const[dx,dy]of DIR.q){if(is(at(x+dx,y+dy),'k'))return true;for(let k=1;;k++){const i=at(x+dx*k,y+dy*k);if(i<0)break;if(b[i]!='.'){if(is(i,dx&&dy?'bq':'rq'))return true;break}}}return false}
const inCheck=(s,c=s.t)=>attacked(s.b,s.b.indexOf(c=='w'?'K':'k'),other(c));
function pseudo(s){const out=[],b=s.b,c=s.t;for(let f=0;f<64;f++){if(side(b[f])!=c)continue;const t=b[f].toLowerCase(),x=f%8,y=f>>3;
if(t=='p'){const d=c=='w'?-1:1,add=to=>{if(to<8||to>55)for(const p of'qrbn')out.push([f,to,p]);else out.push([f,to])};let i=at(x,y+d);if(i>=0&&b[i]=='.'){add(i);const j=at(x,y+2*d);if(y==(c=='w'?6:1)&&b[j]=='.')add(j)}
for(const dx of[-1,1]){i=at(x+dx,y+d);if(i>=0&&(side(b[i])==other(c)||i==s.ep))add(i)}continue}
for(const[dx,dy]of DIR[t])for(let k=1;;k++){const i=at(x+dx*k,y+dy*k);if(i<0||side(b[i])==c)break;out.push([f,i]);if(b[i]!='.'||t=='n'||t=='k')break}
if(t=='k'){const h=c=='w'?56:0,K=c=='w'?'K':'k',R=c=='w'?'R':'r',safe=i=>!attacked(b,i,other(c));if(f==h+4&&safe(f)){
if(s.c.includes(K)&&b[h+7]==R&&b[h+5]=='.'&&b[h+6]=='.'&&safe(h+5))out.push([f,h+6]);
if(s.c.includes(c=='w'?'Q':'q')&&b[h]==R&&b[h+1]+b[h+2]+b[h+3]=='...'&&safe(h+3))out.push([f,h+2])}}}return out}
function apply(s,[f,t,pr]){const b=s.b.slice(),p=b[f],l=p.toLowerCase(),cap=b[t]!='.';b[t]=p;b[f]='.';
if(l=='p'){if(t==s.ep)b[t+(s.t=='w'?8:-8)]='.';if(pr)b[t]=s.t=='w'?pr.toUpperCase():pr}
if(l=='k'&&Math.abs(t-f)==2){const a=t>f?f+3:f-4,z=t>f?f+1:f-1;b[z]=b[a];b[a]='.'}
let c=s.c;for(const[i,k]of[[60,'KQ'],[4,'kq'],[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(f==i||t==i)c=c.replace(new RegExp('['+k+']','g'),'');
return{b,t:other(s.t),c,ep:l=='p'&&Math.abs(t-f)==16?(f+t)/2:-1,h:l=='p'||cap?0:s.h+1}}
const legal=s=>pseudo(s).filter(m=>!inCheck(apply(s,m),s.t));
function evl(s){let v=0;s.b.forEach((p,i)=>{if(p=='.')return;const l=p.toLowerCase(),w=side(p)=='w',x=i%8,y=i>>3;let n=VAL[l];if(l!='k'&&l!='r')n+=(6-Math.abs(x-3.5)-Math.abs(y-3.5))*(l=='q'?1:5);if(l=='p')n+=(w?6-y:y-1)*8;v+=w?n:-n});return s.t=='w'?v:-v}
const order=(s,ms)=>ms.sort((a,c)=>(VAL[s.b[c[1]].toLowerCase()]||0)-(VAL[s.b[a[1]].toLowerCase()]||0));
function search(s,d,a,B){if(d<=0){const v=evl(s);if(v>=B||d<-3)return v;a=Math.max(a,v)}
let ms=legal(s);if(!ms.length)return inCheck(s)?-1e5-d:0;if(d<=0)ms=ms.filter(m=>s.b[m[1]]!='.');
for(const m of order(s,ms)){const v=-search(apply(s,m),d-1,-B,-a);if(v>=B)return v;a=Math.max(a,v)}return a}
const rank=(s,d)=>order(s,legal(s)).map(m=>[m,-search(apply(s,m),d-1,-1e9,1e9)]).sort((a,b)=>b[1]-a[1]);
/* learn */
function fen(f){const[p,t,c='-',e='-']=f.split(' ');return{b:[...p.replace(/\//g,'').replace(/\d/g,n=>'.'.repeat(+n))],t,c:c=='-'?'':c,ep:e=='-'?-1:(8-e[1])*8+e.charCodeAt(0)-97,h:0}}
const S='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq';
const PUZ=[['Back rank','Mate in one.','6k1/5ppp/8/8/8/8/8/R5K1 w','#'],['Queen finish','Mate in one.','6k1/8/6K1/8/8/8/8/Q7 w','#'],['Weak f7','Mate in one.','r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq','#'],['Smothered','Mate in one with the knight.','6rk/6pp/8/6N1/8/8/8/6K1 w','#'],['Fork','Attack king and rook at once.','r3k3/8/8/3N4/8/8/8/4K3 w','d5c7'],['Skewer','Check the king and win the queen behind it.','4q3/4k3/8/8/8/8/8/R5K1 w','a1e1'],['Pin','Pin the knight to its king.','4k3/8/2n5/8/8/8/8/4KB2 w','f1b5']];
const LES=[['Take the center','Move the king pawn two squares.',S,'e2e4'],['Develop','Bring the king knight toward the center.',S,'g1f3'],['Castling','Castle: move the king two squares toward the rook.','4k3/8/8/8/8/8/8/4K2R w K','e1g1'],['En passant','Black just played d7 to d5. Capture it en passant.','4k3/8/8/3pP3/8/8/8/4K3 w - d6','e5d6'],['Promotion','Push the pawn and pick a queen.','7k/P7/8/8/8/8/8/4K3 w','a7a8']];
const sq=a=>(8-a[1])*8+a.charCodeAt(0)-97;
function solves(s,m,sol){const n=apply(s,m);return sol=='#'?inCheck(n)&&!legal(n).length:m[0]==sq(sol)&&m[1]==sq(sol.slice(2))}
/* sound and effects */
let ac;function sfx(f,d=.1,type='triangle'){try{ac=ac||new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.2,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function burst(el){const r=el.getBoundingClientRect();for(let i=0;i<14;i++){const p=document.createElement('i');p.className='fx';p.style.left=r.x+r.width/2+'px';p.style.top=r.y+r.height/2+'px';document.body.append(p);p.animate([{},{transform:`translate(${Math.random()*120-60}px,${Math.random()*120-60}px) scale(0)`}],500).onfinish=()=>p.remove()}}
function banner(h,ms){const o=$('#ov');o.innerHTML=h;o.className='on';o.onclick=()=>o.className='';if(ms)setTimeout(()=>o.className='',ms)}
/* screens */
const IC={Home:'M3 11l9-8 9 8v10H3z',Play:'M7 4l13 8-13 8z',Ranks:'M5 21V10M12 21V3M19 21v-7',Guide:'M4 4h7v16H4zM13 4h7v16h-7z',Shop:'M4 8h16l-1 13H5zM9 8V6a3 3 0 016 0v2',Profile:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-8 16-8 16 0'};
const ico=d=>`<svg class="i" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const row=(fn,av,t,sub)=>`<button class="row" onclick="${fn}"><i>${av}</i><span>${t}<small>${sub}</small></span></button>`;
const tile=(fn,d,t,c)=>`<button class="tile ${c}" onclick="${fn}">${ico(d)}${t}</button>`;
function party(){for(let i=0;i<60;i++){const p=document.createElement('i');p.className='fx';p.style.left=Math.random()*100+'vw';p.style.top='-10px';p.style.background=`hsl(${Math.random()*360} 90% 60%)`;document.body.append(p);p.animate([{},{transform:`translate(${Math.random()*80-40}px,105vh) rotate(720deg)`}],1200+Math.random()*900).onfinish=()=>p.remove()}}
const view=h=>{skin();document.body.classList.remove('play');$('#m').innerHTML=h;$('#nav').innerHTML=me?Object.entries(IC).map(([n,d])=>`<button id="t${n}" onclick="go('${n}')"><svg class="i" viewBox="0 0 24 24"><path d="${d}"/></svg>${n}</button>`).join(''):''};
const title='<h1>Ro<b>Chess</b></h1>',warn='<p><small>RoChess is an independent fan project inspired by online chess sites. It is not Chess.com, and is not affiliated with or endorsed by Chess.com. Contributors: Jerron, Claude.</small></p>';
let lastTab='Home';
function glide(n){const b=$('#t'+n);if(!b||!b.offsetWidth)return;const a=$('#t'+lastTab)||b,nav=$('#nav'),p=document.createElement('i');p.className='glass';nav.prepend(p);
const at=(x,w)=>({left:x+'px',width:w+'px'}),x=a.offsetLeft,y=b.offsetLeft,w=b.offsetWidth,end={...at(y,w),transform:'scale(1)'};Object.assign(p.style,end);b.classList.add('on');
if(n!=lastTab){p.animate([{...at(x,w),transform:'scale(1)'},{...at(Math.min(x,y),Math.abs(y-x)+w),transform:'scale(1,.72)',offset:.4},{...at(y,w),transform:'scale(.88,1.14)',offset:.75},end],{duration:520,easing:'ease-in-out'});
$('#m').animate([{opacity:0,transform:`translateX(${y>x?40:-40}px) scale(.96)`,filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:380,easing:'cubic-bezier(.2,.9,.3,1.2)'})}
lastTab=n}
function go(n){setTimeout(()=>glide(n),0);if(G&&!G.over&&G.mode!='local'&&G.mode!='puzzle'&&n!='Play'&&G.s.b){return show()}if(!U())return auth();const u=U();
if(n=='Home')view(`${title}<div class="stats"><div><small>Rating</small><b>${u.elo}</b></div><div><small>RoCoins</small><b>${u.c||0}</b></div><div><small>Won / Lost / Drawn</small><b>${u.w}/${u.l}/${u.d}</b></div></div><button class="go big hero" onclick="go('Play')"><em>♞︎</em>Play chess<small>Bots, friends and online rooms</small></button><div class="grid">${tile("list('p')",IC.Play,'Puzzles','t1')}${tile("list('l')",IC.Guide,'Lessons','t2')}${tile('tour()',IC.Ranks,'Tournament','t3')}${tile("go('Shop')",IC.Shop,'Shop','t4')}</div><p style="text-align:center"><small>Version 2.0</small></p>${warn}`);
if(n=='Play'){if(G&&!G.over&&G.mode!='puzzle')return show();view(`<h2>Play</h2>${tcPick()}<button class="go big" onclick="room(1)">Create online room</button><button class="big" onclick="room(0)">Join room</button><h3>Game mode</h3><select onchange="VAR=this.value">${[['','Classic (rated)'],['hill','King of the Hill: reach the center'],['three','Three-check: check 3 times']].map(([v,t])=>`<option value="${v}"${v==VAR?' selected':''}>${t}</option>`).join('')}</select><small>Mode applies to bots and pass and play. New modes are unrated.</small><h3>Bots</h3>${BOTS.map((b,i)=>row(`newGame('bot',${i})`,b[0],b,'Rating '+(400+i*400))).join('')}<h3>Offline</h3>${row("newGame('local')",ico(IC.Profile),'Pass and play','Two players, one phone')}`)}
if(n=='Shop')shop();
if(n=='Ranks')view('<h2>Leaderboard (this device)</h2>'+[...Object.values(DB),{name:'Pip (bot)',elo:400},{name:'Rio (bot)',elo:800},{name:'Vera (bot)',elo:1200},{name:'Magnus Jr (bot)',elo:1600}].sort((a,b)=>b.elo-a.elo).map((x,i)=>`<div class="card">${i+1}. ${esc(x.name)}, ${x.elo}</div>`).join(''));
if(n=='Guide')view('<h2>Guide</h2>'+[['Opening','Control the center, develop knights and bishops, castle early, do not move the queen too soon.'],['Tactics','Fork: one piece attacks two. Pin: a piece cannot move without exposing a better one. Skewer: the valuable piece must move first.'],['Endgame','Activate your king. Push passed pawns. Rooks belong behind passed pawns.'],['Rules','Castle only if king and rook never moved and the king is not in or passing through check. En passant is allowed immediately only.'],['Before every move','Look for checks, captures and threats, for both sides.'],['Piece values','Pawn 1, knight 3, bishop 3, rook 5, queen 9. Trade when you are ahead in material.'],['Plans','Improve your worst piece. Put rooks on open files. Knights like squares no pawn can chase them from.'],['King safety','Keep the pawns in front of a castled king unmoved unless you have a reason. Attack when the enemy king is stuck in the center.'],['Openings to try','Italian: e4 e5 Nf3 Nc6 Bc4. Queen Gambit: d4 d5 c4. Sicilian as Black: e4 c5.'],['Basic mates','Queen or rook with king: push the enemy king to the edge, bring your king up, then mate. Watch for stalemate.'],['Pawn endings','Lead with your king in front of the pawn. Facing kings with one square between: the side not to move has the advantage.'],['Arrows','Red capture, green good move, yellow check, blue checkmate, purple brilliant.']].map(([a,b])=>`<div class="card"><h3>${a}</h3>${b}</div>`).join(''));
if(n=='Profile')view(`<h2>Profile</h2>Display name<input id="dn" maxlength="24" value="${esc(u.name)}">Country<input id="co" maxlength="30" value="${esc(u.country||'')}">Bio<textarea id="bio" maxlength="160">${esc(u.bio)}</textarea><button class="go" onclick="U().name=$('#dn').value.trim()||me;U().bio=$('#bio').value;U().country=$('#co').value.trim();save();go('Home')">Save profile</button><button onclick="me=null;G=null;save();auth()">Log out</button><div class="card"><h3>Account backup</h3><small>Save this code somewhere safe, outside the app. Copy a new one after you play.</small><textarea id="out" readonly></textarea><button onclick="backup()">Copy backup code</button></div><h3>Match history</h3>${u.hist.map(h=>`<div class="card">${esc(h)}</div>`).join('')||'Play a match to see it here.'}`)}
const tier=e=>e<600?'Bronze':e<1000?'Silver':e<1400?'Gold':e<1800?'Platinum':'Master';
function auth(){view(`${title}<input id="un" placeholder="Username"><input id="pw" type="password" placeholder="Password"><button class="go" onclick="sign(0)">Log in</button><button onclick="sign(1)">Sign up</button><p id="er"></p><div class="card"><h3>Restore account</h3><textarea id="bk" placeholder="Paste your backup code"></textarea><button onclick="restore()">Restore</button></div>${warn}`)}
async function hash(t){if(!crypto.subtle)return btoa(unescape(encodeURIComponent(t)));return[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].join('.')}
async function sign(isNew){const n=$('#un').value.trim(),p=$('#pw').value,er=m=>$('#er').textContent=m;if(!n||p.length<4)return er('Enter a username and a password of 4+ characters.');const k='@'+n.toLowerCase(),h=await hash(k+p);
if(isNew){if(DB[k])return er('That username is taken.');DB[k]={user:n,name:n,bio:'',pw:h,elo:800,w:0,l:0,d:0,hist:[]}}else if(!DB[k]||DB[k].pw!=h)return er('Wrong username or password.');me=k;save();go('Home')}
/* game */
let gid=0;
let VAR='';
function newGame(mode,lvl=0,color='w',opp){G={id:++gid,mode,lvl,color,s:start(),sel:-1,over:'',seen:{},arrows:[],note:'',chat:[],cheat:false,opp:opp||(mode=='bot'?{name:['Pip','Rio','Vera','Magnus Jr'][lvl],elo:400+lvl*400}:{name:mode=='local'?'Player 2':'Friend',elo:800})};setClock(G,TC);G.variant=mode=='online'?'':VAR;G.ck={w:0,b:0};show();bot()}
function bar(name,elo,country,c){return`<div class="bar"><i>${esc((name[0]||'?').toUpperCase())}</i><div><b>${esc(name)}</b> ${elo?'['+elo+']':''}<br><small>${esc(country||'')} <em id="x${c}"></em></small></div><time id="c${c}"></time></div>`}
function show(){const o=G.opp,u=U(),pz=G.mode=='puzzle',on=G.mode=='online';
view(`<div id="game"><div id="moves"></div>${pz?`<h3>${esc(o.name)}</h3>`:bar(o.name,G.mode=='local'?'':o.elo,[o.country,o.bio].filter(Boolean).join(', '),G.color=='w'?'b':'w')}
<div id="wrap"><div id="board"></div><svg id="arr" viewBox="0 0 8 8"></svg></div>${pz?'':bar(u.name,u.elo,u.country,G.color)}
<div class="info"><span id="st"></span> <span id="fb"></span></div>
${pz?'':`<div class="acts"><button onclick="ask(this)">${ico('M5 21V4h13l-3 4 3 4H5')}<span>Resign</span></button><button onclick="${on?"send({t:'offer'});say('Draw offered')":'offer()'}">${ico('M5 9h14M5 15h14')}<span>Draw</span></button><button id="cb" onclick="panel()">${ico('M4 5h16v11H9l-5 4z')}<span>Chat</span></button><button onclick="${on?'voice()':"note('Voice chat works in online matches.')"}">${ico('M9 6a3 3 0 016 0v5a3 3 0 01-6 0zM5 11a7 7 0 0014 0M12 18v3')}<span>Voice</span></button>${u.user.toLowerCase()=='jerron tho'?`<button onclick="cheat()">${ico('M13 2L4 14h7l-1 8 9-12h-7z')}<span>Cheat</span></button>`:''}</div>`}
<div id="chatbox" hidden><div id="log"></div><input id="msg" placeholder="Message" maxlength="200" onkeydown="if(event.key=='Enter')chat()"><button onclick="chat()">Send</button></div>
<div class="acts end"><button id="leave" onclick="G=null;go('Play')">Leave</button></div></div>`);
$('#nav').innerHTML='';document.body.classList.add('play');draw();log();tick()}
const note=t=>{G.note=t;draw()},panel=()=>{if(G.mode!='online')return note('Chat works in online matches.');$('#chatbox').hidden^=1;$('#cb').classList.remove('new');log()};
function ask(b){if(b.dataset.sure)return resign();b.dataset.sure=1;b.lastChild.textContent='Tap again';setTimeout(()=>{delete b.dataset.sure;b.lastChild.textContent='Resign'},2500)}
const flip=i=>G.color=='b'?63-i:i;
const SH={p:'M22.5 8a6 6 0 014 10.5l3 3.500h-4c1 6 4 9 7 12v3h-20v-3c3-3 6-6 7-12h-4l3-3.500a6 6 0 014-10.500z',r:'M11 8h5v4h4V8h5v4h4V8h5v10l-4 3 1 11 3 2v3H11v-3l3-2 1-11-4-3z',n:'M14 37v-4c0-7 8-9 8-15l-8 5-5-4 8-10 4-2V3l5 5c8 3 10 12 8 21l-2 4v4z',b:'M22.5 4a3 3 0 012 5c6 4 9 10 5 17l-2 3 4 4v4h-18v-4l4-4-2-3c-4-7-1-13 5-17a3 3 0 012-5z',q:'M9 37v-4l3-4-6-17 9 9 2-14 5.500 13L28 7l2 14 9-9-6 17 3 4v4z',k:'M20 3h5v4h4v5h-4v4c4-5 14-3 13 5 0 5-4 8-7 11l2 3v3H12v-3l2-3c-3-3-7-6-7-11-1-8 9-10 13-5v-4h-4V7h4z'};
const piece=p=>`<svg class="pc ${side(p)}" viewBox="0 0 45 42"><path d="${SH[p.toLowerCase()]}"/><path class="base" d="M12 38h21v3H12z"/></svg>`;
function draw(){const B=$('#board');if(!B)return;const s=G.s,ms=G.sel<0?[]:legal(s).filter(m=>m[0]==G.sel),chk=inCheck(s)?s.b.indexOf(s.t=='w'?'K':'k'):-1;B.innerHTML='';
for(let v=0;v<64;v++){const i=flip(v),d=document.createElement('div'),p=s.b[i];d.className='s'+(((i%8)+(i>>3))%2?' d':'')+(i==G.sel?' sel':'')+(G.last&&G.last.includes(i)?' last':'')+(ms.some(m=>m[1]==i)?' dot':'')+(i==chk?' chk':'');if(p!='.')d.innerHTML=piece(p);d.onclick=()=>tap(i);B.append(d)}
$('#arr').innerHTML=G.arrows.map(([f,t,c])=>{const p=i=>[flip(i)%8+.5,(flip(i)>>3)+.5],[a,b]=p(f),[x,y]=p(t),g=Math.atan2(y-b,x-a),q=(d,r)=>(x-d*Math.cos(g+r))+','+(y-d*Math.sin(g+r));return`<g opacity=".8" fill="${c}"><line stroke="${c}" x1="${a}" y1="${b}" x2="${x-.3*Math.cos(g)}" y2="${y-.3*Math.sin(g)}" stroke-width=".18"/><polygon points="${x},${y} ${q(.4,.5)} ${q(.4,-.5)}"/></g>`}).join('');
$('#st').textContent=G.over||(s.t=='w'?'White':'Black')+' to move'+(chk>=0?', check!':'')+(G.peerAssist?' (opponent is using assist)':'');$('#fb').textContent=G.note;const M=$('#moves');if(M){M.textContent=(G.mv||[]).map((x,i)=>(i%2?'':i/2+1+'. ')+x).join('  ');M.scrollLeft=1e5}
for(const c of'wb'){const e=$('#x'+c);if(e)e.textContent=[...'qrbnp'].map((p,k)=>'♛♜♝♞♟'[k].repeat(Math.max(0,[1,2,2,2,8][k]-s.b.filter(x=>x==(c=='w'?p:p.toUpperCase())).length))).join('').replace(/./g,'$&\uFE0E')}const L=$('#leave');if(L)L.hidden=!(G.over||G.mode=='local'||G.mode=='puzzle')}
const myTurn=()=>G&&!G.over&&(G.mode=='local'||G.s.t==G.color)&&(G.mode!='online'||dc?.readyState=='open');
function tap(i){if(!myTurn())return;const s=G.s,ms=legal(s).filter(m=>m[0]==G.sel&&m[1]==i);if(!ms.length){G.sel=side(s.b[i])==s.t?i:-1;return draw()}
if(ms.length>1){banner('Promote to<div>'+[...'qrbn'].map((p,k)=>`<button data-p="${p}">${'♛♜♝♞'[k]}\uFE0E</button>`).join('')+'</div>');$('#ov').onclick=e=>{const p=e.target.dataset.p;if(p){$('#ov').className='';play([G.sel,i,p])}}}else play(ms[0])}
const color=(s,m,brill)=>{const n=apply(s,m);return inCheck(n)?(legal(n).length?'#fd0':'#27f'):brill?'#a4e':s.b[m[1]]!='.'?'#e33':'#3b3'};
function play(m,remote){const g=G,s=g.s,n=apply(s,m),cap=s.b.filter(p=>p!='.').length>n.b.filter(p=>p!='.').length;
if(g.mode=='puzzle')return answer(m);tick();if(g.over)return;g.clk[s.t]+=g.tc[0]?g.tc[1]*1000:0;if(g.mode=='online'&&!remote)send({t:'move',m,c:g.clk[s.t]});(g.mv=g.mv||[]).push((s.b[m[0]].toLowerCase()=='p'?'':s.b[m[0]].toUpperCase())+(cap?'x':'')+'abcdefgh'[m[1]%8]+(8-(m[1]>>3)));g.s=n;g.sel=-1;g.last=[m[0],m[1]];g.arrows=[[m[0],m[1],color(s,m)]];g.note='';draw();
const q=i=>$('#board').children[flip(i)],from=q(m[0])?.getBoundingClientRect(),to=q(m[1]),el=to?.firstChild;
if(el){const r=to.getBoundingClientRect();el.animate([{transform:`translate(${from.x-r.x}px,${from.y-r.y}px)`},{transform:'scale(1.25)',offset:.8},{transform:'none'}],280);if(cap)burst(to)}
sfx(cap?180:420,.12);const k=n.b.join('')+n.t+n.c+n.ep;g.seen[k]=(g.seen[k]||0)+1;
const rest=n.b.map((p,i)=>[p.toLowerCase(),(i%8+(i>>3))%2]).filter(x=>x[0]!='k'&&x[0]!='.'),dead=!rest.length||rest.length==1&&'bn'.includes(rest[0][0])||rest.every(x=>x[0]=='b'&&x[1]==rest[0][1]);
const vw=g.variant=='hill'&&[27,28,35,36].includes(n.b.indexOf(s.t=='w'?'K':'k'))?'King of the hill':g.variant=='three'&&inCheck(n)&&++g.ck[s.t]>=3?'Three checks':'';
if(vw)end(s.t,vw);else if(!legal(n).length){if(inCheck(n)){banner('Checkmate<br>'+(s.t=='w'?'White':'Black')+' wins',2500);burst(to);end(s.t,'Checkmate')}else end('d','Stalemate')}
else if(n.h>=100||g.seen[k]>2||dead&&!g.variant)end('d','Draw');else if(inCheck(n)){sfx(800,.25,'square');banner('Check',700);$('#wrap').animate([{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],250)}
if(!remote&&(g.mode!='bot'||s.t==g.color))setTimeout(()=>review(g,s,m,n),320);bot()}
function review(g,s,m,n){if(G!=g||g.mode=='online'&&!g.over)return;const r=rank(s,2),best=r[0][1],mine=r.find(x=>x[0].join()==m.join())[1],loss=best-mine,v=VAL[s.b[m[0]].toLowerCase()];
const brill=loss<=20&&v>=300&&attacked(n.b,m[1],n.t)&&(VAL[s.b[m[1]].toLowerCase()]||0)<v;
g.note='Your move: '+(brill?'Brilliant':loss<=20?'Best':loss<=60?'Good':loss<=140?'Inaccuracy':loss<=300?'Mistake':'Blunder');if(g.s==n){g.arrows=[[m[0],m[1],color(s,m,brill)]];draw()}}
function bot(){const g=G;if(!g||g.over)return;const s=g.s;setTimeout(()=>{if(G!=g||g.s!=s||g.over)return;
if(g.mode=='bot'&&s.t!=g.color){const L=legal(s);const win=g.variant&&L.find(m=>{const n=apply(s,m);return g.variant=='hill'?[27,28,35,36].includes(n.b.indexOf(s.t=='w'?'K':'k')):inCheck(n)&&g.ck[s.t]>=2});play(win||(g.lvl==0&&Math.random()<.7?L[Math.random()*L.length|0]:rank(s,[1,1,2,3][g.lvl])[0][0]))}else hint()},450)}
function hint(){const g=G;if(!g.cheat||!myTurn()||U().user.toLowerCase()!='jerron tho')return;const m=rank(g.s,3)[0][0];g.arrows=[[m[0],m[1],color(g.s,m)]];draw()}
function cheat(){G.cheat=!G.cheat;if(G.mode=='online')send({t:'assist',on:G.cheat});G.arrows=[];draw();setTimeout(hint,50)}
const u0=()=>U().tour;
function end(res,why){const g=G;if(!g||g.over)return;g.over=why+(res=='d'?'':', '+(res=='w'?'White':'Black')+' wins');
if(g.variant&&g.mode=='bot'&&res==g.color){U().c=(U().c||0)+30;save()}
if(g.mode!='local'&&!g.variant){const u=U(),sc=res=='d'?.5:res==g.color?1:0,d=Math.round(32*(sc-1/(1+10**((g.opp.elo-u.elo)/400))));u.elo+=d;u[sc==1?'w':sc?'d':'l']++;u.hist.unshift(`${new Date().toLocaleDateString()} vs ${g.opp.name}: ${g.over} (${d>=0?'+':''}${d})`);u.hist.length=Math.min(u.hist.length,30);if(Object.keys(g.seen).length>=10)u.c=(u.c||0)+(sc==1?50:sc?25:10);save();g.over+=`. Elo ${d>=0?'+':''}${d}`}
if(g.tour){const t=u0();t.r++;t.me+=res=='d'?.5:res==g.color?1:0;if(res!=g.color)t.p[g.lvl]+=res=='d'?.5:1;save()}if(res==g.color&&g.mode!='local'){party();banner('You win!',1800)}sfx(res==g.color?660:220,.6);draw()}
function offer(){if(G.mode=='local'||(G.s.t==G.color&&G.seen&&Object.keys(G.seen).length>30&&evl(G.s)>=0))return end('d','Draw agreed');G.note='The bot declines the draw.';draw()}
function resign(){if(G.over)return;const c=G.mode=='local'?G.s.t:G.color;if(G.mode=='online')send({t:'resign'});end(other(c),'Resignation')}
/* online: peer to peer, codes swapped by hand */
const send=o=>dc?.readyState=='open'&&dc.send(JSON.stringify(o));
const say=t=>{G.chat.push(t);if($('#chatbox')?.hidden)$('#cb').classList.add('new');log()},log=()=>{const l=$('#log');if(l){l.textContent='';G.chat.forEach(t=>l.append(Object.assign(document.createElement('div'),{textContent:t})));l.scrollTop=1e5}};
function chat(){const i=$('#msg');if(!i.value)return;send({t:'chat',x:i.value});say('You: '+i.value);i.value=''}
async function voice(){try{const tx=pc.getTransceivers()[0];if(mic){mic.stop();mic=null;await tx.sender.replaceTrack(null)}else{mic=(await navigator.mediaDevices.getUserMedia({audio:true})).getAudioTracks()[0];await tx.sender.replaceTrack(mic)}say(mic?'Mic on':'Mic off')}catch(e){say('Microphone unavailable. Allow mic permission.')}}
function peer(){pc?.close();mic?.stop();mic=null;pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});pc.ontrack=e=>$('#au').srcObject=new MediaStream([e.track])}
function wire(c,col){dc=c;c.onopen=()=>{newGame('online',0,col);send({t:'hi',tc:col=='w'?TC:null,p:{country:U().country,name:U().name,elo:U().elo,bio:U().bio}})};c.onclose=()=>{if(G&&!G.over&&G.mode=='online'){G.over='Connection lost (unrated)';draw()}};
c.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch(x){return}if(!G)return;
if(d.t=='hi'){G.opp={country:String(d.p.country||'').slice(0,30),name:String(d.p.name).slice(0,24),elo:+d.p.elo||800,bio:String(d.p.bio||'').slice(0,160)};if(d.tc)setClock(G,d.tc);show()}
if(d.t=='move'&&G.s.t!=G.color){const m=legal(G.s).find(x=>x.join()==d.m.join());if(m){const c=G.s.t;play(m,true);G.clk[c]=+d.c||0}}
if(d.t=='flag')flag(other(G.color));
if(d.t=='chat')say(G.opp.name+': '+String(d.x).slice(0,200));if(d.t=='assist'){G.peerAssist=d.on;draw()}
if(d.t=='resign')end(G.color,'Resignation');
if(d.t=='offer'&&!G.over){banner('Draw offered<div><button id="yes">Accept</button><button>Decline</button></div>');$('#yes').onclick=()=>{send({t:'accept'});end('d','Draw agreed')}}
if(d.t=='accept')end('d','Draw agreed')}}
const gather=()=>new Promise(r=>{const done=()=>r(btoa(JSON.stringify(pc.localDescription)));if(pc.iceGatheringState=='complete')return done();pc.onicegatheringstatechange=()=>pc.iceGatheringState=='complete'&&done();setTimeout(done,4000)});
const copy=()=>{$('#out').select();document.execCommand('copy')};
async function room(host){peer();view(`<h2>${host?'Create':'Join'} room</h2>${host?tcPick():''}<p>${host?'1. Copy your room code and send it to your friend. 2. Paste their reply code below.':'1. Paste the room code. 2. Send the reply code back to your friend.'}</p>${host?'':'<textarea id="in" placeholder="Room code"></textarea><button class="go" onclick="join()">Make reply code</button>'}<textarea id="out" readonly placeholder="Your code appears here"></textarea><button onclick="copy()">Copy code</button>${host?'<textarea id="in" placeholder="Reply code"></textarea><button class="go" onclick="accept()">Start match</button>':''}<p id="er"></p>`);
if(host){pc.addTransceiver('audio');wire(pc.createDataChannel('g'),'w');await pc.setLocalDescription(await pc.createOffer());$('#out').value=await gather()}}
const read=()=>JSON.parse(atob($('#in').value.trim()));
async function join(){try{peer();pc.ondatachannel=e=>wire(e.channel,'b');await pc.setRemoteDescription(read());pc.getTransceivers()[0].direction='sendrecv';await pc.setLocalDescription(await pc.createAnswer());$('#out').value=await gather()}catch(e){$('#er').textContent='That code is not valid. Copy the whole code.'}}
async function accept(){try{await pc.setRemoteDescription(read())}catch(e){$('#er').textContent='That reply code is not valid.'}}
function list(k){const L=k=='p'?PUZ:LES,u=U();view(`<h2>${k=='p'?'Puzzles':'Lessons'}</h2>`+L.map((x,i)=>`<div class="card">${x[0]} ${(u[k]||[]).includes(i)?'(solved)':''}<br><button onclick="learn('${k}',${i})">Start</button></div>`).join(''))}
function learn(k,i){const x=(k=='p'?PUZ:LES)[i];G={id:++gid,mode:'puzzle',k,i,color:'w',s:fen(x[2]),sol:x[3],sel:-1,over:'',seen:{},arrows:[],note:x[1],chat:[],opp:{name:x[0],elo:''},clk:{},tc:[0,0]};show()}
function answer(m){if(!solves(G.s,m,G.sol)){G.sel=-1;G.note='Not that one. Try again.';sfx(150);return draw()}
G.s=apply(G.s,m);G.sel=-1;G.arrows=[[m[0],m[1],'#3b3']];G.over='Solved';G.note='';const u=U();if(!(u[G.k]||[]).includes(G.i))u.c=(u.c||0)+20;u[G.k]=[...new Set([...(u[G.k]||[]),G.i])];save();party();sfx(660,.4);draw();banner('Solved',900)}
/* clocks */
let TC='10+0';
const tcPick=()=>`<select onchange="TC=this.value">${['0+0','1+0','3+2','5+0','10+0','15+10'].map(t=>`<option value="${t}"${t==TC?' selected':''}>${t=='0+0'?'No clock':t.replace('+',' min + ')+' s'}</option>`).join('')}</select>`;
function setClock(g,t){g.tc=String(t).split('+').map(Number);g.clk={w:g.tc[0]*6e4,b:g.tc[0]*6e4};g.at=Date.now()}
const mm=t=>Math.floor(Math.ceil(t/1000)/60)+':'+String(Math.ceil(t/1000)%60).padStart(2,'0');
function tick(){const g=G;if(!g||!g.tc?.[0])return;const now=Date.now(),c=g.s.t;if(!g.over){g.clk[c]=Math.max(0,g.clk[c]-(now-g.at));
if(!g.clk[c]&&(g.mode!='online'||c==g.color)){if(g.mode=='online')send({t:'flag'});flag(c)}}g.at=now;for(const k of'wb'){const e=$('#c'+k);if(e)e.textContent=mm(g.clk[k])}}
function flag(c){const bare=G.s.b.filter(p=>side(p)==other(c)).length==1;end(bare?'d':other(c),'Time out')}
setInterval(tick,200);
/* tournament: round robin with the four bots */
const BOTS=['Pip','Rio','Vera','Magnus Jr'];
function tour(reset){VAR='';const u=U();if(reset||!u.tour){const p=[0,0,0,0];for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){const w=Math.random()<1/(1+10**((b-a)*400/400))?a:b;p[w]++}u.tour={r:0,me:0,p};save()}
const t=u.tour,tb=[[u.name,t.me],...BOTS.map((n,i)=>[n,t.p[i]])].sort((a,b)=>b[1]-a[1]);
view(`<h2>Tournament</h2><p>Play each bot once. Win 1 point, draw half.</p>${tb.map(x=>`<div class="card">${esc(x[0])}: ${x[1]}</div>`).join('')}${t.r<4?`${tcPick()}<button class="go" onclick="newGame('bot',U().tour.r);G.tour=true">Play round ${t.r+1} vs ${BOTS[t.r]}</button>`:`<p>Finished. ${tb[0][1]==t.me?'You won or tied first!':'Winner: '+esc(tb[0][0])}</p>`}<button onclick="tour(1)">New tournament</button>`)}
/* shop */
const ITEMS=[['Green board',0,'board','#ebecd0,#739552'],['Wood board',150,'board','#f0d9b5,#b58863'],['Ocean board',200,'board','#dee3e6,#5b83a6'],['Night board',300,'board','#8d8f99,#4b4d5a'],['Royal board',500,'board','#eadcf5,#7d4ea8'],['Ivory pieces',0,'piece','#fffdf7'],['Gold pieces',400,'piece','#ffc53a'],['Ruby pieces',400,'piece','#ff6b6b'],['Mint pieces',250,'piece','#8dffcf'],['Sky pieces',250,'piece','#8fd3ff'],['Candy board',350,'board','#ffe3f1,#e0679f'],['Neon board',600,'board','#2de2e6,#261447']];
const owns=(u,i)=>!ITEMS[i][1]||(u.own||[]).includes(i);
function skin(){const u=U()||{},set=(k,v)=>document.body.style.setProperty(k,v),[l,d]=ITEMS[u.board||0][3].split(',');set('--sl',l);set('--sd',d);set('--wp',ITEMS[u.piece||5][3])}
function shop(msg=''){const u=U();view(`<h2>Shop</h2><p><b>${u.c||0} RoCoins</b><br><small>Win 50, draw 25, loss 10 (10+ moves). New puzzle or lesson 20. Every 30 minutes of play 100. ${msg}</small></p><button class="go big" onclick="gift()">Daily gift: 50 RoCoins</button>`+ITEMS.map((x,i)=>`<div class="card item"><i style="background:linear-gradient(135deg,${x[3].includes(',')?x[3].split(',')[0]+' 50%,'+x[3].split(',')[1]+' 50%':x[3]+','+x[3]})"></i><span>${x[0]}<br><small>${owns(u,i)?'Owned':x[1]+' RoCoins'}</small></span><button onclick="buy(${i})">${u[x[2]]==i||(!u[x[2]]&&!x[1])?'In use':owns(u,i)?'Use':'Buy'}</button></div>`).join(''))}
function gift(){const u=U(),d=new Date().toDateString();if(u.gift==d)return shop('Gift already claimed today.');u.gift=d;u.c=(u.c||0)+50;save();party();shop()}
function buy(i){const u=U(),x=ITEMS[i];if(!owns(u,i)){if((u.c||0)<x[1])return shop('Not enough RoCoins yet.');u.c-=x[1];u.own=[...(u.own||[]),i];sfx(880,.3)}u[x[2]]=i;save();shop()}
setInterval(()=>{const u=U();if(!u||!G||G.over||document.hidden)return;u.pt=(u.pt||0)+1;if(u.pt>=1800){u.pt=0;u.c=(u.c||0)+100;G.note='+100 RoCoins for 30 minutes of play';draw()}if(u.pt%10==0)save()},1000);
function backup(){$('#out').value='RC2:'+btoa(unescape(encodeURIComponent(JSON.stringify(U()))));copy()}
function restore(){try{const t=$('#bk').value.trim();if(!t.startsWith('RC2:'))throw 0;const u=JSON.parse(decodeURIComponent(escape(atob(t.slice(4)))));if(!u.user||!u.pw)throw 0;
for(const k of['elo','w','l','d','c','pt','board','piece'])u[k]=+u[k]||0;if(!u.elo)u.elo=800;u.user=String(u.user);u.name=String(u.name||u.user);u.bio=String(u.bio||'');u.hist=(u.hist||[]).map(String);delete u.tour;if(!u.board)delete u.board;if(!u.piece)delete u.piece;
DB['@'+u.user.toLowerCase()]=u;save();$('#er').textContent='Restored. Log in with your username and password.'}catch(e){$('#er').textContent='That backup code is not valid. Paste the whole code.'}}
U()?go('Home'):auth();
setTimeout(()=>$('#load')?.remove(),1300);
