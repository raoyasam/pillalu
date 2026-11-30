/* Hook illustrations: small hand-built inline SVGs (no image files, works offline). */
(function () {
  'use strict';
  var MB = window.MB, s = MB.s;
  var INK = '#1F2340';
  var SC = (MB.scenes = {});

  function frame(kids, nosun) {
    return s('svg', { viewBox: '0 0 320 170', class: 'scene', role: 'img', 'aria-hidden': 'true' },
      s('rect', { x: 0, y: 0, width: 320, height: 170, rx: 18, fill: '#FFF1D6' }),
      nosun ? null : s('circle', { cx: 285, cy: 28, r: 15, fill: '#FFD36B' }),
      s('rect', { x: 0, y: 140, width: 320, height: 30, rx: 0, fill: '#F6DFAE' }),
      kids);
  }

  function kid(x, y, shirt, hair) {
    return s('g', null,
      s('rect', { x: x - 14, y: y + 12, width: 28, height: 28, rx: 9, fill: shirt }),
      s('circle', { cx: x, cy: y, r: 13, fill: '#E3A878' }),
      s('path', { d: 'M' + (x - 13) + ' ' + (y - 1) + ' Q' + x + ' ' + (y - 24) + ' ' + (x + 13) + ' ' + (y - 1) + ' Q' + x + ' ' + (y - 8) + ' ' + (x - 13) + ' ' + (y - 1) + 'Z', fill: hair || '#2B2340' }),
      s('circle', { cx: x - 4.5, cy: y + 1, r: 1.6, fill: INK }),
      s('circle', { cx: x + 4.5, cy: y + 1, r: 1.6, fill: INK }),
      s('path', { d: 'M' + (x - 4) + ' ' + (y + 6) + ' Q' + x + ' ' + (y + 10) + ' ' + (x + 4) + ' ' + (y + 6), stroke: INK, 'stroke-width': 1.4, fill: 'none', 'stroke-linecap': 'round' }));
  }

  function txt(x, y, str, size, anchor, weight) {
    return s('text', { x: x, y: y, 'font-size': size || 12, 'text-anchor': anchor || 'middle', 'font-weight': weight || 700, fill: INK }, str);
  }

  function slab(x, y, w, h, parts, eaten, fill) {
    var g = s('g', null);
    g.appendChild(s('rect', { x: x, y: y, width: w, height: h, rx: 7, fill: fill || '#D9923A', stroke: INK, 'stroke-width': 2.5 }));
    for (var i = 1; i < parts; i++) g.appendChild(s('line', { x1: x + i * w / parts, x2: x + i * w / parts, y1: y, y2: y + h, stroke: INK, 'stroke-width': 1.6 }));
    for (var j = 0; j < eaten; j++) g.appendChild(s('rect', { x: x + j * w / parts + 2, y: y + 2, width: w / parts - 4, height: h - 4, rx: 4, fill: '#FFF1D6', 'stroke-dasharray': '4 3', stroke: INK, 'stroke-width': 1 }));
    return g;
  }

  /* one slab, four friends */
  SC.slab_share = function () {
    var kids = [[60, '#4B3FD8'], [125, '#E4577F'], [195, '#19B6C8'], [260, '#23A66B']];
    var g = s('g', null, slab(70, 26, 180, 52, 1, 0));
    for (var i = 0; i < 9; i++) g.appendChild(s('circle', { cx: 86 + i * 19, cy: 40 + (i % 2) * 20, r: 3, fill: '#F6D08A' }));
    kids.forEach(function (k) { g.appendChild(kid(k[0], 100, k[1])); });
    g.appendChild(s('path', { d: 'M160 82 L160 90', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '3 3' }));
    return frame(g);
  };

  /* Asha 1 of 2, Ravi 3 of 6 */
  SC.two_chikki = function (cfg) {
    var lab = (cfg && cfg.labels) || ['Asha', 'Ravi', '1 of 2', '3 of 6'];
    var g = s('g', null,
      kid(80, 38, '#E4577F'), kid(240, 38, '#4B3FD8'),
      slab(15, 80, 130, 38, 2, 1), slab(175, 80, 130, 38, 6, 3),
      txt(80, 135, lab[2], 12), txt(240, 135, lab[3], 12),
      txt(80, 70, lab[0], 13), txt(240, 70, lab[1], 13));
    return frame(g);
  };

  /* ribbons of 1/2 m and 1/3 m next to a 1 m ruler */
  SC.ribbon = function (cfg) {
    var lab = (cfg && cfg.labels) || ['1 m', 'diya', 'gift', '?'];
    var g = s('g', null);
    g.appendChild(s('rect', { x: 10, y: 22, width: 300, height: 14, rx: 4, fill: '#fff', stroke: INK, 'stroke-width': 2 }));
    g.appendChild(txt(160, 17, lab[0], 11));
    g.appendChild(s('rect', { x: 10, y: 62, width: 150, height: 22, rx: 5, fill: '#E4577F', stroke: INK, 'stroke-width': 2 }));
    g.appendChild(s('rect', { x: 10, y: 100, width: 100, height: 22, rx: 5, fill: '#19B6C8', stroke: INK, 'stroke-width': 2 }));
    // diya
    g.appendChild(s('ellipse', { cx: 200, cy: 78, rx: 20, ry: 8, fill: '#C46A2B', stroke: INK, 'stroke-width': 2 }));
    g.appendChild(s('path', { d: 'M200 68 Q193 58 200 48 Q207 58 200 68Z', fill: '#FFB020', stroke: INK, 'stroke-width': 1.6 }));
    g.appendChild(txt(200, 100, lab[1], 11));
    // gift
    g.appendChild(s('rect', { x: 170, y: 108, width: 34, height: 26, rx: 3, fill: '#fff', stroke: INK, 'stroke-width': 2 }));
    g.appendChild(s('line', { x1: 187, x2: 187, y1: 108, y2: 134, stroke: '#19B6C8', 'stroke-width': 4 }));
    g.appendChild(txt(187, 148, lab[2], 11));
    g.appendChild(s('text', { x: 270, y: 112, 'font-size': 44, 'text-anchor': 'middle', 'font-weight': 800, fill: '#4B3FD8' }, lab[3]));
    return frame(g, true);
  };

  /* Kamla's field */
  SC.field = function () {
    var g = s('g', null);
    g.appendChild(s('rect', { x: 70, y: 30, width: 200, height: 100, rx: 8, fill: '#8CCB6B', stroke: INK, 'stroke-width': 2.5 }));
    g.appendChild(s('rect', { x: 70, y: 30, width: 150, height: 100, rx: 8, fill: '#E8C25A' }));
    for (var i = 1; i < 4; i++) g.appendChild(s('line', { x1: 70 + i * 50, x2: 70 + i * 50, y1: 30, y2: 130, stroke: INK, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }));
    for (var r = 0; r < 5; r++) for (var c = 0; c < 8; c++) {
      var x = 82 + c * 25, y = 44 + r * 18;
      g.appendChild(s('path', { d: 'M' + x + ' ' + (y + 10) + ' L' + x + ' ' + y + ' M' + x + ' ' + (y + 4) + ' L' + (x - 4) + ' ' + y + ' M' + x + ' ' + (y + 4) + ' L' + (x + 4) + ' ' + y, stroke: c < 6 ? '#9A6B12' : '#2F7D32', 'stroke-width': 1.6, fill: 'none', 'stroke-linecap': 'round' }));
    }
    g.appendChild(s('rect', { x: 70, y: 30, width: 200, height: 100, rx: 8, fill: 'none', stroke: INK, 'stroke-width': 2.5 }));
    g.appendChild(kid(36, 108, '#E4577F', '#fff'));
    return frame(g);
  };
})();
