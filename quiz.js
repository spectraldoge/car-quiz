// Car Quiz. The questions are in questions.js, trivia.js, people.js and towns.js.
const miles=(a,b,c,d)=>{const r=Math.PI/180;return 3958.8*Math.hypot((d-b)*r*Math.cos((a+c)/2*r),(c-a)*r)};
const R=Math.PI/180;
const bearing=(a,b,c,d)=>(Math.atan2(Math.sin((d-b)*R)*Math.cos(c*R),Math.cos(a*R)*Math.sin(c*R)-Math.sin(a*R)*Math.cos(c*R)*Math.cos((d-b)*R))/R+360)%360;
const CITIES=[["London",51.507,-.128],["Birmingham",52.48,-1.9],["Manchester",53.48,-2.24],["Liverpool",53.41,-2.98],["Leeds",53.8,-1.55],["Newcastle",54.98,-1.61],["Bristol",51.45,-2.59],["Cardiff",51.48,-3.18],["Edinburgh",55.95,-3.19],["Glasgow",55.86,-4.25],["Aberdeen",57.15,-2.1],["Inverness",57.48,-4.22],["Norwich",52.63,1.3],["Plymouth",50.37,-4.14],["Brighton",50.82,-.14],["Belfast",54.6,-5.93],["Dublin",53.35,-6.26],["York",53.96,-1.08],["Nottingham",52.95,-1.15],["Southampton",50.9,-1.4],["Land's End",50.066,-5.715],["John o' Groats",58.64,-3.07],
["Paris",48.857,2.35],["Amsterdam",52.37,4.9],["Brussels",50.85,4.35],["Berlin",52.52,13.4],["Madrid",40.42,-3.7],["Barcelona",41.39,2.17],["Rome",41.9,12.5],["Milan",45.46,9.19],["Vienna",48.21,16.37],["Prague",50.08,14.44],["Oslo",59.91,10.75],["Copenhagen",55.68,12.57],["Stockholm",59.33,18.07],["Reykjavik",64.15,-21.94],["Lisbon",38.72,-9.14],["Athens",37.98,23.73],["Istanbul",41.01,28.98],["Moscow",55.76,37.62],["Cairo",30.04,31.24],["New York",40.71,-74.01],["Toronto",43.65,-79.38],["Los Angeles",34.05,-118.24],["Miami",25.76,-80.19],["Rio de Janeiro",-22.91,-43.17],["Cape Town",-33.92,18.42],["Nairobi",-1.29,36.82],["Dubai",25.2,55.27],["Mumbai",19.08,72.88],["Bangkok",13.76,100.5],["Beijing",39.9,116.41],["Tokyo",35.68,139.69],["Sydney",-33.87,151.21]];
const any=(a,r)=>a[Math.floor(r()*a.length)];
const two=(a,b,r)=>r()<.5?`${a} or ${b}`:`${b} or ${a}`;
const three=(a,b,c,r)=>{const o=[a,b,c].map(v=>[r(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);return `${o[0]}, ${o[1]} or ${o[2]}`};
const say1000=n=>n>=1e6?(n/1e6).toFixed(1)+" million":n>=1e4?Math.round(n/1e3)+",000":(Math.round(n/100)*100).toLocaleString("en-GB");
const within=(list,lat,lon,r,at=1)=>list.map(x=>[miles(lat,lon,x[at],x[at+1]),x]).filter(x=>x[0]<=r).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const uniq=a=>[...new Set(a)];
// Each maker takes (lat, lon, st, r) and returns a question, or null if it has nothing new for this spot.
const MAKERS={
  place:[3,(lat,lon,st)=>{let b=null,s=0;for(const q of SPOTS){if(st.asked.has(q.id))continue;const d=miles(lat,lon,q.lat,q.lon);if(d<=q.r&&1.2-d/q.r>s){s=1.2-d/q.r;b=q}}return b}],
  person:[4,(lat,lon,st)=>{for(const r of [6,14,25]){let b=null,s=0;for(const q of BORN){if(st.asked.has(q.id))continue;const d=miles(lat,lon,q.lat,q.lon);if(d>r)continue;const v=q.rank*(1.3-d/r);if(v>s){s=v;b=q}}if(b)return b}return null}],
  size:[2,(lat,lon,st,r)=>{const t=within(TOWNS,lat,lon,18).slice(0,14);for(let i=0;i<25&&t.length>1;i++){const a=any(t,r),b=any(t,r),k=a[3]/b[3],id="s"+[a[0],b[0]].sort().join("/");if(a===b||k<1.4||k>7||st.asked.has(id))continue;
    return{id,place:"Around here",q:`Which has more people, ${two(a[0],b[0],r)}?`,a:a[0],more:`About ${say1000(a[3])}, against ${say1000(b[3])}.`}}return null}],
  nearer:[2,(lat,lon,st,r)=>{for(let i=0;i<40;i++){const a=any(CITIES,r),b=any(CITIES,r),x=globe(lat,lon,a[1],a[2]),y=globe(lat,lon,b[1],b[2]),id="n"+[a[0],b[0]].sort().join("/");if(a===b||x<25||y/x<1.12||y/x>2.2||st.asked.has(id))continue;
    return{id,place:"Right now",q:`Which is closer to us right now, ${two(a[0],b[0],r)}?`,a:a[0],more:`${say5(x)} miles in a straight line, against ${say5(y)}.`}}return null}],
  far:[1.3,(lat,lon,st,r)=>{for(let i=0;i<30;i++){const a=any(CITIES,r),x=globe(lat,lon,a[1],a[2]),id="f"+a[0];if(x<25||st.asked.has(id))continue;
    return{id,place:"Right now",q:`How many miles is it from here to ${a[0]}, in a straight line? Closest guess wins.`,a:`${say5(x)} miles`,more:""}}return null}],
  way:[1.3,(lat,lon,st,r)=>{for(let i=0;i<30;i++){const a=any(CITIES.slice(0,30),r),x=globe(lat,lon,a[1],a[2]),b=bearing(lat,lon,a[1],a[2]),k=Math.round(b/90)%4,off=Math.abs(((b-k*90+540)%360)-180),id="w"+a[0]+Math.round(lat);if(x<15||off>25||st.asked.has(id))continue;
    return{id,place:"Right now",q:`Is ${a[0]} north, south, east or west of here?`,a:["North","East","South","West"][k],more:`It's ${say5(x)} miles away.`}}return null}],
  county:[1.2,(lat,lon,st,r)=>{const t=within(TOWNS,lat,lon,60).filter(t=>t[4]),near=t.slice(0,12).filter(t=>!st.asked.has("c"+t[0])&&!t[4].includes(t[0]));if(!near.length)return null;const a=any(near,r),o=uniq(t.map(x=>x[4])).filter(c=>c!==a[4]).slice(0,5);if(o.length<2)return null;const b=any(o,r),c=any(o.filter(x=>x!==b),r);
    return{id:"c"+a[0],place:a[0],q:`Which historic county is ${a[0]} in? ${three(a[4],b,c,r)}?`,a:a[4],more:""}}],
  river:[2,(lat,lon,st,r)=>{const a=within(RIVERS,lat,lon,12).find(x=>!st.asked.has("r"+x[0]));if(!a)return null;const o=uniq(within(RIVERS,lat,lon,200).map(x=>x[3])).filter(x=>x!==a[3]).slice(0,6);if(o.length<2)return null;const b=any(o,r),c=any(o.filter(x=>x!==b),r);
    return{id:"r"+a[0],place:a[0],q:`Which river runs through ${a[0]}? ${three(a[3],b,c,r)}?`,a:a[3],more:""}}],
  ground:[2,(lat,lon,st)=>{const a=within(GROUNDS,lat,lon,12,2).find(x=>!st.asked.has("g"+x[0]));return a&&{id:"g"+a[0],place:"Football nearby",q:`Which football club plays at ${a[1]}?`,a:a[0],more:""}}]};
const globe=(a,b,c,d)=>3958.8*2*Math.asin(Math.sqrt(Math.sin((c-a)*R/2)**2+Math.cos(a*R)*Math.cos(c*R)*Math.sin((d-b)*R/2)**2));
const say5=n=>(n<100?Math.round(n):n<1000?Math.round(n/5)*5:Math.round(n/50)*50).toLocaleString("en-GB");
function general(st){let g=st.pool;if(!g||!g.length){g=QUIZ.map((q,i)=>i).filter(i=>!st.asked.has("t"+QUIZ[i][0].slice(0,110)));if(!g.length){for(const k of [...st.asked])if(k[0]==="t")st.asked.delete(k);g=QUIZ.map((q,i)=>i)}for(let i=g.length-1;i>0;i--){const j=Math.floor(st.rand()*(i+1));[g[i],g[j]]=[g[j],g[i]]}st.pool=g}
  const q=QUIZ[g.pop()];return{id:"t"+q[0].slice(0,110),place:"General knowledge",q:q[0],a:q[1],more:q[2],type:"general"}}
// Always returns a question: about two in three are about where you are, never the same kind twice running.
function pick(lat,lon,st){
  let q=null;
  if(lat!=null&&(st.local<2||st.rand()<.2)){
    const kinds=Object.entries(MAKERS).filter(([k])=>!st.recent.includes(k)).map(([k,[w,f]])=>[-Math.log(st.rand())/w,k,f]).sort((a,b)=>a[0]-b[0]);
    for(const [,k,f] of kinds){q=f(lat,lon,st,st.rand);if(q){q={...q,type:k};break}}}
  if(q){st.local++;st.recent=[...st.recent,q.type].slice(-2)}else{q=general(st);st.local=0}
  st.asked.add(q.id);return q}
const QUIZ=[...GENERAL,...TRIVIA];
const SPOTS=PLACES.map(([place,lat,lon,r,q,a,more])=>({id:"p"+place,place,lat,lon,r,q,a,more}));
const BORN=PEOPLE.map(([name,what,year,town,lat,lon,fame])=>({id:"b"+name,place:town,lat,lon,rank:.6+Math.min(fame,130)/100,
  q:`Which ${what} was born in ${town} in ${year}? Their initials are ${name.split(/[ -]/).filter(w=>/^[A-ZÀ-Þ]/.test(w)).map(w=>w[0]).join(" ")}.`,a:name,more:""}));
if(typeof document!=="undefined"){
const $=i=>document.getElementById(i),fast=window.QUIZ_FAST||1,wait=ms=>new Promise(r=>setTimeout(r,ms*fast));
let run=0,st,here=null,watch=null,lock=null;
// Remembers what's been asked, so the drive home is different
const load=()=>{try{return new Set(JSON.parse(localStorage.getItem("asked")||"[]").slice(-6000))}catch(e){return new Set}};
const save=s=>{try{localStorage.setItem("asked",JSON.stringify([...s]))}catch(e){}};
let voice=null;const synth=window.speechSynthesis;
function chooseVoice(){const v=synth?.getVoices().filter(v=>/^en[-_]GB/i.test(v.lang))||[];voice=v.find(x=>/premium|enhanced|natural|google/i.test(x.name))||v.find(x=>x.default)||v[0]||null}
if(synth){chooseVoice();synth.addEventListener?.("voiceschanged",chooseVoice)}
function say(t){const guess=900+t.length*75;if(!synth)return wait(guess);
  return new Promise(r=>{const u=new SpeechSynthesisUtterance(t);u.lang="en-GB";if(voice)u.voice=voice;u.rate=.97;let on=false;window._u=u; // kept, or some browsers drop it
    u.onstart=()=>on=true;u.onend=r;u.onerror=()=>on?r():setTimeout(r,guess*fast);setTimeout(()=>{if(!on)r()},(guess+2500)*fast);setTimeout(r,guess*3*fast);synth.speak(u)})}
function show(p,b,x="",general=false){$("place").textContent=p;$("big").textContent=b;$("extra").textContent=x;document.body.classList.toggle("general",general)}
async function ask(q,id){const gen=q.type==="general";
  show(q.place,q.q,"",gen);await say((gen?"General knowledge. ":q.place+". ")+q.q);if(id!==run)return;
  const t=7000*fast,bar=$("bar").animate([{width:0},{width:"100%"}],{duration:t});await wait(7000);bar.cancel();if(id!==run)return;
  show(q.place,q.a,q.more,gen);await say("The answer: "+q.a+". "+q.more)}
async function keepAwake(){try{lock=await navigator.wakeLock?.request("screen")}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&watch!=null)keepAwake()});
function begin(asked){synth?.cancel();here=null;st={asked,local:0,recent:[],pool:null,rand:Math.random};$("gps").hidden=$("sim").hidden=$("often").hidden=true;$("stop").hidden=false;return++run}
function halt(p="Stopped",b="Press start to play again",x=""){run++;synth?.cancel();if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;lock?.release().catch(()=>{});lock=null;
  $("gps").hidden=$("sim").hidden=$("often").hidden=false;$("stop").hidden=true;show(p,b,x)}
$("stop").onclick=()=>halt();
$("gps").onclick=async()=>{const id=begin(load()),gap=+$("gap").value;
  show("Car Quiz","Off we go","Finding out where you are");const hello=say("Welcome to Car Quiz. Shout out your answers.");keepAwake();
  if(!navigator.geolocation)return halt("No location","This browser can't tell where you are");
  watch=navigator.geolocation.watchPosition(e=>{here=[e.coords.latitude,e.coords.longitude,Date.now()]},
    e=>{if(e.code===1&&id===run)halt("Location is off","Allow location, then press start","Look in your browser's settings for this site.")},{enableHighAccuracy:true,maximumAge:5000});
  await hello;for(let i=0;i<20&&!here&&id===run;i++)await wait(500); // up to ten seconds for a first fix
  while(id===run){const ok=here&&Date.now()-here[2]<3e5; // no fix for five minutes: general knowledge only
    await ask(pick(ok?here[0]:null,ok?here[1]:null,st),id);if(id!==run)return;save(st.asked);await wait(4000);
    if(gap){if(id===run)show("Car Quiz","Next question soon");await wait(gap*1000)}}};
$("sim").onclick=async()=>{const id=begin(new Set);const end=DEMO.at(-1)[2];
  show("Pretend drive","London to York","The miles are sped up between questions.");await say("Let's pretend to drive from London to York.");
  for(let m=1;id===run&&m<end;m+=5){const p=DEMO.find(p=>p[2]>=m)||DEMO.at(-1);
    await ask(pick(p[0],p[1],st),id);if(id!==run)return;await wait(2500);if(id===run)show("Pretend drive","Mile "+Math.round(m+5));await wait(700)}
  if(id===run){show("Pretend drive","You've arrived in York");await say("You've arrived in York.");if(id===run)halt("Pretend drive","You've arrived in York")}};
if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
}
if(typeof module!=="undefined")module.exports={pick,miles,QUIZ,SPOTS,BORN};
