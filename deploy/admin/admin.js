/* Pillalu owner dashboard: draws stats.json (built every 10 minutes by build_stats.py). Totals only. */
(function () {
  'use strict';
  var S = null, range = 30, tip = document.getElementById('tip');
  var SVGNS = 'http://www.w3.org/2000/svg';

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(n) { return Number(n).toLocaleString('en-IN'); }
  function dlabel(iso) { var d = new Date(iso + 'T00:00:00'); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); }
  function el(tag, attrs) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function nice(max) { var raw = Math.max(1, max / 4), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return 4 * (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }   // 4 whole-number steps

  function showTip(evt, html) {
    tip.innerHTML = html; tip.hidden = false;
    var x = evt.clientX + 12, y = evt.clientY - 10, w = tip.offsetWidth;
    if (x + w > window.innerWidth - 8) x = evt.clientX - w - 12;
    tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, y - tip.offsetHeight) + 'px';
  }
  function hideTip() { tip.hidden = true; }

  /* Bars: rows = [{label, parts:[{v, cls}], tip}] — stacked, one axis, 4px rounded top, 2px gap between segments */
  function bars(box, rows, everyNth) {
    box.innerHTML = '';
    var W = Math.max(300, Math.min(1040, box.clientWidth || 720)), H = W < 500 ? 200 : 240, L = 34, R = 6, T = 10, B = 26, n = rows.length;
    var max = nice(Math.max.apply(null, rows.map(function (r) { return r.parts.reduce(function (a, p) { return a + p.v; }, 0); }).concat([1])));
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': box.getAttribute('aria-label') || 'bar chart' });
    var ph = H - T - B, slot = (W - L - R) / n, bw = Math.max(3, Math.min(28, slot * 0.7));
    for (var g = 0; g <= 4; g++) {
      var gy = T + ph - ph * g / 4;
      svg.appendChild(el('line', { x1: L, x2: W - R, y1: gy, y2: gy, class: 'gl' }));
      var t = el('text', { x: L - 6, y: gy + 4, 'text-anchor': 'end' }); t.textContent = fmt(max * g / 4); svg.appendChild(t);
    }
    rows.forEach(function (r, i) {
      var x = L + slot * i + (slot - bw) / 2, y = T + ph, grp = el('g', {});
      var tot = r.parts.reduce(function (a, p) { return a + p.v; }, 0), drawn = 0;
      r.parts.forEach(function (p, j) {
        if (!p.v) return;
        var h = ph * p.v / max, top = (drawn + p.v === tot);
        var gap = drawn > 0 ? 2 : 0;
        var hh = Math.max(1, h - gap);
        y -= h;
        var rad = top ? Math.min(4, bw / 2, hh) : 0;
        var path = 'M' + x + ',' + (y + gap + hh) + 'V' + (y + gap + rad) + (rad ? 'Q' + x + ',' + (y + gap) + ' ' + (x + rad) + ',' + (y + gap) : '') +
          'H' + (x + bw - rad) + (rad ? 'Q' + (x + bw) + ',' + (y + gap) + ' ' + (x + bw) + ',' + (y + gap + rad) : '') + 'V' + (y + gap + hh) + 'Z';
        grp.appendChild(el('path', { d: path, fill: 'var(--' + p.cls + ')' }));
        drawn += p.v;
      });
      var last = i === n - 1;   // the newest bar is always labelled, right-aligned; skip a regular label that would crowd it
      if (last || (i % everyNth === 0 && n - 1 - i >= everyNth * 0.75)) {
        var lt = el('text', { x: last ? W - R : L + slot * i + slot / 2, y: H - 8, 'text-anchor': last ? 'end' : 'middle' }); lt.textContent = r.label; svg.appendChild(lt);
      }
      var hit = el('rect', { x: L + slot * i, y: T, width: slot, height: ph, class: 'hit' });
      hit.addEventListener('mousemove', function (e) { grp.classList.add('on'); showTip(e, r.tip); });
      hit.addEventListener('mouseleave', function () { grp.classList.remove('on'); hideTip(); });
      hit.addEventListener('click', function (e) { showTip(e, r.tip); });
      svg.appendChild(grp); svg.appendChild(hit);
    });
    box.appendChild(svg);
  }

  function table(box, head, rows, opts) {
    opts = opts || {};
    if (!rows.length) { box.innerHTML = '<p class="empty">Nothing yet.</p>'; return; }
    var max = Math.max.apply(null, rows.map(function (r) { return Number(r[1]) || 0; }).concat([1]));
    var h = '<table><thead><tr>' + head.map(function (x, i) { return '<th' + (i ? ' class="n"' : '') + '>' + esc(x) + '</th>'; }).join('') + (opts.bar ? '<th></th>' : '') + '</tr></thead><tbody>';
    rows.forEach(function (r) {
      h += '<tr>' + r.map(function (x, i) { return '<td' + (i ? ' class="n"' : '') + '>' + esc(i && typeof x === 'number' && !opts.raw ? fmt(x) : x) + '</td>'; }).join('');
      if (opts.bar) h += '<td class="bar"><span style="width:' + Math.round(100 * (Number(r[1]) || 0) / max) + '%"></span></td>';
      h += '</tr>';
    });
    box.innerHTML = h + '</tbody></table>';
  }

  function drawDaily() {
    var d = S.days.slice(-range);
    bars($('daily'), d.map(function (x) {
      return { label: dlabel(x.d), parts: [{ v: x.returning, cls: 's1' }, { v: x.new, cls: 's2' }],
        tip: '<b>' + esc(dlabel(x.d)) + '</b><br>' + fmt(x.visitors) + ' visitors (' + fmt(x.new) + ' new)<br>' + fmt(x.screens) + ' screens · ' + fmt(x.done) + ' finished' };
    }), Math.ceil(range / ($('daily').clientWidth < 500 ? 4 : 7)));
    table($('dailyTable'), ['Day', 'Visitors', 'New', 'Returning', 'Screens', 'Finished'],
      d.slice().reverse().map(function (x) { return [dlabel(x.d), x.visitors, x.new, x.returning, x.screens, x.done]; }));
  }

  function draw() {
    var k = S.kpi;
    $('built').textContent = 'Updated ' + S.built + ' · counting since ' + dlabel(S.first);
    $('kpis').innerHTML = [[k.today, 'Visitors today'], [k.newToday, 'New today'], [k.week, 'Visitors this week'], [k.month, 'Visitors this month'], [k.new30, 'New, last 30 days'], [k.done30, 'Chapters finished, 30 days']]
      .map(function (x) { return '<div class="kpi"><div class="v">' + fmt(x[0]) + '</div><div class="l">' + esc(x[1]) + '</div></div>'; }).join('');
    drawDaily();
    bars($('weekly'), S.weeks.map(function (w) {
      return { label: dlabel(w[0]), parts: [{ v: w[1], cls: 's1' }], tip: '<b>Week of ' + esc(dlabel(w[0])) + '</b><br>' + fmt(w[1]) + ' visitors' };
    }), $('weekly').clientWidth < 500 ? 3 : 2);
    var RL = { 'new': 'First visit', '1d': 'Back after 1 day', '2-7d': 'Back after 2–7 days', '8-30d': 'Back after 8–30 days', '31d+': 'Back after 31+ days' };
    table($('ret'), ['', 'Visits'], S.ret30.map(function (r) { return [RL[r[0]] || r[0], r[1]]; }), { bar: true });
    table($('cls'), ['Class', 'Visits'], S.class30.map(function (r) { return [r[0] === '?' ? 'Not chosen yet' : 'Class ' + r[0], r[1]]; }), { bar: true });
    table($('src'), ['Tag', 'Arrivals'], S.src30, { bar: true });
    table($('lang'), ['Language', 'Visits'], S.lang30.map(function (r) { return [{ en: 'English', hi: 'Hindi' }[r[0]] || r[0], r[1]]; }));
    table($('goals'), ['Goal', 'First visits'], S.goals30);
    table($('screens'), ['Screen', 'Opens'], S.screens30, { bar: true });
    table($('chapters'), ['Chapter', 'Times', 'Avg ★'], S.chapters30, { raw: true });
    table($('hardest'), ['Chapter', 'Times', 'Avg ★'], S.hardest30, { raw: true });
    table($('other'), ['', 'Last 30 days'], [['Olympiad bites opened', S.bites30], ['Exam Prep Karo opened', S.exam30]].concat(S.pdf30.map(function (r) { return ['NCERT PDFs, Class ' + r[0], r[1]]; })));
  }

  document.querySelectorAll('[data-range]').forEach(function (b) {
    b.addEventListener('click', function () {
      range = +b.getAttribute('data-range');
      document.querySelectorAll('[data-range]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      if (S) drawDaily();
    });
  });
  document.addEventListener('scroll', hideTip, { passive: true });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (S) draw(); }, 200); });

  fetch('stats.json', { cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(function (s) { S = s; draw(); }).catch(function (e) {
    $('built').textContent = 'No numbers yet (' + e.message + '). They appear within 10 minutes of the first visit.';
  });
})();
