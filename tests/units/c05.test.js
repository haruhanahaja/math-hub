/* C05 이차방정식 — 단원 전용 검사.
   화면에 보이는 식을 여기서 따로 읽어 답을 확인한다. 단원 파일의 계산과 무관하다.
   · 방정식은 x 에 0, 1, −1, 2 를 넣은 값으로 계수 a, b, c 를 거꾸로 구한다(ALG.calc).
   · 해 보기는 글을 읽어 근으로 바꾼 다음, 방정식에 넣어 0 이 되는지 본다. 근은 r + s√w 꼴(w 가 음수이면 허근)로 정확히 계산한다.
   · 두 근으로 만든 식은 근을 직접 구해 그 식에 넣어 계산한다(근과 계수의 관계를 쓰지 않는다).
   · 판별식 조건은 k 에 여러 정수를 넣어 판별식의 부호를 직접 보고, 고른 범위와 맞는지 본다. */
(function () {
  'use strict';
  var N = 1000, Q = ALG.Q, calc = ALG.calc, noJosa = ALG.noJosa, isInt = Number.isInteger;
  var q = function (n, d) { return Q(BigInt(n), BigInt(d === undefined ? 1 : d)); };
  var add = function (a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }, sub = function (a, b) { return Q(a.n * b.d - b.n * a.d, a.d * b.d); };
  var mul = function (a, b) { return Q(a.n * b.n, a.d * b.d); }, div = function (a, b) { return Q(a.n * b.d, a.d * b.n); };
  var same = function (a, b) { return a.n === b.n && a.d === b.d; }, zero = function (a) { return a.n === 0n; };
  var isqrt = function (n) { if (n < 0n) return null; var s = 0n; while (s * s < n) s++; return s * s === n ? s : null; };
  var bgcd = function (a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { var t = a % b; a = b; b = t; } return a; };
  var sqfree = function (n) { for (var i = 2n; i * i <= n; i++) if (n % (i * i) === 0n) return false; return true; };
  /* ── r + s√w (w 는 정수, 음수이면 허근) ── */
  var E = function (r, s) { return { r: r, s: s || q(0) }; };
  var eadd = function (x, y) { return E(add(x.r, y.r), add(x.s, y.s)); }, esub = function (x, y) { return E(sub(x.r, y.r), sub(x.s, y.s)); };
  var emul = function (x, y, w) { return E(add(mul(x.r, y.r), mul(mul(x.s, y.s), Q(w, 1n))), add(mul(x.r, y.s), mul(x.s, y.r))); };
  var ediv = function (x, y, w) { var den = sub(mul(y.r, y.r), mul(mul(y.s, y.s), Q(w, 1n))), t = emul(x, E(y.r, Q(-y.s.n, y.s.d)), w); return E(div(t.r, den), div(t.s, den)); };
  /** x 가 a x² + b x + c = 0 의 근인가 */
  var isRoot = function (x, w, cf) { var v = eadd(eadd(emul(E(cf.a), emul(x, x, w), w), emul(E(cf.b), x, w)), E(cf.c)); return zero(v.r) && zero(v.s); };
  /** 방정식 글(왼쪽 = 오른쪽)의 계수. env 에 k 를 넣을 수 있다 */
  var coef = function (tex, env) {
    var sides = tex.split(' = '), f, f0, f1, fm, a, b, c, at;
    if (sides.length !== 2) throw new Error('등식이 아님 ' + tex);
    at = function (x) { var e = {}; Object.keys(env || {}).forEach(function (k) { e[k] = env[k]; }); e.x = q(x); return sub(calc(sides[0], e), calc(sides[1], e)); };
    f0 = at(0); f1 = at(1); fm = at(-1);
    c = f0; b = div(sub(f1, fm), q(2)); a = sub(div(add(f1, fm), q(2)), c);
    if (!same(at(2), add(add(mul(a, q(4)), mul(b, q(2))), c)) || !same(at(3), add(add(mul(a, q(9)), mul(b, q(3))), c))) throw new Error('이차식이 아님 ' + tex);
    return { a: a, b: b, c: c, D: sub(mul(b, b), mul(q(4), mul(a, c))) };
  };
  /** 해 보기를 읽는다 → { roots: [r + s√w …], w, full: 근이 두 개(또는 중근)인가, simple: 가장 간단한 꼴인가 } */
  var RTRE = /^(\d*)(?:\\sqrt\{(\d+)\})?(i?)$/;
  var parseRoots = function (tex) {
    var body, m, d = 1n, M = 0n, R, plus = false, k, n, im, w, rs;
    if (tex.indexOf('x = ') !== 0) return null;
    body = tex.slice(4);
    if (body.indexOf(' \\text{ 또는 } x = ') >= 0) return { roots: body.split(' \\text{ 또는 } x = ').map(function (t) { return E(calc(t)); }), w: 1n, full: true, simple: true };
    if (/ \\text\{ \(중근\)\}$/.test(body)) return { roots: [E(calc(body.replace(' \\text{ (중근)}', '')))], w: 1n, full: true, dbl: true, simple: true };
    if (!/\\pm|\\sqrt|i/.test(body)) return { roots: [E(calc(body))], w: 1n, full: false, simple: true };
    if ((m = /^\\pm \\dfrac\{(.+)\}\{(\d+)\}$/.exec(body))) { R = m[1]; d = BigInt(m[2]); }
    else {
      if ((m = /^\\dfrac\{(.+)\}\{(\d+)\}$/.exec(body))) { body = m[1]; d = BigInt(m[2]); }
      if ((m = /^\\pm (.+)$/.exec(body))) R = m[1];
      else if ((m = /^(-?\d+) \\pm (.+)$/.exec(body))) { M = BigInt(m[1]); R = m[2]; }
      else if ((m = /^(-?\d+) \+ (.+)$/.exec(body))) { M = BigInt(m[1]); R = m[2]; plus = true; }
      else { R = body; plus = true; }
    }
    m = RTRE.exec(R); if (!m || m[0] === '') return null;
    k = m[1] ? BigInt(m[1]) : 1n; n = m[2] ? BigInt(m[2]) : 1n; im = m[3] === 'i';
    if ((m[1] === '1' && (m[2] || m[3])) || m[2] === '1' || d === 0n) return null;
    if (n === 1n && !im) { rs = [E(Q(M + k, d)), E(Q(M - k, d))]; w = 1n; }
    else { w = im ? -n : n; rs = [E(Q(M, d), Q(k, d)), E(Q(M, d), Q(-k, d))]; }
    return { roots: plus ? rs.slice(0, 1) : rs, w: w, full: !plus, simple: sqfree(n) && bgcd(bgcd(M, k), d) === 1n && d >= 1n && (d !== 1n || !/\\dfrac/.test(tex)) };
  };
  /** 해 보기가 방정식의 해 전체인가 */
  var solvesAll = function (pr, cf) {
    if (!pr || !pr.full) return false;
    if (!pr.roots.every(function (x) { return isRoot(x, pr.w, cf); })) return false;
    if (pr.dbl) return zero(cf.D);
    return pr.roots.length === 2 && !(same(pr.roots[0].r, pr.roots[1].r) && same(pr.roots[0].s, pr.roots[1].s));
  };
  /** 두 근을 직접 구한다: 판별식이 제곱수이면 유리수, 아니면 r ± s√D */
  var rootsOf = function (cf) {
    var D = cf.D, t, two = mul(q(2), cf.a), base = div(Q(-cf.b.n, cf.b.d), two);
    if (D.d !== 1n) { /* 분모가 있으면 정수로 맞춘다: D = n/d → √D = √(n d)/d */ t = { n: D.n * D.d, d: D.d }; }
    else t = { n: D.n, d: 1n };
    var s = isqrt(t.n), half = div(Q(1n, t.d), two);
    if (s !== null) return { w: 1n, x: [E(add(base, mul(Q(s, 1n), half))), E(sub(base, mul(Q(s, 1n), half)))] };
    return { w: t.n, x: [E(base, half), E(base, Q(-half.n, half.d))] };
  };
  /** α, β 가 든 식을 r + s√w 로 계산한다 */
  var fev = function (tex, env, w) {
    var s = tex.replace(/\\left|\\right/g, '').replace(/\\alpha/g, 'A').replace(/\\beta/g, 'B').replace(/\\dfrac/g, 'F').replace(/\\times/g, '*').replace(/\\div/g, '/').replace(/\s/g, ''), i = 0;
    if (/\\/.test(s)) throw new Error('모르는 명령 ' + tex);
    var brace = function () { if (s[i] !== '{') throw new Error('{ ' + tex); i++; var x = expr(); if (s[i] !== '}') throw new Error('} ' + tex); i++; return x; };
    var atom = function () {
      var c = s[i] || '', m, x;
      if (c === '(') { i++; x = expr(); if (s[i] !== ')') throw new Error('괄호 ' + tex); i++; return x; }
      if ((m = /^\d+/.exec(s.slice(i)))) { i += m[0].length; return E(q(Number(m[0]))); }
      if (c === 'A' || c === 'B') { i++; return env[c]; }
      if (c === 'F') { i++; x = brace(); return ediv(x, brace(), w); }
      throw new Error('읽을 수 없음 ' + tex + ' @' + i);
    };
    var power = function () { var x = atom(), m, y, k; if (s[i] !== '^') return x; m = /^\^\{(\d+)\}/.exec(s.slice(i)); i += m[0].length; y = E(q(1)); for (k = 0; k < Number(m[1]); k++) y = emul(y, x, w); return y; };
    var glued = function () { var x = power(); while (i < s.length && /[0-9AB(F]/.test(s[i])) x = emul(x, power(), w); return x; };
    var unary = function () { if (s[i] === '-') { i++; return esub(E(q(0)), unary()); } return glued(); };
    var term = function () { var x = unary(), op; while (s[i] === '*' || s[i] === '/') { op = s[i++]; x = op === '*' ? emul(x, unary(), w) : ediv(x, unary(), w); } return x; };
    var expr = function () { var x = term(), op; while (s[i] === '+' || s[i] === '-') { op = s[i++]; x = op === '+' ? eadd(x, term()) : esub(x, term()); } return x; };
    var out = expr();
    if (i !== s.length) throw new Error('읽다 만 식 ' + tex);
    return out;
  };
  /** 수 하나: 정수, p ± k√n, p ± ki, N / (p ± ki) → { e: r + s√w, w } */
  var numOf = function (t) {
    var m;
    if (/^-?\d+$/.test(t)) return { e: E(q(Number(t))), w: 1n };
    if ((m = /^(-?\d+) ([+-]) (\d*)\\sqrt\{(\d+)\}$/.exec(t))) return { e: E(q(Number(m[1])), q((m[2] === '-' ? -1 : 1) * Number(m[3] || 1))), w: BigInt(m[4]) };
    if ((m = /^(-?\d+) ([+-]) (\d*)i$/.exec(t))) return { e: E(q(Number(m[1])), q((m[2] === '-' ? -1 : 1) * Number(m[3] || 1))), w: -1n };
    if ((m = /^\\dfrac\{(\d+)\}\{(.+)\}$/.exec(t))) { var d = numOf(m[2]); return { e: ediv(E(q(Number(m[1]))), d.e, -1n), w: -1n }; }
    throw new Error('수를 읽을 수 없음 ' + t);
  };
  var rv = function (x) { return x.d === undefined ? q(x.n) : q(x.n, x.d); };   /* 키패드 답 → 분수 */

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
  var numericSteps = function (id, p, where, env) {
    MH.types[id].steps(p.v).forEach(function (s) {
      s.tex.split(',\\quad ').forEach(function (part) {
        var v;
        if (part.indexOf(' = ') < 0) return;
        try { v = part.split(' = ').map(function (x) { return calc(x, env || {}); }); } catch (e) { return; }
        ok(v.every(function (x) { return same(x, v[0]); }), where + '풀이의 줄: ' + part);
      });
    });
  };
  var choiceBase = function (id, p, where, n) {
    var opts = MH.optionsOf(p), steps = MH.types[id].steps(p.v);
    ok(opts.length === (n || 4) && opts.every(function (o, i) { return opts.indexOf(o) === i && o.length <= 40; }) && opts.indexOf(p.answer) >= 0 && MH.mistakesFor(p).length === (n || 4) - 1, where + '보기: ' + opts.join(' | '));
    if (p.seed <= 60) { eq(J(p, p.answer), 'correct:-', where + '정답 판정'); MH.mistakesFor(p).forEach(function (x) { eq(J(p, x.value), 'wrong:' + x.id, where + '틀린 보기 판정'); }); }
    detailed(id, p, where);
    /* 근의 종류(낱말 보기)는 풀이의 마지막 줄이 판별식의 부호(D > 0 …)다 */
    if (/[가-힣]/.test(p.answer)) ok(/^D [<>=] 0$/.test(steps[steps.length - 1].tex), where + '풀이의 마지막 줄');
    else eq(steps[steps.length - 1].tex, p.answer, where + '풀이의 마지막 줄');
    return opts;
  };
  var numBase = function (id, p, want, where, env) {
    var def = MH.types[id], kind = MH.kinds[def.answer.kind], a = rv(p.answer), steps = def.steps(p.v), lastTex = steps[steps.length - 1].tex.split(' = ').pop();
    ok(!!want && same(a, want), where + '답: ' + JSON.stringify(p.answer) + ' ≠ ' + (want && want.n + '/' + want.d));
    MH.mistakesFor(p).forEach(function (x) { var w = rv(x.value); ok(!same(w, a) && !(a.n !== 0n && same(w, Q(-a.n, a.d))), where + '실수 값: ' + x.id); });
    ok(MH.mistakesFor(p).length >= 1, where + '실수가 하나는 있어야 함');
    if (p.seed <= 60) { eq(J(p, kind.raw(p.answer, def.answer)), 'correct:-', where + '정답 판정'); MH.mistakesFor(p).forEach(function (x) { eq(J(p, kind.raw(x.value, def.answer)), 'wrong:' + x.id, where + '실수 값 판정'); }); }
    detailed(id, p, where);
    ok(same(calc(lastTex), a), where + '풀이의 마지막 줄: ' + steps[steps.length - 1].tex);
    numericSteps(id, p, where, env);
  };
  var kinds;

  group('C05 — 검사 도구 자체 검사');
  var cf0 = coef('x^{2} - 2x + 5 = 0');
  ok(same(cf0.a, q(1)) && same(cf0.b, q(-2)) && same(cf0.c, q(5)) && same(cf0.D, q(-16)), '계수 읽기');
  ok(solvesAll(parseRoots('x = 1 \\pm 2i'), cf0) && !solvesAll(parseRoots('x = -1 \\pm 2i'), cf0) && !solvesAll(parseRoots('x = 1 + 2i'), cf0), '허근 확인');
  ok(solvesAll(parseRoots('x = \\dfrac{-1 \\pm \\sqrt{7}i}{4}'), coef('2x^{2} + x + 1 = 0')) && solvesAll(parseRoots('x = 2 \\text{ 또는 } x = 3'), coef('x(x - 5) = -6')), '분수 꼴 · 유리수 근');
  ok(parseRoots('x = \\pm \\sqrt{8}i').simple === false && parseRoots('x = \\pm 2\\sqrt{2}i').simple === true && parseRoots('x = \\dfrac{2 \\pm 4i}{2}').simple === false, '가장 간단한 꼴');
  ok(same(fev('\\alpha^{2} + \\beta^{2}', { A: E(q(1), q(1)), B: E(q(1), q(-1)) }, -1n).r, q(0)), '식 계산: (1+i)² + (1−i)² = 0');
  ok(same(numOf('\\dfrac{10}{3 + i}').e.r, q(3)) && same(numOf('\\dfrac{10}{3 + i}').e.s, q(-1)), '복소수 나눗셈');
  done('도구');

  group('C05 — 허근 구하기 (단계마다 1,000문제)');
  kinds = {};
  each('C05.imag', function (p, pr, level, where) {
    var cf = coef(pr.tex), opts, ans = parseRoots(p.answer);
    eq(pr.text, '다음 이차방정식을 푸세요.', where + '문제 글');
    opts = choiceBase('C05.imag', p, where);
    ok(cf.D.n < 0n, where + '판별식이 음수: ' + pr.tex);
    ok(!!ans && ans.full && ans.simple && ans.w < 0n && solvesAll(ans, cf), where + '답이 해 전체이고 가장 간단한 꼴: ' + p.answer + ' / ' + pr.tex);
    MH.mistakesFor(p).forEach(function (x) {
      var w = parseRoots(x.value);
      ok(!!w, where + '보기를 읽을 수 없음: ' + x.value);
      if (x.id === 'not-reduced') ok(solvesAll(w, cf) && !w.simple, where + '덜 정리한 보기는 값이 같아야: ' + x.value);
      else ok(!solvesAll(w, cf), where + '틀린 보기가 해 전체임: ' + x.value);
    });
    ok(level === 0 ? zero(cf.b) || /^\(x [+-] \d+\)\^\{2\} = -\d+$/.test(pr.tex) : level === 1 ? same(cf.a, q(1)) && !zero(cf.b) : !same(cf.a, q(1)) && !zero(cf.b), where + '단계에 맞는 꼴: ' + pr.tex);
    kinds[level + (level > 0 ? '' : /^\(/.test(pr.tex) ? 'shift' : /^\d/.test(pr.tex) ? 'coef' : / = 0$/.test(pr.tex) && level === 0 ? 'eq' : level === 0 ? 'pure' : '') + (/dfrac/.test(p.answer) ? '/' : '')] = 1;
  });
  eq(Object.keys(kinds).sort().join(' '), '0coef 0eq 0pure 0shift 1 1/ 2/', '문제의 종류');
  done('허근 구하기');

  group('C05 — 근의 판별 (단계마다 1,000문제)');
  kinds = {};
  each('C05.kind', function (p, pr, level, where) {
    var cf = coef(pr.tex), cls = cf.D.n > 0n ? '서로 다른 두 실근' : cf.D.n === 0n ? '중근' : '서로 다른 두 허근', opts, dl;
    eq(pr.text, '다음 이차방정식의 근을 판별하세요.', where + '문제 글');
    opts = choiceBase('C05.kind', p, where, 3);
    eq(opts.join(' | '), '서로 다른 두 실근 | 중근 | 서로 다른 두 허근', where + '보기는 늘 같은 차례');
    eq(p.answer, cls, where + '근의 종류: ' + pr.tex);
    dl = MH.types['C05.kind'].steps(p.v).filter(function (s) { return /^D = /.test(s.tex); })[0];
    ok(!!dl && dl.tex.slice(4).split(' = ').every(function (x) { return same(calc(x), cf.D); }), where + '판별식 계산: ' + (dl && dl.tex));
    ok(level === 2 ? !/ = 0$/.test(pr.tex) : / = 0$/.test(pr.tex) && (level === 0) === same(cf.a, q(1)), where + '단계에 맞는 꼴: ' + pr.tex);
    kinds[level + p.answer.slice(-2)] = 1;
  });
  eq(Object.keys(kinds).sort().join(' '), '0실근 0중근 0허근 1실근 1중근 1허근 2실근 2중근 2허근', '문제의 종류');
  done('근의 판별');

  group('C05 — 중근을 가질 조건 (단계마다 1,000문제)');
  each('C05.double', function (p, pr, level, where) {
    var m = /^이차방정식 \$(.+)\$이 중근을 가질 때, 상수 \$k\$의 값을 구하세요\.$/.exec(pr.text), k = rv(p.answer), cf, cf1;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    cf = coef(m[1], { k: k }); cf1 = coef(m[1], { k: add(k, q(1)) });
    ok(!zero(cf.a) && zero(cf.D), where + 'k 를 넣으면 판별식이 0: ' + m[1] + ', k = ' + p.answer.n);
    ok(!zero(cf1.D), where + 'k 가 하나뿐이어야 함');
    numBase('C05.double', p, k, where, { k: k, D: q(0) });
    ok(level === 0 ? /^x\^\{2\} [+-] \d+x [+-] k/.test(m[1]) || /^x\^\{2\} [+-] \d+x \+ k = 0$/.test(m[1]) : level === 1 ? /^kx\^\{2\}/.test(m[1]) : /2\(k [+-] \d\)x \+ k\^\{2\}/.test(m[1]), where + '단계에 맞는 꼴: ' + m[1]);
  });
  done('중근을 가질 조건');

  group('C05 — 실근 · 허근을 가질 조건 (단계마다 1,000문제)');
  kinds = {};
  each('C05.range', function (p, pr, level, where) {
    var m = /^이차방정식 \$(.+)\$이 (서로 다른 두 실근|실근|서로 다른 두 허근)을 가질 때, 실수 \$k\$의 값의 범위를 고르세요\.$/.exec(pr.text), test, holds, c, opts;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    test = function (t, kv) {
      var r = /^k (<|>|\\leq|\\geq) (-?\d+)$/.exec(t), x = kv - Number(r[2]);
      return r[1] === '<' ? x < 0 : r[1] === '>' ? x > 0 : r[1] === '\\leq' ? x <= 0 : x >= 0;
    };
    holds = function (kv) { var cf = coef(m[1], { k: q(kv) }), s = cf.D.n; ok(same(cf.a, q(1)), where + 'x² 의 계수'); return m[2] === '실근' ? s >= 0n : m[2] === '서로 다른 두 실근' ? s > 0n : s < 0n; };
    opts = choiceBase('C05.range', p, where);
    ok(opts.every(function (o) { return /^k (<|>|\\leq|\\geq) -?\d+$/.test(o); }), where + '보기 꼴: ' + opts.join(' | '));
    c = Number(/(-?\d+)$/.exec(p.answer)[1]);
    for (var kv = c - 4; kv <= c + 4; kv++) ok(holds(kv) === test(p.answer, kv), where + 'k = ' + kv + ' 에서 범위가 맞지 않음: ' + p.answer + ' / ' + m[1]);
    MH.mistakesFor(p).forEach(function (x) {
      var bad = false, c2 = Number(/(-?\d+)$/.exec(x.value)[1]);
      for (var kv = Math.min(c, c2) - 3; kv <= Math.max(c, c2) + 3; kv++) if (holds(kv) !== test(x.value, kv)) bad = true;
      ok(bad, where + '틀린 보기가 맞는 범위임: ' + x.value);
    });
    ok(level === 0 ? /^x\^\{2\} [+-] \d+x [+-] k = 0$/.test(m[1]) : level === 1 ? /^x\^\{2\} [+-] \d+x [+-] \d?k [+-] \d+ = 0$/.test(m[1]) : /2\(k [+-] \d\)x \+ k\^\{2\}/.test(m[1]), where + '단계에 맞는 꼴: ' + m[1]);
    kinds[level + m[2].slice(-2) + (/leq|geq/.test(p.answer) ? '=' : '')] = 1;
  });
  eq(Object.keys(kinds).sort().join(' '), '0실근 0실근= 0허근 1실근 1실근= 1허근 2실근 2실근= 2허근', '문제의 종류');
  done('실근 · 허근을 가질 조건');

  /** 두 근으로 만든 식의 값: 근을 직접 구해 식에 넣는다 */
  var symWant = function (pr, where) {
    var m = /^이차방정식 \$(.+)\$의 두 근을 \$\\alpha\$, \$\\beta\$라고 할 때, 다음 식의 값을 구하세요\.$/.exec(pr.text), cf, rt, v1, v2;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return null;
    cf = coef(m[1]); rt = rootsOf(cf);
    ok(rt.x.every(function (x) { return isRoot(x, rt.w, cf); }), where + '직접 구한 근이 방정식을 만족');
    v1 = fev(pr.tex, { A: rt.x[0], B: rt.x[1] }, rt.w); v2 = fev(pr.tex, { A: rt.x[1], B: rt.x[0] }, rt.w);
    ok(zero(v1.s) && same(v1.r, v2.r), where + '식의 값이 실수이고 α, β 를 바꿔도 같음: ' + pr.tex);
    return { v: v1.r, cf: cf };
  };
  group('C05 — 두 근의 합과 곱 (단계마다 1,000문제)');
  kinds = {};
  each('C05.sumprod', function (p, pr, level, where) {
    var w = symWant(pr, where); if (!w) return;
    numBase('C05.sumprod', p, w.v, where);
    ok(level === 0 ? same(w.cf.a, q(1)) && /^\\alpha( \+ \\beta|\\beta)$/.test(pr.tex) : level === 1 ? !same(w.cf.a, q(1)) && /^\\alpha( \+ \\beta|\\beta)$/.test(pr.tex) : !/^\\alpha( \+ \\beta|\\beta)$/.test(pr.tex), where + '단계에 맞는 꼴: ' + pr.tex);
    kinds[level + (/^\(/.test(pr.tex) ? 'shift' : / [+-] \\alpha\\beta$/.test(pr.tex) ? 'mix' : /\+/.test(pr.tex) ? 'sum' : 'prod') + (p.answer.d > 1 ? '/' : '')] = 1;
  });
  eq(Object.keys(kinds).sort().join(' '), '0prod 0sum 1prod 1prod/ 1sum 1sum/ 2mix 2mix/ 2shift 2shift/', '문제의 종류');
  done('두 근의 합과 곱');

  group('C05 — 두 근으로 만든 식의 값 (단계마다 1,000문제)');
  kinds = {};
  each('C05.sym', function (p, pr, level, where) {
    var w = symWant(pr, where); if (!w) return;
    numBase('C05.sym', p, w.v, where);
    ok(level < 2 ? same(w.cf.a, q(1)) : !same(w.cf.a, q(1)), where + '단계에 맞는 계수');
    kinds[level + pr.tex] = 1;
  });
  eq(Object.keys(kinds).length, 9, '식의 종류(단계마다 셋)');
  done('두 근으로 만든 식의 값');

  group('C05 — 두 수를 근으로 하는 이차방정식 (단계마다 1,000문제)');
  kinds = {};
  each('C05.make', function (p, pr, level, where) {
    var m = /^두 수 \$(.+)\$, \$(.+)\$(을|를) 근으로 하고 \$x\^\{2\}\$의 계수가 1인 이차방정식을 고르세요\.$/.exec(pr.text), A, B, w, cf;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    A = numOf(m[1]); B = numOf(m[2]); w = A.w !== 1n ? A.w : B.w;
    choiceBase('C05.make', p, where);
    cf = coef(p.answer);
    ok(same(cf.a, q(1)) && isRoot(A.e, w, cf) && isRoot(B.e, w, cf), where + '두 수가 답의 근: ' + p.answer);
    ok(!same(A.e.r, B.e.r) || !same(A.e.s, B.e.s), where + '두 수가 서로 다름');
    MH.mistakesFor(p).forEach(function (x) { var c2 = coef(x.value); ok(!(same(c2.a, q(1)) && isRoot(A.e, w, c2) && isRoot(B.e, w, c2)), where + '틀린 보기도 두 수를 근으로 가짐: ' + x.value); });
    numericSteps('C05.make', p, where);
    ok(level === 0 ? A.w === 1n && B.w === 1n : level === 1 ? A.w > 1n : A.w === -1n, where + '단계에 맞는 수: ' + pr.text);
    kinds[level] = 1;
  });
  eq(Object.keys(kinds).sort().join(' '), '0 1 2', '문제의 종류');
  done('두 수를 근으로 하는 이차방정식');

  group('C05 — 한 근이 주어진 이차방정식 (단계마다 1,000문제)');
  kinds = {};
  each('C05.conjroot', function (p, pr, level, where) {
    var m = /^(실수|유리수) \$a\$, \$b\$에 대하여 이차방정식 \$x\^\{2\} \+ ax \+ b = 0\$의 한 근이 \$(.+)\$일 때, \$(a|b|a \+ b)\$의 값을 구하세요\.$/.exec(pr.text), R, a, b, want, cf;
    ok(!!m, where + '문제 글: ' + pr.text); if (!m) return;
    R = numOf(m[2]);
    ok(!zero(R.e.s) && (m[1] === '실수') === (R.w === -1n), where + '근이 허수(실수 계수) 또는 무리수(유리수 계수): ' + m[2]);
    /* x 에 근을 넣으면 √w 가 붙은 부분과 안 붙은 부분이 각각 0 이 된다 → a, b */
    a = div(Q(-2n * R.e.r.n * R.e.s.n, R.e.r.d * R.e.s.d), Q(R.e.s.n, R.e.s.d));
    b = sub(sub(q(0), add(mul(R.e.r, R.e.r), mul(mul(R.e.s, R.e.s), Q(R.w, 1n)))), mul(a, R.e.r));
    cf = { a: q(1), b: a, c: b };
    ok(isRoot(R.e, R.w, cf) && isRoot(E(R.e.r, Q(-R.e.s.n, R.e.s.d)), R.w, cf), where + '구한 a, b 로 두 근이 모두 맞음');
    want = m[3] === 'a' ? a : m[3] === 'b' ? b : add(a, b);
    numBase('C05.conjroot', p, want, where);
    ok(level === 0 ? R.w === -1n && !/dfrac/.test(m[2]) && m[3] !== 'a + b' : level === 1 ? R.w > 1n && m[3] !== 'a + b' : /dfrac/.test(m[2]) || m[3] === 'a + b', where + '단계에 맞는 꼴: ' + pr.text);
    kinds[level + (/dfrac/.test(m[2]) ? 'q' : R.w === -1n ? 'i' : 'r') + m[3].replace(/ /g, '')] = 1;
  });
  eq(Object.keys(kinds).sort().join(' '), '0ia 0ib 1ra 1rb 2ia+b 2qa 2qb 2ra+b', '문제의 종류');
  done('한 근이 주어진 이차방정식');

  group('C05 — 개념 카드');
  ok(MH.concepts.C05 && MH.concepts.C05.length === 6, '개념 카드는 6장');
  done('개념 카드');
})();
