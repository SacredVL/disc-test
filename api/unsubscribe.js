// /api/unsubscribe?t=TOKEN
// GET  -> страница с кнопкой подтверждения (почтовые сканеры ходят по ссылкам, поэтому сразу не отписываем)
// POST -> отписка: отменяем запланированные письма серии и ставим контакту unsubscribed: true.
//         Сюда же приходит отписка в один клик из Gmail и Apple Mail (заголовок List-Unsubscribe-Post).
import { CONFIG, typoHtml } from '../lib/content.js';
import { env } from './_lib/config.js';
import { createResend } from './_lib/resend.js';
import { verifyToken } from './_lib/token.js';

export default async function handler(req, res) {
  const cfg = env();
  const url = new URL(req.url, 'http://x');
  const token = url.searchParams.get('t') || '';
  const data = verifyToken(token, cfg.secret);

  if (!data) return page(res, 400, 'Посилання не працює', 'Схоже, посилання пошкоджене. Відкрийте його ще раз з останнього листа.');

  if (req.method === 'GET') {
    return page(res, 200, 'Відписатися від листів?', `Більше не надсилатимемо листів на <b>${esc(data.email)}</b>.`, `
      <form method="POST" action="?t=${encodeURIComponent(token)}" style="margin-top:26px">
        <button type="submit" style="height:54px;padding:0 28px;border:0;border-radius:14px;background:#1A2130;color:#fff;font:inherit;font-weight:550;font-size:17px;cursor:pointer">Відписатися</button>
      </form>`);
  }

  if (req.method !== 'POST') return page(res, 405, 'Метод не підтримується', '');

  if (cfg.apiKey) {
    const resend = createResend(cfg.apiKey);
    await Promise.allSettled(data.ids.map((id) => resend.cancelEmail(id)));
    try {
      await resend.updateContact(data.email, { unsubscribed: true });
    } catch (e) {
      console.error('unsubscribe error', e.status, e.message);
    }
  }

  const isOneClick = String((req.body && req.body['List-Unsubscribe']) || '') === 'One-Click';
  if (isOneClick) return res.status(200).send('ok');
  return page(res, 200, 'Ви відписалися', 'Більше листів не буде. Якщо передумаєте, пройдіть тест ще раз і залиште пошту.');
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function page(res, status, title, text, extra = '') {
  res.status(status).setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)} | ${esc(CONFIG.brand)}</title>
<link href="https://fonts.googleapis.com/css2?family=Geologica:wght@300..800&display=swap" rel="stylesheet"></head>
<body style="margin:0;font-family:Geologica,system-ui,sans-serif;font-weight:350;color:#1A2130;background:#fff">
<div style="min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box">
<div style="max-width:460px;text-align:center">
<svg width="44" height="44" viewBox="0 0 32 32" aria-hidden="true" style="margin-bottom:22px"><path d="M16 16V2A14 14 0 0 0 2 16Z" fill="#C8452D"/><path d="M16 16V2a14 14 0 0 1 14 14Z" fill="#E0A21B"/><path d="M16 16h14a14 14 0 0 1-14 14Z" fill="#3E8E63"/><path d="M16 16v14A14 14 0 0 1 2 16Z" fill="#2F64A8"/></svg>
<h1 style="font-size:34px;font-weight:650;letter-spacing:-0.03em;line-height:1.1;margin:0 0 14px">${typoHtml(esc(title))}</h1>
<p style="color:#465062;font-size:17px;line-height:1.55;margin:0">${typoHtml(text)}</p>${extra}
<p style="margin-top:30px;font-size:15px"><a href="../../" style="color:#6B7484">На головну</a></p>
</div></div></body></html>`);
}
