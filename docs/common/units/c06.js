/* C06 이차방정식과 이차함수 — 그래프와 x축 · 직선의 위치 관계, 최대 · 최소
   유형(쉬운 것부터): C06.xint x축과 만나는 점 · C06.xpos x축과의 위치 관계 · C06.xcond x축과의 위치 관계와 k
                     · C06.linepos 직선과의 위치 관계 · C06.lcond 직선과의 위치 관계와 k (보기 고르기)
                     · C06.minmax 최댓값과 최솟값 · C06.interval 제한된 범위에서의 최대 · 최소 · C06.apply 최대 · 최소의 활용 (키패드, 부호 있는 정수)
   답이 좌표의 짝 · 위치 관계 · k 의 범위이면 보기 고르기, 답이 수 하나이면 키패드다.
   위치 관계는 y = 0 으로 놓거나 두 식을 같다고 놓은 이차방정식의 판별식으로 정한다. k 가 든 조건은 판별식이 k 의 일차식이 되는 꼴만 낸다.
   계산은 모두 정수 · 분수로 한다(부동소수점을 쓰지 않는다).
   검산은 tests/units/c06.test.js 가 화면의 식을 따로 읽어서 한다(x좌표를 식에 넣기, 판별식의 부호, 범위의 양 끝과 꼭짓점의 값 …). */
(function () {
  'use strict';
  var MH = globalThis.MH, josa = MH.josa, order4 = MH.alg.order4, poly = MH.alg.poly, gcd = MH.gcd, abs = Math.abs, isInt = Number.isInteger;
  var sampler = function (fn) { return new MH.Sampler(fn); };
  var nz = function (r, lo, hi) { var x; do { x = r.int(lo, hi); } while (x === 0); return x; };
  var pm = function (r, x) { return r.int(0, 1) ? x : -x; };
  var pj = function (n, pair) { var w = String(abs(n)); return josa(w, pair).slice(w.length); };
  var nums = function (t) { return t.match(/\d+/g) || []; };
  var par = function (n) { return n < 0 ? '(' + n + ')' : String(n); };
  var wo = function (r, q) { q.perm = r.shuffle([0, 1, 2, 3, 4, 5]); q.o = order4(r); return q; };
  var until = function (make, good) { var q, i = 0; do { q = make(); } while (!(q && good(q)) && ++i < 300); return q; };

  /* ── 수와 식 ── */
  /** n = k² × m (m 은 제곱인수가 없다) → [k, m] */
  var sfree = function (n) { var k = 1, m = n, i; for (i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; k *= i; } return [k, m]; };
  var rq = function (n, d) { var g; if (d < 0) { n = -n; d = -d; } g = gcd(abs(n), d) || 1; return { n: n / g, d: d / g }; };
  var fr = function (r) { return r.d === 1 ? String(r.n) : (r.n < 0 ? '-' : '') + '\\dfrac{' + abs(r.n) + '}{' + r.d + '}'; };
  var quad = function (a, b, c) { return poly([[a, 'x^{2}'], [b, 'x'], [c, '']]); };
  var fy = function (a, b, c) { return 'y = ' + quad(a, b, c); };
  var lead = function (a) { return a === 1 ? '' : a === -1 ? '-' : String(a); };
  var sqx = function (p) { return p === 0 ? 'x^{2}' : '(x ' + (p > 0 ? '- ' : '+ ') + abs(p) + ')^{2}'; };
  var tail = function (q) { return q === 0 ? '' : (q > 0 ? ' + ' : ' - ') + abs(q); };
  /** 표준형 y = a(x − p)² + q */
  var std = function (a, p, q) { return 'y = ' + lead(a) + sqx(p) + tail(q); };
  var pt = function (x, y) { return '(' + x + ',\\ ' + y + ')'; };
  /** 괄호 (m x − n) */
  var fac = function (m, n) { return '(' + poly([[m, 'x'], [-n, '']]) + ')'; };

  /* ── 틀: 보기 고르기 ── */
  /** 틀린 보기 후보의 차례: first 는 늘 앞에, rest 는 문제마다 섞은 차례(perm)로 */
  var mixc = function (first, rest, perm) {
    return first.concat(rest.map(function (c, i) { return [perm[i % perm.length], i, c]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; }));
  };
  /** 글자 보기를 고르는 문제를 마무리한다. 후보: [보기, 실수 id, 설명] */
  var finishS = function (o) {
    var texs = [o.ans], wrong = [];
    o.cands.forEach(function (c) {
      if (!c || !c[0] || wrong.length >= 3 || texs.indexOf(c[0]) >= 0 || wrong.some(function (w) { return w[1] === c[1]; })) return;
      texs.push(c[0]); wrong.push([c[0], c[1], c[2]]);
    });
    return { text: o.text, tex: o.tex, ans: o.ans, wrong: wrong, hints: o.hints, steps: o.steps, check: wrong.length === 3 && o.ok !== false };
  };
  /** o.fixed 가 있으면 보기는 늘 그 목록 그대로(위치 관계 세 가지) */
  var choiceQ = function (o) {
    var lastQ = null, lastP = null, need = o.fixed ? o.fixed.length - 1 : 3;
    var P = function (v) { if (v.q !== lastQ) { lastP = o.build(v.q); lastQ = v.q; } return lastP; };
    var all = function (p) { return [p.ans].concat(p.wrong.map(function (w) { return w[0]; })); };
    var options = function (v) { var p = P(v), list = all(p); return o.fixed ? o.fixed.slice() : v.q.o.map(function (i) { return list[i]; }); };
    var good = function (v) {
      var p = P(v), list;
      if (!p || p.check !== true || p.wrong.length !== need) return false;
      list = all(p);
      return list.every(function (t, i) { return list.indexOf(t) === i && t.length <= 40; }) && (!o.fixed || o.fixed.every(function (t) { return list.indexOf(t) >= 0; }));
    };
    o.levels.forEach(function (lv) { lv.where = good; });
    MH.defineType({
      id: o.id, unit: 'C06', version: 1, title: o.title,
      answer: { kind: 'choice', options: options },
      levels: o.levels,
      prompt: function (v) { var p = P(v), out = { text: p.text }; if (p.tex) out.tex = p.tex; return out; },
      solve: function (v) { return P(v).ans; },
      verify: function (v, ans) { return good(v) && ans === P(v).ans && options(v).indexOf(ans) >= 0; },
      hints: function (v) { return P(v).hints; },
      steps: function (v) { var p = P(v), out = p.steps.slice(), last = out[out.length - 1]; out[out.length - 1] = { say: last.say, tex: last.tex, value: p.ans }; return out; },
      mistakes: o.ids.map(function (id) {
        var find = function (v) { return P(v).wrong.filter(function (w) { return w[1] === id; })[0]; };
        return { id: id, wrong: function (v) { var w = find(v); return w ? w[0] : null; }, explain: function (v) { var w = find(v); return w ? w[2] : ''; } };
      })
    });
  };
  /* ── 틀: 수 하나(키패드, 부호 있는 정수)
     build(q) → { text, tex, ans: 정수, unit, hints, steps, wrong: { 실수 id: 정수 }, check }
     답이 문제에 없는 수인데 힌트에 그 수가 나오면 거른다. 부호만 반대인 답은 공통 실수(sign)가 맡는다 ── */
  var numQ = function (o) {
    var lastQ = null, lastP = null;
    var P = function (v) { if (v.q !== lastQ) { lastP = o.build(v.q); lastQ = v.q; } return lastP; };
    var val = function (n) { return { n: n, p: 0 }; };
    var okW = function (p, x) { return isInt(x) && x !== p.ans && x !== -p.ans && abs(x) <= 999999; };
    var count = function (p) { var seen = []; o.mistakes.forEach(function (m) { var x = p.wrong[m[0]]; if (okW(p, x) && seen.indexOf(x) < 0) seen.push(x); }); return seen.length; };
    var leak = function (p) { var s = String(abs(p.ans)); return nums((p.tex || '') + ' ' + p.text).indexOf(s) < 0 && nums(p.hints.join(' ')).indexOf(s) >= 0; };
    o.levels.forEach(function (lv) {
      lv.where = function (v) { var p = P(v); return !!p && isInt(p.ans) && p.ans !== 0 && abs(p.ans) <= 99999 && p.check === true && !leak(p) && count(p) >= 1; };
    });
    MH.defineType({
      id: o.id, unit: 'C06', version: 1, title: o.title,
      answer: o.unit ? { kind: 'signed', suffix: function (v) { return P(v).unit || ''; } } : { kind: 'signed' },
      levels: o.levels,
      prompt: function (v) { var p = P(v), out = { text: p.text }; if (p.tex) out.tex = p.tex; return out; },
      solve: function (v) { return val(P(v).ans); },
      verify: function (v, ans) { var p = P(v); return p.check === true && ans.p === 0 && ans.n === p.ans; },
      hints: function (v) { return P(v).hints; },
      steps: function (v) { var p = P(v), out = p.steps.slice(), last = out[out.length - 1]; out[out.length - 1] = { say: last.say, tex: last.tex, value: val(p.ans) }; return out; },
      mistakes: o.mistakes.map(function (m) {
        return { id: m[0],
          wrong: function (v) {
            var p = P(v), x = p.wrong[m[0]], i;
            if (!okW(p, x)) return null;
            for (i = 0; i < o.mistakes.length && o.mistakes[i][0] !== m[0]; i++) if (okW(p, p.wrong[o.mistakes[i][0]]) && p.wrong[o.mistakes[i][0]] === x) return null;
            return val(x);
          },
          explain: function () { return m[1]; } };
      })
    });
  };

  /* ── C06.xint x축과 만나는 점 ─────────────────────── */
  var XI_KEY = '$x$축 위의 점은 모두 $y$좌표가 0이에요. 그래서 그래프가 $x$축과 만나는 점에서는 $y = 0$이에요. 식의 $y$ 자리에 0을 넣으면 이차방정식이 되고, 그 방정식의 해가 바로 만나는 점의 $x$좌표예요. 그래프에 대한 질문을 방정식을 푸는 일로 바꾸는 거예요.';
  /** 유리수 두 x좌표를 작은 것부터 쓴다. 같으면 null */
  var pair = function (r1, r2) { var t; if (r1.n * r2.d > r2.n * r1.d) { t = r1; r1 = r2; r2 = t; } return r1.n * r2.d === r2.n * r1.d ? null : fr(r1) + ',\\ ' + fr(r2); };
  /** p ± K√D. √D 가 정수이면 두 정수로 쓴다 */
  var surd = function (p, K, D) { var f; if (D <= 0) return null; f = sfree(D); f[0] *= K; if (f[1] === 1) return pair(rq(p - f[0], 1), rq(p + f[0], 1)); return (p ? p + ' \\pm ' : '\\pm ') + (f[0] === 1 ? '' : f[0]) + '\\sqrt{' + f[1] + '}'; };
  var xiBuild = function (q) {
    var s = q.s, a, b, c, A, B, C, m, n1, n2, ans, steps = [], cands, h2, h3, h = q.h, D, ok = true, other, e0;
    if (q.t === 'surd') { a = s; b = 2 * s * h; c = s * q.c; }
    else { m = q.t === 'int' ? 1 : q.m; n1 = q.n1; n2 = q.n2; a = s * m; b = -s * (n2 + m * n1); c = s * n1 * n2; }
    A = s * a; B = s * b; C = s * c;   /* x² 의 계수를 양수로 만든 식 */
    e0 = quad(a, b, c) + ' = 0';
    steps.push({ say: '$x$축과 만나는 점은 $y$좌표가 0이에요. $y = 0$을 넣어 이차방정식을 만들어요.', tex: e0 });
    if (s < 0) steps.push({ say: '양쪽에 $-1$을 곱해 $x^{2}$의 계수를 양수로 만들어요. 해는 그대로예요.', tex: quad(A, B, C) + ' = 0' });
    if (q.t === 'surd') {
      D = h * h - q.c;
      ans = surd(-h, 1, D);
      steps.push({ say: '인수분해가 되지 않으니 근의 공식 $x = \\dfrac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}$에 넣어요.', tex: 'x = \\dfrac{' + (-B) + ' \\pm \\sqrt{' + par(B) + '^{2} - 4 \\times 1 \\times ' + par(C) + '}}{2}' });
      steps.push({ say: '근호 안을 계산하면 $' + 4 * D + ' = 4 \\times ' + D + '$' + pj(D, '이에요/예요') + '. 2를 근호 밖으로 꺼내고 분모 2로 약분해요.' + (sfree(D)[0] > 1 ? ' 근호 안에 남은 제곱수도 밖으로 꺼내요.' : ''), tex: ans });
      cands = mixc([], [
        [surd(h, 1, D), 'b-sign', '분자 맨 앞의 부호가 틀렸어요. 근의 공식의 맨 앞은 $b$가 아니라 $-b$예요. $x$의 계수 $' + B + '$의 부호를 반대로 바꿔 넣어요.'],
        [surd(-h, 1, h * h + q.c), 'c-sign', '근호 안을 계산할 때 상수항의 부호를 반대로 넣었어요. $b^{2} - 4ac$에서 $c$가 음수이면 빼기와 만나 더하기가 돼요. $c = ' + C + '$' + pj(C, '을/를') + ' 부호까지 넣어요.'],
        [surd(-2 * h, 2, D), 'no-half', '분자만 계산하고 분모 2로 나누지 않았어요. 근의 공식에서 분자 전체를 분모 $2a$로 나눠요. 분자의 두 항이 모두 2로 나누어떨어지니 약분해요.']
      ], q.perm);
      ok = D > 0 && sfree(D)[1] > 1;
      h2 = '① $y$ 자리에 0을 넣어요.' + (s < 0 ? ' $x^{2}$의 계수가 음수이니 양쪽에 $-1$을 곱해 $' + quad(A, B, C) + ' = 0$으로 바꾸면 계산이 편해요.' : '') + ' ② 곱해서 $' + C + '$, 더해서 $' + B + '$' + pj(B, '이/가') + ' 되는 정수가 없어서 인수분해가 되지 않아요. 이럴 때는 근의 공식을 써요. ③ 근의 공식에 $a = 1$, $b = ' + B + '$, $c = ' + C + '$' + pj(C, '을/를') + ' 넣어요.';
      h3 = '근호 안의 수를 먼저 따로 계산해요. 근호 안에 제곱수가 곱해져 있으면 밖으로 꺼내고, 분자의 두 항과 분모가 함께 나누어떨어지면 약분해요. $\\pm$ 기호는 두 수를 한꺼번에 쓴 것이라서 두 점의 $x$좌표를 모두 나타내요.';
    } else {
      ans = pair(rq(n1, 1), rq(n2, m));
      steps.push({ say: m === 1 ? '인수분해해요. 곱해서 $' + C + '$, 더해서 $' + B + '$' + pj(B, '이/가') + ' 되는 두 수를 찾아요.' : '인수분해해요.', tex: fac(1, n1) + fac(m, n2) + ' = 0' });
      steps.push({ say: '두 괄호 가운데 하나가 0이면 돼요. 괄호마다 0이 되는 $x$를 구하면 그것이 두 점의 $x$좌표예요.', tex: ans });
      if (m === 1) {
        other = null;
        (function () {
          var cc = n1 * n2, u, list = [];
          for (u = -abs(cc); u <= abs(cc); u++) if (u !== 0 && cc % u === 0 && u < cc / u && !(u === Math.min(n1, n2) && cc / u === Math.max(n1, n2)) && !(u === Math.min(-n1, -n2) && cc / u === Math.max(-n1, -n2)) && abs(u) <= 20 && abs(cc / u) <= 20) list.push(u);
          if (list.length) { u = list[q.perm[0] % list.length]; other = pair(rq(u, 1), rq(cc / u, 1)); }
        })();
        cands = mixc([[pair(rq(-n1, 1), rq(-n2, 1)), 'sign', '괄호 안의 수를 부호 그대로 읽었어요. $' + fac(1, n1) + '$' + pj(n1, '은/는') + ' $x = ' + n1 + '$일 때 0이 돼요. 괄호 안에 보이는 수와 $x$좌표는 부호가 반대예요.']], [
          [q.perm[1] % 2 ? pair(rq(-n1, 1), rq(n2, 1)) : pair(rq(n1, 1), rq(-n2, 1)), 'one-sign', '한쪽 괄호만 부호를 바꿔 읽었어요. 두 괄호 모두, 괄호가 0이 되게 하는 $x$를 따로 구해요. 괄호 안의 수와 부호가 반대인 수예요.'],
          [other, 'product-only', '곱해서 상수항 $' + C + '$' + pj(C, '이/가') + ' 되는 두 수만 맞추고, 합은 확인하지 않았어요. 두 수는 더하면 $x$의 계수 $' + B + '$의 부호를 바꾼 수가 되어야 해요. 인수분해한 식을 다시 전개해서 처음 식과 같은지 확인해요.']
        ], q.perm);
        h2 = '① $y$ 자리에 0을 넣어 $' + e0 + '$' + pj(0, '을/를') + ' 만들어요.' + (s < 0 ? ' $x^{2}$의 계수가 음수이니 양쪽에 $-1$을 곱해요.' : '') + ' ② 곱해서 $' + C + '$, 더해서 $' + B + '$' + pj(B, '이/가') + ' 되는 두 수를 찾아 인수분해해요. ③ 괄호마다 0이 되는 $x$를 구해요. 괄호 안의 수와 부호가 반대인 수예요.';
        h3 = '두 점의 $x$좌표를 구했으면 하나씩 처음 식의 $x$ 자리에 넣어 $y$가 0이 되는지 확인해요. 두 수의 곱은 상수항, 합은 $x$의 계수의 부호를 바꾼 수가 되어야 해요. 보기에서 두 수가 모두 맞는 것을 골라요.';
      } else {
        cands = mixc([[pair(rq(n1, 1), rq(n2, 1)), 'not-divided', '$' + fac(m, n2) + ' = 0$에서 $x$에 곱해진 $' + m + '$' + pj(m, '으로/로') + ' 나누지 않았어요. $' + m + 'x = ' + n2 + '$이니 양쪽을 $' + m + '$' + pj(m, '으로/로') + ' 나눠야 $x$가 나와요.']], [
          [pair(rq(-n1, 1), rq(-n2, m)), 'sign', '괄호 안의 수를 부호 그대로 읽었어요. 괄호가 0이 되려면 $x$의 항과 수의 항이 서로 지워져야 하니, $x$좌표는 괄호 안의 수와 부호가 반대예요.'],
          [pair(rq(n1, 1), rq(m, n2)), 'inverted', '분수를 거꾸로 썼어요. $' + m + 'x = ' + n2 + '$에서 $x$는 $' + n2 + '$' + pj(n2, '을/를') + ' $' + m + '$' + pj(m, '으로/로') + ' 나눈 값이에요. 나누는 수 $' + m + '$' + pj(m, '이/가') + ' 분모예요.'],
          [q.perm[1] % 2 ? pair(rq(-n1, 1), rq(n2, m)) : pair(rq(n1, 1), rq(-n2, m)), 'one-sign', '한쪽 괄호만 부호를 바꿔 읽었어요. 두 괄호 모두, 괄호가 0이 되게 하는 $x$를 따로 구해요.']
        ], q.perm);
        h2 = '① $y$ 자리에 0을 넣어요.' + (s < 0 ? ' $x^{2}$의 계수가 음수이니 양쪽에 $-1$을 곱해 $' + quad(A, B, C) + ' = 0$으로 바꿔요.' : '') + ' ② 인수분해하면 한 괄호는 $x$의 계수가 $' + m + '$인 $(' + m + 'x \\cdots)$ 꼴이에요. 곱해서 $' + m + 'x^{2}$, 상수항 $' + C + '$' + pj(C, '이/가') + ' 되도록 맞추고, 가운데 항이 $' + poly([[B, 'x']]) + '$가 되는지 확인해요. ③ 괄호마다 0이 되는 $x$를 구해요.';
        h3 = '$' + m + 'x$가 든 괄호가 0이 되려면 $x$에 곱해진 $' + m + '$' + pj(m, '으로/로') + ' 나눠야 해요. 그래서 $x$좌표 하나는 분수가 돼요. 분수는 기약분수로 쓰고, 부호는 괄호 안의 수와 반대예요. 구한 두 수를 처음 식에 넣어 0이 되는지 확인해 봐도 좋아요.';
      }
    }
    return finishS({ text: '이차함수 $' + fy(a, b, c) + '$의 그래프가 $x$축과 만나는 두 점의 $x$좌표를 고르세요.', ans: ans, cands: cands, steps: steps,
      ok: ok && !!ans && b !== 0 && c !== 0 && abs(c) <= 60, hints: [XI_KEY, h2, h3] });
  };
  var okXi = function (q) { return xiBuild(q).check; };
  choiceQ({
    id: 'C06.xint', title: 'x축과 만나는 점', build: xiBuild, ids: ['sign', 'one-sign', 'product-only', 'not-divided', 'inverted', 'b-sign', 'c-sign', 'no-half'],
    levels: [
      { name: '인수분해로 구하기', minDistinct: 200, vars: { q: sampler(function (r) { return until(function () { return wo(r, { t: 'int', s: r.int(0, 3) ? 1 : -1, n1: nz(r, -11, 11), n2: nz(r, -11, 11) }); }, okXi); }) } },
      { name: 'x² 에 계수가 있는 식', vars: { q: sampler(function (r) { return until(function () { var m = r.int(2, 5); return wo(r, { t: 'frac', s: pm(r, 1), m: m, n1: nz(r, -6, 6), n2: until(function () { return nz(r, -9, 9); }, function (n) { return gcd(abs(n), m) === 1; }) }); }, okXi); }) } },
      { name: '근의 공식으로 구하기', vars: { q: sampler(function (r) { return until(function () { return wo(r, { t: 'surd', s: pm(r, 1), h: nz(r, -6, 6), c: nz(r, -20, 20) }); }, okXi); }) } }
    ]
  });

  /* ── C06.xpos x축과의 위치 관계 ───────────────────── */
  var XP = ['서로 다른 두 점에서 만난다', '접한다', '만나지 않는다'], XPID = ['said-two', 'said-touch', 'said-none'];
  var XP_KEY = '그래프가 $x$축과 만나는 점은 $y = 0$으로 놓은 이차방정식의 실근이에요. 그래서 만나는 점의 개수는 실근의 개수와 같고, 판별식 $D = b^{2} - 4ac$의 부호로 알 수 있어요. $D > 0$이면 실근이 두 개라서 두 점에서 만나요. $D = 0$이면 중근 하나라서 한 점에서 만나요. 한 점에서만 만나는 것을 "접한다"고 해요. $D < 0$이면 실근이 없어서 만나지 않아요.';
  /** 판별식으로 정한 위치 관계가 ans 인데 j 를 고른 까닭. obj 는 '$x$축' 또는 '직선' */
  var dWhy = function (ans, j, a, c, obj) {
    if (ans === 0 && j === 2) return '판별식은 0보다 커요. 만나지 않는다고 봤다면 $-4ac$의 부호를 다시 확인해요. ' + (a * c < 0 ? '$a$와 $c$의 부호가 서로 달라서 $-4ac$는 양수가 되어 더해져요.' : '음수도 제곱하면 양수가 된다는 것과 $4ac$를 계산한 값을 다시 확인해요.') + ' 판별식이 양수이면 실근이 두 개라서 ' + obj + '과 두 점에서 만나요.';
    if (ans === 0 && j === 1) return '접하는 것은 판별식이 0일 때뿐이에요. $b^{2}$과 $4ac$를 따로 계산해 보면 서로 같지 않아요. 판별식이 0보다 크면 실근이 두 개라서 서로 다른 두 점에서 만나요.';
    if (ans === 2 && j === 0) return '판별식은 0보다 작아요. 두 점에서 만난다고 봤다면 $4ac$에서 4를 곱했는지, $4ac$를 빼야 하는데 더하지 않았는지 확인해요. 판별식이 음수이면 실근이 없어서 ' + obj + '과 만나지 않아요.';
    if (ans === 2 && j === 1) return '접하는 것은 판별식이 0일 때뿐이에요. 판별식이 0보다 작으면 실근이 하나도 없어서 그래프가 ' + obj + '에 닿지 않아요.';
    if (ans === 1 && j === 0) return '판별식이 0이에요. 실근이 중근 하나뿐이라서 그래프는 ' + obj + '과 한 점에서만 만나요. 이것을 접한다고 해요.';
    return '판별식이 0이에요. 0은 음수가 아니라서 실근이 있어요. 중근 하나에서 ' + obj + '에 닿으니 접해요.';
  };
  /** 표준형에서 꼭짓점의 위치와 볼록한 방향으로 정한 위치 관계가 ans 인데 j 를 고른 까닭 */
  var vWhy = function (ans, j, a, q) {
    var side = q > 0 ? '위' : '아래', bowl = a > 0 ? '아래로 볼록해서 꼭짓점이 가장 낮은 점' : '위로 볼록해서 꼭짓점이 가장 높은 점';
    if (ans === 1) return '꼭짓점의 $y$좌표가 0이라서 꼭짓점이 $x$축 위에 딱 놓여요. 그래프는 꼭짓점 한 점에서만 $x$축에 닿으니 접해요. ' + (j === 0
      ? '두 점에서 만나려면 꼭짓점이 $x$축을 넘어 ' + (a > 0 ? '아래' : '위') + '에 있어야 해요.'
      : '만나지 않으려면 꼭짓점이 $x$축에서 떨어져 ' + (a > 0 ? '위' : '아래') + '에 떠 있어야 해요.');
    if (j === 1) return '접하는 것은 꼭짓점이 $x$축 위에 딱 놓일 때, 곧 꼭짓점의 $y$좌표가 0일 때뿐이에요. 이 그래프의 꼭짓점의 $y$좌표는 $' + q + '$' + pj(q, '이에요/예요') + '.';
    if (ans === 0) return '꼭짓점이 $x$축보다 ' + side + '에 있고, 그래프는 ' + (a > 0 ? '아래로 볼록해서 꼭짓점에서 위로' : '위로 볼록해서 꼭짓점에서 아래로') + ' 끝없이 뻗어 나가요. 그래서 $x$축을 두 번 지나요. 만나지 않으려면 꼭짓점이 $x$축보다 ' + (a > 0 ? '위' : '아래') + '에 있어야 해요.';
    return '그래프가 ' + bowl + '이에요. 그 꼭짓점이 $x$축보다 ' + side + '에 있으니 그래프 전체가 $x$축보다 ' + side + '에 있어요. 그래서 $x$축과 만나지 않아요.';
  };
  var xpBuild = function (q) {
    var a = q.a, b, c, D, cls, steps, wrong = [], j, f, h2, h3;
    if (q.form === 'std') {
      b = -2 * a * q.p; c = a * q.p * q.p + q.q; f = std(a, q.p, q.q);
      cls = q.q === 0 ? 1 : a * q.q < 0 ? 0 : 2;
      steps = [{ say: '$y = a(x - p)^{2} + q$ 꼴이라 꼭짓점이 바로 보여요. 꼭짓점은 점 $' + pt(q.p, q.q) + '$' + pj(q.q, '이에요/예요') + '.', tex: pt(q.p, q.q) },
        { say: ['$x^{2}$의 계수가 ' + (a > 0 ? '양수라서 아래로' : '음수라서 위로') + ' 볼록하고, 꼭짓점이 $x$축보다 ' + (q.q > 0 ? '위' : '아래') + '에 있어요. 그래프가 꼭짓점에서 ' + (a > 0 ? '위로' : '아래로') + ' 뻗어 나가면서 $x$축을 두 번 지나니 서로 다른 두 점에서 만나요.',
          '꼭짓점의 $y$좌표가 0이라서 꼭짓점이 $x$축 위에 딱 놓여요. 꼭짓점 한 점에서만 닿으니 접해요.',
          '$x^{2}$의 계수가 ' + (a > 0 ? '양수라서 아래로' : '음수라서 위로') + ' 볼록하고, 꼭짓점이 $x$축보다 ' + (q.q > 0 ? '위' : '아래') + '에 있어요. 그래프 전체가 $x$축보다 ' + (q.q > 0 ? '위' : '아래') + '에 있어서 만나지 않아요.'][cls],
        tex: (a > 0 ? '\\text{아래로 볼록}' : '\\text{위로 볼록}') + ',\\quad ' + q.q + (q.q > 0 ? ' > 0' : q.q < 0 ? ' < 0' : ' = 0') }];
      for (j = 0; j < 3; j++) if (j !== cls) wrong.push([XP[j], XPID[j], vWhy(cls, j, a, q.q)]);
      h2 = '① 꼭짓점의 좌표를 읽어요. $y = a(x - p)^{2} + q$에서 꼭짓점은 $(p, q)$예요. ② $x^{2}$의 계수 $' + a + '$의 부호로 볼록한 방향을 봐요. ③ 꼭짓점이 $x$축보다 위에 있는지, 아래에 있는지, $x$축 위에 딱 놓였는지(꼭짓점의 $y$좌표가 0)와 볼록한 방향을 함께 생각해요.';
      h3 = '그릇 모양(아래로 볼록)을 떠올려요. 그릇의 바닥이 $x$축보다 아래에 있으면 그릇의 양쪽 벽이 $x$축을 뚫고 올라가서 두 점에서 만나요. 바닥이 $x$축에 닿아 있으면 한 점, 바닥이 $x$축보다 위에 떠 있으면 만나지 않아요. 위로 볼록이면 엎어 놓은 그릇이라서 위아래를 바꿔 생각해요. 식을 전개해서 판별식으로 확인해도 답은 같아요.';
    } else {
      b = q.b; c = q.c; f = fy(a, b, c); D = b * b - 4 * a * c; cls = D > 0 ? 0 : D === 0 ? 1 : 2;
      steps = [{ say: '$y = 0$으로 놓은 이차방정식 $' + quad(a, b, c) + ' = 0$의 판별식을 계산해요. 계수 $a = ' + a + '$, $b = ' + b + '$, $c = ' + c + '$' + pj(c, '을/를') + ' 넣어요.', tex: 'D = ' + par(b) + '^{2} - 4 \\times ' + par(a) + ' \\times ' + par(c) + ' = ' + D },
        { say: ['판별식이 0보다 커요. 실근이 두 개라서 그래프는 $x$축과 서로 다른 두 점에서 만나요.', '판별식이 0이에요. 실근이 중근 하나라서 그래프는 $x$축과 한 점에서 만나요. 곧 접해요.', '판별식이 0보다 작아요. 실근이 없어서 그래프는 $x$축과 만나지 않아요.'][cls], tex: 'D ' + ['>', '=', '<'][cls] + ' 0' }];
      for (j = 0; j < 3; j++) if (j !== cls) wrong.push([XP[j], XPID[j], dWhy(cls, j, a, c, '$x$축')]);
      h2 = '① 이 함수에서 $a = ' + a + '$, $b = ' + b + '$, $c = ' + c + '$' + pj(c, '이에요/예요') + '. 빼기가 붙은 수는 음수로 읽어요. ② $b^{2}$을 계산해요. 음수도 제곱하면 양수예요. ③ $4ac$를 계산해서 $b^{2}$에서 빼요. $a$와 $c$의 부호가 다르면 빼기와 음수가 만나 더하기가 돼요.';
      h3 = '판별식의 값을 구했으면 부호만 봐요. 0보다 크면 실근 두 개, 0이면 중근 하나, 0보다 작으면 실근이 없어요. 실근 하나가 그래프와 $x$축이 만나는 점 하나예요. $x$의 계수가 짝수이면 $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$로 계산해도 부호는 같아요.';
    }
    return { text: '이차함수 $' + f + '$의 그래프와 $x$축의 위치 관계를 고르세요.', ans: XP[cls], wrong: wrong, steps: steps, hints: [XP_KEY, h2, h3],
      check: cls === q.cls && b !== 0 && c !== 0 && abs(c) <= 50 };
  };
  var okXp = function (q) { return xpBuild(q).check; };
  /** 위치 관계(cls)를 먼저 정하고 그에 맞는 계수를 뽑는다 */
  var xpMake = function (r, o) {
    var cls = r.int(0, 2);
    return until(function () {
      var a = r.pick(o.a), t, s;
      if (o.form === 'std') { s = cls === 1 ? 0 : (cls === 0 ? -1 : 1) * (a > 0 ? 1 : -1) * r.int(1, 9); return { cls: cls, form: 'std', a: a, p: nz(r, -5, 5), q: s }; }
      if (cls === 1) { t = nz(r, -6, 6); return { cls: 1, a: a, b: 2 * a * t, c: a * t * t }; }
      return { cls: cls, a: a, b: nz(r, -o.b, o.b), c: nz(r, -o.c, o.c) };
    }, okXp);
  };
  choiceQ({
    id: 'C06.xpos', title: 'x축과의 위치 관계', build: xpBuild, ids: XPID, fixed: XP,
    levels: [
      { name: 'x² 의 계수가 1인 식', vars: { q: sampler(function (r) { return xpMake(r, { a: [1], b: 10, c: 25 }); }) } },
      { name: 'x² 에 계수가 있는 식', vars: { q: sampler(function (r) { return xpMake(r, { a: [2, 3, 4, 5, -1, -2, -3], b: 9, c: 12 }); }) } },
      { name: '꼭짓점으로 판단하기', minDistinct: 250, vars: { q: sampler(function (r) { return xpMake(r, { form: 'std', a: [1, -1, 2, -2, 3, -3] }); }) } }
    ]
  });

  /* ── C06.xcond · C06.lcond 위치 관계와 k ─────────────── */
  var CD = { two: ['서로 다른 두 점에서 만날', '>', '서로 다른 두 점에서 만난다', '0보다 크다', '두 점에서 만나니 $D > 0$이에요.'],
    touch: ['접할', '=', '접한다', '0이라', '접하니 $D = 0$이에요.'],
    none: ['만나지 않을', '<', '만나지 않는다', '0보다 작다', '만나지 않으니 $D < 0$이에요.'],
    meet: ['만날', '\\geq', '만난다', '0보다 크거나 같다', '만나기만 하면 되니 접하는 경우까지 넣어 $D \\geq 0$이에요.'] };
  var CONDS = ['two', 'touch', 'none', 'meet'];
  var IQ = function (dir, eq, c) { return 'k ' + (dir < 0 ? (eq ? '\\leq' : '<') : (eq ? '\\geq' : '>')) + ' ' + c; };
  var XC_KEY = '그래프가 $x$축과 만나는 점의 개수는 $y = 0$으로 놓은 이차방정식의 실근의 개수와 같아요. 실근의 개수는 판별식이 정해요. 두 점에서 만나면 $D > 0$, 접하면 $D = 0$, 만나지 않으면 $D < 0$이고, 그냥 "만난다"는 접하는 경우까지 넣어 $D \\geq 0$이에요. 그래서 이 문제는 판별식을 $k$로 나타낸 일차방정식이나 일차부등식을 푸는 문제예요.';
  var LC_KEY = '포물선과 직선이 만나는 점에서는 두 식의 $y$의 값이 같아요. 그래서 두 식을 같다고 놓고 한쪽으로 모으면, 만나는 점의 $x$좌표를 구하는 이차방정식이 돼요. 이 방정식의 실근의 개수가 만나는 점의 개수예요. 그다음은 $x$축과의 위치 관계와 똑같아요. 두 점은 $D > 0$, 접하면 $D = 0$, 만나지 않으면 $D < 0$, 그냥 "만난다"는 $D \\geq 0$이에요.';
  var W_FLIPEQ = '부등호의 방향과 등호가 모두 달라요. 먼저 위치 관계를 판별식의 부등식($D > 0$, $D \\geq 0$, $D < 0$ 가운데 하나)으로 바꾸고, 그 부등식을 풀면서 음수로 나눌 때 방향이 바뀌는지 확인해요.';
  var W_FOUR = '판별식에서 4를 빠뜨렸어요. $x$의 계수를 그대로 제곱했다면 $D = b^{2} - 4ac$로 $4ac$를 빼야 해요. $\\dfrac{D}{4}$를 쓰려면 $x$의 계수를 반으로 나눠서 제곱해요.';
  var W_MOVE = '직선의 $x$의 항을 왼쪽으로 옮길 때 부호를 바꾸지 않았어요. 옮긴 항은 부호가 바뀌어서, 정리한 식의 $x$의 계수는 두 식의 $x$의 계수의 차가 돼요.';
  var cdBuild = function (q) {
    var L = q.kind === 'l', A, B, Cc, S, kT, kc, f, line, H, al, be, c, c2, c3, c4, rel = CD[q.cond][1], touch = q.cond === 'touch', eq = q.cond === 'meet', dir, ans, steps = [], last, cands, flipWhy, eqWhy, thr, text, h2, n, lineJ, dLine;
    if (L) {
      A = q.pa; B = q.pb - q.m;
      if (q.pc === null) { S = 1; Cc = -q.n; kT = [[1, 'k'], [-q.n, '']]; } else { S = -1; Cc = q.pc; kT = [[q.pc, ''], [-1, 'k']]; }
      f = 'y = ' + poly([[q.pa, 'x^{2}'], [q.pb, 'x'], q.pc === null ? [1, 'k'] : [q.pc, '']]);
      line = 'y = ' + poly([[q.m, 'x'], q.n === null ? [1, 'k'] : [q.n, '']]);
      lineJ = q.n === null ? '가' : pj(q.n, '이/가');
    } else {
      A = q.A; B = q.B; Cc = q.Cc; S = q.S; kT = [[S, 'k'], [Cc, '']];
      f = 'y = ' + poly([[A, 'x^{2}'], [B, 'x']].concat(kT));
    }
    kc = poly(kT); H = B / 2; al = -A * S; be = H * H - A * Cc;
    thr = function (b2) { var t = -b2 / al; return isInt(t) ? t : null; };
    c = thr(be); c2 = thr(B * B - A * Cc); c3 = L ? thr(((q.pb + q.m) / 2) * ((q.pb + q.m) / 2) - A * Cc) : null; c4 = thr(H - A * Cc);
    dir = (q.cond === 'none' ? -1 : 1) * (al > 0 ? 1 : -1);
    ans = touch ? 'k = ' + c : IQ(dir, eq, c);
    if (L) {
      steps.push({ say: '만나는 점에서는 두 식의 $y$의 값이 같아요. 두 식의 오른쪽을 같다고 놓아요.', tex: f.slice(4) + ' = ' + line.slice(4) });
      steps.push({ say: '오른쪽의 항을 모두 왼쪽으로 옮겨 정리해요. 옮긴 항은 부호가 바뀌어요.', tex: poly([[A, 'x^{2}'], [B, 'x']].concat(kT)) + ' = 0' });
    } else steps.push({ say: '$x$축과 만나는 점은 $y = 0$으로 놓은 이차방정식의 실근이에요. 이 방정식의 판별식으로 정해요.', tex: poly([[A, 'x^{2}'], [B, 'x']].concat(kT)) + ' = 0' });
    dLine = '\\dfrac{D}{4} = ' + par(H) + '^{2} - ' + (A === 1 ? '' : par(A) + ' \\times ') + (kc === 'k' ? 'k' : '(' + kc + ')');
    steps.push({ say: '"' + CD[q.cond][2] + '"는 판별식이 ' + CD[q.cond][3] + '는 뜻이에요. $x$의 계수가 짝수이니 $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$로 계산해요.', tex: dLine + ' ' + rel + ' 0' });
    steps.push({ say: '괄호를 풀어 정리해요.', tex: poly([[al, 'k'], [be, '']]) + ' ' + rel + ' 0' });
    if (be !== 0) steps.push({ say: '수를 오른쪽으로 옮겨요. 옮기면 부호가 바뀌어요.', tex: poly([[al, 'k']]) + ' ' + rel + ' ' + (-be) });
    last = steps[steps.length - 1].tex;
    if (last !== ans) steps.push({ say: touch ? '양쪽을 $k$ 앞의 수 $' + al + '$' + pj(al, '으로/로') + ' 나눠요.' : al < 0 ? '양쪽을 $k$ 앞의 음수 $' + al + '$' + pj(al, '으로/로') + ' 나눠요. 음수로 나누면 부등호의 방향이 바뀌어요.' : '양쪽을 $k$ 앞의 수 $' + al + '$' + pj(al, '으로/로') + ' 나눠요. 양수로 나누면 방향은 그대로예요.', tex: ans });
    if (touch) {
      cands = mixc([['k = ' + (-c), 'sign', '부호가 반대예요. 수를 반대쪽으로 옮길 때 부호를 바꾸지 않았거나, $k$ 앞의 빼기 부호를 놓쳤어요. 판별식을 $k$에 대한 일차방정식으로 정리한 다음 차례로 풀어요.']], [
        c2 !== null ? ['k = ' + c2, 'no-four', W_FOUR] : null,
        c3 !== null ? ['k = ' + c3, 'move-sign', W_MOVE] : null,
        c4 !== null ? ['k = ' + c4, 'not-squared', '$\\dfrac{b}{2}$를 제곱하지 않았어요. $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$에서 앞의 항은 $x$의 계수의 절반을 제곱한 것이에요.'] : null
      ], q.perm);
    } else {
      flipWhy = al < 0 ? '$k$ 앞의 음수로 양쪽을 나눌 때 부등호의 방향을 바꾸지 않았어요. 부등식의 양쪽을 음수로 나누면 부등호의 방향이 반대가 돼요.'
        : '부등호의 방향을 거꾸로 잡았어요. ' + (q.cond === 'none' ? '만나지 않으려면 판별식이 0보다 작아야 해요.' : '만나려면 판별식이 0보다 크거나(두 점), 0이어야(접할 때) 해요.') + ' 판별식의 부등식을 세운 다음 차례로 풀어요.';
      eqWhy = eq ? '등호를 빠뜨렸어요. "만난다"에는 접하는 경우도 들어가요. 접할 때는 판별식이 0이니 $D \\geq 0$이에요.'
        : q.cond === 'two' ? '등호를 넣었어요. 판별식이 0이면 접해서 한 점에서만 만나요. 서로 다른 두 점에서 만나려면 $D > 0$이고 등호가 없어요.'
          : '등호를 넣었어요. 판별식이 0이면 접하니까 한 점에서 만나요. 만나지 않으려면 $D < 0$이고 등호가 없어요.';
      cands = mixc([[IQ(-dir, eq, c), 'flip', flipWhy]], [
        [IQ(dir, !eq, c), 'eq', eqWhy],
        [IQ(-dir, !eq, c), 'flip-eq', W_FLIPEQ],
        c2 !== null && c2 !== c ? [IQ(dir, eq, c2), 'no-four', W_FOUR] : null,
        c3 !== null && c3 !== c ? [IQ(dir, eq, c3), 'move-sign', W_MOVE] : null
      ], q.perm);
    }
    text = (L ? '이차함수 $' + f + '$의 그래프와 직선 $' + line + '$' + lineJ + ' ' : '이차함수 $' + f + '$의 그래프가 $x$축과 ') + CD[q.cond][0] + ' 때, ' + (touch ? '상수 $k$의 값을 고르세요.' : '실수 $k$의 값의 범위를 고르세요.');
    n = 1;
    h2 = '① 조건 "' + CD[q.cond][0] + ' 때"를 판별식으로 바꿔요. ' + CD[q.cond][4];
    if (L) h2 += ' ② 두 식의 $y$를 같다고 놓고 모든 항을 왼쪽으로 모아요. 직선의 항을 옮기면 부호가 바뀌어서 $x$의 계수는 $' + q.pb + ' - ' + par(q.m) + ' = ' + B + '$' + pj(B, '이/가') + ' 돼요.';
    h2 += ' ' + (L ? '③' : '②') + ' $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$에서 $\\dfrac{b}{2} = ' + H + '$' + (A === 1 ? '' : ', $a = ' + A + '$') + '이고, 상수항 $c$는 $' + kc + '$ 전체예요. ' + (L ? '④' : '③') + ' 정리한 ' + (touch ? '일차방정식' : '일차부등식') + '을 풀어요.';
    return finishS({ text: text, ans: ans, cands: cands, steps: steps, ok: c !== null && B !== 0 && al !== 0 && (touch ? c !== 0 : true) && abs(c) <= 99,
      hints: [L ? LC_KEY : XC_KEY, h2, touch
        ? '판별식을 $k$로 나타낸 식이 0이 되는 $k$를 찾아요. 수를 반대쪽으로 옮기면 부호가 바뀌고, $k$ 앞의 수는 마지막에 나눠요. 답을 구한 다음 $k$에 넣어 판별식이 정말 0이 되는지 확인해요.'
        : '부등식의 양쪽을 $k$ 앞의 수로 나눌 때, 그 수가 음수이면 부등호의 방향을 반대로 바꿔요. 등호는 조건을 보고 정해요. "서로 다른 두 점"과 "만나지 않는다"에는 등호가 없고, 그냥 "만난다"에는 접하는 경우가 들어가서 등호가 있어요.'] });
  };
  var okCd = function (q) { return cdBuild(q).check; };
  var CD_IDS = ['flip', 'eq', 'flip-eq', 'no-four', 'move-sign', 'sign', 'not-squared'];
  choiceQ({
    id: 'C06.xcond', title: 'x축과의 위치 관계와 k', build: cdBuild, ids: CD_IDS.filter(function (id) { return id !== 'move-sign'; }),
    levels: [
      { name: '상수항이 k인 식', minDistinct: 100, vars: { q: sampler(function (r) { return until(function () { return wo(r, { kind: 'x', cond: r.pick(CONDS), A: 1, B: 2 * nz(r, -8, 8), S: pm(r, 1), Cc: 0 }); }, okCd); }) } },
      { name: '상수항에 k가 든 식', vars: { q: sampler(function (r) { return until(function () { return wo(r, { kind: 'x', cond: r.pick(CONDS), A: 1, B: 2 * nz(r, -6, 6), S: r.pick([1, -1, 2, -2, 3, -3]), Cc: nz(r, -9, 9) }); }, okCd); }) } },
      { name: 'x² 에 계수가 있는 식', vars: { q: sampler(function (r) { return until(function () { return wo(r, { kind: 'x', cond: r.pick(CONDS), A: r.pick([-1, 2, -2, 3, -3]), B: 2 * nz(r, -6, 6), S: 1, Cc: r.int(-6, 6) }); }, okCd); }) } }
    ]
  });

  /* ── C06.linepos 직선과의 위치 관계 ──────────────────── */
  var LP_KEY = '포물선과 직선이 만나는 점은 두 그래프 위에 모두 있어요. 그래서 만나는 점에서는 두 식의 $y$의 값이 같아요. 두 식을 같다고 놓고 한쪽으로 모으면 이차방정식이 되고, 그 실근이 만나는 점의 $x$좌표예요. 실근의 개수는 판별식이 정해 주니, $D > 0$이면 두 점, $D = 0$이면 한 점(접한다), $D < 0$이면 만나지 않아요.';
  var lpBuild = function (q) {
    var a = q.a, pb = q.pb, pc = q.pc, m = q.m, n = q.n, B = pb - m, C = pc - n, D = B * B - 4 * a * C, cls = D > 0 ? 0 : D === 0 ? 1 : 2, D0 = pb * pb - 4 * a * pc, alone = D0 > 0 ? 0 : D0 === 0 ? 1 : 2;
    var gen = q.form === 'gen', lineR = poly([[m, 'x'], [n, '']]), lineT = gen ? poly([[m, 'x'], [-1, 'y'], [n, '']]) + ' = 0' : 'y = ' + lineR, steps = [], wrong = [], j, h2;
    if (gen) steps.push({ say: '직선의 식을 $y = mx + n$ 꼴로 고쳐요. $y$만 남기고 나머지 항을 반대쪽으로 옮겨요.', tex: 'y = ' + lineR });
    steps.push({ say: '만나는 점에서는 두 식의 $y$의 값이 같아요. 두 식의 오른쪽을 같다고 놓아요.', tex: quad(a, pb, pc) + ' = ' + lineR });
    steps.push({ say: '오른쪽의 항을 모두 왼쪽으로 옮겨 정리해요. 옮긴 항은 부호가 바뀌어요.', tex: quad(a, B, C) + ' = 0' });
    steps.push({ say: '판별식을 계산해요. 계수는 $a = ' + a + '$, $b = ' + B + '$, $c = ' + C + '$' + pj(C, '이에요/예요') + '.', tex: 'D = ' + par(B) + '^{2} - 4 \\times ' + par(a) + ' \\times ' + par(C) + ' = ' + D });
    steps.push({ say: ['판별식이 0보다 커요. 실근이 두 개라서 포물선과 직선은 서로 다른 두 점에서 만나요.', '판별식이 0이에요. 실근이 중근 하나라서 포물선과 직선은 한 점에서 만나요. 곧 접해요.', '판별식이 0보다 작아요. 실근이 없어서 포물선과 직선은 만나지 않아요.'][cls], tex: 'D ' + ['>', '=', '<'][cls] + ' 0' });
    for (j = 0; j < 3; j++) if (j !== cls) wrong.push([XP[j], XPID[j], j === alone
      ? '포물선의 식만 보고 판별했어요. 그것은 포물선과 $x$축의 위치 관계예요. 직선과의 위치 관계는 두 식을 같다고 놓고 정리한 방정식 $' + quad(a, B, C) + ' = 0$의 판별식으로 정해요.'
      : dWhy(cls, j, a, C, '직선')]);
    h2 = '①' + (gen ? ' 직선의 식을 $y = \\cdots$ 꼴로 고쳐요. ②' : '') + ' 두 식의 오른쪽을 같다고 놓아요. ' + (gen ? '③' : '②') + ' 오른쪽의 $' + lineR + '$' + pj(n, '을/를') + ' 왼쪽으로 옮겨 $ax^{2} + bx + c = 0$ 꼴로 정리해요. 옮긴 항은 부호가 바뀌어서 $x$의 계수는 $' + pb + ' - ' + par(m) + '$, 상수항은 $' + pc + ' - ' + par(n) + '$' + pj(n, '이/가') + ' 돼요. ' + (gen ? '④' : '③') + ' 판별식 $D = b^{2} - 4ac$를 계산해요.';
    return { text: '이차함수 $' + fy(a, pb, pc) + '$의 그래프와 직선 $' + lineT + '$의 위치 관계를 고르세요.', ans: XP[cls], wrong: wrong, steps: steps,
      check: cls === q.cls && pb !== 0 && pc !== 0 && abs(pb) <= 12 && abs(pc) <= 20,
      hints: [LP_KEY, h2, '판별식의 값을 구했으면 부호만 봐요. 0보다 크면 두 점, 0이면 한 점(접한다), 0보다 작으면 만나지 않아요. 포물선의 식만 따로 판별하면 $x$축과의 위치 관계가 나오니 조심해요. 직선과의 관계는 반드시 두 식을 같다고 놓고 정리한 방정식으로 봐요.'] };
  };
  var okLp = function (q) { return lpBuild(q).check; };
  var lpMake = function (r, o) {
    var cls = r.int(0, 2);
    return until(function () {
      var a = r.pick(o.a), B, C, t, m = nz(r, -5, 5), n = nz(r, -9, 9);
      if (cls === 1) { t = nz(r, -4, 4); B = 2 * a * t; C = a * t * t; } else { B = r.int(-8, 8); C = nz(r, -12, 12); }
      return { cls: cls, form: o.form || 'std', a: a, pb: B + m, pc: C + n, m: m, n: n };
    }, okLp);
  };
  choiceQ({
    id: 'C06.linepos', title: '직선과의 위치 관계', build: lpBuild, ids: XPID, fixed: XP,
    levels: [
      { name: 'x² 의 계수가 1인 식', vars: { q: sampler(function (r) { return lpMake(r, { a: [1] }); }) } },
      { name: 'x² 에 계수가 있는 식', vars: { q: sampler(function (r) { return lpMake(r, { a: [2, 3, -1, -2] }); }) } },
      { name: '직선의 식을 고쳐서 보기', vars: { q: sampler(function (r) { return lpMake(r, { a: [1, 2, -1], form: 'gen' }); }) } }
    ]
  });

  choiceQ({
    id: 'C06.lcond', title: '직선과의 위치 관계와 k', build: cdBuild, ids: CD_IDS,
    levels: [
      { name: '직선의 y절편이 k', vars: { q: sampler(function (r) { return until(function () { var m = nz(r, -5, 5); return wo(r, { kind: 'l', cond: r.pick(CONDS), pa: 1, pb: m + 2 * nz(r, -5, 5), pc: nz(r, -9, 9), m: m, n: null }); }, okCd); }) } },
      { name: '포물선의 상수항이 k', vars: { q: sampler(function (r) { return until(function () { var m = nz(r, -5, 5); return wo(r, { kind: 'l', cond: r.pick(CONDS), pa: 1, pb: m + 2 * nz(r, -5, 5), pc: null, m: m, n: nz(r, -9, 9) }); }, okCd); }) } },
      { name: 'x² 에 계수가 있는 식', vars: { q: sampler(function (r) { return until(function () { var m = nz(r, -5, 5); return wo(r, { kind: 'l', cond: r.pick(CONDS), pa: r.pick([-1, 2, -2, 3]), pb: m + 2 * nz(r, -6, 6), pc: nz(r, -9, 9), m: m, n: null }); }, okCd); }) } }
    ]
  });

  /* ── C06.minmax 최댓값과 최솟값 ───────────────────── */
  var MM_KEY = '이차함수의 그래프는 꼭짓점에서 방향이 바뀌어요. 아래로 볼록(그릇 모양)이면 꼭짓점이 가장 낮은 점이라서 꼭짓점의 $y$좌표가 최솟값이고, 위로는 끝없이 올라가니 최댓값은 없어요. 위로 볼록(엎은 그릇)이면 반대로 꼭짓점의 $y$좌표가 최댓값이고 최솟값은 없어요. 그래서 최댓값 · 최솟값을 구하는 일은 꼭짓점을 찾는 일이에요.';
  var mmBuild = function (q) {
    var a = q.a, x0 = q.x0, y0 = q.y0, b = -2 * a * x0, c = a * x0 * x0 + y0, word = a > 0 ? '최솟값' : '최댓값', g = q.form === 'gen', f = g ? fy(a, b, c) : std(a, x0, y0), steps = [], wrong = {}, ans, h2, h3, inner = quad(1, -2 * x0, x0 * x0);
    ans = q.ask === 'x' ? x0 : y0;
    if (g) {
      if (a !== 1) steps.push({ say: '$x$가 든 두 항을 $x^{2}$의 계수 $' + a + '$' + pj(a, '으로/로') + ' 묶어요.', tex: 'y = ' + lead(a) + '(' + quad(1, -2 * x0, 0) + ')' + tail(c) });
      steps.push({ say: '괄호 안 $x$의 계수의 절반을 제곱한 $' + x0 * x0 + '$' + pj(x0 * x0, '을/를') + ' 더하고 바로 빼요.', tex: 'y = ' + lead(a) + '(' + inner + ' - ' + x0 * x0 + ')' + tail(c) });
      steps.push({ say: '완전제곱식으로 묶어요. 괄호 안에서 뺀 수는 밖으로 꺼낼 때 ' + (a === 1 ? '그대로 나와요.' : '$' + a + '$' + pj(a, '을/를') + ' 곱해요.'), tex: std(a, x0, y0) });
    }
    steps.push({ say: '꼭짓점은 점 $' + pt(x0, y0) + '$' + pj(y0, '이에요/예요') + '.', tex: pt(x0, y0) });
    steps.push({ say: '$x^{2}$의 계수가 ' + (a > 0 ? '양수라서 아래로 볼록해요. 꼭짓점이 가장 낮은 점이라' : '음수라서 위로 볼록해요. 꼭짓점이 가장 높은 점이라') + ' $x = ' + x0 + '$일 때 ' + word + ' $' + y0 + '$' + pj(y0, '을/를') + ' 가져요.', tex: q.ask === 'x' ? 'x = ' + x0 : '\\text{' + word + '} = ' + y0 });
    if (q.ask === 'x') { wrong['value-answered'] = y0; if (g) wrong['not-halved'] = -b / a; }
    else { wrong['vertex-x'] = x0; if (g) { wrong['const-kept'] = c; wrong.added = c + a * x0 * x0; if (abs(a) !== 1) wrong['a-not-multiplied'] = c - x0 * x0; } }
    if (g) {
      h2 = '① 완전제곱식 꼴로 고쳐요. ' + (a !== 1 ? '먼저 $x$가 든 두 항을 $' + a + '$' + pj(a, '으로/로') + ' 묶어요. ' : '') + '괄호 안 $x$의 계수의 절반을 제곱해서 더하고, 더한 만큼 바로 빼요. ② ' + (a !== 1 ? '괄호 안에서 뺀 수는 밖으로 꺼낼 때 $' + a + '$' + pj(a, '을/를') + ' 곱해요. ③ ' : '') + '$y = a(x - p)^{2} + q$ 꼴이 되면 꼭짓점 $(p, q)$를 읽고, $x^{2}$의 계수의 부호로 볼록한 방향을 봐요.';
      h3 = '꼭짓점의 $x$좌표는 $-\\dfrac{b}{2a}$로 바로 구할 수도 있어요. 그 값을 처음 식에 넣으면 꼭짓점의 $y$좌표가 나와요. 두 방법의 답이 같은지 확인해요. 상수항은 $y$축과 만나는 점의 $y$좌표일 뿐, 최댓값이나 최솟값이 아니에요.';
    } else {
      h2 = '① $y = a(x - p)^{2} + q$ 꼴에서 꼭짓점은 $(p, q)$예요. 괄호 안이 $x - p$이면 꼭짓점의 $x$좌표는 $p$, $x + p$이면 $-p$예요. ② $x^{2}$의 계수 $' + a + '$의 부호로 볼록한 방향을 봐요. ③ ' + (q.ask === 'x' ? word + '은 꼭짓점에서 나오니 꼭짓점의 $x$좌표를 구해요.' : '꼭짓점의 $y$좌표가 ' + word + '이에요.');
      h3 = '$(x - p)^{2}$은 제곱이라서 0보다 작아질 수 없어요. 괄호 안이 0이 될 때 가장 작은 값 0이 되고, 그때 $y$는 식 끝의 수와 같아져요. 그래서 꼭짓점에서 최솟값이나 최댓값이 나와요. 식 끝의 수는 부호 그대로 읽어요.';
    }
    return { text: q.ask === 'x' ? '이차함수 $' + f + '$에서 ' + word + '을 가질 때의 $x$의 값을 구하세요.' : '이차함수 $' + f + '$의 ' + word + '을 구하세요.', ans: ans, wrong: wrong, steps: steps, hints: [MM_KEY, h2, h3], check: !g || c !== 0 };
  };
  numQ({
    id: 'C06.minmax', title: '최댓값과 최솟값', build: mmBuild,
    mistakes: [['vertex-x', '꼭짓점의 $x$좌표를 답했어요. 최댓값과 최솟값은 $y$의 값이라서 꼭짓점의 $y$좌표가 답이에요.'],
      ['value-answered', '꼭짓점의 $y$좌표를 답했어요. 문제에서 묻는 것은 그 값을 가질 때의 $x$의 값, 곧 꼭짓점의 $x$좌표예요.'],
      ['not-halved', '$-\\dfrac{b}{a}$를 계산했어요. 꼭짓점의 $x$좌표는 $-\\dfrac{b}{2a}$예요. 완전제곱식을 만들 때 $x$의 계수를 반으로 나누는 것과 같은 까닭이에요.'],
      ['const-kept', '처음 식의 상수항을 그대로 답했어요. 상수항은 $y$축과 만나는 점의 $y$좌표예요. 꼭짓점의 $y$좌표는 완전제곱식 꼴로 고쳐야 보여요.'],
      ['added', '완전제곱식을 만들려고 더한 수를 다시 빼지 않고 더했어요. 더한 만큼 바로 빼야 식의 값이 그대로예요.'],
      ['a-not-multiplied', '괄호 안에서 뺀 수를 밖으로 꺼낼 때 $x^{2}$의 계수를 곱하지 않았어요. 괄호 앞의 수는 괄호 안의 모든 항에 곱해져 있어요.']],
    levels: [
      { name: '표준형에서 읽기', minDistinct: 250, vars: { q: sampler(function (r) { return { form: 'std', a: r.pick([1, -1, 2, -2, 3, -3]), x0: nz(r, -6, 6), y0: nz(r, -9, 9), ask: r.int(0, 2) ? 'v' : 'x' }; }) } },
      { name: '일반형을 고쳐서 구하기', minDistinct: 250, vars: { q: sampler(function (r) { return { form: 'gen', a: pm(r, 1), x0: nz(r, -7, 7), y0: nz(r, -12, 12), ask: r.int(0, 3) ? 'v' : 'x' }; }) } },
      { name: 'x² 에 계수가 있는 식', vars: { q: sampler(function (r) { return { form: 'gen', a: r.pick([2, -2, 3, -3]), x0: nz(r, -5, 5), y0: nz(r, -12, 12), ask: r.int(0, 3) ? 'v' : 'x' }; }) } }
    ]
  });

  /* ── C06.interval 제한된 범위에서의 최대 · 최소 ─────────── */
  var IV_KEY = '$x$의 범위가 정해지면 그래프의 그 부분만 봐요. 언덕길의 한 구간만 걸을 때 가장 높은 곳과 가장 낮은 곳을 찾는 것과 같아요. 후보는 범위의 양 끝, 그리고 범위 안에 있으면 꼭짓점뿐이에요. 꼭짓점이 범위 밖에 있으면 그 구간에서 그래프는 계속 올라가거나 계속 내려가기만 하니, 양 끝에서 최댓값과 최솟값이 나와요.';
  var ivBuild = function (q) {
    var a = q.a, p = q.p, q0 = q.q0, lo = q.lo, hi = q.hi, g = q.form === 'gen', mx = q.ask === 'max', word = mx ? '최댓값' : '최솟값';
    var F = function (x) { return a * (x - p) * (x - p) + q0; }, fl = F(lo), fh = F(hi), inside = lo < p && p < hi, list = inside ? [fl, fh, q0] : [fl, fh];
    var best = function (xs) { return xs.reduce(function (s, x) { return mx ? Math.max(s, x) : Math.min(s, x); }); };
    var ans = best(list), f = g ? fy(a, -2 * a * p, a * p * p + q0) : std(a, p, q0), steps = [], wrong = {}, endAns = best([fl, fh]), atX;
    var vt = function (x) { return lead(a) + '(' + x + (p === 0 ? '' : (p > 0 ? ' - ' : ' + ') + abs(p)) + ')^{2}' + tail(q0); };
    atX = inside && ans === q0 ? p : ans === fl ? lo : hi;
    if (g) steps.push({ say: '완전제곱식 꼴로 고쳐 꼭짓점을 찾아요.', tex: std(a, p, q0) });
    steps.push({ say: '꼭짓점은 점 $' + pt(p, q0) + '$' + pj(q0, '이에요/예요') + '. $x^{2}$의 계수가 ' + (a > 0 ? '양수라서 아래로' : '음수라서 위로') + ' 볼록해요.', tex: pt(p, q0) });
    steps.push({ say: inside ? '꼭짓점의 $x$좌표 $' + p + '$' + pj(p, '은/는') + ' 범위 안에 있어요. 꼭짓점도 후보예요.' : '꼭짓점의 $x$좌표 $' + p + '$' + pj(p, '은/는') + ' 범위 밖에 있어요. 이 범위에서 그래프는 한쪽으로만 움직이니 꼭짓점은 후보가 아니에요.', tex: inside ? lo + ' < ' + p + ' < ' + hi : p < lo ? p + ' < ' + lo : p + ' > ' + hi });
    steps.push({ say: '범위의 양 끝 $x = ' + lo + '$, $x = ' + hi + '$' + pj(hi, '을/를') + ' 넣어 계산해요.', tex: vt(lo) + ' = ' + fl + ',\\quad ' + vt(hi) + ' = ' + fh });
    steps.push({ say: '후보 ' + list.map(function (x) { return '$' + x + '$'; }).join(', ') + ' 가운데 가장 ' + (mx ? '큰' : '작은') + ' 값이 ' + word + '이에요.', tex: '\\text{' + word + '} = ' + ans });
    if (!inside) wrong['vertex-out'] = q0;
    else if (ans !== q0) wrong['vertex-kind'] = q0;
    else wrong['ends-only'] = endAns;
    if (!(inside && ans === q0)) wrong['other-end'] = ans === fl ? fh : fl;
    wrong['x-answered'] = atX;
    return { text: '$' + lo + ' \\leq x \\leq ' + hi + '$에서 이차함수 $' + f + '$의 ' + word + '을 구하세요.', ans: ans, wrong: wrong, steps: steps, check: (!g || a * p * p + q0 !== 0) && fl !== fh,
      hints: [IV_KEY,
        '① ' + (g ? '완전제곱식 꼴로 고쳐 ' : '') + '꼭짓점을 찾아요. ② 꼭짓점의 $x$좌표가 $' + lo + '$' + pj(lo, '과/와') + ' $' + hi + '$ 사이에 있는지 봐요. 사이에 있으면 꼭짓점도 후보예요. ③ 범위의 양 끝 $x = ' + lo + '$, $x = ' + hi + '$' + pj(hi, '을/를') + ' 식에 넣어 $y$의 값을 계산해요.',
        '아래로 볼록($x^{2}$의 계수가 양수)이면 꼭짓점에서 가장 낮고, 꼭짓점의 $x$좌표에서 멀어질수록 높아져요. 위로 볼록이면 반대예요. 후보의 값을 모두 적은 다음 가장 ' + (mx ? '큰' : '작은') + ' 값을 골라요. 음수끼리 견줄 때는 절댓값이 큰 쪽이 더 작아요.'] };
  };
  var ivRange = function (r) { var lo = r.int(-4, 1); return [lo, lo + r.int(2, 5)]; };
  numQ({
    id: 'C06.interval', title: '제한된 범위에서의 최대 · 최소', build: ivBuild,
    mistakes: [['vertex-out', '꼭짓점의 $y$좌표를 답했어요. 꼭짓점의 $x$좌표가 범위 밖이라서 이 범위에서는 그 값이 나올 수 없어요. 꼭짓점이 범위 밖이면 양 끝의 값만 비교해요.'],
      ['vertex-kind', '꼭짓점의 $y$좌표를 답했어요. 아래로 볼록이면 꼭짓점에서 최솟값, 위로 볼록이면 최댓값이 나와요. 반대쪽 값은 양 끝 가운데 꼭짓점의 $x$좌표에서 더 먼 쪽에서 나와요.'],
      ['ends-only', '양 끝의 값만 비교했어요. 꼭짓점이 범위 안에 있으면 꼭짓점의 $y$좌표도 후보예요. 아래로 볼록이면 꼭짓점이 가장 낮은 점, 위로 볼록이면 가장 높은 점이에요.'],
      ['other-end', '양 끝 가운데 다른 쪽을 골랐어요. 두 끝의 값을 모두 계산해서 크기를 견줘요. 꼭짓점의 $x$좌표에서 더 먼 끝일수록 꼭짓점과의 높이 차가 커요.'],
      ['x-answered', '그 값을 가질 때의 $x$의 값을 답했어요. 최댓값과 최솟값은 $y$의 값이에요.']],
    levels: [
      { name: '꼭짓점이 범위 안에 있을 때', vars: { q: sampler(function (r) { var R = ivRange(r); return { form: 'std', a: r.pick([1, -1, 2, -2]), lo: R[0], hi: R[1], p: r.int(R[0] + 1, R[1] - 1), q0: nz(r, -9, 9), ask: r.pick(['max', 'min']) }; }) } },
      { name: '꼭짓점이 범위 밖에 있을 때', vars: { q: sampler(function (r) { var R = ivRange(r); return { form: 'std', a: r.pick([1, -1, 2, -2]), lo: R[0], hi: R[1], p: r.int(0, 1) ? R[0] - r.int(1, 3) : R[1] + r.int(1, 3), q0: nz(r, -9, 9), ask: r.pick(['max', 'min']) }; }) } },
      { name: '일반형으로 주어진 식', vars: { q: sampler(function (r) { var R = ivRange(r); return { form: 'gen', a: r.pick([1, -1, 2, -2]), lo: R[0], hi: R[1], p: r.int(0, 1) ? r.int(R[0] + 1, R[1] - 1) : r.int(0, 1) ? R[0] - r.int(1, 2) : R[1] + r.int(1, 2), q0: nz(r, -9, 9), ask: r.pick(['max', 'min']) }; }) } }
    ]
  });

  /* ── C06.apply 최대 · 최소의 활용 ─────────────────── */
  var AP_KEY = '최대 · 최소의 활용 문제는 세 걸음으로 풀어요. ① 바뀌는 양 하나를 문자로 놓고, 구하려는 양(곱, 넓이, 높이 …)을 그 문자의 이차식으로 나타내요. ② 완전제곱식 꼴로 고쳐 꼭짓점을 찾아요. ③ 이차항의 계수가 음수이면 꼭짓점의 값이 최댓값, 양수이면 최솟값이에요. 마지막에 그때의 값이 문제의 뜻에 맞는지(길이는 양수 …) 확인해요.';
  var MM2 = '\\,\\mathrm{m}', PLACES = ['꽃밭', '텃밭', '화단'];
  var apBuild = function (q) {
    var t = q.t, s = 2 * t, L = 4 * t, u = q.u, h0 = q.h0, text, ans, wrong = {}, steps, h2, unit = '', place;
    if (q.kind === 'prod') {
      ans = t * t; text = '합이 $' + s + '$인 두 수가 있어요. 두 수의 곱의 최댓값을 구하세요.';
      steps = [{ say: '한 수를 $x$로 놓으면 다른 수는 $' + s + ' - x$예요. 두 수의 곱을 $y$로 놓아요.', tex: 'y = x(' + s + ' - x) = ' + quad(-1, s, 0) },
        { say: '완전제곱식 꼴로 고쳐요.', tex: std(-1, t, t * t) },
        { say: '$x^{2}$의 계수가 음수라서 위로 볼록해요. 꼭짓점에서 가장 커요.', tex: '\\text{최댓값} = ' + ans }];
      wrong['x-answered'] = t; wrong['not-halved'] = s * s;
      h2 = '① 한 수를 $x$로 놓으면, 두 수의 합이 $' + s + '$이니 다른 수는 $' + s + ' - x$예요. ② 두 수의 곱 $x(' + s + ' - x)$를 전개해서 이차식으로 만들어요. ③ $-1$로 묶고 완전제곱식 꼴로 고쳐 꼭짓점을 찾아요.';
    } else if (q.kind === 'sqsum') {
      ans = 2 * t * t; text = '합이 $' + s + '$인 두 수가 있어요. 두 수의 제곱의 합의 최솟값을 구하세요.';
      steps = [{ say: '한 수를 $x$로 놓으면 다른 수는 $' + s + ' - x$예요. 두 수의 제곱의 합을 $y$로 놓고 전개해요.', tex: 'y = x^{2} + (' + s + ' - x)^{2} = ' + quad(2, -2 * s, s * s) },
        { say: '$x$가 든 두 항을 2로 묶어 완전제곱식 꼴로 고쳐요. 괄호 안에서 뺀 수는 밖으로 꺼낼 때 2를 곱해요.', tex: std(2, t, ans) },
        { say: '$x^{2}$의 계수가 양수라서 아래로 볼록해요. 꼭짓점에서 가장 작아요.', tex: '\\text{최솟값} = ' + ans }];
      wrong['x-answered'] = t; wrong['a-not-multiplied'] = 3 * t * t; wrong['sum-square'] = s * s;
      h2 = '① 한 수를 $x$로 놓으면 다른 수는 $' + s + ' - x$예요. ② $x^{2} + (' + s + ' - x)^{2}$을 전개해요. $(' + s + ' - x)^{2}$은 곱셈 공식으로 펼치고, 가운데 항을 2배 하는 것을 잊지 않아요. ③ $x^{2}$의 계수 2로 묶어 완전제곱식 꼴로 고쳐요.';
    } else if (q.kind === 'diff') {
      ans = -t * t; text = '차가 $' + s + '$인 두 수가 있어요. 두 수의 곱의 최솟값을 구하세요.';
      steps = [{ say: '작은 수를 $x$로 놓으면 큰 수는 $x + ' + s + '$' + pj(s, '이에요/예요') + '. 두 수의 곱을 $y$로 놓아요.', tex: 'y = x(x + ' + s + ') = ' + quad(1, s, 0) },
        { say: '완전제곱식 꼴로 고쳐요. $x$의 계수의 절반을 제곱한 수를 더하고 바로 빼요.', tex: std(1, -t, ans) },
        { say: '$x^{2}$의 계수가 양수라서 아래로 볼록해요. 꼭짓점에서 가장 작아요. 한 수가 음수, 다른 수가 양수일 때 곱이 음수가 돼요.', tex: '\\text{최솟값} = ' + ans }];
      wrong['x-answered'] = -t; wrong['not-halved'] = -s * s;
      h2 = '① 작은 수를 $x$로 놓으면 큰 수는 $x + ' + s + '$' + pj(s, '이에요/예요') + '. ② 두 수의 곱 $x(x + ' + s + ')$' + pj(s, '을/를') + ' 전개해요. ③ $x$의 계수 $' + s + '$의 절반을 제곱한 수를 더하고 바로 빼서 완전제곱식 꼴로 고쳐요. 곱은 음수가 될 수도 있어요.';
    } else if (q.kind === 'rect') {
      place = PLACES[q.pl]; ans = t * t; unit = ' m²';
      text = '둘레의 길이가 $' + L + MM2 + '$인 직사각형 모양의 ' + josa(place, '을/를') + ' 만들려고 해요. ' + place + '의 넓이의 최댓값은 몇 $\\mathrm{m}^{2}$인가요?';
      steps = [{ say: '가로를 $x$ m로 놓으면, 가로와 세로의 합은 둘레의 절반인 $' + s + '$ m라서 세로는 $(' + s + ' - x)$ m예요. 넓이를 $y$로 놓아요.', tex: 'y = x(' + s + ' - x) = ' + quad(-1, s, 0) },
        { say: '완전제곱식 꼴로 고쳐요.', tex: std(-1, t, ans) },
        { say: '위로 볼록이니 꼭짓점에서 가장 커요. 가로가 $' + t + '$ m일 때, 곧 정사각형일 때예요.', tex: '\\text{최댓값} = ' + ans }];
      wrong['full-perimeter'] = L * L / 4; wrong['x-answered'] = t;
      h2 = '① 가로를 $x$로 놓아요. 둘레는 가로 두 번과 세로 두 번의 합이니, 가로와 세로의 합은 둘레의 절반인 $' + s + '$' + pj(s, '이에요/예요') + '. 그래서 세로는 $' + s + ' - x$예요. ② 넓이 $x(' + s + ' - x)$를 전개해요. ③ 완전제곱식 꼴로 고쳐 꼭짓점을 찾아요.';
    } else if (q.kind === 'fence') {
      ans = 2 * t * t; unit = ' m²';
      text = '길이가 $' + L + MM2 + '$인 철망으로 직사각형 모양의 울타리를 만들려고 해요. 한쪽은 벽이라서 나머지 세 변에만 철망을 쳐요. 울타리 안의 넓이의 최댓값은 몇 $\\mathrm{m}^{2}$인가요?';
      steps = [{ say: '벽과 수직인 두 변을 각각 $x$ m로 놓으면, 벽과 평행한 변은 $(' + L + ' - 2x)$ m예요. 넓이를 $y$로 놓아요.', tex: 'y = x(' + L + ' - 2x) = ' + quad(-2, L, 0) },
        { say: '$-2$로 묶어 완전제곱식 꼴로 고쳐요. 괄호 안에서 뺀 수는 밖으로 꺼낼 때 $-2$를 곱해요.', tex: std(-2, t, ans) },
        { say: '위로 볼록이니 꼭짓점에서 가장 커요. 벽과 수직인 변이 $' + t + '$ m일 때예요.', tex: '\\text{최댓값} = ' + ans }];
      wrong['four-sides'] = t * t; wrong['x-answered'] = t; wrong['side-answered'] = L - 2 * t;
      h2 = '① 벽과 수직인 두 변을 $x$로 놓아요. 철망은 이 두 변과 벽 맞은편의 한 변에만 쓰니, 맞은편 변은 $' + L + ' - 2x$예요. ② 넓이 $x(' + L + ' - 2x)$를 전개해요. ③ $x^{2}$의 계수 $-2$로 묶어 완전제곱식 꼴로 고쳐요.';
    } else {
      ans = 5 * u * u + h0; unit = ' m';
      text = (h0 ? '높이가 $' + h0 + MM2 + '$인 건물의 옥상에서 공을 위로 던졌어요. $t$초 뒤 공의 지면으로부터의 높이를 $h$ m라고 하면 $h = -5t^{2} + ' + 10 * u + 't + ' + h0 + '$' + pj(h0, '이에요/예요') + '.'
        : '지면에서 공을 위로 쏘아 올렸어요. $t$초 뒤 공의 높이를 $h$ m라고 하면 $h = -5t^{2} + ' + 10 * u + 't$예요.') + ' 공이 가장 높이 올라갔을 때의 높이는 몇 m인가요?';
      steps = [{ say: '$t$가 든 두 항을 $-5$로 묶어요.', tex: 'h = -5(t^{2} - ' + 2 * u + 't)' + tail(h0) },
        { say: '완전제곱식 꼴로 고쳐요. 괄호 안에서 뺀 $' + u * u + '$' + pj(u * u, '은/는') + ' 밖으로 꺼낼 때 $-5$를 곱해 $' + 5 * u * u + '$' + pj(5 * u * u, '이/가') + ' 돼요.', tex: 'h = -5(t - ' + u + ')^{2} + ' + ans },
        { say: '위로 볼록이니 꼭짓점에서 가장 높아요. 던지고 $' + u + '$초 뒤예요.', tex: '\\text{최댓값} = ' + ans }];
      wrong['time-answered'] = u; wrong['a-not-multiplied'] = u * u + h0; if (h0) wrong['h0-lost'] = 5 * u * u;
      h2 = '① 높이 $h$는 이미 $t$의 이차식이에요. ② $t$가 든 두 항 $-5t^{2} + ' + 10 * u + 't$를 $-5$로 묶어요. 괄호 안은 $t^{2} - ' + 2 * u + 't$가 돼요. ③ 괄호 안 $t$의 계수의 절반을 제곱해서 더하고 빼요. 뺀 수는 밖으로 꺼낼 때 $-5$를 곱해요.';
    }
    return { text: text, ans: ans, unit: unit, wrong: wrong, steps: steps, check: true,
      hints: [AP_KEY, h2, '완전제곱식 꼴 $a(x - p)^{2} + q$가 되면 꼭짓점의 값 $q$가 답의 후보예요. $a$가 음수이면 $q$가 최댓값, 양수이면 최솟값이에요. 묻는 것이 그때의 $x$(길이 · 시간)가 아니라 넓이 · 곱 · 높이 같은 값이라는 것도 다시 확인해요.'] };
  };
  numQ({
    id: 'C06.apply', title: '최대 · 최소의 활용', build: apBuild, unit: true,
    mistakes: [['x-answered', '구하려는 값이 아니라 그때의 $x$의 값을 답했어요. 완전제곱식 꼴 $a(x - p)^{2} + q$에서 $p$는 그때의 $x$, $q$가 최댓값이나 최솟값이에요.'],
      ['not-halved', '완전제곱식을 만들 때 $x$의 계수를 반으로 나누지 않고 그대로 제곱했어요. 더하고 빼는 수는 $x$의 계수의 절반을 제곱한 수예요.'],
      ['a-not-multiplied', '괄호 안에서 뺀 수를 밖으로 꺼낼 때 앞의 계수를 곱하지 않았어요. 묶은 수는 괄호 안의 모든 항에 곱해져 있으니, 꺼낼 때도 곱해요.'],
      ['sum-square', '두 수의 합을 제곱했어요. $(\\text{합})^{2}$과 제곱의 합은 달라요. 한 수를 $x$로 놓고 $x^{2} + (\\text{다른 수})^{2}$을 식으로 세워요.'],
      ['full-perimeter', '둘레 전체를 가로와 세로의 합으로 봤어요. 둘레는 가로 두 번과 세로 두 번을 더한 것이라서, 가로와 세로의 합은 둘레의 절반이에요.'],
      ['four-sides', '네 변 모두에 철망을 친 것으로 계산했어요. 한쪽은 벽이라서 철망은 세 변에만 쓰여요. 벽과 수직인 두 변과 맞은편 한 변의 합이 철망의 길이예요.'],
      ['side-answered', '넓이가 아니라 벽과 평행한 변의 길이를 답했어요. 구하는 것은 울타리 안의 넓이의 최댓값이에요.'],
      ['time-answered', '높이가 아니라 가장 높이 올라갈 때까지 걸린 시간을 답했어요. 완전제곱식 꼴에서 괄호 안의 수는 시간, 뒤의 수가 높이예요.'],
      ['h0-lost', '건물의 높이를 빠뜨렸어요. 식 끝의 상수항은 처음 던진 곳의 높이예요. 완전제곱식으로 고칠 때 그 수도 함께 더해요.']],
    levels: [
      { name: '두 수의 곱과 제곱의 합', minDistinct: 50, vars: { q: sampler(function (r) { return { kind: r.pick(['prod', 'sqsum', 'diff']), t: r.int(2, 20) }; }) } },
      { name: '둘레가 정해진 넓이', minDistinct: 60, vars: { q: sampler(function (r) { return { kind: r.pick(['rect', 'fence']), t: r.int(2, 25), pl: r.int(0, 2) }; }) } },
      { name: '던진 공의 최고 높이', minDistinct: 120, vars: { q: sampler(function (r) { return { kind: 'ball', u: r.int(1, 4), h0: r.int(0, 3) ? r.int(5, 45) : 0 }; }) } }
    ]
  });
})();

/* ── 개념 카드 ── */
MH.defineConcept('C06', [
  { title: '그래프와 x축이 만나는 점', body: [
    '$x$축 위의 점은 $y$좌표가 모두 0이에요. 그래서 그래프가 $x$축과 만나는 점을 찾으려면 식의 $y$ 자리에 0을 넣어요.',
    { tex: 'x^{2} - 2x - 3 = 0 \\quad\\Rightarrow\\quad (x + 1)(x - 3) = 0' },
    { figure: { type: 'plane', range: 5, parab: [1, 1, 1, -4], points: [{ x: -1, y: 0 }, { x: 3, y: 0 }] } },
    '위 그림은 $y = x^{2} - 2x - 3$의 그래프예요. 방정식의 두 해 $-1$, $3$이 그래프가 $x$축과 만나는 두 점의 $x$좌표예요. 그래프 문제를 방정식 문제로 바꿔 푸는 거예요.'
  ] },
  { title: '판별식으로 보는 위치 관계', body: [
    '만나는 점의 개수는 $y = 0$으로 놓은 방정식의 실근의 개수와 같아요. 실근의 개수는 판별식 $D = b^{2} - 4ac$의 부호가 알려 줘요.',
    { ex: [['D > 0', '서로 다른 두 점에서 만나요'], ['D = 0', '한 점에서 만나요(접해요)'], ['D < 0', '만나지 않아요']] },
    { figure: { type: 'plane', range: 5, parab: [1, 1, 2, 0], points: [{ x: 2, y: 0 }] } },
    '위 그림은 $y = x^{2} - 4x + 4$의 그래프예요. $x^{2} - 4x + 4 = 0$의 판별식이 0이라서 $x$축에 한 점에서 닿아요. 이렇게 한 점에서만 만나는 것을 "접한다"고 해요.'
  ] },
  { title: '꼭짓점으로 보기', body: [
    '$y = a(x - p)^{2} + q$ 꼴이면 판별식을 계산하지 않아도 알 수 있어요. 볼록한 방향과 꼭짓점의 위치를 함께 봐요. 아래로 볼록한 그래프는 그릇처럼 생겼어요.',
    { ex: [['a > 0,\\ q < 0', '그릇의 바닥이 $x$축보다 아래 → 두 점'], ['q = 0', '꼭짓점이 $x$축 위에 딱 놓임 → 접한다'], ['a > 0,\\ q > 0', '그릇 전체가 $x$축보다 위 → 만나지 않는다']] },
    { figure: { type: 'plane', range: 5, parab: [-1, 1, 1, 3] } },
    '위 그림은 $y = -(x - 1)^{2} + 3$이에요. 위로 볼록한데 꼭짓점이 $x$축보다 위에 있어서 $x$축과 두 점에서 만나요. 위로 볼록이면 엎어 놓은 그릇이라 위아래를 바꿔 생각해요.'
  ] },
  { title: '포물선과 직선', body: [
    '포물선과 직선이 만나는 점에서는 두 식의 $y$의 값이 같아요. 그래서 두 식을 같다고 놓고 한쪽으로 모아요.',
    { tex: 'x^{2} - 1 = 2x - 2 \\quad\\Rightarrow\\quad x^{2} - 2x + 1 = 0' },
    { figure: { type: 'plane', range: 5, parab: [1, 1, 0, -1], line: [2, 1, -2], points: [{ x: 1, y: 0 }] } },
    '정리한 방정식의 판별식이 $D = (-2)^{2} - 4 \\times 1 \\times 1 = 0$이라서 포물선 $y = x^{2} - 1$과 직선 $y = 2x - 2$는 한 점에서 접해요. $D > 0$이면 두 점에서 만나고, $D < 0$이면 만나지 않아요. 포물선의 식만 따로 판별하면 $x$축과의 관계가 나오니 조심해요.'
  ] },
  { title: '최댓값과 최솟값', body: [
    '아래로 볼록한 그래프는 꼭짓점이 가장 낮은 점이에요. 그래서 꼭짓점의 $y$좌표가 최솟값이고, 위로는 끝없이 올라가니 최댓값은 없어요. 위로 볼록이면 반대예요.',
    { ex: [['y = (x - 2)^{2} + 1', '$x = 2$일 때 최솟값 1, 최댓값은 없음'], ['y = -2(x + 1)^{2} + 5', '$x = -1$일 때 최댓값 5, 최솟값은 없음']] },
    '$y = ax^{2} + bx + c$ 꼴은 완전제곱식 꼴로 고쳐서 꼭짓점을 찾아요. 넓이나 높이의 최댓값을 묻는 활용 문제도 그 양을 이차식으로 나타낸 다음 꼭짓점을 찾으면 돼요.'
  ] },
  { title: '범위가 정해진 경우', body: [
    '$x$의 범위가 정해지면 그래프의 그 부분만 봐요. 후보는 범위의 양 끝과, 범위 안에 있을 때의 꼭짓점이에요.',
    { figure: { type: 'plane', range: 5, parab: [1, 1, 1, -3], points: [{ x: -1, y: 1 }, { x: 1, y: -3 }, { x: 2, y: -2 }] } },
    '위 그림은 $y = (x - 1)^{2} - 3$이고, 범위는 $-1 \\leq x \\leq 2$예요. 꼭짓점의 $x$좌표 1이 범위 안에 있어요.',
    { ex: [['x = -1', '$y = 1$ (양 끝)'], ['x = 1', '$y = -3$ (꼭짓점)'], ['x = 2', '$y = -2$ (양 끝)']] },
    '가장 큰 값 1이 최댓값, 가장 작은 값 $-3$이 최솟값이에요. 꼭짓점이 범위 밖에 있으면 양 끝의 값만 견줘요.'
  ] }
]);
