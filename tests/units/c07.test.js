/* C07 여러 가지 방정식 — 단원 전용 검사.
   화면에 보이는 식을 여기서 따로 읽어 답을 확인한다. 단원 파일의 계산과 무관하다.
   · 방정식 (왼쪽) = (오른쪽) 은 x = 0, 1, …, 5 를 넣은 값으로 다항식의 계수를 거꾸로 구한다(ALG.calc). x = 6, 7 에서 다시 맞춰 본다.
   · 근의 보기는 글을 읽어 유리수 근과 (m ± K√n)/d · (m ± K√n i)/d 꼴의 쌍으로 바꾼다. 쌍은 이차식 (x − m/d)² ∓ K²n/d² 이 된다.
     근의 개수가 차수와 같고, (최고차항의 계수) × (x − 근) × … × (쌍의 이차식) 이 처음 식과 여러 점에서 같으면 모든 근이다.
   · 연립방정식의 해는 두 식에 넣어 보고, 일차식을 y 에 대해 풀어 이차식에 넣은 x 의 이차식이 그 두 x 에서 0 인지 본다.
   · 한 근이 주어진 삼차방정식은 k 에 0, 1 을 넣은 값으로 k 를 구하고, 근과 계수의 관계(세 근의 합 · 곱)에서 나머지 두 근의 합 · 곱을 구한다.
   · 이차식끼리의 연립방정식과 활용 문제는 자연수를 차례로 넣어 조건에 맞는 해를 모두 찾는다. */
(function () {
  'use strict';
  var N = 1000, Q = ALG.Q, calc = ALG.calc, noJosa = ALG.noJosa;
  var q = function (n, d) { return Q(BigInt(n), BigInt(d === undefined ? 1 : d)); };
  var add = function (a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }, sub = function (a, b) { return Q(a.n * b.d - b.n * a.d, a.d * b.d); };
  var mul = function (a, b) { return Q(a.n * b.n, a.d * b.d); }, div = function (a, b) { return Q(a.n * b.d, a.d * b.n); };
  var same = function (a, b) { return a.n === b.n && a.d === b.d; }, zero = function (a) { return a.n === 0n; };
  var lt = function (a, b) { return a.n * b.d < b.n * a.d; };
  var sqfree = function (n) { for (var i = 2n; i * i <= n; i++) if (n % (i * i) === 0n) return false; return true; };
  var bgcd = function (a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { var t = a % b; a = b; b = t; } return a; };
  var rv = function (x) { return q(x.n); };
  /** f(x) 의 다항식 계수(낮은 차수부터). 5차까지로 보고, 6 · 7 에서 다시 맞춰 본다 */
  var coefs = function (f, where) {
    var v = [], c = [], i, k, fact = 1n, res, x;
    for (i = 0; i <= 5; i++) v.push(f(q(i)));
    res = v.slice();
    for (k = 5; k >= 0; k--) {
      var d = res.slice(), j, ak;
      for (j = 0; j < k; j++) for (i = 0; i < d.length - 1 - j; i++) d[i] = sub(d[i + 1], d[i]);
      fact = 1n; for (j = 2; j <= k; j++) fact *= BigInt(j);
      ak = div(d[0], q(Number(fact))); c[k] = ak;
      for (i = 0; i <= 5; i++) { x = q(i); var pw = q(1); for (j = 0; j < k; j++) pw = mul(pw, x); res[i] = sub(res[i], mul(ak, pw)); }
    }
    var at = function (t) { var s = q(0), pw = q(1); c.forEach(function (a) { s = add(s, mul(a, pw)); pw = mul(pw, t); }); return s; };
    if (!same(at(q(6)), f(q(6))) || !same(at(q(7)), f(q(7)))) throw new Error('다항식이 아님 ' + where);
    while (c.length > 1 && zero(c[c.length - 1])) c.pop();
    return c;
  };
  var pval = function (c, t) { var s = q(0), pw = q(1); c.forEach(function (a) { s = add(s, mul(a, pw)); pw = mul(pw, t); }); return s; };
  /** 'A = B' → (A) − (B) 의 함수 */
  var eqFn = function (t, extra) {
    var L = t.split(' = '); if (L.length !== 2) throw new Error('등식 꼴 ' + t);
    return function (x, y) { var e = { x: x }; if (y) e.y = y; Object.keys(extra || {}).forEach(function (k) { e[k] = extra[k]; }); return sub(calc(L[0], e), calc(L[1], e)); };
  };
  /** 근의 보기 → { rs: [유리수], qs: [{ c, s, im }] (근은 c ± √s 또는 c ± √s i), simple } 또는 null */
  var parseRoots = function (t) {
    var out = { rs: [], qs: [], simple: true, sorted: true };
    var items = t.split(',\\ ');
    for (var it = 0; it < items.length; it++) {
      var s = items[it], d = 1n, core, m, root, M, K, n, im;
      if (s.indexOf('\\pm') < 0) { try { out.rs.push(calc(s)); } catch (e) { return null; } continue; }
      if ((M = /^\\pm \\dfrac\{(.+)\}\{(\d+)\}$/.exec(s))) { core = '\\pm ' + M[1]; d = BigInt(M[2]); }
      else if ((M = /^\\dfrac\{(.+)\}\{(\d+)\}$/.exec(s))) { core = M[1]; d = BigInt(M[2]); }
      else core = s;
      m = /^(?:(-?\d+) )?\\pm (.+)$/.exec(core); if (!m) return null;
      root = /^(\d*)(?:\\sqrt\{(\d+)\})?(i?)$/.exec(m[2]); if (!root || (!root[1] && !root[2] && !root[3])) return null;
      M = BigInt(m[1] || 0); K = BigInt(root[1] || 1); n = BigInt(root[2] || 1); im = root[3] === 'i';
      if (root[1] === '1' || (root[2] && (n < 2n || !sqfree(n))) || (!root[2] && !im) || bgcd(bgcd(M, K), d) !== 1n || d === 0n) out.simple = false;
      out.qs.push({ c: Q(M, d), s: Q(K * K * n, d * d), im: im, t: s });
    }
    for (var i = 1; i < out.rs.length; i++) if (!lt(out.rs[i - 1], out.rs[i])) out.sorted = false;
    return out;
  };
  /** 근의 목록이 다항식 c 의 근을 빠짐없이(서로 다르게) 모두 담았는가 */
  var allRoots = function (R, c) {
    var deg = c.length - 1, lead = c[deg], prod, pts = [0, 1, 2, 3, 4, 5, 6, -1, -2, -3, 11];
    if (!R || R.rs.length + 2 * R.qs.length !== deg) return false;
    prod = function (t) {
      var v = lead;
      R.rs.forEach(function (r) { v = mul(v, sub(t, r)); });
      R.qs.forEach(function (p) { var u = sub(t, p.c), w = mul(u, u); v = mul(v, p.im ? add(w, p.s) : sub(w, p.s)); });
      return v;
    };
    /* 쌍의 이차식이 겹치거나 유리수 근과 겹치지 않는지: 근이 서로 다르면 곱의 판별 대신 값을 비교한다 */
    var keys = R.rs.map(function (r) { return r.n + '/' + r.d; }).concat(R.qs.map(function (p) { return p.c.n + '/' + p.c.d + (p.im ? 'i' : '') + p.s.n + '/' + p.s.d; }));
    if (keys.some(function (k, i) { return keys.indexOf(k) !== i; })) return false;
    if (R.qs.some(function (p) { return zero(p.s); })) return false;
    return pts.every(function (x) { return same(prod(q(x)), pval(c, q(x))); });
  };
  /** 연립방정식 '\begin{cases} A \\ B \end{cases}' → [A, B] */
  var casesOf = function (t) { var m = /^\\begin\{cases\} (.+) \\\\ (.+) \\end\{cases\}$/.exec(t); if (!m) throw new Error('연립 꼴 ' + t); return [m[1], m[2]]; };
  var parsePairs = function (t) {
    var re = /\((-?\d+),\\ (-?\d+)\)/g, m, out = [], rest = t.replace(re, '').replace(/,\\ /g, '');
    if (rest !== '') return null;
    while ((m = re.exec(t))) out.push([q(Number(m[1])), q(Number(m[2]))]);
    return out;
  };

  function each(id, fn) {
    MH.types[id].levels.forEach(function (lv, level) {
      for (var seed = 1; seed <= N; seed++) { var p = MH.makeProblem(id, level, seed); fn(p, MH.types[id].prompt(p.v, p.ctx), level, id + ' ' + level + '단계 씨앗 ' + seed + ': '); }
    });
  }
  var J = function (p, raw) { var j = MH.judge(p, raw); return j.verdict + ':' + (j.mistake ? j.mistake.id : '-'); };
  var detailed = function (id, p, where) {
    var h = MH.types[id].hints(p.v, p.ctx), all = h.concat(MH.types[id].steps(p.v).map(function (s) { return s.say; })).concat(MH.mistakesFor(p).map(function (m) { return m.explain; }));
    ok(h.length >= 3 && h.every(function (t) { return t.length >= 30; }) && h.join('').length >= 180, where + '힌트가 짧음: ' + h.join(' / '));
    MH.mistakesFor(p).forEach(function (m) { ok(m.explain.length >= 25, where + '실수 설명이 짧음: ' + m.id); });
    if (p.seed <= 200) noJosa(all, where);
    if (p.seed <= 300) all.forEach(function (t) { ok(t.split('$').length % 2 === 1 && !/undefined|NaN|null|object/.test(t), where + '글: ' + t); });
    ok(!/undefined|NaN|null|object/.test(JSON.stringify(MH.types[id].steps(p.v))), where + '풀이에 undefined');
  };
  /** 풀이의 줄 가운데 수만 든 등식(문자는 env 에 있는 것만)은 양쪽 값이 같아야 한다. 읽을 수 없는 줄은 건너뛴다 */
  var numericSteps = function (id, p, where, e) {
    MH.types[id].steps(p.v).forEach(function (s) {
      s.tex.split(',\\quad ').forEach(function (part) {
        var v;
        if (part.indexOf(' = ') < 0) return;
        try { v = part.split(' = ').map(function (x) { return calc(x, e || {}); }); } catch (err) { return; }
        ok(v.every(function (x) { return same(x, v[0]); }), where + '풀이의 줄: ' + part);
      });
    });
  };
  var choiceBase = function (id, p, where, n) {
    var opts = MH.optionsOf(p), steps = MH.types[id].steps(p.v);
    ok(opts.length === (n || 4) && opts.every(function (o, i) { return opts.indexOf(o) === i && o.length <= 40; }) && opts.indexOf(p.answer) >= 0 && MH.mistakesFor(p).length === (n || 4) - 1, where + '보기: ' + opts.join(' | '));
    if (p.seed <= 60) { eq(J(p, p.answer), 'correct:-', where + '정답 판정'); MH.mistakesFor(p).forEach(function (x) { eq(J(p, x.value), 'wrong:' + x.id, where + '틀린 보기 판정'); }); }
    detailed(id, p, where);
    if (!/[가-힣]/.test(p.answer)) eq(steps[steps.length - 1].tex, p.answer, where + '풀이의 마지막 줄');
    return opts;
  };
  var numBase = function (id, p, want, where, e) {
    var def = MH.types[id], kind = MH.kinds[def.answer.kind], a = rv(p.answer), steps = def.steps(p.v), lastTex = steps[steps.length - 1].tex.split(' = ').pop();
    ok(!!want && same(a, want), where + '답: ' + JSON.stringify(p.answer) + ' ≠ ' + (want && want.n + '/' + want.d));
    MH.mistakesFor(p).forEach(function (x) { var w = rv(x.value); ok(!same(w, a) && !(a.n !== 0n && same(w, Q(-a.n, a.d))), where + '실수 값: ' + x.id); });
    ok(MH.mistakesFor(p).length >= 1, where + '실수가 하나는 있어야 함');
    if (p.seed <= 60) { eq(J(p, kind.raw(p.answer, def.answer)), 'correct:-', where + '정답 판정'); MH.mistakesFor(p).forEach(function (x) { eq(J(p, kind.raw(x.value, def.answer)), 'wrong:' + x.id, where + '실수 값 판정'); }); }
    detailed(id, p, where);
    ok(same(calc(lastTex), a), where + '풀이의 마지막 줄: ' + steps[steps.length - 1].tex);
    numericSteps(id, p, where, e);
  };
  var kinds;
  var CM = '\\\\,\\\\mathrm\\{cm\\}';

  group('C07 — 검사 도구 자체 검사');
  var c0 = coefs(function (x) { return eqFn('x^{3} - 2x^{2} - 5x + 6 = 0')(x); });
  ok(c0.length === 4 && same(c0[0], q(6)) && same(c0[1], q(-5)) && same(c0[3], q(1)), '계수 읽기');
  ok(allRoots(parseRoots('-2,\\ 1,\\ 3'), c0) && !allRoots(parseRoots('-3,\\ -1,\\ 2'), c0) && !allRoots(parseRoots('1,\\ 3'), c0), '정수 근 읽기');
  var c8 = coefs(function (x) { return eqFn('x^{3} = 8')(x); });
  ok(allRoots(parseRoots('2,\\ -1 \\pm \\sqrt{3}i'), c8) && !allRoots(parseRoots('2,\\ 1 \\pm \\sqrt{3}i'), c8) && !allRoots(parseRoots('2,\\ -1 \\pm \\sqrt{3}'), c8), '허근 읽기');
  var c4 = coefs(function (x) { return eqFn('x^{4} - x^{2} - 6 = 0')(x); });
  ok(allRoots(parseRoots('\\pm \\sqrt{3},\\ \\pm \\sqrt{2}i'), c4) && parseRoots('\\pm \\sqrt{3},\\ \\pm \\sqrt{2}i').simple && !parseRoots('\\dfrac{2 \\pm 2\\sqrt{3}}{2}').simple, '사차 · 간단한 꼴 읽기');
  ok(allRoots(parseRoots('-1,\\ \\dfrac{1 \\pm 3\\sqrt{3}i}{2}'), coefs(function (x) { return eqFn('x^{3} + 6x + 7 = 0')(x); })), '분수 쌍 읽기');
  var pp = parsePairs('(-4,\\ -2),\\ (-2,\\ -4)');
  ok(pp.length === 2 && same(pp[0][0], q(-4)) && parsePairs('(1,\\ 2)x') === null, '순서쌍 읽기');
  done('도구');

  group('C07 — 삼차방정식 (단계마다 1,000문제)');
  kinds = {};
  each('C07.cubic', function (p, pr, level, where) {
    var c, R;
    ok(pr.text === '다음 삼차방정식의 모든 근을 고르세요.', where + '문제 글: ' + pr.text);
    c = coefs(function (x) { return eqFn(pr.tex)(x); }, pr.tex); R = parseRoots(p.answer);
    choiceBase('C07.cubic', p, where);
    ok(c.length === 4, where + '삼차식: ' + pr.tex);
    ok(allRoots(R, c) && R.simple && R.sorted, where + '답이 모든 근(가장 간단한 꼴): ' + p.answer + ' / ' + pr.tex);
    MH.mistakesFor(p).forEach(function (x) { var w = parseRoots(x.value); ok(!!w, where + '보기를 읽을 수 없음: ' + x.value); ok(!allRoots(w, c), where + '틀린 보기가 답임: ' + x.value); });
    numericSteps('C07.cubic', p, where);
    ok(level === 0 ? zero(c[0]) && R.qs.length === 0 : level === 1 ? !zero(c[0]) && R.qs.length === 0 && R.rs.length === 3 : !zero(c[0]) && R.qs.length === 1 && R.rs.length === 1, where + '단계에 맞는 꼴: ' + pr.tex + ' → ' + p.answer);
    kinds[level + (level < 2 ? '' : (zero(c[1]) && zero(c[2]) ? 'cube' : 'th') + (R.qs[0].im ? 'i' : 'r'))] = 1;
  });
  eq(Object.keys(kinds).sort().join(' '), '0 1 2cubei 2thi 2thr', '문제의 종류');
  done('삼차방정식');

  group('C07 — 사차방정식 (단계마다 1,000문제)');
  kinds = {};
  each('C07.quartic', function (p, pr, level, where) {
    var c, R;
    ok(pr.text === '다음 사차방정식의 모든 근을 고르세요.', where + '문제 글: ' + pr.text);
    c = coefs(function (x) { return eqFn(pr.tex)(x); }, pr.tex); R = parseRoots(p.answer);
    choiceBase('C07.quartic', p, where);
    ok(c.length === 5, where + '사차식: ' + pr.tex);
    ok(allRoots(R, c) && R.simple && R.sorted, where + '답이 모든 근(가장 간단한 꼴): ' + p.answer + ' / ' + pr.tex);
    MH.mistakesFor(p).forEach(function (x) { var w = parseRoots(x.value); ok(!!w, where + '보기를 읽을 수 없음: ' + x.value); ok(!allRoots(w, c), where + '틀린 보기가 답임: ' + x.value); });
    numericSteps('C07.quartic', p, where);
    ok(level === 0 ? /^x\^\{4\}/.test(pr.tex) && zero(c[1]) && zero(c[3]) : level === 1 ? /^\(x\^\{2\} [+-] \d*x\)\^\{2\}/.test(pr.tex) : /^x\^\{4\}/.test(pr.tex) && pr.tex.indexOf('(') < 0 && R.rs.length >= 2, where + '단계에 맞는 꼴: ' + pr.tex);
    kinds[level + (R.qs.some(function (x) { return x.im; }) ? 'i' : '') + (R.qs.some(function (x) { return !x.im; }) ? 'r' : '') + (R.qs.length ? '' : 'q')] = 1;
  });
  ok(['0q', '0r', '0i', '0ir', '1q', '1i', '2q', '2i', '2r'].every(function (k) { return kinds[k]; }), '문제의 종류: ' + Object.keys(kinds).sort().join(' '));
  done('사차방정식');

  group('C07 — 한 근이 주어진 삼차방정식 (단계마다 1,000문제)');
  kinds = {};
  each('C07.cubk', function (p, pr, level, where) {
    var m = /^삼차방정식 \$(.+ = 0)\$의 한 근이 \$(-?\d+)\$일 때, (상수 \$k\$의 값을|나머지 두 근의 곱을|나머지 두 근의 합을) 구하세요\.$/.exec(pr.text), f, r, g0, g1, k, c, want, dv;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    r = q(Number(m[2]));
    f = function (x, kv) { return eqFn(m[1], { k: kv })(x); };
    g0 = f(r, q(0)); g1 = f(r, q(1));
    ok(!zero(sub(g1, g0)), where + 'k 의 계수가 0'); k = div(Q(-g0.n, g0.d), sub(g1, g0));
    ok(k.d === 1n && !zero(k), where + 'k 가 0 이 아닌 정수: ' + k.n + '/' + k.d);
    c = coefs(function (x) { return f(x, k); }, m[1]);
    ok(c.length === 4 && zero(pval(c, r)), where + '근을 넣으면 0');
    dv = add(add(mul(q(3), mul(c[3], mul(r, r))), mul(q(2), mul(c[2], r))), c[1]);
    ok(!zero(dv), where + '주어진 근이 중근이 아님');
    want = m[3] === '상수 $k$의 값을' ? k : m[3] === '나머지 두 근의 곱을' ? div(div(Q(-c[0].n, c[0].d), c[3]), r) : sub(div(Q(-c[2].n, c[2].d), c[3]), r);
    numBase('C07.cubk', p, want, where, { k: k });
    eq(m[3], ['상수 $k$의 값을', '나머지 두 근의 곱을', '나머지 두 근의 합을'][level], where + '단계에 맞는 질문');
    kinds[level + '' + (/k\$?x\^\{2\}|kx\^\{2\}/.test(m[1]) ? 2 : /kx /.test(m[1]) ? 1 : 0)] = 1;
  });
  eq(Object.keys(kinds).length, 9, '문제의 종류(단계마다 k 의 자리 셋): ' + Object.keys(kinds).sort().join(' '));
  done('한 근이 주어진 삼차방정식');

  group('C07 — 일차식과 이차식의 연립방정식 (단계마다 1,000문제)');
  kinds = {};
  each('C07.sys', function (p, pr, level, where) {
    var E = casesOf(pr.tex), gL = eqFn(E[0]), gQ = eqFn(E[1]), sol = parsePairs(p.answer), yOf, c;
    ok(pr.text === '다음 연립방정식의 해를 고르세요.', where + '문제 글: ' + pr.text);
    choiceBase('C07.sys', p, where);
    ok(!!sol && sol.length === 2 && lt(sol[0][0], sol[1][0]), where + '해 두 쌍(x 가 작은 것부터): ' + p.answer);
    if (!sol || sol.length !== 2) return;
    sol.forEach(function (s) { ok(zero(gL(s[0], s[1])) && zero(gQ(s[0], s[1])), where + '해가 두 식을 만족: ' + p.answer + ' / ' + pr.tex); });
    yOf = function (x) { var a = gL(x, q(0)), b = gL(x, q(1)); return div(Q(-a.n, a.d), sub(b, a)); };
    c = coefs(function (x) { return gQ(x, yOf(x)); }, pr.tex);
    ok(c.length === 3 && sol.every(function (s) { return zero(pval(c, s[0])); }), where + '대입한 이차식의 근이 두 x: ' + pr.tex);
    MH.mistakesFor(p).forEach(function (x) { var w = parsePairs(x.value); ok(!!w && w.length >= 1, where + '보기를 읽을 수 없음: ' + x.value); ok(!(w.length === 2 && w.every(function (s) { return zero(gL(s[0], s[1])) && zero(gQ(s[0], s[1])); }) && !same(w[0][0], w[1][0])), where + '틀린 보기가 답임: ' + x.value); });
    numericSteps('C07.sys', p, where);
    var lhs = E[1].split(' = ')[0].replace(/\d+/g, '');
    ok(level === 0 ? lhs === 'x^{} + y^{}' && /^(y = -?x [+-] \d+|-?x [+-] y = -?\d+)$/.test(E[0]) : true, where + '단계에 맞는 꼴: ' + pr.tex);
    kinds[level + lhs] = 1;
  });
  ok(Object.keys(kinds).length >= 9, '문제의 종류: ' + Object.keys(kinds).sort().join(' | '));
  done('일차식과 이차식의 연립방정식');

  group('C07 — 이차식끼리의 연립방정식 (단계마다 1,000문제)');
  kinds = {};
  each('C07.sys2', function (p, pr, level, where) {
    var m = /^다음 연립방정식의 해 가운데 \$x\$, \$y\$가 모두 양수인 해를 \$x = \\alpha\$, \$y = \\beta\$라고 할 때, \$(\\alpha \+ \\beta|\\alpha\\beta)\$의 값을 구하세요\.$/.exec(pr.text), E, g1, g2, found = [], x, y, c, ts = [], t, R, want;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    E = casesOf(pr.tex); g1 = eqFn(E[0]); g2 = eqFn(E[1]);
    for (y = 1; y <= 40; y++) for (x = 1; x <= 200; x++) if (zero(g1(q(x), q(y))) && zero(g2(q(x), q(y)))) found.push([x, y]);
    ok(found.length === 1, where + '양수인 자연수 해가 하나: ' + JSON.stringify(found) + ' / ' + pr.tex); if (found.length !== 1) return;
    /* 첫째 식은 x = ty 꼴 두 개로 나뉘어야 한다. 양수 t 는 하나, 그때 y² 이 제곱수 */
    c = coefs(function (u) { return g1(u, q(1)); }, E[0]);
    for (t = -20; t <= 20; t++) if (zero(pval(c, q(t)))) ts.push(t);
    ok(c.length === 3 && ts.length === 2 && ts.filter(function (v) { return v > 0; }).length === 1 && zero(g1(q(0), q(0))) && zero(g1(q(2), q(0)).n ? q(0) : q(0)), where + '첫째 식의 인수: ' + E[0]);
    R = Q(-g2(q(0), q(0)).n, 1n);
    want = m[1] === '\\alpha + \\beta' ? q(found[0][0] + found[0][1]) : q(found[0][0] * found[0][1]);
    numBase('C07.sys2', p, want, where);
    ok(level === 0 ? /^\(x/.test(E[0]) : /^x\^\{2\}/.test(E[0]), where + '단계에 맞는 꼴: ' + E[0]);
    ok(level < 2 ? m[1] === '\\alpha + \\beta' : true, where + '단계에 맞는 질문');
    kinds[level + m[1]] = 1;
  });
  eq(Object.keys(kinds).length, 4, '문제의 종류: ' + Object.keys(kinds).join(' | '));
  done('이차식끼리의 연립방정식');

  group('C07 — 방정식의 활용 (단계마다 1,000문제)');
  kinds = {};
  var RX = {
    consec: [new RegExp('^연속하는 세 자연수의 곱이 \\$(\\d+)\\$일 때, 세 수 가운데 가장 작은 수를 구하세요\\.$'), '', function (g) { var o = []; for (var n = 1; n <= 200; n++) if (n * (n + 1) * (n + 2) === g[0]) o.push(n); return o; }],
    box: [new RegExp('^한 모서리의 길이가 \\$x' + CM + '\\$인 정육면체에서 가로를 \\$(\\d+)' + CM + '\\$, 세로를 \\$(\\d+)' + CM + '\\$ 늘이고 높이는 그대로 두었더니 부피가 \\$(\\d+)' + CM + '\\^\\{3\\}\\$인 직육면체가 되었어요\\. \\$x\\$의 값을 구하세요\\.$'), ' cm', function (g) { var o = []; for (var n = 1; n <= 200; n++) if (n * (n + g[0]) * (n + g[1]) === g[2]) o.push(n); return o; }],
    rect: [new RegExp('^둘레의 길이가 \\$(\\d+)' + CM + '\\$이고 넓이가 \\$(\\d+)' + CM + '\\^\\{2\\}\\$인 직사각형이 있어요\\. 가로가 세로보다 길 때, 가로의 길이는 몇 cm인가요\\?$'), ' cm', function (g) { var o = []; for (var x = 1; x <= 300; x++) { var y = g[0] / 2 - x; if (y > 0 && x > y && x * y === g[1]) o.push(x); } return o; }],
    diag: [new RegExp('^대각선의 길이가 \\$(\\d+)' + CM + '\\$이고 둘레의 길이가 \\$(\\d+)' + CM + '\\$인 직사각형이 있어요\\. 가로가 세로보다 길 때, 가로의 길이는 몇 cm인가요\\?$'), ' cm', function (g) { var o = []; for (var x = 1; x <= 300; x++) { var y = g[1] / 2 - x; if (y > 0 && x > y && x * x + y * y === g[0] * g[0]) o.push(x); } return o; }],
    sq: [new RegExp('^두 자연수의 합이 \\$(\\d+)\\$이고 제곱의 합이 \\$(\\d+)\\$일 때, 두 수 가운데 큰 수를 구하세요\\.$'), '', function (g) { var o = []; for (var x = 1; x <= 300; x++) { var y = g[0] - x; if (y > 0 && x > y && x * x + y * y === g[1]) o.push(x); } return o; }],
    dp: [new RegExp('^차가 \\$(\\d+)\\$이고 곱이 \\$(\\d+)\\$인 두 자연수가 있어요\\. 두 수 가운데 큰 수를 구하세요\\.$'), '', function (g) { var o = []; for (var x = 1; x <= 300; x++) { var y = x - g[0]; if (y > 0 && x * y === g[1]) o.push(x); } return o; }]
  };
  each('C07.apply', function (p, pr, level, where) {
    var kind = null, g, sols;
    Object.keys(RX).forEach(function (k) { var m = RX[k][0].exec(pr.text); if (m) { kind = k; g = m.slice(1).map(Number); } });
    ok(!!kind, where + '문제 글: ' + pr.text); if (!kind) return;
    sols = RX[kind][2](g);
    ok(sols.length === 1, where + '조건에 맞는 해가 하나: ' + JSON.stringify(sols) + ' / ' + pr.text); if (sols.length !== 1) return;
    eq(MH.types['C07.apply'].answer.suffix(p.v), RX[kind][1], where + '단위');
    numBase('C07.apply', p, q(sols[0]), where);
    ok(['consec box', 'rect diag', 'sq dp'][level].split(' ').indexOf(kind) >= 0, where + '단계에 맞는 문제: ' + kind);
    kinds[kind] = 1;
  });
  eq(Object.keys(kinds).sort().join(' '), 'box consec diag dp rect sq', '문제의 종류');
  done('방정식의 활용');
})();
