// Quick checks of the parts that don't need a browser: node test/unit.js
const fs = require('fs'), assert = require('assert');
const X = new Function('module', ['questions', 'people', 'towns', 'extra', 'trivia', 'quiz'].map(f => fs.readFileSync(__dirname + '/../' + f + '.js', 'utf8')).join('\n') + ';return module.exports')({ exports: {} });
let n = 0; const ok = (name, f) => { f(); n++; };

ok('splits sentences but not numbers, initials or St.', () => {
  assert.deepStrictEqual(X.chunks('About 1.2 million.'), ['About 1.2 million.']);
  assert.deepStrictEqual(X.chunks('Who wrote it? J. R. R. Tolkien. He taught at Oxford for many years.'), ['Who wrote it? J. R. R. Tolkien.', 'He taught at Oxford for many years.']);
  assert.ok(X.chunks('Which has more people, St. Ives or Penzance? Think carefully, because it is close.')[0].includes('St. Ives or Penzance?'));
});
ok('answers are read naturally', () => {
  const one = () => 0;
  assert.strictEqual(X.answerLine({ a: 'True' }, one), "That's true.");
  assert.strictEqual(X.answerLine({ a: "It's crooked" }, one), "It's crooked.");
  assert.strictEqual(X.answerLine({ a: 'Time\'s up', type: 'spot' }, one), "Time's up.");
  assert.strictEqual(X.answerLine({ a: 'Italy' }, one), 'The answer is Italy.');
});
ok('every question is complete, and none repeats on a long drive', () => {
  let seed = 1; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const st = X.newState(new Set(), r), seen = new Set();
  for (let i = 0; i < 2000; i++) {
    const lat = 50.5 + r() * 5, lon = -4.5 + r() * 6;
    const q = X.pick(lat, lon, st, { mv: { head: r() * 360, speed: 50 } });
    for (const k of ['q', 'a', 'place', 'id']) assert.ok(typeof q[k] === 'string' && q[k] && !/undefined|NaN|null/.test(q[k]), k + ' in ' + JSON.stringify(q));
    assert.ok(!seen.has(q.id), 'repeat ' + q.id); seen.add(q.id);
  }
});
ok('works with no location at all', () => {
  const st = X.newState();
  for (let i = 0; i < 50; i++) assert.strictEqual(X.pick(null, null, st).type, 'general');
});
ok('children never get questions not marked for them', () => {
  const st = X.newState(); const kidsGeneral = new Set(X.QUIZ.filter(q => q[3]).map(q => 't' + q[0].slice(0, 110)));
  for (let i = 0; i < 300; i++) { const q = X.pick(null, null, st, { kids: true }); if (q.id[0] === 't') assert.ok(kidsGeneral.has(q.id), q.q); }
});
ok('adults never get the questions meant only for children', () => {
  const st = X.newState(); const only = new Set(X.QUIZ.filter(q => q[3] === 2).map(q => 't' + q[0].slice(0, 110)));
  assert.ok(only.size > 40);
  for (let i = 0; i < 1500; i++) { const q = X.pick(null, null, st); assert.ok(!only.has(q.id), q.q); }
});
ok('the place read out first never gives the answer away', () => {
  assert.ok(X.givesAway('Windermere', 'Windermere') && X.givesAway('Spaghetti Junction', 'Spaghetti Junction') && X.givesAway('Watford Gap services', 'Watford Gap'));
  assert.ok(!X.givesAway('Wigan', 'River Douglas') && !X.givesAway('Bolton', 'Fred Dibnah'));
  for (const s of X.SPOTS) { const q = X.MAKERS.place[2]({ lat: s.lat, lon: s.lon, mv: null, st: { asked: new Set(X.SPOTS.filter(o => o !== s).map(o => o.id)) }, r: Math.random, kids: false }); if (q) assert.ok(!X.givesAway(q.place, q.a), q.place + ': ' + q.a); }
});
console.log(n, 'checks passed');
