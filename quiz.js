// Car Quiz. PLACES and GENERAL come from questions.js, PEOPLE from people.js.
const miles=(a,b,c,d)=>{const r=Math.PI/180;return 3958.8*Math.hypot((d-b)*r*Math.cos((a+c)/2*r),(c-a)*r)};
// Decides what to ask from where you are. now and st.last are in minutes.
function pick(lat,lon,now,st,gap){
  if(now-st.last<gap)return null;
  const wait=now-st.last;let best=null,score=0;
  // Nowhere close for a while? Look for people from towns further off
  for(const far of [1,4])if(lat!=null&&st.places<3&&!best&&(far===1||wait>=gap*1.4))for(const q of ALL){
    if(st.asked.has(q.id)||far>1&&q.type!=="person")continue;
    const d=miles(lat,lon,q.lat,q.lon),near=q.r*far;if(d>near)continue;
    const v=q.rank*(1.2-d/near)*(q.type===st.type?.6:1);if(v>score){score=v;best=q}}
  if(best){st.asked.add(best.id);st.places++;st.type=best.type;return best}
  // A general question after three place ones, or when nothing's near for a while
  if(st.places>=3||wait>=gap*1.8+1){st.places=0;st.type="";
    const g=GENERAL.map((q,i)=>i).filter(i=>!st.asked.has("g"+i));
    if(!g.length){GENERAL.forEach((q,i)=>st.asked.delete("g"+i));return null}
    const i=g[Math.floor(st.rand()*g.length)],q=GENERAL[i];st.asked.add("g"+i);
    return{id:"g"+i,place:"General knowledge",q:q[0],a:q[1],more:q[2],type:"general"}}
  return null}
const ALL=[...PLACES.map(([place,lat,lon,r,q,a,more])=>({id:"p"+place,place,lat,lon,r,q,a,more,rank:3,type:"place"})),
 ...PEOPLE.map(([name,what,year,town,lat,lon,fame])=>({id:"b"+name,place:town,lat,lon,r:5,type:"person",rank:.7+fame/100,
   q:`Which ${what} was born in ${town} in ${year}? Their initials are ${name.split(/[ -]/).filter(w=>/^[A-ZÀ-Þ]/.test(w)).map(w=>w[0]).join(" ")}.`,a:name,more:""}))];
if(typeof document!=="undefined"){
const $=i=>document.getElementById(i),fast=window.QUIZ_FAST||1,wait=ms=>new Promise(r=>setTimeout(r,ms*fast));
let run=0,st,here=null,watch=null,lock=null;
// Remembers what's been asked, so the drive home is different
const load=()=>{try{return new Set(JSON.parse(localStorage.getItem("asked")||"[]").slice(-1500))}catch(e){return new Set}};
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
  const t=8000*fast,bar=$("bar").animate([{width:0},{width:"100%"}],{duration:t});await wait(8000);bar.cancel();if(id!==run)return;
  show(q.place,q.a,q.more,gen);await say("The answer: "+q.a+". "+q.more)}
async function keepAwake(){try{lock=await navigator.wakeLock?.request("screen")}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&watch!=null)keepAwake()});
function begin(asked){synth?.cancel();here=null;st={asked,last:0,places:0,type:"",rand:Math.random};$("gps").hidden=$("sim").hidden=$("often").hidden=true;$("stop").hidden=false;return++run}
function halt(p="Stopped",b="Press start to play again",x=""){run++;synth?.cancel();if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;lock?.release().catch(()=>{});lock=null;
  $("gps").hidden=$("sim").hidden=$("often").hidden=false;$("stop").hidden=true;show(p,b,x)}
$("stop").onclick=()=>halt();
$("gps").onclick=async()=>{const id=begin(load()),gap=+$("gap").value,now=()=>Date.now()/6e4*1;st.last=now()-gap+.15;
  show("Car Quiz","Off we go","Finding out where you are");const hello=say("Welcome to Car Quiz. Shout out your answers.");keepAwake();
  if(!navigator.geolocation)return halt("No location","This browser can't tell where you are");
  watch=navigator.geolocation.watchPosition(e=>{here=[e.coords.latitude,e.coords.longitude,Date.now()]},
    e=>{if(e.code===1&&id===run)halt("Location is off","Allow location, then press start","Look in your browser's settings for this site.")},{enableHighAccuracy:true,maximumAge:5000});
  await hello;let first=true;
  while(id===run){const ok=here&&Date.now()-here[2]<12e4; // after two minutes without a fix, stick to general knowledge
    if(here&&first){first=false;show("Car Quiz","Next question soon","You can put the phone down now.")}
    const q=pick(ok?here[0]:null,ok?here[1]:null,now(),st,gap);
    if(q){await ask(q,id);if(id!==run)return;st.last=now();save(st.asked);await wait(6000);if(id===run)show("Car Quiz","Next question soon")}
    await wait(1000)}};
$("sim").onclick=async()=>{const id=begin(new Set),gap=+$("gap").value;let m=0;const end=DEMO.at(-1)[2];
  show("Pretend drive","London to York","The miles are sped up between questions.");await say("Let's pretend to drive from London to York.");
  while(id===run&&m<end){m+=.5;const p=DEMO.find(p=>p[2]>=m)||DEMO.at(-1),q=pick(p[0],p[1],m*1.1,st,gap);
    if(q){await ask(q,id);if(id!==run)return;st.last=m*1.1;await wait(1500)}
    if(id===run)show("Pretend drive","Mile "+Math.round(m),"");await wait(70)}
  if(id===run){show("Pretend drive","You've arrived in York");await say("You've arrived in York.");if(id===run)halt("Pretend drive","You've arrived in York")}};
if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
}
if(typeof module!=="undefined")module.exports={pick,ALL,miles};
