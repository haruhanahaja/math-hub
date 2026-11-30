/* C05 이차방정식 — 실근과 허근, 판별식, 근과 계수의 관계
   유형(쉬운 것부터): C05.imag 허근 구하기 · C05.kind 근의 판별 (보기 고르기)
                     · C05.double 중근을 가질 조건 (키패드, 부호 있는 정수) · C05.range 실근 · 허근을 가질 조건 (보기 고르기, 부등식)
                     · C05.sumprod 두 근의 합과 곱 · C05.sym 두 근으로 만든 식의 값 (키패드, 부호 있는 분수)
                     · C05.make 두 수를 근으로 하는 이차방정식 (보기 고르기) · C05.conjroot 한 근이 주어진 이차방정식 (키패드, 부호 있는 정수)
   답이 해 · 식 · 범위 · 근의 종류이면 보기 고르기, 답이 수 하나이면 키패드다.
   해는 { tex, key } 로 다룬다(B21 과 같은 방식). (m ± k√n) / d 에 허근이면 i 가 붙는다. key 가 같으면 같은 해다.
   계산은 모두 정수 · 분수로 한다(부동소수점을 쓰지 않는다).
   검산은 tests/units/c05.test.js 가 화면의 식을 따로 읽어서 한다(근을 방정식에 넣어 0 이 되는지, 판별식의 부호 …). */
(function () {
  'use strict';
  var MH = globalThis.MH, josa = MH.josa, order4 = MH.alg.order4, poly = MH.alg.poly, gcd = MH.gcd, abs = Math.abs, isInt = Number.isInteger;
  var sampler = function (fn) { return new MH.Sampler(fn); };
  var nz = function (r, lo, hi) { var x; do { x = r.int(lo, hi); } while (x === 0); return x; };
  var pm = function (r, x) { return r.int(0, 1) ? x : -x; };
  var pj = function (n, pair) { var w = String(abs(n)); return josa(w, pair).slice(w.length); };
  /** 식 뒤의 조사: i 로 끝나면 "아이", 근호로 끝나면 근호 안의 수, 수로 끝나면 그 수를 따른다 */
  var jx = function (t, pair) {
    var m = /\\sqrt\{(\d+)\}$/.exec(t);
    if (/i$/.test(t)) return josa('가', pair).slice(1);
    if (m) return josa(m[1], pair).slice(m[1].length);
    m = /(\d+)$/.exec(t);
    return m ? josa(m[1], pair).slice(m[1].length) : josa('가', pair).slice(1);
  };
  var nums = function (t) { return t.match(/\d+/g) || []; };
  var par = function (n) { return n < 0 ? '(' + n + ')' : String(n); };
  var sg = function (n) { return (n < 0 ? '- ' : '+ ') + abs(n); };
  var wo = function (r, q) { q.perm = r.shuffle([0, 1, 2, 3, 4, 5]); q.o = order4(r); return q; };
  var until = function (make, good) { var q, i = 0; do { q = make(); } while (!(q && good(q)) && ++i < 300); return q; };

  /* ── 수 ── */
  /** n = k² × m (m 은 제곱인수가 없다) → [k, m] */
  var sfree = function (n) { var k = 1, m = n, i; for (i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; k *= i; } return [k, m]; };
  var rat = function (n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
  var rI = function (n) { return { n: n, d: 1 }; };
  var radd = function (x, y) { return rat(x.n * y.d + y.n * x.d, x.d * y.d); };
  var rsub = function (x, y) { return rat(x.n * y.d - y.n * x.d, x.d * y.d); };
  var rmul = function (x, y) { return rat(x.n * y.n, x.d * y.d); };
  var rdiv = function (x, y) { return y.n === 0 ? null : rat(x.n * y.d, x.d * y.n); };
  var rsc = function (x, k) { return rat(x.n * k, x.d); };
  var fr = function (r) { return r.d === 1 ? String(r.n) : (r.n < 0 ? '-' : '') + '\\dfrac{' + abs(r.n) + '}{' + r.d + '}'; };
  /** 식 안에 넣는 수: 음수와 분수는 괄호로 감싼다 */
  var frp = function (r) { return r.d === 1 ? par(r.n) : '\\left(' + fr(r) + '\\right)'; };
  /** 이차식 a x² + b x + c */
  var quad = function (a, b, c) { return poly([[a, 'x^{2}'], [b, 'x'], [c, '']]); };
  /** 복소수 a + bi, 무리수 p + k√n 을 쓴다 */
  var cx = function (a, b) {
    var im;
    if (b === 0) return String(a);
    im = (abs(b) === 1 ? '' : abs(b)) + 'i';
    if (a === 0) return (b < 0 ? '-' : '') + im;
    return a + (b < 0 ? ' - ' : ' + ') + im;
  };
  var sx = function (p, k, n) { return p + (k < 0 ? ' - ' : ' + ') + (abs(k) === 1 ? '' : abs(k)) + '\\sqrt{' + n + '}'; };
  var OR = ' \\text{ 또는 } ';

  /* ── 해(보기): { tex, key }. key 가 같으면 같은 해다 ── */
  var rk = function (r) { return r.n + '/' + r.d; };
  var rOne = function (r) { return { tex: 'x = ' + fr(r), key: 'S:' + rk(r) }; };
  var rDbl = function (r) { return { tex: 'x = ' + fr(r) + ' \\text{ (중근)}', key: 'D:' + rk(r) }; };
  /** 유리수인 두 근. 두 근이 r, −r 이면 x = ±r 로 쓴다 */
  var RS = function (r1, r2) {
    var a = r1, b = r2, t;
    if (a.n * b.d > b.n * a.d) { t = a; a = b; b = t; }
    if (a.n === b.n && a.d === b.d) return rDbl(a);
    return { tex: a.n === -b.n && a.d === b.d ? 'x = \\pm ' + fr(b) : 'x = ' + fr(a) + OR + 'x = ' + fr(b), key: 'R:' + rk(a) + ',' + rk(b) };
  };
  /** (m ± k√n ε) / d. ε 는 허근이면 i, 아니면 1. 근호 안의 제곱수를 꺼내고 약분한다. plus 이면 + 쪽 하나만 */
  var RT = function (m, k, n, d, im, plus) {
    var f, g, core, root;
    if (n <= 0 || k <= 0 || d === 0) return null;
    f = sfree(n); k = k * f[0]; n = f[1];
    if (d < 0) { d = -d; m = -m; }
    if (!im && n === 1) return plus ? rOne(rat(m + k, d)) : RS(rat(m + k, d), rat(m - k, d));
    g = gcd(gcd(m, k), d); m /= g; k /= g; d /= g;
    root = (k === 1 ? '' : k) + (n > 1 ? '\\sqrt{' + n + '}' : '') + (im ? 'i' : '');
    core = plus ? (m ? m + ' + ' : '') + root : (m ? m + ' \\pm ' : '\\pm ') + root;
    return { tex: 'x = ' + (d === 1 ? core : m === 0 && !plus ? '\\pm \\dfrac{' + root + '}{' + d + '}' : '\\dfrac{' + core + '}{' + d + '}'),
      key: (im ? 'C:' : 'I:') + [m, k, n, d, plus ? '+' : '±'].join(',') };
  };

  /* ── 틀: 보기 고르기 ── */
  /** 틀린 보기 후보의 차례: first 는 늘 앞에, rest 는 문제마다 섞은 차례(perm)로 */
  var mixc = function (first, rest, perm) {
    return first.concat(rest.map(function (c, i) { return [perm[i % perm.length], i, c]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; }));
  };
  /** 해를 고르는 문제를 마무리한다. 후보: [해, 실수 id, 설명, 값이 같아도 되는가(덜 정리한 꼴)] */
  var finishR = function (o) {
    var keys = [o.ans.key], texs = [o.ans.tex], wrong = [];
    o.cands.forEach(function (c) {
      var s;
      if (!c || !c[0] || wrong.length >= 3 || wrong.some(function (w) { return w[1] === c[1]; })) return;
      s = c[0];
      if (s.tex.length > 40 || texs.indexOf(s.tex) >= 0 || (c[3] ? s.key !== o.ans.key : keys.indexOf(s.key) >= 0)) return;
      keys.push(s.key); texs.push(s.tex); wrong.push([s.tex, c[1], c[2]]);
    });
    return { text: o.text, tex: o.tex, ans: o.ans.tex, wrong: wrong, hints: o.hints, steps: o.steps, check: wrong.length === 3 && o.ans.tex.length <= 40 && o.ok !== false };
  };
  /** 글자 보기(부등식 · 방정식)를 고르는 문제를 마무리한다. 후보: [보기, 실수 id, 설명] */
  var finishS = function (o) {
    var texs = [o.ans], wrong = [];
    o.cands.forEach(function (c) {
      if (!c || !c[0] || wrong.length >= 3 || texs.indexOf(c[0]) >= 0 || wrong.some(function (w) { return w[1] === c[1]; })) return;
      texs.push(c[0]); wrong.push([c[0], c[1], c[2]]);
    });
    return { text: o.text, tex: o.tex, ans: o.ans, wrong: wrong, hints: o.hints, steps: o.steps, check: wrong.length === 3 && o.ok !== false };
  };
  /** o.fixed 가 있으면 보기는 늘 그 목록 그대로(근의 종류 세 가지) */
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
      id: o.id, unit: 'C05', version: 1, title: o.title,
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
  /* ── 틀: 수 하나(키패드). o.kind: 'signed'(부호 있는 정수) | 'rational'(부호 있는 분수)
     build(q) → { text, tex, ans: 정수 또는 { n, d }, hints, steps, wrong: { 실수 id: 정수 또는 { n, d } }, check }
     답이 문제에 없는 수인데 힌트에 그 수가 나오면 거른다. 부호만 반대인 답은 공통 실수(sign)가 맡는다 ── */
  var toR = function (x) {
    if (x === null || x === undefined) return null;
    if (typeof x === 'number') return isInt(x) ? rI(x) : null;
    return isInt(x.n) && isInt(x.d) && x.d !== 0 ? rat(x.n, x.d) : null;
  };
  var numQ = function (o) {
    var lastQ = null, lastP = null, R = o.kind === 'rational';
    var P = function (v) { if (v.q !== lastQ) { lastP = o.build(v.q); lastQ = v.q; } return lastP; };
    var val = function (x) { return R ? { n: x.n, d: x.d } : { n: x.n, p: 0 }; };
    var okW = function (p, x) {
      var a = toR(p.ans);
      return !!x && !(x.n === a.n && x.d === a.d) && !(a.n !== 0 && x.n === -a.n && x.d === a.d) && (R || x.d === 1) && abs(x.n) <= 999999 && x.d <= 9999;
    };
    var wrongOf = function (p, id) { return toR(p.wrong[id]); };
    var count = function (p) { var seen = []; o.mistakes.forEach(function (m) { var x = wrongOf(p, m[0]); if (okW(p, x) && !seen.some(function (y) { return y.n === x.n && y.d === x.d; })) seen.push(x); }); return seen.length; };
    var leak = function (p) { var a = toR(p.ans), s; if (a.d !== 1) return false; s = String(abs(a.n)); return nums((p.tex || '') + ' ' + p.text).indexOf(s) < 0 && nums(p.hints.join(' ')).indexOf(s) >= 0; };
    o.levels.forEach(function (lv) {
      lv.where = function (v) { var p = P(v), a; if (!p) return false; a = toR(p.ans); return !!a && a.n !== 0 && (R || a.d === 1) && abs(a.n) <= 99999 && a.d <= 999 && p.check === true && !leak(p) && count(p) >= 1; };
    });
    MH.defineType({
      id: o.id, unit: 'C05', version: 1, title: o.title,
      answer: { kind: o.kind },
      levels: o.levels,
      prompt: function (v) { var p = P(v), out = { text: p.text }; if (p.tex) out.tex = p.tex; return out; },
      solve: function (v) { return val(toR(P(v).ans)); },
      verify: function (v, ans) { var p = P(v), a = toR(p.ans); return p.check === true && (R ? ans.n * a.d === a.n * ans.d : ans.p === 0 && ans.n === a.n); },
      hints: function (v) { return P(v).hints; },
      steps: function (v) { var p = P(v), out = p.steps.slice(), last = out[out.length - 1]; out[out.length - 1] = { say: last.say, tex: last.tex, value: val(toR(p.ans)) }; return out; },
      mistakes: o.mistakes.map(function (m) {
        return { id: m[0],
          wrong: function (v) {
            var p = P(v), x = wrongOf(p, m[0]), i, y;
            if (!okW(p, x)) return null;
            for (i = 0; i < o.mistakes.length && o.mistakes[i][0] !== m[0]; i++) { y = wrongOf(p, o.mistakes[i][0]); if (okW(p, y) && y.n === x.n && y.d === x.d) return null; }
            return val(x);
          },
          explain: function () { return m[1]; } };
      })
    });
  };

  /* ── C05.imag 허근 구하기 ─────────────────────────── */
  var IM_KEY = '제곱해서 음수가 되는 실수는 없지만, 복소수에서는 $i^{2} = -1$이라서 가능해요. 그래서 이차방정식은 복소수의 범위에서 언제나 근을 가져요. 실수인 근을 실근, 허수인 근을 허근이라고 해요. 근호 안이 음수가 되어도 멈추지 말고, $\\sqrt{-a} = \\sqrt{a}\\,i$로 바꿔서 끝까지 풀어요.';
  var W_NOI = '근호 안의 빼기 기호를 그냥 지웠어요. 제곱해서 음수가 되는 실수는 없으니 근은 실수가 아니라 허수예요. 근호 안의 빼기 기호는 지우는 것이 아니라 $i$로 바꿔요.';
  var W_ONE = '근을 하나만 구했어요. 제곱해서 같은 수가 되는 수는 $\\pm$ 기호로 두 개예요. $(2i)^{2}$과 $(-2i)^{2}$이 모두 $-4$인 것처럼요.';
  var W_ROOT = '근호를 풀지 않고 근호 안의 수를 그대로 $i$ 앞에 썼어요. 제곱해서 그 수가 되는 양수를 찾아 써요. 그런 정수가 없으면 근호를 남겨요.';
  var W_RED = '값은 맞지만 근호를 끝까지 간단히 하지 않았어요. 근호 안에 제곱수가 곱해져 있으면 밖으로 꺼내요. $\\sqrt{8} = 2\\sqrt{2}$인 것처럼요.';
  var imBuild = function (q) {
    var f = q.f, a = q.a || 1, b = q.b, c = q.c, N = q.N, m, ans, tex, cands, steps, hints, D, D2, rawTex, ex;
    if (f === 'fml') {
      D = b * b - 4 * a * c; D2 = b * b + 4 * a * c;
      if (D >= 0 || b === 0 || gcd(gcd(a, b), c) !== 1) return null;
      ans = RT(-b, 1, -D, 2 * a, true);
      rawTex = 'x = \\dfrac{' + (-b) + ' \\pm \\sqrt{' + (-D) + '}i}{' + 2 * a + '}';
      cands = mixc([[RT(b, 1, -D, 2 * a, true), 'b-sign', '분자 맨 앞의 부호가 틀렸어요. 근의 공식의 맨 앞은 $b$가 아니라 $-b$예요. $b$의 부호를 반대로 바꿔 넣어요.']], [
        [RT(-b, 1, -D, 2 * a, false), 'real-root', W_NOI],
        [RT(-b, 1, -D, a, true), 'two-lost', '분모의 2를 빠뜨렸어요. 근의 공식의 분모는 $a$가 아니라 $2a$예요.'],
        a > 1 ? [RT(-b, 1, -D, 2, true), 'a-lost', '분모의 $a$를 빠뜨렸어요. 분모는 2가 아니라 $2a$예요. $x^{2}$의 계수를 2에 곱해요.'] : null,
        [RT(-b, 1, -D, 2 * a, true, true), 'positive-only', '더하기 쪽 근 하나만 구했어요. 근의 공식에는 $\\pm$ 기호가 있어서 근이 두 개예요.'],
        ans.tex !== rawTex ? [{ tex: rawTex, key: ans.key }, 'not-reduced', '값은 맞지만 끝까지 간단히 하지 않았어요. 근호 안의 제곱수를 밖으로 꺼내고, 분자의 두 항과 분모를 같은 수로 약분해요.', true] : null,
        D2 > 0 ? [RT(-b, 1, D2, 2 * a, false), 'ac-sign', '근호 안의 $-4ac$를 계산할 때 부호가 틀렸어요. $4ac$를 빼야 하는데 더했어요. 그래서 근호 안이 양수가 되어 실근이 나왔어요.'] : null
      ], q.perm);
      steps = [{ say: '계수를 부호까지 읽어요.', tex: 'a = ' + a + ',\\quad b = ' + b + ',\\quad c = ' + c },
        { say: '근호 안에 들어갈 $b^{2} - 4ac$를 먼저 계산해요. 음수가 나와요.', tex: par(b) + '^{2} - 4 \\times ' + a + ' \\times ' + par(c) + ' = ' + D },
        { say: '근의 공식에 넣어요.', tex: 'x = \\dfrac{' + (-b) + ' \\pm \\sqrt{' + D + '}}{' + 2 * a + '}' },
        { say: '근호 안의 음수는 $i$로 바꿔요. $\\sqrt{' + D + '} = \\sqrt{' + (-D) + '}\\,i$예요.', tex: rawTex }];
      if (ans.tex !== rawTex) steps.push({ say: (sfree(-D)[0] > 1 ? '근호 안의 제곱수를 밖으로 꺼내고, ' : '') + '분자의 두 항과 분모를 같은 수로 약분해요.', tex: ans.tex });
      hints = ['중학교에서는 근의 공식의 근호 안이 음수이면 "근이 없다"고 했어요. 이제는 $\\sqrt{-a} = \\sqrt{a}\\,i$로 바꿀 수 있으니 근의 공식을 그대로 끝까지 써요. 요리법은 똑같고, 근호 안의 빼기 기호를 $i$로 바꾸는 일만 하나 더 생겨요. 근의 공식은 $x = \\dfrac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}$예요.',
        '① 이 방정식에서 $a = ' + a + '$, $b = ' + b + '$, $c = ' + c + '$' + pj(c, '이에요/예요') + '. 빼기가 붙은 수는 음수로 읽어요. ② 근호 안의 $b^{2} - 4ac$를 먼저 따로 계산해요. 음수가 나오면 근은 허근이에요. ③ 공식에 넣고, 근호 안의 빼기 기호를 떼어 $i$로 바꿔요.',
        '④ 근호 안에 제곱수가 곱해져 있으면 밖으로 꺼내고, 분자의 두 항과 분모가 함께 나누어떨어지면 약분해요. 분자의 맨 앞은 $b$가 아니라 $-b$이고, 분모는 $2a$예요. 답에는 $\\pm$ 기호로 근이 두 개 들어 있어야 해요.'];
      return finishR({ text: '다음 이차방정식을 푸세요.', tex: quad(a, b, c) + ' = 0', ans: ans, cands: cands, steps: steps, hints: hints });
    }
    /* 제곱해서 음수가 되는 꼴: x² = −N, x² + N = 0, ax² + aN = 0, (x − m)² = −N */
    m = f === 'shift' ? q.p : 0; ans = RT(m, 1, N, 1, true);
    tex = f === 'pure' ? 'x^{2} = -' + N : f === 'eq' ? 'x^{2} + ' + N + ' = 0' : f === 'coef' ? a + 'x^{2} + ' + a * N + ' = 0' : '(x ' + sg(-m) + ')^{2} = -' + N;
    cands = mixc([[RT(m, 1, N, 1, false), 'no-i', W_NOI]], [
      [RT(m, 1, N, 1, true, true), 'positive-only', W_ONE],
      N > 1 ? [RT(m, N, 1, 1, true), 'not-rooted', W_ROOT] : null,
      f === 'shift' ? [RT(-m, 1, N, 1, true), 'shift-sign', '괄호 안의 수를 옮길 때 부호를 바꾸지 않았어요. $x - p$에서 $p$를 반대쪽으로 옮기면 $+p$가 돼요. 더해져 있던 수는 옮기면 빼는 수가 돼요.'] : null,
      f === 'coef' ? [RT(0, 1, a * N, 1, true), 'not-divided', '$x^{2}$의 계수로 나누지 않았어요. 상수항을 옮긴 다음, 양쪽을 $x^{2}$ 앞의 수로 나눠서 $x^{2}$만 남겨요.'] : null,
      sfree(N)[0] > 1 && sfree(N)[1] > 1 ? [{ tex: 'x = ' + (m ? m + ' \\pm ' : '\\pm ') + '\\sqrt{' + N + '}i', key: ans.key }, 'not-reduced', W_RED, true] : null
    ], q.perm);
    steps = [];
    if (f === 'eq' || f === 'coef') steps.push({ say: f === 'coef' ? '상수항을 오른쪽으로 옮기고, 양쪽을 $x^{2}$의 계수 $' + a + '$' + pj(a, '으로/로') + ' 나눠요.' : '상수항을 오른쪽으로 옮겨요. 옮기면 부호가 바뀌어요.', tex: 'x^{2} = -' + N });
    steps.push({ say: (f === 'shift' ? '괄호 안을 한 덩어리로 봐요. ' : '') + '제곱해서 $-' + N + '$' + pj(N, '이/가') + ' 되는 수는 $\\pm$ 두 개예요.', tex: (f === 'shift' ? 'x ' + sg(-m) : 'x') + ' = \\pm \\sqrt{-' + N + '}' });
    steps.push({ say: '근호 안의 음수는 $i$로 바꿔요.' + (sfree(N)[0] > 1 ? ' 근호 안의 제곱수는 밖으로 꺼내요.' : '') + (f === 'shift' ? ' 괄호 안의 수는 반대쪽으로 옮겨요. 부호가 바뀌어요.' : ''), tex: ans.tex });
    ex = N === 7 ? 5 : 7;
    hints = [IM_KEY,
      '① ' + (f === 'pure' ? '$x^{2}$이 음수 $-' + N + '$' + pj(N, '과/와') + ' 같아요. 제곱해서 음수가 되니 근은 실수가 아니에요.'
        : f === 'eq' ? '상수항 $' + N + '$' + pj(N, '을/를') + ' 오른쪽으로 옮겨 $x^{2} = (\\text{음수})$ 꼴로 만들어요.'
          : f === 'coef' ? '상수항을 오른쪽으로 옮기고, 양쪽을 $' + a + '$' + pj(a, '으로/로') + ' 나눠 $x^{2} = (\\text{음수})$ 꼴로 만들어요.'
            : '괄호 안의 식 $x ' + sg(-m) + '$' + pj(m, '을/를') + ' 한 덩어리로 봐요. 그 덩어리를 제곱한 것이 $-' + N + '$' + pj(N, '이에요/예요') + '.')
        + ' ② 제곱해서 그 수가 되는 수는 $\\pm\\sqrt{\\;\\;}$로 두 개예요. 근호 안에는 음수가 그대로 들어가요. ③ 근호 안의 빼기 기호를 떼어 $i$로 바꿔요. 예를 들어 $\\sqrt{-' + ex + '} = \\sqrt{' + ex + '}\\,i$예요.'
        + (f === 'shift' ? ' ④ 마지막에 괄호 안의 수를 반대쪽으로 옮겨요. 옮기면 부호가 바뀌어요.' : ''),
      '답에는 근호 안에 음수가 남지 않아요. 근호 안의 수가 제곱수이면 근호를 벗기고, 제곱수가 곱해져 있으면 밖으로 꺼내 근호 안을 가장 작게 해요. 근은 $i$가 붙은 허수 두 개예요. $\\pm$ 기호와 $i$를 빠뜨리지 않도록 조심해요.'];
    return finishR({ text: '다음 이차방정식을 푸세요.', tex: tex, ans: ans, cands: cands, steps: steps, hints: hints });
  };
  var okIm = function (q) { var p = imBuild(q); return !!p && p.check; };
  choiceQ({
    id: 'C05.imag', title: '허근 구하기', build: imBuild, ids: ['no-i', 'positive-only', 'not-rooted', 'shift-sign', 'not-divided', 'not-reduced', 'b-sign', 'real-root', 'two-lost', 'a-lost', 'ac-sign'],
    levels: [
      { name: '제곱해서 음수가 되는 식', vars: { q: sampler(function (r) {
        return until(function () {
          var f = r.pick(['pure', 'eq', 'shift', 'shift', 'coef']);
          if (f === 'shift') return wo(r, { f: f, p: nz(r, -9, 9), N: r.int(1, 30) });
          if (f === 'coef') return wo(r, { f: f, a: r.int(2, 5), N: r.int(1, 12) });
          return wo(r, { f: f, N: r.int(1, 60) });
        }, okIm);
      }) } },
      { name: '근의 공식으로 허근 구하기', vars: { q: sampler(function (r) { return until(function () { return wo(r, { f: 'fml', a: 1, b: nz(r, -10, 10), c: r.int(1, 30) }); }, okIm); }) } },
      { name: 'x² 에 계수가 있는 식', vars: { q: sampler(function (r) { return until(function () { return wo(r, { f: 'fml', a: r.int(2, 5), b: nz(r, -9, 9), c: r.int(1, 12) }); }, okIm); }) } }
    ]
  });

  /* ── C05.kind 근의 판별 ─────────────────────────── */
  var KD = ['서로 다른 두 실근', '중근', '서로 다른 두 허근'], KID = ['said-real', 'said-double', 'said-imag'];
  var KD_KEY = '근의 공식 $x = \\dfrac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}$에서 근의 종류를 정하는 것은 근호 안의 $b^{2} - 4ac$뿐이에요. 그래서 이것을 판별식이라 하고 $D$로 써요. 근호 안이 양수이면 $\\pm$ 때문에 서로 다른 두 실수가, 0이면 더하고 빼는 것이 없어서 같은 근 하나가, 음수이면 $i$가 붙은 두 허수가 나와요. 근을 다 구하지 않고 $D$의 부호만 보면 돼요.';
  var kdWhy = function (ans, j, a, c, moved) {
    var tail = moved ? ' 처음 식을 정리할 때 옮긴 항의 부호가 바뀌었는지도 확인해요.' : '';
    if (ans === 0 && j === 2) return '판별식은 0보다 커요. 허근으로 봤다면 $-4ac$의 부호를 다시 확인해요. ' + (a * c < 0 ? '$a$와 $c$의 부호가 서로 달라서 $-4ac$는 양수가 되어 더해져요.' : '음수도 제곱하면 양수가 된다는 것과, $4ac$를 계산한 값을 다시 확인해요.') + tail;
    if (ans === 0 && j === 1) return '중근은 판별식이 0일 때뿐이에요. $b^{2}$과 $4ac$를 따로 계산해 보면 서로 같지 않아요. 판별식이 0보다 크면 근호 안이 양수라서 서로 다른 두 실근이에요.' + tail;
    if (ans === 2 && j === 0) return '판별식은 0보다 작아요. 실근으로 봤다면 $4ac$에서 4를 곱했는지, $4ac$를 빼야 하는데 더하지 않았는지 확인해요. 근호 안이 음수이면 근에 $i$가 붙어요.' + tail;
    if (ans === 2 && j === 1) return '중근은 판별식이 0일 때뿐이에요. $b^{2}$과 $4ac$를 따로 계산해 보면 서로 같지 않아요. 판별식이 0보다 작으면 근호 안이 음수라서 서로 다른 두 허근이에요.' + tail;
    if (ans === 1 && j === 0) return '판별식이 0이에요. 근호 안이 0이면 더하고 빼는 것이 없어서 두 근이 같아요. 서로 다른 두 실근이 아니라 같은 근이 두 번 나오는 중근이에요.' + tail;
    return '판별식이 0이에요. 0은 음수가 아니라서 근호 안에 음수가 생기지 않아요. 허근이 아니라 같은 근이 두 번 나오는 중근이에요.' + tail;
  };
  var kdBuild = function (q) {
    var a = q.a, b = q.b, c = q.c, D = b * b - 4 * a * c, cls = D > 0 ? 0 : D === 0 ? 1 : 2, moved = q.form !== 'std', tex, steps = [], j, wrong = [];
    tex = q.form === 'move' ? quad(a, 0, c) + ' = ' + poly([[-b, 'x']]) : q.form === 'paren' ? 'x(' + poly([[a, 'x'], [b, '']]) + ') = ' + (-c) : quad(a, b, c) + ' = 0';
    if (moved) steps.push({ say: '모든 항을 왼쪽으로 옮겨 $ax^{2} + bx + c = 0$ 꼴로 정리해요. 옮긴 항은 부호가 바뀌어요.', tex: quad(a, b, c) + ' = 0' });
    steps.push({ say: '계수 $a = ' + a + '$, $b = ' + b + '$, $c = ' + c + '$' + pj(c, '을/를') + ' 넣어 판별식을 계산해요.', tex: 'D = ' + par(b) + '^{2} - 4 \\times ' + a + ' \\times ' + par(c) + ' = ' + D });
    steps.push({ say: ['판별식이 0보다 커요. 근호 안이 양수라서 $\\pm$ 때문에 서로 다른 두 실근이 나와요.', '판별식이 0이에요. 근호 안이 0이라서 두 근이 같아요. 이것을 중근이라고 해요.', '판별식이 0보다 작아요. 근호 안이 음수라서 $i$가 붙은 서로 다른 두 허근이 나와요.'][cls], tex: 'D ' + ['>', '=', '<'][cls] + ' 0' });
    for (j = 0; j < 3; j++) if (j !== cls) wrong.push([KD[j], KID[j], kdWhy(cls, j, a, c, moved)]);
    return { text: '다음 이차방정식의 근을 판별하세요.', tex: tex, ans: KD[cls], wrong: wrong, steps: steps,
      check: b !== 0 && c !== 0 && gcd(gcd(a, b), c) === 1 && cls === q.cls,
      hints: [KD_KEY,
        '① ' + (moved ? '먼저 모든 항을 왼쪽으로 옮겨 $ax^{2} + bx + c = 0$ 꼴로 정리해요. 옮긴 항은 부호가 바뀌어요. 그다음 ' : '') + '$x^{2}$의 계수 $a$, $x$의 계수 $b$, 상수항 $c$를 부호까지 읽어요. ② $b^{2}$을 계산해요. 음수도 제곱하면 양수예요. ③ $4ac$를 계산해서 $b^{2}$에서 빼요. $a$와 $c$의 부호가 다르면 빼기와 음수가 만나 더하기가 돼요.',
        '판별식의 값을 다 구했으면 부호만 봐요. 0보다 큰지, 0인지, 0보다 작은지에 따라 근의 종류가 정해져요. 첫째 힌트의 설명을 다시 떠올려요. $x$의 계수가 짝수이면 $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$로 계산해도 부호는 같아요. 수가 작아져서 계산이 편해요.'] };
  };
  var okKd = function (q) { return kdBuild(q).check; };
  /** 근의 종류(cls)를 먼저 정하고 그에 맞는 계수를 뽑는다. sq 는 중근을 만드는 (px + q)² 의 p 목록 */
  var kdMake = function (r, o) {
    var cls = r.int(0, 2);
    return until(function () {
      var form = o.forms ? r.pick(o.forms) : 'std', a, b, c, p, k;
      if (cls === 1) { p = r.pick(o.sq); k = nz(r, -7, 7); a = p * p; b = 2 * p * k; c = k * k; }
      else { a = o.a ? r.pick(o.a) : 1; b = nz(r, -o.b, o.b); c = cls === 2 ? r.int(1, o.c) : nz(r, -o.c, o.c); }
      return { cls: cls, form: form, a: a, b: b, c: c };
    }, okKd);
  };
  choiceQ({
    id: 'C05.kind', title: '근의 판별', build: kdBuild, ids: KID, fixed: KD,
    levels: [
      { name: 'x² 의 계수가 1인 식', vars: { q: sampler(function (r) { return kdMake(r, { sq: [1], b: 10, c: 25 }); }) } },
      { name: 'x² 에 계수가 있는 식', vars: { q: sampler(function (r) { return kdMake(r, { sq: [2, 3], a: [2, 3, 4, 5, 6], b: 9, c: 9 }); }) } },
      { name: '정리한 다음 판별하기', vars: { q: sampler(function (r) { return kdMake(r, { sq: [1, 2], a: [1, 2, 3], b: 9, c: 9, forms: ['move', 'paren'] }); }) } }
    ]
  });

  /* ── C05.double 중근을 가질 조건 ──────────────────────── */
  var DB_KEY = '중근은 두 근이 같아서 하나로 겹친 근이에요. 근의 공식에서 $\\pm$ 뒤의 근호가 0이어야 두 근이 같아지니, 중근을 가질 조건은 판별식 $D = 0$이에요. 그래서 이 문제는 "판별식을 $k$로 나타내고, 그것이 0이 되는 $k$를 찾는" 방정식 문제예요. 시소의 양쪽 무게가 딱 맞는 순간을 찾는 것과 같아요.';
  var HALF_D = '$x$의 계수가 짝수이면 $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$를 쓰면 수가 작아져서 편해요. $D = 0$과 $\\dfrac{D}{4} = 0$은 같은 조건이에요.';
  var dbBuild = function (q) {
    var b = q.b, m = q.m, c = q.c, p = q.p, s = q.s, h = b / 2, ans, tex, steps, wrong, h2, kc, kk;
    var text = function (t) { return '이차방정식 $' + t + '$' + '이 중근을 가질 때, 상수 $k$의 값을 구하세요.'; };
    if (q.t === 'c') {
      kc = poly([[1, 'k'], [m, '']]); tex = poly([[1, 'x^{2}'], [b, 'x'], [1, 'k'], [m, '']]) + ' = 0'; ans = h * h - m;
      steps = [{ say: '중근을 가지려면 판별식이 0이어야 해요. $x$의 계수가 짝수이니 $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$를 써요. 상수항은 $' + kc + '$ 전체예요.', tex: '\\dfrac{D}{4} = ' + par(h) + '^{2} - ' + (m ? '(' + kc + ')' : 'k') + ' = 0' },
        { say: '괄호를 풀어 정리해요. 빼는 괄호는 안의 부호가 모두 바뀌어요.', tex: poly([[-1, 'k'], [h * h - m, '']]) + ' = 0' },
        { say: '$k$가 든 항을 반대쪽으로 옮겨요.', tex: 'k = ' + ans }];
      wrong = { 'no-four': b * b - m, 'm-sign': m ? h * h + m : null, 'not-squared': h - m };
      h2 = '① 이 방정식에서 $a = 1$, $b = ' + b + '$이고, 상수항 $c$는 ' + (m ? '$' + kc + '$ 전체예요' : '$k$예요') + '. ② $x$의 계수의 절반은 $' + h + '$' + pj(h, '이에요/예요') + '. ③ $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$에 넣고 $0$과 같다고 놓아요. 상수항이 두 항이면 괄호로 묶어서 빼요.';
    } else if (q.t === 'a') {
      tex = poly([[1, 'kx^{2}'], [b, 'x'], [c, '']]) + ' = 0'; ans = h * h / c;
      steps = [{ say: '중근을 가지려면 판별식이 0이어야 해요. 이번에는 $x^{2}$의 계수 $a$가 $k$예요. $x$의 계수가 짝수이니 $\\dfrac{D}{4}$를 써요.', tex: '\\dfrac{D}{4} = ' + par(h) + '^{2} - k \\times ' + par(c) + ' = 0' },
        { say: '정리해요.', tex: poly([[h * h, ''], [-c, 'k']]) + ' = 0' },
        { say: '$k$에 곱해진 수로 나눠요.', tex: 'k = ' + ans }];
      wrong = { 'no-four': b * b / c, half: b * b / (2 * c), 'not-squared': h / c };
      h2 = '① 이 방정식에서 $x^{2}$의 계수 $a$는 $k$, $b = ' + b + '$, $c = ' + c + '$' + pj(c, '이에요/예요') + '. ② $x$의 계수의 절반은 $' + h + '$' + pj(h, '이에요/예요') + '. ③ $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$에 넣으면 $k$가 하나 든 일차방정식이 돼요. 0과 같다고 놓고 풀어요. 이차방정식이라서 $k$는 0이 아니에요.';
    } else {
      kc = poly([[1, 'k'], [p, '']]); kk = 'k^{2} ' + sg(q.q);
      tex = 'x^{2} ' + (s < 0 ? '-' : '+') + ' 2(' + kc + ')x + ' + kk + ' = 0'; ans = (q.q - p * p) / (2 * p);
      steps = [{ say: '중근을 가지려면 판별식이 0이어야 해요. $x$의 계수가 $' + (s < 0 ? '-' : '') + '2(' + kc + ')$이니 $\\dfrac{b}{2} = ' + (s < 0 ? '-(' + kc + ')' : kc) + '$' + pj(p, '이에요/예요') + '. 제곱하면 부호는 상관없어요.', tex: '\\dfrac{D}{4} = (' + kc + ')^{2} - (' + kk + ') = 0' },
        { say: '전개하면 $k^{2}$끼리 지워져서 일차방정식이 돼요.', tex: poly([[2 * p, 'k'], [p * p - q.q, '']]) + ' = 0' },
        { say: '$k$를 구해요.', tex: 'k = ' + ans }];
      wrong = { 'half-cross': (q.q - p * p) / p, 'q-sign': (-q.q - p * p) / (2 * p), 'p2-sign': (q.q + p * p) / (2 * p) };
      h2 = '① $x$의 계수가 $2(\\cdots)$ 꼴이니 $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$를 써요. $\\dfrac{b}{2}$는 괄호 안의 $' + kc + '$' + pj(p, '이에요/예요') + '. ② 상수항 $c$는 $' + kk + '$ 전체예요. ③ $(' + kc + ')^{2}$을 곱셈 공식으로 전개하고, 상수항을 괄호로 묶어서 빼요. $k^{2}$끼리 지워지니 일차방정식이 남아요.';
    }
    return { text: text(tex), ans: ans, wrong: wrong, steps: steps, check: isInt(ans) && ans !== 0 && (q.t !== 'b' || q.q !== 0),
      hints: [DB_KEY, h2, HALF_D + ' 정리한 방정식을 풀 때는 수를 반대쪽으로 옮기면 부호가 바뀌고, $k$에 곱해진 수는 마지막에 나눠요. 답을 구한 다음 처음 방정식에 넣어 판별식이 정말 0이 되는지 확인해요.'] };
  };
  numQ({
    id: 'C05.double', title: '중근을 가질 조건', kind: 'signed', build: dbBuild,
    mistakes: [['no-four', '판별식에서 4를 빠뜨렸어요. $D = b^{2} - 4ac$예요. $\\dfrac{D}{4}$를 쓰려면 $b$를 반으로 나눠서 제곱해야 해요. $b$를 그대로 제곱했다면 $4ac$를 빼요.'],
      ['m-sign', '상수항의 부호를 잘못 옮겼어요. 상수항은 $k$와 뒤의 수를 합친 식 전체예요. 그 식을 괄호로 묶어서 빼면, 괄호 안의 부호가 모두 바뀌어요.'],
      ['not-squared', '$\\dfrac{b}{2}$를 제곱하지 않았어요. $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$에서 앞의 항은 $x$의 계수의 절반을 제곱한 것이에요.'],
      ['half', '$4ac$에서 4 대신 2를 곱했어요. 판별식은 $D = b^{2} - 4ac$예요. $\\dfrac{D}{4}$를 쓰면 $\\left(\\dfrac{b}{2}\\right)^{2} - ac$예요.'],
      ['half-cross', '$(k + p)^{2}$을 전개할 때 가운데 항을 2배 하지 않았어요. $(A + B)^{2} = A^{2} + 2AB + B^{2}$이에요. 가운데 항은 두 항을 곱한 것의 2배예요.'],
      ['q-sign', '상수항을 괄호로 묶어서 뺄 때 뒤의 수의 부호를 바꾸지 않았어요. 빼는 괄호를 풀면 $k^{2}$뿐 아니라 뒤의 수의 부호도 바뀌어요.'],
      ['p2-sign', '상수끼리 계산할 때 부호가 틀렸어요. 곱셈 공식으로 전개해서 나온 수는 더해지고, 빼는 괄호에서 나온 수는 빠져요. 두 수를 차례로 다시 계산해요.']],
    levels: [
      { name: '상수항에 k가 있는 식', vars: { q: sampler(function (r) { return { t: 'c', b: 2 * nz(r, -10, 10), m: r.int(-9, 9) }; }) } },
      { name: 'x² 의 계수에 k가 있는 식', minDistinct: 100, vars: { q: sampler(function (r) {
        var t = r.int(1, 8), ds = [], d;
        for (d = 1; d <= 16; d++) if ((t * t) % d === 0) ds.push(d);
        return { t: 'a', b: pm(r, 2 * t), c: pm(r, r.pick(ds)) };
      }) } },
      { name: 'x의 계수와 상수항에 k가 있는 식', vars: { q: sampler(function (r) {
        var p = nz(r, -6, 6), k = nz(r, -9, 9);
        return { t: 'b', p: p, q: 2 * p * k + p * p, s: pm(r, 1) };
      }) } }
    ]
  });

  /* ── C05.range 실근 · 허근을 가질 조건 ─────────────────── */
  var RG = { two: ['서로 다른 두 실근을 가질 때', '>'], real: ['실근을 가질 때', '\\geq'], imag: ['서로 다른 두 허근을 가질 때', '<'] };
  var IQ = function (dir, eq, c) { return 'k ' + (dir < 0 ? (eq ? '\\leq' : '<') : (eq ? '\\geq' : '>')) + ' ' + c; };
  var RG_KEY = '근의 종류는 판별식의 부호로 정해져요. 서로 다른 두 실근은 $D > 0$, 실근(중근도 포함)은 $D \\geq 0$, 서로 다른 두 허근은 $D < 0$이에요. 그래서 이 문제는 "판별식을 $k$로 나타낸 부등식"을 푸는 문제예요. 일차부등식을 풀 때처럼, 음수로 나누면 부등호의 방향이 바뀌는 것만 조심하면 돼요.';
  var W_FLIPEQ = '부등호의 방향과 등호가 모두 달라요. 먼저 근의 조건을 판별식의 부등식($D > 0$, $D \\geq 0$, $D < 0$ 가운데 하나)으로 바꾸고, 그 부등식을 풀면서 음수로 나눌 때 방향이 바뀌는지 확인해요.';
  var rgBuild = function (q) {
    var cond = q.cond, rel = RG[cond][1], b = q.b, h = b / 2, p = q.p, m = q.m, s = q.s, al, be, al2, be2, c, c2, dir, eq = cond === 'real', tex, ans, steps, line1, kc, kk, last, h2, cands, flipWhy, eqWhy;
    if (q.t === 'a') {
      kc = poly([[s, 'k']]); tex = poly([[1, 'x^{2}'], [b, 'x'], [s, 'k']]) + ' = 0'; al = -s; be = h * h; al2 = -s; be2 = b * b;
      line1 = '\\dfrac{D}{4} = ' + par(h) + '^{2} - ' + (s < 0 ? '(-k)' : 'k');
    } else if (q.t === 'b') {
      kc = poly([[p, 'k'], [m, '']]); tex = poly([[1, 'x^{2}'], [b, 'x'], [p, 'k'], [m, '']]) + ' = 0'; al = -p; be = h * h - m; al2 = -p; be2 = b * b - m;
      line1 = '\\dfrac{D}{4} = ' + par(h) + '^{2} - (' + kc + ')';
    } else {
      kc = poly([[1, 'k'], [p, '']]); kk = 'k^{2} ' + sg(q.q);
      tex = 'x^{2} ' + (s < 0 ? '-' : '+') + ' 2(' + kc + ')x + ' + kk + ' = 0'; al = 2 * p; be = p * p - q.q; al2 = p; be2 = be;
      line1 = '\\dfrac{D}{4} = (' + kc + ')^{2} - (' + kk + ')';
    }
    c = -be / al; c2 = -be2 / al2;
    dir = (cond === 'imag' ? -1 : 1) * (al > 0 ? 1 : -1);
    ans = IQ(dir, eq, c);
    steps = [{ say: '"' + { two: '서로 다른 두 실근을 가진다', real: '실근을 가진다', imag: '서로 다른 두 허근을 가진다' }[cond] + '"는 판별식이 ' + (cond === 'two' ? '0보다 크다' : cond === 'real' ? '0보다 크거나 같다' : '0보다 작다') + '는 뜻이에요. $x$의 계수가 짝수이니 $\\dfrac{D}{4}$로 계산해요.', tex: line1 + ' ' + rel + ' 0' },
      { say: '괄호를 풀어 정리해요.', tex: poly([[al, 'k'], [be, '']]) + ' ' + rel + ' 0' }];
    if (be !== 0) steps.push({ say: '수를 오른쪽으로 옮겨요. 옮기면 부호가 바뀌어요.', tex: poly([[al, 'k']]) + ' ' + rel + ' ' + (-be) });
    last = steps[steps.length - 1].tex;
    if (last !== ans) steps.push({ say: al < 0 ? '양쪽을 $k$ 앞의 음수 $' + al + '$' + pj(al, '으로/로') + ' 나눠요. 음수로 나누면 부등호의 방향이 바뀌어요.' : '양쪽을 $k$ 앞의 수 $' + al + '$' + pj(al, '으로/로') + ' 나눠요. 양수로 나누면 방향은 그대로예요.', tex: ans });
    flipWhy = al < 0 ? '$k$ 앞의 음수로 양쪽을 나눌 때 부등호의 방향을 바꾸지 않았어요. 부등식의 양쪽을 음수로 나누면 부등호의 방향이 반대가 돼요.'
      : '부등호의 방향을 거꾸로 잡았어요. ' + (cond === 'imag' ? '허근을 가지려면 판별식이 0보다 작아야 해요.' : '실근을 가지려면 판별식이 0보다 크거나, 중근이면 0이어야 해요.') + ' 판별식의 부등식을 세운 다음 차례로 풀어요.';
    eqWhy = eq ? '등호를 빠뜨렸어요. "실근을 가진다"에는 중근을 가지는 경우도 들어가요. 그래서 판별식이 0인 경우도 넣어 $D \\geq 0$이에요.'
      : cond === 'two' ? '등호를 넣었어요. 판별식이 0이면 중근이라서 "서로 다른" 두 실근이 아니에요. 그래서 $D > 0$이고 등호가 없어요.'
        : '등호를 넣었어요. 판별식이 0이면 중근, 곧 실근이라서 허근이 아니에요. 그래서 $D < 0$이고 등호가 없어요.';
    cands = mixc([[IQ(-dir, eq, c), 'flip', flipWhy]], [
      [IQ(dir, !eq, c), 'eq', eqWhy],
      [IQ(-dir, !eq, c), 'flip-eq', W_FLIPEQ],
      isInt(c2) && c2 !== c ? (q.t === 'c' ? [IQ(dir, eq, c2), 'half-cross', '$(k + p)^{2}$을 전개할 때 가운데 항을 2배 하지 않았어요. $(A + B)^{2} = A^{2} + 2AB + B^{2}$이에요. 가운데 항은 두 항을 곱한 것의 2배예요.']
        : [IQ(dir, eq, c2), 'no-four', '판별식에서 4를 빠뜨렸어요. $b$를 그대로 제곱했다면 $D = b^{2} - 4ac$로 $4ac$를 빼야 해요. $\\dfrac{D}{4}$를 쓰려면 $b$를 반으로 나눠서 제곱해요.']) : null
    ], q.perm);
    h2 = '① 이 문제의 조건은 "' + RG[cond][0] + '"예요. 이것을 판별식의 부등식으로 바꿔요. ② ' + (q.t === 'c'
      ? '$x$의 계수가 $2(\\cdots)$ 꼴이니 $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$를 써요. $\\dfrac{b}{2}$는 괄호 안의 $' + kc + '$이고, 상수항은 $' + kk + '$ 전체예요. 전개하면 $k^{2}$이 지워져 일차식이 돼요.'
      : '$x$의 계수가 짝수이니 $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$를 써요. 여기서 $\\dfrac{b}{2} = ' + h + '$이고, 상수항 $c$는 $' + kc + '$ 전체예요.') + ' ③ 정리한 일차부등식을 풀어요.';
    return finishS({ text: '이차방정식 $' + tex + '$이 ' + RG[cond][0] + ', 실수 $k$의 값의 범위를 고르세요.', ans: ans, cands: cands, steps: steps,
      ok: isInt(c) && al !== 0 && (q.t !== 'c' || q.q !== 0),
      hints: [RG_KEY, h2, '부등식의 양쪽을 $k$ 앞의 수로 나눌 때, 그 수가 음수이면 부등호의 방향을 반대로 바꿔요. 등호가 들어가는지도 조건을 보고 정해요. "서로 다른"이 붙으면 중근이 빠지니 등호가 없고, 그냥 "실근"이면 중근도 들어가요.'] });
  };
  var okRg = function (q) { return rgBuild(q).check; };
  var CONDS = ['two', 'real', 'imag'];
  choiceQ({
    id: 'C05.range', title: '실근 · 허근을 가질 조건', build: rgBuild, ids: ['flip', 'eq', 'flip-eq', 'no-four', 'half-cross'],
    levels: [
      { name: '상수항이 k인 식', minDistinct: 100, vars: { q: sampler(function (r) { return wo(r, { t: 'a', cond: r.pick(CONDS), b: 2 * nz(r, -10, 10), s: pm(r, 1) }); }) } },
      { name: '상수항에 k가 든 식', vars: { q: sampler(function (r) { return until(function () { return wo(r, { t: 'b', cond: r.pick(CONDS), b: 2 * nz(r, -6, 6), p: r.pick([-3, -2, -1, 2, 3]), m: nz(r, -9, 9) }); }, okRg); }) } },
      { name: 'x의 계수와 상수항에 k가 든 식', vars: { q: sampler(function (r) {
        var p = nz(r, -6, 6), k = r.int(-9, 9);
        return wo(r, { t: 'c', cond: r.pick(CONDS), p: p, q: 2 * p * k + p * p, s: pm(r, 1) });
      }) } }
    ]
  });

  /* ── C05.sumprod 두 근의 합과 곱 ────────────────────── */
  var SP_KEY = '두 근 $\\alpha$, $\\beta$를 직접 구하지 않아도, 두 근의 합과 곱은 계수만 보고 바로 알 수 있어요. 두 근이 $\\alpha$, $\\beta$이면 $ax^{2} + bx + c = a(x - \\alpha)(x - \\beta)$이고, 오른쪽을 전개하면 $ax^{2} - a(\\alpha + \\beta)x + a\\alpha\\beta$예요. 계수끼리 견주면 $\\alpha + \\beta = -\\dfrac{b}{a}$, $\\alpha\\beta = \\dfrac{c}{a}$예요. 합에는 빼기가 붙고 곱에는 붙지 않아요.';
  var coefLine = function (a, b, c) { return { say: '계수를 부호까지 읽어요.', tex: 'a = ' + a + ',\\quad b = ' + b + ',\\quad c = ' + c }; };
  var EQ_TEXT = function (a, b, c) { return '이차방정식 $' + quad(a, b, c) + ' = 0$의 두 근을 $\\alpha$, $\\beta$라고 할 때, 다음 식의 값을 구하세요.'; };
  var spBuild = function (q) {
    var a = q.a, b = q.b, c = q.c, m = q.m, t = q.t, s = rat(-b, a), p = rat(c, a), ask = q.ask, tex, ans, wrong, steps, h2, h3;
    var sStep = { say: '두 근의 합은 $-\\dfrac{b}{a}$예요. $b$를 $a$로 나누고 빼기를 붙여요.', tex: '\\alpha + \\beta = ' + fr(s) };
    var pStep = { say: '두 근의 곱은 $\\dfrac{c}{a}$예요. 빼기를 붙이지 않아요.', tex: '\\alpha\\beta = ' + fr(p) };
    if (gcd(gcd(a, b), c) !== 1) return null;
    if (ask === 'sum') { tex = '\\alpha + \\beta'; ans = s; wrong = { swapped: p, 'a-lost': a > 1 ? rI(-b) : null, inverted: rat(-a, b) }; steps = [coefLine(a, b, c), sStep]; }
    else if (ask === 'prod') { tex = '\\alpha\\beta'; ans = p; wrong = { swapped: s, 'a-lost': a > 1 ? rI(c) : null, inverted: rat(a, c) }; steps = [coefLine(a, b, c), pStep]; }
    else if (ask === 'shift') {
      tex = '(\\alpha ' + sg(m) + ')(\\beta ' + sg(m) + ')'; ans = radd(radd(p, rsc(s, m)), rI(m * m));
      wrong = { 'sq-lost': radd(p, rsc(s, m)), 'mid-lost': radd(p, rI(m * m)), 'sum-sign': radd(rsub(p, rsc(s, m)), rI(m * m)) };
      steps = [sStep, pStep, { say: '식을 전개해서 두 근의 합과 곱으로 나타내요.', tex: tex + ' = \\alpha\\beta ' + sg(m) + '(\\alpha + \\beta) + ' + m * m },
        { say: '합과 곱의 값을 넣어 계산해요.', tex: frp(p) + ' ' + (m < 0 ? '-' : '+') + ' ' + abs(m) + ' \\times ' + frp(s) + ' + ' + m * m + ' = ' + fr(ans) }];
    } else {
      tex = '\\alpha + \\beta ' + (t < 0 ? '-' : '+') + ' \\alpha\\beta'; ans = radd(s, rsc(p, t));
      wrong = { 'sum-sign': radd(rsc(s, -1), rsc(p, t)), 'prod-sign': rsub(s, rsc(p, t)), 'a-lost': a > 1 ? rI(-b + t * c) : null };
      steps = [sStep, pStep, { say: '합과 곱의 값을 넣어 계산해요.', tex: frp(s) + ' ' + (t < 0 ? '-' : '+') + ' ' + frp(p) + ' = ' + fr(ans) }];
    }
    h2 = '① 이 방정식에서 $a = ' + a + '$, $b = ' + b + '$, $c = ' + c + '$' + pj(c, '이에요/예요') + '. 빼기가 붙은 수는 음수로 읽어요. ② '
      + (ask === 'sum' ? '두 근의 합은 $b$를 $a$로 나눈 것에 빼기를 붙여요. $b$가 음수이면 빼기와 만나 양수가 돼요.'
        : ask === 'prod' ? '두 근의 곱은 $c$를 $a$로 나눈 것이에요. 빼기를 붙이지 않아요.'
          : '먼저 두 근의 합 $\\alpha + \\beta$와 곱 $\\alpha\\beta$를 각각 구해요.')
      + ' ③ ' + (ask === 'shift' ? '구하는 식을 전개해요. $(\\alpha + m)(\\beta + m) = \\alpha\\beta + m(\\alpha + \\beta) + m^{2}$이에요. 합과 곱의 값을 넣어요.'
        : ask === 'mix' ? '구하는 식에 합과 곱의 값을 그대로 넣어요. 음수는 괄호로 감싸서 넣어요.'
          : (a > 1 ? '$a$가 1이 아니니 분수가 될 수 있어요. 약분할 수 있으면 약분해요.' : '$a = 1$이니 나눠도 그대로예요.'));
    h3 = '근과 계수의 관계는 근이 허근이어도 똑같이 쓸 수 있어요. 근을 직접 구하지 말고 계수만 봐요. 합의 빼기 기호를 빠뜨리는 실수가 가장 흔해요. 답이 분수이면 분자 칸과 분모 칸에 나눠서 넣고, 음수이면 − 키를 눌러요.';
    return { text: EQ_TEXT(a, b, c), tex: tex, ans: ans, wrong: wrong, steps: steps, check: b !== 0 && c !== 0, hints: [SP_KEY, h2, h3] };
  };
  numQ({
    id: 'C05.sumprod', title: '두 근의 합과 곱', kind: 'rational', build: spBuild,
    mistakes: [['swapped', '합과 곱을 바꿔 구했어요. 두 근의 합은 $-\\dfrac{b}{a}$, 곱은 $\\dfrac{c}{a}$예요. 합은 $x$의 계수 $b$로, 곱은 상수항 $c$로 구해요.'],
      ['a-lost', '$x^{2}$의 계수 $a$로 나누지 않았어요. 두 근의 합은 $-\\dfrac{b}{a}$, 곱은 $\\dfrac{c}{a}$라서 $a$가 1이 아니면 꼭 나눠요.'],
      ['inverted', '분자와 분모를 바꿨어요. 두 근의 합은 $-\\dfrac{b}{a}$, 곱은 $\\dfrac{c}{a}$예요. 분모는 언제나 $x^{2}$의 계수 $a$예요.'],
      ['sq-lost', '전개할 때 마지막 항을 빠뜨렸어요. $(\\alpha + m)(\\beta + m)$을 전개하면 $m \\times m$도 나와요. 네 번 곱한 것을 모두 써요.'],
      ['mid-lost', '전개할 때 가운데 항을 빠뜨렸어요. $(\\alpha + m)(\\beta + m) = \\alpha\\beta + m\\alpha + m\\beta + m^{2}$이고, 가운데 두 항은 $m(\\alpha + \\beta)$로 묶여요.'],
      ['sum-sign', '두 근의 합의 부호가 틀렸어요. 두 근의 합은 $b$를 $a$로 나눈 것에 빼기를 붙인 $-\\dfrac{b}{a}$예요.'],
      ['prod-sign', '두 근의 곱의 부호가 틀렸어요. 두 근의 곱은 $\\dfrac{c}{a}$예요. 곱에는 빼기를 붙이지 않아요.']],
    levels: [
      { name: 'x² 의 계수가 1인 식', vars: { q: sampler(function (r) { return { a: 1, b: nz(r, -12, 12), c: nz(r, -15, 15), ask: r.pick(['sum', 'prod']) }; }) } },
      { name: 'x² 에 계수가 있는 식', vars: { q: sampler(function (r) { return { a: r.int(2, 6), b: nz(r, -9, 9), c: nz(r, -9, 9), ask: r.pick(['sum', 'prod']) }; }) } },
      { name: '합과 곱으로 나타내는 식', vars: { q: sampler(function (r) {
        var a = r.pick([1, 1, 2, 3]);
        if (r.int(0, 1)) return { a: a, b: nz(r, -9, 9), c: nz(r, -9, 9), ask: 'shift', m: nz(r, -4, 4) };
        return { a: a, b: nz(r, -9, 9), c: nz(r, -9, 9), ask: 'mix', t: pm(r, 1) };
      }) } }
    ]
  });

  /* ── C05.sym 두 근으로 만든 식의 값 ─────────────────── */
  var SY_KEY = '두 근을 직접 구하면 근호나 $i$가 나와서 계산이 복잡해요. 그런데 $\\alpha$와 $\\beta$를 서로 바꿔도 모양이 같은 식은 언제나 합 $\\alpha + \\beta$와 곱 $\\alpha\\beta$만으로 고쳐 쓸 수 있어요. 그래서 세 걸음으로 풀어요. ① 근과 계수의 관계로 합과 곱을 구해요. ② 구하는 식을 합과 곱으로 바꿔요. ③ 수를 넣어 계산해요.';
  var SY = {
    sq: { tex: '\\alpha^{2} + \\beta^{2}', id: '(\\alpha + \\beta)^{2} - 2\\alpha\\beta',
      f: function (s, p) { return rsub(rmul(s, s), rsc(p, 2)); }, num: function (s, p) { return frp(s) + '^{2} - 2 \\times ' + frp(p); },
      w: function (s, p) { return { 'no-2p': rmul(s, s), 'plus-2p': radd(rmul(s, s), rsc(p, 2)), 'p-once': rsub(rmul(s, s), p) }; },
      hint: '$(\\alpha + \\beta)^{2}$을 전개하면 $\\alpha^{2} + 2\\alpha\\beta + \\beta^{2}$이에요. 구하는 식은 여기서 가운데의 $2\\alpha\\beta$만 뺀 것이에요.' },
    diff: { tex: '(\\alpha - \\beta)^{2}', id: '(\\alpha + \\beta)^{2} - 4\\alpha\\beta',
      f: function (s, p) { return rsub(rmul(s, s), rsc(p, 4)); }, num: function (s, p) { return frp(s) + '^{2} - 4 \\times ' + frp(p); },
      w: function (s, p) { return { 'two-p': rsub(rmul(s, s), rsc(p, 2)), 'plus-4p': radd(rmul(s, s), rsc(p, 4)), 'no-4p': rmul(s, s) }; },
      hint: '$(\\alpha - \\beta)^{2}$을 전개하면 $\\alpha^{2} - 2\\alpha\\beta + \\beta^{2}$이에요. 앞뒤의 두 제곱의 합은 $(\\alpha + \\beta)^{2} - 2\\alpha\\beta$이니, 모두 합치면 $(\\alpha + \\beta)^{2}$에서 $2\\alpha\\beta$를 두 번 빼는 셈이에요.' },
    inv: { tex: '\\dfrac{1}{\\alpha} + \\dfrac{1}{\\beta}', id: '\\dfrac{\\alpha + \\beta}{\\alpha\\beta}',
      f: function (s, p) { return rdiv(s, p); }, num: function (s, p) { return frp(s) + ' \\div ' + frp(p); },
      w: function (s, p) { return { inverted: rdiv(p, s), 'add-across': rdiv(rI(2), s), 'num-only': s }; },
      hint: '분모가 다른 두 분수를 더할 때처럼 통분해요. 분모를 $\\alpha\\beta$로 맞추면 분자는 $\\beta + \\alpha$가 돼요.' },
    ratio: { tex: '\\dfrac{\\beta}{\\alpha} + \\dfrac{\\alpha}{\\beta}', id: '\\dfrac{\\alpha^{2} + \\beta^{2}}{\\alpha\\beta} = \\dfrac{(\\alpha + \\beta)^{2} - 2\\alpha\\beta}{\\alpha\\beta}',
      f: function (s, p) { return rdiv(rsub(rmul(s, s), rsc(p, 2)), p); }, num: function (s, p) { return '(' + frp(s) + '^{2} - 2 \\times ' + frp(p) + ') \\div ' + frp(p); },
      w: function (s, p) { return { 'no-2p': rdiv(rmul(s, s), p), 'plus-2p': rdiv(radd(rmul(s, s), rsc(p, 2)), p), 'num-only': rsub(rmul(s, s), rsc(p, 2)) }; },
      hint: '통분하면 분모는 $\\alpha\\beta$, 분자는 $\\alpha^{2} + \\beta^{2}$이 돼요. 분자는 다시 $(\\alpha + \\beta)^{2} - 2\\alpha\\beta$로 바꿔요.' },
    mixed: { tex: '\\alpha^{2}\\beta + \\alpha\\beta^{2}', id: '\\alpha\\beta(\\alpha + \\beta)',
      f: function (s, p) { return rmul(p, s); }, num: function (s, p) { return frp(p) + ' \\times ' + frp(s); },
      w: function (s, p) { return { added: radd(p, s) }; },
      hint: '두 항에 공통으로 $\\alpha\\beta$가 들어 있어요. 공통인수로 묶으면 $\\alpha\\beta(\\alpha + \\beta)$예요.' },
    cube: { tex: '\\alpha^{3} + \\beta^{3}', id: '(\\alpha + \\beta)^{3} - 3\\alpha\\beta(\\alpha + \\beta)',
      f: function (s, p) { return rsub(rmul(rmul(s, s), s), rmul(rsc(p, 3), s)); }, num: function (s, p) { return frp(s) + '^{3} - 3 \\times ' + frp(p) + ' \\times ' + frp(s); },
      w: function (s, p) { var s3 = rmul(rmul(s, s), s), ps = rmul(p, s); return { 'no-3ps': s3, 'plus-3ps': radd(s3, rsc(ps, 3)), 'ps-once': rsub(s3, ps) }; },
      hint: '$(\\alpha + \\beta)^{3}$을 전개하면 $\\alpha^{3} + 3\\alpha^{2}\\beta + 3\\alpha\\beta^{2} + \\beta^{3}$이에요. 가운데 두 항은 $3\\alpha\\beta(\\alpha + \\beta)$로 묶여요. 그러니 구하는 식은 $(\\alpha + \\beta)^{3}$에서 이것을 뺀 것이에요.' }
  };
  var syBuild = function (q) {
    var a = q.a, b = q.b, c = q.c, E = SY[q.e], s = rat(-b, a), p = rat(c, a), ans, wrong;
    if (gcd(gcd(a, b), c) !== 1) return null;
    ans = E.f(s, p); if (!ans) return null;
    wrong = E.w(s, p);
    if (a > 1) wrong['a-lost'] = E.f(rI(-b), rI(c));
    return { text: EQ_TEXT(a, b, c), tex: E.tex, ans: ans, wrong: wrong, check: b !== 0 && c !== 0,
      steps: [{ say: '근과 계수의 관계로 두 근의 합과 곱을 구해요. 합은 $-\\dfrac{b}{a}$, 곱은 $\\dfrac{c}{a}$예요.', tex: '\\alpha + \\beta = ' + fr(s) + ',\\quad \\alpha\\beta = ' + fr(p) },
        { say: '구하는 식을 합과 곱으로 바꿔요.', tex: E.tex + ' = ' + E.id },
        { say: '합과 곱의 값을 넣어 계산해요.', tex: E.num(s, p) + ' = ' + fr(ans) }],
      hints: [SY_KEY,
        '① 이 방정식에서 $a = ' + a + '$, $b = ' + b + '$, $c = ' + c + '$' + pj(c, '이에요/예요') + '. 두 근의 합은 $-\\dfrac{b}{a}$, 곱은 $\\dfrac{c}{a}$로 구해요. ② ' + E.hint,
        '③ 합과 곱의 값을 넣을 때 음수나 분수는 괄호로 감싸서 넣어요. 음수를 제곱하면 양수, 세제곱하면 음수예요. ' + (a > 1 ? '$a$가 1이 아니니 합과 곱이 분수가 될 수 있어요. 분수끼리 계산하고 마지막에 약분해요.' : '빼기 기호를 하나씩 확인하며 계산해요.')] };
  };
  numQ({
    id: 'C05.sym', title: '두 근으로 만든 식의 값', kind: 'rational', build: syBuild,
    mistakes: [['no-2p', '$(\\alpha + \\beta)^{2}$에서 $2\\alpha\\beta$를 빼지 않았어요. $(\\alpha + \\beta)^{2} = \\alpha^{2} + 2\\alpha\\beta + \\beta^{2}$이라서, 두 제곱의 합만 남기려면 $2\\alpha\\beta$를 빼요.'],
      ['plus-2p', '$2\\alpha\\beta$를 빼야 하는데 더했어요. $(\\alpha + \\beta)^{2}$을 전개하면 $2\\alpha\\beta$가 이미 더해져 있으니, 두 제곱의 합만 남기려면 빼야 해요.'],
      ['p-once', '$\\alpha\\beta$를 한 번만 뺐어요. $(\\alpha + \\beta)^{2}$을 전개하면 가운데 항이 $2\\alpha\\beta$라서 2배를 빼야 해요.'],
      ['two-p', '$(\\alpha - \\beta)^{2}$을 $\\alpha^{2} + \\beta^{2}$처럼 계산했어요. 전개하면 $-2\\alpha\\beta$가 하나 더 있어서, 합과 곱으로 바꾸면 $(\\alpha + \\beta)^{2} - 4\\alpha\\beta$예요.'],
      ['plus-4p', '$4\\alpha\\beta$를 빼야 하는데 더했어요. $(\\alpha - \\beta)^{2} = (\\alpha + \\beta)^{2} - 4\\alpha\\beta$예요.'],
      ['no-4p', '$(\\alpha - \\beta)^{2}$을 $(\\alpha + \\beta)^{2}$과 같다고 봤어요. 두 식은 가운데 항의 부호가 달라요. $(\\alpha - \\beta)^{2} = (\\alpha + \\beta)^{2} - 4\\alpha\\beta$예요.'],
      ['inverted', '분자와 분모를 바꿨어요. 통분하면 분모는 두 근의 곱 $\\alpha\\beta$, 분자는 두 근의 합 $\\alpha + \\beta$예요.'],
      ['add-across', '분자는 분자끼리, 분모는 분모끼리 더했어요. 분수는 그렇게 더하지 않아요. 분모를 $\\alpha\\beta$로 통분해서 분자끼리 더해요.'],
      ['num-only', '통분한 다음 분모로 나누지 않았어요. 통분한 분수의 분모 $\\alpha\\beta$로 분자를 나눠야 해요.'],
      ['added', '곱해야 할 것을 더했어요. 공통인수로 묶으면 $\\alpha^{2}\\beta + \\alpha\\beta^{2} = \\alpha\\beta(\\alpha + \\beta)$예요. 두 근의 곱과 합을 곱해요.'],
      ['no-3ps', '$(\\alpha + \\beta)^{3}$을 그대로 답했어요. 전개하면 가운데에 $3\\alpha\\beta(\\alpha + \\beta)$가 더해져 있으니 빼야 해요.'],
      ['plus-3ps', '$3\\alpha\\beta(\\alpha + \\beta)$를 빼야 하는데 더했어요. $\\alpha^{3} + \\beta^{3} = (\\alpha + \\beta)^{3} - 3\\alpha\\beta(\\alpha + \\beta)$예요.'],
      ['ps-once', '$\\alpha\\beta(\\alpha + \\beta)$를 한 번만 뺐어요. $(\\alpha + \\beta)^{3}$의 가운데 두 항을 묶으면 $3\\alpha\\beta(\\alpha + \\beta)$라서 3배를 빼야 해요.'],
      ['a-lost', '두 근의 합과 곱을 구할 때 $x^{2}$의 계수 $a$로 나누지 않았어요. 합은 $-\\dfrac{b}{a}$, 곱은 $\\dfrac{c}{a}$예요.']],
    levels: [
      { name: '제곱의 합 · 차의 제곱', vars: { q: sampler(function (r) { return { a: 1, b: nz(r, -9, 9), c: nz(r, -12, 12), e: r.pick(['sq', 'diff', 'mixed']) }; }) } },
      { name: '역수의 합 · 세제곱의 합', vars: { q: sampler(function (r) { return { a: 1, b: nz(r, -7, 7), c: nz(r, -9, 9), e: r.pick(['inv', 'ratio', 'cube']) }; }) } },
      { name: 'x² 에 계수가 있는 식', vars: { q: sampler(function (r) { return { a: r.int(2, 4), b: nz(r, -9, 9), c: nz(r, -9, 9), e: r.pick(['sq', 'inv', 'diff']) }; }) } }
    ]
  });

  /* ── C05.make 두 수를 근으로 하는 이차방정식 ──────────────── */
  var MK_KEY = '두 수 $\\alpha$, $\\beta$를 근으로 하는 이차방정식은 $(x - \\alpha)(x - \\beta) = 0$이에요. $x$ 자리에 $\\alpha$나 $\\beta$를 넣으면 괄호 하나가 0이 되니까요. 이것을 전개하면 $x^{2} - (\\alpha + \\beta)x + \\alpha\\beta = 0$이에요. 그래서 두 수의 합과 곱만 구하면 방정식이 나와요. 근과 계수의 관계를 거꾸로 쓰는 것이에요.';
  var mkBuild = function (q) {
    var t = q.t, p = q.p, k = q.k, A, B, S, P, Pw, E = function (s, pr) { return quad(1, -s, pr) + ' = 0'; }, ans, cands, mulTex, kr;
    if (t === 'int') { A = String(q.r); B = String(q.s); S = q.r + q.s; P = q.r * q.s; mulTex = par(q.r) + ' \\times ' + par(q.s) + ' = ' + P; }
    else if (t === 'surd') { A = sx(p, k, q.n); B = sx(p, -k, q.n); S = 2 * p; P = p * p - k * k * q.n; Pw = p * p + k * k * q.n; kr = (abs(k) === 1 ? '' : abs(k)) + '\\sqrt{' + q.n + '}'; mulTex = '(' + A + ')(' + B + ') = ' + par(p) + '^{2} - (' + kr + ')^{2} = ' + P; }
    else { A = cx(p, k); B = cx(p, -k); S = 2 * p; P = p * p + k * k; Pw = p * p - k * k; kr = cx(0, abs(k)); mulTex = '(' + A + ')(' + B + ') = ' + par(p) + '^{2} - (' + kr + ')^{2} = ' + P; }
    ans = E(S, P);
    cands = mixc([[E(-S, P), 'sum-sign', '두 근의 합 앞의 빼기를 빠뜨렸어요. $(x - \\alpha)(x - \\beta)$를 전개하면 $x$의 계수는 $-(\\alpha + \\beta)$예요. 합이 양수이면 $x$ 앞에 빼기가 보여요.']], [
      [E(S, -P), 'prod-sign', '상수항의 부호가 틀렸어요. $(x - \\alpha)(x - \\beta)$를 전개하면 상수항은 $(-\\alpha) \\times (-\\beta) = \\alpha\\beta$예요. 두 수의 곱을 부호 그대로 써요.'],
      [E(-S, -P), 'both-sign', '$x$의 계수와 상수항의 부호가 모두 반대예요. $x^{2} - (\\alpha + \\beta)x + \\alpha\\beta = 0$이에요. 합 앞에만 빼기가 붙어요.'],
      t === 'int' ? [E(P, S), 'swapped', '합과 곱의 자리를 바꿨어요. $x$의 계수에는 두 수의 합이, 상수항에는 두 수의 곱이 들어가요.']
        : [E(S, Pw), 'prod-wrong', t === 'surd' ? '두 수의 곱을 잘못 계산했어요. $(p + \\sqrt{n})(p - \\sqrt{n})$은 합과 차의 곱이라서 $p^{2} - n$이에요. 근호가 붙은 항의 제곱을 빼요.'
          : '두 수의 곱을 잘못 계산했어요. $(p + qi)(p - qi) = p^{2} - q^{2}i^{2}$이고, $i^{2} = -1$이라서 빼기가 더하기로 바뀌어 $p^{2} + q^{2}$이에요.'],
      t !== 'int' ? [E(p, P), 'sum-half', '두 수의 합을 반만 구했어요. 두 수에 같은 수 $' + p + '$' + pj(p, '이/가') + ' 하나씩 있어서, 더하면 두 번 더해져요. ' + (t === 'surd' ? '근호' : '$i$') + '가 붙은 부분만 서로 지워져요.'] : null
    ], q.perm);
    return finishS({ text: '두 수 $' + A + '$, $' + B + '$' + jx(B, '을/를') + ' 근으로 하고 $x^{2}$의 계수가 1인 이차방정식을 고르세요.', ans: ans, cands: cands,
      ok: S !== 0 && P !== 0 && (t !== 'int' || (q.r !== q.s && S !== P)),
      steps: [{ say: '두 수를 더해요.' + (t === 'int' ? '' : ' ' + (t === 'surd' ? '근호' : '$i$') + '가 붙은 부분은 부호가 반대라서 지워져요.'), tex: (t === 'int' ? par(q.r) + ' + ' + par(q.s) : '(' + A + ') + (' + B + ')') + ' = ' + S },
        { say: '두 수를 곱해요.' + (t === 'surd' ? ' 합과 차의 곱이에요.' : t === 'cx' ? ' 합과 차의 곱이고, $i^{2} = -1$이라서 빼기가 더하기로 바뀌어요.' : ''), tex: mulTex },
        { say: '$x^{2} - (\\text{합})x + (\\text{곱}) = 0$에 넣어요.', tex: ans }],
      hints: [MK_KEY,
        '① 두 수 $' + A + '$' + jx(A, '과/와') + ' $' + B + '$' + jx(B, '을/를') + ' 더해요. ' + (t === 'int' ? '음수가 있으면 부호를 살려서 더해요.' : (t === 'surd' ? '근호' : '$i$') + '가 붙은 부분은 부호가 반대라서 지워지고, 앞의 수는 두 번 더해져요.')
          + ' ② 두 수를 곱해요. ' + (t === 'int' ? '부호가 다르면 곱은 음수예요.' : t === 'surd' ? '합과 차의 곱 $(A + B)(A - B) = A^{2} - B^{2}$ 꼴이에요.' : '합과 차의 곱이고, $i^{2} = -1$이라서 빼기가 더하기로 바뀌어요.') + ' ③ 합과 곱을 $x^{2} - (\\text{합})x + (\\text{곱}) = 0$에 넣어요.',
        '$x^{2}$ 다음에는 합에 빼기를 붙여 $x$에 곱하고, 맨 뒤에는 곱을 부호 그대로 더해요. 곱이 음수이면 빼기로 보여요. 합이 음수이면 빼기와 음수가 만나 더하기가 돼요. 고른 방정식에 두 수를 하나씩 넣어 0이 되는지 확인해 봐도 좋아요.'] });
  };
  var SURDS = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
  choiceQ({
    id: 'C05.make', title: '두 수를 근으로 하는 이차방정식', build: mkBuild, ids: ['sum-sign', 'prod-sign', 'both-sign', 'swapped', 'prod-wrong', 'sum-half'],
    levels: [
      { name: '두 정수', vars: { q: sampler(function (r) { return wo(r, { t: 'int', r: nz(r, -12, 12), s: nz(r, -12, 12) }); }) } },
      { name: '근호가 든 두 수', vars: { q: sampler(function (r) { return wo(r, { t: 'surd', p: nz(r, -9, 9), k: pm(r, r.pick([1, 1, 2, 3])), n: r.pick(SURDS) }); }) } },
      { name: '서로 켤레인 두 허수', minDistinct: 250, vars: { q: sampler(function (r) { return wo(r, { t: 'cx', p: nz(r, -9, 9), k: nz(r, -9, 9) }); }) } }
    ]
  });

  /* ── C05.conjroot 한 근이 주어진 이차방정식 ────────────────
     계수가 실수이면 허근은 켤레복소수와 짝지어, 계수가 유리수이면 p + k√n 은 p − k√n 과 짝지어 나온다(근의 공식의 ± 때문) */
  var CR_KEY = '근의 공식으로 구한 두 근은 $\\pm$ 부분만 다른 짝이에요. 그래서 계수가 실수인 이차방정식의 한 근이 $p + qi$이면, 다른 한 근은 $i$가 붙은 부분의 부호만 바꾼 켤레복소수 $p - qi$예요. 계수가 유리수이고 한 근이 $p + \\sqrt{n}$이면 다른 한 근은 $p - \\sqrt{n}$이에요. 두 근을 다 알면 근과 계수의 관계로 계수를 구할 수 있어요.';
  var crBuild = function (q) {
    var t = q.t, p = q.p, k = q.k, ask = q.ask, tt = q.tt || 1, R, Rc, A, B, P0, Q0, ans, given, word, steps = [], wrong, kind;
    if (t === 'surd') { R = sx(p, k, q.n); Rc = sx(p, -k, q.n); A = -2 * p; B = p * p - k * k * q.n; given = R; word = '유리수'; kind = '근호'; }
    else {
      if (t === 'quot') { P0 = tt * p; Q0 = -tt * k; given = '\\dfrac{' + tt * (p * p + k * k) + '}{' + cx(p, k) + '}'; }
      else { P0 = p; Q0 = k; given = cx(p, k); }
      R = cx(P0, Q0); Rc = cx(P0, -Q0); A = -2 * P0; B = P0 * P0 + Q0 * Q0; word = '실수'; kind = '$i$';
    }
    ans = ask === 'a' ? A : ask === 'b' ? B : A + B;
    if (t === 'quot') steps.push({ say: '먼저 주어진 근을 $p + qi$ 꼴로 고쳐요. 분모의 켤레복소수 $' + cx(p, -k) + '$' + jx(cx(p, -k), '을/를') + ' 분모와 분자에 곱해요.', tex: given + ' = ' + R });
    steps.push({ say: t === 'surd' ? '계수가 유리수이니, 근호가 붙은 부분의 부호만 바꾼 수도 근이에요.' : '계수가 실수이니, 허근의 켤레복소수도 근이에요.', tex: R + ',\\quad ' + Rc });
    if (ask !== 'b') steps.push({ say: '두 근의 합은 $-a$예요. ' + kind + '가 붙은 부분은 지워져요.', tex: '(' + R + ') + (' + Rc + ') = ' + 2 * (t === 'surd' ? p : P0) + ' = -a' });
    if (ask !== 'a') steps.push({ say: '두 근의 곱은 $b$예요. 합과 차의 곱이에요.', tex: '(' + R + ')(' + Rc + ') = ' + B + ' = b' });
    steps.push({ say: ask === 'a' ? '합에 빼기를 붙이면 $a$예요.' : ask === 'b' ? '곱이 곧 $b$예요.' : '$a$와 $b$를 더해요.', tex: ask === 'a + b' ? 'a + b = ' + A + ' ' + sg(B) + ' = ' + ans : ask + ' = ' + ans });
    if (ask === 'a') wrong = { half: t === 'surd' ? -p : -P0, other: B, 'no-convert': t === 'quot' ? -2 * p : null };
    else if (ask === 'b') wrong = { 'diff-sq': t === 'surd' ? p * p + k * k * q.n : P0 * P0 - Q0 * Q0, other: A, 'no-convert': t === 'quot' ? p * p + k * k : null };
    else wrong = { 'a-sign': -A + B, 'diff-sq': A + (t === 'surd' ? p * p + k * k * q.n : P0 * P0 - Q0 * Q0), half: (t === 'surd' ? -p : -P0) + B };
    return { text: word + ' $a$, $b$에 대하여 이차방정식 $x^{2} + ax + b = 0$의 한 근이 $' + given + '$일 때, $' + ask + '$의 값을 구하세요.', ans: ans, wrong: wrong, steps: steps,
      check: (t !== 'surd' || p !== 0) && B !== 0 && A !== 0,
      hints: [CR_KEY,
        '① ' + (t === 'quot' ? '주어진 근은 분수 꼴이에요. 분모의 켤레복소수를 분모와 분자에 곱해서 먼저 $p + qi$ 꼴로 고쳐요. 그다음 ' : '') + '다른 한 근을 구해요. ' + kind + '가 붙은 부분의 부호만 바꿔요. ② 근과 계수의 관계에서 두 근의 합은 $-a$, 곱은 $b$예요. ③ '
          + (ask === 'a' ? '두 근을 더하면 ' + kind + '가 붙은 부분은 지워지고 앞의 수가 두 번 더해져요. 합에 빼기를 붙인 것이 $a$예요.'
            : ask === 'b' ? '두 근을 곱하면 합과 차의 곱 꼴이 돼요. ' + (t === 'surd' ? '근호가 붙은 항을 제곱해서 빼요.' : '$i^{2} = -1$이라서 빼기가 더하기로 바뀌어요.')
              : '합으로 $a$를, 곱으로 $b$를 따로 구한 다음 더해요.'),
        '다른 방법도 있어요. 주어진 근을 $x$ 자리에 넣고 전개한 다음, ' + (t === 'surd' ? '근호가 붙은 부분과 붙지 않은 부분' : '실수부분과 허수부분') + '이 각각 0이 된다고 놓으면 $a$, $b$에 대한 식이 두 개 나와요. 어느 방법이든 마지막에 부호를 꼭 확인해요. 두 근의 합은 $a$가 아니라 $-a$예요.'] };
  };
  numQ({
    id: 'C05.conjroot', title: '한 근이 주어진 이차방정식', kind: 'signed', build: crBuild,
    mistakes: [['half', '두 근을 더할 때 앞의 수를 한 번만 셌어요. 두 근에 같은 수가 하나씩 있어서 두 번 더해져요. 근호나 $i$가 붙은 부분만 서로 지워져요.'],
      ['other', '다른 문자의 값을 답했어요. $x$의 계수가 $a$, 상수항이 $b$예요. 두 근의 합으로 $a$를, 두 근의 곱으로 $b$를 구해요.'],
      ['diff-sq', '두 근의 곱을 잘못 계산했어요. $(p + qi)(p - qi) = p^{2} + q^{2}$이고, $(p + \\sqrt{n})(p - \\sqrt{n}) = p^{2} - n$이에요. $i^{2} = -1$이라서 허근일 때는 더하기가 돼요.'],
      ['a-sign', '$a$의 부호가 반대예요. 두 근의 합은 $-a$라서, 합에 빼기를 붙여야 $a$가 돼요.'],
      ['no-convert', '주어진 분수를 $p + qi$ 꼴로 고치지 않고 분모를 근처럼 썼어요. 분모의 켤레복소수를 분모와 분자에 곱해서 먼저 근을 구해요.']],
    levels: [
      { name: '허근이 주어진 식', vars: { q: sampler(function (r) { return { t: 'cx', p: nz(r, -8, 8), k: nz(r, -8, 8), ask: r.pick(['a', 'b']) }; }) } },
      { name: '근호가 든 근이 주어진 식', vars: { q: sampler(function (r) { return { t: 'surd', p: nz(r, -6, 6), k: pm(r, r.pick([1, 1, 2])), n: r.pick([2, 3, 5, 6, 7]), ask: r.pick(['a', 'b']) }; }) } },
      { name: '근을 고쳐 쓰거나 a + b 구하기', vars: { q: sampler(function (r) {
        if (r.int(0, 1)) return { t: 'quot', p: nz(r, -4, 4), k: nz(r, -4, 4), tt: r.pick([1, 2]), ask: r.pick(['a', 'b']) };
        if (r.int(0, 1)) return { t: 'cx', p: nz(r, -6, 6), k: nz(r, -6, 6), ask: 'a + b' };
        return { t: 'surd', p: nz(r, -6, 6), k: pm(r, r.pick([1, 2])), n: r.pick([2, 3, 5, 6, 7]), ask: 'a + b' };
      }) } }
    ]
  });
})();

/* ── 개념 카드 ── */
MH.defineConcept('C05', [
  { title: '실근과 허근', body: [
    '중학교에서는 $x^{2} = -4$처럼 제곱해서 음수가 되는 방정식은 "근이 없다"고 했어요. 실수 중에는 그런 수가 없기 때문이에요.',
    '이제는 $i^{2} = -1$인 $i$가 있어요. $(2i)^{2} = -4$이고 $(-2i)^{2} = -4$예요. 그래서 복소수의 범위에서는 이차방정식이 언제나 근을 가져요.',
    { tex: 'x^{2} = -4 \\;\\Rightarrow\\; x = \\pm\\sqrt{-4} = \\pm 2i' },
    '실수인 근을 실근, 허수인 근을 허근이라고 해요. 근호 안이 음수가 되면 $\\sqrt{-a} = \\sqrt{a}\\,i$로 바꿔요.',
    { ex: [['x^{2} = 9', 'x = ±3. 실근'], ['x^{2} = -9', 'x = ±3i. 허근'], ['(x - 1)^{2} = -5', 'x = 1 ± √5 i. 허근']] }
  ] },
  { title: '근의 공식은 그대로', body: [
    '근의 공식은 근호 안이 음수여도 그대로 써요. 마지막에 근호 안의 빼기 기호를 $i$로 바꾸는 일만 하나 더 생겨요.',
    { tex: 'x = \\dfrac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}' },
    { ex: [['x^{2} - 2x + 5 = 0', 'a = 1, b = −2, c = 5'], ['b^{2} - 4ac = 4 - 20 = -16', '근호 안이 음수'], ['x = \\dfrac{2 \\pm \\sqrt{-16}}{2} = \\dfrac{2 \\pm 4i}{2}', '√−16 = 4i'], ['x = 1 \\pm 2i', '약분해요']] },
    '허근은 언제나 $p + qi$와 $p - qi$처럼 서로 켤레복소수인 짝으로 나와요. $\\pm$ 부분만 다르기 때문이에요.'
  ] },
  { title: '판별식 D', body: [
    '근의 공식에서 근의 종류를 정하는 것은 근호 안의 $b^{2} - 4ac$뿐이에요. 이것을 판별식이라 하고 $D$로 써요. 근을 다 구하지 않아도 $D$의 부호만 보면 근의 종류를 알 수 있어요.',
    { tex: 'D = b^{2} - 4ac' },
    { ex: [['D > 0', '서로 다른 두 실근'], ['D = 0', '중근(서로 같은 두 실근)'], ['D < 0', '서로 다른 두 허근']] },
    '$x$의 계수가 짝수이면 $\\dfrac{D}{4} = \\left(\\dfrac{b}{2}\\right)^{2} - ac$로 계산해도 돼요. 4로 나눈 것이라 부호는 같고 수가 작아져요.',
    { ex: [['x^{2} - 6x + 10 = 0', 'x의 계수 −6이 짝수'], ['\\dfrac{D}{4} = (-3)^{2} - 10 = -1', '0보다 작으니 허근']] }
  ] },
  { title: '판별식으로 k 구하기', body: [
    '방정식에 모르는 수 $k$가 있을 때, 근의 조건을 판별식의 식으로 바꾸면 $k$를 구할 수 있어요.',
    { ex: [['중근을 가진다', 'D = 0 (방정식)'], ['서로 다른 두 실근을 가진다', 'D > 0'], ['실근을 가진다', 'D ≥ 0 (중근도 실근)'], ['서로 다른 두 허근을 가진다', 'D < 0']] },
    { ex: [['x^{2} + 4x + k = 0', '중근을 가질 때'], ['\\dfrac{D}{4} = 2^{2} - k = 0', '판별식이 0'], ['k = 4', '이때 x = −2 (중근)']] },
    '부등식을 풀 때는 일차부등식과 같아요. 양쪽을 음수로 나누면 부등호의 방향이 바뀌어요.'
  ] },
  { title: '근과 계수의 관계', body: [
    '두 근을 $\\alpha$, $\\beta$라고 하면 $ax^{2} + bx + c = a(x - \\alpha)(x - \\beta)$예요. 오른쪽을 전개해서 계수끼리 견주면 두 근의 합과 곱이 나와요.',
    { tex: '\\alpha + \\beta = -\\dfrac{b}{a},\\qquad \\alpha\\beta = \\dfrac{c}{a}' },
    { ex: [['2x^{2} - 6x + 3 = 0', 'a = 2, b = −6, c = 3'], ['\\alpha + \\beta = 3', '−(−6) ÷ 2'], ['\\alpha\\beta = \\dfrac{3}{2}', '3 ÷ 2']] },
    '$\\alpha$와 $\\beta$를 바꿔도 같은 식은 합과 곱으로 고쳐 쓸 수 있어요. 근을 직접 구하지 않아도 값을 알 수 있어요.',
    { ex: [['\\alpha^{2} + \\beta^{2} = (\\alpha + \\beta)^{2} - 2\\alpha\\beta', '두 제곱의 합'], ['\\dfrac{1}{\\alpha} + \\dfrac{1}{\\beta} = \\dfrac{\\alpha + \\beta}{\\alpha\\beta}', '역수의 합. 통분해요'], ['(\\alpha - \\beta)^{2} = (\\alpha + \\beta)^{2} - 4\\alpha\\beta', '차의 제곱']] }
  ] },
  { title: '근으로 방정식 만들기', body: [
    '거꾸로, 두 수를 근으로 하는 이차방정식도 만들 수 있어요. $(x - \\alpha)(x - \\beta) = 0$을 전개하면 돼요.',
    { tex: 'x^{2} - (\\alpha + \\beta)x + \\alpha\\beta = 0' },
    { ex: [['1 + 2i,\\; 1 - 2i', '합 2, 곱 1 + 4 = 5'], ['x^{2} - 2x + 5 = 0', '합 앞에 빼기, 곱은 그대로']] },
    '계수가 실수인 이차방정식의 한 근이 $p + qi$이면 다른 한 근은 $p - qi$예요. 계수가 유리수이고 한 근이 $p + \\sqrt{n}$이면 다른 한 근은 $p - \\sqrt{n}$이에요. 근의 공식의 $\\pm$ 때문에 짝으로 나오기 때문이에요.'
  ] }
]);
