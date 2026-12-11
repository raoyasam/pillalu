/* Pillalu Life Skills & Calm Corner (/lifeskills & /lifeskills/<topic>).
   Age-appropriate practical guidance for Indian students (Classes 1-5 & Classes 6-10) + verified 24x7 Indian helplines. */
(function () {
  'use strict';
  var MB = window.MB, A = MB && MB.app;
  if (!MB || !A) return;
  var h = MB.h, L = MB.L, V = A.VIEWS;

  function T(en, hi) { return MB.T ? MB.T(en, hi) : (MB.lang === 'hi' ? hi : en); }
  function data() { return (A.D && A.D.lifeskills) || { topics: [], helplines: [] }; }

  function helplineBox() {
    var list = data().helplines || [];
    if (!list.length) return null;
    return h('div', { class: 'card ls-help-card' },
      h('h3', { style: 'margin:0 0 6px' }, '📞 ' + T('Free 24×7 Support Helplines (India)', 'मुफ़्त 24×7 सहायता हेल्पलाइन (भारत)')),
      h('p', { class: 'muted small', style: 'margin:0 0 10px' }, T('Confidential, free, and caring counselors — call anytime if you or a friend need help right now:', 'गोपनीय, मुफ़्त और मददगार काउंसलर — कभी भी कॉल करें:')),
      h('div', { class: 'ls-help-grid' }, list.map(function (hl) {
        return h('a', { class: 'ls-help-pill', href: 'tel:' + hl.number.replace(/[^0-9+]/g, '') },
          h('strong', null, hl.name),
          h('span', { class: 'ls-num' }, '☎️ ' + hl.number + (hl.alt ? ' / ' + hl.alt : '')),
          h('small', { class: 'muted' }, L(hl.desc)));
      })));
  }

  V.lifeskills = function (el, args) {
    document.body.setAttribute('data-subject', 'lifeskills');
    var slug = args && args[0] ? String(args[0]) : '';
    var topics = data().topics || [];

    if (slug) {
      var topic = null;
      for (var i = 0; i < topics.length; i++) if (topics[i].id === slug) { topic = topics[i]; break; }
      if (topic) {
        if (MB.track) MB.track('feature_use', { feature_name: 'lifeskills_topic', content_id: topic.id });
        el.appendChild(h('div', { class: 'row', style: 'margin-bottom:10px' },
          h('a', { class: 'btn sm', href: '/lifeskills' }, '← ' + T('All Life Skills Topics', 'सभी जीवन कौशल विषय'))));

        el.appendChild(h('div', { class: 'card ls-hero' },
          h('div', { class: 'badges' },
            h('span', { class: 'badge' }, topic.icon + ' ' + L(topic.badge))),
          h('h1', { style: 'margin:6px 0 8px' }, L(topic.title)),
          h('p', { class: 'muted', style: 'margin:0' }, L(topic.short))));

        if (topic.showHelplines) el.appendChild(helplineBox());

        el.appendChild(h('div', { class: 'card' },
          h('h2', { style: 'margin:0 0 8px' }, '🫂 ' + T('Take a Breath First', 'पहले एक गहरी साँस लो')),
          h('p', { style: 'margin:0;line-height:1.65' }, L(topic.breathe))));

        el.appendChild(h('div', { class: 'card' },
          h('h2', { style: 'margin:0 0 10px' }, '✅ ' + T('3 Calm Steps: What To Do Right Now', '3 शांत कदम: अभी क्या करें')),
          h('div', { class: 'ls-steps' }, (topic.steps || []).map(function (st) {
            return h('div', { class: 'ls-step' }, L(st));
          }))));

        el.appendChild(h('div', { class: 'card ls-script-card' },
          h('h2', { style: 'margin:0 0 8px' }, '💬 ' + T('Exact Words You Can Say', 'आप ये शब्द बोल सकते हैं')),
          h('blockquote', { class: 'ls-quote' }, '“' + L(topic.script) + '”')));

        el.appendChild(h('div', { class: 'card ls-rem-card' },
          h('p', { style: 'margin:0;font-weight:700' }, '🌟 ' + L(topic.reminder))));

        el.appendChild(h('div', { class: 'row wrap', style: 'gap:8px;margin-top:12px' },
          h('a', { class: 'btn pri', href: '/lifeskills' }, '💛 ' + T('Explore More Topics', 'और विषय देखें')),
          h('button', {
            class: 'btn', type: 'button',
            onclick: function () { if (MB.delight) MB.delight.openFeedback(); }
          }, '💬 ' + T('Suggest a Topic', 'नया विषय सुझाएँ'))));
        return;
      }
    }

    // Hub view
    var filter = 'all';
    el.appendChild(h('div', { class: 'card ls-hero' },
      h('span', { class: 'badge portal-pill' }, '💛 ' + T('Life Skills & Calm Corner · Classes 1–10', 'जीवन कौशल और शांत कोना · कक्षा 1–10')),
      h('h1', { style: 'margin:8px 0 6px' }, T('What To Do When Life Feels Tricky', 'जब मन भारी लगे या उलझन हो — क्या करें?')),
      h('p', { class: 'muted', style: 'margin:0' }, T(
        'Short, honest, non-preachy 3-step guides for real situations every child and teen faces — from low marks and friendships to body safety and feeling overwhelmed.',
        'हर बच्चे और किशोर के सामने आने वाली असली स्थितियों के लिए छोटे, सरल और शांत 3-चरण गाइड — कम नंबर, दोस्ती, शरीर की सुरक्षा और तनाव तक।'
      ))));

    if (MB.delight && MB.delight.motivationCard) el.appendChild(MB.delight.motivationCard());

    var seg = h('div', { class: 'seg', style: 'margin:14px 0' });
    var grid = h('div', { class: 'ls-grid' });
    el.appendChild(seg);
    el.appendChild(grid);

    function draw() {
      seg.innerHTML = ''; grid.innerHTML = '';
      [
        ['all', '🌟 ' + T('All Topics (' + topics.length + ')', 'सभी विषय (' + topics.length + ')')],
        ['junior', '🌱 ' + T('Classes 1–5', 'कक्षा 1–5')],
        ['teen', '🧭 ' + T('Classes 6–10', 'कक्षा 6–10')]
      ].forEach(function (f) {
        seg.appendChild(h('button', {
          class: 'chip' + (filter === f[0] ? ' on' : ''), type: 'button',
          onclick: function () { filter = f[0]; draw(); }
        }, f[1]));
      });

      topics.forEach(function (tp) {
        if (filter !== 'all' && tp.age !== 'all' && tp.age !== filter) return;
        grid.appendChild(h('a', { class: 'card ls-card', href: '/lifeskills/' + tp.id },
          h('div', { class: 'ls-card-top' },
            h('span', { class: 'ls-ico', 'aria-hidden': 'true' }, tp.icon),
            h('span', { class: 'badge' }, L(tp.badge))),
          h('h3', { style: 'margin:8px 0 4px' }, L(tp.title)),
          h('p', { class: 'muted small', style: 'margin:0' }, L(tp.short))));
      });
    }
    draw();

    el.appendChild(helplineBox());
    el.appendChild(h('p', { class: 'muted small', style: 'text-align:center;margin:14px 0 4px' },
      T('Note: These guides offer warm everyday support and are not a substitute for professional medical or psychological care.',
        'नोट: ये गाइड केवल सामान्य मार्गदर्शन के लिए हैं और पेशेवर चिकित्सा या मनोवैज्ञानिक सलाह का विकल्प नहीं हैं।')));
  };
})();
