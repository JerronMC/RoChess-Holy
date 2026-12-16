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
let ac;function sfx(f,d=.1,type='triangle'){if(!ST.snd||!ST.vol)return;try{if(ST.vib)navigator.vibrate?.(12);ac=ac||new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.35*ST.vol,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function burst(el){const r=el.getBoundingClientRect();for(let i=0;i<14;i++){const p=document.createElement('i');p.className='fx';p.style.left=r.x+r.width/2+'px';p.style.top=r.y+r.height/2+'px';document.body.append(p);p.animate([{},{transform:`translate(${Math.random()*120-60}px,${Math.random()*120-60}px) scale(0)`}],500).onfinish=()=>p.remove()}}
function banner(h,ms){const o=$('#ov');o.innerHTML=h;o.className='on';o.onclick=()=>o.className='';if(ms)setTimeout(()=>o.className='',ms)}
/* screens */
const IC={Settings:'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',Home:'M3 11l9-8 9 8v10H3z',Play:'M7 4l13 8-13 8z',Ranks:'M5 21V10M12 21V3M19 21v-7',Guide:'M4 4h7v16H4zM13 4h7v16h-7z',Shop:'M4 8h16l-1 13H5zM9 8V6a3 3 0 016 0v2',Profile:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-8 16-8 16 0'};
const ico=d=>`<svg class="i" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const row=(fn,av,t,sub)=>`<button class="row" onclick="${fn}"><i>${av}</i><span>${t}<small>${sub}</small></span></button>`;
const tile=(fn,d,t,c)=>`<button class="tile ${c}" onclick="${fn}">${ico(d)}${t}</button>`;
function party(){for(let i=0;i<60;i++){const p=document.createElement('i');p.className='fx';p.style.left=Math.random()*100+'vw';p.style.top='-10px';p.style.background=`hsl(${Math.random()*360} 90% 60%)`;document.body.append(p);p.animate([{},{transform:`translate(${Math.random()*80-40}px,105vh) rotate(720deg)`}],1200+Math.random()*900).onfinish=()=>p.remove()}}
const view=h=>{skin();document.body.classList.remove('play');const m=$('#m');m.innerHTML=h;navSync();if(curTab!=shownTab){shownTab=curTab;m.classList.remove('sw');void m.offsetWidth;m.classList.add('sw')}};
const title='<h1>Ro<b>Chess</b></h1>',warn='<p><small>RoChess is an independent fan project inspired by online chess sites. It is not Chess.com, and is not affiliated with or endorsed by Chess.com. Contributors: Jerron, Claude.</small></p>';
const dl=/^https?:$/.test(location.protocol)&&location.hostname!='rochess.local'?'<a href="https://www.mediafire.com/file/0woh2tu125cg86m/RoChess.apk/file" target="_blank" rel="noopener" style="display:inline-block;color:#3b9dff;font-weight:700;text-decoration:none;padding:4px 2px">Download</a>':'';
function go(n){curTab=n;if(G&&!G.over&&G.mode!='local'&&G.mode!='puzzle'&&n!='Play'&&G.s.b){return show()}if(!U())return auth();const u=U();
if(n=='Home')view(`${dl}${title}<div class="stats"><div><small>Rating</small><b>${u.elo}</b></div><div><small>RoCoins</small><b>${u.c||0}</b></div><div><small>Won / Lost / Drawn</small><b>${u.w}/${u.l}/${u.d}</b></div></div><button class="go big hero" onclick="go('Play')"><em>♞︎</em>Play chess<small>Bots, friends and online rooms</small></button><div class="grid">${tile("list('p')",IC.Play,'Puzzles','t1')}${tile("list('ls')",IC.Guide,'Lessons','t2')}${tile('tour()',IC.Ranks,'Tournament','t3')}${tile("go('Shop')",IC.Shop,'Shop','t4')}${tile("go('Guide')",IC.Guide,'Guide','t2')}${tile("go('Settings')",IC.Settings,'Settings','t3')}${isAdmin()?tile("go('Admin')",IC.Ranks,'Admin','t1'):''}</div><p style="text-align:center"><small>Version 4.0 · Holy</small></p>${warn}`);
if(n=='Play'){if(G&&!G.over&&G.mode!='puzzle')return show();view(`<h2>Play</h2>${tcPick()}<button class="go big" onclick="room(1)">Create online room</button><button class="big" onclick="room(0)">Join room</button><h3>Game mode</h3><select onchange="VAR=this.value">${[['','Classic (rated)'],['hill','King of the Hill: reach the center'],['three','Three-check: check 3 times']].map(([v,t])=>`<option value="${v}"${v==VAR?' selected':''}>${t}</option>`).join('')}</select><small>Mode applies to bots and pass and play. New modes are unrated.</small><h3>Bots</h3>${BOTS.map((b,i)=>row(`newGame('bot',${i})`,b[0],b,'Rating '+(400+i*400))).join('')}<h3>Offline</h3>${row("newGame('local')",ico(IC.Profile),'Pass and play','Two players, one phone')}${row("clash()",ico(IC.Profile),'Legend Clash 2v2','Team up with a legend. Moves alternate.')}`)}
if(n=='Shop')shop();if(n=='Settings')settings();if(n=='Admin')admin();
if(n=='Ranks')view('<h2>Leaderboard (this device)</h2>'+[...Object.values(DB),{name:'Pip (bot)',elo:400},{name:'Rio (bot)',elo:800},{name:'Vera (bot)',elo:1200},{name:'Magnus Jr (bot)',elo:1600}].sort((a,b)=>b.elo-a.elo).map((x,i)=>`<div class="card">${i+1}. ${esc(x.name)}, ${x.elo}</div>`).join(''));
if(n=='Guide')view('<h2>Guide</h2>'+[['Opening','Control the center, develop knights and bishops, castle early, do not move the queen too soon.'],['Tactics','Fork: one piece attacks two. Pin: a piece cannot move without exposing a better one. Skewer: the valuable piece must move first.'],['Endgame','Activate your king. Push passed pawns. Rooks belong behind passed pawns.'],['Rules','Castle only if king and rook never moved and the king is not in or passing through check. En passant is allowed immediately only.'],['Before every move','Look for checks, captures and threats, for both sides.'],['Piece values','Pawn 1, knight 3, bishop 3, rook 5, queen 9. Trade when you are ahead in material.'],['Plans','Improve your worst piece. Put rooks on open files. Knights like squares no pawn can chase them from.'],['King safety','Keep the pawns in front of a castled king unmoved unless you have a reason. Attack when the enemy king is stuck in the center.'],['Openings to try','Italian: e4 e5 Nf3 Nc6 Bc4. Queen Gambit: d4 d5 c4. Sicilian as Black: e4 c5.'],['Basic mates','Queen or rook with king: push the enemy king to the edge, bring your king up, then mate. Watch for stalemate.'],['Pawn endings','Lead with your king in front of the pawn. Facing kings with one square between: the side not to move has the advantage.'],['Arrows','Red capture, green good move, yellow check, blue checkmate, purple brilliant.']].map(([a,b])=>`<div class="card"><h3>${a}</h3>${b}</div>`).join(''));
if(n=='Profile')view(`<h2>Profile</h2>Display name<input id="dn" maxlength="24" value="${esc(u.name)}">Country<input id="co" maxlength="30" value="${esc(u.country||'')}">Bio<textarea id="bio" maxlength="160">${esc(u.bio)}</textarea><button class="go" onclick="U().name=$('#dn').value.trim()||me;U().bio=$('#bio').value;U().country=$('#co').value.trim();save();go('Home')">Save profile</button><button onclick="me=null;G=null;save();auth()">Log out</button><div class="card"><h3>Account save</h3><small>Your save code holds your account. Keep it somewhere safe, outside the app, and copy a fresh one after you play.</small><textarea id="out" readonly></textarea><button onclick="backup()">Copy save code</button></div><h3>Match history</h3>${u.hist.map(h=>`<div class="card">${esc(h)}</div>`).join('')||'Play a match to see it here.'}`)}
const tier=e=>e<600?'Bronze':e<1000?'Silver':e<1400?'Gold':e<1800?'Platinum':'Master';
function auth(){view(`${title}<input id="un" placeholder="Username"><input id="pw" type="password" placeholder="Password"><button class="go" onclick="sign(0)">Log in</button><button onclick="sign(1)">Sign up</button><p id="er"></p><div class="card"><h3>Load save</h3><textarea id="bk" placeholder="Paste your save code"></textarea><button onclick="restore()">Load save</button></div>${warn}`)}
async function hash(t){if(!crypto.subtle)return btoa(unescape(encodeURIComponent(t)));return[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].join('.')}
async function sign(isNew){const n=$('#un').value.trim(),p=$('#pw').value,er=m=>$('#er').textContent=m;if(!n||p.length<4)return er('Enter a username and a password of 4+ characters.');const k='@'+n.toLowerCase(),h=await hash(k+p);
if(isNew){if(DB[k])return er('That username is taken.');DB[k]={user:n,name:n,bio:'',pw:h,elo:800,w:0,l:0,d:0,hist:[]}}else if(!DB[k]||DB[k].pw!=h)return er('Wrong username or password.');me=k;save();go('Home')}
/* game */
let gid=0;
let VAR='';
function newGame(mode,lvl=0,color='w',opp){G={id:++gid,mode,lvl,color,s:start(),sel:-1,over:'',seen:{},arrows:[],note:'',chat:[],cheat:false,opp:opp||(mode=='bot'?{name:['Pip','Rio','Vera','Magnus Jr'][lvl],elo:400+lvl*400}:{name:mode=='local'?'Player 2':'Friend',elo:800})};setClock(G,TC);G.variant=mode=='online'?'':VAR;G.ck={w:0,b:0};if(mode=='clash'){G.team={w:CL.t[0],b:CL.t[1]};G.hum=CL.hum;G.cnt={w:0,b:0};G.me2=CL.hum+' + '+CL.t[CL.t[0].includes(CL.hum)?0:1].find(x=>x!=CL.hum);G.variant=''}show();bot()}
function bar(name,elo,country,c){return`<div class="bar"><i>${esc((name[0]||'?').toUpperCase())}</i><div><b>${esc(name)}</b> ${elo?'['+elo+']':''}<br><small>${esc(country||'')} <em id="x${c}"></em></small></div><time id="c${c}"></time></div>`}
function show(){const o=G.opp,u=G.mode=='clash'?{...U(),name:G.me2,elo:0,country:'Legend Clash 2v2'}:U(),pz=G.mode=='puzzle',on=G.mode=='online';
view(`<div id="game"><div id="moves"></div>${pz?`<h3>${esc(o.name)}</h3>`:bar(o.name,G.mode=='local'?'':o.elo,[o.country,o.bio].filter(Boolean).join(', '),G.color=='w'?'b':'w')}
<div id="wrap"><div id="board"></div><svg id="arr" viewBox="0 0 8 8"></svg></div>${pz?'':bar(u.name,u.elo,u.country,G.color)}
<div class="info"><span id="st"></span> <span id="fb"></span></div>
${pz?'':`<div class="acts"><button onclick="ask(this)">${ico('M5 21V4h13l-3 4 3 4H5')}<span>Resign</span></button><button onclick="${on?"send({t:'offer'});say('Draw offered')":'offer()'}">${ico('M5 9h14M5 15h14')}<span>Draw</span></button><button id="cb" onclick="panel()">${ico('M4 5h16v11H9l-5 4z')}<span>Chat</span></button><button onclick="${on?'voice()':"note('Voice chat works in online matches.')"}">${ico('M9 6a3 3 0 016 0v5a3 3 0 01-6 0zM5 11a7 7 0 0014 0M12 18v3')}<span>Voice</span></button>${u.user.toLowerCase()=='jerron tho'?`<button onclick="cheat()">${ico('M13 2L4 14h7l-1 8 9-12h-7z')}<span>Cheat</span></button>`:''}</div>`}
<div id="chatbox" hidden><div id="log"></div><input id="msg" placeholder="Message" maxlength="200" onkeydown="if(event.key=='Enter')chat()"><button onclick="chat()">Send</button></div>
<div class="acts end"><button id="leave" onclick="G=null;go('Play')">Leave</button></div></div>`);
$('#nav').innerHTML='';document.body.classList.add('play');draw();log();tick()}
const note=t=>{G.note=t;draw()},panel=()=>{if(G.mode!='online')return note('Chat works in online matches.');$('#chatbox').hidden^=1;$('#cb').classList.remove('new');log()};
function ask(b){if(b.dataset.sure||!ST.confirm)return resign();b.dataset.sure=1;b.lastChild.textContent='Tap again';setTimeout(()=>{delete b.dataset.sure;b.lastChild.textContent='Resign'},2500)}
const flip=i=>G.color=='b'?63-i:i;
const SH={"p": "<path class=\"bd\" d=\"M22.5 6.5a6 6 0 0 1 3.6 10.800c1.500.5 2.900 1.400 2.900 2.700h-3c0 6 2.500 10 6.500 14h-20c4-4 6.500-8 6.500-14h-3c0-1.300 1.400-2.200 2.900-2.700A6 6 0 0 1 22.500 6.500z\"/><ellipse class=\"hi\" cx=\"20.3\" cy=\"10\" rx=\"2\" ry=\"1.500\"/>", "r": "<path class=\"bd\" d=\"M11 7h5.500v3.500H20V7h5v3.500h3.500V7H34v9l-4 3.500 1.500 14.500h-18L15 19.500 11 16z\"/><path class=\"det\" d=\"M15.500 19.500h14M14.500 29.500h16M11.500 15.500h22\"/><path class=\"hi\" d=\"M17 21h2.500l-.8 7.500h-2.500z\"/>", "n": "<path class=\"bd\" d=\"M12.500 34c0-7 3-11.500 8.500-15.500-3 .5-4.500 1.500-6.500 4-3 1-5.500-.5-5.500-3.500 2.500-4 5-7.500 8.500-10.500l.5-4.500 4 3.500C30.500 7.500 35.500 16 34.500 34z\"/><circle class=\"eye\" cx=\"19.5\" cy=\"13.5\" r=\"1.400\"/><path class=\"det\" d=\"M25 11.500c4 3 5.500 9 5 17M11.500 19.500l1.500-1\"/><path class=\"hi\" d=\"M16 31c0-4 1.500-7 4-9.500-1 3-1.500 6-1.500 9.500z\"/>", "b": "<circle class=\"bd\" cx=\"22.5\" cy=\"6.8\" r=\"2.6\"/><path class=\"bd\" d=\"M22.500 9.500c11 8 10.500 16 5 19.500 1 2.500 2.500 4 5 5h-20c2.500-1 4-2.500 5-5-5.500-3.500-6-11.500 5-19.500z\"/><path class=\"det\" d=\"M22.500 15.500v9M18.500 19.500h8M17.500 29h10\"/><ellipse class=\"hi\" cx=\"17.8\" cy=\"19\" rx=\"1.500\" ry=\"4\" transform=\"rotate(20 17.8 19)\"/>", "q": "<path class=\"bd\" d=\"M13 34c1.500-5 1-8-.5-11L7.500 12l8 7 1.500-10.500 5.500 10 5.500-10L29.500 19l8-7-5 11c-1.500 3-2 6-.5 11z\"/><circle class=\"bd\" cx=\"7\" cy=\"10\" r=\"2.500\"/><circle class=\"bd\" cx=\"16.800\" cy=\"6.500\" r=\"2.500\"/><circle class=\"bd\" cx=\"28.200\" cy=\"6.500\" r=\"2.500\"/><circle class=\"bd\" cx=\"38\" cy=\"10\" r=\"2.500\"/><path class=\"det\" d=\"M13.500 24.500c6-2 12-2 18 0M14 29.500c5.500-1.500 11.500-1.500 17 0\"/><path class=\"hi\" d=\"M15 31.500c.5-2 .5-3.500 0-5.500l2.500-.3v5.500z\"/>", "k": "<path class=\"bd\" d=\"M20.800 2.500h3.400v3.300h3.500v3.400h-3.500V15h-3.400V9.200h-3.500V5.800h3.500z\"/><path class=\"bd\" d=\"M13 34c1-4 1-6-1-8.500-6-6.500-4-13.500 2.500-13.500 4 0 6.5 2.500 8 6 1.500-3.500 4-6 8-6 6.500 0 8.5 7 2.500 13.500-2 2.500-2 4.500-1 8.500z\"/><path class=\"det\" d=\"M22.500 18v7M13 25.500c6-2 13-2 19 0M13.500 30c6-1.500 12-1.500 18 0\"/><ellipse class=\"hi\" cx=\"13.5\" cy=\"17\" rx=\"1.400\" ry=\"2.800\" transform=\"rotate(25 13.5 17)\"/>"};
const piece=p=>`<svg class="pc ${side(p)}" viewBox="0 0 45 45">${SH[p.toLowerCase()]}<path class="bd bs" d="M10.500 34h24a1.500 1.500 0 0 1 1.500 1.500V38a1.500 1.500 0 0 1-1.500 1.500h-24A1.500 1.500 0 0 1 9 38v-2.500a1.500 1.500 0 0 1 1.500-1.500z"/></svg>`;
function draw(){const B=$('#board');if(!B)return;if(!B.dataset.dr){B.dataset.dr=1;B.addEventListener('pointerdown',dragDown)}const s=G.s,ms=G.sel<0?[]:legal(s).filter(m=>m[0]==G.sel),chk=inCheck(s)?s.b.indexOf(s.t=='w'?'K':'k'):-1;B.innerHTML='';
for(let v=0;v<64;v++){const i=flip(v),d=document.createElement('div'),p=s.b[i];d.className='s'+(((i%8)+(i>>3))%2?' d':'')+(i==G.sel?' sel':'')+(G.last&&G.last.includes(i)?' last':'')+(ms.some(m=>m[1]==i)?' dot'+(p!='.'?' capt':''):'')+(i==chk?' chk':'');if(p!='.')d.innerHTML=piece(p);d.insertAdjacentHTML('beforeend',(v%8==0?`<b class="rk">${8-(i>>3)}</b>`:'')+(v>>3==7?`<b class="fl">${'abcdefgh'[i%8]}</b>`:''));d.onclick=()=>tap(i);B.append(d)}
$('#arr').innerHTML=G.arrows.map(([f,t,c])=>{const p=i=>[flip(i)%8+.5,(flip(i)>>3)+.5],[a,b]=p(f),[x,y]=p(t),g=Math.atan2(y-b,x-a),q=(d,r)=>(x-d*Math.cos(g+r))+','+(y-d*Math.sin(g+r));return`<g opacity=".8" fill="${c}"><line stroke="${c}" x1="${a}" y1="${b}" x2="${x-.3*Math.cos(g)}" y2="${y-.3*Math.sin(g)}" stroke-width=".18"/><polygon points="${x},${y} ${q(.4,.5)} ${q(.4,-.5)}"/></g>`}).join('');
$('#st').textContent=G.over||(G.mode=='clash'?who(G,s.t)+' ('+(s.t=='w'?'White':'Black')+') to move':(s.t=='w'?'White':'Black')+' to move')+(chk>=0?', check!':'')+(G.peerAssist?' (opponent is using assist)':'');$('#fb').textContent=G.note;const M=$('#moves');if(M){M.textContent=(G.mv||[]).map((x,i)=>(i%2?'':i/2+1+'. ')+x).join('  ');M.scrollLeft=1e5}
for(const c of'wb'){const e=$('#x'+c);if(e)e.textContent=[...'qrbnp'].map((p,k)=>'♛♜♝♞♟'[k].repeat(Math.max(0,[1,2,2,2,8][k]-s.b.filter(x=>x==(c=='w'?p:p.toUpperCase())).length))).join('').replace(/./g,'$&\uFE0E')}for(const c of'wb')$('#c'+c)?.closest('.bar')?.classList.toggle('turn',!G.over&&c==s.t);const L=$('#leave');if(L)L.hidden=!(G.over||G.mode=='local'||G.mode=='puzzle')}
const myTurn=()=>G&&!G.over&&mine()&&(G.mode!='online'||dc?.readyState=='open');
function tap(i){if(Date.now()<NOCLICK||!myTurn())return;const s=G.s,ms=legal(s).filter(m=>m[0]==G.sel&&m[1]==i);if(!ms.length){G.sel=side(s.b[i])==s.t?i:-1;return draw()}
if(ms.length>1&&ST.autoq)play([G.sel,i,'q']);else if(ms.length>1){banner('Promote to<div>'+[...'qrbn'].map((p,k)=>`<button data-p="${p}">${'♛♜♝♞'[k]}\uFE0E</button>`).join('')+'</div>');$('#ov').onclick=e=>{const p=e.target.dataset.p;if(p){$('#ov').className='';play([G.sel,i,p])}}}else play(ms[0])}
const color=(s,m,brill)=>{const n=apply(s,m);return inCheck(n)?(legal(n).length?'#fd0':'#27f'):brill?'#a4e':s.b[m[1]]!='.'?'#e33':'#3b3'};
function play(m,remote){const g=G,s=g.s,n=apply(s,m),cap=s.b.filter(p=>p!='.').length>n.b.filter(p=>p!='.').length;
if(g.mode=='puzzle')return answer(m);tick();if(g.over)return;g.clk[s.t]+=g.tc[0]?g.tc[1]*1000:0;if(g.mode=='online'&&!remote)send({t:'move',m,c:g.clk[s.t]});(g.mv=g.mv||[]).push((s.b[m[0]].toLowerCase()=='p'?'':s.b[m[0]].toUpperCase())+(cap?'x':'')+'abcdefgh'[m[1]%8]+(8-(m[1]>>3)));g.s=n;if(g.cnt)g.cnt[s.t]++;g.sel=-1;g.last=[m[0],m[1]];g.arrows=[[m[0],m[1],color(s,m)]];g.note='';draw();
const q=i=>$('#board').children[flip(i)],from=q(m[0])?.getBoundingClientRect(),to=q(m[1]),el=to?.firstChild;
if(el){const r=to.getBoundingClientRect();if(!DRAGGED)el.animate([{transform:`translate(${from.x-r.x}px,${from.y-r.y}px)`},{transform:'scale(1.25)',offset:.8},{transform:'none'}],280);if(cap)burst(to)}
sfx(cap?180:420,.12);const k=n.b.join('')+n.t+n.c+n.ep;g.seen[k]=(g.seen[k]||0)+1;
const rest=n.b.map((p,i)=>[p.toLowerCase(),(i%8+(i>>3))%2]).filter(x=>x[0]!='k'&&x[0]!='.'),dead=!rest.length||rest.length==1&&'bn'.includes(rest[0][0])||rest.every(x=>x[0]=='b'&&x[1]==rest[0][1]);
const vw=g.variant=='hill'&&[27,28,35,36].includes(n.b.indexOf(s.t=='w'?'K':'k'))?'King of the hill':g.variant=='three'&&inCheck(n)&&++g.ck[s.t]>=3?'Three checks':'';
if(vw)end(s.t,vw);else if(!legal(n).length){if(inCheck(n)){burst(to);end(s.t,'Checkmate')}else end('d','Stalemate')}
else if(n.h>=100||g.seen[k]>2||dead&&!g.variant)end('d','Draw');else if(inCheck(n)){sfx(800,.25,'square');banner('Check',700);$('#wrap').animate([{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],250)}
if(!remote&&(g.mode=='clash'?who(g,s.t)==g.hum:(g.mode!='bot'||s.t==g.color)))setTimeout(()=>review(g,s,m,n),320);bot()}
function review(g,s,m,n){if(G!=g||g.mode=='online'&&!g.over)return;const r=rank(s,2),best=r[0][1],mine=r.find(x=>x[0].join()==m.join())[1],loss=best-mine,v=VAL[s.b[m[0]].toLowerCase()];
const brill=loss<=20&&v>=300&&attacked(n.b,m[1],n.t)&&(VAL[s.b[m[1]].toLowerCase()]||0)<v;
g.note='Your move: '+(brill?'Brilliant':loss<=20?'Best':loss<=60?'Good':loss<=140?'Inaccuracy':loss<=300?'Mistake':'Blunder');if(g.s==n){g.arrows=[[m[0],m[1],color(s,m,brill)]];draw()}}
function bot(){const g=G;if(!g||g.over)return;const s=g.s;setTimeout(()=>{if(G!=g||g.s!=s||g.over)return;if(g.mode=='clash'){if(who(g,s.t)!=g.hum){const L=legal(s),lv=LEG[who(g,s.t)].lvl;play(lv==0&&Math.random()<.5?L[Math.random()*L.length|0]:rank(s,[1,1,2,3][lv])[0][0])}return}
if(g.mode=='bot'&&s.t!=g.color){const L=legal(s);const win=g.variant&&L.find(m=>{const n=apply(s,m);return g.variant=='hill'?[27,28,35,36].includes(n.b.indexOf(s.t=='w'?'K':'k')):inCheck(n)&&g.ck[s.t]>=2});play(win||(g.lvl==0&&Math.random()<.7?L[Math.random()*L.length|0]:rank(s,[1,1,2,3][g.lvl])[0][0]))}else hint()},450)}
function hint(){const g=G;if(!g.cheat||!myTurn()||U().user.toLowerCase()!='jerron tho')return;const m=rank(g.s,3)[0][0];g.arrows=[[m[0],m[1],color(g.s,m)]];draw()}
function cheat(){G.cheat=!G.cheat;if(G.mode=='online')send({t:'assist',on:G.cheat});G.arrows=[];draw();setTimeout(hint,50)}
const u0=()=>U().tour;
function end0(res,why){const g=G;if(!g||g.over)return;g.over=why+(res=='d'?'':', '+(res=='w'?'White':'Black')+' wins');
if(g.variant&&g.mode=='bot'&&res==g.color){U().c=(U().c||0)+30;save()}
if(g.mode!='local'&&g.mode!='clash'&&!g.variant){const u=U(),sc=res=='d'?.5:res==g.color?1:0,d=Math.round(32*(sc-1/(1+10**((g.opp.elo-u.elo)/400))));u.elo+=d;u[sc==1?'w':sc?'d':'l']++;u.hist.unshift(`${new Date().toLocaleDateString()} vs ${g.opp.name}: ${g.over} (${d>=0?'+':''}${d})`);u.hist.length=Math.min(u.hist.length,30);if(Object.keys(g.seen).length>=10)u.c=(u.c||0)+(sc==1?50:sc?25:10);save();g.over+=`. Elo ${d>=0?'+':''}${d}`}
if(g.tour){const t=u0();t.r++;t.me+=res=='d'?.5:res==g.color?1:0;if(res!=g.color)t.p[g.lvl]+=res=='d'?.5:1;save()}if(res==g.color&&g.mode!='local'){party()}sfx(res==g.color?660:220,.6);draw()}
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


function gift(){const u=U(),d=new Date().toDateString();if(u.gift==d)return shop('Gift already claimed today.');u.gift=d;u.c=(u.c||0)+50;save();party();shop()}
function buy(i){const u=U(),x=ITEMS[i];if(!owns(u,i)){if(!FREE&&(u.c||0)<x[1])return shop('Not enough RoCoins yet.');if(!FREE)u.c-=x[1];u.own=[...(u.own||[]),i];sfx(880,.3)}u[x[2]]=i;save();shop()}
setInterval(()=>{const u=U();if(!u||!G||G.over||document.hidden)return;u.pt=(u.pt||0)+1;if(u.pt>=1800){u.pt=0;u.c=(u.c||0)+100;G.note='+100 RoCoins for 30 minutes of play';draw()}if(u.pt%10==0)save()},1000);
function backup(){$('#out').value='RC2:'+btoa(unescape(encodeURIComponent(JSON.stringify(U()))));copy()}
function restore(){try{const t=$('#bk').value.trim();if(!t.startsWith('RC2:'))throw 0;const u=JSON.parse(decodeURIComponent(escape(atob(t.slice(4)))));if(!u.user||!u.pw)throw 0;
for(const k of['elo','w','l','d','c','pt','board','piece'])u[k]=+u[k]||0;if(!u.elo)u.elo=800;u.user=String(u.user);u.name=String(u.name||u.user);u.bio=String(u.bio||'');u.hist=(u.hist||[]).map(String);delete u.tour;if(!u.board)delete u.board;if(!u.piece)delete u.piece;
DB['@'+u.user.toLowerCase()]=u;save();$('#er').textContent='Save loaded. Log in with your username and password.'}catch(e){$('#er').textContent='That save code is not valid. Paste the whole code.'}}
/* ===== v3.0 Holy ===== */
let curTab='Home',shownTab='';
const TABS=['Home','Play','Ranks','Shop','Profile','Settings'];
let ST=Object.assign({snd:1,vol:.6,anim:1,coord:1,dots:1,autoq:0,drag:1,confirm:1,vib:1,accent:'#8be04e'},load('rc_set',{}));
function applyS(){const c=document.body.classList;c.toggle('noanim',!ST.anim);c.toggle('nocoord',!ST.coord);c.toggle('nodots',!ST.dots);document.body.style.setProperty('--g',ST.accent)}
function setS(k,v){ST[k]=v;localStorage.rc_set=JSON.stringify(ST);applyS();if(curTab=='Settings')settings()}
function migrate(){Object.values(DB).forEach(u=>{if(Array.isArray(u.l)){u.ls=u.l;u.l=0}});save()}
/* nav: built once, one sliding indicator */
function navSync(){const n=$('#nav');if(!me){n.innerHTML='';return}
let ind=n.querySelector('.ind'),fresh=!ind;
if(fresh){n.innerHTML='<i class="ind"></i>'+TABS.map(t=>`<button id="t${t}" onclick="go('${t}')"><svg class="i" viewBox="0 0 24 24"><path d="${IC[t]}"/></svg>${t}</button>`).join('');ind=n.querySelector('.ind');ind.style.transition='none'}
TABS.forEach(t=>$('#t'+t)?.classList.toggle('on',t==curTab));
const b=$('#t'+curTab);if(!b){ind.style.opacity=0;return}
ind.style.opacity=1;ind.style.width=b.offsetWidth+'px';ind.style.transform=`translateX(${b.offsetLeft}px)`;
if(fresh){void ind.offsetWidth;ind.style.transition=''}}
/* skins */
ITEMS.push(['Marble board',350,'board','#f2f2f2,#8a94a6'],['Sunset board',450,'board','#ffe1b8,#e0645c'],['Forest board',300,'board','#d8e6c4,#3f7d4e'],['Ice board',350,'board','#e8f6ff,#6fb2e6'],['Lava board',500,'board','#ffd9a8,#a63a1c'],['Galaxy board',700,'board','#9a8ce0,#1f1650'],['Holy gold board',900,'board','#fff6d6,#c8a23a'],
['Emerald pieces',450,'piece','#3dffa0'],['Amethyst pieces',450,'piece','#c58bff'],['Holy light pieces',800,'piece','#fffbe0'],['Cherry pieces',350,'piece','#ff8fb8'],
['Classic style',0,'pstyle',''],['Glow style',600,'pstyle','glow'],['Outline style',500,'pstyle','outline']);
const PS0=ITEMS.findIndex(x=>x[2]=='pstyle');
function skin(){const u=U()||{},b=document.body,set=(k,v)=>b.style.setProperty(k,v),[l,d]=ITEMS[u.board||0][3].split(',');set('--sl',l);set('--sd',d);set('--wp',ITEMS[u.piece||5][3]);b.classList.remove('ps-glow','ps-outline');const ps=ITEMS[u.pstyle||PS0][3];if(ps)b.classList.add('ps-'+ps)}
let FREE=!!load('rc_free',0),CODES=load('rc_codes',{});const saveC=()=>localStorage.rc_codes=JSON.stringify(CODES);
const SEC=[['board','Boards'],['piece','Piece colors'],['pstyle','Piece styles']];
const item=(u,x,i)=>`<div class="card item"><i class="pv" style="${x[2]=='board'?`background:linear-gradient(135deg,${x[3].split(',')[0]} 50%,${x[3].split(',')[1]} 50%)`:`--wp:${x[2]=='piece'?x[3]:'#fff'}`}">${x[2]=='board'?'':piece(x[2]=='piece'?'N':'Q')}</i><span>${x[0]}<br><small>${owns(u,i)?'Owned':x[1]+' RoCoins'}</small></span><button onclick="buy(${i})">${u[x[2]]==i||(!u[x[2]]&&i==(x[2]=='board'?0:x[2]=='piece'?5:PS0))?'In use':owns(u,i)?'Use':'Buy'}</button></div>`;
function shop(msg=''){const u=U();view(`<h2>Shop</h2><p><b>${u.c||0} RoCoins</b>${FREE?' · <b>Free shop on</b>':''}<br><small>Win 50, draw 25, loss 10 (10+ moves). New puzzle or lesson 20. Every 30 minutes of play 100. ${msg}</small></p><button class="go big" onclick="gift()">Daily gift: 50 RoCoins</button><div class="card"><b>Redeem code</b><input id="rcode" placeholder="Enter a code" autocapitalize="characters"><button class="go" onclick="redeem()">Redeem</button></div>`+SEC.map(([t,h])=>`<h3>${h}</h3>`+ITEMS.map((x,i)=>x[2]==t?item(u,x,i):'').join('')).join(''))}
function redeem(){const k=($('#rcode').value||'').trim().toUpperCase(),c=CODES[k],u=U();if(!k)return shop('Type a code first.');if(!c)return shop('That code is not valid.');if((u.used||[]).includes(k))return shop('You already used that code.');if(c.max&&(c.n||0)>=c.max)return shop('That code has run out.');
const g=[];if(c.c){u.c=(u.c||0)+c.c;g.push(c.c+' RoCoins')}if(c.e){u.elo=Math.max(0,u.elo+c.e);g.push(c.e+' Elo')}if('i' in c&&ITEMS[c.i]){u.own=[...new Set([...(u.own||[]),c.i])];g.push(ITEMS[c.i][0])}
c.n=(c.n||0)+1;u.used=[...(u.used||[]),k];saveC();save();party();sfx(880,.3);shop('Code redeemed: '+(g.join(', ')||'nothing')+'!')}
/* settings */
function settings(){const tg=(k,t,s)=>`<button class="row set" onclick="setS('${k}',${ST[k]?0:1})"><span>${t}<small>${s}</small></span><u class="tgl${ST[k]?' on':''}"></u></button>`;
view(`<h2>Settings</h2><h3>Game</h3>${tg('coord','Board coordinates','Show a to h and 1 to 8 on the board')}${tg('dots','Move hints','Dots and rings on legal moves')}${tg('drag','Drag to move','Hold a piece, drag it to a legal square and let go')}${tg('autoq','Auto-queen','Promote to a queen without asking')}${tg('confirm','Confirm resign','Tap Resign twice to resign')}
<h3>Sound and feel</h3>${tg('snd','Sound effects','Moves, checks and results')}<div class="card">Volume<input type="range" min="0" max="1" step=".1" value="${ST.vol}" onchange="setS('vol',+this.value);sfx(520,.1)"></div>${tg('vib','Vibration','A small buzz on moves')}${tg('anim','Animations','Turn off for a calmer, faster app')}
<h3>Accent color</h3><div class="card">${['#8be04e','#4fb3ff','#ff6fb5','#ffcc33','#b48cff'].map(c=>`<button class="dotc${c==ST.accent?' on':''}" style="background:${c}" onclick="setS('accent','${c}')"></button>`).join('')}</div>
<h3>Save and load</h3><div class="card"><small>Your save code holds your account. Copy a fresh one after you play.</small><textarea id="out" readonly></textarea><button onclick="backup()">Copy save code</button><textarea id="bk" placeholder="Paste a save code"></textarea><button onclick="restore()">Load save</button><p id="er"></p></div>
<h3>More</h3>${row("go('Guide')",ico(IC.Guide),'Guide','Rules and tips')}${isAdmin()?row("go('Admin')",ico(IC.Ranks),'Admin panel','Jerron Tho only'):''}<button class="big" onclick="me=null;G=null;save();auth()">Log out</button><p style="text-align:center"><small>RoChess 4.0 · Holy platform</small></p>${warn}`)}
/* end of game animations */
const FXI={resign:`<svg viewBox="0 0 80 80" class="fi"><path d="M16 70V10" stroke="#e8e4ff" stroke-width="5" stroke-linecap="round"/><path class="wv" d="M18 12q14-8 28 0t28 0v26q-14 8-28 0t-28 0z" fill="#fff"/></svg>`,
draw:`<svg viewBox="0 0 80 80" class="fi"><path d="M40 14v52M26 66h28" stroke="#e8e4ff" stroke-width="5" stroke-linecap="round"/><g class="beam"><path d="M12 24h56" stroke="#ffd54a" stroke-width="5" stroke-linecap="round"/><path d="M12 24l-8 20h16zM68 24l-8 20h16z" fill="none" stroke="#e8e4ff" stroke-width="3" stroke-linejoin="round"/></g></svg>`,
time:`<svg viewBox="0 0 80 80" class="fi"><circle cx="40" cy="42" r="28" fill="#1d1a3a" stroke="#ff6b6b" stroke-width="5"/><path d="M34 8h12" stroke="#ff6b6b" stroke-width="5" stroke-linecap="round"/><path class="hand" d="M40 42V24" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="42" r="3" fill="#fff"/></svg>`};
const closeFx=()=>$('#efx')?.remove();
function rematch(){const g=G;closeFx();newGame(g.mode,g.lvl,g.color,g.mode=='clash'?g.opp:undefined)}
function end(res,why){const g=G;if(!g||g.over)return;end0(res,why);if(g.mode=='clash'&&res==g.color){U().c=(U().c||0)+40;save()}const k=why=='Checkmate'?'mate':why=='Resignation'?'resign':why=='Stalemate'?'stale':why=='Time out'?'time':res=='d'?'draw':'mate';setTimeout(()=>{if(G==g)endFx(g,res,why,k)},k=='mate'?700:350)}
function endFx(g,res,why,k){const W=c=>c=='w'?'White':'Black',opp=g.opp.name||'Opponent',local=g.mode=='local',win=res!='d'&&!local&&res==g.color,lose=res!='d'&&!local&&res!=g.color;
const who=local?W(res)+' wins':win?'You win!':opp+' wins';
const title={mate:why=='Checkmate'?'Checkmate!':why+'!',resign:'Resignation',stale:'Stalemate',draw:'Draw',time:'Time out'}[k];
const sub=k=='mate'?who:k=='resign'?(local?W(other(res))+' resigned. '+W(res)+' wins.':win?opp+' resigned. You win!':'You resigned. '+opp+' wins.'):k=='time'?(res=='d'?'Out of time, but not enough material to win.':who+' on time.'):k=='stale'?'No legal moves and no check. The game is drawn.':why=='Draw agreed'?'Both players agreed to a draw.':'The game ends in a draw.';
const loser=other(res),ico=k=='mate'?`<div class="kg">${piece(loser=='w'?'K':'k')}</div>`:k=='stale'?`<div class="kg2">${piece('K')}${piece('k')}</div>`:FXI[k]||FXI.draw;
const elo=(g.over.split('. ')[1]||'');
$('#efx')?.remove();document.body.insertAdjacentHTML('beforeend',`<div id="efx" class="efx ${win||local&&res!='d'?'win':lose?'lose':'even'}"><div class="ec"><div class="ico ${k}">${ico}</div><h2>${esc(title)}</h2><p>${esc(sub)}</p><small>${esc(elo)}</small><div class="eb">${(g.mode=='bot'||g.mode=='clash'||local)&&!g.tour?'<button class="go" onclick="rematch()">Rematch</button>':''}<button onclick="closeFx()">View board</button><button onclick="closeFx();G=null;go(\'Play\')">Leave</button></div></div></div>`);if(win)party()}
/* admin (Jerron Tho only; local accounts are not secure identity) */
const isAdmin=()=>U()&&String(U().user).toLowerCase()=='jerron tho';
let ARM=-1,AT=null;
const mkc=(t,o)=>{t=t.trim().toUpperCase();if(!t)return'Type a code name in the Text box.';CODES[t]=Object.assign(CODES[t]||{n:0},o);saveC();return'Code '+t+' saved.'};
const ALL=f=>Object.values(DB).forEach(f),ix=v=>ITEMS[+v]?+v:-1,inG=()=>G&&!G.over&&G.mode!='puzzle';
const eq=(u,v,t)=>{const i=ix(v);if(i<0||ITEMS[i][2]!=t)return'That item is not a '+t+'. Use List items.';u.own=[...new Set([...(u.own||[]),i])];u[t]=i;return'Equipped '+ITEMS[i][0]};
const A=(c,l,h,f,d)=>({c,l,h,f,d});
const ADM=[
A('Codes','Coin code','Text: code, Value: coins',(u,v,t)=>mkc(t,{c:+v||0})),
A('Codes','Elo code','Text: code, Value: Elo',(u,v,t)=>mkc(t,{e:+v||0})),
A('Codes','Item code','Text: code, Value: item #',(u,v,t)=>ix(v)<0?'No such item.':mkc(t,{i:+v})),
A('Codes','Set max uses','Text: code, Value: uses',(u,v,t)=>CODES[t.trim().toUpperCase()]?mkc(t,{max:+v||0}):'No such code.'),
A('Codes','Delete code','Text: code',(u,v,t)=>{delete CODES[t.trim().toUpperCase()];saveC();return'Deleted.'}),
A('Codes','Delete all codes','',()=>{CODES={};saveC();return'All codes deleted.'},1),
A('Codes','List codes','',()=>Object.entries(CODES).map(([k,c])=>`${k}: ${c.c?c.c+' coins ':''}${c.e?c.e+' Elo ':''}${'i' in c?'item '+c.i+' ':''}(used ${c.n||0}${c.max?'/'+c.max:''})`).join('\n')||'No codes yet.'),
A('Economy','Give coins','Value: coins',(u,v)=>{u.c=(u.c||0)+(+v||0);return'Coins: '+u.c}),
A('Economy','Take coins','Value: coins',(u,v)=>{u.c=Math.max(0,(u.c||0)-(+v||0));return'Coins: '+u.c}),
A('Economy','Set coins','Value: coins',(u,v)=>{u.c=Math.max(0,+v||0);return'Coins: '+u.c}),
A('Economy','Give everyone coins','Value: coins',(u,v)=>{ALL(x=>x.c=(x.c||0)+(+v||0));return'Done.'}),
A('Economy','Economy reset','Everyone: 0 coins, no items',()=>{ALL(x=>{x.c=0;x.own=[];delete x.board;delete x.piece;delete x.pstyle});return'Economy reset.'},1),
A('Economy','Double all coins','',()=>{ALL(x=>x.c=(x.c||0)*2);return'Doubled.'}),
A('Economy','Reset daily gift','Target',u=>{delete u.gift;return'Gift ready.'}),
A('Economy','Reset gift for all','',()=>{ALL(x=>delete x.gift);return'Done.'}),
A('Economy','Toggle free shop','Everything costs 0',()=>{FREE=!FREE;localStorage.rc_free=JSON.stringify(+FREE);return'Free shop '+(FREE?'on':'off')}),
A('Economy','Play reward now','+100 coins',u=>{u.c=(u.c||0)+100;return'+100 coins'}),
A('Stats','Set Elo','Value',(u,v)=>{u.elo=Math.max(0,+v||0);return'Elo '+u.elo}),
A('Stats','Add Elo','Value, can be negative',(u,v)=>{u.elo=Math.max(0,u.elo+(+v||0));return'Elo '+u.elo}),
A('Stats','Set wins','Value',(u,v)=>{u.w=+v||0;return'Wins '+u.w}),
A('Stats','Set losses','Value',(u,v)=>{u.l=+v||0;return'Losses '+u.l}),
A('Stats','Set draws','Value',(u,v)=>{u.d=+v||0;return'Draws '+u.d}),
A('Stats','Reset stats','Target',u=>{u.elo=800;u.w=u.l=u.d=0;return'Reset.'}),
A('Stats','Reset all stats','Everyone',()=>{ALL(u=>{u.elo=800;u.w=u.l=u.d=0});return'Done.'},1),
A('Stats','Clear history','Target',u=>{u.hist=[];return'Cleared.'}),
A('Stats','Max out','Elo 3000, 99999 coins',u=>{u.elo=3000;u.c=99999;return'Maxed.'}),
A('Items','Unlock item','Value: item #',(u,v)=>{const i=ix(v);if(i<0)return'No such item. Use List items.';u.own=[...new Set([...(u.own||[]),i])];return'Unlocked '+ITEMS[i][0]}),
A('Items','Lock item','Value: item #',(u,v)=>{const i=ix(v);if(i<0)return'No such item.';u.own=(u.own||[]).filter(x=>x!=i);return'Locked '+ITEMS[i][0]}),
A('Items','Unlock all','Target',u=>{u.own=ITEMS.map((x,i)=>i);return'All unlocked.'}),
A('Items','Lock all','Target',u=>{u.own=[];delete u.board;delete u.piece;delete u.pstyle;return'All locked.'}),
A('Items','Equip board','Value: item #',(u,v)=>eq(u,v,'board')),
A('Items','Equip piece color','Value: item #',(u,v)=>eq(u,v,'piece')),
A('Items','Equip piece style','Value: item #',(u,v)=>eq(u,v,'pstyle')),
A('Items','Reset cosmetics','Target',u=>{delete u.board;delete u.piece;delete u.pstyle;return'Reset.'}),
A('Items','Gift item to all','Value: item #',(u,v)=>{const i=ix(v);if(i<0)return'No such item.';ALL(x=>x.own=[...new Set([...(x.own||[]),i])]);return'Gifted '+ITEMS[i][0]}),
A('Items','List items','',()=>ITEMS.map((x,i)=>i+': '+x[0]+' ('+x[2]+', '+x[1]+')').join('\n')),
A('Learning','Solve all puzzles','Target',u=>{u.p=PUZ.map((x,i)=>i);return'Done.'}),
A('Learning','Reset puzzles','Target',u=>{u.p=[];return'Done.'}),
A('Learning','Solve all lessons','Target',u=>{u.ls=LES.map((x,i)=>i);return'Done.'}),
A('Learning','Reset lessons','Target',u=>{u.ls=[];return'Done.'}),
A('Learning','Reset tournament','Target',u=>{delete u.tour;return'Done.'}),
A('Accounts','Rename','Text: name',(u,v,t)=>{if(!t.trim())return'Type a name.';u.name=t.trim().slice(0,24);return'Renamed.'}),
A('Accounts','Set bio','Text',(u,v,t)=>{u.bio=t.slice(0,160);return'Done.'}),
A('Accounts','Set country','Text',(u,v,t)=>{u.country=t.slice(0,30);return'Done.'}),
A('Accounts','Reset password','Text: new password',async(u,v,t,k)=>{if(t.length<4)return'Use 4+ characters.';u.pw=await hash(k+t);return'Password changed.'}),
A('Accounts','Delete account','Target',(u,v,t,k)=>{if(k==me)return'You cannot delete the account you are using.';delete DB[k];AT=me;return'Deleted.'},1),
A('Accounts','Create test account','Text: name (password: test)',async(u,v,t)=>{t=t.trim();const k='@'+t.toLowerCase();if(!t)return'Type a name.';if(DB[k])return'That name is taken.';DB[k]={user:t,name:t,bio:'',pw:await hash(k+'test'),elo:800,w:0,l:0,d:0,hist:[]};return'Created. Password: test'}),
A('Accounts','List accounts','',()=>Object.values(DB).map(x=>x.user+' · '+x.elo+' Elo · '+(x.c||0)+' coins').join('\n')),
A('Accounts','Log in as target','Target',(u,v,t,k)=>{me=k;setTimeout(()=>go('Home'),400);return'Switching…'}),
A('Game','Toggle assist','Current game',()=>{if(!G||G.mode=='puzzle')return'No game running.';cheat();return'Assist '+(G.cheat?'on':'off')}),
A('Game','Force win','Current game',()=>inG()?(end(G.color,'Admin decision'),'You win.'):'No live game.'),
A('Game','Force draw','Current game',()=>inG()?(end('d','Admin decision'),'Drawn.'):'No live game.'),
A('Game','Force loss','Current game',()=>inG()?(end(other(G.color),'Admin decision'),'Lost.'):'No live game.'),
A('Game','Set my clock','Value: minutes',(u,v)=>inG()&&G.tc?.[0]?(G.clk[G.color]=(+v||1)*6e4,'Clock set.'):'Needs a timed game.'),
A('Game','Add 60 seconds','My clock',()=>inG()&&G.tc?.[0]?(G.clk[G.color]+=6e4,'+60s'):'Needs a timed game.'),
A('Game','Show best move','Current game',()=>{if(!inG())return'No live game.';const m=rank(G.s,3)[0][0];G.arrows=[[m[0],m[1],color(G.s,m)]];return'Arrow set. Open Play to see it.'}),
A('System','Export everything','All accounts and codes',()=>{$('#aout').value='RCALL:'+btoa(unescape(encodeURIComponent(JSON.stringify({DB,CODES}))));return'Export is in the box. Copy it.'}),
A('System','Import everything','Text: export code',(u,v,t)=>{try{t=t.trim();if(!t.startsWith('RCALL:'))throw 0;const o=JSON.parse(decodeURIComponent(escape(atob(t.slice(6)))));DB=o.DB||{};CODES=o.CODES||{};if(!DB[me])me=Object.keys(DB)[0]||null;saveC();return'Imported.'}catch(e){return'That export code is not valid.'}},1),
A('System','Announcement','Text: message',(u,v,t)=>{banner('<small>Announcement</small><br>'+esc(t||'Hello!')+'<br><small>Tap to close</small>');return'Shown on this device.'}),
A('System','Storage size','',()=>Math.round(JSON.stringify(DB).length/102.4)/10+' KB of account data'),
A('System','Reload app','',()=>{setTimeout(()=>location.reload(),200);return'Reloading…'}),
A('System','Factory reset','Wipes ALL data on this device',()=>{localStorage.clear();DB={};CODES={};me=null;G=null;setTimeout(()=>location.reload(),400);return'Wiping…'},1)];
let alog=m=>{const e=$('#alog');e.textContent=m};
async function adm(i){if(!isAdmin())return;const a=ADM[i],k=$('#atg').value,u=DB[k],v=$('#av').value,t=$('#at').value;AT=k;
if(a.d&&ARM!=i){ARM=i;setTimeout(()=>{if(ARM==i)ARM=-1},4000);return alog('Tap '+a.l+' again within 4 seconds to confirm.')}ARM=-1;
try{const r=await a.f(u,v,t,k);if(me)save();alog(a.l+': '+(r??'Done.'))}catch(e){alog(a.l+' failed: '+e.message)}}
function admin(){if(!isAdmin())return go('Home');AT=DB[AT]?AT:me;const cats=[...new Set(ADM.map(a=>a.c))];
view(`<h2>Admin panel</h2><div class="card" id="alog" style="white-space:pre-wrap;position:sticky;top:6px;z-index:3;background:#231f45">Ready. ${ADM.length} tools. Red tools need a second tap.</div><div class="card"><small>Target account</small><select id="atg">${Object.entries(DB).map(([k,x])=>`<option value="${esc(k)}"${k==AT?' selected':''}>${esc(x.name)} (${esc(x.user)})</option>`).join('')}</select><small>Value (numbers)</small><input id="av" inputmode="decimal"><small>Text (names, codes, passwords)</small><input id="at"><textarea id="aout" readonly placeholder="Exports appear here"></textarea></div>`+cats.map(c=>`<h3>${c}</h3><div class="agrid">${ADM.map((a,i)=>a.c==c?`<button class="adm${a.d?' dng':''}" onclick="adm(${i})">${esc(a.l)}<small>${esc(a.h||'')}</small></button>`:'').join('')}</div>`).join(''))}

/* ===== drag to place + Legend Clash 2v2 ===== */
let NOCLICK=0,DRAGGED=false,DR=null,CL=null;
const mine=()=>G.mode=='local'||(G.mode=='clash'?who(G,G.s.t)==G.hum:G.s.t==G.color);
const who=(g,c)=>g.team[c][g.cnt[c]%2];
function sqAt(e){const r=$('#board').getBoundingClientRect(),c=Math.floor((e.clientX-r.left)/r.width*8),w=Math.floor((e.clientY-r.top)/r.height*8);return c<0||c>7||w<0||w>7?-1:w*8+c}
function dragDown(e){if(!ST.drag||!G||e.button>0||!myTurn())return;const v=sqAt(e);if(v<0)return;const i=flip(v);if(side(G.s.b[i])!=G.s.t)return;
const B=e.currentTarget;B.setPointerCapture(e.pointerId);G.sel=i;draw();DR={i,x:e.clientX,y:e.clientY,on:0,el:B.children[v].firstChild,id:e.pointerId};B.onpointermove=dragMove;B.onpointerup=B.onpointercancel=dragUp}
function dragMove(e){if(!DR||e.pointerId!=DR.id)return;if(!DR.on){if(Math.hypot(e.clientX-DR.x,e.clientY-DR.y)<8)return;DR.on=1;const sz=$('#board').getBoundingClientRect().width/8,f=DR.el.cloneNode(true);f.classList.add('drag');f.style.cssText=`position:fixed;z-index:30;pointer-events:none;width:${sz*1.45}px;height:${sz*1.45}px`;document.body.append(f);DR.f=f;DR.sz=sz;DR.el.style.opacity=.25}
DR.f.style.left=e.clientX-DR.sz*.72+'px';DR.f.style.top=e.clientY-DR.sz*1.15+'px';const B=$('#board'),v=sqAt(e);B.querySelectorAll('.hov').forEach(x=>x.classList.remove('hov'));if(v>=0&&legal(G.s).some(m=>m[0]==DR.i&&m[1]==flip(v)))B.children[v].classList.add('hov')}
function dragUp(e){const d=DR;if(!d)return;DR=null;const B=$('#board');B.onpointermove=B.onpointerup=B.onpointercancel=null;d.f?.remove();if(!d.on)return;
const v=e.type=='pointerup'?sqAt(e):-1,i=v<0?-1:flip(v);if(i>=0&&G.sel==d.i&&legal(G.s).some(m=>m[0]==d.i&&m[1]==i)){DRAGGED=true;try{tap(i)}finally{DRAGGED=false}}else draw();NOCLICK=Date.now()+300}
const LEG={'Magnus Carlsen':{lvl:3,s:'Calm and precise'},'Witty Alien':{lvl:2,s:'Sneaky tactics'},'Bobby Fischer':{lvl:3,s:'Sharp and fearless'},'Levy':{lvl:2,s:'Loves a good trap'}};
const TEAMS=[['Magnus Carlsen','Witty Alien'],['Bobby Fischer','Levy']];
function clash(){view(`<h2>Legend Clash 2v2</h2><div class="card"><b>${TEAMS[0].join(' + ')}</b><br>vs<br><b>${TEAMS[1].join(' + ')}</b><small>One board per team. The two legends on a side take turns moving. Pick who you play as; your partner and the other team are bots. Unrated, win 40 RoCoins. Fan-made bot personas, not the real players.</small></div>${tcPick()}<h3>Play as</h3>`+Object.entries(LEG).map(([n,l])=>row(`startClash('${n}')`,n[0],n,l.s+' · '+['Beginner','Casual','Strong','Master'][l.lvl])).join(''))}
function startClash(h){const t=TEAMS[0].includes(h)?0:1;CL={t:TEAMS,hum:h};newGame('clash',0,t?'b':'w',{name:TEAMS[1-t].join(' + '),elo:''})}

/* ===== v4.0 ===== */
TABS.splice(5,0,'Updates');IC.Updates='M6 3h12v18H6zM9 8h6M9 12h6M9 16h4';
const LOG=[['4.0',['New modern UI, animations and transitions','New 3D-shaded chess pieces','New game modes: Shuffle Chess, Pawn Battle, Knight Riot, Race to Queen, Queen Odds','Evaluation bar during offline games','Cheat menu: Auto Play, Instant Checkmate, 7 auto-played gambits','New admin panel with a code creator: reward, uses, expiry','Fixed: admin panel could not be opened during a bot game','Shop categories and 12 new items','This Change Log tab']],['3.0',['Holy UI, loading screen, end-of-game animations','Settings, admin panel, redeem codes, 14 shop items','Drag to move, Legend Clash 2v2']]];
function updates(){view(`<h2>Change log</h2>`+LOG.map(([v,l],i)=>`<div class="card log"><h3>Version ${v}${i?'':'<span class="tag">NEW</span>'}</h3><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join(''))}
/* admin stays reachable during a game */
const go3=go;go=function(n){if(n=='Updates'){curTab=n;if(!U())return auth();if(G&&!G.over&&G.mode!='local'&&G.mode!='puzzle')return show();return updates()}
if(n=='Admin'&&isAdmin()){curTab=n;return admin()}go3(n);if(n=='Play'){if(G&&!G.over&&G.mode!='puzzle')bot();else{const s=$('#m select[onchange^="VAR"]');s?.insertAdjacentHTML('beforeend',MODES.map(([v,t])=>`<option value="${v}"${v==VAR?' selected':''}>${t}</option>`).join(''))}}};
const bot3=bot;bot=function(){if(!$('#board'))return;bot3()};
/* game modes */
const MODES=[['960','Shuffle Chess: random back rank, no castling'],['pawns','Pawn Battle: kings and pawns only'],['knights','Knight Riot: every piece is a knight'],['race','Race to Queen: first to promote wins'],['odds','Queen Odds: the opponent has no queen']];
function setup(v){const s=start(),mk=r=>{s.b=[...r+'pppppppp'+'.'.repeat(32)+'PPPPPPPP'+r.toUpperCase()];s.c=''};
if(v=='960'){let a;do{a=[...'rnbqkbnr'].sort(()=>Math.random()-.5);var k=a.indexOf('k'),b=a.join('')}while(b.indexOf('b')%2==b.lastIndexOf('b')%2||k<b.indexOf('r')||k>b.lastIndexOf('r'));mk(b)}
if(v=='pawns'||v=='race')mk('....k...');if(v=='knights')mk('nnnnknnn');
if(v=='odds'){s.b[3]='.';s.c='KQkq'}return s}
const newGame3=newGame;newGame=function(mode,...a){newGame3(mode,...a);G.uci=[];if(MODES.some(m=>m[0]==G.variant)){G.s=setup(G.variant);draw()}};
const play3=play;play=function(m,remote){const g=G,s=g.s;if(g.mode!='puzzle')(g.uci=g.uci||[]).push(uci(m));play3(m,remote);
if(g.variant=='race'&&!g.over&&g.s!=s&&m[2])end(s.t,'Promotion race')};
const uci=m=>[m[0],m[1]].map(i=>'abcdefgh'[i%8]+(8-(i>>3))).join('');
/* eval bar */
ST.evalbar??=1;
const draw3=draw;draw=function(){draw3();const w=$('#wrap');if(!w||!G)return;if(MODES.some(m=>m[0]==G.variant))for(const c of'wb'){const e=$('#x'+c);if(e)e.textContent=''}
let e=$('#ebar');if(!ST.evalbar||G.mode=='online'||G.mode=='puzzle'){e?.remove();return}
if(!e){w.insertAdjacentHTML('beforebegin','<div id="ebar"><i></i></div>');e=$('#ebar')}
const v=evl(G.s)*(G.s.t=='w'?1:-1);e.firstChild.style.width=100/(1+Math.exp(-v/350))+'%'};
const settings3=settings;settings=function(){settings3();$('#m h3').insertAdjacentHTML('afterend',`<button class="row set" onclick="setS('evalbar',${ST.evalbar?0:1})"><span>Evaluation bar<small>Who is ahead, in offline games</small></span><u class="tgl${ST.evalbar?' on':''}"></u></button>`)};
/* cheat menu: offline auto play */
const GAM={"Alien Gambit":'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 g8f6 e4g5 h7h6 g5f7',"King's Gambit":'e2e4 e7e5 f2f4 e5f4 g1f3 g7g5 f1c4',"Queen's Gambit":'d2d4 d7d5 c2c4 d5c4 e2e3',"Evans Gambit":'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 b2b4 c5b4 c2c3',"Danish Gambit":'e2e4 e7e5 d2d4 e5d4 c2c3 d4c3 f1c4 c3b2 c1b2',"Smith-Morra Gambit":'e2e4 c7c5 d2d4 c5d4 c2c3 d4c3 b1c3',"Scotch Gambit":'e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f1c4'};
let CH={auto:false,mate:false,gam:''},chT=0;
const book=g=>{if(!CH.gam||g.variant||!g.uci)return;const L=GAM[CH.gam].split(' ');if(g.uci.length>=L.length||!g.uci.every((x,i)=>x==L[i]))return;return legal(g.s).find(m=>uci(m)==L[g.uci.length]&&(!m[2]||m[2]=='q'))};
const bot4=bot;bot=function(){const g=G;if(g&&!g.over&&g.mode=='bot'&&g.s.t!=g.color&&isAdmin()&&CH.gam){const s=g.s,m=book(g);if(m)return void setTimeout(()=>{if(G==g&&g.s==s&&!g.over&&$('#board'))play(m)},600)}bot4()};
setInterval(()=>{const g=G;if(!isAdmin()||!g||g.over||g.mode=='online'||g.mode=='puzzle'||!$('#board')||$('#sheet')||DR||Date.now()<chT||!myTurn())return;
if(CH.mate)return end(g.mode=='local'?g.s.t:g.color,'Checkmate');
if(!CH.auto&&!CH.gam)return;chT=Date.now()+900;const m=book(g)||rank(g.s,3)[0]?.[0];if(m)play(m)},300);
cheat=function(){closeSheet();const on=G.mode=='online',tg=(k,t,s,v)=>`<button class="row set" onclick="chSet('${k}')"><span>${t}<small>${s}</small></span><u class="tgl${v?' on':''}"></u></button>`;
document.body.insertAdjacentHTML('beforeend',`<div id="sheet" onclick="if(event.target==this)closeSheet()"><div class="sh"><h2>Cheat menu</h2>${tg('hint','Best move arrow','Shows the strongest move',G.cheat)}${on?'<p><small>Auto play, Instant Checkmate and gambits are for offline games only.</small></p>':tg('auto','Auto Play','The smart bot plays your moves',CH.auto)+tg('mate','Instant Checkmate','Win by checkmate on your turn',CH.mate)+'<h3>Gambits (auto played)</h3><small>Starts a new bot game. Both sides follow the opening, then the smart bot plays on for you.</small>'+Object.keys(GAM).map((n,i)=>tg(i,n,'',CH.gam==n)).join('')}<button class="big" onclick="closeSheet()">Done</button></div></div>`)};
const closeSheet=()=>$('#sheet')?.remove();
function chSet(k){if(!isAdmin())return;if(k=='hint'){G.cheat=!G.cheat;if(G.mode=='online')send({t:'assist',on:G.cheat});G.arrows=[];draw();hint()}
else if(G.mode=='online')return;else if(k=='auto'||k=='mate')CH[k]=!CH[k];
else{const n=Object.keys(GAM)[k];CH.gam=CH.gam==n?'':n;if(CH.gam){closeSheet();closeFx();VAR='';CH.mate=false;newGame('bot',1);chT=Date.now()+900;return}}
cheat()}
/* codes with expiry */
const redeem3=redeem;redeem=function(){const c=CODES[($('#rcode').value||'').trim().toUpperCase()];if(c&&c.x&&Date.now()>c.x)return shop('That code has expired.');redeem3()};
/* admin panel */
let AC='Create code',AV='',AX='',AMSG='';
alog=function(m){AMSG=m;const e=$('#alog');if(e){e.textContent=m;e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash')}};
function mkCode(){if(!isAdmin())return;const t=$('#cn').value.trim().toUpperCase(),k=$('#ck').value,v=+$('#cv').value,n=Math.floor(+$('#cu').value||0),d=+$('#ce').value||0;
if(!t)return alog('Type a code first.');if(CODES[t])return alog(t+' already exists. Delete it first or pick another name.');
if(k=='i'?!ITEMS[$('#ci').value]:!v)return alog('Enter how much the code gives.');if(n<0||d<0)return alog('Uses and expiry cannot be negative.');
CODES[t]={n:0,max:n,x:d?Date.now()+d*864e5:0,[k]:k=='i'?+$('#ci').value:v};saveC();admin();alog('Code '+t+' created.')}
function delCode(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Sure?';return}delete CODES[b.dataset.k];saveC();admin();alog('Code deleted.')}
function rnd(){$('#cn').value='RO-'+Math.random().toString(36).slice(2,8).toUpperCase()}
admin=function(){if(!isAdmin())return go3('Home');AT=DB[AT]?AT:me;const cats=['Create code',...new Set(ADM.map(a=>a.c).filter(c=>c!='Codes'))];
const gives=c=>c.c?c.c+' RoCoins':c.e?c.e+' Elo':'i' in c&&ITEMS[c.i]?ITEMS[c.i][0]:'nothing',exp=c=>!c.x?'never expires':Date.now()>c.x?'expired':'expires '+new Date(c.x).toLocaleString();
const body=AC=='Create code'?`<div class="card form"><label>Code<div class="inl"><input id="cn" placeholder="HOLY2026" autocapitalize="characters"><button onclick="rnd()">Random</button></div></label>
<label>Code gives<select id="ck" onchange="$('#cvl').hidden=this.value=='i';$('#cil').hidden=this.value!='i'"><option value="c">RoCoins</option><option value="e">Elo</option><option value="i">Shop item</option></select></label>
<label id="cvl">Amount<input id="cv" type="number" value="500"></label><label id="cil" hidden>Item<select id="ci">${ITEMS.map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('')}</select></label>
<label>Code uses (0 = unlimited)<input id="cu" type="number" min="0" value="0"></label><label>Code expire in days (0 = never)<input id="ce" type="number" min="0" value="0"></label>
<button class="go big" onclick="mkCode()">Create code</button><small>Codes are saved on this device and work for accounts on this device.</small></div><h3>Your codes (${Object.keys(CODES).length})</h3>${Object.entries(CODES).map(([k,c])=>`<div class="card code"><span><b>${esc(k)}</b><small>${esc(gives(c))} · used ${c.n||0}${c.max?'/'+c.max:''} · ${exp(c)}</small></span><button data-k="${esc(k)}" onclick="delCode(this)">Delete</button></div>`).join('')||'<small>No codes yet.</small>'}`
:`<div class="card form"><label>Target account<select id="atg" onchange="AT=this.value">${Object.entries(DB).map(([k,x])=>`<option value="${esc(k)}"${k==AT?' selected':''}>${esc(x.name)} (${esc(x.user)}) · ${x.elo}</option>`).join('')}</select></label><label>Value (numbers)<input id="av" inputmode="decimal" value="${esc(AV)}" oninput="AV=this.value"></label><label>Text (names, passwords)<input id="at" value="${esc(AX)}" oninput="AX=this.value"></label>${AC=='System'?'<textarea id="aout" readonly placeholder="Exports appear here"></textarea>':''}</div><div class="agrid">${ADM.map((a,i)=>a.c==AC?`<button class="adm${a.d?' dng':''}" onclick="adm(${i})">${esc(a.l)}<small>${esc(a.h||'')}</small></button>`:'').join('')}</div>${AC=='Game'&&G&&!G.over?'<button class="go big" onclick="curTab=\'Play\';show();bot()">Back to game</button>':''}`;
view(`<div class="ahead"><h2>Admin panel</h2><small>${Object.keys(DB).length} accounts · ${Object.keys(CODES).length} codes</small></div><div class="atabs">${cats.map(c=>`<button class="${c==AC?'on':''}" onclick="AC='${c}';admin()">${c}</button>`).join('')}</div><div id="alog">${esc(AMSG||'Ready. Red tools need a second tap.')}</div>${body}`)};
/* shop */
ITEMS.push(['Walnut board',400,'board','#e9cfa3,#7b4f2c'],['Slate board',350,'board','#cfd8dc,#546e7a'],['Sakura board',500,'board','#fff0f4,#d9889f'],['Midnight board',650,'board','#8ca2c0,#26364f'],['Emerald city board',800,'board','#e0f5e9,#1f8a5f'],
['Bronze pieces',300,'piece','#e0a070'],['Silver pieces',500,'piece','#d5deea'],['Lime pieces',350,'piece','#c8f560'],['Coral pieces',450,'piece','#ff9e7a'],
['Flat style',300,'pstyle','flat'],['Neon style',900,'pstyle','neon'],['Shadow style',700,'pstyle','shadow']);
const skin3=skin;skin=function(){document.body.classList.remove('ps-flat','ps-neon','ps-shadow');skin3()};
let SC='board';
shop=function(msg=''){const u=U();view(`<h2>Shop</h2><div class="wallet"><div><small>Balance</small><b>${u.c||0} RoCoins</b>${FREE?'<small>Free shop on</small>':''}</div><button class="go" onclick="gift()">Daily gift +50</button></div>${msg?`<div class="card msg">${esc(msg)}</div>`:''}<div class="atabs">${SEC.map(([t,h])=>`<button class="${t==SC?'on':''}" onclick="SC='${t}';shop()">${h}</button>`).join('')}</div><div class="sgrid">${ITEMS.map((x,i)=>x[2]==SC?item(u,x,i):'').join('')}</div><div class="card"><b>Redeem code</b><input id="rcode" placeholder="Enter a code" autocapitalize="characters"><button class="go" onclick="redeem()">Redeem</button></div><p><small>Win 50, draw 25, loss 10 (10+ moves). New puzzle or lesson 20. Every 30 minutes of play 100.</small></p>`)};

applyS();migrate();U()?go('Home'):auth();
hideLoad();
