/* Pillalu English & Reading (/english, /english/stories, /english/story-builder, /english/passage, /english/books).
   Short illustrated storybooks, 5-step Story Builder, Passage Writing & Reading Comprehension, and official open/SCERT books. */
(function () {
  'use strict';
  var MB = window.MB, A = MB && MB.app;
  if (!MB || !A) return;
  var h = MB.h, L = MB.L, V = A.VIEWS;

  function T(en, hi) { return MB.T ? MB.T(en, hi) : (MB.lang === 'hi' ? hi : en); }
  function data() { return (A.D && A.D.english) || { stories: [], storyPrompts: {}, passageTopics: [], comprehensions: [], openBooks: [] }; }

  V.english = function (el, args) {
    document.body.setAttribute('data-subject', 'english');
    var sub = (args && args[0]) ? String(args[0]) : 'stories';
    var sub2 = (args && args[1]) ? String(args[1]) : '';
    var d = data();

    el.appendChild(h('div', { class: 'card eng-hero' },
      h('span', { class: 'badge portal-pill' }, '📖 ' + T('Pillalu English & Reading · Classes 1–10', 'पिल्ललु अंग्रेज़ी और पठन · कक्षा 1–10')),
      h('h1', { style: 'margin:8px 0 6px' }, T('Read Stories, Build Your Own Story & Master Passage Writing', 'कहानियाँ पढ़ें, अपनी कहानी लिखें और अनुच्छेद लेखन सीखें')),
      h('p', { class: 'muted', style: 'margin:0' }, T('Illustrated Indian short stories, guided story creator, passage writing studio, reading comprehension & free open/SCERT books.', 'चित्रित भारतीय कहानियाँ, कहानी निर्माता, अनुच्छेद लेखन, पठन अभ्यास और मुफ़्त किताबें।'))));

    // Sub-tabs
    var tabs = h('div', { class: 'seg', style: 'margin:14px 0' }, [
      ['stories', '📚 ' + T('Storybooks', 'कहानियाँ')],
      ['story-builder', '✍️ ' + T('Develop a Story', 'कहानी बनाएँ')],
      ['passage', '📝 ' + T('Passage Writing', 'अनुच्छेद लेखन')],
      ['books', '🏛️ ' + T('Open & SCERT Books', 'मुफ़्त व राज्य बोर्ड किताबें')]
    ].map(function (tb) {
      return h('a', { class: 'chip' + (sub === tb[0] ? ' on' : ''), href: '/english/' + tb[0] }, tb[1]);
    }));
    el.appendChild(tabs);

    /* ---------- 1. SHORT ILLUSTRATED STORYBOOKS ---------- */
    if (sub === 'stories') {
      if (sub2) {
        var st = null;
        (d.stories || []).forEach(function (x) { if (x.id === sub2) st = x; });
        if (st) {
          renderStoryReader(el, st);
          return;
        }
      }
      var grid = h('div', { class: 'ls-grid' });
      (d.stories || []).forEach(function (st) {
        grid.appendChild(h('a', { class: 'card ls-card', href: '/english/stories/' + st.id },
          h('div', { class: 'ls-card-top' },
            h('span', { class: 'ls-ico' }, st.icon),
            h('span', { class: 'badge' }, st.cls + ' · ' + L(st.theme))),
          h('h3', { style: 'margin:8px 0 4px' }, L(st.title)),
          h('p', { class: 'muted small', style: 'margin:0' }, L(st.pages[0]).slice(0, 92) + '…')));
      });
      el.appendChild(grid);

      el.appendChild(h('div', { class: 'card', style: 'margin-top:16px' },
        h('h3', { style: 'margin:0 0 6px' }, '🌈 ' + T('Want 1,000+ More Free Illustrated Storybooks in All 7 Languages?', 'सभी 7 भाषाओं में 1,000+ मुफ़्त कहानियाँ चाहिए?')),
        h('p', { class: 'muted small', style: 'margin:0 0 10px' }, T('Pratham Books’ StoryWeaver offers free, open-licensed (CC-BY) children’s storybooks in English, Hindi, Telugu, Tamil, Kannada, Malayalam & Marathi.', 'प्रथम बुक्स के StoryWeaver पर अंग्रेज़ी, हिंदी, तेलुगु, तमिल, कन्नड़, मलयालम और मराठी में हज़ारों मुफ़्त कहानियाँ उपलब्ध हैं।')),
        h('a', { class: 'btn pri sm', href: 'https://storyweaver.org.in/', target: '_blank', rel: 'noopener noreferrer' }, '📖 Open StoryWeaver (Free) ↗')));
      return;
    }

    /* ---------- 2. DEVELOPING A STORY (5-STEP STORY BUILDER) ---------- */
    if (sub === 'story-builder') {
      var pr = d.storyPrompts || {};
      var fields = [
        { k: 'title', lbl: '✨ Story Title', ph: 'e.g., The Secret of the Banyan Tree', chips: [] },
        { k: 'hero', lbl: '1. Main Character (Who?)', ph: 'Who is your story about?', chips: pr.heroes || [] },
        { k: 'setting', lbl: '2. Setting (Where & When?)', ph: 'Where does it happen?', chips: pr.settings || [] },
        { k: 'problem', lbl: '3. The Problem (What goes wrong?)', ph: 'What challenge do they face?', chips: pr.problems || [] },
        { k: 'solution', lbl: '4. How They Solve It', ph: 'What clever or kind action solves it?', chips: pr.solutions || [] },
        { k: 'moral', lbl: '5. Ending & Moral', ph: 'What lesson does the story leave?', chips: pr.morals || [] }
      ];
      var vals = { title: '', hero: '', setting: '', problem: '', solution: '', moral: '' };
      var form = h('div', { class: 'card' },
        h('h2', { style: 'margin:0 0 6px' }, '✍️ ' + T('Developing a Story — 5-Step Story Builder', 'कहानी बनाएँ — 5 आसान कदम')),
        h('p', { class: 'muted small', style: 'margin:0 0 12px' }, T('Tap any idea chip or write your own words! Watch your complete story assemble live below.', 'किसी भी आइडिया चिप पर टैप करें या अपने शब्द लिखें! नीचे आपकी पूरी कहानी तैयार हो जाएगी।')));

      var preview = h('div', { class: 'card ls-script-card', style: 'margin-top:14px' });
      function drawPreview() {
        var title = vals.title.trim() || 'My Story';
        var body = '';
        if (vals.hero || vals.setting || vals.problem || vals.solution) {
          body = 'Once upon a time, ' + (vals.hero || 'a young hero') + ' ' + (vals.setting || 'in a bright town') + ' ' + (vals.problem || 'faced a big challenge') + '. ' +
            'Instead of giving up, they ' + (vals.solution || 'found a brave and kind solution') + '. ' +
            (vals.moral ? 'In the end, everyone learned: ' + vals.moral : '');
        }
        preview.innerHTML = '';
        preview.appendChild(h('h3', { style: 'margin:0 0 8px' }, '📖 ' + title));
        preview.appendChild(h('p', { style: 'margin:0 0 12px;line-height:1.7' }, body || T('Start picking chips or typing above to see your story appear here!', 'ऊपर चिप्स चुनें या लिखें — आपकी कहानी यहाँ दिखेगी!')));
        if (body) {
          preview.appendChild(h('div', { class: 'row wrap', style: 'gap:8px' },
            h('button', {
              class: 'btn pri sm', type: 'button',
              onclick: function () {
                if (MB.delight) MB.delight.openCertificate({ achievement: 'Young Author: “' + title + '”', detail: 'Created an original story on Pillalu English', stars: 3, subject: 'english' });
              }
            }, '🏆 ' + T('Get Young Author Certificate', 'लेखक प्रमाण-पत्र पाएँ')),
            h('button', {
              class: 'btn sm', type: 'button',
              onclick: function () {
                if (navigator.clipboard) navigator.clipboard.writeText(title + '\n\n' + body);
              }
            }, '📋 ' + T('Copy Story', 'कहानी कॉपी करें'))));
        }
      }

      fields.forEach(function (f) {
        var inp = h('input', { type: 'text', class: 'cert-inp', placeholder: f.ph });
        inp.addEventListener('input', function () { vals[f.k] = inp.value; drawPreview(); });
        var grp = h('div', { style: 'margin-bottom:12px' },
          h('label', { style: 'display:block;font-weight:700;font-size:.9rem;margin-bottom:4px' }, f.lbl),
          inp);
        if (f.chips.length) {
          var row = h('div', { class: 'row wrap', style: 'gap:6px;margin-top:6px' });
          f.chips.forEach(function (ch) {
            row.appendChild(h('button', {
              class: 'chip', type: 'button', style: 'font-size:.8rem;padding:4px 10px',
              onclick: function () { inp.value = ch; vals[f.k] = ch; drawPreview(); }
            }, '+ ' + ch));
          });
          grp.appendChild(row);
        }
        form.appendChild(grp);
      });

      el.appendChild(form);
      el.appendChild(preview);
      drawPreview();
      return;
    }

    /* ---------- 3. PASSAGE WRITING & READING COMPREHENSION ---------- */
    if (sub === 'passage') {
      var topic = (d.passageTopics && d.passageTopics[0]) || 'My Favourite Season';
      var pwCard = h('div', { class: 'card' },
        h('h2', { style: 'margin:0 0 6px' }, '📝 ' + T('Guided Passage Writing Studio', 'अनुच्छेद लेखन स्टूडियो')),
        h('p', { class: 'muted small', style: 'margin:0 0 10px' }, T('Pick a topic and build a strong 4-part paragraph (Topic → Detail 1 → Detail 2 → Closing).', 'एक विषय चुनें और 4 हिस्सों में सुंदर अनुच्छेद लिखें।')));

      var topicRow = h('div', { class: 'row wrap', style: 'gap:6px;margin-bottom:12px' });
      var tTitle = h('h3', { style: 'margin:0 0 8px;color:var(--pri-t)' }, topic);
      function drawTopics() {
        topicRow.innerHTML = '';
        (d.passageTopics || []).forEach(function (tp) {
          topicRow.appendChild(h('button', {
            class: 'chip' + (topic === tp ? ' on' : ''), type: 'button',
            onclick: function () { topic = tp; tTitle.textContent = tp; drawTopics(); }
          }, tp));
        });
      }
      drawTopics();
      pwCard.appendChild(topicRow);
      pwCard.appendChild(tTitle);

      var ta = h('textarea', {
        class: 'fb-ta', rows: '6',
        placeholder: 'Sentence 1 (Topic): Introduce the subject clearly.\nSentence 2–3 (Details): Give two examples or reasons.\nSentence 4 (Closing): Share what you feel or learned.'
      });
      var wc = h('p', { class: 'muted small', style: 'margin:6px 0 10px' }, 'Words: 0 · Goal: 40–80 words');
      ta.addEventListener('input', function () {
        var n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
        wc.textContent = 'Words: ' + n + (n >= 40 ? ' · ✅ Great paragraph length!' : ' · Goal: 40–80 words');
      });
      pwCard.appendChild(ta);
      pwCard.appendChild(wc);
      pwCard.appendChild(h('div', { class: 'row wrap', style: 'gap:8px' },
        h('button', {
          class: 'btn pri sm', type: 'button',
          onclick: function () {
            if (MB.delight) MB.delight.openCertificate({ achievement: 'Passage Writing: ' + topic, detail: 'Completed a guided writing passage on Pillalu English', stars: 3, subject: 'english' });
          }
        }, '🏆 ' + T('Earn Writing Certificate', 'लेखन प्रमाण-पत्र पाएँ')),
        h('button', {
          class: 'btn sm', type: 'button',
          onclick: function () { if (navigator.clipboard) navigator.clipboard.writeText(topic + '\n\n' + ta.value.trim()); }
        }, '📋 ' + T('Copy Passage', 'अनुच्छेद कॉपी करें'))));
      el.appendChild(pwCard);

      // Reading Comprehension Passages
      el.appendChild(h('h2', { style: 'margin:18px 0 10px' }, '🔎 ' + T('Reading Comprehension Practice (Classes 3–10)', 'पठन बोध अभ्यास (कक्षा 3–10)')));
      (d.comprehensions || []).forEach(function (cp) {
        var box = h('div', { class: 'card', style: 'margin-bottom:12px' },
          h('span', { class: 'badge' }, cp.level),
          h('h3', { style: 'margin:6px 0' }, cp.title),
          h('p', { style: 'line-height:1.7;margin:0 0 12px' }, cp.text));
        (cp.questions || []).forEach(function (q, qi) {
          var qBox = h('div', { style: 'margin-top:8px;padding-top:8px;border-top:1px solid var(--field)' },
            h('b', { style: 'display:block;margin-bottom:6px;font-size:.92rem' }, (qi + 1) + '. ' + q.q));
          var fb = h('p', { class: 'small', style: 'margin:6px 0 0;font-weight:700' });
          var optsRow = h('div', { class: 'row wrap', style: 'gap:6px' });
          q.opts.forEach(function (op, oi) {
            optsRow.appendChild(h('button', {
              class: 'chip', type: 'button',
              onclick: function () {
                fb.textContent = oi === q.ans ? '✅ Correct!' : '💡 Try again — re-read the passage carefully.';
                fb.style.color = oi === q.ans ? '#059669' : '#D97706';
              }
            }, op));
          });
          qBox.appendChild(optsRow);
          qBox.appendChild(fb);
          box.appendChild(qBox);
        });
        el.appendChild(box);
      });
      return;
    }

    /* ---------- 4. OPEN & SCERT STATE-BOARD BOOKS DIRECTORY ---------- */
    if (sub === 'books') {
      el.appendChild(h('div', { class: 'card', style: 'margin-bottom:12px' },
        h('h2', { style: 'margin:0 0 6px' }, '🏛️ ' + T('Official Free NCERT, State Board (SCERT) & Open Storybooks', 'आधिकारिक मुफ़्त NCERT, राज्य बोर्ड (SCERT) और कहानी पुस्तकें')),
        h('p', { class: 'muted small', style: 'margin:0' }, T('We link only 100% legal, free government & open-licensed portals (no pirated private books).', 'हम केवल 100% वैध, मुफ़्त सरकारी और ओपन-लाइसेंस पोर्टल से जोड़ते हैं।'))));
      var bGrid = h('div', { class: 'ls-grid' });
      (d.openBooks || []).forEach(function (bk) {
        bGrid.appendChild(h('a', { class: 'card ls-card', href: bk.url, target: '_blank', rel: 'noopener noreferrer' },
          h('span', { class: 'badge' }, bk.tag),
          h('h3', { style: 'margin:8px 0 4px' }, bk.name + ' ↗'),
          h('p', { class: 'muted small', style: 'margin:0' }, bk.desc)));
      });
      el.appendChild(bGrid);
    }
  };

  function renderStoryReader(el, st) {
    var idx = 0, answered = false;
    var box = h('div', { class: 'card' });
    el.appendChild(h('div', { class: 'row', style: 'margin-bottom:10px' },
      h('a', { class: 'btn sm', href: '/english/stories' }, '← ' + T('All Storybooks', 'सभी कहानियाँ'))));
    el.appendChild(box);

    function draw() {
      box.innerHTML = '';
      var pg = st.pages[idx];
      box.appendChild(h('div', { class: 'row', style: 'justify-content:space-between;align-items:center' },
        h('span', { class: 'badge' }, st.cls + ' · ' + L(st.theme)),
        h('span', { class: 'muted small' }, 'Page ' + (idx + 1) + ' / ' + st.pages.length)));
      box.appendChild(h('h2', { style: 'margin:8px 0 6px' }, st.icon + ' ' + L(st.title)));
      box.appendChild(h('div', { class: 'story-art', 'aria-hidden': 'true' }, pg.art));
      box.appendChild(h('p', { style: 'font-size:1.08rem;line-height:1.75;margin:10px 0 14px' }, L(pg)));

      var nav = h('div', { class: 'row', style: 'justify-content:space-between;gap:8px' },
        idx > 0 ? h('button', { class: 'btn sm', type: 'button', onclick: function () { idx--; draw(); } }, '← Previous') : h('span'),
        idx < st.pages.length - 1
          ? h('button', { class: 'btn pri sm', type: 'button', onclick: function () { idx++; draw(); } }, 'Next Page →')
          : h('span', { class: 'badge live-pill' }, '🌟 Moral: ' + L(st.moral)));
      box.appendChild(nav);

      if (idx === st.pages.length - 1 && st.q) {
        var qBox = h('div', { style: 'margin-top:16px;padding-top:14px;border-top:1px solid var(--field)' },
          h('b', { style: 'display:block;margin-bottom:8px' }, '❓ Quick Check: ' + st.q.en));
        var fb = h('div', { style: 'margin-top:8px' });
        var row = h('div', { class: 'row wrap', style: 'gap:8px' });
        st.q.opts.forEach(function (op, oi) {
          row.appendChild(h('button', {
            class: 'chip', type: 'button',
            onclick: function () {
              fb.innerHTML = '';
              if (oi === st.q.ans) {
                answered = true;
                fb.appendChild(h('p', { style: 'color:#059669;font-weight:800;margin:0 0 8px' }, '🎉 Spot on! You finished the story!'));
                fb.appendChild(h('button', {
                  class: 'btn pri sm', type: 'button',
                  onclick: function () {
                    if (MB.delight) MB.delight.openCertificate({ achievement: 'Story Reader: ' + L(st.title), detail: st.cls + ' · ' + L(st.theme), stars: 3, subject: 'english' });
                  }
                }, '🏆 Download Certificate of Merit'));
              } else {
                fb.appendChild(h('p', { style: 'color:#D97706;font-weight:700;margin:0' }, '💡 Try another answer!'));
              }
            }
          }, op));
        });
        qBox.appendChild(row);
        qBox.appendChild(fb);
        box.appendChild(qBox);
      }
    }
    draw();
  }
})();
