// Проверка контента и подсчёта: node scripts/check.js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ITEMS, N, STYLE_ORDER, STYLES, score, encodeResult, decodeResult, buildResult } from '../lib/content.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.error('FAIL', msg); } };

ok(N === 24, 'должно быть 24 блока');
for (const it of ITEMS) {
  ok(new Set(it.options.map((o) => o.style)).size === 4, `блок ${it.id + 1}: по одной фразе на стиль`);
  ok(it.options.every((o) => o.text && o.text.length < 60), `блок ${it.id + 1}: пустая или слишком длинная фраза`);
}
for (const k of STYLE_ORDER) {
  const counts = [0, 0, 0, 0];
  ITEMS.forEach((it) => counts[it.options.findIndex((o) => o.style === k)]++);
  ok(counts.every((c) => c === 6), `стиль ${k} стоит на каждой позиции по 6 раз: ${counts}`);
  for (const f of ['name', 'title', 'tagline', 'desc', 'short', 'motivators', 'drains', 'stress', 'practice', 'recognize', 'opposite']) ok(STYLES[k][f], `STYLES.${k}.${f}`);
}

// Случайные ответы: сумма баллов 0, код читается обратно, результат строится
const keys = {};
for (let t = 0; t < 20000; t++) {
  const ans = ITEMS.map(() => {
    const m = STYLE_ORDER[Math.floor(Math.random() * 4)];
    const rest = STYLE_ORDER.filter((k) => k !== m);
    return { m, l: rest[Math.floor(Math.random() * 3)] };
  });
  const s = score(ans);
  ok(STYLE_ORDER.reduce((a, k) => a + s[k], 0) === 0, 'сумма баллов 0');
  const d = decodeResult(encodeResult(s));
  ok(d && STYLE_ORDER.every((k) => d[k] === s[k]), 'код результата читается обратно');
  const r = buildResult(d);
  ok(r.name && r.desc && Math.hypot(r.point.x, r.point.y) <= 0.861, 'результат и точка на круге');
  keys[r.key] = (keys[r.key] || 0) + 1;
}
['1.1.1.1', '25.-25.0.0', 'abc', '1.2.3', '20.20.-20.-20'].forEach((c) => ok(!decodeResult(c), `код ${c} должен отклоняться`));

// Длинных тире быть не должно нигде
const files = ['index.html', 'lib/content.js', 'api/subscribe.js', 'api/unsubscribe.js', 'api/_lib/emails.js', 'README.md'];
for (const f of files) {
  const p = path.join(root, f);
  if (fs.existsSync(p)) ok(!/[—–]/.test(fs.readFileSync(p, 'utf8')), `${f}: найдено длинное тире`);
}

console.log('Варианты результата на случайных ответах:', keys);
console.log(fail ? `Ошибок: ${fail}` : 'Всё в порядке');
process.exit(fail ? 1 : 0);
