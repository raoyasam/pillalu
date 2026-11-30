/* MathBridge stages (Classes 1-12): the stage list and the "choose stage & class" sheet.
   Always loaded (small), so onboarding and Settings work before a stage's own code has arrived. */
(function () {
  'use strict';
  var MB = window.MB, A = MB.app, h = MB.h, L = MB.L;
  function T(en, hi) { return { en: en, hi: hi }; }
  function txt(o) { return L(o); }
  /* ================= STAGES (Classes 1-12) ================= */
  var STAGES = [
    { id: 'primary', e: '🌱', name: T('Primary', 'प्राथमिक'), range: T('Classes 1–5', 'कक्षा 1–5'), desc: T('Picture games, stories & stars', 'चित्र-खेल, कहानियाँ और तारे'), classes: [1, 2, 3, 4, 5], ready: true },
    { id: 'middle', e: '🧭', name: T('Middle', 'माध्यमिक'), range: T('Classes 6–8', 'कक्षा 6–8'), desc: T('NCERT Ganita Prakash · Chapters, diagrams & quizzes', 'NCERT गणित प्रकाश · अध्याय, चित्र और क्विज़'), classes: [6, 7, 8], ready: true },
    { id: 'secondary', e: '📐', name: T('Secondary', 'सेकेंडरी'), range: T('Classes 9–10', 'कक्षा 9–10'), desc: T('NCERT Ganita Manjari & Class 10 · Chapters & quizzes', 'NCERT गणित मंजरी और कक्षा 10 · अध्याय और क्विज़'), classes: [9, 10], ready: true },
    { id: 'higher', e: '🎓', name: T('Higher Secondary', 'उच्च माध्यमिक'), range: T('Classes 11–12', 'कक्षा 11–12'), desc: T('Worked step-by-step solutions · Coming soon', 'चरण-दर-चरण हल · जल्द आ रहा है'), classes: [11, 12], ready: false }
  ];
  function stageOf(c) {
    c = parseInt(c, 10);
    if (c >= 1 && c <= 5) return 'primary';
    if (c >= 6 && c <= 8) return 'middle';
    if (c >= 9 && c <= 10) return 'secondary';
    if (c >= 11 && c <= 12) return 'higher';
    return null;
  }
  function stageObj(id) {
    for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return STAGES[i];
    return STAGES[0];
  }
  function stageSheet() {
    var st = A.st(), curStage = stageOf(st.cls) || 'middle';
    var box = h('div', { class: 'mstage-sheet' });
    function draw() {
      box.innerHTML = '';
      var seg = h('div', { class: 'mstage-grid' });
      STAGES.forEach(function (sg) {
        seg.appendChild(h('button', {
          class: 'mstage-pill' + (curStage === sg.id ? ' on' : ''),
          type: 'button',
          onclick: function () { curStage = sg.id; draw(); }
        }, h('span', { class: 'emo', 'aria-hidden': 'true' }, sg.e), h('b', null, txt(sg.name)), h('small', null, txt(sg.range))));
      });
      box.appendChild(seg);
      var sg0 = stageObj(curStage);
      box.appendChild(h('p', { class: 'muted small', style: 'margin:10px 0 6px' }, txt(sg0.desc)));
      var clsRow = h('div', { class: 'clsrow wrap' });
      sg0.classes.forEach(function (n) {
        clsRow.appendChild(A.chip(A.clsText(n), st.cls === n, function () {
          st.cls = n; A.save(); A.closeSheet(false); A.renderChrome(); A.go('home');
        }));
      });
      box.appendChild(clsRow);
    }
    draw();
    A.sheetWith(txt(T('Choose stage & class', 'स्तर और कक्षा चुनें')), [h('h2', null, txt(T('Choose stage & class', 'स्तर और कक्षा चुनें'))), box]);
  }
  MB.stages = { list: STAGES, of: stageOf, get: stageObj, openSheet: stageSheet };
})();
