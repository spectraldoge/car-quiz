const fs=require('fs');const m={exports:{}};
const X=new Function('module',['questions','people','towns','extra','trivia','quiz'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n')+';return module.exports')(m);
console.log('written questions',X.QUIZ.length+X.SPOTS.length+X.BORN.length,{general:X.QUIZ.length,places:X.SPOTS.length,people:X.BORN.length});
const RT={'London-Exeter':[[51.5,-.2],[51.46,-.95],[51.55,-1.78],[51.5,-2.5],[51.2,-2.95],[50.72,-3.5]],'Birmingham-Glasgow':[[52.5,-1.9],[53.0,-2.2],[53.75,-2.68],[54.05,-2.78],[54.9,-2.95],[55.45,-3.65],[55.86,-4.25]],'Cardiff-Holyhead':[[51.5,-3.2],[51.95,-3.4],[52.5,-3.3],[53.0,-3.2],[53.2,-4.1],[53.3,-4.6]],'Edinburgh-Inverness':[[55.95,-3.2],[56.4,-3.45],[56.7,-3.75],[57.2,-3.85],[57.48,-4.22]],'Dublin-Galway':[[53.35,-6.26],[53.42,-7.94],[53.27,-9.05]],'Lyon-Paris':[[45.76,4.84],[47.0,4.8],[48.85,2.35]]};
const kids=process.argv[2]==='kids';
for(const [n,w] of Object.entries(RT)){let st=X.newState(),c={},log=[],secs=0,rep=0,ids=new Set,bad=0;
 for(let i=1;i<w.length;i++){const [a,b]=[w[i-1],w[i]],L=X.miles(a[0],a[1],b[0],b[1])*1.1,head=Math.atan2(Math.sin((b[1]-a[1])*Math.PI/180)*Math.cos(b[0]*Math.PI/180),Math.cos(a[0]*Math.PI/180)*Math.sin(b[0]*Math.PI/180)-Math.sin(a[0]*Math.PI/180)*Math.cos(b[0]*Math.PI/180)*Math.cos((b[1]-a[1])*Math.PI/180))*180/Math.PI;
  for(let d=0;d<L;){const f=d/L,q=X.pick(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,st,{mv:{head:(head+360)%360,speed:58},kids});if(ids.has(q.id)){rep++;if(process.env.SHOW)console.log('REPEAT',q.id)}ids.add(q.id);
  const s=(q.q.length+q.place.length+q.a.length+(q.more||'').length+14)*.07+8+5;secs+=s;d+=s/3600*58;c[q.type]=(c[q.type]||0)+1;log.push(q);if(/undefined|NaN|null/.test(q.q+q.a+q.more+q.place)){bad++;console.log('BAD',q)}}}
 const N=log.length;console.log('\n'+n,Math.round(secs/60)+'min',N,'questions, local',Math.round(100*(1-(c.general||0)/N))+'%','repeats',rep,'bad',bad,JSON.stringify(c));
 const seen=new Set;for(const q of log.slice(10)){if(!seen.has(q.type)&&q.type!=='general'){seen.add(q.type);console.log('  -',q.type+' ['+q.place+']:',q.q,'=>',q.a+'.',q.more)}}}
