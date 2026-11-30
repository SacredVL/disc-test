// Генерирует HTML всех трёх писем для примера результата: node scripts/preview-emails.js [код]
// Код результата: баллы D.I.S.C, например 7.5.-6.-6. Файлы появятся в папке email-previews/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildResult, decodeResult } from '../lib/content.js';
import { emailResult, emailManage, emailOthers } from '../api/_lib/emails.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out = path.join(root, 'email-previews');
fs.mkdirSync(out, { recursive: true });

const code = process.argv[2] || '7.5.-6.-6';
const s = decodeResult(code);
if (!s) throw new Error('Неверный код результата');
const r = buildResult(s);
const site = 'https://your-project.vercel.app';
const ctx = { r, name: 'Анна', resultUrl: `${site}/?r=${r.code}`, siteUrl: site, unsubUrl: `${site}/api/unsubscribe?t=example` };

const mails = [
  ['1-result', emailResult({ ...ctx, nextLabel: 'через два дня' })],
  ['2-management', emailManage({ ...ctx, nextLabel: 'через три дня' })],
  ['3-other-styles', emailOthers(ctx)],
];
for (const [name, m] of mails) {
  fs.writeFileSync(path.join(out, `${name}.html`), m.html);
  fs.writeFileSync(path.join(out, `${name}.txt`), m.text);
  console.log(`${name}.html  |  ${m.subject}`);
}
console.log(`Результат: ${r.letters}, ${r.name}`, r.scores);
