// Data + logic checks. Run:  node tools/check.js
const fs = require('fs'), path = require('path');
const { Graph, Diagnosis } = require('../js/graph.js');
const rd = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8'));
const graphData = rd('graph.json'), lessons = rd('lessons.json'), probes = rd('probes.json'), ui = rd('ui.json');
let bad = 0; const fail = m => { console.log('FAIL  ' + m); bad++; };
const ok = m => console.log('ok    ' + m);

// 1. graph is valid + acyclic (constructor throws otherwise)
const G = new Graph(graphData); ok(G.ids.length + ' concepts, graph acyclic, all prerequisites exist');

// 2. every concept has en+hi names/tips/short, pos, and ncert editions defined in the registry
const eds = Object.keys(graphData.editions);
G.ids.forEach(id => {
  const c = G.c[id];
  ['name', 'short', 'tip'].forEach(k => { if (!c[k] || !c[k].en || !c[k].hi) fail(id + ' missing en/hi ' + k); });
  if (!Array.isArray(c.pos)) fail(id + ' missing pos');
  Object.keys(c.ncert || {}).forEach(e => { if (!eds.includes(e)) fail(id + ' uses unknown edition ' + e); });
  eds.forEach(e => { if (!c.ncert || !Array.isArray(c.ncert[e])) fail(id + ' missing ncert array for ' + e); });
});
graphData.entries.forEach(e => { if (!G.c[e]) fail('entry ' + e + ' not a concept'); });
ok('names/tips/short in en+hi, editions consistent');

// 3. probes + lessons reference real concepts and are well-formed
Object.keys(probes).filter(k => k[0] !== '_').forEach(id => {
  if (!G.c[id]) return fail('probe for unknown concept ' + id);
  const p = probes[id];
  if (!(p.a >= 0 && p.a < p.opts.length)) fail('probe ' + id + ' bad answer index');
  if (!p.q.en || !p.q.hi) fail('probe ' + id + ' missing en/hi question');
  p.opts.forEach(o => { if (typeof o === 'object' && !o.pic && !(o.en && o.hi)) fail('probe ' + id + ' option missing hi'); });
});
G.ids.filter(i => G.c[i].status === 'live').forEach(id => { if (!probes[id]) fail('live concept without probe: ' + id); });
ok('probes well-formed; every live concept has a probe');

const STAGES = ['hook', 'touch', 'draw', 'symbols', 'methods'];
const widgetNames = ['bars', 'cutbars', 'grid', 'fill'];
Object.keys(lessons).filter(k => k[0] !== '_').forEach(id => {
  const L = lessons[id];
  if (!G.c[id]) return fail('lesson for unknown concept ' + id);
  STAGES.forEach(s => { if (!L[s]) fail(id + ' lesson missing stage ' + s); });
  ['touch', 'draw', 'symbols'].forEach(s => { if (L[s] && !widgetNames.includes(L[s].widget)) fail(id + '.' + s + ' unknown widget ' + L[s].widget); });
  if (L.methods.items.length !== 3) fail(id + ' needs exactly 3 methods');
  L.methods.items.forEach(it => {
    const kinds = { pie: 1, numberline: 1, set: 1, barseq: 1, gridviz: 1, symsteps: 1 };
    if (!kinds[it.viz.kind]) fail(id + ' unknown viz ' + it.viz.kind);
    // frames must equal captions for non-symsteps
    let frames = null;
    const v = it.viz;
    if (v.kind === 'pie' || v.kind === 'set' || v.kind === 'gridviz') frames = 4;
    if (v.kind === 'barseq') frames = v.frames.length;
    if (v.kind === 'numberline') { let ev = 0; v.lines.forEach(l => ev += l.hops ? l.hops.length : (l.dot != null ? 1 : 0)); frames = 2 + ev + (v.link ? 1 : 0); }
    if (v.kind === 'symsteps') { if (!(v.lines_hi && v.lines_hi.length === v.lines.length)) fail(id + ' symsteps lines_hi mismatch'); }
    else if (it.captions.length !== frames) fail(id + ' method ' + it.id + ': ' + it.captions.length + ' captions vs ' + frames + ' frames');
    (it.captions || []).forEach(c => { if (!c.en || !c.hi) fail(id + ' method ' + it.id + ' caption missing hi'); });
  });
  // en/hi presence on all {en,..} objects
  (function walk(o, p) {
    if (o && typeof o === 'object' && !Array.isArray(o)) {
      if ('en' in o && !('hi' in o)) fail(id + ' missing hi at ' + p);
      Object.keys(o).forEach(k => walk(o[k], p + '.' + k));
    } else if (Array.isArray(o)) o.forEach((x, i) => walk(x, p + '[' + i + ']'));
  })(L, id);
  // every fill item has answers
  L.symbols.cfg.items.forEach((it, i) => { if (!Array.isArray(it.ans) || !it.expr.includes('?')) fail(id + ' symbols item ' + i + ' bad'); });
});
ok('lessons: all 5 stages + exactly 3 methods, frame/caption counts match, en+hi complete');

// 4. every t('key') used in the code exists in ui.json
const code = ['app.js', 'widgets.js', 'roles.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8')).join('\n');
const used = new Set(); let m; const re = /\bt\('([\w.]+)'(?!\s*\+)/g;
while ((m = re.exec(code))) if (!m[1].endsWith('.')) used.add(m[1]);
['tab.home','tab.stuck','tab.map','tab.parent','fin.shining','fin.glowing','w.cutEven'].forEach(k => used.add(k)); // built dynamically in code
['student', 'parent', 'teacher'].forEach(r => { used.add('role.' + r); used.add('welcome.' + r + '.t'); used.add('welcome.' + r + '.d'); });
[1, 2, 3, 4, 5].forEach(i => { used.add('phelp.' + i + 't'); used.add('phelp.' + i + 'd'); });
[1, 2, 3].forEach(i => { used.add('phelp.q' + i); used.add('phelp.a' + i); });
// tab labels come from the TABS table in app.js
(code.match(/\['(?:home|stuck|book|map|parent|pchild|phelp|account|tclass|tsyl|tteach)', '(tab\.\w+)'/g) || []).forEach(x => used.add(x.match(/'(tab\.\w+)'/)[1]));
// dynamic keys
['lvl.0', 'lvl.1', 'lvl.2', 'lvl.3', 'stage.hook', 'stage.touch', 'stage.draw', 'stage.symbols', 'stage.methods', 'stage.like', 'w.hint.parts', 'w.hint.shaded', 'w.hint.amount', 'w.hint.same', 'w.hint.common', 'w.hint.sum', 'w.hint.across', 'w.hint.down'].forEach(k => used.add(k));
used.forEach(k => { if (!ui[k]) fail('ui key missing: ' + k); else if (!ui[k].hi) fail('ui key missing hi: ' + k); });
const unused = Object.keys(ui).filter(k => !used.has(k));
ok(used.size + ' ui keys used, all present in en+hi' + (unused.length ? '  (unused: ' + unused.join(', ') + ')' : ''));

// 4b. official NCERT data: shape, numbering, links into the concept graph
const ncert = rd('ncert.json');
(function () {
  const classes = new Set(), pdfs = new Set(); let chapters = 0, mapped = 0;
  ncert.books.forEach(b => {
    classes.add(b.cls);
    if (!b.title || !b.code || !b.chapters.length) fail('book ' + b.id + ' incomplete');
    b.chapters.forEach((c, i) => {
      chapters++;
      const want = b.chapters[0].n + i;
      if (c.n !== want) fail(b.id + ' chapter numbering broken at index ' + i + ' (got ' + c.n + ', want ' + want + ')');
      if (!c.title) fail(b.id + ' ch ' + c.n + ' has no title');
      if (!c.pdf || pdfs.has(c.pdf)) fail(b.id + ' ch ' + c.n + ' pdf code missing or duplicated: ' + c.pdf);
      pdfs.add(c.pdf);
      (c.concepts || []).forEach(id => { if (!G.c[id]) fail(b.id + ' ch ' + c.n + ' links unknown concept ' + id); });
      if (c.concepts) { mapped++; if (!c.evidence) fail(b.id + ' ch ' + c.n + ' mapped without evidence note'); }
    });
  });
  for (let k = 1; k <= 10; k++) if (!classes.has(k)) fail('no NCERT book for class ' + k);
  // every live concept should appear in at least one current chapter
  G.ids.filter(i => G.c[i].status === 'live').forEach(id => {
    if (!ncert.books.some(b => b.chapters.some(c => (c.concepts || []).includes(id)))) fail('live concept ' + id + ' not linked to any NCERT chapter');
  });
  ok('NCERT: ' + chapters + ' chapters in ' + ncert.books.length + ' books, classes 1-10 covered, ' + mapped + ' chapters linked to ideas, every live idea has a chapter');
})();

// 4c. Middle stage (Classes 6-8) NCERT chapters in data/middle.json
(function () {
  const mid = rd('middle.json');
  const ids = Object.keys(mid).filter(k => k[0] !== '_');
  if (ids.length !== 39) fail('middle.json expected 39 chapters (Classes 6-8), got ' + ids.length);
  ids.forEach(id => {
    const m = mid[id];
    ['big', 'life', 'tip'].forEach(k => { if (!Array.isArray(m[k]) || !m[k][0] || !m[k][1]) fail('middle ' + id + ' missing en/hi ' + k); });
    if (!Array.isArray(m.steps) || m.steps.length < 2) fail('middle ' + id + ' needs steps');
    m.steps.forEach((st, i) => { if (!st[0] || !st[1] || !st[2]) fail('middle ' + id + ' step ' + i + ' incomplete'); });
    if (!m.ex || !m.ex.q || !m.ex.q[0] || !m.ex.q[1] || !Array.isArray(m.ex.steps) || !m.ex.ans || !m.ex.ans[0] || !m.ex.ans[1]) fail('middle ' + id + ' worked example incomplete');
  });
  ok('middle.json: ' + ids.length + ' NCERT Ganita Prakash chapters (Classes 6-8), en+hi complete');
})();

// 4d. Secondary stage (Classes 9-10) NCERT chapters in data/secondary.json
(function () {
  const sec = rd('secondary.json');
  const ids = Object.keys(sec).filter(k => k[0] !== '_');
  if (ids.length !== 28) fail('secondary.json expected 28 chapters (Classes 9-10), got ' + ids.length);
  ids.forEach(id => {
    const m = sec[id];
    ['big', 'life', 'tip'].forEach(k => { if (!Array.isArray(m[k]) || !m[k][0] || !m[k][1]) fail('secondary ' + id + ' missing en/hi ' + k); });
    if (!Array.isArray(m.steps) || m.steps.length < 2) fail('secondary ' + id + ' needs steps');
    m.steps.forEach((st, i) => { if (!st[0] || !st[1] || !st[2]) fail('secondary ' + id + ' step ' + i + ' incomplete'); });
    if (!m.ex || !m.ex.q || !m.ex.q[0] || !m.ex.q[1] || !Array.isArray(m.ex.steps) || !m.ex.ans || !m.ex.ans[0] || !m.ex.ans[1]) fail('secondary ' + id + ' worked example incomplete');
  });
  ok('secondary.json: ' + ids.length + ' NCERT chapters (Classes 9-10), en+hi complete');
})();

// 5. diagnosis simulation
const hasProbe = id => !!probes[id] && id[0] !== '_';
function simulate(target, knows) {   // knows: set of concept ids the child actually knows
  const d = new Diagnosis(G, hasProbe, target); let n = 0, id;
  while ((id = d.next())) { d.answer(id, knows.has(id)); n++; if (n > 50) throw new Error('runaway'); }
  return { res: d.result(), n };
}

// a child who knows everything below equiv_frac's own level except equal_share... (full chain broken at one root)
function knownBelow(rootGap) {
  const k = new Set(G.ids.filter(i => G.c[i].status === 'live'));
  k.delete(rootGap);
  // anything that depends on the root gap is also not known
  G.ids.forEach(i => { if (G.ancestors(i).includes(rootGap)) k.delete(i); });
  return k;
}
let t1 = simulate('add_unlike', knownBelow('equiv_frac'));
if (t1.res.roots.join() !== 'equiv_frac') fail('add_unlike w/ equiv gap: expected root equiv_frac got ' + t1.res.roots);
if (t1.res.path.join() !== 'equiv_frac,add_unlike') fail('path wrong: ' + t1.res.path);
ok('add_unlike, gap at equiv_frac -> root equiv_frac, path ' + t1.res.path.join(' > ') + ' in ' + t1.n + ' questions');

let t2 = simulate('mult_frac', knownBelow('equal_share'));
if (t2.res.roots.join() !== 'equal_share') fail('mult_frac w/ equal_share gap: got roots ' + t2.res.roots);
ok('mult_frac, gap at Class 3 equal_share -> found root equal_share in ' + t2.n + ' questions; path ' + t2.res.path.join(' > '));

let t3 = simulate('add_unlike', new Set(G.ids.filter(i => G.c[i].status === 'live' && i !== 'add_unlike')));
if (t3.res.path.join() !== 'add_unlike') fail('child who knows prerequisites should get path of just the target, got ' + t3.res.path);
ok('child who knows all prerequisites -> path is only the target (' + t3.n + ' question)');

let t4 = simulate('percentage', knownBelow('division'));
ok('percentage (planned) -> assumed gaps ' + (t4.res.assumed.length ? t4.res.assumed : 'none') + '; roots ' + t4.res.roots + '; ' + t4.n + ' questions');
if (!t4.res.roots.includes('division')) fail('percentage w/ division gap should find root division');

let t5 = simulate('lin_eq_frac', new Set());  // knows nothing
ok('lin_eq_frac, knows nothing -> ' + t5.n + ' questions (max ' + G.ancestors('lin_eq_frac').filter(hasProbe).length + '), roots ' + t5.res.roots);

// worst-case question counts for all entry points
graphData.entries.forEach(e => { const r = simulate(e, new Set()); console.log('      entry ' + e.padEnd(14) + ' worst-case ' + r.n + ' questions'); });

console.log(bad ? '\n' + bad + ' problem(s)' : '\nall checks passed');
process.exit(bad ? 1 : 0);
