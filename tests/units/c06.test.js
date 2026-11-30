/* C06 이차방정식과 이차함수 — 단원 전용 검사.
   화면에 보이는 식을 여기서 따로 읽어 답을 확인한다. 단원 파일의 계산과 무관하다.
   · 함수 y = (식) 은 x 에 0, 1, −1 을 넣은 값으로 계수 a, b, c 를 거꾸로 구한다(ALG.calc). x = 2, 3 에서 이차식인지 다시 본다.
   · x좌표 보기는 글을 읽어 수(r + s√w)로 바꾼 다음 식에 넣어 0 이 되는지 본다.
   · 직선과의 위치 관계는 (포물선) − (직선) 의 계수를 같은 방법으로 구해 판별식의 부호를 본다. 직선이 ax + by + c = 0 꼴이면 y 를 풀어서 쓴다.
   · k 가 든 조건은 k 에 여러 정수를 넣어 판별식의 부호를 직접 보고, 고른 보기와 맞는지 본다.
   · 최댓값 · 최솟값은 꼭짓점 −b/2a 와 범위의 양 끝에서 함숫값을 직접 계산하고, 활용 문제는 정수를 차례로 넣어 가장 크거나 작은 값을 찾는다. */
(function () {
  'use strict';
  var N = 1000, Q = ALG.Q, calc = ALG.calc, noJosa = ALG.noJosa;
  var q = function (n, d) { return Q(BigInt(n), BigInt(d === undefined ? 1 : d)); };
  var add = function (a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }, sub = function (a, b) { return Q(a.n * b.d - b.n * a.d, a.d * b.d); };
  var mul = function (a, b) { return Q(a.n * b.n, a.d * b.d); }, div = function (a, b) { return Q(a.n * b.d, a.d * b.n); };
  var same = function (a, b) { return a.n === b.n && a.d === b.d; }, zero = function (a) { return a.n === 0n; };
  var lt = function (a, b) { return a.n * b.d < b.n * a.d; };
  var sqfree = function (n) { for (var i = 2n; i * i <= n; i++) if (n % (i * i) === 0n) return false; return true; };
  /* ── r + s√w ── */
  var E = function (r, s) { return { r: r, s: s || q(0) }; };
  var eadd = function (x, y) { return E(add(x.r, y.r), add(x.s, y.s)); };
  var emul = function (x, y, w) { return E(add(mul(x.r, y.r), mul(mul(x.s, y.s), Q(w, 1n))), add(mul(x.r, y.s), mul(x.s, y.r))); };
  var isRoot = function (x, w, cf) { var v = eadd(eadd(emul(E(cf.a), emul(x, x, w), w), emul(E(cf.b), x, w)), E(cf.c)); return zero(v.r) && zero(v.s); };
  /** x 의 함수 f 의 이차식 계수. f(x) 는 분수를 돌려준다 */
  var coefOf = function (f, where) {
    var f0 = f(q(0)), f1 = f(q(1)), fm = f(q(-1)), c = f0, b = div(sub(f1, fm), q(2)), a = sub(div(add(f1, fm), q(2)), c);
    var at = function (x) { return add(add(mul(a, mul(x, x)), mul(b, x)), c); };
    if (!same(f(q(2)), at(q(2))) || !same(f(q(3)), at(q(3)))) throw new Error('이차식이 아님 ' + where);
    return { a: a, b: b, c: c, D: sub(mul(b, b), mul(q(4), mul(a, c))) };
  };
  var env = function (x, extra) { var e = { x: x }; Object.keys(extra || {}).forEach(function (k) { e[k] = extra[k]; }); return e; };
  /** 'y = (식)' 의 오른쪽 식 */
  var rhs = function (t) { if (t.indexOf('y = ') !== 0) throw new Error('y = 꼴이 아님 ' + t); return t.slice(4); };
  var fnCoef = function (t, extra) { var r = rhs(t); return coefOf(function (x) { return calc(r, env(x, extra)); }, t); };
  /** 직선의 x 에서의 y. 'y = …' 이거나 '(x, y 의 일차식) = 0' */
  var lineAt = function (t, x, extra) {
    var L, f0, f1;
    if (t.indexOf('y = ') === 0) return calc(t.slice(4), env(x, extra));
    L = t.split(' = '); if (L.length !== 2 || L[1] !== '0') throw new Error('직선 꼴 ' + t);
    f0 = calc(L[0], env(x, { y: q(0) })); f1 = calc(L[0], env(x, { y: q(1) }));
    return div(Q(-f0.n, f0.d), sub(f1, f0));
  };
  var diffCoef = function (ft, lt2, extra) { var r = rhs(ft); return coefOf(function (x) { return sub(calc(r, env(x, extra)), lineAt(lt2, x, extra)); }, ft + ' / ' + lt2); };
  var cls = function (D) { return D.n > 0n ? 0 : D.n === 0n ? 1 : 2; };
  var XP = ['서로 다른 두 점에서 만난다', '접한다', '만나지 않는다'];
  /** x좌표 보기: 'A,\ B' 또는 'p \pm K\sqrt{n}' → { roots, w, simple } */
  var parseXs = function (t) {
    var m, p, K, n;
    if (t.indexOf(',\\ ') > 0) { m = t.split(',\\ '); if (m.length !== 2) return null; return { roots: m.map(function (x) { return E(calc(x)); }), w: 1n, simple: !/\\sqrt/.test(t), sorted: lt(calc(m[0]), calc(m[1])) }; }
    m = /^(?:(-?\d+) )?\\pm (\d*)\\sqrt\{(\d+)\}$/.exec(t); if (!m) return null;
    p = BigInt(m[1] || 0); K = BigInt(m[2] || 1); n = BigInt(m[3]);
    return { roots: [E(Q(p, 1n), Q(K, 1n)), E(Q(p, 1n), Q(-K, 1n))], w: n, simple: m[2] !== '1' && n > 1n && sqfree(n), sorted: true };
  };
  var solvesAll = function (pr, cf) { return !!pr && pr.roots.length === 2 && pr.roots.every(function (x) { return isRoot(x, pr.w, cf); }) && !(same(pr.roots[0].r, pr.roots[1].r) && same(pr.roots[0].s, pr.roots[1].s)); };
  var rv = function (x) { return q(x.n); };   /* 키패드 답(부호 있는 정수) → 분수 */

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
  /** k 의 조건 보기: 'k = c' 또는 부등식. kv 가 그 조건을 만족하는가 */
  var holdsOpt = function (t, kv) {
    var r = /^k (=|<|>|\\leq|\\geq) (-?\d+)$/.exec(t), x;
    if (!r) throw new Error('k 보기 꼴 ' + t);
    x = kv - Number(r[2]);
    return r[1] === '=' ? x === 0 : r[1] === '<' ? x < 0 : r[1] === '>' ? x > 0 : r[1] === '\\leq' ? x <= 0 : x >= 0;
  };
  var COND = { '서로 다른 두 점에서 만날': function (s) { return s > 0n; }, '접할': function (s) { return s === 0n; }, '만나지 않을': function (s) { return s < 0n; }, '만날': function (s) { return s >= 0n; } };
  /** k 조건 문제 공통: D(kv) 의 부호가 조건과 맞는 k 와, 보기가 말하는 k 가 c ± 5 안에서 모두 같아야 한다 */
  var condCheck = function (id, p, cond, ask, Dk, where) {
    var c, opts = choiceBase(id, p, where), touch = cond === '접할';
    eq(ask, touch ? '상수 $k$의 값을' : '실수 $k$의 값의 범위를', where + '묻는 말');
    ok(opts.every(function (o) { return touch ? /^k = -?\d+$/.test(o) : /^k (<|>|\\leq|\\geq) -?\d+$/.test(o); }), where + '보기 꼴: ' + opts.join(' | '));
    c = Number(/(-?\d+)$/.exec(p.answer)[1]);
    for (var kv = c - 5; kv <= c + 5; kv++) { var D = Dk(kv); ok(!zero(D.a) && COND[cond](D.D.n) === holdsOpt(p.answer, kv), where + 'k = ' + kv + ' 에서 답이 맞지 않음: ' + p.answer); }
    MH.mistakesFor(p).forEach(function (x) {
      var bad = false, c2 = Number(/(-?\d+)$/.exec(x.value)[1]);
      for (var kv = Math.min(c, c2) - 3; kv <= Math.max(c, c2) + 3; kv++) if (COND[cond](Dk(kv).D.n) !== holdsOpt(x.value, kv)) bad = true;
      ok(bad, where + '틀린 보기가 맞는 조건임: ' + x.value);
    });
    numericSteps(id, p, where, touch ? { k: q(c), D: q(0) } : {});
  };
  var kinds;

  group('C06 — 검사 도구 자체 검사');
  var cf0 = fnCoef('y = -2(x - 1)^{2} + 8');
  ok(same(cf0.a, q(-2)) && same(cf0.b, q(4)) && same(cf0.c, q(6)) && same(cf0.D, q(64)), '표준형 계수 읽기');
  ok(solvesAll(parseXs('-1,\\ 3'), cf0) && !solvesAll(parseXs('1,\\ 3'), cf0) && solvesAll(parseXs('1 \\pm \\sqrt{3}'), fnCoef('y = x^{2} - 2x - 2')) && !solvesAll(parseXs('-1 \\pm \\sqrt{3}'), fnCoef('y = x^{2} - 2x - 2')), 'x좌표 확인');
  ok(same(lineAt('2x - y + 1 = 0', q(3)), q(7)) && same(lineAt('y = -x + k', q(2), { k: q(5) }), q(3)), '직선 읽기');
  ok(cls(diffCoef('y = x^{2} - 1', 'y = 2x - 2').D) === 1 && cls(diffCoef('y = x^{2}', 'x - y - 1 = 0').D) === 2, '포물선 − 직선의 판별식');
  ok(holdsOpt('k \\geq -3', -3) && !holdsOpt('k > -3', -3) && holdsOpt('k = 4', 4), '조건 보기 읽기');
  done('도구');

  group('C06 — x축과 만나는 점 (단계마다 1,000문제)');
  kinds = {};
  each('C06.xint', function (p, pr, level, where) {
    var m = /^이차함수 \$(y = .+)\$의 그래프가 \$x\$축과 만나는 두 점의 \$x\$좌표를 고르세요\.$/.exec(pr.text), cf, ans;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    cf = fnCoef(m[1]); ans = parseXs(p.answer);
    choiceBase('C06.xint', p, where);
    ok(cf.D.n > 0n, where + '판별식이 양수: ' + m[1]);
    ok(solvesAll(ans, cf) && ans.simple && ans.sorted, where + '답이 두 x좌표(가장 간단한 꼴): ' + p.answer + ' / ' + m[1]);
    MH.mistakesFor(p).forEach(function (x) { var w = parseXs(x.value); ok(!!w, where + '보기를 읽을 수 없음: ' + x.value); ok(!solvesAll(w, cf), where + '틀린 보기가 답임: ' + x.value); });
    numericSteps('C06.xint', p, where);
    var lead1 = same(cf.a, q(1)) || same(cf.a, q(-1));
    ok(level === 0 ? lead1 && !/dfrac|sqrt/.test(p.answer) : level === 1 ? !lead1 && /dfrac/.test(p.answer) : lead1 && /sqrt/.test(p.answer), where + '단계에 맞는 꼴: ' + m[1] + ' → ' + p.answer);
    kinds[level + (cf.a.n > 0n ? '+' : '-')] = 1;
  });
  eq(Object.keys(kinds).sort().join(' '), '0+ 0- 1+ 1- 2+ 2-', '문제의 종류');
  done('x축과 만나는 점');

  group('C06 — x축과의 위치 관계 (단계마다 1,000문제)');
  kinds = {};
  each('C06.xpos', function (p, pr, level, where) {
    var m = /^이차함수 \$(y = .+)\$의 그래프와 \$x\$축의 위치 관계를 고르세요\.$/.exec(pr.text), cf, opts;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    cf = fnCoef(m[1]);
    opts = choiceBase('C06.xpos', p, where, 3);
    eq(opts.join(' | '), XP.join(' | '), where + '보기는 늘 같은 차례');
    eq(p.answer, XP[cls(cf.D)], where + '위치 관계: ' + m[1]);
    if (level < 2) { var dl = MH.types['C06.xpos'].steps(p.v).filter(function (s) { return /^D = /.test(s.tex); })[0]; ok(!!dl && dl.tex.slice(4).split(' = ').every(function (x) { return same(calc(x), cf.D); }), where + '판별식 계산'); }
    ok(level === 2 ? /\)\^\{2\}/.test(m[1]) : !/\(/.test(m[1]) && (level === 0) === same(cf.a, q(1)), where + '단계에 맞는 꼴: ' + m[1]);
    kinds[level + p.answer] = 1;
  });
  eq(Object.keys(kinds).length, 9, '문제의 종류(단계마다 세 가지)');
  done('x축과의 위치 관계');

  group('C06 — x축과의 위치 관계와 k (단계마다 1,000문제)');
  kinds = {};
  each('C06.xcond', function (p, pr, level, where) {
    var m = /^이차함수 \$(y = .+)\$의 그래프가 \$x\$축과 (서로 다른 두 점에서 만날|접할|만나지 않을|만날) 때, (상수 \$k\$의 값을|실수 \$k\$의 값의 범위를) 고르세요\.$/.exec(pr.text), cf;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    condCheck('C06.xcond', p, m[2], m[3], function (kv) { return fnCoef(m[1], { k: q(kv) }); }, where);
    cf = fnCoef(m[1], { k: q(0) });
    ok(level < 2 ? same(cf.a, q(1)) : !same(cf.a, q(1)), where + '단계에 맞는 계수: ' + m[1]);
    kinds[level + m[2]] = 1;
  });
  eq(Object.keys(kinds).length, 12, '문제의 종류(단계마다 조건 넷)');
  done('x축과의 위치 관계와 k');

  group('C06 — 직선과의 위치 관계 (단계마다 1,000문제)');
  kinds = {};
  each('C06.linepos', function (p, pr, level, where) {
    var m = /^이차함수 \$(y = .+)\$의 그래프와 직선 \$(.+)\$의 위치 관계를 고르세요\.$/.exec(pr.text), cf, alone, opts;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    cf = diffCoef(m[1], m[2]); alone = cls(fnCoef(m[1]).D);
    opts = choiceBase('C06.linepos', p, where, 3);
    eq(opts.join(' | '), XP.join(' | '), where + '보기는 늘 같은 차례');
    eq(p.answer, XP[cls(cf.D)], where + '위치 관계: ' + m[1] + ' / ' + m[2]);
    MH.mistakesFor(p).forEach(function (x) { if (/^포물선의 식만/.test(x.explain)) eq(x.value, XP[alone], where + '포물선만 판별한 보기'); });
    numericSteps('C06.linepos', p, where);
    ok(level === 2 ? / = 0$/.test(m[2]) : /^y = /.test(m[2]) && (level === 0) === same(fnCoef(m[1]).a, q(1)), where + '단계에 맞는 꼴: ' + m[2]);
    kinds[level + p.answer] = 1;
  });
  eq(Object.keys(kinds).length, 9, '문제의 종류(단계마다 세 가지)');
  done('직선과의 위치 관계');

  group('C06 — 직선과의 위치 관계와 k (단계마다 1,000문제)');
  kinds = {};
  each('C06.lcond', function (p, pr, level, where) {
    var m = /^이차함수 \$(y = .+)\$의 그래프와 직선 \$(y = .+)\$(이|가) (서로 다른 두 점에서 만날|접할|만나지 않을|만날) 때, (상수 \$k\$의 값을|실수 \$k\$의 값의 범위를) 고르세요\.$/.exec(pr.text), cf;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    condCheck('C06.lcond', p, m[4], m[5], function (kv) { return diffCoef(m[1], m[2], { k: q(kv) }); }, where);
    cf = fnCoef(m[1], { k: q(0) });
    ok(level === 0 ? /k$/.test(m[2]) && same(cf.a, q(1)) : level === 1 ? /k$/.test(m[1]) && same(cf.a, q(1)) : /k$/.test(m[2]) && !same(cf.a, q(1)), where + '단계에 맞는 꼴: ' + m[1] + ' / ' + m[2]);
    kinds[level + m[4]] = 1;
  });
  eq(Object.keys(kinds).length, 12, '문제의 종류(단계마다 조건 넷)');
  done('직선과의 위치 관계와 k');

  /** 꼭짓점 (x0, y0) */
  var vertexOf = function (cf) { var x0 = div(Q(-cf.b.n, cf.b.d), mul(q(2), cf.a)); return { x: x0, y: add(add(mul(cf.a, mul(x0, x0)), mul(cf.b, x0)), cf.c) }; };
  var fval = function (cf, x) { return add(add(mul(cf.a, mul(x, x)), mul(cf.b, x)), cf.c); };
  group('C06 — 최댓값과 최솟값 (단계마다 1,000문제)');
  kinds = {};
  each('C06.minmax', function (p, pr, level, where) {
    var m = /^이차함수 \$(y = .+)\$(?:의 (최댓값|최솟값)을 구하세요|에서 (최댓값|최솟값)을 가질 때의 \$x\$의 값을 구하세요)\.$/.exec(pr.text), cf, v, word, d;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    cf = fnCoef(m[1]); v = vertexOf(cf); word = m[2] || m[3];
    eq(word, cf.a.n > 0n ? '최솟값' : '최댓값', where + '볼록한 방향과 묻는 값');
    for (d = 1; d <= 4; d++) ok(cf.a.n > 0n ? lt(v.y, fval(cf, add(v.x, q(d)))) : lt(fval(cf, add(v.x, q(d))), v.y), where + '꼭짓점이 가장 낮거나 높은 점');
    numBase('C06.minmax', p, m[2] ? v.y : v.x, where);
    ok(level === 0 ? /\)\^\{2\}/.test(m[1]) : !/\(/.test(m[1]) && (level === 1) === (same(cf.a, q(1)) || same(cf.a, q(-1))), where + '단계에 맞는 꼴: ' + m[1]);
    kinds[level + (m[2] ? 'v' : 'x') + (cf.a.n > 0n ? '+' : '-')] = 1;
  });
  eq(Object.keys(kinds).length, 12, '문제의 종류(단계마다 값 · x 와 방향)');
  done('최댓값과 최솟값');

  group('C06 — 제한된 범위에서의 최대 · 최소 (단계마다 1,000문제)');
  kinds = {};
  each('C06.interval', function (p, pr, level, where) {
    var m = /^\$(-?\d+) \\leq x \\leq (-?\d+)\$에서 이차함수 \$(y = .+)\$의 (최댓값|최솟값)을 구하세요\.$/.exec(pr.text), cf, lo, hi, v, inside, cands, want;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    lo = q(Number(m[1])); hi = q(Number(m[2])); cf = fnCoef(m[3]); v = vertexOf(cf);
    ok(lt(lo, hi), where + '범위');
    inside = lt(lo, v.x) && lt(v.x, hi);
    ok(!same(v.x, lo) && !same(v.x, hi), where + '꼭짓점이 범위의 끝에 있지 않음');
    cands = [fval(cf, lo), fval(cf, hi)].concat(inside ? [v.y] : []);
    want = cands.reduce(function (s, x) { return (m[4] === '최댓값' ? lt(s, x) : lt(x, s)) ? x : s; });
    numBase('C06.interval', p, want, where);
    /* 표준형: 괄호 제곱이 있거나, 꼭짓점의 x좌표가 0이라 y = ax² + q 꼴 */
    var stdLike = /\)\^\{2\}/.test(m[3]) || /^y = -?\d*x\^\{2\} [+-] \d+$/.test(m[3]);
    ok(level === 0 ? inside && stdLike : level === 1 ? !inside && stdLike : !/\(/.test(m[3]), where + '단계에 맞는 꼴: ' + pr.text);
    kinds[level + (inside ? 'in' : 'out') + m[4]] = 1;
  });
  eq(Object.keys(kinds).sort().join(' '), '0in최댓값 0in최솟값 1out최댓값 1out최솟값 2in최댓값 2in최솟값 2out최댓값 2out최솟값', '문제의 종류');
  done('제한된 범위에서의 최대 · 최소');

  group('C06 — 최대 · 최소의 활용 (단계마다 1,000문제)');
  kinds = {};
  /** 정수 x 를 lo..hi 에서 차례로 넣어 가장 크거나(max) 작은 값 */
  var scan = function (f, lo, hi, max) { var best = null, x, y; for (x = lo; x <= hi; x++) { y = f(x); if (best === null || (max ? y > best : y < best)) best = y; } return best; };
  each('C06.apply', function (p, pr, level, where) {
    var t = pr.text, m, want, unit = MH.types['C06.apply'].answer.suffix(p.v), s, L, f;
    if ((m = /^합이 \$(\d+)\$인 두 수가 있어요\. 두 수의 곱의 최댓값을 구하세요\.$/.exec(t))) { s = Number(m[1]); want = scan(function (x) { return x * (s - x); }, -s, 2 * s, true); kinds[level + 'prod'] = 1; eq(unit, '', where + '단위'); }
    else if ((m = /^합이 \$(\d+)\$인 두 수가 있어요\. 두 수의 제곱의 합의 최솟값을 구하세요\.$/.exec(t))) { s = Number(m[1]); want = scan(function (x) { return x * x + (s - x) * (s - x); }, -s, 2 * s, false); kinds[level + 'sqsum'] = 1; eq(unit, '', where + '단위'); }
    else if ((m = /^차가 \$(\d+)\$인 두 수가 있어요\. 두 수의 곱의 최솟값을 구하세요\.$/.exec(t))) { s = Number(m[1]); want = scan(function (x) { return x * (x + s); }, -2 * s, s, false); kinds[level + 'diff'] = 1; eq(unit, '', where + '단위'); }
    else if ((m = /^둘레의 길이가 \$(\d+)\\,\\mathrm\{m\}\$인 직사각형 모양의 (꽃밭|텃밭|화단)을 만들려고 해요\. \2의 넓이의 최댓값은 몇 \$\\mathrm\{m\}\^\{2\}\$인가요\?$/.exec(t))) { L = Number(m[1]); want = scan(function (x) { return x * (L / 2 - x); }, 1, L / 2 - 1, true); kinds[level + 'rect'] = 1; eq(unit, ' m²', where + '단위'); }
    else if ((m = /^길이가 \$(\d+)\\,\\mathrm\{m\}\$인 철망으로 직사각형 모양의 울타리를 만들려고 해요\. 한쪽은 벽이라서 나머지 세 변에만 철망을 쳐요\. 울타리 안의 넓이의 최댓값은 몇 \$\\mathrm\{m\}\^\{2\}\$인가요\?$/.exec(t))) { L = Number(m[1]); want = scan(function (x) { return x * (L - 2 * x); }, 1, L / 2 - 1, true); kinds[level + 'fence'] = 1; eq(unit, ' m²', where + '단위'); }
    else if ((m = /\$(h = -5t\^\{2\} \+ \d+t(?: \+ \d+)?)\$(?:이에요|예요)\. 공이 가장 높이 올라갔을 때의 높이는 몇 m인가요\?$/.exec(t))) {
      f = m[1].slice(4); want = scan(function (x) { return Number(calc(f, { t: q(x) }).n); }, 0, 10, true); kinds[level + 'ball' + (/ \+ \d+$/.test(m[1]) ? '+' : '')] = 1; eq(unit, ' m', where + '단위');
      ok(/ \+ \d+$/.test(m[1]) === /^높이가 \$\d+\\,\\mathrm\{m\}\$인 건물/.test(t), where + '건물 높이와 식의 상수항');
      if (/ \+ \d+$/.test(m[1])) eq(/^높이가 \$(\d+)/.exec(t)[1], /(\d+)$/.exec(m[1])[1], where + '건물 높이가 식의 상수항');
    } else { ok(false, where + '문제 글을 읽을 수 없음: ' + t); return; }
    numBase('C06.apply', p, q(want), where);
  });
  eq(Object.keys(kinds).sort().join(' '), '0diff 0prod 0sqsum 1fence 1rect 2ball 2ball+', '문제의 종류');
  done('최대 · 최소의 활용');

  group('C06 — 개념 카드');
  ok(MH.concepts.C06 && MH.concepts.C06.length === 6, '개념 카드는 6장');
  done('개념 카드');
})();
