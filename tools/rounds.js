const fs=require('fs');
const noop=()=>{};const ctx=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:50}):k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop:noop}):noop,set:(t,k,v)=>{t[k]=v;return true}});
const els={};function el(){const e={style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},children:[{},{}],setAttribute:noop,addEventListener:noop,focus:noop,getContext:()=>ctx,dataset:{},append:noop,prepend:noop,before:noop,after:noop,toDataURL:()=>'',getBoundingClientRect:()=>({top:500,left:0,width:390}),setPointerCapture:noop,hidden:true,disabled:false,click(){this.onclick()},textContent:'',innerHTML:'',clientHeight:760};return e}
global.window=global;global.document={querySelector:s=>els[s]||=el(),querySelectorAll:()=>[],createElement:el,documentElement:el(),addEventListener:noop,hidden:false};
global.location={protocol:"file:"};global.matchMedia=()=>({matches:false});global.localStorage={getItem:()=>null,setItem:noop};global.addEventListener=noop;global.requestAnimationFrame=noop;global.innerWidth=390;global.innerHeight=760;global.devicePixelRatio=1;global.Path2D=class{};
const src=fs.readFileSync(process.env.SRC||__dirname+'/../test.html','utf8');const js=src.slice(src.lastIndexOf('<script>')+8,src.lastIndexOf('</script>'));new Function(js)();new Function(fs.readFileSync(__dirname+'/bot.js','utf8'))();
const P={new:{draw:1,pause:.75,err:.09,len:2},mid:{draw:.75,pause:.5,err:.05,len:3},ace:{draw:.52,pause:.32,err:.02,len:3},god:{draw:.42,pause:.25,err:.01,len:4}};

/* The chance to win a winter begun fresh, against the chance to come through that same winter as a round of endless.
   node tools/rounds.js 60 ace:hazel:33 3 4 5
   Try other numbers with ROUND='{"from":4.8,"step":0.6,"more":1.4}' in front */
const n=+process.argv[2],[who,kee,pts]=process.argv[3].split(':');if(process.env.ROUND)Object.assign(V.TUNE.round,JSON.parse(process.env.ROUND));
const go=(w,max)=>{const r=[];for(let i=0;i<n;i++)r.push(BOT({...P[who],winter:w,keeper:kee,max:3000,pts:+pts,rims:[],until:+process.env.UNTIL||24}));return r};
const pc=(a,b)=>b?Math.round(a/b*100)+'% of '+b:'-';
const res={};for(const w of process.argv.slice(4).map(Number)){const r=res[w]=go(w),k=x=>r.filter(q=>q.n>=x).length;
  console.log(`w${w} ${process.argv[3]}: fresh win ${pc(k(8),n)} | round 2 (winter ${w+1}) ${pc(k(16),k(8))} | round 3 ${pc(k(24),k(16))} | light ${r.map(q=>q.light).sort((a,b)=>a-b)[n>>1]} minutes ${r.map(q=>q.min).sort((a,b)=>a-b)[n>>1]}`)}
