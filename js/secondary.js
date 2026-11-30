/* MathBridge Secondary (Classes 9-10): NCERT Ganita Manjari (Class 9 Parts I & II) & Mathematics (Class 10).
   Loaded after js/middle.js; registers all 28 chapters, generators and cross-stage bridges into MB.middle. Plain ES5. */
(function () {
  'use strict';
  var MB = window.MB, M = MB.middle;
  if (!M || !M.register) return;
  var H = M.helpers, T = H.T, R = H.R, ri = H.ri, pick = H.pick, shuffle = H.shuffle, txt = H.txt,
    gcd = H.gcd, lcm = H.lcm, fmt = H.fmt, numOpts = H.numOpts, Q = H.Q, mathBox = H.mathBox,
    rightTriSVG = H.rightTriSVG, circleSVG = H.circleSVG;

  var SGEN = {};

  // ==================== CLASS 9 PART I ====================
  // Ch 1: Coordinates (Quadrants & Axis Distance)
  SGEN.s9_p1_ch1 = function () {
    var x = ri(1, 7) * (R(2) ? 1 : -1), y = ri(1, 7) * (R(2) ? 1 : -1);
    var q = x > 0 && y > 0 ? 'I' : x < 0 && y > 0 ? 'II' : x < 0 && y < 0 ? 'III' : 'IV';
    var labels = { I: T('Quadrant I', 'पहला चतुर्थांश'), II: T('Quadrant II', 'दूसरा चतुर्थांश'), III: T('Quadrant III', 'तीसरा चतुर्थांश'), IV: T('Quadrant IV', 'चौथा चतुर्थांश') };
    return Q(T('In which quadrant does the point (' + x + ', ' + y + ') lie?', 'बिंदु (' + x + ', ' + y + ') किस चतुर्थांश में स्थित है?'),
      mathBox('P(' + x + ', ' + y + ')'),
      [txt(labels.I), txt(labels.II), txt(labels.III), txt(labels.IV)], txt(labels[q]),
      T('Signs are (' + (x > 0 ? '+' : '−') + ', ' + (y > 0 ? '+' : '−') + '), which is ' + labels[q].en + '.', 'चिह्न (' + (x > 0 ? '+' : '−') + ', ' + (y > 0 ? '+' : '−') + ') हैं, यानी ' + labels[q].hi + '।'));
  };

  // Ch 2: Linear Polynomials (Zero of ax + b)
  SGEN.s9_p1_ch2 = function () {
    var a = ri(2, 6), r = ri(1, 6) * (R(2) ? 1 : -1), b = -a * r;
    var expr = a + 'x ' + (b >= 0 ? '+ ' + b : '− ' + (-b));
    return Q(T('Find the zero of the linear polynomial p(x) = ' + expr + '.', 'रैखिक बहुपद p(x) = ' + expr + ' का शून्यक ज्ञात करो।'),
      mathBox('p(x) = ' + expr), numOpts(r, 4, null, 4, [-r, r + 1, r - 1]), r,
      T('Set ' + expr + ' = 0 → ' + a + 'x = ' + (-b) + ' → x = ' + r + '.', expr + ' = 0 रखो → x = ' + r + '।'));
  };

  // Ch 3: The World of Numbers (Rational/Irrational & Fractional Powers)
  SGEN.s9_p1_ch3 = function () {
    if (R(2) === 0) {
      var bases = [[8, 2, 3, 2, 4], [27, 3, 3, 2, 9], [16, 2, 4, 3, 8], [25, 5, 2, 1, 5], [64, 4, 3, 2, 16]];
      var p = pick(bases), pow = p[3] === 1 ? '1/2' : p[3] + '/' + p[2];
      return Q(T('Evaluate ' + p[0] + '<sup>' + pow + '</sup>.', p[0] + '<sup>' + pow + '</sup> का मान निकालो।'),
        mathBox(p[0] + '<sup>' + pow + '</sup> = ?'), numOpts(p[4], 5, 1, 4, [p[1], p[4] * 2, Math.max(1, p[4] - 2)]), p[4],
        T(p[0] + ' = ' + p[1] + '<sup>' + p[2] + '</sup>, so (' + p[1] + '<sup>' + p[2] + '</sup>)<sup>' + pow + '</sup> = ' + p[1] + '<sup>' + p[3] + '</sup> = ' + p[4] + '.', p[0] + ' = ' + p[1] + '<sup>' + p[2] + '</sup>, इसलिए उत्तर ' + p[4] + ' है।'));
    }
    var irr = pick(['√2', '√3', '√5', '√7', 'π']), rats = ['√4', '√9', '√16', '√25', '0.75', '{3/4}'];
    var opts = [irr];
    while (opts.length < 4) { var x = pick(rats); if (opts.indexOf(x) < 0) opts.push(x); }
    return Q(T('Which of these is an IRRATIONAL number?', 'इनमें से कौन-सी अपरिमेय (Irrational) संख्या है?'),
      null, shuffle(opts), irr,
      T(irr + ' cannot be written as a fraction p/q with integers. The others simplify to exact rational numbers!', irr + ' को p/q भिन्न में नहीं लिखा जा सकता; बाक़ी सब परिमेय हैं!'));
  };

  // Ch 4: Exploring Algebraic Identities
  SGEN.s9_p1_ch4 = function () {
    var a = ri(2, 6), b = ri(2, 6); while (b === a) b = ri(2, 7);
    var sum = a + b, prod = a * b, ans = '(x + ' + a + ')(x + ' + b + ')';
    var opts = shuffle([ans, '(x + ' + sum + ')(x + 1)', '(x − ' + a + ')(x − ' + b + ')', '(x + ' + a + ')(x + ' + (b + 1) + ')']);
    return Q(T('Factorise x² + ' + sum + 'x + ' + prod + '.', 'x² + ' + sum + 'x + ' + prod + ' का गुणनखंड करो।'),
      mathBox('x² + ' + sum + 'x + ' + prod), opts, ans,
      T(a + ' + ' + b + ' = ' + sum + ' and ' + a + ' × ' + b + ' = ' + prod + ' → ' + ans + '.', a + ' + ' + b + ' = ' + sum + ' और ' + a + ' × ' + b + ' = ' + prod + ' → ' + ans + '।'));
  };

  // Ch 5: Circles (Central vs Circumference & Cyclic Quadrilateral)
  SGEN.s9_p1_ch5 = function () {
    if (R(2) === 0) {
      var half = ri(25, 75), cen = half * 2;
      return Q(T('An arc makes ' + cen + '° at the centre of a circle. What angle does it make on the remaining circle?', 'एक चाप वृत्त के केंद्र पर ' + cen + '° का कोण बनाता है। शेष परिधि पर बना कोण कितना होगा?'),
        mathBox('Centre = ' + cen + '°  →  Circumference = ?'),
        numOpts(half, 15, 10, 4, [cen, 180 - cen, half + 10]).map(function (v) { return v + '°'; }), half + '°',
        T('Angle at circumference = ½ × Angle at centre = ½ × ' + cen + '° = ' + half + '°.', 'परिधि का कोण = ½ × केंद्र का कोण = ' + half + '°।'));
    }
    var a = ri(55, 125), c = 180 - a;
    return Q(T('ABCD is a cyclic quadrilateral with ∠A = ' + a + '°. Find the opposite angle ∠C.', 'चक्रीय चतुर्भुज ABCD में ∠A = ' + a + '° है। सम्मुख कोण ∠C निकालो।'),
      mathBox('∠A + ∠C = 180°'),
      numOpts(c, 15, 20, 4, [a, 360 - a, c + 10]).map(function (v) { return v + '°'; }), c + '°',
      T('Opposite angles of a cyclic quadrilateral sum to 180°: 180° − ' + a + '° = ' + c + '°.', 'चक्रीय चतुर्भुज के सम्मुख कोणों का योग 180° है: 180° − ' + a + '° = ' + c + '°।'));
  };

  // Ch 6: Heron's Formula
  SGEN.s9_p1_ch6 = function () {
    var tris = [[3, 4, 5, 6], [6, 8, 10, 24], [5, 12, 13, 30], [7, 24, 25, 84], [8, 15, 17, 60], [13, 14, 15, 84]];
    var t = pick(tris), s = (t[0] + t[1] + t[2]) / 2;
    return Q(T('Use Heron’s formula to find the area of a triangle with sides ' + t[0] + ', ' + t[1] + ' and ' + t[2] + ' cm.', t[0] + ', ' + t[1] + ' और ' + t[2] + ' सेमी भुजाओं वाले त्रिभुज का क्षेत्रफल हीरोन सूत्र से निकालो।'),
      mathBox('a = ' + t[0] + ', b = ' + t[1] + ', c = ' + t[2] + '  (s = ' + s + ')'),
      numOpts(t[3], 12, 4, 4, [s, t[0] + t[1] + t[2], t[3] * 2]), t[3],
      T('s = ' + s + '. Area = √(' + s + ' × ' + (s - t[0]) + ' × ' + (s - t[1]) + ' × ' + (s - t[2]) + ') = ' + t[3] + ' sq cm.', 's = ' + s + ', क्षेत्रफल = ' + t[3] + ' वर्ग सेमी।'));
  };

  // Ch 7: Probability (Class 9)
  SGEN.s9_p1_ch7 = function () {
    var r = ri(2, 5), b = ri(2, 5), g = ri(1, 4), tot = r + b + g;
    var gg = gcd(b, tot), ans = '{' + (b / gg) + '/' + (tot / gg) + '}';
    var opts = [ans, '{' + (r / gcd(r, tot)) + '/' + (tot / gcd(r, tot)) + '}', '{' + (g / gcd(g, tot)) + '/' + (tot / gcd(g, tot)) + '}', '{' + b + '/' + (r + g) + '}'];
    var uniq = []; opts.forEach(function (x) { if (uniq.indexOf(x) < 0) uniq.push(x); });
    for (var k = 1; uniq.length < 4; k++) { var f = '{' + k + '/' + (tot + 1) + '}'; if (uniq.indexOf(f) < 0) uniq.push(f); }
    return Q(T('A bag has ' + r + ' red, ' + b + ' blue and ' + g + ' green balls. What is P(blue)?', 'एक थैले में ' + r + ' लाल, ' + b + ' नीली और ' + g + ' हरी गेंदें हैं। P(नीली) क्या है?'),
      mathBox('Total = ' + tot), shuffle(uniq), ans,
      T('Favourable = ' + b + ', total = ' + tot + ' → {' + b + '/' + tot + '} = ' + ans + '.', 'अनुकूल = ' + b + ', कुल = ' + tot + ' → ' + ans + '।'));
  };

  // Ch 8: Sequences and Progressions
  SGEN.s9_p1_ch8 = function () {
    var a = ri(2, 9), d = ri(2, 6), n = ri(6, 12), ans = a + (n - 1) * d;
    return Q(T('Find term #' + n + ' of the arithmetic sequence: ' + a + ', ' + (a + d) + ', ' + (a + 2 * d) + '…', 'समांतर अनुक्रम ' + a + ', ' + (a + d) + ', ' + (a + 2 * d) + '… का ' + n + 'वाँ पद निकालो।'),
      mathBox('a = ' + a + ',  d = ' + d + ',  n = ' + n),
      numOpts(ans, 6, 5, 4, [a + n * d, ans - d, ans + d]), ans,
      T('aₙ = a + (n − 1)d = ' + a + ' + ' + (n - 1) + ' × ' + d + ' = ' + ans + '.', 'aₙ = ' + a + ' + ' + (n - 1) + ' × ' + d + ' = ' + ans + '।'));
  };

  // ==================== CLASS 9 PART II ====================
  // Ch 9: Propositions and Converses
  SGEN.s9_p2_ch9 = function () {
    var qs = [
      [T('Which number is a counterexample to "All prime numbers are odd"?', '"सभी अभाज्य संख्याएँ विषम हैं" का प्रतिउदाहरण कौन-सी संख्या है?'), ['2', '3', '4', '9'], '2', T('2 is a prime number, and 2 is EVEN — one counterexample disproves the claim!', '2 अभाज्य है और सम है — यही एक प्रतिउदाहरण दावे को ग़लत सिद्ध करता है!')],
      [T('"If a shape is a square, it has 4 equal sides." Is the CONVERSE always true?', '"यदि आकृति वर्ग है, तो 4 भुजाएँ बराबर हैं।" क्या इसका विलोम हमेशा सत्य है?'), [txt(T('No (a rhombus is a counterexample)', 'नहीं (समचतुर्भुज प्रतिउदाहरण है)')), txt(T('Yes, always true', 'हाँ, हमेशा सत्य'))], txt(T('No (a rhombus is a counterexample)', 'नहीं (समचतुर्भुज प्रतिउदाहरण है)')), T('A rhombus also has 4 equal sides without 90° angles!', 'समचतुर्भुज की भी 4 बराबर भुजाएँ होती हैं, पर वह ज़रूरी नहीं वर्ग हो!')],
      [T('"If x = 3, then x² = 9." Which value is a counterexample to the CONVERSE ("If x² = 9, then x = 3")?', '"यदि x² = 9, तो x = 3" का प्रतिउदाहरण क्या है?'), ['x = −3', 'x = 3', 'x = 9', 'x = 0'], 'x = −3', T('(−3)² = 9, yet x = −3 ≠ 3!', '(−3)² = 9 होता है, पर x = −3 ≠ 3!')]
    ];
    var p = pick(qs);
    return Q(p[0], null, shuffle(p[1]), p[2], p[3]);
  };

  // Ch 10: Understanding Data (Class Mark & Class Size)
  SGEN.s9_p2_ch10 = function () {
    var lo = ri(1, 6) * 10, sz = pick([10, 20, 30]), hi = lo + sz, mark = (lo + hi) / 2;
    return Q(T('Find the CLASS MARK (midpoint) of the class interval ' + lo + '–' + hi + '.', 'वर्ग-अंतराल ' + lo + '–' + hi + ' का वर्ग-चिह्न (मध्यबिंदु) निकालो।'),
      mathBox(lo + ' – ' + hi), numOpts(mark, 10, 5, 4, [sz, lo, hi]), mark,
      T('Class mark = (' + lo + ' + ' + hi + ') ÷ 2 = ' + mark + '.', 'वर्ग-चिह्न = (' + lo + ' + ' + hi + ') ÷ 2 = ' + mark + '।'));
  };

  // Ch 11: World of Algorithms (Euclid's HCF)
  SGEN.s9_p2_ch11 = function () {
    var pairs = [[48, 18], [56, 21], [60, 24], [45, 30], [72, 27], [84, 36]];
    var p = pick(pairs), ans = gcd(p[0], p[1]);
    return Q(T('Use Euclid’s algorithm to find HCF(' + p[0] + ', ' + p[1] + ').', 'यूक्लिड एल्गोरिद्म से HCF(' + p[0] + ', ' + p[1] + ') निकालो।'),
      mathBox('HCF(' + p[0] + ', ' + p[1] + ') = ?'), numOpts(ans, 5, 1, 4, [p[0] % p[1] || ans + 3, ans * 2, Math.max(1, ans - 2)]), ans,
      T('Repeatedly replace (a, b) with (b, a mod b) until remainder is 0 → HCF = ' + ans + '.', 'शेषफल 0 आने तक भाग दोहराने पर अंतिम भाजक ' + ans + ' मिलता है।'));
  };

  // Ch 12: Quadrilaterals (Mid-point Theorem)
  SGEN.s9_p2_ch12 = function () {
    var de = ri(4, 12), bc = de * 2, askBC = R(2) === 0;
    return Q(askBC ? T('In △ABC, D and E are midpoints of AB and AC. If DE = ' + de + ' cm, find BC.', '△ABC में D और E, AB व AC के मध्यबिंदु हैं। यदि DE = ' + de + ' सेमी, तो BC निकालो।')
      : T('In △ABC, D and E are midpoints of AB and AC. If BC = ' + bc + ' cm, find DE.', '△ABC में D और E, AB व AC के मध्यबिंदु हैं। यदि BC = ' + bc + ' सेमी, तो DE निकालो।'),
      mathBox('DE ∥ BC  and  DE = ½ BC'), numOpts(askBC ? bc : de, 5, 2, 4, [askBC ? de : bc, (askBC ? bc : de) + 2]), askBC ? bc : de,
      T('By the Mid-point Theorem, DE = ½ BC (so BC = 2 × DE). Answer = ' + (askBC ? bc : de) + ' cm.', 'मध्य-बिंदु प्रमेय से DE = ½ BC। उत्तर = ' + (askBC ? bc : de) + ' सेमी।'));
  };

  // Ch 13: Two Variables, One Line
  SGEN.s9_p2_ch13 = function () {
    var a = ri(2, 4), x = ri(1, 5), k = ri(1, 7), c = a * x + k;
    return Q(T('If (' + x + ', k) is a solution of ' + a + 'x + y = ' + c + ', find k.', 'यदि (' + x + ', k) समीकरण ' + a + 'x + y = ' + c + ' का हल है, तो k निकालो।'),
      mathBox(a + 'x + y = ' + c + '   at (' + x + ', k)'), numOpts(k, 4, 0, 4, [c - x, k + 2, Math.max(0, k - 2)]), k,
      T('Substitute x = ' + x + ': ' + a + '(' + x + ') + k = ' + c + ' → k = ' + c + ' − ' + (a * x) + ' = ' + k + '.', 'x = ' + x + ' रखो → k = ' + k + '।'));
  };

  // Ch 14: Surface Area and Volume (Cone / Sphere / Hemisphere)
  SGEN.s9_p2_ch14 = function () {
    if (R(2) === 0) {
      var tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [7, 24, 25]]);
      return Q(T('A cone has radius r = ' + tr[0] + ' cm and height h = ' + tr[1] + ' cm. Find its slant height l.', 'एक शंकु की त्रिज्या r = ' + tr[0] + ' सेमी और ऊँचाई h = ' + tr[1] + ' सेमी है। तिर्यक ऊँचाई l निकालो।'),
        mathBox('l = √(r² + h²)'), numOpts(tr[2], 4, 2, 4, [tr[0] + tr[1], tr[2] + 1, tr[2] - 1]), tr[2],
        T('l = √(' + tr[0] + '² + ' + tr[1] + '²) = ' + tr[2] + ' cm.', 'l = √(' + tr[0] + '² + ' + tr[1] + '²) = ' + tr[2] + ' सेमी।'));
    }
    var r = pick([7, 14]), sa = 4 * 22 * r * r / 7;
    return Q(T('Find the surface area of a sphere of radius ' + r + ' cm (use π = {22/7}).', r + ' सेमी त्रिज्या वाले गोले का पृष्ठीय क्षेत्रफल निकालो (π = {22/7})।'),
      circleSVG(r, 'r = ' + r + ' cm'), numOpts(sa, 80, 100, 4, [sa / 2, sa / 4, sa + 44]), sa,
      T('Surface area of a sphere = 4πr² = 4 × {22/7} × ' + r + ' × ' + r + ' = ' + sa + ' sq cm.', 'गोले का पृष्ठीय क्षेत्रफल = 4πr² = ' + sa + ' वर्ग सेमी।'));
  };

  // ==================== CLASS 10: Mathematics ====================
  // Ch 1: Real Numbers (HCF * LCM = a * b)
  SGEN.s10_ch1 = function () {
    var pairs = [[12, 18], [15, 25], [18, 24], [20, 30], [16, 24], [14, 21]];
    var p = pick(pairs), h = gcd(p[0], p[1]), l = lcm(p[0], p[1]);
    return Q(T('If HCF(' + p[0] + ', ' + p[1] + ') = ' + h + ', find LCM(' + p[0] + ', ' + p[1] + ').', 'यदि HCF(' + p[0] + ', ' + p[1] + ') = ' + h + ' है, तो LCM(' + p[0] + ', ' + p[1] + ') निकालो।'),
      mathBox('HCF × LCM = ' + p[0] + ' × ' + p[1]), numOpts(l, 12, 6, 4, [p[0] * p[1], l + h, Math.max(2, l - h)]), l,
      T('LCM = (' + p[0] + ' × ' + p[1] + ') ÷ ' + h + ' = ' + l + '.', 'LCM = (' + p[0] + ' × ' + p[1] + ') ÷ ' + h + ' = ' + l + '।'));
  };

  // Ch 2: Polynomials (Sum & Product of Zeros)
  SGEN.s10_ch2 = function () {
    var r1 = ri(1, 5), r2 = ri(2, 6), sum = r1 + r2, prod = r1 * r2, askSum = R(2) === 0;
    return Q(askSum ? T('Find the SUM of zeros (α + β) of x² − ' + sum + 'x + ' + prod + '.', 'x² − ' + sum + 'x + ' + prod + ' के शून्यकों का योग (α + β) निकालो।')
      : T('Find the PRODUCT of zeros (αβ) of x² − ' + sum + 'x + ' + prod + '.', 'x² − ' + sum + 'x + ' + prod + ' के शून्यकों का गुणनफल (αβ) निकालो।'),
      mathBox('p(x) = x² − ' + sum + 'x + ' + prod),
      numOpts(askSum ? sum : prod, 4, null, 4, [askSum ? -sum : -prod, askSum ? prod : sum]), askSum ? sum : prod,
      askSum ? T('α + β = −b/a = −(−' + sum + ')/1 = ' + sum + '.', 'α + β = −b/a = ' + sum + '।')
        : T('αβ = c/a = ' + prod + '/1 = ' + prod + '.', 'αβ = c/a = ' + prod + '।'));
  };

  // Ch 3: Pair of Linear Equations
  SGEN.s10_ch3 = function () {
    var x = ri(4, 10), y = ri(1, x - 1), s1 = x + y, s2 = x - y;
    return Q(T('Solve the pair: x + y = ' + s1 + ' and x − y = ' + s2 + '. What is x?', 'हल करो: x + y = ' + s1 + ' और x − y = ' + s2 + '। x का मान क्या है?'),
      mathBox('x + y = ' + s1 + '\nx − y = ' + s2), numOpts(x, 3, 1, 4, [y, x + 1, x - 1]), x,
      T('Add both equations: 2x = ' + (s1 + s2) + ' → x = ' + x + ' (and y = ' + y + ').', 'दोनों समीकरण जोड़ो: 2x = ' + (s1 + s2) + ' → x = ' + x + '।'));
  };

  // Ch 4: Quadratic Equations (Discriminant)
  SGEN.s10_ch4 = function () {
    var a = ri(1, 3), b = ri(2, 6), c = ri(1, 5), D = b * b - 4 * a * c;
    return Q(T('Find the discriminant D = b² − 4ac of ' + a + 'x² + ' + b + 'x + ' + c + ' = 0.', a + 'x² + ' + b + 'x + ' + c + ' = 0 का विविक्तकर D = b² − 4ac निकालो।'),
      mathBox(a + 'x² + ' + b + 'x + ' + c + ' = 0'), numOpts(D, 8, null, 4, [b * b + 4 * a * c, -D, D + 4]), D,
      T('D = ' + b + '² − 4(' + a + ')(' + c + ') = ' + (b * b) + ' − ' + (4 * a * c) + ' = ' + D + '.', 'D = ' + (b * b) + ' − ' + (4 * a * c) + ' = ' + D + '।'));
  };

  // Ch 5: Arithmetic Progressions (Sum S_n)
  SGEN.s10_ch5 = function () {
    var n = pick([6, 8, 10, 12]), a = ri(1, 5), d = ri(2, 4), sn = n * (2 * a + (n - 1) * d) / 2;
    return Q(T('Find the sum of the first ' + n + ' terms of the AP: ' + a + ', ' + (a + d) + ', ' + (a + 2 * d) + '…', 'AP: ' + a + ', ' + (a + d) + ', ' + (a + 2 * d) + '… के पहले ' + n + ' पदों का योग निकालो।'),
      mathBox('Sₙ = {n/2}[2a + (n − 1)d]'), numOpts(sn, 15, 10, 4, [sn + n, sn - n, a + (n - 1) * d]), sn,
      T('S = {' + n + '/2}[2(' + a + ') + ' + (n - 1) + '(' + d + ')] = ' + sn + '.', 'S = ' + sn + '।'));
  };

  // Ch 6: Triangles (BPT / Thales)
  SGEN.s10_ch6 = function () {
    var ad = ri(2, 5), k = ri(2, 4), db = ad * k, ae = ri(2, 6), ec = ae * k;
    return Q(T('In △ABC, DE ∥ BC. If AD = ' + ad + ' cm, DB = ' + db + ' cm and AE = ' + ae + ' cm, find EC.', '△ABC में DE ∥ BC है। यदि AD = ' + ad + ' सेमी, DB = ' + db + ' सेमी, AE = ' + ae + ' सेमी, तो EC निकालो।'),
      mathBox('{AD / DB} = {AE / EC}'), numOpts(ec, 4, 2, 4, [ae + db - ad, ec + 2, Math.max(2, ec - 2)]), ec,
      T('By BPT: {' + ad + '/' + db + '} = {' + ae + '/EC} → EC = ' + ec + ' cm.', 'BPT से: EC = ' + ec + ' सेमी।'));
  };

  // Ch 7: Coordinate Geometry (Distance & Midpoint)
  SGEN.s10_ch7 = function () {
    var tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
    var x1 = ri(1, 4), y1 = ri(1, 4), x2 = x1 + tr[0], y2 = y1 + tr[1];
    return Q(T('Find the distance between A(' + x1 + ', ' + y1 + ') and B(' + x2 + ', ' + y2 + ').', 'A(' + x1 + ', ' + y1 + ') और B(' + x2 + ', ' + y2 + ') के बीच की दूरी निकालो।'),
      mathBox('d = √[(x₂ − x₁)² + (y₂ − y₁)²]'), numOpts(tr[2], 4, 2, 4, [tr[0] + tr[1], tr[2] + 1, tr[2] - 1]), tr[2],
      T('d = √(' + tr[0] + '² + ' + tr[1] + '²) = ' + tr[2] + ' units.', 'd = √(' + tr[0] + '² + ' + tr[1] + '²) = ' + tr[2] + ' इकाई।'));
  };

  // Ch 8: Introduction to Trigonometry
  SGEN.s10_ch8 = function () {
    var qs = [
      [T('What is the value of sin 30° + cos 60°?', 'sin 30° + cos 60° का मान क्या है?'), ['1', '0', '{1/2}', '2'], '1', T('sin 30° = {1/2} and cos 60° = {1/2}, so {1/2} + {1/2} = 1.', 'sin 30° = {1/2} और cos 60° = {1/2}, योग = 1।')],
      [T('What is the value of tan 45°?', 'tan 45° का मान कितना होता है?'), ['1', '0', '√3', '{1/√3}'], '1', T('sin 45° = cos 45° = {1/√2}, so tan 45° = 1.', 'tan 45° = 1 होता है।')],
      [T('For any angle θ, what does sin²θ + cos²θ always equal?', 'किसी भी कोण θ के लिए sin²θ + cos²θ हमेशा किसके बराबर होता है?'), ['1', '0', '2', 'tan θ'], '1', T('Fundamental trigonometric identity: sin²θ + cos²θ = 1!', 'मुख्य त्रिकोणमितीय सर्वसमिका: sin²θ + cos²θ = 1!')],
      [T('What is the value of sin 60°?', 'sin 60° का मान क्या है?'), ['{√3/2}', '{1/2}', '{1/√2}', '1'], '{√3/2}', T('From the standard table, sin 60° = {√3/2}.', 'मानक सारणी से sin 60° = {√3/2}।')]
    ];
    var p = pick(qs);
    return Q(p[0], null, shuffle(p[1]), p[2], p[3]);
  };

  // Ch 9: Applications of Trigonometry (Heights & Distances)
  SGEN.s10_ch9 = function () {
    var d = ri(10, 40);
    if (R(2) === 0) {
      return Q(T('A tower’s shadow is ' + d + ' m when the sun’s angle of elevation is 45°. What is the tower’s height?', 'सूर्य का उन्नयन कोण 45° होने पर मीनार की छाया ' + d + ' मी है। मीनार की ऊँचाई क्या है?'),
        rightTriSVG('h = ?', d + ' m', '45°'), numOpts(d, 10, 5, 4, [d * 2, Math.round(d / 2), d + 5]), d,
        T('tan 45° = 1 = h / ' + d + ' → h = ' + d + ' m.', 'tan 45° = 1 → ऊँचाई = ' + d + ' मी।'));
    }
    var ans = d + '√3 m';
    return Q(T('From a point ' + d + ' m from a tower’s foot, the angle of elevation to the top is 60°. Find the height.', 'मीनार के पाद से ' + d + ' मी दूर से शिखर का उन्नयन कोण 60° है। ऊँचाई निकालो।'),
      rightTriSVG('h = ?', d + ' m', '60°'), shuffle([ans, d + ' m', '{' + d + '/√3} m', (d * 2) + ' m']), ans,
      T('tan 60° = √3 = h / ' + d + ' → h = ' + ans + '.', 'tan 60° = √3 → h = ' + ans + '।'));
  };

  // Ch 10: Circles (Tangents)
  SGEN.s10_ch10 = function () {
    var tr = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]);
    return Q(T('A circle has radius ' + tr[0] + ' cm. Point P is ' + tr[2] + ' cm from the centre. Find the length of tangent PT.', 'वृत्त की त्रिज्या ' + tr[0] + ' सेमी है। बिंदु P केंद्र से ' + tr[2] + ' सेमी दूर है। स्पर्श रेखा PT की लंबाई निकालो।'),
      rightTriSVG('r = ' + tr[0], 'PT = ?', 'OP = ' + tr[2]), numOpts(tr[1], 4, 2, 4, [tr[2] - tr[0], tr[1] + 2, tr[1] - 1]), tr[1],
      T('Tangent ⊥ radius: PT² = OP² − r² = ' + tr[2] + '² − ' + tr[0] + '² = ' + (tr[1] * tr[1]) + ' → PT = ' + tr[1] + ' cm.', 'PT = √(' + tr[2] + '² − ' + tr[0] + '²) = ' + tr[1] + ' सेमी।'));
  };

  // Ch 11: Areas Related to Circles (Sectors)
  SGEN.s10_ch11 = function () {
    var th = pick([60, 90, 120, 180]), r = 7;
    var ans = Math.round((th / 360) * 154 * 10) / 10;
    if (th === 60) {
      // use r=6 or clean integer: pick r=7 with 90 or 180, or r=14 with 90
      r = 14; th = 90; ans = 154;
    } else if (th === 120) {
      r = 21; ans = 462;
    }
    return Q(T('Find the area of a sector of radius ' + r + ' cm and central angle ' + th + '° (π = {22/7}).', r + ' सेमी त्रिज्या और ' + th + '° कोण वाले त्रिज्यखंड का क्षेत्रफल निकालो।'),
      mathBox('Area = {' + th + '° / 360°} × π × ' + r + '²'),
      numOpts(Math.round(ans), 30, 10, 4, [Math.round(ans * 2), Math.round(ans / 2), Math.round(ans + 22)]), Math.round(ans),
      T('Area = {' + th + '/360} × {22/7} × ' + r + '² = ' + Math.round(ans) + ' sq cm.', 'क्षेत्रफल = ' + Math.round(ans) + ' वर्ग सेमी।'));
  };

  // Ch 12: Surface Areas and Volumes (Combined Solids)
  SGEN.s10_ch12 = function () {
    var a = ri(3, 7), tsa = 10 * a * a;
    return Q(T('Two cubes each of side ' + a + ' cm are joined end to end into a cuboid. Find its total surface area.', a + ' सेमी भुजा के दो घनों को जोड़कर घनाभ बनाया गया। इसका कुल पृष्ठीय क्षेत्रफल निकालो।'),
      mathBox('l = ' + (2 * a) + ',  b = ' + a + ',  h = ' + a),
      numOpts(tsa, 20, 20, 4, [12 * a * a, 6 * a * a, tsa + 10]), tsa,
      T('2 glued faces disappear, leaving 10 square faces: 10 × ' + a + '² = ' + tsa + ' sq cm.', 'चिपके 2 फलक हट गए, 10 फलक बचे: 10 × ' + a + '² = ' + tsa + ' वर्ग सेमी।'));
  };

  // Ch 13: Statistics (3 Median = Mode + 2 Mean)
  SGEN.s10_ch13 = function () {
    var mean = ri(12, 25), med = mean + ri(1, 5), mode = 3 * med - 2 * mean;
    return Q(T('If Mean = ' + mean + ' and Median = ' + med + ', find Mode using 3 Median = Mode + 2 Mean.', 'यदि माध्य = ' + mean + ' और माध्यक = ' + med + ' है, तो 3 माध्यक = बहुलक + 2 माध्य से बहुलक निकालो।'),
      mathBox('3(' + med + ') = Mode + 2(' + mean + ')'), numOpts(mode, 6, 1, 4, [mean + med, 2 * med - mean, mode + 2]), mode,
      T('Mode = 3(' + med + ') − 2(' + mean + ') = ' + (3 * med) + ' − ' + (2 * mean) + ' = ' + mode + '.', 'बहुलक = ' + (3 * med) + ' − ' + (2 * mean) + ' = ' + mode + '।'));
  };

  // Ch 14: Probability (Class 10 - Cards & Dice)
  SGEN.s10_ch14 = function () {
    var qs = [
      [T('One card is drawn from 52 cards. Find P(face card: J, Q or K).', '52 पत्तों की गड्डी से एक पत्ता निकाला गया। P(तस्वीर वाला पत्ता) निकालो।'), ['{3/13}', '{4/13}', '{1/13}', '{1/4}'], '{3/13}', T('12 face cards out of 52 → {12/52} = {3/13}.', '12 तस्वीर वाले पत्ते → {12/52} = {3/13}।')],
      [T('One card is drawn from 52 cards. Find P(an Ace).', '52 पत्तों से एक पत्ता निकाला गया। P(इक्का) निकालो।'), ['{1/13}', '{1/26}', '{1/52}', '{1/4}'], '{1/13}', T('4 Aces out of 52 → {4/52} = {1/13}.', '4 इक्के → {4/52} = {1/13}।')],
      [T('Two dice are thrown together. What is P(getting a doublet like (1,1), (2,2)…)?', 'दो पासे एक साथ फेंके गए। दोनों पर समान अंक आने की प्रायिकता क्या है?'), ['{1/6}', '{1/12}', '{1/36}', '{1/3}'], '{1/6}', T('6 doublets out of 36 outcomes → {6/36} = {1/6}.', '36 में से 6 समान जोड़े → {6/36} = {1/6}।')]
    ];
    var p = pick(qs);
    return Q(p[0], null, shuffle(p[1]), p[2], p[3]);
  };

  /* ================= 28 SECONDARY NCERT CHAPTERS (Classes 9-10) ================= */
  var STOPICS = [
    // Class 9 Part I: Ganita Manjari
    { id: 's9_p1_ch1', cls: 9, part: 1, ch: 1, pdf: 'iemh101', e: '📍', t: T('Orienting Yourself: The Use of Coordinates', 'निर्देशांक ज्यामिति का उपयोग'), sub: T('Cartesian plane & 4 quadrants', 'कार्तीय तल और 4 चतुर्थांश'), needs: 'm8_p2_ch5' },
    { id: 's9_p1_ch2', cls: 9, part: 1, ch: 2, pdf: 'iemh102', e: '📈', t: T('Introduction to Linear Polynomials', 'रैखिक बहुपद का परिचय'), sub: T('Degree 1, zeros & straight lines', 'घात 1, शून्यक और सरल रेखा'), needs: 'm8_p2_ch6' },
    { id: 's9_p1_ch3', cls: 9, part: 1, ch: 3, pdf: 'iemh103', e: '🌐', t: T('The World of Numbers', 'संख्याओं की दुनिया'), sub: T('Irrational numbers, roots & powers', 'अपरिमेय संख्याएँ, मूल और घात'), needs: 'm8_p1_ch2' },
    { id: 's9_p1_ch4', cls: 9, part: 1, ch: 4, pdf: 'iemh104', e: '🌿', t: T('Exploring Algebraic Identities', 'बीजीय सर्वसमिकाओं की खोज'), sub: T('Cubic identities & factorisation', 'घन सर्वसमिकाएँ और गुणनखंडन'), needs: 'm8_p1_ch6' },
    { id: 's9_p1_ch5', cls: 9, part: 1, ch: 5, pdf: 'iemh105', e: '⭕', t: T('I’m Up and Down, and Round and Round', 'वृत्त, जीवा और चक्रीय चतुर्भुज'), sub: T('Chords, circle angles & cyclic quads', 'जीवा, वृत्त के कोण और चक्रीय चतुर्भुज'), needs: 'm8_p1_ch4' },
    { id: 's9_p1_ch6', cls: 9, part: 1, ch: 6, pdf: 'iemh106', e: '📐', t: T('Measuring Space: Perimeter and Area', 'परिमाप और क्षेत्रफल (हीरोन सूत्र)'), sub: T('Heron’s formula for any triangle', 'त्रिभुज के लिए हीरोन का सूत्र'), needs: 'm8_p2_ch7' },
    { id: 's9_p1_ch7', cls: 9, part: 1, ch: 7, pdf: 'iemh107', e: '🎲', t: T('The Mathematics of Maybe: Probability', 'प्रायिकता का परिचय'), sub: T('0 ≤ P(E) ≤ 1 & complementary events', '0 ≤ P(E) ≤ 1 और पूरक घटनाएँ'), needs: 'm8_p2_ch1' },
    { id: 's9_p1_ch8', cls: 9, part: 1, ch: 8, pdf: 'iemh108', e: '🔢', t: T('Predicting What Comes Next: Sequences', 'अनुक्रम और श्रेढ़ियाँ'), sub: T('Arithmetic sequences & n-th term', 'समांतर अनुक्रम और n-वाँ पद'), needs: 'm6_ch1' },

    // Class 9 Part II: Ganita Manjari
    { id: 's9_p2_ch9', cls: 9, part: 2, ch: 9, pdf: 'iemh201', e: '💡', t: T('Propositions and their Converses', 'कथन और उनके विलोम'), sub: T('If-then logic & counterexamples', 'यदि-तो तर्क और प्रतिउदाहरण'), needs: 'm8_p1_ch5' },
    { id: 's9_p2_ch10', cls: 9, part: 2, ch: 10, pdf: 'iemh202', e: '📊', t: T('How Quantities Combine: Data', 'आँकड़ों को समझना'), sub: T('Class marks, histograms & polygons', 'वर्ग-चिह्न और आयतचित्र'), needs: 'm7_p2_ch5' },
    { id: 's9_p2_ch11', cls: 9, part: 2, ch: 11, pdf: 'iemh203', e: '⚙️', t: T('The World of Algorithms', 'एल्गोरिद्म की दुनिया'), sub: T('Step-by-step logic & Euclid’s HCF', 'चरण-दर-चरण विधि और यूक्लिड HCF'), needs: 'm7_p2_ch3' },
    { id: 's9_p2_ch12', cls: 9, part: 2, ch: 12, pdf: 'iemh204', e: '🔷', t: T('Quadrilaterals', 'चतुर्भुज'), sub: T('Parallelogram proofs & Mid-point theorem', 'समांतर चतुर्भुज और मध्य-बिंदु प्रमेय'), needs: 'm8_p1_ch4' },
    { id: 's9_p2_ch13', cls: 9, part: 2, ch: 13, pdf: 'iemh205', e: '📏', t: T('Two Variables, One Line', 'दो चर, एक रेखा'), sub: T('ax + by + c = 0 & graphing lines', 'दो चरों वाले रैखिक समीकरण'), needs: 's9_p1_ch1' },
    { id: 's9_p2_ch14', cls: 9, part: 2, ch: 14, pdf: 'iemh206', e: '🧊', t: T('Math of Space: Surface Area & Volume', 'पृष्ठीय क्षेत्रफल और आयतन'), sub: T('Cones, spheres & hemispheres', 'शंकु, गोला और अर्धगोला'), needs: 'm8_p2_ch7' },

    // Class 10: Mathematics, Class X
    { id: 's10_ch1', cls: 10, part: 0, ch: 1, pdf: 'jemh101', e: '🔢', t: T('Real Numbers', 'वास्तविक संख्याएँ'), sub: T('Fundamental Theorem, HCF×LCM & √2', 'अभाज्य गुणनखंडन, HCF×LCM और √2'), needs: 's9_p1_ch3' },
    { id: 's10_ch2', cls: 10, part: 0, ch: 2, pdf: 'jemh102', e: '〰️', t: T('Polynomials', 'बहुपद'), sub: T('Zeros of quadratics: α+β and αβ', 'द्विघात बहुपद के शून्यक'), needs: 's9_p1_ch2' },
    { id: 's10_ch3', cls: 10, part: 0, ch: 3, pdf: 'jemh103', e: '✖️', t: T('Pair of Linear Equations in Two Variables', 'दो चर वाले रैखिक समीकरण युग्म'), sub: T('Consistency ratios, elimination & substitution', 'समीकरण युग्म हल करने की विधियाँ'), needs: 's9_p2_ch13' },
    { id: 's10_ch4', cls: 10, part: 0, ch: 4, pdf: 'jemh104', e: '⚡', t: T('Quadratic Equations', 'द्विघात समीकरण'), sub: T('Quadratic formula & discriminant D', 'द्विघात सूत्र और विविक्तकर D'), needs: 's10_ch2' },
    { id: 's10_ch5', cls: 10, part: 0, ch: 5, pdf: 'jemh105', e: '🪜', t: T('Arithmetic Progressions', 'समांतर श्रेढ़ियाँ'), sub: T('n-th term aₙ & sum of n terms Sₙ', 'n-वाँ पद और n पदों का योग'), needs: 's9_p1_ch8' },
    { id: 's10_ch6', cls: 10, part: 0, ch: 6, pdf: 'jemh106', e: '🔺', t: T('Triangles', 'त्रिभुज'), sub: T('Similarity (AA, SSS, SAS) & BPT', 'समरूपता और आधारभूत समानुपातिकता'), needs: 'm7_p2_ch1' },
    { id: 's10_ch7', cls: 10, part: 0, ch: 7, pdf: 'jemh107', e: '🗺️', t: T('Coordinate Geometry', 'निर्देशांक ज्यामिति'), sub: T('Distance, midpoint & section formulas', 'दूरी, मध्यबिंदु और विभाजन सूत्र'), needs: 's9_p1_ch1' },
    { id: 's10_ch8', cls: 10, part: 0, ch: 8, pdf: 'jemh108', e: '📐', t: T('Introduction to Trigonometry', 'त्रिकोणमिति का परिचय'), sub: T('sin, cos, tan, table & identities', 'sin, cos, tan और सर्वसमिकाएँ'), needs: 'm8_p2_ch2' },
    { id: 's10_ch9', cls: 10, part: 0, ch: 9, pdf: 'jemh109', e: '🏔️', t: T('Some Applications of Trigonometry', 'त्रिकोणमिति के कुछ अनुप्रयोग'), sub: T('Heights, distances & elevation angles', 'ऊँचाई, दूरी और उन्नयन कोण'), needs: 's10_ch8' },
    { id: 's10_ch10', cls: 10, part: 0, ch: 10, pdf: 'jemh110', e: '⭕', t: T('Circles', 'वृत्त'), sub: T('Tangents ⊥ radius & equal tangents', 'स्पर्श रेखा और त्रिज्या प्रमेय'), needs: 's9_p1_ch5' },
    { id: 's10_ch11', cls: 10, part: 0, ch: 11, pdf: 'jemh111', e: '🥧', t: T('Areas Related to Circles', 'वृत्तों से संबंधित क्षेत्रफल'), sub: T('Sectors, arc length & segments', 'त्रिज्यखंड, चाप और वृत्तखंड'), needs: 'm8_p2_ch7' },
    { id: 's10_ch12', cls: 10, part: 0, ch: 12, pdf: 'jemh112', e: '📦', t: T('Surface Areas and Volumes', 'पृष्ठीय क्षेत्रफल और आयतन'), sub: T('Combinations of 3D solids', 'ठोसों के संयोजन का क्षेत्रफल-आयतन'), needs: 's9_p2_ch14' },
    { id: 's10_ch13', cls: 10, part: 0, ch: 13, pdf: 'jemh113', e: '📊', t: T('Statistics', 'सांख्यिकी'), sub: T('Grouped mean, median & 3Med = Mode+2Mean', 'वर्गीकृत माध्य, माध्यक और बहुलक'), needs: 's9_p2_ch10' },
    { id: 's10_ch14', cls: 10, part: 0, ch: 14, pdf: 'jemh114', e: '🃏', t: T('Probability', 'प्रायिकता'), sub: T('Cards, two dice & complementary events', 'ताश, दो पासे और पूरक घटनाएँ'), needs: 's9_p1_ch7' }
  ];

  var SCHAINS = [
    { e: '🌐', t: T('Numbers & Logic (Cl 7–10)', 'संख्याएँ और तर्क (कक्षा 7–10)'), ids: ['m7_p2_ch3', 'm8_p1_ch2', 's9_p1_ch3', 's9_p2_ch11', 's10_ch1'] },
    { e: '⚡', t: T('Algebra & Equations (Cl 8–10)', 'बीजगणित और समीकरण (कक्षा 8–10)'), ids: ['m8_p1_ch6', 'm8_p2_ch6', 's9_p1_ch2', 's9_p1_ch4', 's10_ch2', 's10_ch4'] },
    { e: '📍', t: T('Coordinates & Lines (Cl 8–10)', 'निर्देशांक और रेखाएँ (कक्षा 8–10)'), ids: ['m8_p2_ch5', 's9_p1_ch1', 's9_p2_ch13', 's10_ch3', 's10_ch7'] },
    { e: '📐', t: T('Triangles, Circles & Trigonometry', 'त्रिभुज, वृत्त और त्रिकोणमिति'), ids: ['m8_p2_ch2', 's9_p1_ch5', 's10_ch6', 's10_ch8', 's10_ch9', 's10_ch10'] },
    { e: '🧊', t: T('Area, Volume & Sequences', 'क्षेत्रफल, आयतन और श्रेढ़ियाँ'), ids: ['m8_p2_ch7', 's9_p1_ch6', 's9_p2_ch14', 's10_ch11', 's10_ch12', 's9_p1_ch8', 's10_ch5'] },
    { e: '📊', t: T('Statistics & Probability', 'सांख्यिकी और प्रायिकता'), ids: ['m7_p2_ch5', 's9_p2_ch10', 's10_ch13', 's9_p1_ch7', 's10_ch14'] }
  ];

  M.register(STOPICS, SGEN, SCHAINS, 'data/secondary.json');
})();
