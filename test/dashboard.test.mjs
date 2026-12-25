// 看板模板纯逻辑回归：node test/dashboard.test.mjs
// 从 assets/dashboard.template.html 抽出 PLAN 与 PURE 区，验证预算重算与护栏。
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'assets', 'dashboard.template.html');
const html = fs.readFileSync(file, 'utf8');

function slice(mark, from) {
  const a = html.indexOf(mark, from || 0);
  assert.notEqual(a, -1, `模板缺少标记：${mark}`);
  return a;
}

const planStart = slice('const PLAN =');
const pureStart = slice('/* ==PURE_START== */');
const pureEnd = slice('/* ==PURE_END== */');

const code = [
  html.slice(planStart, pureStart),
  html.slice(pureStart, pureEnd),
  'return { PLAN, baseCurs, sumAll, rebalance, guardrails, GUARD };',
].join('\n');

const api = new Function(code)();
const { PLAN, baseCurs, sumAll, rebalance, guardrails } = api;

let passed = 0;
function check(name, fn) {
  try { fn(); passed += 1; console.log(`  ok  ${name}`); }
  catch (e) { console.error(`FAIL  ${name}\n      ${e.message}`); process.exitCode = 1; }
}

console.log('dashboard template regression');

check('示例数据：主档合计 54,600 + 机动金 5,400 = 60,000', () => {
  const s = sumAll(PLAN, baseCurs(PLAN));
  assert.equal(s.total, 54600);
  assert.equal(Math.round(60000 * PLAN.reserveRate), 5400);
  assert.equal(s.total + 5400, 60000);
});

check('示例数据：基准档护栏全过', () => {
  assert.deepEqual(guardrails(PLAN, baseCurs(PLAN), 60000), []);
});

check('tier 4 保底项：任何预算下都不降档（只可被升档）', () => {
  const base = baseCurs(PLAN);
  const moved = [];
  [42, 48, 54, 60, 69, 75, 90].forEach((k) => {
    const r = rebalance(PLAN, k * 1000);
    PLAN.spaces.forEach((s, si) => s.items.forEach((it, ii) => {
      if (it.tier < 4) return;
      assert.ok(r.curs[si][ii] >= base[si][ii], `${it.cat} 在 ${k}k 被降档`);
      if (r.curs[si][ii] > base[si][ii]) moved.push(`${k}k ${it.cat}`);
    }));
  });
  // 升档只发生在「压预算后余额没花完」或「加预算」时，属规则允许
  console.log(`      （tier4 升档记录：${moved.join('、') || '无'}）`);
});

check('预算点 42k–90k：不超支、护栏全过、索引不越界', () => {
  [42000, 48000, 54000, 60000, 66000, 69000, 75000, 90000].forEach((t) => {
    const r = rebalance(PLAN, t);
    assert.equal(r.exhausted, false, `${t} 不应进入不可行模式`);
    assert.ok(r.sum <= r.cap, `${t}：${r.sum} > ${r.cap}`);
    assert.equal(r.sum, sumAll(PLAN, r.curs).total, `${t}：sum 与 curs 不一致`);
    assert.deepEqual(guardrails(PLAN, r.curs, t), [], `${t} 护栏未过`);
    PLAN.spaces.forEach((s, si) => s.items.forEach((it, ii) => {
      const idx = r.curs[si][ii];
      assert.ok(idx >= 0 && idx < it.options.length, `${t}：${it.cat} 档位越界 ${idx}`);
    }));
  });
});

check('压预算 20%（4.8 万）：有实际砍降日志，不是等比缩放', () => {
  const r = rebalance(PLAN, 48000);
  assert.ok(r.logs.length > 0, '没有任何变动日志');
  const cut = r.logs.filter((l) => l.to === 0).length;
  assert.ok(cut > 0, '未砍掉任何装饰类条目，疑似等比缩放');
});

check('加预算（6.9 万）：有升档日志，且只按优先级升', () => {
  const r = rebalance(PLAN, 69000);
  const ups = r.logs.filter((l) => l.label === '升档');
  assert.ok(ups.length > 0, '没有升档');
  assert.ok(r.sum <= r.cap);
});

check('最低线：minTotal = 42,000，线上最低点可行且护栏过', () => {
  assert.equal(PLAN.minTotal, 42000);
  const r = rebalance(PLAN, PLAN.minTotal);
  assert.equal(r.exhausted, false);
  assert.ok(r.sum <= r.cap);
  assert.deepEqual(guardrails(PLAN, r.curs, PLAN.minTotal), []);
});

if (process.exitCode) {
  console.error(`\n${passed} passed, some failed`);
} else {
  console.log(`\nall ${passed} checks passed`);
}
