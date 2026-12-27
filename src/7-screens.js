/* ---------- numbers on screen ---------- */
let sayT=0;
function say(a,b='',t=2.4,top=40){const e=$('#say');e.style.top=top+'%';e.children[0].textContent=a;e.children[1].textContent=b;e.classList.add('on');sayT=t}
const hush=()=>{$('#say').classList.remove('on');sayT=0};
const seen={};const put=(id,v)=>{if(seen[id]!==v){seen[id]=v;$(id).textContent=v}};
let harWas=1;
function hud(){
  put('#lightN',fmt(G.light));put('#sub',G.lesson?'First night':`Night ${G.night}`+(G.winter>1?`, winter ${G.winter}`:''));put('#harN','×'+G.harmony.toFixed(1));
  if(G.harmony>harWas+.09){const h=$('#har');h.classList.remove('up');void h.offsetWidth;h.classList.add('up');harWas=G.harmony}if(G.harmony<harWas)harWas=G.harmony;
  const u=G.flame/G.max,b=$('#flame i');b.style.transform=`scaleX(${u})`;b.style.background=u<.3?'#ff8a62':'#ffc98a';$('#flame').setAttribute('aria-label',`Flame ${Math.ceil(G.flame)} of ${G.max}`);
}

/* ---------- small pictures for the sheets, drawn by the same code as the game ---------- */
const pics={};
function picture(key,w,h,fn){if(pics[key])return pics[key];const q=document.createElement('canvas');q.width=w*2;q.height=h*2;const was=c;c=q.getContext('2d');c.scale(2,2);try{fn()}finally{c=was}return pics[key]=q.toDataURL()}
const keeperPic=id=>picture('k'+id,64,76,()=>keeperDraw(30,62,.86,id,.6,0,0));
const foePic=t=>picture('f'+t,64,64,()=>{c.translate(32,t==='elder'||t==='stag'?44:35);const s=t==='elder'?15:t==='stag'?14:t==='wyrm'?13:t==='hexer'?16:t==='mask'?17:t==='owl'||t==='garg'?14:t==='moonless'?20:t==='root'?19:19;c.scale(s,s);if(t==='mote'){c.fillStyle='#ff7d6b';c.beginPath();c.moveTo(0,-1);c.lineTo(.8,0);c.lineTo(0,1);c.lineTo(-.8,0);c.fill()}else foeArt(t,null,PAL[0],1)});
const icon=d=>`<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${d}"/></svg>`;
const runesRow=k=>`<div class="gl">${[...k].map(x=>`<i>${x==='?'?'?':glyphSvg(x)}</i>`).join('')}</div>`;

/* ---------- moving between screens ---------- */
const SHEETS=['hearth','pause','over','runs','keepers','book','how','opts','tree'];let stackS=[];
function show(id,back){
  if(back&&stackS[stackS.length-1]!==back)stackS.push(back);if(!back)stackS=[];
  for(const s of SHEETS)$('#'+s).hidden=s!==id;
  if(id){const e=$('#'+id+' .sheet');e.scrollTop=0;e.focus({preventScroll:true})}
}
const open=()=>SHEETS.find(s=>!$('#'+s).hidden)||null;
function shut(){const b=stackS.pop();for(const s of SHEETS)$('#'+s).hidden=s!==b;if(!b&&phase==='title')showTitle()}
function showTitle(){
  const k=KEEPERS[save.keeper],b=save.runs[0];$('#bKeep').innerHTML=`<img src="${keeperPic(save.keeper)}" alt=""><b style="font:600 23px/1 var(--head)">${k.name}</b><span>Winter ${save.winter}</span>`;
  $('#best').textContent=b?`Best ${fmt(b.d)} light, ${b.n} ${b.n===1?'night':'nights'}`:'Draw runes. Keep the flame.';$('#bResume').hidden=!save.cp;$('#bPlay').textContent=save.cp?'Begin anew':'Begin the vigil';
  const n=purse();$('#bTree').textContent=n>0?`Town (${n})`:'Town';if(phase==='title'){land.now=null;land.was=null}$('#bTree').classList.toggle('due',n>0);
}
function home(){phase='title';show(null);hush();$('#title').hidden=false;$('#hud').hidden=true;land.now=null;setLand(true);land.f=1;showTitle()}
function begin(cp){
  wake();show(null);pen=null;scratch(false);$('#title').hidden=true;$('#hud').hidden=false;harWas=1;fresh(cp);G.opened=0;
  if(cp?.at==='hearth'){setLand();phase='hearth';openHearth(cp.offers);return}
  if(!cp)save.cp=null;startNight();checkpoint('night');hud();
}
function pauseRun(){if(phase!=='play')return;phase='pause';pen=null;scratch(false);
  const l=[...rimsOf(G.nodes).map(k=>`<span style="color:var(--gold)">${NODE[k].name}</span>`),...G.runes.map(k=>`<span>${glyphSvg(k)}${RUNES[k].name}${G.lv[k]?' '+(G.lv[k]+1):''}</span>`),...Object.entries(G.gifts).map(([k,n])=>`<span>${GIFTS[k].name}${n>1?' ×'+n:''}</span>`),...Object.entries(G.etch).map(([k,n])=>`<span>${SPELLS[k][0]}, etched${n>1?' ×'+n:''}</span>`)];
  $('#pL').innerHTML=l.join('');$('#bSkip').hidden=!G.lesson;show('pause')}
function unpause(){show(null);phase='play';G.slow=.35;last=0}

/* ---------- the hearth: one gift, then the way on ---------- */
const offerKey=o=>o.t+(o.k||o.id);
function makeOffers(){
  const out=[],put=o=>{if(o&&!out.some(p=>offerKey(p)===offerKey(o)))out.push(o)},unknown=mix(ORDER.split('').filter(k=>!G.runes.includes(k)));
  if(unknown.length&&([1,2,3,5,7,9].includes(G.night)||R()<.35))put({t:'rune',k:unknown[0]});
  const ok=k=>(G.gifts[k]||0)<GIFTS[k].max&&(!GIFTS[k].ok||GIFTS[k].ok()),gifts=mix(Object.keys(GIFTS).filter(k=>ok(k)&&!GIFTS[k].rare)),rares=mix(Object.keys(GIFTS).filter(k=>ok(k)&&GIFTS[k].rare));
  if((G.rare||R()<pp('lucky'))&&rares.length)put({t:'gift',id:rares[0]});
  const top=Object.entries(G.used).filter(([k])=>k.length>1&&(G.etch[k]||0)<3).sort((a,b)=>b[1]*b[0].length-a[1]*a[0].length).slice(0,3).map(q=>q[0]);
  const rest=[()=>{const k=pick(G.runes);return(G.lv[k]||0)<5?{t:'master',k}:null},()=>gifts.length?{t:'gift',id:gifts.pop()}:null,()=>gifts.length?{t:'gift',id:gifts.pop()}:null,()=>top.length&&R()<.6?{t:'etch',k:pick(top)}:null];
  let i=R()*4|0,g=0;const want=pk.fourth?4:3;while(out.length<want&&g++<40)put(rest[i++%4]());
  return out;
}
function makeWays(){const l=mix(Object.keys(PATHS).filter(k=>k!=='moor'&&k!==G.path&&(k!=='ruins'||G.runes.length>2)));if(G.flame<G.max*.45&&!l.slice(0,2).includes('glade'))l[0]='glade';return['moor',...l.filter((k,i)=>l.indexOf(k)===i).slice(0,2)]}
let offers=[],ways=[],chosen=[],picks=1;
function offerCard(o,i){
  const n=chosen.includes(i)?' sel':'';
  if(o.t==='rune'){const r=RUNES[o.k],w=G.runes.map(k=>SPELLS[keyOf([k,o.k])][0]);return`<button class="card${n}" data-i="${i}"><i class="ic">${glyphSvg(o.k)}</i><div><b>Learn ${r.name}</b><span>Drawn as ${r.how}. ${r.text}</span><em>Every spell 8% stronger. Opens ${w.slice(0,3).join(', ')}${w.length>3?' and more':''}</em></div></button>`}
  if(o.t==='master'){const r=RUNES[o.k],lv=G.lv[o.k]||0;return`<button class="card${n}" data-i="${i}"><i class="ic">${glyphSvg(o.k)}</i><div><b>${r.name} ${lv+2}</b><span>Every ${r.name} in a spell makes it 16% stronger${lv?`, on top of ${lv*16}%`:''}</span></div></button>`}
  if(o.t==='etch'){const s=SPELLS[o.k],lv=G.etch[o.k]||0;return`<button class="card${n}" data-i="${i}"><i class="ic" style="font:600 25px var(--head);font-style:normal">${o.k.length}</i><div><b>${lv?'Etch '+s[0]+' deeper':'Etch '+s[0]}</b><span>${s[0]} is 50% stronger for this vigil</span><em>${[...o.k].map(k=>RUNES[k].name).join(' + ')}</em></div></button>`}
  const g=GIFTS[o.id],lv=has(o.id);return`<button class="card${n}" data-i="${i}"><i class="ic">${icon(g.d)}</i><div><b>${g.name}${lv?' '+(lv+1):''}</b><span>${g.text}</span>${g.rare?'<em>Rare</em>':''}</div></button>`;
}
function openHearth(kept){
  phase='hearth';hush();offers=kept?.offers||makeOffers();ways=kept?.ways||makeWays();picks=kept?.picks||1+(G.path==='road'?1:0)+(G.elderDown?1:0)+(pk.tinker?1:0);chosen=[];G.next=kept?.next||'moor';
  G.offers={offers,ways,picks};checkpoint('hearth');hearth();show('hearth');
}
function hearth(){
  const nx=G.night+1,boss=bossNight(nx);$('#heH').textContent=`Night ${G.night} is kept`;$('#heP').textContent=picks>1?`The town sleeps. Take up to ${picks} gifts, or none.`:'The town sleeps. Take a gift, or walk on without one.';
  const gr=$('#grew');gr.hidden=!(bossNight(G.night)&&G.grew);if(!gr.hidden)gr.innerHTML=G.night<=8&&G.cap<=5?`<b>Your chain now holds ${G.cap}</b>${G.cap===4?'Eight spells of four runes are waiting. Any other four still cast what is inside them.':G.cap===5?'Three spells of five runes are waiting.':'Three runes in one spell.'}`:'';if(G.night>8)gr.hidden=true;
  $('#offers').innerHTML=offers.map(offerCard).join('');
  $('#wayH').hidden=$('#ways').hidden=$('#wayT').hidden=boss;$('#ahead').hidden=!boss;
  if(boss){const b=FOES[G.bosses[(nx/4-1)%4]];$('#ahead').innerHTML=`<b>Ahead: ${b.name}</b>${b.hint}.`}
  else{$('#ways').innerHTML=ways.map(k=>`<button class="way${G.next===k?' sel':''}" data-k="${k}">${icon(PATHS[k].d)}${PATHS[k].name}</button>`).join('');$('#wayT').textContent=PATHS[G.next].text}
  $('#bRoll').textContent=`Redraw, ${G.rolls} left`;$('#bRoll').disabled=!G.rolls;const go=$('#bGo');go.textContent=chosen.length?'Walk on':'Walk on without';go.className=chosen.length?'pill':'pill tonal';
}
$('#offers').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;if(chosen.includes(i))chosen=chosen.filter(q=>q!==i);else{chosen.push(i);if(chosen.length>picks)chosen.shift()}tone(SCALE[3+i],.07,.7,'triangle');hearth()};
$('#ways').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;G.next=b.dataset.k;tone(SCALE[2],.05,.5,'triangle');hearth()};
$('#bRoll').onclick=()=>{if(!G.rolls)return;G.rolls--;offers=makeOffers();chosen=[];G.offers={offers,ways,picks};checkpoint('hearth');hearth();chime(5,3)};
function take(o){
  if(o.t==='rune'){G.runes.push(o.k);G.fresh=o.k}if(o.t==='master')G.lv[o.k]=(G.lv[o.k]||0)+1;if(o.t==='etch')G.etch[o.k]=(G.etch[o.k]||0)+1;
  if(o.t==='gift'){G.gifts[o.id]=has(o.id)+1;if(o.id==='wick'){G.max=maxFlame();G.flame=Math.min(G.max,G.flame+20)}}
}
$('#bGo').onclick=()=>{for(const i of chosen)take(offers[i]);G.rare=0;G.trace.push([G.night,Math.round(G.flame),Math.round(G.light),G.path]);G.night++;show(null);chime(2,4,7);if(bossNight(G.night))G.next='moor';if(G.next==='fog')G.rare=1;if(bossNight(G.night))G.rare=1;startNight();checkpoint('night');hud()};

/* ---------- the end of a vigil ---------- */
const townCall=()=>purse()>0?`Build with ${folk(purse())}`:'See your town';
const runRow=(r,me)=>`<div class="${me?'me':''}"><b>${fmt(r.d)}</b><span>${KEEPERS[r.k]?.name||''}${r.w>1?', winter '+r.w:''}</span><span>${r.n} ${r.n===1?'night':'nights'}</span></div>`;
function finish(){
  phase='over';save.cp=null;const kept=G.night-1,run={id:Date.now().toString(36),d:Math.floor(G.light),n:kept,k:G.keeper,w:G.winter,at:Date.now(),t:Math.round(G.time)},best=!save.runs.length||run.d>save.runs[0].d;
  save.runs=topRuns([...save.runs,run]);save.total=(save.total||0)+run.d;
  /* a short private note on each vigil, for tuning from real play */
  if(G.casts>3)save.log=lastRuns([...(save.log||[]),{...run,s:G.casts,hurt:Object.fromEntries(Object.entries(G.hurt).map(([k,v])=>[k,Math.round(v)])),top:Object.entries(G.used).sort((a,b)=>b[1]-a[1]).slice(0,8),rim:rimsOf(G.nodes),pts:priceOf(G.nodes),trace:G.trace.slice(-24)}]);
  push();
  $('#oH').textContent=best&&kept?'Your longest vigil':'The flame is out';$('#oD').innerHTML=`${fmt(run.d)}<small>light</small>`;
  $('#oS').innerHTML=[[kept,kept===1?'night kept':'nights kept'],[G.casts,'spells cast'],[G.seals,'seals broken'],[G.drawn?Math.round(G.clean/G.drawn*100)+'%':'0%','clean runes']].map(([n,t])=>`<div><b class="num">${n}</b>${t}</div>`).join('');
  const nw=G.found.filter(k=>k.length>1),by=Object.entries(G.hurt).sort((a,b)=>b[1]-a[1])[0];
  $('#oN').innerHTML=(G.opened?`<div class="note"><b>Winter ${Math.min(10,save.beat+1)} is open</b>${WINTERS[Math.min(9,save.beat)][1]}</div>`:'')+(nw.length?`<h3>${nw.length} new in your grimoire</h3><div class="chips">${nw.map(k=>`<span>${[...k].map(x=>glyphSvg(x)).join('')}${SPELLS[k][0]}</span>`).join('')}</div>`:'')+(by?`<p style="padding:10px 4px 0;color:var(--dim)">${FOES[by[0]].name}s cost you the most flame.</p>`.replace('Facess','Faces').replace('witchs','witches'):'');
  const n=points(save.total),a=pointAt(n),b=pointAt(n+1);$('#oT').innerHTML=`<div class="bar"><i style="width:${((save.total-a)/(b-a)*100).toFixed(1)}%"></i></div><p>${fmt(b-save.total)} light until the next settler comes to town</p><button class="pill tonal" data-tree>${townCall()}</button>`;
  $('#oR').innerHTML=save.runs.slice(0,5).map(r=>runRow(r,r.id===run.id)).join('');show('over');
}

/* ---------- grimoire, help, keepers ---------- */
function openBook(){
  const n=found(),tot=SPELL_KEYS.length,mine=G&&phase!=='title'?G.runes:null,inHand=k=>mine&&[...k].every(x=>mine.includes(x))&&k.length<=G.cap;
  $('#bkT').textContent=`${n} of ${tot} spells found.${mine?' Gold rings mark ones you could cast on this vigil.':' Cast a spell once to write it here.'}`;$('#bkP i').style.width=n/tot*100+'%';
  $('#bkL').innerHTML=[1,2,3,4,5].map(z=>{const all=SPELL_KEYS.filter(k=>k.length===z),have=all.filter(k=>save.book[k]),lost=all.filter(k=>!save.book[k]);
    return`<h3>${['','One rune','Two runes','Three runes','Four runes','Five runes'][z]}, ${have.length} of ${all.length}</h3>`+have.map(k=>`<div class="sp">${runesRow(k)}<div><b>${SPELLS[k][0]}</b><span>${SPELLS[k][1]}</span></div></div>`).join('')+(lost.length?`<div class="lost">${lost.map(k=>{const h=(k.charCodeAt(0)+k.charCodeAt(k.length-1)*3)%k.length;return`<div class="gl${inHand(k)?' near':''}">${[...k].map((x,i)=>`<i>${z>1&&i===h?glyphSvg(x):'?'}</i>`).join('')}</div>`}).join('')}</div>`:'')}).join('');
}
const FOE_LIST=['wisp','moth','owl','wraith','garg','mote','root','husk','puff','hexer','hound','elder','moonless'];
const bites=(up,no,never)=>`<span class="bite">${up?`<i class="up">${[...up].map(x=>glyphSvg(x)).join('')} bite${up.length>1?'':'s'}</i>`:''}${no?`<i class="no">${[...no].map(x=>glyphSvg(x)).join('')} ${never?'never':'barely'}</i>`:''}</span>`;
const foeRow=k=>{const f=FOES[k],b=BODIES[f.body];return`<div class="g"><img src="${foePic(k)}" alt=""><div><b>${f.name}</b><span>${f.text||f.hint+(f.air?'. Flies':'')+'.'}</span>${b?bites(b.up,b.down||b.none,b.none):''}</div></div>`};
function openHow(){
  const s=(p,w)=>`<svg viewBox="0 0 48 48" fill="none" stroke="#fbf1de" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const rows=[[s('<path d="M8 36 24 10l16 26"/><circle cx="40" cy="36" r="4" fill="#ffe08a" stroke="none"/>'),'Draw a rune','One stroke, any size, anywhere. Time slows while you draw. It joins the chain above your keeper.'],[s('<circle cx="24" cy="24" r="5" fill="#ffe08a" stroke="none"/><circle cx="24" cy="24" r="16"/>'),'Tap to cast','The whole chain goes at once, where you tap. Order never matters. More runes make much bigger spells. Any mix works, and many mixes have a spell of their own.'],
    [s('<circle cx="24" cy="24" r="17"/><path d="M16 31l8-14 8 14" stroke="#ff9670"/>'),'Match the mark','The rune on a foe is what hurts it: twice as much. It lights up when your chain holds it.'],[s('<rect x="5" y="14" width="38" height="20" rx="10"/><path d="M12 27l4-7 4 7" stroke="#ff9670"/><path d="M28 20l4 7 4-7" stroke="#8fd8f7"/>'),'Break the seal','A row of runes is a seal. Only one spell that holds all of them opens it.'],
    [s('<path d="M14 14l20 20M34 14 14 34"/>'),'Take one back','Tap a rune in the chain, or your keeper, to let it go. Tap one in the bottom row to see how it is drawn.'],[s('<path d="M18 34V12l18-4v22"/><circle cx="13" cy="34" r="5"/><circle cx="31" cy="30" r="5"/>'),'Build harmony','Change spells and harmony climbs. It multiplies your light. Losing flame breaks it.'],[s('<path d="M8 38V24l10-9 10 9v14zM28 38V28l7-6 7 6v10zM16 38v-7h4v7"/>'),'Build the town','The light you keep draws settlers. They build, and every building helps each vigil after. It is there behind you: its windows go dark as your flame falls.'],[s('<circle cx="24" cy="24" r="16" stroke-dasharray="18 7"/><path d="M24 15v9l6 5"/>'),'Mix your runes','Every different rune in a spell makes it stronger. The same spell again and again wears out, down to 40%, and comes back as you cast others.']];
  $('#hL').innerHTML=rows.map(([i,b,t])=>`<div class="g">${i}<div><b>${b}</b><span>${t}</span></div></div>`).join('')+'<h3>Runes</h3>'+ORDER.split('').map(k=>`<div class="g">${glyphSvg(k)}<div><b>${RUNES[k].name}</b><span>${RUNES[k].how[0].toUpperCase()+RUNES[k].how.slice(1)}. ${RUNES[k].text}</span></div></div>`).join('')+`<h3>Foes that fly</h3><p class="tiny">They pass over walls, pools and quakes. Only a wall of light stops them. ${bites('GZ','S')}</p>`+FOE_LIST.filter(k=>FOES[k].air).map(foeRow).join('')+'<h3>Foes that walk</h3><p class="tiny">Walls hold them, and pools and quakes hurt them.</p>'+FOE_LIST.filter(k=>!FOES[k].air).map(foeRow).join('')+'<h3>Bosses, every fourth night</h3>'+['stag','bell','wyrm','mask'].map(k=>foeRow(k)).join('');
}
function openKeepers(){
  $('#kL').innerHTML=Object.entries(KEEPERS).map(([id,k])=>{const off=k.need>save.beat;return`<button data-k="${id}" class="${save.keeper===id?'sel':''}${off?' off':''}"><img src="${keeperPic(id)}" alt="">${k.name}</button>`}).join('');
  const k=KEEPERS[save.keeper];$('#kT').innerHTML=`<b>${k.name}</b>${k.text}`;
  $('#kB').innerHTML=buildRow();
  $('#wL').innerHTML=WINTERS.map((w,i)=>`<button data-w="${i+1}" class="${save.winter===i+1?'sel':''}${i+1>topWinter()?' off':''}" aria-label="Winter ${i+1}">${i+1}</button>`).join('');tellW(save.winter);
}
const tellW=n=>{$('#wT').innerHTML=`<b>${WINTERS[n-1][0]}</b>${WINTERS[n-1][1]}${n>topWinter()?` Opens when you fell the night 8 boss in winter ${n-1}.`:n>1?` Keeps every rule before it. ${(n-1)*10}% more light.`:''}`};
$('#kL').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=KEEPERS[b.dataset.k];if(k.need>save.beat){$('#kT').innerHTML=`<b>${k.name}</b>${k.text} Comes when you beat winter ${k.need}.`;return}save.keeper=b.dataset.k;keep();openKeepers()};
$('#wL').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;const n=+b.dataset.w;if(n>topWinter())return tellW(n);save.winter=n;keep();openKeepers()};
function openOpts(){$('#oMus').value=save.opt.mus;$('#oFx').value=save.opt.fx;$('#oNames').checked=save.opt.names;$('#oTap').checked=save.opt.tap;$('#oSoft').checked=save.opt.soft}
for(const[id,k]of[['#oMus','mus'],['#oFx','fx']])$(id).oninput=e=>{save.opt[k]=+e.target.value;if(au[k])au[k].gain.value=save.opt[k]/.8;keep()};
for(const[id,k]of[['#oNames','names'],['#oTap','tap'],['#oSoft','soft']])$(id).onchange=e=>{save.opt[k]=e.target.checked;keep()};

/* ---------- the town map ---------- */
let star='r1',wipe=false,under=null;const eyeT={x:0,y:0,k:1};
const KIND=['Hall','House','Shop','Workshop','Landmark','Square','Tower'], folk=n=>`${n} settler${n===1?'':'s'}`;
/* a node's text at a rank, with the next rank beside it */
const tell=(n,k,next)=>{let i=0;return n.text.replace(/\{[^}]+\}/g,()=>{const v=n.vals[i++],a=v[Math.max(0,k-1)],b=v[k];return next&&k>0&&k<n.max&&a!==b?`<b>${a}</b><i>\u2192${b}</i>`:`<b>${a}</b>`})};
const buildRow=()=>save.builds.map((b,i)=>`<button data-b="${i}" class="${i===save.build?'sel':''}" aria-pressed="${i===save.build}">${buildName(b)}<span>${folk(priceOf(b.r))}</span></button>`).join('');
/* the view: near by default, about a thumb's width for each node. far shows the whole tree without icons; closer still adds names */
const TV={R:440,near:1.320,max:2.300};
const viewZ=()=>{const e=$('#tS');return Math.min(e.clientWidth||390,e.clientHeight||400)/(2*TV.R)}, isFar=()=>viewZ()*eyeT.k<.8;
function lookT(){const e=$('#tS'),w=e.clientWidth||390,h=e.clientHeight||400,z=viewZ()*eyeT.k;eyeT.w=w/z;eyeT.h=h/z;
  const mx=Math.max(0,TV.R+36-eyeT.w/2),my=Math.max(0,TV.R+36-eyeT.h/2);eyeT.x=clamp(eyeT.x,-mx,mx);eyeT.y=clamp(eyeT.y,-my,my);
  e.setAttribute('viewBox',`${(eyeT.x-eyeT.w/2).toFixed(2)} ${(eyeT.y-eyeT.h/2).toFixed(2)} ${eyeT.w.toFixed(2)} ${eyeT.h.toFixed(2)}`);
  const far=z<.8;e.classList.toggle('far',far);e.classList.toggle('named',z>1.850);e.style.setProperty('--lf',(14/z).toFixed(2)+'px');
  const f=$('#tF');if(f){f.setAttribute('x',eyeT.x-eyeT.w/2);f.setAttribute('y',eyeT.y-eyeT.h/2);f.setAttribute('width',eyeT.w);f.setAttribute('height',eyeT.h);f.style.display=far?'none':''}
  $('#tZ').setAttribute('aria-label',far?'Move closer':'Show the whole tree')}
/* move there in a quarter of a second */
let glideN=0;
function glide(x,y,k){const id=++glideN,a={...eyeT},t0=performance.now(),D=matchMedia('(prefers-reduced-motion:reduce)').matches?1:280;
  const f=()=>{if(id!==glideN)return;const u=Math.min(1,(performance.now()-t0)/D),q=1-(1-u)**3;eyeT.k=a.k*Math.pow(k/a.k,q);eyeT.x=lerp(a.x,x,q);eyeT.y=lerp(a.y,y,q);lookT();if(u<1)requestAnimationFrame(f)};f()}
const nearK=()=>TV.near/viewZ(), goTo=n=>glide(n.x,n.y,Math.max(eyeT.k,nearK()));
/* keep the chosen node clear of the edges and of the map button */
function nudge(n){const dx=n.x-eyeT.x,dy=n.y-eyeT.y,mx=eyeT.w/2-52,my=eyeT.h/2-52;if(Math.abs(dx)>mx||Math.abs(dy)>my)glide(eyeT.x+dx-clamp(dx,-mx*.7,mx*.7),eyeT.y+dy-clamp(dy,-my*.7,my*.7),eyeT.k)}
/* what learning the selected node would take: the steps, and any end cap it replaces */
function deal2(id){
  const b=build(),way=pathTo(id).filter(n=>!b.r[n]);let drop=[];
  if(rim(id)){const r0=rimsOf(b.r),n=b.r.twin?2:1,same=r0.find(q=>NODE[q].b===NODE[id].b);if(same)drop=[same];else if(r0.length>=n)drop=[r0[r0.length-1]]}
  return{way,drop,cost:way.reduce((n,q)=>n+rankCost(q,1),0)-drop.reduce((n,q)=>n+costAt(q,b.r[q]),0)};
}
let popped='';const FOUNTAIN='<g pointer-events="none"><ellipse cx="0" cy="24" rx="17" ry="6" fill="#8fd8f7"/><ellipse cx="0" cy="23" rx="12" ry="3.6" fill="#d6f2ff"/></g>';
const less=(m,id)=>{const c={...m};c[id]>1?c[id]--:delete c[id];return rooted(c)};
function tree(){
  const b=build(),p=purse(),n=NODE[star],k=b.r[star]||0,d=k?null:deal2(star),way=new Set(d?d.way:[]);
  $('#tP').innerHTML=`<b class="num">${p?folk(p)+' free':'All settled'}</b><span>next in ${fmt(pointAt(points(save.total)+1)-Math.floor(save.total))} light</span><button class="text" data-act="wipe" ${idsOf(b.r).length?'':'disabled'}>${wipe?'Clear all?':'Clear'}</button>`;
  $('#tB').innerHTML=buildRow();
  const seen=new Set,lines=[],ico=(q,z)=>`<path class="ic" d="${q.d}" fill-rule="evenodd" transform="translate(${(q.x-12*z).toFixed(1)} ${(q.y-12*z).toFixed(1)}) scale(${z})"/>`;
  for(const q of Object.values(NODE)){if(q.tier===0)lines.push([{id:'',x:0,y:0},q]);for(const t of q.to){const w=[q.id,t].sort().join();if(!seen.has(w)){seen.add(w);lines.push([q,NODE[t]])}}}
  const on=q=>!q.id||b.r[q.id],pl=q=>on(q)||way.has(q.id);
  const sides=q=>q.tier===4?[4,6]:q.kit!==undefined?[0,0]:q.tier===3?[6,1]:q.tier===6?[8,1]:[0,0];
  const shape=(q,z,a)=>{const[k,m]=sides(q);if(k)return`<polygon points="${Array.from({length:k},(_,i)=>{const t=i*TAU/k-Math.PI/2;return`${(q.x+Math.cos(t)*(z+m)).toFixed(1)},${(q.y+Math.sin(t)*(z+m)).toFixed(1)}`}).join(' ')}" ${a}/>`;
    return q.kit!==undefined?`<rect x="${(q.x-z).toFixed(1)}" y="${(q.y-z).toFixed(1)}" width="${2*z}" height="${2*z}" rx="6" ${a}/>`:`<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${z}" transform="rotate(-90 ${q.x.toFixed(1)} ${q.y.toFixed(1)})" ${a}/>`};
  /* the outline is cut into one piece for each rank; learned pieces are lit, and a full node closes and fills */
  const rim0=(q,z,h)=>{const[k,m]=sides(q),per=k?k*2*(z+m)*Math.sin(Math.PI/k):TAU*z,one=per/q.max,gap=q.max>1?Math.min(7,one*.3):0,a=(one-gap).toFixed(2),g=gap.toFixed(2),off=`stroke-dashoffset="${(-gap/2).toFixed(2)}"`;
    if(q.max<2)return shape(q,z,`class="${h?'sg':'sg0'}" stroke-linejoin="round"`);
    if(h>=q.max)return shape(q,z,'class="sg" stroke-linejoin="round"');
    return shape(q,z,`class="sg0" stroke-dasharray="${a} ${g}" ${off}`)+(h?shape(q,z,`class="sg" stroke-dasharray="${Array.from({length:h},(_,i)=>`${a} ${i===h-1?per.toFixed(2):g}`).join(' ')}" ${off}`):'')};
  const next1=q=>!b.r[q.id]&&(root(q.id)||q.to.some(t=>b.r[t]&&!rim(t)));
  const node=q=>{const h=b.r[q.id]||0,z=[19,18,18,19,23,22,18][q.tier]-(q.kit!==undefined?1:0),sel=q.id===star,full=h>=q.max;
    return`<g class="nd ${h?'got':way.has(q.id)?'way':next1(q)?'nx':''} ${full?'full':''} ${popped===q.id?'pop':''}" data-n="${q.id}" tabindex="0" role="button" aria-label="${q.name}, level ${h} of ${q.max}" style="--c:${q.c}">${sel?shape(q,z+8,'fill="none" stroke="var(--ink)" stroke-width="2.500" stroke-linejoin="round"'):''}${shape(q,z,'class="hit"')}${h?shape(q,z,`class="in ${full?'full':''}"`):''}${rim0(q,z,h)}${q.id==='twin'?`${h?FOUNTAIN:''}<image href="${keeperPic(save.keeper)}" x="-16" y="-24" width="34" height="40" pointer-events="none"/>`:h?bld(q,z,h):ico(q,q.tier===4?.95:.8)}<text class="nm" x="${q.x.toFixed(1)}" y="${(q.y+z+(q.tier===4?17:13)).toFixed(1)}">${q.name}</text></g>`};
  /* a finished plot carries its building, with the skill's sign beside the door */
  const bld=(q,z,h)=>{const k=[1.15,1.05,1.05,1.02,1.18,1,1.05][q.tier]*(q.kit!==undefined?.95:1),x=q.x+z*.84,y=q.y+z*.7;return`<g transform="translate(${q.x.toFixed(1)} ${(q.y+z*.42).toFixed(1)}) scale(${k})">${artSvg(q.id,h)}</g><g class="sign"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/><path d="${q.d}" fill-rule="evenodd" transform="translate(${(x-5.4).toFixed(1)} ${(y-5.4).toFixed(1)}) scale(.45)"/></g>`};
  /* each district's ground warms as it fills */
  const full=i=>{const l=Object.values(NODE).filter(t=>t.b===i&&t.kit===undefined);return l.reduce((m,t)=>m+(b.r[t.id]||0),0)/l.reduce((m,t)=>m+t.max,0)};
  const ground=BRANCH.map((q,i)=>{const a=(-120+i*60)*Math.PI/180,e=a+Math.PI/3,r=452;return`<path d="M0 0L${(Math.cos(a)*r).toFixed(0)} ${(Math.sin(a)*r).toFixed(0)}A${r} ${r} 0 0 1 ${(Math.cos(e)*r).toFixed(0)} ${(Math.sin(e)*r).toFixed(0)}z" fill="${q.c}" opacity="${(.05+.3*Math.min(.6,full(i))).toFixed(3)}"/>`}).join('')+GROVE+'<circle class="plaza" r="38"/><circle class="plaza2" r="30"/>';
  const lab=BRANCH.map((q,i)=>{const a=(-90+i*60)*Math.PI/180;return`<text x="${(Math.cos(a)*468).toFixed(0)}" y="${(Math.sin(a)*(i%3?424:443)+5).toFixed(0)}" style="fill:${q.c};text-anchor:${i%3?i<3?'end':'start':'middle'}">${q.name}</text>`}).join('');
  const road=([a,q])=>{const at=`x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}"`,k=on(a)&&on(q);return`<line ${at} class="edge ${k?'on':pl(a)&&pl(q)?'way':''}"/>`+(k?`<line ${at} class="cob"/>`:'')};
  $('#tS').innerHTML=ground+lines.sort((a,b)=>(on(a[0])&&on(a[1]))-(on(b[0])&&on(b[1]))).map(road).join('')+lab+Object.values(NODE).sort((a,b)=>a.y-b.y).map(node).join('');
  $('#tZ').innerHTML=`<svg viewBox="-480 -480 960 960" aria-hidden="true">${BRANCH.map((q,i)=>{const a=(-90+i*60)*Math.PI/180,n=Object.values(NODE).filter(t=>t.b===i&&t.kit===undefined),k=n.reduce((m,t)=>m+(b.r[t.id]||0),0)/n.reduce((m,t)=>m+t.max,0);return`<circle cx="${(Math.cos(a)*245).toFixed(0)}" cy="${(Math.sin(a)*245).toFixed(0)}" r="112" fill="${q.c}" opacity="${(.3+.7*Math.min(1,k*1.800)).toFixed(2)}"/>`}).join('')}<circle r="60" fill="var(--ink)"/><rect id="tF" fill="none" stroke="var(--ink)" stroke-width="34" rx="40"/></svg>`;popped='';
  const kind=star==='twin'?'Town center':n.kit!==undefined?'Storehouse':`${BRANCH[n.b].name}, ${KIND[n.tier].toLowerCase()}`,lose=k?idsOf(b.r).length-idsOf(less(b.r,star)).length-(k===1?1:0):0,next=rankCost(star,k+1);
  let act='',why='';
  if(k){
    if(n.kit!==undefined&&b.kit!==star)act='<button class="pill" data-act="kit">Open this one</button>';
    else if(k<n.max)act=`<button class="pill" data-act="up" ${next>p?'disabled':''}>Raise for ${next}</button>`;
    else if(n.max>1)act='<button class="pill" disabled>Finished</button>';
    act+=`<button class="pill tonal" data-act="off">${lose>0?`Take down ${lose+1}`:'Take down'}</button>`;
  }else if(star==='twin'&&!twinOpen()){why=` Opens with ${TWIN.at} settlers, at ${fmt(pointAt(TWIN.at))} light kept.`;act='<button class="pill" disabled>Not open yet</button>'}
  else act=`<button class="pill" data-act="on" ${d.cost>p?'disabled':''}>${d.drop.length?'Replace landmark':d.way.length>1?`Build ${d.way.length} places`:'Build'} for ${d.cost}</button>`;
  $('#tN').innerHTML=`<strong>${n.name}</strong> <span class="kind">${kind}${n.max>1?`, level ${k} of ${n.max}`:k?', built':''}${b.kit===star?', open':''}</span><p>${tell(n,k,true)}.${why}${n.tier===4&&!k?' '+(d.drop.length?`It would replace ${NODE[d.drop[0]].name}.`:b.r.twin?'This town has room for two landmarks, from different districts.':'A town has room for one landmark.'):''}</p>
    <div class="row">${act}</div>`;
  lookT();
}
const saveTree=()=>{save.treeT=Date.now();push()};
$('#tN').onclick=$('#tP').onclick=$('#tH').onclick=e=>{
  const a=e.target.closest('[data-act]');if(!a||a.disabled)return;const b=build(),k=a.dataset.act;
  if(k==='on'){const d=deal2(star);if(d.cost>purse())return;for(const q of d.drop)delete b.r[q];for(const q of d.way)b.r[q]=1;popped=star;if(NODE[star].kit!==undefined)b.kit=star;saveTree();wake();chime(...(rim(star)?[1,3,5,8]:[2,4,6]))}
  if(k==='up'){if(b.r[star]>=NODE[star].max||rankCost(star,b.r[star]+1)>purse())return;b.r[star]++;popped=star;saveTree();wake();chime(1+b.r[star],3+b.r[star])}
  if(k==='off'){b.r=less(b.r,star);for(let l=rimsOf(b.r);l.length>(b.r.twin?2:1);l=rimsOf(b.r))delete b.r[l[l.length-1]];if(!b.r[b.kit])b.kit=null;saveTree();tone(330,.05,.4,'triangle')}
  if(k==='kit'){b.kit=star;saveTree();wake();chime(2,4)}
  if(k==='wipe'){if(wipe){b.r={};b.kit=null;saveTree();wipe=false}else{wipe=true;return tree()}}
  wipe=false;if(k==='done'){if(under==='over'){const q=$('#oT [data-tree]');if(q)q.textContent=townCall();return show('over')}show(null);return showTitle()}
  tree();
};
const swapBuild=e=>{const b=e.target.closest('[data-b]');if(!b)return false;save.build=+b.dataset.b;saveTree();tone(440,.05,.4,'triangle');return true};
$('#tB').onclick=e=>{if(swapBuild(e)){wipe=false;tree()}};
$('#tZ').onclick=()=>isFar()?goTo(NODE[star]):glide(0,0,1);
{ /* drag to move, pinch to zoom; a tap takes the nearest node */
  const e=$('#tS'),on=new Map();let far=0,gap=0;
  const at=(x,y)=>{const b=e.getBoundingClientRect();return[eyeT.x-eyeT.w/2+(x-b.left)/b.width*eyeT.w,eyeT.y-eyeT.h/2+(y-b.top)/b.height*eyeT.h]};
  const zoom=(k,x,y)=>{const[a,b]=at(x,y);glideN++;eyeT.k=clamp(k,1,TV.max/viewZ());lookT();const[p,q]=at(x,y);eyeT.x+=a-p;eyeT.y+=b-q;lookT()};
  e.addEventListener('pointerdown',v=>{glideN++;on.set(v.pointerId,[v.clientX,v.clientY]);if(on.size===1)far=0;gap=0;try{e.setPointerCapture(v.pointerId)}catch{}});
  e.addEventListener('pointermove',v=>{const o=on.get(v.pointerId);if(!o)return;const dx=v.clientX-o[0],dy=v.clientY-o[1];far+=Math.abs(dx)+Math.abs(dy);on.set(v.pointerId,[v.clientX,v.clientY]);
    const l=[...on.values()];if(l.length===2){const g=Math.hypot(l[0][0]-l[1][0],l[0][1]-l[1][1]);if(gap)zoom(eyeT.k*g/gap,(l[0][0]+l[1][0])/2,(l[0][1]+l[1][1])/2);gap=g}
    else if(eyeT.k>1.010){const b=e.getBoundingClientRect();eyeT.x-=dx/b.width*eyeT.w;eyeT.y-=dy/b.height*eyeT.h;lookT()}});
  const end=v=>{if(!on.has(v.pointerId))return;on.delete(v.pointerId);gap=0;if(v.type!=='pointerup'||far>12||on.size)return;
    const[x,y]=at(v.clientX,v.clientY);
    /* seen from afar, a tap goes to that place; up close it takes the nearest node */
    const far0=isFar();let b=null,bd=(far0?120:44)**2;for(const n of Object.values(NODE)){const d=(n.x-x)**2+(n.y-y)**2;if(d<bd){bd=d;b=n}}if(b){star=b.id;wipe=false;tree();far0?goTo(b):nudge(b)}};
  for(const t of['pointerup','pointercancel'])e.addEventListener(t,end);
  e.addEventListener('wheel',v=>{v.preventDefault();zoom(eyeT.k*(v.deltaY<0?1.15:.87),v.clientX,v.clientY)},{passive:false});
  e.addEventListener('keydown',v=>{const g=v.target.closest('[data-n]');if(g&&(v.key==='Enter'||v.key===' ')){v.preventDefault();star=g.dataset.n;tree();$(`#tS [data-n="${star}"]`)?.focus()}});
  e.addEventListener('focusin',v=>{const g=v.target.closest('[data-n]');if(g&&!on.size&&g.matches(':focus-visible')){$('#tM').scrollTo(0,0);nudge(NODE[g.dataset.n])}});
}
const openTree=from=>{under=from;wipe=false;show('tree');eyeT.k=nearK();eyeT.x=NODE[star].x*.6;eyeT.y=NODE[star].y*.6;tree()};
const go=(id,fn,to)=>$(id).onclick=()=>{wake();fn?.();show(to,open()||undefined);if(!stackS.length)stackS=[]};
go('#bBook',openBook,'book');go('#bBook2',openBook,'book');go('#bHow',openHow,'how');go('#bHow2',openHow,'how');go('#bOpt',openOpts,'opts');go('#bOpt2',openOpts,'opts');go('#bKeep',openKeepers,'keepers');
$('#bTree').onclick=()=>{wake();openTree(null)};$('#oT').onclick=e=>{if(e.target.closest('[data-tree]'))openTree('over')};$('#kB').onclick=e=>{if(swapBuild(e))openKeepers()};
go('#bRuns',()=>{$('#rL').innerHTML=save.runs.length?save.runs.map(r=>runRow(r)).join(''):'<p style="padding:4px;color:var(--dim)">Your vigils will be kept here.</p>'},'runs');
$('#bKeep2').onclick=()=>{home();openKeepers();show('keepers')};
for(const b of document.querySelectorAll('[data-close]'))b.onclick=shut;
$('#bPlay').onclick=()=>begin();$('#bStart').onclick=()=>begin();$('#bAgain').onclick=()=>begin();$('#bResume').onclick=()=>begin(save.cp);$('#bHome').onclick=home;
$('#bPause').onclick=pauseRun;$('#bBack').onclick=unpause;$('#bQuit').onclick=()=>{show(null);finish()};
$('#bSkip').onclick=()=>{G.foes=[];G.shots=[];unpause();lesson(9)};
$('#bSound').onclick=()=>{save.mute=!save.mute;wake();setSound();keep()};
