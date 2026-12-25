// Car Quiz: a hands-free quiz about the places you're driving past.
// Question data lives in questions.js (handwritten), trivia.js, people.js, towns.js and extra.js.
"use strict";
const R = Math.PI / 180;
const miles = (a, b, c, d) => 3958.8 * Math.hypot((d - b) * R * Math.cos((a + c) / 2 * R), (c - a) * R);
const globe = (a, b, c, d) => 3958.8 * 2 * Math.asin(Math.sqrt(Math.sin((c - a) * R / 2) ** 2 + Math.cos(a * R) * Math.cos(c * R) * Math.sin((d - b) * R / 2) ** 2));
const bearing = (a, b, c, d) => (Math.atan2(Math.sin((d - b) * R) * Math.cos(c * R), Math.cos(a * R) * Math.sin(c * R) - Math.sin(a * R) * Math.cos(c * R) * Math.cos((d - b) * R)) / R + 360) % 360;
const turn = (from, to) => ((to - from + 540) % 360) - 180; // negative is to the left
const any = (a, r) => a[Math.floor(r() * a.length)];
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const two = (a, b, r) => r() < .5 ? `${a} or ${b}` : `${b} or ${a}`;
const three = (a, b, c, r) => { const o = shuffle([a, b, c], r); return `${o[0]}, ${o[1]} or ${o[2]}`; };
const uniq = a => [...new Set(a)];
const roundPeople = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + " million" : n >= 1e4 ? Math.round(n / 1e3) + ",000" : (Math.round(n / 100) * 100).toLocaleString("en-GB");
const roundMiles = n => (n < 100 ? Math.round(n) : n < 1000 ? Math.round(n / 5) * 5 : Math.round(n / 50) * 50).toLocaleString("en-GB");
const within = (list, lat, lon, r, at = 1) => list.map(x => [miles(lat, lon, x[at], x[at + 1]), x]).filter(x => x[0] <= r).sort((a, b) => a[0] - b[0]).map(x => x[1]);

const CITIES = [["London",51.507,-.128],["Birmingham",52.48,-1.9],["Manchester",53.48,-2.24],["Liverpool",53.41,-2.98],["Leeds",53.8,-1.55],["Newcastle",54.98,-1.61],["Bristol",51.45,-2.59],["Cardiff",51.48,-3.18],["Edinburgh",55.95,-3.19],["Glasgow",55.86,-4.25],["Aberdeen",57.15,-2.1],["Inverness",57.48,-4.22],["Norwich",52.63,1.3],["Plymouth",50.37,-4.14],["Brighton",50.82,-.14],["Belfast",54.6,-5.93],["Dublin",53.35,-6.26],["York",53.96,-1.08],["Nottingham",52.95,-1.15],["Southampton",50.9,-1.4],["Land's End",50.066,-5.715],["John o' Groats",58.64,-3.07],["Sheffield",53.38,-1.47],["Swansea",51.62,-3.94],["Hull",53.74,-.33],["Oxford",51.75,-1.26],["Cambridge",52.2,.12],["Blackpool",53.82,-3.05],["Dover",51.13,1.31],["Holyhead",53.31,-4.63],
["Paris",48.857,2.35],["Amsterdam",52.37,4.9],["Brussels",50.85,4.35],["Berlin",52.52,13.4],["Madrid",40.42,-3.7],["Barcelona",41.39,2.17],["Rome",41.9,12.5],["Milan",45.46,9.19],["Vienna",48.21,16.37],["Prague",50.08,14.44],["Oslo",59.91,10.75],["Copenhagen",55.68,12.57],["Stockholm",59.33,18.07],["Reykjavik",64.15,-21.94],["Lisbon",38.72,-9.14],["Athens",37.98,23.73],["Istanbul",41.01,28.98],["Moscow",55.76,37.62],["Cairo",30.04,31.24],["New York",40.71,-74.01],["Toronto",43.65,-79.38],["Los Angeles",34.05,-118.24],["Miami",25.76,-80.19],["Rio de Janeiro",-22.91,-43.17],["Cape Town",-33.92,18.42],["Nairobi",-1.29,36.82],["Dubai",25.2,55.27],["Mumbai",19.08,72.88],["Bangkok",13.76,100.5],["Beijing",39.9,116.41],["Tokyo",35.68,139.69],["Sydney",-33.87,151.21],["the North Pole",90,0],["the Eiffel Tower",48.858,2.294]];
const UK_CITIES = CITIES.slice(0, 30);
const IE_CITIES = [["Dublin",53.35,-6.26],["Belfast",54.6,-5.93],["Cork",51.9,-8.47],["Galway",53.27,-9.05],["Limerick",52.66,-8.63],["Waterford",52.26,-7.11],["Derry",55.0,-7.32],["Sligo",54.27,-8.47],["Killarney",52.06,-9.5],["Kilkenny",52.65,-7.25],["Athlone",53.42,-7.94],["Donegal",54.65,-8.11],["Wexford",52.34,-6.46],["Holyhead",53.31,-4.63],["Liverpool",53.41,-2.98],["Glasgow",55.86,-4.25],["London",51.507,-.128]];
const inIreland = (lat, lon) => lat > 51.3 && lat < 55.5 && lon < -5.4 && lon > -10.7;
const homeCities = ctx => inIreland(ctx.lat, ctx.lon) ? IE_CITIES : UK_CITIES; // in Ireland, ask about Irish places

const IRISH = new Set("Antrim Armagh Carlow Cavan Clare Cork Derry Donegal Down Dublin Fermanagh Galway Kerry Kildare Kilkenny Laois Leitrim Limerick Longford Louth Mayo Meath Monaghan Offaly Roscommon Sligo Tipperary Tyrone Waterford Westmeath Wexford Wicklow".split(" ").concat("County Londonderry", "Londonderry"));

// Place-name endings, asked at most once each per trip
const ENDINGS = [
  [/by$/i, "“by”", "Which people gave us place names ending in “by”? Romans, Vikings or Normans?", "The Vikings", "In Old Norse it meant a farm or a village."],
  [/thorpe$/i, "“thorpe”", "Which language gave us place names ending in “thorpe”? Old Norse, Latin or French?", "Old Norse", "A thorpe was a small farm or settlement, often an offshoot of a bigger one."],
  [/(chester|caster|cester)$/i, "“chester”", "Place names ending in “chester”, “caster” or “cester” usually mark the site of what? A Roman fort, a market or a church?", "A Roman fort", "It comes from the Latin castra, meaning a camp."],
  [/^aber/i, "“Aber”", "In Welsh and Scottish place names, what does “Aber” mean? A river mouth, a hill or a castle?", "A river mouth", "Or the place where two rivers meet."],
  [/^llan/i, "“Llan”", "In Welsh place names, what does “Llan” mean? A church or holy enclosure, a lake, or a bridge?", "A church or holy enclosure", "It's usually followed by the name of a saint."],
  [/^inver/i, "“Inver”", "In Scottish place names, what does “Inver” mean? The mouth of a river, a valley or a fort?", "The mouth of a river", "It's from the Gaelic inbhir."],
  [/^kil/i, "“Kil”", "In Irish and Scottish place names, what does “Kil” usually mean? A church, a hill or a well?", "A church", "From the Gaelic cill, a monk's cell or church."],
  [/(bury|borough|burgh)$/i, "“bury”", "Place names ending in “bury”, “borough” or “burgh” started out as what? A fortified place, a farm or a ford?", "A fortified place", "From the Old English burh."],
  [/ford$/i, "“ford”", "What would you have found at a place whose name ends in “ford”? A shallow river crossing, a fort or a farm?", "A shallow river crossing", "Somewhere you could wade, or drive cattle, across."],
  [/(wick|wich)$/i, "“wick”", "Place names ending in “wick” or “wich” often marked what in Anglo-Saxon times? A trading place or farm, a church or a battle?", "A trading place or farm", "Often a dairy farm, or somewhere salt was made."],
  [/^pen/i, "“Pen”", "In Welsh and Cornish place names, what does “Pen” mean? Head or top, river or church?", "Head or top", "Usually the top of a hill."],
  [/^tre/i, "“Tre”", "In Cornish and Welsh place names, what does “Tre” mean? A homestead, a tree or a beach?", "A homestead", "There's an old saying: by Tre, Pol and Pen you shall know the Cornishmen."],
];

// Spotting games for the car: hands-free, and good with children
const SPOT_GAMES = ["a yellow car", "a tractor", "a horse", "a church spire", "a wind turbine", "a caravan", "a motorbike", "a police car", "some cows", "a field of sheep", "a pub sign", "a bridge over the road", "a red lorry", "a lorry with someone's name on the front", "a double-decker bus", "a car towing a trailer", "a horsebox", "a car from another country", "a car the same colour as ours", "a camper van", "bikes on the back of a car", "a convertible with the roof down", "a dog in another car", "a road sign with an animal on it", "a brown tourist sign", "a fire engine", "an ambulance", "a postbox", "a canal or river", "a church tower", "a castle or a ruin", "a number plate with a 7 in it", "a number plate with your initials in it", "a pink car", "a white van", "a petrol station", "a bird of prey hovering", "a level crossing", "a sign for a town beginning with B", "a sign for somewhere more than 100 miles away", "a flag", "a hot air balloon or a plane", "a car with a roof box", "an electric car charging", "a sign with a number bigger than 50"];
const SPOT_INTRO = ["Spotting game", "Eyes peeled", "First to spot it"];
// You can't see these in the dark
const DAY_ONLY = new Set(["a tractor", "a horse", "some cows", "a field of sheep", "a church spire", "a church tower", "a castle or a ruin", "a bird of prey hovering", "a hot air balloon or a plane", "a pink car", "a yellow car", "a red lorry", "a car the same colour as ours", "a dog in another car", "a convertible with the roof down", "a canal or river", "a flag", "a number plate with a 7 in it", "a number plate with your initials in it", "a pub sign", "a postbox"]);
const SPOT_NIGHT = ["a car with only one headlight working", "a lit-up petrol station", "a plane's flashing lights", "the Moon", "a lorry with lights all along its side", "a lit-up church or castle", "a car with its fog lights on", "a sign lit up in neon", "flashing blue lights", "a lit-up bridge", "a wind turbine's red light", "a street with orange street lights"];
const SPOT_XMAS = ["a house covered in Christmas lights", "a Christmas tree in a window", "a lit-up blow-up Santa or snowman", "a lorry with Christmas lights"];
const SPOT_XMAS_DAY = ["a wreath on a front door", "someone wearing a Santa hat", "a reindeer decoration in a garden", "a car with antlers or a red nose"];
const isDark = (d = new Date()) => { const h = d.getHours() + d.getMinutes() / 60, m = d.getMonth(); const set = [16.2, 17, 18, 19.8, 20.6, 21.3, 21.3, 20.6, 19.5, 18.3, 16.5, 16][m], rise = [8.1, 7.4, 6.4, 6.3, 5.3, 4.7, 4.9, 5.6, 6.5, 7.3, 7.2, 8][m]; return h < rise || h > set + .5; };

// An eighth field of 0 marks a place question as too grim for children (executions, shipwrecks)
const SPOTS = PLACES.map(([place, lat, lon, r, q, a, more, kids]) => ({ id: "p" + place + q.slice(0, 24), place, lat, lon, r, q, a, more, kids: kids !== 0 }));
const BORN = PEOPLE.map(([name, what, year, town, lat, lon, fame]) => ({ id: "b" + name, name, what, year, town, lat, lon, fame }));
const QUIZ = (() => { const seen = new Set(); return [...GENERAL.map(g => [g[0], g[1], g[2], 1]), ...TRIVIA].filter(q => { const k = q[0].slice(0, 110).toLowerCase(); return !seen.has(k) && seen.add(k); }); })();

// How much a candidate should count, given where it is relative to the car's direction of travel
function aheadWeight(ctx, lat, lon) {
  if (!ctx.mv) return 1;
  const d = miles(ctx.lat, ctx.lon, lat, lon);
  if (d < 1.5) return 1.1;
  const t = Math.abs(turn(ctx.mv.head, bearing(ctx.lat, ctx.lon, lat, lon)));
  return t < 50 ? 1.4 : t < 100 ? 1 : .35;
}
function comingUp(ctx, lat, lon) {
  if (!ctx.mv) return "";
  const d = miles(ctx.lat, ctx.lon, lat, lon);
  if (d < 1.5) return "";
  const t = turn(ctx.mv.head, bearing(ctx.lat, ctx.lon, lat, lon));
  if (Math.abs(t) < 25) return "Coming up ahead";
  if (Math.abs(t) < 110) return t < 0 ? "Off to the left" : "Off to the right";
  return "";
}

const KID_JOBS = /singer|actor|actress|footballer|author|writer|presenter|comedian|musician|racing driver|athlete|cricketer|tennis|boxer|novelist|illustrator|swimmer|cyclist|rapper|youtuber|chef|band/i;

const keyWords = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 3 && !["castle", "abbey", "cathedral", "house", "park", "palace", "church", "bridge", "services", "saint"].includes(w));
const givesAway = (place, answer) => { const a = keyWords(answer); return keyWords(place).some(w => a.includes(w)); };

// Each maker takes a context and returns a question, or null if it has nothing new here.
// ctx: {lat, lon, mv: {head, speed} or null, st, r, kids}
const MAKERS = {
  place: [3, "brown", ctx => {
    let best = null, s = 0;
    for (const q of SPOTS) {
      if (ctx.st.asked.has(q.id) || (ctx.kids && !q.kids)) continue;
      const d = miles(ctx.lat, ctx.lon, q.lat, q.lon);
      if (d > q.r) continue;
      const v = (1.2 - d / q.r) * aheadWeight(ctx, q.lat, q.lon);
      if (v > s) { s = v; best = q; }
    }
    if (!best) return null;
    const cu = comingUp(ctx, best.lat, best.lon);
    // The sign is read out first, so don't let it give the answer away ("Windermere. What's England's largest lake?")
    const label = givesAway(best.place, best.a) ? "Nearby" : best.place;
    return { ...best, place: cu ? `${label}, ${cu.toLowerCase()}` : label, look: best.place };
  }],
  person: [4, "green", ctx => {
    for (const r of [6, 14, 25]) {
      let best = null, s = 0;
      for (const p of BORN) {
        if (ctx.st.asked.has(p.id) || p.fame < (p.year < 1900 ? 60 : 40) || givesAway(p.town, p.name)) continue; // skip the obscure, and Peter Green from Bethnal Green
        if (ctx.kids && !(p.fame >= 150 || (p.fame >= 70 && p.year >= 1960 && KID_JOBS.test(p.what)))) continue; // children know pop stars and footballers, not physicists
        const d = miles(ctx.lat, ctx.lon, p.lat, p.lon);
        if (d > r) continue;
        const v = (.6 + Math.min(p.fame, 130) / 100) * (1.3 - d / r) * aheadWeight(ctx, p.lat, p.lon);
        if (v > s) { s = v; best = p; }
      }
      if (best) {
        const ini = best.name.split(/[ -]/).filter(w => /^[A-ZÀ-Þ]/.test(w)).map(w => w[0]).join(" ");
        const an = /^[aeiou]/i.test(best.what) ? "an" : "a";
        const at = /^Isle of /.test(best.town) ? "on the " + best.town : /^City of /.test(best.town) ? "in the " + best.town : "in " + best.town;
        const q = ctx.r() < .5 ? `Which ${best.what} was born ${at} in ${best.year}? Their initials are ${ini}.`
          : `Born ${at} in ${best.year}: ${an} ${best.what}, with the initials ${ini}. Who is it?`;
        return { id: best.id, place: best.town, q, a: best.name, more: "", look: best.name };
      }
    }
    return null;
  }],
  size: [2, "green", ctx => {
    const t = within(TOWNS, ctx.lat, ctx.lon, 18).slice(0, 14);
    for (let i = 0; i < 25 && t.length > 1; i++) {
      const a = any(t, ctx.r), b = any(t, ctx.r), k = a[3] / b[3], id = "s" + [a[0], b[0]].sort().join("/");
      if (a === b || k < 1.4 || k > 7 || ctx.st.asked.has(id) || a[0].includes(b[0]) || b[0].includes(a[0])) continue; // not "Bletchley or Bletchley and Fenny Stratford"
      ctx.st.asked.add("g" + a[0]); ctx.st.asked.add("g" + b[0]); // this gives their populations away, so don't ask for a guess later
      return { id, place: "Around here", q: `Which has more people, ${two(a[0], b[0], ctx.r)}?`, a: a[0], more: `About ${roundPeople(a[3])}, against ${roundPeople(b[3])}.` };
    }
    return null;
  }],
  popguess: [1, "green", ctx => {
    const t = within(TOWNS, ctx.lat, ctx.lon, 12).filter(t => t[3] >= 40000 && !ctx.st.asked.has("g" + t[0]));
    if (!t.length || ctx.kids) return null;
    const a = t[0];
    return { id: "g" + a[0], place: a[0], q: `Closest guess wins: roughly how many people live in ${a[0]}?`, a: `About ${roundPeople(a[3])}`, more: "" };
  }],
  closest: [1.5, "green", ctx => {
    // Skip the town we're actually in: that would be too easy
    const t = within(TOWNS, ctx.lat, ctx.lon, 30).filter(t => t[5] >= 15 && miles(ctx.lat, ctx.lon, t[1], t[2]) > 2);
    if (t.length < 6) return null;
    const near = t.slice(0, 3).find(x => !ctx.st.asked.has("c" + x[0]));
    if (!near) return null;
    const dn = miles(ctx.lat, ctx.lon, near[1], near[2]);
    const far = t.filter(x => miles(ctx.lat, ctx.lon, x[1], x[2]) > dn * 1.8 + 4);
    if (far.length < 2) return null;
    const [b, c] = shuffle(far, ctx.r);
    return { id: "c" + near[0], place: "Around here", q: `Which of these is closest to us right now? ${three(near[0], b[0], c[0], ctx.r)}?`, a: near[0], more: `It's about ${roundMiles(Math.max(1, dn))} ${dn < 1.5 ? "mile" : "miles"} away.` };
  }],
  nearer: [1.1, "blue", ctx => {
    const list = ctx.kids || ctx.r() < .5 ? homeCities(ctx) : CITIES; // "Vienna or Prague?" is too hard from Lancashire, and fine now and then
    for (let i = 0; i < 40; i++) {
      const a = any(list, ctx.r), b = any(list, ctx.r), x = globe(ctx.lat, ctx.lon, a[1], a[2]), y = globe(ctx.lat, ctx.lon, b[1], b[2]), id = "n" + [a[0], b[0]].sort().join("/");
      if (a === b || x < 25 || y / x < 1.12 || y / x > 2.2 || ctx.st.asked.has(id)) continue;
      return { id, place: "Right now", q: `Which is closer to us right now, ${two(a[0], b[0], ctx.r)}?`, a: a[0], more: `${roundMiles(x)} miles in a straight line, against ${roundMiles(y)}.` };
    }
    return null;
  }],
  far: [.7, "blue", ctx => {
    for (let i = 0; i < 30; i++) {
      const a = any(CITIES, ctx.r), x = globe(ctx.lat, ctx.lon, a[1], a[2]), id = "f" + a[0];
      if (x < 25 || ctx.st.asked.has(id)) continue;
      return { id, place: "Right now", q: `Closest guess wins: how many miles is it from here to ${a[0]}, in a straight line?`, a: `${roundMiles(x)} miles`, more: "" };
    }
    return null;
  }],
  way: [.8, "blue", ctx => {
    for (let i = 0; i < 30; i++) {
      const a = any(homeCities(ctx).concat(CITIES.slice(30, 45)), ctx.r), x = globe(ctx.lat, ctx.lon, a[1], a[2]), b = bearing(ctx.lat, ctx.lon, a[1], a[2]);
      const k = Math.round(b / 90) % 4, off = Math.abs(turn(k * 90, b)), id = "w" + a[0]; // each city once a trip
      if (x < 15 || off > 25 || ctx.st.asked.has(id)) continue;
      return { id, place: "Right now", q: `Is ${a[0]} north, south, east or west of here?`, a: ["North", "East", "South", "West"][k], more: `It's ${roundMiles(x)} miles away.` };
    }
    return null;
  }],
  pointing: [.5, "blue", ctx => {
    if (!ctx.mv || ctx.mv.speed < 15) return null;
    for (let i = 0; i < 20; i++) {
      const a = any(homeCities(ctx), ctx.r), x = globe(ctx.lat, ctx.lon, a[1], a[2]), t = turn(ctx.mv.head, bearing(ctx.lat, ctx.lon, a[1], a[2])), id = "x" + a[0];
      if (x < 20 || ctx.st.asked.has(id)) continue;
      const side = Math.abs(t) < 35 ? "Straight ahead" : Math.abs(t) > 145 ? "Behind us" : t < 0 ? "To our left" : "To our right";
      return { id, place: "Right now", q: `Without looking: is ${a[0]} straight ahead, behind us, to our left or to our right?`, a: side, more: `It's ${roundMiles(x)} miles away.` };
    }
    return null;
  }],
  ahead: [.8, "blue", ctx => {
    // Which town is in front of us? Decoys are behind or well off to the side, at a similar distance
    if (!ctx.mv || ctx.mv.speed < 20) return null;
    const t = within(TOWNS, ctx.lat, ctx.lon, 30).filter(t => t[5] >= 20).map(t => [t, miles(ctx.lat, ctx.lon, t[1], t[2]), Math.abs(turn(ctx.mv.head, bearing(ctx.lat, ctx.lon, t[1], t[2])))]).filter(x => x[1] > 6);
    const front = t.filter(x => x[2] < 20 && !ctx.st.asked.has("A" + x[0][0]));
    if (!front.length) return null;
    const [a, d] = front[0], back = shuffle(t.filter(x => x[2] > 110 && x[1] > d * .5 && x[1] < d * 2), ctx.r);
    if (back.length < 2) return null;
    return { id: "A" + a[0], look: a[0], place: "Right now", q: `Which of these is ahead of us, roughly the way we're going? ${three(a[0], back[0][0][0], back[1][0][0], ctx.r)}?`, a: a[0], more: `It's about ${roundMiles(d)} miles away as the crow flies. The other two are behind us.` };
  }],
  county: [1.2, "green", ctx => {
    if (ctx.kids) return null; // too dry for children
    const t = within(TOWNS, ctx.lat, ctx.lon, 60).filter(t => t[4]);
    const near = t.slice(0, 12).filter(t => !ctx.st.asked.has("k" + t[0]) && !t[4].includes(t[0]));
    if (!near.length) return null;
    // Decoys from the same side of the Irish Sea
    const a = any(near, ctx.r), o = uniq(t.map(x => x[4])).filter(c => c !== a[4] && IRISH.has(c) === IRISH.has(a[4])).slice(0, 5);
    if (o.length < 2) return null;
    const b = any(o, ctx.r), c = any(o.filter(x => x !== b), ctx.r);
    // In Ireland the counties are still the counties; in Britain many have changed, so say "historic"
    return { id: "k" + a[0], look: a[0], place: a[0], q: `Which ${IRISH.has(a[4]) ? "" : "historic "}county is ${a[0]} in? ${three(a[4], b, c, ctx.r)}?`, a: a[4], more: "" };
  }],
  river: [2, "green", ctx => {
    const a = within(RIVERS, ctx.lat, ctx.lon, 12).find(x => !ctx.st.asked.has("r" + x[0]) && !givesAway(x[0], x[3])); // not "Which river runs through Newcastle upon Tyne?"
    if (!a) return null;
    const o = uniq(within(RIVERS, ctx.lat, ctx.lon, 200).map(x => x[3])).filter(x => x !== a[3]).slice(0, 6);
    if (o.length < 2) return null;
    const b = any(o, ctx.r), c = any(o.filter(x => x !== b), ctx.r);
    return { id: "r" + a[0], look: a[0], place: a[0], q: `Which river runs through ${a[0]}? ${three(a[3], b, c, ctx.r)}?`, a: a[3], more: "" };
  }],
  spot: [.4, "amber", ctx => {
    if (!ctx.mv || ctx.mv.speed < 8) return null;
    // What you can actually see: night ones after dark, Christmas ones in December
    const dark = ctx.dark ?? isDark(), pool = [...(dark ? SPOT_GAMES.filter(x => !DAY_ONLY.has(x)).concat(SPOT_NIGHT) : SPOT_GAMES), ...(inSeason() ? (dark ? SPOT_XMAS : SPOT_XMAS.concat(SPOT_XMAS_DAY)) : [])];
    const left = pool.filter(x => !ctx.st.asked.has("y" + x));
    if (!left.length) return null;
    const x = any(left, ctx.r);
    return { id: "y" + x, place: any(SPOT_INTRO, ctx.r), q: `First to spot ${x} wins. Go!`, a: "Time's up", more: "Did anyone spot it?", think: 30 };
  }],
  ground: [2, "green", ctx => {
    const a = within(GROUNDS, ctx.lat, ctx.lon, 12, 2).find(x => !ctx.st.asked.has("F" + x[0]) && !givesAway(x[1], x[0])); // not "Who plays at the Cardiff City Stadium?"
    return a && { id: "F" + a[0], look: a[1], place: "Football nearby", q: `Which football club plays at ${a[1]}?`, a: a[0], more: "" };
  }],
  name: [1.2, "green", ctx => {
    for (const t of within(TOWNS, ctx.lat, ctx.lon, 10)) {
      const e = ENDINGS.find(e => e[0].test(t[0]) && !ctx.st.asked.has("e" + e[1]));
      if (!e) continue;
      // Name the ending the town really has: Lancaster ends in "caster", not "chester"
      const bit = t[0].match(e[0])[0], said = e[0].source.startsWith("^") ? `starts with “${bit[0].toUpperCase() + bit.slice(1).toLowerCase()}”` : `ends in “${bit.toLowerCase()}”`;
      if (e) return { id: "e" + e[1], place: t[0], q: `The name ${t[0]} ${said}. ${e[2]}`, a: e[3], more: e[4] };
    }
    return null;
  }],
  higher: [.7, "brown", ctx => {
    if (typeof HILLS === "undefined") return null;
    const h = within(HILLS, ctx.lat, ctx.lon, 45);
    for (let i = 0; i < 20 && h.length > 1; i++) {
      const a = any(h, ctx.r), b = any(h, ctx.r), id = "h" + [a[0], b[0]].sort().join("/");
      if (a === b || Math.abs(a[3] - b[3]) < 40 || ctx.st.asked.has(id)) continue;
      const [hi, lo] = a[3] > b[3] ? [a, b] : [b, a];
      return { id, look: hi[0], place: "Hills nearby", q: `Which is higher, ${two(a[0], b[0], ctx.r)}?`, a: hi[0], more: `${hi[3].toLocaleString("en-GB")} metres, against ${lo[3].toLocaleString("en-GB")}.` };
    }
    return null;
  }],
  sight: [1.5, "brown", ctx => {
    if (typeof SIGHTS === "undefined") return null;
    const s = within(SIGHTS, ctx.lat, ctx.lon, 25);
    const near = s.slice(0, 2).find(x => !ctx.st.asked.has("v" + x[0]));
    if (!near || s.length < 4) return null;
    const dn = miles(ctx.lat, ctx.lon, near[1], near[2]);
    const far = s.filter(x => x !== near && miles(ctx.lat, ctx.lon, x[1], x[2]) > dn * 1.8 + 3);
    if (far.length < 2) return null;
    const [b, c] = shuffle(far, ctx.r);
    return { id: "v" + near[0], look: near[0], place: "Landmarks", q: `Which of these is closest to us? ${three(near[0], b[0], c[0], ctx.r)}?`, a: near[0], more: `It's about ${roundMiles(Math.max(1, dn))} ${dn < 1.5 ? "mile" : "miles"} away${near[3] ? ": " + near[3] : ""}.` };
  }],
};

// A name worth looking up, for the recent answers list: "Pete Townshend", but not "Seven" or "False"
function lookFor(a) {
  if (!/^[A-Z]/.test(a) || /^(True|False|Yes|No|It|They|There|That|About|Neither|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve)\b/.test(a) || a.length > 40) return "";
  return a.replace(/^(The|A|An) /, "");
}
function inSeason(d = new Date()) { return (d.getMonth() === 11 && d.getDate() >= 1) || (d.getMonth() === 0 && d.getDate() <= 6); }
function general(st, kids) {
  // In December and early January, about one general question in four is from the Christmas round
  if (typeof XMAS !== "undefined" && inSeason() && st.rand() < .25) {
    const left = XMAS.filter(x => (kids ? x[3] : x[3] !== 2) && !st.asked.has("x" + x[0].slice(0, 60)));
    if (left.length) { const x = any(left, st.rand); return { id: "x" + x[0].slice(0, 60), place: "Christmas round", q: x[0], a: x[1], more: x[2], type: "general", colour: "green", look: lookFor(x[1]) }; }
  }
  if (!st.pool || !st.pool.length) {
    // The fourth field: 1 suits children too, 2 is only for children (too easy for a car full of adults)
    const fits = q => kids ? q[3] : q[3] !== 2;
    let g = QUIZ.map((q, i) => i).filter(i => fits(QUIZ[i]) && !st.asked.has("t" + QUIZ[i][0].slice(0, 110)));
    if (g.length < 20) { for (const k of [...st.asked]) if (k[0] === "t") st.asked.delete(k); g = QUIZ.map((q, i) => i).filter(i => fits(QUIZ[i])); }
    st.pool = shuffle(g, st.rand);
  }
  const q = QUIZ[st.pool.pop()];
  return { id: "t" + q[0].slice(0, 110), place: "General knowledge", q: q[0], a: q[1], more: q[2], type: "general", colour: "white", look: lookFor(q[1]) };
}

// Always returns a question. About two in three are about where you are, never the same kind twice running.
function pick(lat, lon, st, opts = {}) {
  const ctx = { lat, lon, mv: opts.mv || null, st, r: st.rand, kids: !!opts.kids, dark: opts.dark };
  let q = null;
  if (lat != null && (st.local < 2 || st.rand() < .2)) {
    // Never the same kind twice running; kinds asked in the last few questions are less likely
    const DIST = ["nearer", "far", "way", "pointing", "ahead"], distRecent = st.recent.slice(-3).some(k => DIST.includes(k));
    // Each kind waits a few questions before it can come up again
    const GAP = { spot: ctx.kids ? 6 : 12, higher: 10, popguess: 8, name: 5, sight: 4 };
    // The plainer kinds wear out faster over a long trip
    const TIRE = { higher: 5, size: 6, county: 6, nearer: 8 };
    const kinds = Object.entries(MAKERS).filter(([k]) => (st.n || 0) - (st.last[k] ?? -99) >= (GAP[k] || 3) && !(distRecent && DIST.includes(k)))
      .map(([k, [w, colour, f]]) => [-Math.log(st.rand()) / (w * (k === "spot" && ctx.kids ? 3 : 1) * (st.recent.includes(k) ? .3 : 1) / (1 + (st.count[k] || 0) / (TIRE[k] || 10))), k, colour, f]).sort((a, b) => a[0] - b[0]);
    for (const [, k, colour, f] of kinds) { q = f(ctx); if (q) { q = { ...q, type: k, colour }; break; } }
  }
  if (q) { st.local++; st.count[q.type] = (st.count[q.type] || 0) + 1; st.last[q.type] = st.n || 0; } else { q = general(st, ctx.kids); st.local = 0; }
  st.recent = [...st.recent, q.type].slice(-4); st.n = (st.n || 0) + 1;
  st.asked.add(q.id);
  return q;
}
const newState = (asked = new Set(), rand = Math.random) => ({ asked, local: 0, recent: [], count: {}, last: {}, n: 0, pool: null, rand });

// Speech helpers (no browser needed, so they can be tested)
// Split only at a full stop followed by a space, and keep short bits together,
// so "1.2 million", "J. R. R. Tolkien" and "St. Ives" are spoken in one go
const chunks = t => {
  const out = [];
  const split = String(t).replace(/(\S*?)([.!?]+["'’”]?)\s+/g, (m, w, p) => p === "." && /^(St|Mr|Mrs|Ms|Dr|Mt|No|[A-Z])$/.test(w) ? m : w + p + "\n");
  for (const p of split.split("\n")) {
    if (out.length && out[out.length - 1].length < 25) out[out.length - 1] += " " + p; else if (p.trim()) out.push(p.trim());
  }
  return out.length ? out : [String(t)];
};

// The answer as it is spoken
function answerLine(q, r = Math.random) {
  if (/^(True|False)$/.test(q.a)) return `That's ${q.a.toLowerCase()}.`;
  if (q.type === "spot") return "Time's up.";
  if (/^(It|They|There|That|The answer)\b/.test(q.a)) return q.a.replace(/[.!]?$/, ".");
  const lead = ["The answer is", "It's", "Answer:"][Math.floor(r() * 3)];
  const a = lead === "Answer:" ? q.a : q.a.replace(/^(A|An|The|About) /, w => w.toLowerCase()); // "It's the poinsettia", not "It's The poinsettia"
  return `${lead} ${a}${/[.!?]$/.test(a) ? "" : "."}`;
}

if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  const fast = window.QUIZ_FAST || 1;
  const wait = ms => new Promise(r => setTimeout(r, ms * fast));
  let run = 0, st, here = null, track = [], watch = null, lock = null, paused = false, skip = null, current = null, history = [];

  // Settings, remembered on this phone
  const DEF = { gap: 0, think: 8, who: "all", rate: 1, voice: "", car: 0 };
  let cfg = { ...DEF };
  try { cfg = { ...DEF, ...JSON.parse(localStorage.getItem("cfg") || "{}") }; } catch (e) {}
  const saveCfg = () => { try { localStorage.setItem("cfg", JSON.stringify(cfg)); } catch (e) {} };
  const loadAsked = () => { try { return new Set(JSON.parse(localStorage.getItem("asked") || "[]").slice(-6000)); } catch (e) { return new Set(); } };
  const saveAsked = s => { try { localStorage.setItem("asked", JSON.stringify([...s].filter(k => k[0] !== "y").slice(-6000))); } catch (e) {} }; // spotting games can come back next trip

  // Speech. Long text is spoken a sentence at a time, because some browsers cut off long speeches.
  const synth = window.speechSynthesis;
  let voices = [];
  function loadVoices() {
    voices = (synth?.getVoices() || []).filter(v => /^en/i.test(v.lang));
    const sel = $("voice"); if (!sel) return;
    const best = pickVoice();
    sel.replaceChildren(...[["", "Best available" + (best ? ` (${best.name})` : "")], ...voices.sort((a, b) => (b.lang === "en-GB") - (a.lang === "en-GB")).map(v => [v.name, `${v.name} (${v.lang})`])].map(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; return o; }));
    sel.value = voices.some(v => v.name === cfg.voice) ? cfg.voice : "";
  }
  function pickVoice() {
    if (cfg.voice) { const v = voices.find(v => v.name === cfg.voice); if (v) return v; }
    const gb = voices.filter(v => /^en[-_]GB/i.test(v.lang));
    return gb.find(v => /premium|enhanced|natural|neural/i.test(v.name)) || gb.find(v => /google|siri|daniel|serena|kate|arthur|martha/i.test(v.name)) || gb[0] || voices.find(v => /^en/i.test(v.lang)) || null;
  }
  if (synth) { loadVoices(); synth.addEventListener?.("voiceschanged", loadVoices); }
  let mute = 0; // utterances in a row that never started: the phone may have no voice installed
  function sayOne(t, id) {
    const guess = 700 + t.length * 70 / cfg.rate;
    if (!synth) return wait(guess);
    if (!voices.length) loadVoices(); // Safari doesn't always say when its voices arrive
    return new Promise(res => {
      const u = new SpeechSynthesisUtterance(t), v = pickVoice();
      u.lang = v?.lang || "en-GB"; if (v) u.voice = v; u.rate = .97 * cfg.rate;
      let started = false, done = false; const end = () => { if (!done) { done = true; res(); } };
      window._u = u; // keep a reference, or some browsers drop it mid-sentence
      u.onstart = () => { started = true; mute = 0; $("novoice").hidden = true; }; u.onend = end; u.onerror = () => started ? end() : setTimeout(end, guess * fast);
      // If speech gets stuck (Safari sometimes does), clear the queue, or everything after it waits silently
      setTimeout(() => { if (!started && !paused && !done) { if (++mute >= 3) $("novoice").hidden = false; hush(); end(); } }, (guess + 2500) * fast);
      setTimeout(() => { if (!done) { hush(); end(); } }, guess * 3 * fast);
      synth.speak(u);
    });
  }
  // Stops early on skip, repeat or stop. If the screen locks mid-sentence, waits, then says that sentence again.
  let again = false, pauses = 0;
  async function say(t, id = run) {
    const cs = chunks(t);
    for (let i = 0; i < cs.length; i++) {
      while (paused && id === run) await wait(300);
      if (id !== run || skip?.hit || again) return;
      const p = pauses; await sayOne(cs[i], id);
      if (pauses !== p) i--;
    }
  }
  // Say something, starting again from the top whenever Repeat is pressed
  async function sayAll(t, id) { do { again = false; await say(t, id); } while (again && id === run && !skip?.hit); }
  function hush() { try { synth?.cancel(); } catch (e) {} }

  // A soft two-note chime when time's up
  let actx = null;
  function chime() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime;
      [[660, 0], [880, .16]].forEach(([f, dt]) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = "sine"; o.frequency.value = f; o.connect(g); g.connect(actx.destination);
        g.gain.setValueAtTime(0, t0 + dt); g.gain.linearRampToValueAtTime(.18, t0 + dt + .02); g.gain.exponentialRampToValueAtTime(.001, t0 + dt + .5);
        o.start(t0 + dt); o.stop(t0 + dt + .55);
      });
    } catch (e) {}
  }

  const COLOURS = { brown: "Landmark", green: "Around here", blue: "Right now", white: "General knowledge" };
  // asked: the question, shown small above the answer so a passenger glancing over knows what it was
  function show(kind, top, big, small = "", phase = "", asked = "") {
    document.body.dataset.sign = kind; document.body.dataset.phase = phase;
    $("place").textContent = top; $("big").textContent = big; $("extra").textContent = small;
    $("asked").textContent = asked; $("asked").hidden = !asked;
    $("phase").dataset.n = st?.n ?? "";
  }
  function addHistory(q) {
    history.unshift(q); history = history.slice(0, 30);
    $("history").hidden = false;
    $("histList").replaceChildren(...history.map(h => {
      const li = document.createElement("li"), q = document.createElement("span"), a = document.createElement("b");
      q.textContent = h.q; a.textContent = h.a; li.append(q, a);
      if (h.look) { const l = document.createElement("a"); l.href = "https://en.wikipedia.org/wiki/Special:Search?search=" + encodeURIComponent(h.look); l.textContent = "Look it up"; l.target = "_blank"; l.rel = "noopener"; li.append(l); }
      return li;
    }));
  }
  let stage = "";
  async function ask(q, id) {
    current = q; skip = { hit: false }; again = false;
    const intro = q.type === "general" ? "" : q.place.replace(/,.*$/, "") + ". ";
    show(q.colour, q.place, q.q, "", "q"); carShow(q.q, q.place);
    stage = "question"; await sayAll(intro + q.q, id); if (id !== run) return;
    if (!skip.hit) {
      // Thinking time. It stands still while the screen is locked, and Repeat reads the question again and restarts it.
      const t = (q.think || cfg.think) * 1000, el = $("bar");
      const anim = () => el.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: t * fast, fill: "forwards" });
      let bar = anim(); stage = "think";
      for (let left = t; left > 0 && !skip.hit && id === run;) {
        if (again) { bar.cancel(); stage = "question"; await sayAll(q.q, id); stage = "think"; bar = anim(); left = t; continue; }
        if (paused) { bar.pause(); await wait(250); continue; }
        if (bar.playState === "paused") bar.play();
        await wait(250); left -= 250;
      }
      bar.cancel(); if (id !== run) return;
      if (!skip.hit) chime();
    }
    skip.hit = false;
    show(q.colour, q.place, q.a, q.more, "a", q.type === "spot" ? "" : q.q); carShow("Answer: " + q.a, q.place);
    if (q.type !== "spot") addHistory(q);
    stage = "answer"; await sayAll(answerLine(q, st.rand) + (q.more ? " " + q.more : ""), id);
    stage = "after";
  }

  // Optional: let the car's own buttons skip and repeat, and show the question on the car's screen.
  // This plays silent audio, so it pauses music or podcasts on the same phone.
  let carAudio = null;
  function silentWav(sec = 10, rate = 8000) {
    const n = sec * rate, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, "data"); v.setUint32(40, n, true);
    for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
    return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
  }
  function carStart() {
    if (!cfg.car || !("mediaSession" in navigator)) return;
    try {
      carAudio = carAudio || Object.assign(new Audio(silentWav()), { loop: true });
      carAudio.play().catch(() => {});
      const ms = navigator.mediaSession;
      ms.setActionHandler("nexttrack", () => $("skip").click());
      ms.setActionHandler("previoustrack", () => $("repeat").click());
      ms.setActionHandler("pause", () => { $("stop").click(); });
      ms.setActionHandler("stop", () => { $("stop").click(); });
      ms.playbackState = "playing";
    } catch (e) {}
  }
  function carShow(title, artist) {
    if (!carAudio || !("mediaSession" in navigator)) return;
    try { navigator.mediaSession.metadata = new MediaMetadata({ title: title.slice(0, 120), artist, album: "Car Quiz" }); } catch (e) {}
  }
  function carStop() { try { carAudio?.pause(); if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "none"; } catch (e) {} }

  async function keepAwake() { try { lock = await navigator.wakeLock?.request("screen"); } catch (e) {} }
  // iPhones and many Androids stop speaking when the screen locks or the page is hidden, so pause, and pick up again on return
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { if (!$("stop").hidden) { paused = true; pauses++; hush(); } }
    else if (paused) { paused = false; keepAwake(); try { synth?.resume(); } catch (e) {} } // Chrome on Android can leave speech stuck in a paused state
  });

  function begin(asked) {
    hush(); here = null; track = []; st = newState(asked);
    document.body.classList.add("driving");
    for (const id of ["start", "sim", "settings"]) $(id).hidden = true;
    for (const id of ["stop", "repeat", "skip"]) $(id).hidden = false;
    // Unlock audio from the button press
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) {}
    carStart();
    return ++run;
  }
  function halt(top = "Car Quiz", big = "Stopped", small = "Press start to play again.") {
    run++; hush(); paused = false;
    if (watch != null) navigator.geolocation.clearWatch(watch); watch = null;
    lock?.release().catch(() => {}); lock = null; carStop();
    document.body.classList.remove("driving");
    for (const id of ["start", "sim", "settings"]) $(id).hidden = false;
    for (const id of ["stop", "repeat", "skip"]) $(id).hidden = true;
    show("blue", top, big, small);
  }
  $("stop").onclick = () => halt("Car Quiz", "Stopped", st?.n ? `${st.n} question${st.n === 1 ? "" : "s"} this trip. Press start to carry on.` : "Press start to play again.");
  $("skip").onclick = () => { if (skip) skip.hit = true; hush(); };
  // Repeat: mid-question or mid-answer it starts that again; in thinking time it reads the question and restarts the clock;
  // between questions it reads the last answer again, and the next question waits for it
  let after = null;
  $("repeat").onclick = () => {
    if (!current) return;
    if (stage === "after") { hush(); after = say(answerLine(current, st.rand) + (current.more ? " " + current.more : ""), run); return; }
    again = true; hush();
  };

  // Direction of travel, from the last couple of fixes at least 80 metres apart
  function motion() {
    if (track.length < 2) return null;
    const a = track[0], b = track[track.length - 1];
    const d = miles(a[0], a[1], b[0], b[1]), hours = (b[2] - a[2]) / 3.6e6;
    if (d < .05 || hours <= 0 || d / hours > 160) return null; // no faster than a car can go
    return { head: bearing(a[0], a[1], b[0], b[1]), speed: d / hours };
  }
  function addFix(lat, lon, t, acc = 0) {
    if (acc > 3000) return; // a rough fix from wifi or a phone mast: wait for a better one
    // A sudden jump (a tunnel, a bad fix): start the track again rather than guess a direction from it
    if (here && miles(here[0], here[1], lat, lon) > Math.max(2, (t - here[2]) / 3.6e6 * 160)) track = [];
    here = [lat, lon, t];
    track.push(here);
    while (track.length > 2 && (miles(track[1][0], track[1][1], lat, lon) > .05 || t - track[0][2] > 9e4)) track.shift();
  }

  async function loop(id, where, label) {
    let n = 0;
    while (id === run) {
      if (paused) { await wait(500); continue; }
      const w = where();
      const q = pick(w ? w[0] : null, w ? w[1] : null, st, { mv: w ? w[2] : null, kids: cfg.who === "kids" });
      await ask(q, id); if (id !== run) return;
      if (label === "gps") saveAsked(st.asked);
      n++;
      await wait(3500);
      while (after) { const a = after; await a; if (after === a) after = null; }
      if (cfg.gap && id === run) { show(document.body.dataset.sign, "Car Quiz", "Next question soon", `${n} so far`); await wait(cfg.gap * 1000); }
      if (label === "sim" && w && w[3]) return;
    }
  }

  $("start").onclick = async () => {
    const id = begin(loadAsked());
    show("blue", "Car Quiz", "Off we go", "Finding out where you are…");
    const hello = say("Welcome to Car Quiz. Shout out your answers.", id); keepAwake();
    if (!navigator.geolocation) { await hello; show("white", "Car Quiz", "General knowledge only", "This browser can't tell where you are."); }
    else watch = navigator.geolocation.watchPosition(e => addFix(e.coords.latitude, e.coords.longitude, Date.now(), e.coords.accuracy),
      e => { if (e.code === 1 && id === run) halt("Location is off", "Allow location, then press start", "Look in your browser's settings for this site. Without it, there are only general knowledge questions."); },
      { enableHighAccuracy: true, maximumAge: 5000 });
    await hello;
    for (let i = 0; i < 20 && !here && id === run; i++) await wait(500);
    // Say where we are, so everyone knows it's working
    if (here && id === run) {
      const t = within(TOWNS, here[0], here[1], 8).find(t => t[5] >= 10);
      if (t) { const d = miles(here[0], here[1], t[1], t[2]); show("blue", "Car Quiz", d < 1.5 ? `In ${t[0]}` : `Near ${t[0]}`, "First question coming up"); await say(`${d < 1.5 ? "We're in" : "We're near"} ${t[0]}. Here's the first question.`, id); }
    }
    loop(id, () => here && Date.now() - here[2] < 3e5 ? [here[0], here[1], motion()] : null, "gps");
  };

  $("sim").onclick = async () => {
    const id = begin(new Set());
    const end = DEMO.at(-1)[2]; let m = 0;
    show("blue", "Pretend drive", "London to York", "The miles are sped up between questions.");
    await say("Let's pretend to drive from London to York.", id);
    loop(id, () => {
      m = Math.min(end, m + 5);
      const i = DEMO.findIndex(p => p[2] >= m), p = DEMO[Math.max(0, i)], prev = DEMO[Math.max(0, i - 2)];
      $("extra").textContent = `Mile ${Math.round(m)} of ${Math.round(end)}`;
      return [p[0], p[1], { head: bearing(prev[0], prev[1], p[0], p[1]), speed: 60 }, m >= end];
    }, "sim").then(async () => { if (id === run) { show("brown", "Pretend drive", "You've arrived in York"); await say("You've arrived in York. That's the end of the pretend drive.", id); if (id === run) halt("Pretend drive", "You've arrived in York", "Press start on a real journey to play properly."); } });
  };

  // Settings
  const bind = (id, key, num) => { const el = $(id); el.value = String(cfg[key]); el.onchange = () => { cfg[key] = num ? +el.value : el.value; saveCfg(); }; };
  bind("gap", "gap", 1); bind("think", "think", 1); bind("who", "who"); bind("rate", "rate", 1); bind("voice", "voice"); bind("car", "car", 1);
  $("test").onclick = () => { hush(); say("This is how the questions will sound. Which is the longest river in Britain?", run); };
  $("forget").onclick = () => { try { localStorage.removeItem("asked"); } catch (e) {} $("forget").textContent = "Done: questions can repeat now"; };
  // Share the link: the phone's share sheet where there is one, or copy it
  $("share").onclick = async () => {
    const url = "https://spectraldoge.github.io/car-quiz/", text = "A hands-free quiz about the places you drive past";
    try { if (navigator.share) { await navigator.share({ title: "Car Quiz", text, url }); return; } } catch (e) { if (e?.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); $("share").textContent = "Link copied"; } catch (e) { $("share").textContent = url; }
  };
  $("count").textContent = (QUIZ.length + SPOTS.length + BORN.length).toLocaleString("en-GB");

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(() => {});
}
if (typeof module !== "undefined") module.exports = { pick, newState, miles, QUIZ, SPOTS, BORN, MAKERS, chunks, answerLine, givesAway };
