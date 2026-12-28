/* Plays many vigils with a simulated player, to see how a change moves the difficulty.
   node tools/simulate.js 40 mid:1:hazel:25 ace:5:sorrel:33
   Each player is skill:winter:keeper:settlers:landmarks:districts:spell. Skill is new, mid, ace or god. Naming a spell makes it cast little else */
const fs=require('fs');
const noop=()=>{};const ctx=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:50}):k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop:noop}):noop,set:(t,k,v)=>{t[k]=v;return true}});
const els={};function el(){const e={style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},children:[{},{}],setAttribute:noop,addEventListener:noop,focus:noop,getContext:()=>ctx,dataset:{},append:noop,prepend:noop,before:noop,after:noop,toDataURL:()=>'',getBoundingClientRect:()=>({top:500,left:0,width:390}),setPointerCapture:noop,hidden:true,disabled:false,click(){this.onclick()},textContent:'',innerHTML:'',clientHeight:760};return e}
global.window=global;global.document={querySelector:s=>els[s]||=el(),querySelectorAll:()=>[],createElement:el,documentElement:el(),addEventListener:noop,hidden:false};
global.location={protocol:"file:"};global.matchMedia=()=>({matches:false});global.localStorage={getItem:()=>null,setItem:noop};global.addEventListener=noop;global.requestAnimationFrame=noop;global.innerWidth=390;global.innerHeight=760;global.devicePixelRatio=1;global.Path2D=class{};
const src=fs.readFileSync(process.env.SRC||__dirname+'/../test.html','utf8');const js=src.slice(src.lastIndexOf('<script>')+8,src.lastIndexOf('</script>'));new Function(js)();new Function(fs.readFileSync(__dirname+'/bot.js','utf8'))();
const P={new:{draw:1,pause:.75,err:.09,len:2},mid:{draw:.75,pause:.5,err:.05,len:3},ace:{draw:.52,pause:.32,err:.02,len:3},god:{draw:.42,pause:.25,err:.01,len:4}};
const n=+process.argv[2];
for(const t of process.argv.slice(3)){const[who,win,kee,pts,rims,like,spam]=t.split(':');const rs=[];for(let i=0;i<n;i++)rs.push(BOT({...P[who],winter:+win,keeper:kee||'hazel',max:3000,pts:+pts||0,rims:rims?rims.split('+'):[],like,spam}));
  const med=(l,q=.5)=>[...l].sort((a,b)=>a-b)[Math.min(l.length-1,l.length*q|0)],H={};let tot=0;for(const r of rs)for(const k in r.hurt){H[k]=(H[k]||0)+r.hurt[k];tot+=r.hurt[k]}const fl={};for(const r of rs)for(const q of r.log)(fl[q[0]]||=[]).push(q[1]);const ns=rs.map(r=>r.n);
  const beat=rs.filter(r=>r.n>=8).length/n*100|0;
  console.log(`${who} w${win} ${kee||'hazel'} ${pts||0}p ${rims||''} ${spam||''}: nights ${med(ns,0)}..${med(ns,.25)}.. ${med(ns)} ..${med(ns,.75)}..${med(ns,.99)}  past-8 ${beat}%  light ${med(rs.map(r=>r.light))}  min ${med(rs.map(r=>r.min))} max ${med(rs.map(r=>r.min),.999)}  casts ${med(rs.map(r=>r.casts))}`);
  console.log('   hurt',Object.entries(H).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k,v])=>k+' '+(v/tot*100|0)+'%').join(' '),'| flame',Object.entries(fl).slice(0,12).map(([k,l])=>k+':'+Math.round(l.reduce((a,b)=>a+b,0)/l.length)).join(' '));}
