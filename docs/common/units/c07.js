/* C07 여러 가지 방정식 — 삼차방정식과 사차방정식, 연립이차방정식
   유형(쉬운 것부터): C07.cubic 삼차방정식 · C07.quartic 사차방정식 (보기 고르기) · C07.cubk 한 근이 주어진 삼차방정식 (키패드, 부호 있는 정수)
                     · C07.sys 일차식과 이차식의 연립방정식 (보기 고르기) · C07.sys2 이차식끼리의 연립방정식 · C07.apply 방정식의 활용 (키패드)
   답이 근의 목록 · 해의 순서쌍이면 보기 고르기, 답이 수 하나이면 키패드다.
   근의 목록은 유리수인 근을 작은 것부터 쓰고, 이차식에서 나온 무리수 · 허수 근은 p ± q√n 꼴 한 덩어리로 쓴다(예: 2,\ -1 ± √3 i).
   다항식은 계수의 배열(높은 차수부터)로 다루고, 계산은 모두 정수 · 분수로 한다(부동소수점을 쓰지 않는다).
   검산은 tests/units/c07.test.js 가 화면의 식을 따로 읽어서 한다(근을 식에 넣어 0 이 되는지, 해를 두 식에 넣기 …). */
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
  var lead = function (a) { return a === 1 ? '' : a === -1 ? '-' : String(a); };
  var cases = function (list) { return '\\begin{cases} ' + list.join(' \\\\ ') + ' \\end{cases}'; };

  /* ── 수와 다항식 ── */
  var sfree = function (n) { var k = 1, m = n, i; for (i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; k *= i; } return [k, m]; };
  var isq = function (n) { var s = 0; if (n < 0) return null; while (s * s < n) s++; return s * s === n ? s : null; };
  var rq = function (n, d) { var g; if (d < 0) { n = -n; d = -d; } g = gcd(abs(n), d) || 1; return { n: n / g, d: d / g }; };
  var fr = function (r) { return r.d === 1 ? String(r.n) : (r.n < 0 ? '-' : '') + '\\dfrac{' + abs(r.n) + '}{' + r.d + '}'; };
  var quad = function (a, b, c) { return poly([[a, 'x^{2}'], [b, 'x'], [c, '']]); };
  var mulP = function (a, b) { var out = [], i, j; for (i = 0; i < a.length + b.length - 1; i++) out.push(0); for (i = 0; i < a.length; i++) for (j = 0; j < b.length; j++) out[i + j] += a[i] * b[j]; return out; };
  var ptex = function (c, v) { var n = c.length - 1; v = v || 'x'; return poly(c.map(function (k, i) { var e = n - i; return [k, e === 0 ? '' : e === 1 ? v : v + '^{' + e + '}']; })); };
  var evalP = function (c, x) { return c.reduce(function (s, k) { return s * x + k; }, 0); };
  /** x − r 로 나눈 몫(조립제법) */
  var synth = function (c, r) { var out = [c[0]], i; for (i = 1; i < c.length - 1; i++) out.push(c[i] + out[i - 1] * r); return out; };
  /** 항마다 x = r 을 넣은 값(계수가 0 인 항은 뺀다) */
  var termVals = function (c, r) { var n = c.length - 1, out = []; c.forEach(function (k, i) { if (k !== 0) out.push(k * Math.pow(r, n - i)); }); return out; };
  var sumTex = function (vals) { return vals.map(function (v, i) { return i === 0 ? String(v) : (v < 0 ? ' - ' : ' + ') + abs(v); }).join(''); };
  /** 상수항의 약수를 1, −1, 2, −2, … 차례로 넣어 처음으로 0 이 되는 수 */
  var firstRoot = function (c) { var c0 = abs(c[c.length - 1]), u, s; if (c0 === 0) return 0; for (u = 1; u <= c0; u++) if (c0 % u === 0) for (s = 1; s >= -1; s -= 2) if (evalP(c, s * u) === 0) return s * u; return null; };
  var fac = function (r) { return '(' + poly([[1, 'x'], [-r, '']]) + ')'; };
  var maxAbs = function (c) { return c.reduce(function (m, k) { return Math.max(m, abs(k)); }, 0); };

  /* ── 근의 목록 { r: 유리수 근, p: 이차식에서 나온 무리수 · 허수 근 한 쌍의 글 } ── */
  /** (m ± √(±D)) / d 를 가장 간단한 꼴로 */
  var pairTex = function (m, D, d, im) {
    var f = sfree(D), k = f[0], n = f[1], g = gcd(gcd(abs(m), k), d) || 1, root, core;
    m /= g; k /= g; d /= g;
    root = (k === 1 ? '' : k) + (n > 1 ? '\\sqrt{' + n + '}' : '') + (im ? 'i' : '');
    core = (m ? m + ' \\pm ' : '\\pm ') + root;
    return d === 1 ? core : m === 0 ? '\\pm \\dfrac{' + root + '}{' + d + '}' : '\\dfrac{' + core + '}{' + d + '}';
  };
  var RS = function () { return { r: [], p: [] }; };
  /** 쌍 하나 { t: 글, im: 허근인가, m, D, d }: 근은 (m ± √(±D)) / d */
  var PR = function (m, D, d, im) { return { t: pairTex(m, D, d, im), im: im ? 1 : 0, m: m, D: D, d: d }; };
  var addR = function (S, x) { S.r.push(rq(x, 1)); return S; };
  /** x² + Bx + C = 0 의 두 근을 넣는다 */
  var addQ = function (S, B, C) { var D = B * B - 4 * C, s = isq(D); if (s !== null) { S.r.push(rq(-B + s, 2)); S.r.push(rq(-B - s, 2)); } else S.p.push(PR(-B, abs(D), 2, D < 0)); return S; };
  var addP = function (S, m, D, d, im) { S.p.push(PR(m, D, d, im)); return S; };
  var uniqP = function (S) { var seen = {}; return S.p.filter(function (x) { if (seen[x.t]) return false; seen[x.t] = 1; return true; }); };
  /** 서로 다른 근의 개수(쌍 하나는 둘) */
  var countOf = function (S) { var seen = {}; S.r.forEach(function (x) { seen[x.n + '/' + x.d] = 1; }); return Object.keys(seen).length + 2 * uniqP(S).length; };
  var setTex = function (S) {
    var seen = {}, rs = S.r.filter(function (x) { var k = x.n + '/' + x.d; if (seen[k]) return false; seen[k] = 1; return true; }).sort(function (a, b) { return a.n * b.d - b.n * a.d; });
    /* 실근 쌍을 먼저, 그다음 허근 쌍. 쌍끼리는 가운데 값 m/d, 그다음 퍼진 정도 D/d² 이 작은 것부터(정수 곱으로 비교) */
    var ps = uniqP(S).sort(function (a, b) { return a.im - b.im || a.m * b.d - b.m * a.d || a.D * b.d * b.d - b.D * a.d * a.d; });
    return rs.map(fr).concat(ps.map(function (x) { return x.t; })).join(',\\ ');
  };

  /* ── 틀: 보기 고르기 ── */
  var mixc = function (first, rest, perm) {
    return first.concat(rest.map(function (c, i) { return [perm[i % perm.length], i, c]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; }));
  };
  var finishS = function (o) {
    var texs = [o.ans], wrong = [];
    o.cands.forEach(function (c) {
      if (!c || !c[0] || wrong.length >= 3 || texs.indexOf(c[0]) >= 0 || wrong.some(function (w) { return w[1] === c[1]; })) return;
      texs.push(c[0]); wrong.push([c[0], c[1], c[2]]);
    });
    return { text: o.text, tex: o.tex, ans: o.ans, wrong: wrong, hints: o.hints, steps: o.steps, check: wrong.length === 3 && o.ok !== false };
  };
  var choiceQ = function (o) {
    var lastQ = null, lastP = null;
    var P = function (v) { if (v.q !== lastQ) { lastP = o.build(v.q); lastQ = v.q; } return lastP; };
    var all = function (p) { return [p.ans].concat(p.wrong.map(function (w) { return w[0]; })); };
    var options = function (v) { var p = P(v), list = all(p); return v.q.o.map(function (i) { return list[i]; }); };
    var good = function (v) { var p = P(v), list; if (!p || p.check !== true || p.wrong.length !== 3) return false; list = all(p); return list.every(function (t, i) { return list.indexOf(t) === i && t.length <= 40; }); };
    o.levels.forEach(function (lv) { lv.where = good; });
    MH.defineType({
      id: o.id, unit: 'C07', version: 1, title: o.title,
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
  /* ── 틀: 수 하나(키패드, 부호 있는 정수). 부호만 반대인 답은 공통 실수(sign)가 맡는다 ── */
  var numQ = function (o) {
    var lastQ = null, lastP = null;
    var P = function (v) { if (v.q !== lastQ) { lastP = o.build(v.q); lastQ = v.q; } return lastP; };
    var val = function (n) { return { n: n, p: 0 }; };
    var okW = function (p, x) { return isInt(x) && x !== p.ans && x !== -p.ans && abs(x) <= 999999; };
    var count = function (p) { var seen = []; o.mistakes.forEach(function (m) { var x = p.wrong[m[0]]; if (okW(p, x) && seen.indexOf(x) < 0) seen.push(x); }); return seen.length; };
    var leak = function (p) { var s = String(abs(p.ans)); return nums((p.tex || '') + ' ' + p.text).indexOf(s) < 0 && nums(p.hints.join(' ')).indexOf(s) >= 0; };
    o.levels.forEach(function (lv) { lv.where = function (v) { var p = P(v); return !!p && isInt(p.ans) && p.ans !== 0 && abs(p.ans) <= 99999 && p.check === true && !leak(p) && count(p) >= 1; }; });
    MH.defineType({
      id: o.id, unit: 'C07', version: 1, title: o.title,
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

  /* ── 인수정리로 푸는 풀이(삼차 · 사차 공통) ──
     P 에서 근을 하나씩 찾아 이차식이 남을 때까지 나눈다 → { steps, roots: [찾은 근], B, C } */
  var thSolve = function (P) {
    var steps = [], found = [], Q = P, r, fs, B, C, D, s, prev;
    while (Q.length > 3) {
      r = firstRoot(Q); if (r === null) return null;
      steps.push({ say: (found.length ? '몫의 상수항 $' + Q[Q.length - 1] + '$의 약수를 다시 차례로 넣어 봐요. ' : '상수항 $' + Q[Q.length - 1] + '$의 약수를 $1$, $-1$, $2$, $-2$, … 차례로 넣어 봐요. ') + '$x = ' + r + '$' + pj(r, '을/를') + ' 넣으면 0이 돼요.', tex: sumTex(termVals(Q, r)) + ' = 0' });
      prev = found.map(fac).join('');
      found.push(r); Q = synth(Q, r);
      steps.push({ say: '인수정리에 따라 $' + poly([[1, 'x'], [-r, '']]) + '$' + pj(r, '이/가') + ' 인수예요. 조립제법으로 나눠 몫을 구해요.', tex: prev + fac(r) + '(' + ptex(Q) + ') = 0' });
    }
    B = Q[1]; C = Q[2]; D = B * B - 4 * C; s = isq(D);
    fs = found.map(fac).join('');
    if (s !== null) steps.push({ say: '남은 이차식을 인수분해해요.', tex: fs + (D === 0 ? fac((-B) / 2) + '^{2}' : fac((-B + s) / 2) + fac((-B - s) / 2)) + ' = 0' });
    else steps.push({ say: '남은 이차식 $' + quad(1, B, C) + '$' + pj(C, '은/는') + ' 인수분해가 되지 않아요. $' + quad(1, B, C) + ' = 0$' + '은 근의 공식으로 풀어요.', tex: 'x = \\dfrac{' + (B ? -B + ' ' : '') + '\\pm \\sqrt{' + D + '}}{2}' });
    return { steps: steps, roots: found, B: B, C: C, D: D, rational: s !== null };
  };
  var thHint = function (P) {
    return '① 상수항 $' + P[P.length - 1] + '$의 약수 $\\pm 1$, $\\pm 2$, …를 $x$에 하나씩 넣어 0이 되는 수를 찾아요. ② 0이 되는 수 $a$를 찾으면 $x - a$가 인수예요. 조립제법으로 나눠 몫을 구해요. ③ 몫이 이차식이 될 때까지 되풀이하고, 남은 이차식은 인수분해하거나 근의 공식으로 풀어요.';
  };

  /* ── C07.cubic 삼차방정식 ─────────────────────── */
  var CB_KEY = '삼차방정식은 인수분해해서 일차식과 이차식의 곱으로 만들어 풀어요. 두 수를 곱해서 0이 되면 둘 가운데 하나는 0이라는 성질($AB = 0$이면 $A = 0$ 또는 $B = 0$)을 쓰는 거예요. 인수분해할 실마리는 세 가지예요. 모든 항에 공통으로 든 $x$로 묶기, 세제곱의 합 · 차 공식, 그리고 인수정리(넣어서 0이 되는 수 찾기)예요. 복소수 범위에서 삼차방정식의 근은 세 개예요.';
  var W_ALLSIGN = '모든 근의 부호가 반대예요. $(x - a) = 0$이 되는 것은 $x = a$일 때예요. 인수의 괄호 안에 보이는 수와 근은 부호가 반대예요.';
  var cbBuild = function (q) {
    var P, steps = [], S, ans, cands, a = q.a || 1, h2, h3, th, B, C, D, im, sq, ok = true, text = '다음 삼차방정식의 모든 근을 고르세요.', tex;
    if (q.t === 'common') {
      B = -(q.r1 + q.r2); C = q.r1 * q.r2; P = [a, a * B, a * C, 0]; tex = ptex(P) + ' = 0';
      ans = setTex(addR(addR(addR(RS(), 0), q.r1), q.r2));
      steps = [{ say: '모든 항에 $' + lead(a) + 'x$가 곱해져 있으니 묶어 내요.', tex: lead(a) + 'x(' + quad(1, B, C) + ') = 0' },
        { say: '괄호 안의 이차식을 인수분해해요.', tex: lead(a) + 'x' + fac(q.r1) + fac(q.r2) + ' = 0' },
        { say: '곱해서 0이니 $x = 0$이거나 괄호 가운데 하나가 0이에요. 근은 세 개예요.', tex: ans }];
      cands = mixc([[setTex(addR(addR(RS(), q.r1), q.r2)), 'zero-lost', '근 $0$을 빠뜨렸어요. 양쪽을 $x$로 나누면 $x = 0$인 근이 사라져요. 나누지 말고 $x$로 묶어서 $x = 0$도 근으로 남겨요.']], [
        [setTex(addR(addR(addR(RS(), 0), -q.r1), -q.r2)), 'sign', W_ALLSIGN],
        [setTex(addR(addR(addR(RS(), 0), q.perm[0] % 2 ? -q.r1 : q.r1), q.perm[0] % 2 ? q.r2 : -q.r2)), 'one-sign', '한쪽 괄호만 부호를 바꿔 읽었어요. 괄호마다 0이 되는 $x$를 따로 구해요. 괄호 안의 수와 부호가 반대인 수예요.']
      ], q.perm);
      ok = q.r1 !== q.r2 && maxAbs(P) <= 90;
      h2 = '① 모든 항에 $x$가 들어 있어요. $' + lead(a) + 'x$로 묶어 $' + lead(a) + 'x(\\cdots) = 0$ 꼴로 만들어요. ② 괄호 안의 이차식 $' + quad(1, B, C) + '$' + pj(C, '을/를') + ' 인수분해해요. 곱해서 $' + C + '$, 더해서 $' + B + '$' + pj(B, '이/가') + ' 되는 두 수를 찾아요. ③ 곱한 것 가운데 하나가 0이면 되니, $x = 0$과 괄호마다 0이 되는 $x$가 근이에요.';
      h3 = '양쪽을 $x$로 나누고 싶어지지만, 그러면 $x = 0$인 근을 잃어요. 0으로는 나눌 수 없기 때문이에요. 삼차방정식의 근은 세 개라는 것을 떠올려 개수를 확인해요.';
    } else if (q.t === 'cube') {
      P = [1, 0, 0, -q.r * q.r * q.r]; tex = q.eqf ? 'x^{3} = ' + q.r * q.r * q.r : ptex(P) + ' = 0';
      B = q.r; C = q.r * q.r; D = B * B - 4 * C; S = addQ(addR(RS(), q.r), B, C); ans = setTex(S);
      steps = [].concat(q.eqf ? [{ say: '오른쪽의 수를 왼쪽으로 옮겨요.', tex: ptex(P) + ' = 0' }] : [],
        [{ say: '세제곱의 ' + (q.r > 0 ? '차 $a^{3} - b^{3} = (a - b)(a^{2} + ab + b^{2})$' : '합 $a^{3} + b^{3} = (a + b)(a^{2} - ab + b^{2})$') + '으로 인수분해해요.', tex: fac(q.r) + '(' + quad(1, B, C) + ') = 0' },
          { say: '이차식 쪽은 인수분해가 되지 않으니 근의 공식으로 풀어요.', tex: 'x = \\dfrac{' + -B + ' \\pm \\sqrt{' + D + '}}{2}' },
          { say: '근호 안의 음수는 $i$로 바꾸고 간단히 해요. 실근 하나와 허근 두 개, 모두 세 개예요.', tex: ans }]);
      h2 = '① ' + (q.eqf ? '오른쪽의 수를 왼쪽으로 옮겨 $' + ptex(P) + ' = 0$으로 만들어요. ' : '') + '$' + abs(q.r * q.r * q.r) + ' = ' + abs(q.r) + '^{3}$이니 세제곱의 ' + (q.r > 0 ? '차' : '합') + ' 공식을 써요. ② 그러면 일차식과 이차식의 곱이 돼요. 일차식에서 근 하나가 바로 나와요. ③ 이차식은 인수분해가 되지 않으니 근의 공식으로 풀어요.';
      h3 = '"세제곱해서 ' + q.r * q.r * q.r + '인 수"는 실수로는 하나뿐이지만, 복소수 범위에서는 세 개예요. 이차식에서 나오는 두 근은 판별식이 음수라서 $i$가 붙은 허근이에요. 근호 안의 제곱수는 밖으로 꺼내고, 약분할 수 있으면 약분해요.';
    } else {
      P = mulP([1, -q.r], [1, q.B, q.C]); tex = ptex(P) + ' = 0';
      th = thSolve(P); if (!th) return { check: false, wrong: [] };
      S = RS(); th.roots.forEach(function (x) { addR(S, x); }); addQ(S, th.B, th.C); ans = setTex(S);
      steps = th.steps.concat([{ say: '근을 모두 모아요. 삼차방정식이라 근은 세 개예요.', tex: ans }]);
      B = th.B; C = th.C; D = th.D;
      ok = countOf(S) === 3 && maxAbs(P) <= 80 && P[3] !== 0 && (q.t === 'three' ? th.rational : !th.rational);
      h2 = thHint(P);
      h3 = '근을 하나 찾을 때마다 차수가 하나씩 내려가요. 몫이 이차식이 되면 거기서부터는 이차방정식 풀이와 같아요. ' + (q.t === 'three' ? '남은 이차식도 인수분해가 돼요.' : '남은 이차식은 인수분해가 되지 않으니 근의 공식으로 풀고, 근호 안이 음수이면 $i$로 바꿔요.') + ' 근의 개수가 세 개인지 확인해요.';
    }
    if (q.t !== 'common') {
      var r0 = q.t === 'cube' ? q.r : th.roots[0], rest = function (S0) { if (q.t === 'three' || (th && th.rational)) return addQ(S0, B, C); return S0; };
      im = D < 0;
      if (q.t === 'three') {
        cands = mixc([[setTex(addQ(addR(RS(), -r0), -B, C)), 'sign', W_ALLSIGN]], [
          [setTex(addQ(addR(RS(), -r0), B, C)), 'root-sign', '인수정리로 찾은 근의 부호를 바꿔 썼어요. $x = ' + r0 + '$' + pj(r0, '을/를') + ' 넣어서 0이 되었으니 근은 $' + r0 + '$ 그대로예요. 인수는 $' + poly([[1, 'x'], [-r0, '']]) + '$' + pj(r0, '이에요/예요') + '.'],
          [setTex(addQ(addR(RS(), r0), -B, C)), 'quot-sign', '몫의 이차식을 인수분해한 다음 근의 부호를 반대로 읽었어요. 괄호가 0이 되는 $x$는 괄호 안의 수와 부호가 반대예요.']
        ], q.perm);
      } else {
        sq = sfree(abs(D));
        cands = mixc([[setTex(addP(addR(RS(), -r0), B, abs(D), 2, im)), 'sign', W_ALLSIGN]], [
          [setTex(addP(addR(RS(), -r0), -B, abs(D), 2, im)), 'root-sign', (q.t === 'cube' ? '실근의 부호를 반대로 썼어요. 인수 $' + poly([[1, 'x'], [-r0, '']]) + '$' + pj(r0, '이/가') + ' 0이 되는 것은 $x = ' + r0 + '$일 때예요.' : '인수정리로 찾은 근의 부호를 바꿔 썼어요. $x = ' + r0 + '$' + pj(r0, '을/를') + ' 넣어서 0이 되었으니 근은 $' + r0 + '$ 그대로예요.')],
          [setTex(addP(addR(RS(), r0), B, abs(D), 2, im)), 'b-sign', '이차식의 근에서 앞의 부호가 틀렸어요. 근의 공식의 맨 앞은 $b$가 아니라 $-b$예요. $x$의 계수 $' + B + '$의 부호를 바꿔 넣어요.'],
          [setTex(addP(addR(RS(), r0), -B, abs(D), 1, im)), 'no-half', '근의 공식에서 분모 2로 나누지 않았어요. 분자 전체를 분모 $2a$로 나눠요. 분자의 두 항이 모두 나누어떨어지면 약분해요.'],
          sq[1] > 1 ? [setTex(addP(addR(RS(), r0), -B, abs(D), 2, !im)), 'i-flip', im ? '근호 안의 빼기 기호를 그냥 지웠어요. 근호 안이 음수이면 빼기 기호를 떼고 $i$를 붙여요. 이차식 쪽 근은 허근이에요.' : '근호 안이 양수인데 $i$를 붙였어요. $i$는 근호 안이 음수일 때만 붙여요.'] : null
        ], q.perm);
        ok = ok && sq[1] > 1 || (ok && im);
      }
    }
    return finishS({ text: text, tex: tex, ans: ans, cands: cands, steps: steps, ok: ok, hints: [CB_KEY, h2, h3] });
  };
  var okCb = function (q) { return cbBuild(q).check; };
  choiceQ({
    id: 'C07.cubic', title: '삼차방정식', build: cbBuild, ids: ['zero-lost', 'sign', 'one-sign', 'root-sign', 'quot-sign', 'b-sign', 'no-half', 'i-flip'],
    levels: [
      { name: 'x로 묶어서 풀기', vars: { q: sampler(function (r) { return until(function () { return wo(r, { t: 'common', a: r.pick([1, 1, 1, 2, -1, 3]), r1: nz(r, -8, 8), r2: nz(r, -8, 8) }); }, okCb); }) } },
      { name: '인수정리로 풀기', minDistinct: 100, vars: { q: sampler(function (r) { return until(function () { var s1 = nz(r, -6, 6), s2 = nz(r, -6, 6); return wo(r, { t: 'three', r: nz(r, -5, 5), B: -(s1 + s2), C: s1 * s2 }); }, okCb); }) } },
      { name: '허근이 나오는 삼차방정식', vars: { q: sampler(function (r) { return until(function () { return r.int(0, 3) ? wo(r, { t: 'irr', r: nz(r, -4, 4), B: r.int(-5, 5), C: nz(r, -8, 9) }) : wo(r, { t: 'cube', r: nz(r, -5, 5), eqf: r.int(0, 1) === 1 }); }, okCb); }) } }
    ]
  });

  /* ── C07.quartic 사차방정식 ─────────────────────── */
  var QT_KEY = '사차방정식도 인수분해해서 차수가 낮은 식의 곱으로 만들어 풀어요. 식에 $x^{2}$이나 $x^{2} + kx$ 같은 덩어리가 되풀이되면, 그 덩어리를 $X$ 한 글자로 놓아요(치환). 그러면 $X$에 대한 이차방정식이 되어 쉽게 풀려요. 덩어리가 보이지 않으면 인수정리로 근을 하나씩 찾아요. 복소수 범위에서 사차방정식의 근은 네 개예요.';
  /** x² + kx 를 쓴다 */
  var XK = function (k) { return poly([[1, 'x^{2}'], [k, 'x']]); };
  var qtBuild = function (q) {
    var P, steps = [], S, ans, cands, h2, h3, ok = true, tex, p = q.p, Q = q.q, k = q.k, a, b, th, B, C, neg;
    var sq = function (S0, v) { return addQ(S0, 0, -v); };   /* x² = v 의 두 근 */
    if (q.t === 'bi') {
      a = -(p + Q); b = p * Q; P = [1, 0, a, 0, b]; tex = ptex(P) + ' = 0';
      S = sq(sq(RS(), p), Q); ans = setTex(S);
      steps = [{ say: '$x^{2} = X$로 놓으면 $x^{4} = X^{2}$이라서 $X$에 대한 이차방정식이 돼요.', tex: ptex([1, a, b], 'X') + ' = 0' },
        { say: '인수분해해요.', tex: '(' + poly([[1, 'X'], [-p, '']]) + ')(' + poly([[1, 'X'], [-Q, '']]) + ') = 0' },
        { say: '$X$를 $x^{2}$으로 되돌려요.', tex: 'x^{2} = ' + p + ' \\text{ 또는 } x^{2} = ' + Q },
        { say: '각각 제곱해서 그 수가 되는 $x$를 구해요. 음수의 제곱근에는 $i$가 붙어요. 근은 모두 네 개예요.', tex: ans }];
      neg = p < 0 ? p : Q < 0 ? Q : null;
      cands = mixc([[setTex(addR(addR(RS(), p), Q)), 'x2-answered', '$X$의 값을 그대로 답했어요. $X$는 $x^{2}$이에요. $x^{2} = ' + p + '$처럼 되돌려 놓고, 제곱해서 그 수가 되는 $x$를 다시 구해야 해요.']], [
        [setTex(sq(sq(RS(), -p), -Q)), 'sign', '$X$에 대한 이차방정식을 인수분해한 다음 $X$의 부호를 반대로 읽었어요. 괄호 $(X - a)$가 0이 되는 것은 $X = a$일 때예요.'],
        [setTex(addR(addR(addR(addR(RS(), p), -p), Q), -Q)), 'not-rooted', '$x^{2}$의 값에 $\\pm$만 붙이고 제곱근을 구하지 않았어요. $x^{2} = 4$이면 $x = \\pm 2$예요. $\\pm 4$가 아니에요.'],
        neg !== null ? [setTex(sq(RS(), neg === p ? Q : p)), 'neg-lost', '$x^{2} = ' + neg + '$' + '인 경우를 버렸어요. 제곱해서 음수가 되는 실수는 없지만, 복소수 범위에서는 $i$가 붙은 허수가 근이 돼요.'] : null
      ], q.perm);
      ok = p !== Q && countOf(S) === 4 && maxAbs(P) <= 99;
      h2 = '① $x^{2} = X$로 놓아요. $x^{4} = (x^{2})^{2} = X^{2}$이니 식은 $' + ptex([1, a, b], 'X') + ' = 0$이 돼요. ② $X$에 대한 이차방정식을 인수분해해서 $X$의 값 두 개를 구해요. ③ $X$를 $x^{2}$으로 되돌려 $x^{2} = (\\text{수})$ 꼴의 방정식 두 개를 풀어요.';
      h3 = '$x^{2} = 3$이면 $x = \\pm \\sqrt{3}$, $x^{2} = -4$이면 $x = \\pm 2i$예요. 음수의 제곱근에는 $i$가 붙어요. $x^{2}$의 값 하나에서 근이 두 개씩 나오니 근은 모두 네 개예요. $X$의 값을 답으로 쓰지 않도록 조심해요.';
    } else if (q.t === 'sub') {
      a = -(p + Q); b = p * Q;
      tex = '(' + XK(k) + ')^{2}' + (a === 0 ? '' : (a > 0 ? ' + ' : ' - ') + (abs(a) === 1 ? '' : abs(a)) + '(' + XK(k) + ')') + (b === 0 ? '' : (b > 0 ? ' + ' : ' - ') + abs(b)) + ' = 0';
      S = addQ(addQ(RS(), k, -p), k, -Q); ans = setTex(S);
      steps = [{ say: '되풀이되는 덩어리 $' + XK(k) + '$' + '를 $X$로 놓아요.', tex: ptex([1, a, b], 'X') + ' = 0' },
        { say: '인수분해해요.', tex: '(' + poly([[1, 'X'], [-p, '']]) + ')(' + poly([[1, 'X'], [-Q, '']]) + ') = 0' },
        { say: '$X$를 $' + XK(k) + '$' + '로 되돌리면 이차방정식이 두 개 생겨요.', tex: XK(k) + ' = ' + p + ' \\text{ 또는 } ' + XK(k) + ' = ' + Q },
        { say: '두 이차방정식을 각각 풀어 근을 모두 모아요. 근은 네 개예요.', tex: ans }];
      cands = mixc([[setTex(addR(addR(RS(), p), Q)), 'x2-answered', '$X$의 값을 그대로 답했어요. $X$는 $' + XK(k) + '$' + '예요. $X$를 되돌려 놓고 $x$에 대한 이차방정식을 다시 풀어야 해요.']], [
        [setTex(addQ(addQ(RS(), k, p), k, Q)), 'sign', '이차방정식으로 옮길 때 부호가 틀렸어요. $' + XK(k) + ' = ' + p + '$에서 $' + p + '$' + pj(p, '을/를') + ' 왼쪽으로 옮기면 부호가 바뀌어요.'],
        [setTex(addQ(RS(), k, -(q.perm[1] % 2 ? p : Q))), 'one-case', '$X$의 값이 두 개인데 한 경우만 풀었어요. $X = ' + p + '$일 때와 $X = ' + Q + '$일 때를 모두 풀어서 근을 네 개 모아요.']
      ], q.perm);
      ok = p !== Q && countOf(S) === 4 && abs(a) <= 30 && abs(b) <= 99;
      h2 = '① 식에 $' + XK(k) + '$' + '가 두 번 나와요. 이 덩어리를 $X$로 놓으면 $' + ptex([1, a, b], 'X') + ' = 0$이 돼요. ② $X$에 대한 이차방정식을 인수분해해서 $X$의 값 두 개를 구해요. ③ $X$를 되돌려 $' + XK(k) + ' = (\\text{수})$ 꼴의 이차방정식 두 개를 각각 풀어요.';
      h3 = '되돌린 이차방정식은 수를 왼쪽으로 옮겨 $(\\cdots) = 0$ 꼴로 만든 다음 인수분해하거나 근의 공식으로 풀어요. 판별식이 음수이면 허근이 나와요. 두 방정식에서 근이 두 개씩, 모두 네 개예요.';
    } else {
      P = mulP(mulP([1, -q.r1], [1, -q.r2]), [1, q.B, q.C]); tex = ptex(P) + ' = 0';
      th = thSolve(P); if (!th) return { check: false, wrong: [] };
      S = RS(); th.roots.forEach(function (x) { addR(S, x); }); addQ(S, th.B, th.C); ans = setTex(S);
      steps = th.steps.concat([{ say: '근을 모두 모아요. 사차방정식이라 근은 네 개예요.', tex: ans }]);
      B = th.B; C = th.C;
      var rs = th.roots, mk = function (r1, r2, BB) { return setTex(addQ(addR(addR(RS(), r1), r2), BB, C)); };
      cands = mixc([[mk(-rs[0], -rs[1], -B), 'sign', W_ALLSIGN]], [
        [mk(-rs[0], -rs[1], B), 'root-sign', '인수정리로 찾은 근의 부호를 바꿔 썼어요. 넣어서 0이 된 수가 그대로 근이에요. 인수는 $x - (\\text{그 수})$예요.'],
        [mk(rs[0], rs[1], -B), 'quad-sign', '남은 이차식의 근에서 부호가 틀렸어요. 근의 공식의 맨 앞은 $-b$이고, 인수분해했다면 괄호 안의 수와 근은 부호가 반대예요.']
      ], q.perm);
      ok = countOf(S) === 4 && maxAbs(P) <= 60 && P[4] !== 0;
      h2 = thHint(P);
      h3 = '사차식은 근을 두 번 찾아야 이차식이 남아요. 처음 몫(삼차식)에서도 상수항의 약수를 넣어 근을 하나 더 찾아요. 남은 이차식은 인수분해하거나 근의 공식으로 풀어요. 근의 개수가 네 개인지 확인해요.';
    }
    return finishS({ text: '다음 사차방정식의 모든 근을 고르세요.', tex: tex, ans: ans, cands: cands, steps: steps, ok: ok, hints: [QT_KEY, h2, h3] });
  };
  var okQt = function (q) { return qtBuild(q).check; };
  choiceQ({
    id: 'C07.quartic', title: '사차방정식', build: qtBuild, ids: ['x2-answered', 'sign', 'not-rooted', 'neg-lost', 'one-case', 'root-sign', 'quad-sign'],
    levels: [
      { name: 'x² 을 X로 놓기', minDistinct: 150, vars: { q: sampler(function (r) { return until(function () { return wo(r, { t: 'bi', p: nz(r, -9, 16), q: nz(r, -9, 16) }); }, okQt); }) } },
      { name: '공통부분을 X로 놓기', minDistinct: 150, vars: { q: sampler(function (r) { return until(function () {
        var k = nz(r, -4, 4), u1 = nz(r, -6, 6), v1 = -k - u1, u2 = nz(r, -6, 6), Q2 = r.int(0, 2) ? -u2 * (-k - u2) : -Math.floor(k * k / 4) - r.int(1, 6);
        return wo(r, { t: 'sub', k: k, p: -u1 * v1, q: Q2 });
      }, okQt); }) } },
      { name: '인수정리로 풀기', minDistinct: 200, vars: { q: sampler(function (r) { return until(function () { return wo(r, { t: 'th', r1: nz(r, -3, 3), r2: nz(r, -3, 3), B: r.int(-3, 3), C: nz(r, -5, 6) }); }, okQt); }) } }
    ]
  });

  /* ── C07.cubk 한 근이 주어진 삼차방정식 ─────────────── */
  var CK_KEY = '어떤 수가 방정식의 근이라는 것은, 그 수를 $x$에 넣으면 등식이 성립한다는 뜻이에요. 그래서 근을 넣으면 모르는 상수 $k$에 대한 일차방정식이 생기고, 그것을 풀면 $k$가 나와요. $k$를 구한 다음에는 그 근을 실마리로 조립제법을 써서 나머지 근이 나오는 이차식을 얻어요. 나머지 두 근의 합과 곱은 그 이차식에서 근과 계수의 관계로 구해요.';
  var ckBuild = function (q) {
    var r = q.r, B = q.B, C = q.C, P = mulP([1, -r], [1, B, C]), pos = q.pos, k = P[pos], shown, tex, mult, rest, steps, ans, wrong = {}, h2, kv, exprTex, e;
    shown = P.map(function (c, i) { var ee = 3 - i, v = ee === 0 ? '' : ee === 1 ? 'x' : 'x^{' + ee + '}'; return i === pos ? [1, 'k' + v] : [c, v]; });
    tex = poly(shown) + ' = 0';
    mult = Math.pow(r, 3 - pos); rest = evalP(P, r) - k * mult;   /* r 을 넣었을 때 k 가 없는 항의 합 */
    exprTex = shown.filter(function (t) { return t[0] !== 0; }).map(function (t, i) {
      var isk = /k/.test(t[1]), ee = (t[1].match(/\^\{(\d)\}/) || [0, /x/.test(t[1]) ? 1 : 0])[1] * 1, body = ee === 0 ? '' : par(r) + (ee === 1 ? '' : '^{' + ee + '}'), c = t[0];
      var term = isk ? 'k' + (body ? ' \\times ' + body : '') : (abs(c) === 1 && body ? body : abs(c) + (body ? ' \\times ' + body : ''));
      return i === 0 ? (c < 0 ? '-' : '') + term : (c < 0 ? ' - ' : ' + ') + term;
    }).join('');
    steps = [{ say: '$x = ' + r + '$' + pj(r, '이/가') + ' 근이니 $x$에 $' + r + '$' + pj(r, '을/를') + ' 넣으면 등식이 성립해요.', tex: exprTex + ' = 0' },
      { say: '정리하면 $k$에 대한 일차방정식이에요.', tex: poly([[mult, 'k'], [rest, '']]) + ' = 0' },
      { say: '$k$를 구해요.', tex: 'k = ' + k }];
    kv = -rest / mult;
    wrong['k-answered'] = k;
    e = -(evalP(P, -r) - k * Math.pow(-r, 3 - pos)) / Math.pow(-r, 3 - pos); if (isInt(e) && q.ask === 'k') wrong['r-sign'] = e;
    if (q.ask === 'k') { e = -(rest - r * r * r) / mult; if (isInt(e)) wrong['no-cube'] = e; delete wrong['k-answered']; ans = k; }
    else {
      steps.push({ say: '$k$를 넣은 식을 조립제법으로 $' + poly([[1, 'x'], [-r, '']]) + '$' + pj(r, '으로/로') + ' 나눠요.', tex: fac(r) + '(' + quad(1, B, C) + ') = 0' });
      if (q.ask === 'prod') { ans = C; wrong.sum = -B; wrong['all-product'] = -P[3]; steps.push({ say: '나머지 두 근은 $' + quad(1, B, C) + ' = 0$의 근이에요. 두 근의 곱은 상수항이에요.', tex: '\\alpha\\beta = ' + C }); }
      else { ans = -B; wrong.product = C; wrong['all-sum'] = -P[1]; steps.push({ say: '나머지 두 근은 $' + quad(1, B, C) + ' = 0$의 근이에요. 두 근의 합은 $x$의 계수에 빼기를 붙인 것이에요.', tex: '\\alpha + \\beta = ' + (-B) }); }
    }
    h2 = '① $x$ 자리에 $' + r + '$' + pj(r, '을/를') + ' 넣어요. 음수는 괄호로 감싸고, 거듭제곱을 먼저 계산해요. ② $k$가 든 항과 수만 있는 항을 모아 정리하면 $k$에 대한 일차방정식이 돼요. ③ ' + (q.ask === 'k' ? '수를 반대쪽으로 옮기고 $k$ 앞의 수로 나눠요.' : '$k$를 넣은 식을 $' + poly([[1, 'x'], [-r, '']]) + '$' + pj(r, '으로/로') + ' 조립제법으로 나눠 몫의 이차식을 구해요. 나머지 두 근은 그 이차식의 근이에요.');
    return { text: '삼차방정식 $' + tex + '$의 한 근이 $' + r + '$일 때, ' + { k: '상수 $k$의 값을 구하세요.', prod: '나머지 두 근의 곱을 구하세요.', sum: '나머지 두 근의 합을 구하세요.' }[q.ask], ans: ans, wrong: wrong, steps: steps,
      check: kv === k && k !== 0 && mult !== 0 && evalP([1, B, C], r) !== 0 && maxAbs(P) <= 60 && (q.ask !== 'sum' || B !== 0) && (q.ask !== 'prod' || C !== 0),
      hints: [CK_KEY, h2, q.ask === 'k' ? '근을 넣은 식에서 거듭제곱의 부호를 조심해요. 음수의 세제곱은 음수, 제곱은 양수예요. 구한 $k$를 넣고 $x = ' + r + '$' + pj(r, '을/를') + ' 다시 넣어 0이 되는지 확인해요.'
        : '이차방정식 $x^{2} + bx + c = 0$의 두 근의 합은 $-b$, 곱은 $c$예요. 처음 삼차식의 계수로 바로 구하면 세 근 모두에 대한 값이 나오니 조심해요. 나머지 두 근은 몫의 이차식에서만 봐요.'] };
  };
  numQ({
    id: 'C07.cubk', title: '한 근이 주어진 삼차방정식', build: ckBuild,
    mistakes: [['r-sign', '근의 부호를 반대로 넣었어요. 근이 $a$이면 $x$ 자리에 $a$를 부호까지 그대로 넣어요. 음수는 괄호로 감싸서 넣어요.'],
      ['no-cube', '$x^{3}$ 항에 근을 넣는 것을 빠뜨렸어요. 모든 항의 $x$ 자리에 빠짐없이 넣어요. 계수가 1인 $x^{3}$ 항도 값이 있어요.'],
      ['k-answered', '$k$의 값을 답했어요. 구하는 것은 $k$가 아니라 나머지 두 근에 대한 값이에요. $k$를 넣은 식을 나눠서 몫의 이차식을 구해요.'],
      ['sum', '두 근의 합을 답했어요. 구하는 것은 곱이에요. 이차방정식 $x^{2} + bx + c = 0$의 두 근의 곱은 $c$예요.'],
      ['product', '두 근의 곱을 답했어요. 구하는 것은 합이에요. 이차방정식 $x^{2} + bx + c = 0$의 두 근의 합은 $-b$예요.'],
      ['all-product', '처음 삼차식의 상수항으로 계산했어요. 그 값은 세 근을 모두 곱한 것과 관계있어요. 나머지 두 근의 곱은 몫의 이차식의 상수항이에요.'],
      ['all-sum', '처음 삼차식의 $x^{2}$의 계수로 계산했어요. 그 값은 세 근을 모두 더한 것과 관계있어요. 나머지 두 근의 합은 몫의 이차식에서 구해요.']],
    levels: [
      { name: '상수 k 구하기', vars: { q: sampler(function (r) { return { ask: 'k', r: nz(r, -3, 3), B: r.int(-5, 5), C: nz(r, -8, 8), pos: r.int(1, 3) }; }) } },
      { name: '나머지 두 근의 곱', vars: { q: sampler(function (r) { return { ask: 'prod', r: nz(r, -3, 3), B: r.int(-5, 5), C: nz(r, -8, 8), pos: r.int(1, 3) }; }) } },
      { name: '나머지 두 근의 합', vars: { q: sampler(function (r) { return { ask: 'sum', r: nz(r, -3, 3), B: nz(r, -6, 6), C: nz(r, -8, 8), pos: r.int(1, 3) }; }) } }
    ]
  });

  /* ── C07.sys 일차식과 이차식의 연립방정식 ──────────────── */
  var SY_KEY = '일차방정식이 하나 들어 있으면 그 식을 "$y = (x$의 식$)$" 꼴로 바꿔서 이차방정식에 대입해요. 그러면 문자가 $x$ 하나뿐인 이차방정식이 되고, 그 해가 보통 두 개예요. $x$의 값마다 일차식에 넣어 $y$를 구하면 해가 두 쌍 나와요. 해는 $(x, y)$ 짝으로 써요.';
  var QF = { s: [1, 0, 1], p: [0, 1, 0], d: [1, 0, -1], m: [1, 1, 0], t: [2, 0, 1], u: [1, 1, 1], v: [1, -1, 1] };
  var qform = function (c) { return poly([[c[0], 'x^{2}'], [c[1], 'xy'], [c[2], 'y^{2}']]); };
  var Qv = function (c, x, y) { return c[0] * x * x + c[1] * x * y + c[2] * y * y; };
  var pairsTex = function (list) { return list.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).filter(function (p, i, l) { return i === 0 || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1]; }).map(function (p) { return '(' + p[0] + ',\\ ' + p[1] + ')'; }).join(',\\ '); };
  var syBuild = function (q) {
    var m = q.m, k = q.k, c = QF[q.f], x1 = q.x1, y1 = m * x1 + k, R = Qv(c, x1, y1), A2 = c[0] + c[1] * m + c[2] * m * m, A1 = c[1] * k + 2 * c[2] * m * k, A0 = c[2] * k * k - R, x2, y2, g, Y, lineT, sub, steps = [], ans, cands, h2;
    if (A2 === 0) return { check: false, wrong: [] };
    x2 = -A1 / A2 - x1; y2 = m * x2 + k;
    Y = poly([[m, 'x'], [k, '']]);
    lineT = q.lf ? (m > 0 ? poly([[m, 'x'], [-1, 'y']]) + ' = ' + (-k) : poly([[-m, 'x'], [1, 'y']]) + ' = ' + k) : 'y = ' + Y;
    sub = [[c[0], 'x^{2}'], [c[1], 'x(' + Y + ')'], [c[2], '(' + Y + ')^{2}']].filter(function (t) { return t[0] !== 0; }).map(function (t, i) { return (i === 0 ? (t[0] < 0 ? '-' : '') : (t[0] < 0 ? ' - ' : ' + ')) + (abs(t[0]) === 1 ? '' : abs(t[0])) + t[1]; }).join('') + ' = ' + R;
    g = gcd(gcd(abs(A2), abs(A1)), abs(A0)) || 1; if (A2 < 0) g = -g;
    ans = pairsTex([[x1, y1], [x2, y2]]);
    if (q.lf) steps.push({ say: '일차방정식을 $y = (x$의 식$)$ 꼴로 고쳐요.', tex: 'y = ' + Y });
    steps.push({ say: '$y$ 자리에 $' + Y + '$' + pj(k, '을/를') + ' 넣어 이차방정식에 대입해요.', tex: sub });
    steps.push({ say: '전개해서 한쪽으로 모아 정리해요.' + (abs(g) > 1 ? ' 양쪽을 $' + g + '$' + pj(g, '으로/로') + ' 나눠요.' : ''), tex: quad(A2 / g, A1 / g, A0 / g) + ' = 0' });
    steps.push({ say: '인수분해해서 $x$의 값을 구해요.', tex: lead(A2 / g) + fac(x1) + fac(x2) + ' = 0' });
    steps.push({ say: '$x$의 값마다 $y = ' + Y + '$에 넣어 $y$를 구해요. 해는 두 쌍이에요.', tex: 'x = ' + x1 + ' \\text{ 일 때 } y = ' + y1 + ',\\quad x = ' + x2 + ' \\text{ 일 때 } y = ' + y2 });
    steps.push({ say: '해를 $(x, y)$ 짝으로 모아요.', tex: ans });
    cands = mixc([[pairsTex([[y1, x1], [y2, x2]]), 'swap', '$x$와 $y$의 자리를 바꿔 썼어요. 순서쌍은 $(x, y)$ 차례로 써요. 앞이 $x$의 값, 뒤가 $y$의 값이에요.']], [
      [pairsTex([[q.perm[0] % 2 ? x1 : x2, q.perm[0] % 2 ? y1 : y2]]), 'one-only', '해를 한 쌍만 구했어요. 대입해서 나온 이차방정식의 해가 두 개라서, 연립방정식의 해도 두 쌍이에요.'],
      [pairsTex([[x1, -y1], [x2, -y2]]), 'y-sign', '$y$의 값의 부호가 틀렸어요. $x$의 값을 일차방정식 $' + lineT + '$에 넣어 $y$를 다시 계산해 봐요.'],
      [pairsTex([[-x1, -y1], [-x2, -y2]]), 'both-sign', '$x$와 $y$의 부호가 모두 반대예요. 인수분해한 식의 괄호가 0이 되는 $x$는 괄호 안의 수와 부호가 반대예요.']
    ], q.perm);
    h2 = '① 일차방정식 $' + lineT + '$' + (q.lf ? pj(k, '을/를') + ' $y = (x$의 식$)$ 꼴로 고치면 $y = ' + Y + '$' + pj(k, '이에요/예요') + '.' : pj(k, '은/는') + ' 이미 $y$에 대하여 풀려 있어요.') + ' ② 이차방정식의 $y$ 자리에 $(' + Y + ')$' + pj(k, '을/를') + ' 괄호째 넣어요. ③ 전개해서 $x$에 대한 이차방정식을 풀고, $x$의 값마다 $y$를 구해 짝을 지어요.';
    return finishS({ text: '다음 연립방정식의 해를 고르세요.', tex: cases([lineT, qform(c) + ' = ' + R]), ans: ans, cands: cands, steps: steps,
      ok: isInt(x2) && x2 !== x1 && R !== 0 && abs(R) <= 150 && abs(x2) <= 12 && abs(y2) <= 15,
      hints: [SY_KEY, h2, '괄호째 대입한 $(' + Y + ')^{2}$ 같은 식은 곱셈 공식으로 전개해요. 가운데 항을 빠뜨리지 않아요. 구한 해 두 쌍을 처음 두 식에 모두 넣어 등식이 맞는지 확인해요. 순서쌍은 $x$의 값을 앞에 써요.'] });
  };
  var okSy = function (q) { return syBuild(q).check; };
  choiceQ({
    id: 'C07.sys', title: '일차식과 이차식의 연립방정식', build: syBuild, ids: ['swap', 'one-only', 'y-sign', 'both-sign'],
    levels: [
      { name: '제곱의 합이 주어진 식', minDistinct: 200, vars: { q: sampler(function (r) { return until(function () { return wo(r, { f: 's', m: pm(r, 1), k: nz(r, -6, 6), x1: r.int(-6, 6), lf: r.int(0, 1) }); }, okSy); }) } },
      { name: '여러 가지 이차식', vars: { q: sampler(function (r) { return until(function () { return wo(r, { f: r.pick(['p', 'd', 'm', 's']), m: r.pick([1, -1, 2, -2]), k: nz(r, -6, 6), x1: r.int(-6, 6), lf: r.int(0, 1) }); }, okSy); }) } },
      { name: '계수가 있는 식', vars: { q: sampler(function (r) { return until(function () { return wo(r, { f: r.pick(['t', 'u', 'v', 'd', 'm']), m: r.pick([2, -2, 3, -3]), k: nz(r, -6, 6), x1: r.int(-5, 5), lf: r.int(0, 1) }); }, okSy); }) } }
    ]
  });

  /* ── C07.sys2 이차식끼리의 연립방정식 ───────────────── */
  var S2_KEY = '두 식이 모두 이차식이면, 인수분해가 되는 식을 먼저 찾아요. $x^{2} - xy - 2y^{2} = 0$처럼 상수항이 0인 식은 $(x - 2y)(x + y) = 0$으로 인수분해되어 "$x = 2y$ 또는 $x = -y$"라는 일차식 두 개로 나뉘어요. 그다음 경우마다 다른 식에 대입해서 풀어요. 일차식과 이차식의 연립방정식을 두 번 푸는 셈이에요.';
  var s2Build = function (q) {
    var a = q.a, b = q.b, u = q.u, c = q.c, F = '(' + poly([[1, 'x'], [-a, 'y']]) + ')(' + poly([[1, 'x'], [-b, 'y']]) + ')', E1 = poly([[1, 'x^{2}'], [-(a + b), 'xy'], [a * b, 'y^{2}']]), K = c[0] * a * a + c[1] * a + c[2], R = K * u * u, steps = [], ans, wrong = {}, h2, sumAsk = q.ask === 'sum';
    var ay = function (t) { return t === 1 ? 'y' : t === -1 ? '-y' : t + 'y'; };
    if (q.fac) steps.push({ say: '첫째 식은 이미 인수분해되어 있어요.', tex: F + ' = 0' });
    else steps.push({ say: '첫째 식은 상수항이 0이라 인수분해돼요.', tex: F + ' = 0' });
    steps.push({ say: '두 괄호 가운데 하나가 0이니 경우가 둘로 나뉘어요.', tex: 'x = ' + ay(a) + ' \\text{ 또는 } x = ' + ay(b) });
    steps.push({ say: '$x = ' + ay(a) + '$' + '를 둘째 식에 대입해요.', tex: [[c[0], '(' + ay(a) + ')^{2}'], [c[1], '(' + ay(a) + ')y'], [c[2], 'y^{2}']].filter(function (t) { return t[0] !== 0; }).map(function (t, i) { return (i === 0 ? '' : t[0] < 0 ? ' - ' : ' + ') + (abs(t[0]) === 1 ? '' : abs(t[0])) + t[1]; }).join('') + ' = ' + R });
    steps.push({ say: '정리하면 $y^{2} = ' + u * u + '$' + pj(u * u, '이라서/라서') + ' $y = \\pm ' + u + '$' + pj(u, '이에요/예요') + '. 둘 다 양수인 해는 $y = ' + u + '$, $x = ' + a * u + '$' + pj(a * u, '이에요/예요') + '.', tex: 'y = ' + u + ',\\quad x = ' + a * u });
    steps.push({ say: '$x = ' + ay(b) + '$' + '이면 $x$와 $y$의 부호가 서로 반대라서, 둘 다 양수인 해는 나오지 않아요.', tex: 'x = ' + ay(b) });
    ans = sumAsk ? (a + 1) * u : a * u * u;
    steps.push({ say: sumAsk ? '$\\alpha = ' + a * u + '$, $\\beta = ' + u + '$' + pj(u, '을/를') + ' 더해요.' : '$\\alpha = ' + a * u + '$, $\\beta = ' + u + '$' + pj(u, '을/를') + ' 곱해요.', tex: (sumAsk ? '\\alpha + \\beta = ' : '\\alpha\\beta = ') + ans });
    wrong['x-only'] = a * u; wrong['y-only'] = u; wrong['not-rooted'] = sumAsk ? (a + 1) * u * u : a * u * u * u * u; wrong[sumAsk ? 'product' : 'sum'] = sumAsk ? a * u * u : (a + 1) * u;
    h2 = '① 첫째 식을 ' + (q.fac ? '보면' : '인수분해하면') + ' $' + F + ' = 0$이라서 $x = ' + ay(a) + '$ 또는 $x = ' + ay(b) + '$예요. ② $x = ' + ay(a) + '$' + '를 둘째 식에 넣으면 $y^{2}$의 값이 나와요. $y$는 $\\pm$ 두 개인데, 양수인 것만 골라요. ③ $x = ' + ay(b) + '$' + '이면 $x$와 $y$의 부호가 서로 달라요. 모두 양수인 해가 될 수 없어요.';
    return { text: '다음 연립방정식의 해 가운데 $x$, $y$가 모두 양수인 해를 $x = \\alpha$, $y = \\beta$라고 할 때, ' + (sumAsk ? '$\\alpha + \\beta$' : '$\\alpha\\beta$') + '의 값을 구하세요.',
      tex: cases([(q.fac ? F : E1) + ' = 0', qform(c) + ' = ' + R]), ans: ans, wrong: wrong, steps: steps,
      check: K > 0 && R <= 300 && a !== -b,
      hints: [S2_KEY, h2, '$y^{2} = 9$처럼 제곱의 값이 나오면 $y = \\pm 3$으로 두 개예요. 제곱의 값을 그대로 $y$로 쓰지 않도록 조심해요. 구한 $x$, $y$를 두 식에 모두 넣어 맞는지 확인하고, 묻는 것이 ' + (sumAsk ? '합' : '곱') + '인지 다시 봐요.'] };
  };
  numQ({
    id: 'C07.sys2', title: '이차식끼리의 연립방정식', build: s2Build,
    mistakes: [['x-only', '$x$의 값만 답했어요. $\\alpha$는 $x$, $\\beta$는 $y$의 값이에요. 두 값을 모두 구해서 계산해요.'],
      ['y-only', '$y$의 값만 답했어요. $\\alpha$는 $x$, $\\beta$는 $y$의 값이에요. $x = (\\text{수})y$에 넣어 $x$도 구해요.'],
      ['not-rooted', '$y^{2}$의 값을 $y$의 값으로 썼어요. $y^{2} = 9$이면 $y = \\pm 3$이에요. 제곱근을 구해야 해요.'],
      ['product', '두 값을 곱했어요. 구하는 것은 $\\alpha + \\beta$, 곧 두 값의 합이에요.'],
      ['sum', '두 값을 더했어요. 구하는 것은 $\\alpha\\beta$, 곧 두 값의 곱이에요.']],
    levels: [
      { name: '인수분해된 식이 주어질 때', minDistinct: 60, vars: { q: sampler(function (r) { return { fac: true, ask: 'sum', a: r.int(1, 4), b: -r.int(1, 3), u: r.int(1, 4), c: r.pick([QF.s, QF.t, [1, 0, 2]]) }; }) } },
      { name: '인수분해해서 풀기', minDistinct: 100, vars: { q: sampler(function (r) { return { fac: false, ask: 'sum', a: r.int(1, 4), b: -r.int(1, 3), u: r.int(1, 4), c: r.pick([QF.s, QF.t, [1, 0, 2], QF.u]) }; }) } },
      { name: '두 값의 곱 구하기', minDistinct: 100, vars: { q: sampler(function (r) { return { fac: false, ask: r.pick(['sum', 'prod']), a: r.int(1, 4), b: -r.int(1, 3), u: r.int(1, 4), c: r.pick([QF.s, QF.u, QF.v, [1, 0, 2], [1, 1, 0]]) }; }) } }
    ]
  });

  /* ── C07.apply 방정식의 활용 ──────────────────────── */
  var AP_KEY = '활용 문제는 ① 구하려는 것을 문자로 놓고 ② 문장에서 "같다"는 관계를 찾아 방정식을 세우고 ③ 풀고 ④ 문제의 뜻에 맞는 해만 골라요. 부피는 길이 세 개의 곱이라서 삼차방정식이 되고, 길이 두 개에 조건이 두 개 주어지면 연립방정식이 돼요. 길이나 개수는 양수, 자연수를 묻는 문제는 자연수만 답이 돼요.';
  var TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [10, 24, 26], [12, 35, 37], [9, 40, 41]];
  var CM = '\\,\\mathrm{cm}', CM2 = '\\,\\mathrm{cm}^{2}', CM3 = '\\,\\mathrm{cm}^{3}';
  var apBuild = function (q) {
    var n = q.n, a = q.a, b = q.b, x = q.x, y = q.y, text, ans, wrong = {}, steps, h2, unit = '', P, Qq, s, V, d, A;
    if (q.kind === 'consec' || q.kind === 'box') {
      if (q.kind === 'consec') { P = [1, 3, 2, 0]; V = n * (n + 1) * (n + 2); text = '연속하는 세 자연수의 곱이 $' + V + '$일 때, 세 수 가운데 가장 작은 수를 구하세요.'; wrong.middle = n + 1; wrong.largest = n + 2; }
      else { P = mulP(mulP([1, 0], [1, a]), [1, b]); V = n * (n + a) * (n + b); unit = ' cm'; text = '한 모서리의 길이가 $x' + CM + '$인 정육면체에서 가로를 $' + a + CM + '$, 세로를 $' + b + CM + '$ 늘이고 높이는 그대로 두었더니 부피가 $' + V + CM3 + '$인 직육면체가 되었어요. $x$의 값을 구하세요.'; wrong['new-width'] = n + a; wrong['new-length'] = n + b; }
      P[3] -= V; Qq = synth(P, n);
      steps = [{ say: q.kind === 'consec' ? '가장 작은 수를 $x$로 놓으면 세 수는 $x$, $x + 1$, $x + 2$예요. 세 수의 곱이 $' + V + '$' + pj(V, '이에요/예요') + '.' : '가로는 $x + ' + a + '$, 세로는 $x + ' + b + '$, 높이는 $x$예요. 세 길이의 곱이 부피예요.', tex: (q.kind === 'consec' ? 'x(x + 1)(x + 2)' : 'x(x + ' + a + ')(x + ' + b + ')') + ' = ' + V },
        { say: '전개해서 한쪽으로 모아요.', tex: ptex(P) + ' = 0' },
        { say: '$x = ' + n + '$' + pj(n, '을/를') + ' 넣으면 0이 돼요. 조립제법으로 $x - ' + n + '$' + pj(n, '으로/로') + ' 나눠요.', tex: fac(n) + '(' + ptex(Qq) + ') = 0' },
        { say: '몫의 이차식은 계수가 모두 양수라서 $x$가 양수이면 0이 될 수 없어요. 그래서 양수인 해는 하나뿐이에요.', tex: 'x = ' + n }];
      ans = n; wrong.volume = V;
      h2 = '① ' + (q.kind === 'consec' ? '가장 작은 수를 $x$로 놓고 세 수를 $x$로 나타내요.' : '새 직육면체의 가로, 세로, 높이를 $x$로 나타내요.') + ' ② 곱이 $' + V + '$' + pj(V, '이라는/라는') + ' 삼차방정식을 세우고 전개해요. ③ 작은 자연수부터 넣어 보며 0이 되는 수를 찾고, 조립제법으로 나눠 다른 해가 있는지 살펴요.';
    } else if (q.kind === 'rect' || q.kind === 'diag') {
      unit = ' cm'; s = x + y;
      if (q.kind === 'rect') {
        A = x * y; text = '둘레의 길이가 $' + 2 * s + CM + '$이고 넓이가 $' + A + CM2 + '$인 직사각형이 있어요. 가로가 세로보다 길 때, 가로의 길이는 몇 cm인가요?';
        steps = [{ say: '가로를 $x$, 세로를 $y$로 놓아요. 가로와 세로의 합은 둘레의 절반이에요.', tex: cases(['x + y = ' + s, 'xy = ' + A]) },
          { say: '$y = ' + s + ' - x$' + '를 둘째 식에 대입해요.', tex: 'x(' + s + ' - x) = ' + A },
          { say: '정리하고 인수분해해요.', tex: fac(x) + fac(y) + ' = 0' }];
        wrong['half-per'] = s;
      } else {
        d = q.d; text = '대각선의 길이가 $' + d + CM + '$이고 둘레의 길이가 $' + 2 * s + CM + '$인 직사각형이 있어요. 가로가 세로보다 길 때, 가로의 길이는 몇 cm인가요?';
        steps = [{ say: '가로를 $x$, 세로를 $y$로 놓아요. 대각선은 피타고라스 정리로 $x^{2} + y^{2} = ' + d + '^{2}$, 가로와 세로의 합은 둘레의 절반이에요.', tex: cases(['x + y = ' + s, 'x^{2} + y^{2} = ' + d * d]) },
          { say: '$y = ' + s + ' - x$' + '를 둘째 식에 대입해요.', tex: 'x^{2} + (' + s + ' - x)^{2} = ' + d * d },
          { say: '전개해서 정리하고 양쪽을 2로 나눈 다음 인수분해해요.', tex: fac(x) + fac(y) + ' = 0' }];
        wrong.diagonal = d;
      }
      steps.push({ say: '$x = ' + x + '$이면 $y = ' + y + '$, $x = ' + y + '$이면 $y = ' + x + '$' + pj(x, '이에요/예요') + '. 가로가 더 기니 큰 쪽이 가로예요.', tex: 'x = ' + x });
      ans = x; wrong.shorter = y; wrong.difference = x - y;
      h2 = '① 가로를 $x$, 세로를 $y$로 놓아요. 둘레는 가로 두 번과 세로 두 번이니 $x + y = ' + s + '$' + pj(s, '이에요/예요') + '. ② ' + (q.kind === 'rect' ? '넓이에서 $xy = ' + A + '$' + pj(A, '이에요/예요') + '.' : '대각선은 직각삼각형의 빗변이라 $x^{2} + y^{2} = ' + d * d + '$' + pj(d * d, '이에요/예요') + '.') + ' ③ 첫째 식을 $y = ' + s + ' - x$로 바꿔 둘째 식에 대입하고 이차방정식을 풀어요.';
    } else {
      if (q.kind === 'sq') {
        s = x + y; A = x * x + y * y; text = '두 자연수의 합이 $' + s + '$이고 제곱의 합이 $' + A + '$일 때, 두 수 가운데 큰 수를 구하세요.';
        steps = [{ say: '큰 수를 $x$, 작은 수를 $y$로 놓아요.', tex: cases(['x + y = ' + s, 'x^{2} + y^{2} = ' + A]) },
          { say: '$y = ' + s + ' - x$' + '를 둘째 식에 대입해요.', tex: 'x^{2} + (' + s + ' - x)^{2} = ' + A },
          { say: '정리하고 양쪽을 2로 나눈 다음 인수분해해요.', tex: fac(x) + fac(y) + ' = 0' },
          { say: '두 수는 $' + x + '$' + pj(x, '과/와') + ' $' + y + '$' + pj(y, '이에요/예요') + '. 큰 수를 골라요.', tex: 'x = ' + x }];
        wrong.smaller = y; wrong['sum-given'] = s;
      } else {
        d = x - y; A = x * y; text = '차가 $' + d + '$이고 곱이 $' + A + '$인 두 자연수가 있어요. 두 수 가운데 큰 수를 구하세요.';
        steps = [{ say: '큰 수를 $x$, 작은 수를 $y$로 놓아요.', tex: cases(['x - y = ' + d, 'xy = ' + A]) },
          { say: '$y = x - ' + d + '$' + pj(d, '을/를') + ' 둘째 식에 대입해요.', tex: 'x(x - ' + d + ') = ' + A },
          { say: '정리하고 인수분해해요.', tex: fac(x) + fac(-y) + ' = 0' },
          { say: '자연수이니 음수인 해는 버려요.', tex: 'x = ' + x }];
        wrong.smaller = y; wrong['diff-given'] = d;
      }
      ans = x;
      h2 = '① 큰 수를 $x$, 작은 수를 $y$로 놓고 문장의 두 조건을 식 두 개로 써요. ② 일차식 쪽을 $y = (x$의 식$)$으로 바꿔 이차식에 대입해요. ③ $x$에 대한 이차방정식을 풀고, 자연수이면서 큰 수인 것을 골라요.';
    }
    return { text: text, ans: ans, unit: unit, wrong: wrong, steps: steps, check: true,
      hints: [AP_KEY, h2, '방정식의 해가 여러 개 나오면 문제의 뜻을 다시 읽어요. 길이 · 자연수는 음수가 될 수 없고, "가장 작은 수", "가로가 더 길다", "큰 수" 같은 말로 하나를 골라요. 고른 답을 문장에 넣어 조건이 모두 맞는지 확인해요.'] };
  };
  numQ({
    id: 'C07.apply', title: '방정식의 활용', build: apBuild, unit: true,
    mistakes: [['middle', '가운데 수를 답했어요. 묻는 것은 세 수 가운데 가장 작은 수예요. $x$를 가장 작은 수로 놓았으니 $x$의 값이 답이에요.'],
      ['largest', '가장 큰 수를 답했어요. 묻는 것은 가장 작은 수예요.'],
      ['volume', '부피를 답했어요. 구하는 것은 길이(또는 수) $x$예요. 방정식을 세워 $x$의 값을 구해요.'],
      ['new-width', '바뀐 가로의 길이를 답했어요. 구하는 것은 처음 정육면체의 한 모서리 $x$예요.'],
      ['new-length', '바뀐 세로의 길이를 답했어요. 구하는 것은 처음 정육면체의 한 모서리 $x$예요.'],
      ['shorter', '짧은 쪽을 답했어요. 가로가 세로보다 길다고 했으니 두 해 가운데 큰 쪽이 가로예요.'],
      ['half-per', '가로와 세로의 합을 답했어요. 둘레의 절반은 가로와 세로를 더한 것이에요. 연립방정식을 풀어 가로만 구해요.'],
      ['diagonal', '대각선의 길이를 답했어요. 대각선은 피타고라스 정리에 쓰는 빗변이에요. 구하는 것은 가로의 길이예요.'],
      ['difference', '가로와 세로의 차를 답했어요. 연립방정식을 풀어 가로와 세로를 따로 구한 다음 가로를 골라요.'],
      ['smaller', '작은 수를 답했어요. 묻는 것은 두 수 가운데 큰 수예요.'],
      ['sum-given', '주어진 합을 답했어요. 연립방정식을 풀어 두 수를 따로 구한 다음 큰 수를 골라요.'],
      ['diff-given', '주어진 차를 답했어요. 연립방정식을 풀어 두 수를 따로 구한 다음 큰 수를 골라요.']],
    levels: [
      { name: '삼차방정식의 활용', minDistinct: 100, vars: { q: sampler(function (r) { return r.int(0, 2) ? { kind: 'box', n: r.int(2, 10), a: r.int(1, 4), b: r.int(1, 4) } : { kind: 'consec', n: r.int(2, 14) }; }) } },
      { name: '직사각형의 가로와 세로', minDistinct: 100, vars: { q: sampler(function (r) {
        var t, k, y;
        if (r.int(0, 2)) { y = r.int(2, 14); return { kind: 'rect', x: y + r.int(1, 10), y: y }; }
        t = r.pick(TRIPLES); k = t[2] <= 13 ? r.int(1, 3) : 1; return { kind: 'diag', x: t[1] * k, y: t[0] * k, d: t[2] * k };
      }) } },
      { name: '두 수에 대한 연립방정식', minDistinct: 150, vars: { q: sampler(function (r) { var y = r.int(1, 15); return { kind: r.pick(['sq', 'dp']), x: y + r.int(1, 10), y: y }; }) } }
    ]
  });
})();

/* ── 개념 카드 ── */
MH.defineConcept('C07', [
  { title: '곱해서 0이면', body: [
    '두 수를 곱해서 0이 되면 둘 가운데 적어도 하나는 0이에요. 그래서 방정식을 인수분해해서 곱의 꼴로 만들면, 괄호마다 0이 되는 $x$를 구하면 돼요.',
    { tex: 'x^{3} - x^{2} - 6x = 0 \\quad\\Rightarrow\\quad x(x + 2)(x - 3) = 0' },
    '근은 $x = 0$, $x = -2$, $x = 3$이에요. 양쪽을 $x$로 나누면 $x = 0$인 근을 잃으니, 나누지 말고 $x$로 묶어요. 삼차방정식의 근은 복소수 범위에서 세 개, 사차방정식은 네 개예요.'
  ] },
  { title: '인수정리로 근 찾기', body: [
    '인수분해 공식이 보이지 않으면 인수정리를 써요. 상수항의 약수를 $x$에 하나씩 넣어 보고, 0이 되는 수 $a$를 찾으면 $x - a$가 인수예요.',
    { ex: [['P(x) = x^{3} - 2x^{2} - 5x + 6', '상수항 6의 약수를 넣어 봐요'], ['P(1) = 1 - 2 - 5 + 6 = 0', '$x - 1$이 인수예요']] },
    { tex: 'x^{3} - 2x^{2} - 5x + 6 = (x - 1)(x^{2} - x - 6) = (x - 1)(x + 2)(x - 3)' },
    '몫은 조립제법으로 구해요. 몫이 이차식이 되면 이차방정식처럼 풀어요.'
  ] },
  { title: '허근이 나오는 삼차방정식', body: [
    '$x^{3} = 8$을 만족하는 실수는 2 하나뿐이에요. 하지만 복소수 범위에서는 근이 세 개예요.',
    { tex: 'x^{3} - 8 = (x - 2)(x^{2} + 2x + 4) = 0' },
    { ex: [['x - 2 = 0', '$x = 2$'], ['x^{2} + 2x + 4 = 0', '근의 공식으로 $x = -1 \\pm \\sqrt{3}i$']] },
    '이차식 쪽의 판별식이 음수라서 허근 두 개가 나와요. 근은 모두 세 개예요.'
  ] },
  { title: '덩어리를 X로', body: [
    '식에 같은 덩어리가 되풀이되면 그 덩어리를 $X$ 한 글자로 놓아요. 사차방정식이 $X$에 대한 이차방정식이 돼요.',
    { ex: [['x^{4} - 5x^{2} + 4 = 0', '$x^{2} = X$로 놓으면 $X^{2} - 5X + 4 = 0$'], ['(X - 1)(X - 4) = 0', '$x^{2} = 1$ 또는 $x^{2} = 4$']] },
    '그래서 $x = \\pm 1$, $x = \\pm 2$로 근이 네 개예요. $X$의 값을 답으로 쓰지 않도록, 마지막에 꼭 $x$로 되돌려요. $(x^{2} + x)^{2} - (x^{2} + x) - 2 = 0$처럼 $x^{2} + x$가 되풀이될 때도 같은 방법을 써요.'
  ] },
  { title: '일차식과 이차식의 연립', body: [
    '연립방정식에 일차방정식이 있으면 그 식을 $y = (x$의 식$)$ 꼴로 바꿔 이차방정식에 대입해요.',
    { tex: '\\begin{cases} y = x + 1 \\\\ x^{2} + y^{2} = 13 \\end{cases} \\quad\\Rightarrow\\quad x^{2} + (x + 1)^{2} = 13' },
    { ex: [['x^{2} + x - 6 = 0', '$x = 2$ 또는 $x = -3$'], ['y = x + 1', '$x = 2$이면 $y = 3$, $x = -3$이면 $y = -2$']] },
    '해는 $(2, 3)$, $(-3, -2)$로 두 쌍이에요. 순서쌍은 $x$의 값을 앞에 써요.'
  ] },
  { title: '이차식끼리의 연립', body: [
    '두 식이 모두 이차식이면, 상수항이 0인 식을 인수분해해서 일차식 두 개로 나눠요.',
    { tex: 'x^{2} - xy - 2y^{2} = 0 \\quad\\Rightarrow\\quad (x - 2y)(x + y) = 0' },
    '그래서 $x = 2y$ 또는 $x = -y$예요. 경우마다 다른 이차식에 대입하면, 일차식과 이차식의 연립방정식을 두 번 푸는 셈이에요. $y^{2}$의 값이 나오면 $y$는 $\\pm$ 두 개라는 것도 잊지 않아요.'
  ] }
]);
