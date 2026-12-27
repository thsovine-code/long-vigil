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
const foePic=t=>picture('f'+t,64,64,()=>{c.translate(32,t==='elder'||t==='stag'?44:35);const s=t==='elder'?15:t==='stag'?14:t==='wyrm'?13:t==='hexer'?16:t==='mask'?17:19;c.scale(s,s);if(t==='mote'){c.fillStyle='#ff7d6b';c.beginPath();c.moveTo(0,-1);c.lineTo(.8,0);c.lineTo(0,1);c.lineTo(-.8,0);c.fill()}else foeArt(t,null,PAL[0],1)});
const icon=d=>`<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${d}"/></svg>`;
const runesRow=k=>`<div class="gl">${[...k].map(x=>`<i>${x==='?'?'?':glyphSvg(x)}</i>`).join('')}</div>`;

/* ---------- moving between screens ---------- */
const SHEETS=['hearth','pause','over','runs','keepers','book','how','opts'];let stackS=[];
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
}
function home(){phase='title';show(null);hush();$('#title').hidden=false;$('#hud').hidden=true;land.now=null;setLand(true);land.f=1;showTitle()}
function begin(cp){
  wake();show(null);$('#title').hidden=true;$('#hud').hidden=false;harWas=1;fresh(cp);G.opened=0;
  if(cp?.at==='hearth'){setLand();phase='hearth';openHearth(cp.offers);return}
  if(!cp)save.cp=null;startNight();checkpoint('night');hud();
}
function pauseRun(){if(phase!=='play')return;phase='pause';pen=null;scratch(false);
  const l=[...G.runes.map(k=>`<span>${glyphSvg(k)}${RUNES[k].name}${G.lv[k]?' '+(G.lv[k]+1):''}</span>`),...Object.entries(G.gifts).map(([k,n])=>`<span>${GIFTS[k].name}${n>1?' ×'+n:''}</span>`),...Object.entries(G.etch).map(([k,n])=>`<span>${SPELLS[k][0]}, etched${n>1?' ×'+n:''}</span>`)];
  $('#pL').innerHTML=l.join('');$('#bSkip').hidden=!G.lesson;show('pause')}
function unpause(){show(null);phase='play';G.slow=.35;last=0}

/* ---------- the hearth: one gift, then the way on ---------- */
const offerKey=o=>o.t+(o.k||o.id);
function makeOffers(){
  const out=[],put=o=>{if(o&&!out.some(p=>offerKey(p)===offerKey(o)))out.push(o)},unknown=mix(ORDER.split('').filter(k=>!G.runes.includes(k)));
  if(unknown.length&&([1,2,3,5,7,9].includes(G.night)||R()<.35))put({t:'rune',k:unknown[0]});
  const ok=k=>(G.gifts[k]||0)<GIFTS[k].max&&(!GIFTS[k].ok||GIFTS[k].ok()),gifts=mix(Object.keys(GIFTS).filter(k=>ok(k)&&!GIFTS[k].rare)),rares=mix(Object.keys(GIFTS).filter(k=>ok(k)&&GIFTS[k].rare));
  if(G.rare&&rares.length)put({t:'gift',id:rares[0]});
  const top=Object.entries(G.used).filter(([k])=>k.length>1&&(G.etch[k]||0)<3).sort((a,b)=>b[1]*b[0].length-a[1]*a[0].length).slice(0,3).map(q=>q[0]);
  const rest=[()=>{const k=pick(G.runes);return(G.lv[k]||0)<5?{t:'master',k}:null},()=>gifts.length?{t:'gift',id:gifts.pop()}:null,()=>gifts.length?{t:'gift',id:gifts.pop()}:null,()=>top.length&&R()<.6?{t:'etch',k:pick(top)}:null];
  let i=R()*4|0,g=0;while(out.length<3&&g++<40)put(rest[i++%4]());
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
  phase='hearth';hush();offers=kept?.offers||makeOffers();ways=kept?.ways||makeWays();picks=kept?.picks||1+(G.path==='road'?1:0)+(G.elderDown?1:0);chosen=[];G.next=kept?.next||'moor';
  G.offers={offers,ways,picks};checkpoint('hearth');hearth();show('hearth');
}
function hearth(){
  const nx=G.night+1,boss=bossNight(nx);$('#heH').textContent=`Night ${G.night} is kept`;$('#heP').textContent=picks>1?`Choose ${picks} gifts by the fire.`:'Choose a gift by the fire.';
  const gr=$('#grew');gr.hidden=!(bossNight(G.night)&&G.grew);if(!gr.hidden)gr.innerHTML=G.night<=8&&G.cap<=5?`<b>Your chain now holds ${G.cap}</b>${G.cap===4?'Eight spells of four runes are waiting. Any other four still cast what is inside them.':G.cap===5?'Three spells of five runes are waiting.':'Three runes in one spell.'}`:'';if(G.night>8)gr.hidden=true;
  $('#offers').innerHTML=offers.map(offerCard).join('');
  $('#wayH').hidden=$('#ways').hidden=$('#wayT').hidden=boss;$('#ahead').hidden=!boss;
  if(boss){const b=FOES[G.bosses[(nx/4-1)%4]];$('#ahead').innerHTML=`<b>Ahead: ${b.name}</b>${b.hint}.`}
  else{$('#ways').innerHTML=ways.map(k=>`<button class="way${G.next===k?' sel':''}" data-k="${k}">${icon(PATHS[k].d)}${PATHS[k].name}</button>`).join('');$('#wayT').textContent=PATHS[G.next].text}
  $('#bRoll').textContent=`Redraw, ${G.rolls} left`;$('#bRoll').disabled=!G.rolls;$('#bGo').disabled=chosen.length<Math.min(picks,offers.length);
}
$('#offers').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;if(chosen.includes(i))chosen=chosen.filter(q=>q!==i);else{chosen.push(i);if(chosen.length>picks)chosen.shift()}tone(SCALE[3+i],.07,.7,'triangle');hearth()};
$('#ways').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;G.next=b.dataset.k;tone(SCALE[2],.05,.5,'triangle');hearth()};
$('#bRoll').onclick=()=>{if(!G.rolls)return;G.rolls--;offers=makeOffers();chosen=[];G.offers={offers,ways,picks};checkpoint('hearth');hearth();chime(5,3)};
function take(o){
  if(o.t==='rune'){G.runes.push(o.k);G.fresh=o.k}if(o.t==='master')G.lv[o.k]=(G.lv[o.k]||0)+1;if(o.t==='etch')G.etch[o.k]=(G.etch[o.k]||0)+1;
  if(o.t==='gift'){G.gifts[o.id]=has(o.id)+1;if(o.id==='wick'){G.max=maxFlame();G.flame=Math.min(G.max,G.flame+20)}}
}
$('#bGo').onclick=()=>{if($('#bGo').disabled)return;for(const i of chosen)take(offers[i]);G.rare=0;G.night++;show(null);chime(2,4,7);if(bossNight(G.night))G.next='moor';if(G.next==='fog')G.rare=1;if(bossNight(G.night))G.rare=1;startNight();checkpoint('night');hud()};

/* ---------- the end of a vigil ---------- */
const runRow=(r,me)=>`<div class="${me?'me':''}"><b>${fmt(r.d)}</b><span>${KEEPERS[r.k]?.name||''}${r.w>1?', winter '+r.w:''}</span><span>${r.n} ${r.n===1?'night':'nights'}</span></div>`;
function finish(){
  phase='over';save.cp=null;const kept=G.night-1,run={id:Date.now().toString(36),d:Math.floor(G.light),n:kept,k:G.keeper,w:G.winter,at:Date.now(),t:Math.round(G.time)},best=!save.runs.length||run.d>save.runs[0].d;
  save.runs=topRuns([...save.runs,run]);push();
  $('#oH').textContent=best&&kept?'Your longest vigil':'The flame is out';$('#oD').innerHTML=`${fmt(run.d)}<small>light</small>`;
  $('#oS').innerHTML=[[kept,kept===1?'night kept':'nights kept'],[G.casts,'spells cast'],[G.seals,'seals broken'],[G.drawn?Math.round(G.clean/G.drawn*100)+'%':'0%','clean runes']].map(([n,t])=>`<div><b class="num">${n}</b>${t}</div>`).join('');
  const nw=G.found.filter(k=>k.length>1),by=Object.entries(G.hurt).sort((a,b)=>b[1]-a[1])[0];
  $('#oN').innerHTML=(G.opened?`<div class="note"><b>Winter ${Math.min(10,save.beat+1)} is open</b>${WINTERS[Math.min(9,save.beat)][1]}</div>`:'')+(nw.length?`<h3>${nw.length} new in your grimoire</h3><div class="chips">${nw.map(k=>`<span>${[...k].map(x=>glyphSvg(x)).join('')}${SPELLS[k][0]}</span>`).join('')}</div>`:'')+(by?`<p style="padding:10px 4px 0;color:var(--dim)">${FOES[by[0]].name}s cost you the most flame.</p>`.replace('Facess','Faces').replace('witchs','witches'):'');
  $('#oR').innerHTML=save.runs.slice(0,5).map(r=>runRow(r,r.id===run.id)).join('');show('over');
}

/* ---------- grimoire, help, keepers ---------- */
function openBook(){
  const n=found(),tot=SPELL_KEYS.length,mine=G&&phase!=='title'?G.runes:null,inHand=k=>mine&&[...k].every(x=>mine.includes(x))&&k.length<=G.cap;
  $('#bkT').textContent=`${n} of ${tot} spells found.${mine?' Gold rings mark ones you could cast on this vigil.':' Cast a spell once to write it here.'}`;$('#bkP i').style.width=n/tot*100+'%';
  $('#bkL').innerHTML=[1,2,3,4,5].map(z=>{const all=SPELL_KEYS.filter(k=>k.length===z),have=all.filter(k=>save.book[k]),lost=all.filter(k=>!save.book[k]);
    return`<h3>${['','One rune','Two runes','Three runes','Four runes','Five runes'][z]}, ${have.length} of ${all.length}</h3>`+have.map(k=>`<div class="sp">${runesRow(k)}<div><b>${SPELLS[k][0]}</b><span>${SPELLS[k][1]}</span></div></div>`).join('')+(lost.length?`<div class="lost">${lost.map(k=>{const h=(k.charCodeAt(0)+k.charCodeAt(k.length-1)*3)%k.length;return`<div class="gl${inHand(k)?' near':''}">${[...k].map((x,i)=>`<i>${z>1&&i===h?glyphSvg(x):'?'}</i>`).join('')}</div>`}).join('')}</div>`:'')}).join('');
}
function openHow(){
  const s=(p,w)=>`<svg viewBox="0 0 48 48" fill="none" stroke="#fbf1de" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const rows=[[s('<path d="M8 36 24 10l16 26"/><circle cx="40" cy="36" r="4" fill="#ffe08a" stroke="none"/>'),'Draw a rune','One stroke, any size, anywhere. Time slows while you draw. It joins the chain above your keeper.'],[s('<circle cx="24" cy="24" r="5" fill="#ffe08a" stroke="none"/><circle cx="24" cy="24" r="16"/>'),'Tap to cast','The whole chain goes at once, where you tap. Order never matters. More runes make much bigger spells. Any mix works, and many mixes have a spell of their own.'],
    [s('<circle cx="24" cy="24" r="17"/><path d="M16 31l8-14 8 14" stroke="#ff9670"/>'),'Match the mark','The rune on a foe is what hurts it: twice as much. It lights up when your chain holds it.'],[s('<rect x="5" y="14" width="38" height="20" rx="10"/><path d="M12 27l4-7 4 7" stroke="#ff9670"/><path d="M28 20l4 7 4-7" stroke="#8fd8f7"/>'),'Break the seal','A row of runes is a seal. Only one spell that holds all of them opens it.'],
    [s('<path d="M14 14l20 20M34 14 14 34"/>'),'Take one back','Tap a rune in the chain, or your keeper, to let it go. Tap one in the bottom row to see how it is drawn.'],[s('<path d="M18 34V12l18-4v22"/><circle cx="13" cy="34" r="5"/><circle cx="31" cy="30" r="5"/>'),'Build harmony','Change spells and harmony climbs. It multiplies your light. Losing flame breaks it.']];
  $('#hL').innerHTML=rows.map(([i,b,t])=>`<div class="g">${i}<div><b>${b}</b><span>${t}</span></div></div>`).join('')+'<h3>Runes</h3>'+ORDER.split('').map(k=>`<div class="g">${glyphSvg(k)}<div><b>${RUNES[k].name}</b><span>${RUNES[k].how[0].toUpperCase()+RUNES[k].how.slice(1)}. ${RUNES[k].text}</span></div></div>`).join('')+'<h3>Foes</h3>'+['wisp','moth','husk','puff','hexer','hound','wraith','mote','elder'].map(k=>`<div class="g"><img src="${foePic(k)}" alt=""><div><b>${FOES[k].name}</b><span>${FOES[k].text}</span></div></div>`).join('')+'<h3>Bosses, every fourth night</h3>'+['stag','bell','wyrm','mask'].map(k=>`<div class="g"><img src="${foePic(k)}" alt=""><div><b>${FOES[k].name}</b><span>${FOES[k].hint}.</span></div></div>`).join('');
}
function openKeepers(){
  $('#kL').innerHTML=Object.entries(KEEPERS).map(([id,k])=>{const off=k.need>save.beat;return`<button data-k="${id}" class="${save.keeper===id?'sel':''}${off?' off':''}"><img src="${keeperPic(id)}" alt="">${k.name}</button>`}).join('');
  const k=KEEPERS[save.keeper];$('#kT').innerHTML=`<b>${k.name}</b>${k.text}`;
  $('#wL').innerHTML=WINTERS.map((w,i)=>`<button data-w="${i+1}" class="${save.winter===i+1?'sel':''}${i+1>topWinter()?' off':''}" aria-label="Winter ${i+1}">${i+1}</button>`).join('');tellW(save.winter);
}
const tellW=n=>{$('#wT').innerHTML=`<b>${WINTERS[n-1][0]}</b>${WINTERS[n-1][1]}${n>topWinter()?` Opens when you fell the night 8 boss in winter ${n-1}.`:n>1?` Keeps every rule before it. ${(n-1)*10}% more light.`:''}`};
$('#kL').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=KEEPERS[b.dataset.k];if(k.need>save.beat){$('#kT').innerHTML=`<b>${k.name}</b>${k.text} Comes when you beat winter ${k.need}.`;return}save.keeper=b.dataset.k;keep();openKeepers()};
$('#wL').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;const n=+b.dataset.w;if(n>topWinter())return tellW(n);save.winter=n;keep();openKeepers()};
function openOpts(){$('#oMus').value=save.opt.mus;$('#oFx').value=save.opt.fx;$('#oNames').checked=save.opt.names;$('#oTap').checked=save.opt.tap;$('#oSoft').checked=save.opt.soft}
for(const[id,k]of[['#oMus','mus'],['#oFx','fx']])$(id).oninput=e=>{save.opt[k]=+e.target.value;if(au[k])au[k].gain.value=save.opt[k]/.8;keep()};
for(const[id,k]of[['#oNames','names'],['#oTap','tap'],['#oSoft','soft']])$(id).onchange=e=>{save.opt[k]=e.target.checked;keep()};

const go=(id,fn,to)=>$(id).onclick=()=>{wake();fn?.();show(to,open()||undefined);if(!stackS.length)stackS=[]};
go('#bBook',openBook,'book');go('#bBook2',openBook,'book');go('#bHow',openHow,'how');go('#bHow2',openHow,'how');go('#bOpt',openOpts,'opts');go('#bOpt2',openOpts,'opts');go('#bKeep',openKeepers,'keepers');
go('#bRuns',()=>{$('#rL').innerHTML=save.runs.length?save.runs.map(r=>runRow(r)).join(''):'<p style="padding:4px;color:var(--dim)">Your vigils will be kept here.</p>'},'runs');
$('#bKeep2').onclick=()=>{home();openKeepers();show('keepers')};
for(const b of document.querySelectorAll('[data-close]'))b.onclick=shut;
$('#bPlay').onclick=()=>begin();$('#bStart').onclick=()=>begin();$('#bAgain').onclick=()=>begin();$('#bResume').onclick=()=>begin(save.cp);$('#bHome').onclick=home;
$('#bPause').onclick=pauseRun;$('#bBack').onclick=unpause;$('#bQuit').onclick=()=>{show(null);finish()};
$('#bSkip').onclick=()=>{G.foes=[];G.shots=[];unpause();lesson(9)};
$('#bSound').onclick=()=>{save.mute=!save.mute;wake();setSound();keep()};
