/* Pillalu Delight: Daily Motivation Strip, Client-Side Certificate of Merit (HTML5 Canvas PNG — 100% on-device, zero PII),
   and Site-Wide Send Feedback Modal (mailto + 1-tap copy). */
(function () {
  'use strict';
  var MB = window.MB, A = MB && MB.app;
  if (!MB) return;
  var h = MB.h;

  function T(en, hi) { return MB.T ? MB.T(en, hi) : (MB.lang === 'hi' ? hi : en); }

  /* ===================== 1. DAILY MOTIVATION MESSAGES ===================== */
  var QUOTES = [
    { e: '🌱', en: 'Every mistake is just your brain building a stronger bridge. Keep going!', hi: 'हर ग़लती का मतलब है कि आपका दिमाग़ और मज़बूत हो रहा है। आगे बढ़ते रहो!' },
    { e: '⭐', en: 'You do not have to be perfect today — just a little curious than yesterday.', hi: 'आज परफ़ेक्ट होना ज़रूरी नहीं — बस कल से थोड़ा और जिज्ञासु बनो।' },
    { e: '🌉', en: 'Hard chapters become easy the moment you find the missing earlier step.', hi: 'कठिन अध्याय तभी आसान लगते हैं जब पिछली कक्षा का छूटा कदम मिल जाए।' },
    { e: '🚀', en: 'Marks measure one day’s practice — they never measure your true worth.', hi: 'नंबर सिर्फ़ एक दिन के अभ्यास को मापते हैं — आपकी काबिलियत को नहीं।' },
    { e: '🐢', en: 'Slow and calm beats rushed and worried. Take your time to understand.', hi: 'जल्दबाज़ी से बेहतर है शांत और धीरे समझना। पूरा समय लो।' },
    { e: '💡', en: 'Asking "Why?" is the superpower of every great scientist and mathematician.', hi: '"क्यों?" पूछना हर महान वैज्ञानिक और गणितज्ञ की सबसे बड़ी ताक़त है।' },
    { e: '🎯', en: '10 minutes of honest practice every day beats 3 hours of panic before exams.', hi: 'परीक्षा से पहले घबराने से अच्छा है रोज़ 10 मिनट शांत अभ्यास।' },
    { e: '🌻', en: 'Kindness to yourself is just as important as kindness to others.', hi: 'दूसरों के प्रति दयालु होना जितना ज़रूरी है, ख़ुद के प्रति भी उतना ही ज़रूरी है।' },
    { e: '🔬', en: 'Real learning happens when you touch, test, and see what changes.', hi: 'असली सीखना तब होता है जब आप छूकर, जाँचकर और बदलकर देखते हैं।' },
    { e: '🏆', en: 'Small steps every day turn "I can’t do this" into "Look what I solved!"', hi: 'रोज़ के छोटे कदम "मुझसे नहीं होगा" को "देखो मैंने कर दिखाया!" में बदल देते हैं।' }
  ];

  function dayIndex() {
    var now = new Date();
    var start = new Date(now.getFullYear(), 0, 0);
    var day = Math.floor((now - start) / 864e5);
    return day % QUOTES.length;
  }

  function motivationCard() {
    var idx = dayIndex();
    var box = h('div', { class: 'card mot-card' });
    function draw() {
      var q = QUOTES[idx % QUOTES.length];
      box.innerHTML = '';
      box.appendChild(h('div', { class: 'mot-row' },
        h('span', { class: 'mot-emo', 'aria-hidden': 'true' }, q.e),
        h('div', { class: 'grow' },
          h('div', { class: 'mot-lbl' }, '✨ ' + T('Today’s Encouragement', 'आज की प्रेरणा')),
          h('p', { class: 'mot-txt' }, T(q.en, q.hi))),
        h('button', {
          class: 'iconbtn mot-next', type: 'button',
          title: T('Another thought', 'अगला विचार'),
          'aria-label': T('Another thought', 'अगला विचार'),
          onclick: function () { idx = (idx + 1) % QUOTES.length; draw(); }
        }, '🔄')));
    }
    draw();
    return box;
  }

  /* ===================== 2. CERTIFICATE OF MERIT (100% ON-DEVICE CANVAS) ===================== */
  function drawCertificateCanvas(canvas, opts) {
    var W = 1400, H = 990;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');

    // Warm ivory parchment background
    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#FFFDF7');
    bg.addColorStop(0.5, '#F8FAFF');
    bg.addColorStop(1, '#FFFBEB');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Decorative outer navy + gold frame
    ctx.strokeStyle = '#1E3A8A';
    ctx.lineWidth = 18;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 5;
    ctx.strokeRect(58, 58, W - 116, H - 116);
    ctx.strokeStyle = 'rgba(217, 119, 6, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(72, 72, W - 144, H - 144);

    // Corner gold accents
    [[86, 86], [W - 86, 86], [86, H - 86], [W - 86, H - 86]].forEach(function (pt) {
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 10, 0, Math.PI * 2);
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
    });

    // Top crest pill
    ctx.fillStyle = '#EFF6FF';
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 210, 108, 420, 52, 26);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1D4ED8';
    ctx.font = '800 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PILLALU · NCERT BRIDGE ATLAS', W / 2, 142);

    // Main Title
    ctx.fillStyle = '#0F172A';
    ctx.font = '900 66px Georgia, "Times New Roman", serif';
    ctx.fillText('Certificate of Merit', W / 2, 250);

    // Gold divider line
    var lg = ctx.createLinearGradient(W / 2 - 260, 0, W / 2 + 260, 0);
    lg.addColorStop(0, 'rgba(217,119,6,0)');
    lg.addColorStop(0.5, '#D97706');
    lg.addColorStop(1, 'rgba(217,119,6,0)');
    ctx.strokeStyle = lg;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 260, 278);
    ctx.lineTo(W / 2 + 260, 278);
    ctx.stroke();

    // Presented to
    ctx.fillStyle = '#475569';
    ctx.font = '600 26px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('PROUDLY PRESENTED TO', W / 2, 340);

    // Student Name
    var studentName = (opts.name || 'Super Learner').trim().slice(0, 32);
    ctx.fillStyle = '#1E40AF';
    ctx.font = 'italic 800 64px Georgia, "Times New Roman", serif';
    ctx.fillText(studentName, W / 2, 424);

    // Name underline
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 300, 444);
    ctx.lineTo(W / 2 + 300, 444);
    ctx.stroke();

    // Achievement text
    ctx.fillStyle = '#334155';
    ctx.font = '500 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('For curiosity, effort, and outstanding achievement in', W / 2, 506);

    // Achievement highlight box
    var ach = (opts.achievement || 'Pillalu NCERT Learning Milestone').slice(0, 62);
    ctx.fillStyle = '#F0FDF4';
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 470, 534, 940, 86, 20);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#065F46';
    ctx.font = '800 34px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(ach, W / 2, 588);

    // Stars row
    var starCount = Math.max(1, Math.min(3, opts.stars || 3));
    ctx.fillStyle = '#F59E0B';
    ctx.font = '700 44px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(new Array(starCount + 1).join('★ '), W / 2, 682);

    if (opts.detail) {
      ctx.fillStyle = '#64748B';
      ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(String(opts.detail).slice(0, 72), W / 2, 728);
    }

    // Gold Seal in bottom center
    ctx.beginPath();
    ctx.arc(W / 2, 830, 56, 0, Math.PI * 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W / 2, 830, 45, 0, Math.PI * 2);
    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('MERIT', W / 2, 828);
    ctx.font = '700 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('PILLALU', W / 2, 850);

    // Date & Signature blocks
    var dateStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(dateStr, 290, 836);
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(160, 852); ctx.lineTo(420, 852); ctx.stroke();
    ctx.fillStyle = '#64748B'; ctx.font = '600 19px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('DATE', 290, 880);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'italic 700 28px Georgia, serif';
    ctx.fillText('Pillalu Learning Studio', W - 290, 836);
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W - 430, 852); ctx.lineTo(W - 150, 852); ctx.stroke();
    ctx.fillStyle = '#64748B'; ctx.font = '600 19px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('https://pillalu.in', W - 290, 880);
  }

  function openCertificate(opts) {
    opts = opts || {};
    var st = (A && A.st) ? A.st() : {};
    var nameVal = opts.name || st.name || '';
    if (MB.track) MB.track('feature_use', { feature_name: 'certificate_open', subject: opts.subject || 'general' });

    var bg = h('div', { class: 'sheetbg', onclick: function (e) { if (e.target === bg) close(); } });
    var modal = h('div', { class: 'sheet cert-sheet', role: 'dialog', 'aria-label': 'Certificate of Merit' });
    bg.appendChild(modal);

    function close() { if (bg.parentNode) bg.parentNode.removeChild(bg); }

    var canvas = h('canvas', { class: 'cert-canvas' });
    var nameInp = h('input', {
      type: 'text', class: 'cert-inp', maxlength: '32',
      placeholder: T('Enter student name (stays only on this device)', 'बच्चे का नाम लिखें (सिर्फ़ इसी फ़ोन पर रहेगा)'),
      value: nameVal
    });

    function redraw() {
      drawCertificateCanvas(canvas, {
        name: nameInp.value.trim() || 'Super Learner',
        achievement: opts.achievement || 'Pillalu NCERT Learning Milestone',
        detail: opts.detail || '',
        stars: opts.stars || 3
      });
    }
    nameInp.addEventListener('input', redraw);

    modal.appendChild(h('button', { class: 'iconbtn x', type: 'button', 'aria-label': 'Close', onclick: close }, '✕'));
    modal.appendChild(h('h2', { style: 'margin:0 0 6px' }, '🏆 ' + T('Certificate of Merit', 'प्रशंसा प्रमाण-पत्र')));
    modal.appendChild(h('p', { class: 'muted small', style: 'margin:0 0 10px' }, T('Type a name below to personalize and download — nothing is uploaded anywhere.', 'नीचे नाम लिखकर प्रमाण-पत्र डाउनलोड करें — कोई डेटा सर्वर पर नहीं जाता।')));
    modal.appendChild(nameInp);
    modal.appendChild(h('div', { class: 'cert-wrap' }, canvas));
    modal.appendChild(h('div', { class: 'row wrap', style: 'gap:8px;margin-top:12px' },
      h('button', {
        class: 'btn pri', type: 'button',
        onclick: function () {
          redraw();
          if (MB.track) MB.track('feature_use', { feature_name: 'certificate_download', subject: opts.subject || 'general' });
          var a = document.createElement('a');
          a.download = 'pillalu-certificate-of-merit.png';
          a.href = canvas.toDataURL('image/png');
          a.click();
        }
      }, '⬇️ ' + T('Download PNG', 'PNG डाउनलोड करें')),
      h('button', {
        class: 'btn', type: 'button',
        onclick: function () {
          redraw();
          var w = window.open('', '_blank');
          if (!w) return;
          w.document.write('<html><head><title>Pillalu Certificate</title><style>body{margin:0;display:grid;place-items:center;min-height:100vh}img{max-width:100%;height:auto}</style></head><body><img src="' + canvas.toDataURL('image/png') + '"><script>setTimeout(function(){window.print();},250);</script></body></html>');
          w.document.close();
        }
      }, '🖨️ ' + T('Print', 'प्रिंट करें'))));

    document.body.appendChild(bg);
    redraw();
  }

  /* ===================== 3. SITE-WIDE FEEDBACK MODAL ===================== */
  function openFeedback() {
    if (MB.track) MB.track('feature_use', { feature_name: 'feedback_open' });
    var bg = h('div', { class: 'sheetbg', onclick: function (e) { if (e.target === bg) close(); } });
    var modal = h('div', { class: 'sheet', role: 'dialog', 'aria-label': 'Send Feedback' });
    bg.appendChild(modal);
    function close() { if (bg.parentNode) bg.parentNode.removeChild(bg); }

    var cat = 'Suggestion';
    var cats = ['Suggestion', 'New Book / Topic', 'Bug / Issue', 'Say Thanks'];
    var catRow = h('div', { class: 'seg', style: 'margin:8px 0 10px' });
    function drawCats() {
      catRow.innerHTML = '';
      cats.forEach(function (c) {
        catRow.appendChild(h('button', {
          class: 'chip' + (cat === c ? ' on' : ''), type: 'button',
          onclick: function () { cat = c; drawCats(); }
        }, c));
      });
    }
    drawCats();

    var ta = h('textarea', {
      class: 'fb-ta', rows: '4',
      placeholder: T('Share an idea, book request, bug, or feedback for Yasam (yasamrao@gmail.com)...', 'कोई सुझाव, किताब का अनुरोध या फीडबैक लिखें...')
    });
    var status = h('p', { class: 'muted small', style: 'margin:8px 0 0;min-height:18px' });

    function buildBody() {
      var msg = ta.value.trim() || '(Write your message here)';
      return msg + '\n\n---\nCategory: ' + cat + '\nPage: ' + location.pathname + (location.hash || '') + '\nLanguage: ' + (MB.lang || 'en');
    }

    modal.appendChild(h('button', { class: 'iconbtn x', type: 'button', 'aria-label': 'Close', onclick: close }, '✕'));
    modal.appendChild(h('h2', { style: 'margin:0 0 6px' }, '💬 ' + T('Send Feedback to Pillalu', 'पिल्ललु को सुझाव भेजें')));
    modal.appendChild(h('p', { class: 'muted small', style: 'margin:0 0 6px' }, T('Your ideas directly shape what we build next! Sends straight to yasamrao@gmail.com.', 'आपके सुझाव तय करते हैं कि आगे क्या बनाया जाए! सीधे yasamrao@gmail.com पर भेजें।')));
    modal.appendChild(catRow);
    modal.appendChild(ta);
    modal.appendChild(h('div', { class: 'row wrap', style: 'gap:8px;margin-top:10px' },
      h('button', {
        class: 'btn pri', type: 'button',
        onclick: function () {
          if (MB.track) MB.track('feature_use', { feature_name: 'feedback_email', content_id: cat });
          var subj = encodeURIComponent('[Pillalu Feedback · ' + cat + ']');
          var body = encodeURIComponent(buildBody());
          window.location.href = 'mailto:yasamrao@gmail.com?subject=' + subj + '&body=' + body;
          status.textContent = T('✓ Opening your email app addressed to yasamrao@gmail.com!', '✓ yasamrao@gmail.com के लिए आपका ईमेल ऐप खुल रहा है!');
        }
      }, '✉️ ' + T('Send Email Directly', 'सीधे ईमेल भेजें')),
      h('button', {
        class: 'btn', type: 'button',
        onclick: function () {
          var txt = 'To: yasamrao@gmail.com\nSubject: Pillalu Feedback (' + cat + ')\n\n' + buildBody();
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(function () {
              status.textContent = T('✓ Copied! Paste in Email or WhatsApp anytime.', '✓ कॉपी हो गया! ईमेल या WhatsApp में पेस्ट करें।');
            });
          } else {
            status.textContent = 'Email: yasamrao@gmail.com';
          }
        }
      }, '📋 ' + T('Copy Message', 'संदेश कॉपी करें'))));
    modal.appendChild(status);
    document.body.appendChild(bg);
  }

  MB.delight = {
    motivationCard: motivationCard,
    openCertificate: openCertificate,
    openFeedback: openFeedback
  };
})();
