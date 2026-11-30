// Шаблоны трёх писем серии. Таблицы и инлайн-стили, чтобы письма одинаково выглядели в Gmail, Outlook и Apple Mail.
import { CONFIG, STYLES, STYLE_ORDER, OPPOSITE, fmt, intensity, typoHtml } from '../../lib/content.js';

const FONT = "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const INK = '#1A2130';
const INK2 = '#465062';
const MUTED = '#6B7484';
const RULE = '#D8DEE6';
const MIST = '#EEF1F4';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const hello = (name) => (name ? `Вітаємо, ${esc(name)}!` : 'Вітаємо!');

// Логотип: круг DISC из четырёх цветных четвертей (таблица, потому что SVG в Gmail не показывается).
const logo = `<table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-table;vertical-align:-5px;margin-right:9px;"><tr>
  <td style="width:10px;height:10px;background:${STYLES.D.color};border-radius:10px 0 0 0;font-size:1px;line-height:1px;">&nbsp;</td>
  <td style="width:10px;height:10px;background:${STYLES.I.color};border-radius:0 10px 0 0;font-size:1px;line-height:1px;">&nbsp;</td></tr><tr>
  <td style="width:10px;height:10px;background:${STYLES.C.color};border-radius:0 0 0 10px;font-size:1px;line-height:1px;">&nbsp;</td>
  <td style="width:10px;height:10px;background:${STYLES.S.color};border-radius:0 0 10px 0;font-size:1px;line-height:1px;">&nbsp;</td></tr></table>`;

function layout({ preheader, content, unsubUrl, siteUrl }) {
  return typoHtml(`<!DOCTYPE html>
<html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(CONFIG.brand)}</title></head>
<body style="margin:0;padding:0;background:${MIST};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${MIST};">
<tr><td align="center" style="padding:28px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
    <tr><td style="padding:0 6px 16px;font-family:${FONT};font-size:16px;font-weight:700;color:${INK};">${logo}${esc(CONFIG.brand)}</td></tr>
    <tr><td style="background:#ffffff;border-radius:20px;padding:34px 30px;font-family:${FONT};color:${INK2};font-size:16px;line-height:1.55;">
      ${content}
    </td></tr>
    <tr><td style="padding:20px 6px 0;font-family:${FONT};font-size:12px;line-height:1.6;color:${MUTED};">
      Ви отримали цей лист, бо пройшли тест DISC на <a href="${esc(siteUrl)}" style="color:${MUTED};">${esc(siteUrl.replace(/^https?:\/\//, ''))}</a> і залишили пошту.<br>
      <a href="${esc(unsubUrl)}" style="color:${MUTED};">Відписатися</a>
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`);
}

const h1 = (t) => `<h1 style="margin:0 0 6px;font-size:30px;line-height:1.15;color:${INK};font-weight:700;letter-spacing:-0.5px;">${t}</h1>`;
const h2 = (t) => `<h2 style="margin:30px 0 12px;font-size:20px;line-height:1.25;color:${INK};font-weight:700;">${t}</h2>`;
const p = (t, extra = '') => `<p style="margin:0 0 14px;${extra}">${t}</p>`;
const hr = () => `<div style="height:1px;background:${RULE};margin:28px 0 4px;line-height:1px;font-size:1px;">&nbsp;</div>`;
const box = (t, bg = MIST) => `<div style="background:${bg};border-radius:14px;padding:16px 18px;margin:6px 0 14px;">${t}</div>`;
const small = (t) => `<div style="font-size:13px;color:${MUTED};font-weight:700;margin-bottom:4px;">${t}</div>`;
const button = (href, label) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 6px;"><tr><td style="background:${INK};border-radius:12px;">
  <a href="${esc(href)}" style="display:inline-block;padding:15px 26px;font-family:${FONT};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;">${label}</a></td></tr></table>`;
const list = (items, mark, color, bg) => `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 6px;">${items.map((s) => `
  <tr><td valign="top" style="width:34px;padding:2px 0 10px;"><div style="width:24px;height:24px;line-height:24px;border-radius:7px;background:${bg};color:${color};font-weight:700;font-size:14px;text-align:center;">${mark}</div></td>
  <td style="padding:2px 0 10px;color:${INK2};">${s}</td></tr>`).join('')}</table>`;

function letters(r) {
  const ks = r.flat ? STYLE_ORDER : r.letters.split('');
  return `<div style="font-size:64px;line-height:1;font-weight:800;letter-spacing:-2px;margin:0 0 14px;">${ks.map((k) => `<span style="color:${STYLES[k].color};">${k}</span>`).join('')}</div>`;
}

// Расходящаяся полоса: слева минус, справа плюс.
function profileRow(k, v, scale) {
  const st = STYLES[k];
  const w = Math.max(2, Math.round((Math.min(Math.abs(v), scale) / scale) * 100));
  const fill = (dir) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      ${dir === 'left' && w < 100 ? '<td style="font-size:1px;line-height:1px;">&nbsp;</td>' : ''}
      <td width="${w}%" style="height:10px;line-height:10px;font-size:1px;background:${v >= 0 ? st.color : st.soft};border-radius:${dir === 'left' ? '6px 0 0 6px' : '0 6px 6px 0'};">&nbsp;</td>
      ${dir === 'right' && w < 100 ? '<td style="font-size:1px;line-height:1px;">&nbsp;</td>' : ''}
    </tr></table>`;
  const empty = '<div style="height:10px;line-height:10px;font-size:1px;">&nbsp;</div>';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;">
    <tr>
      <td style="font-size:15px;color:${INK};padding-bottom:7px;"><b style="color:${st.color};font-size:17px;">${k}</b>&nbsp; <b>${esc(st.name)}</b> <span style="color:${MUTED};font-size:13px;">${intensity(v)}</span></td>
      <td align="right" style="font-size:16px;font-weight:700;color:${INK};padding-bottom:7px;white-space:nowrap;">${fmt(v)}</td>
    </tr>
    <tr><td colspan="2">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${MIST};border-radius:6px;"><tr>
        <td width="50%" style="border-right:2px solid #A9B2BF;">${v < 0 ? fill('left') : empty}</td>
        <td width="50%">${v > 0 ? fill('right') : empty}</td>
      </tr></table>
    </td></tr>
  </table>`;
}

const textProfile = (r) => STYLE_ORDER.map((k) => `${k} ${STYLES[k].name}: ${fmt(r.scores[k])} (${intensity(r.scores[k])})`);

// ---------- Письмо 1: результат ----------
export function emailResult({ r, name, resultUrl, siteUrl, unsubUrl, nextLabel }) {
  const P = STYLES[r.primary];
  const Q = r.second ? STYLES[r.second] : null;
  const strengths = Q ? [...P.strengths.slice(0, 3), ...Q.strengths.slice(0, 2)] : P.strengths;
  const risks = Q ? [...P.risks.slice(0, 3), ...Q.risks.slice(0, 1)] : P.risks;
  const scale = Math.max(12, ...STYLE_ORDER.map((k) => Math.abs(r.scores[k])));
  const content = `
    ${p(hello(name))}
    ${p('Дякуємо, що пройшли тест DISC. Ось ваш результат, збережіть лист, щоб він був під рукою.')}
    ${hr()}
    <div style="padding-top:22px;">${letters(r)}${h1(esc(r.name))}
    <div style="font-size:16px;color:${INK2};margin-bottom:16px;">${esc(r.tagline)}</div></div>
    ${p(esc(r.desc))}
    ${h2('Ваш профіль')}
    ${p('Що довша смуга праворуч, то сильніше стиль проявляється зараз. Сума балів завжди дорівнює нулю.', `font-size:14px;color:${MUTED};`)}
    ${r.sorted.map((k) => profileRow(k, r.scores[k], scale)).join('')}
    ${h2('Сильні сторони')}
    ${list(strengths.map(esc), '+', STYLES.S.ink, STYLES.S.soft)}
    ${h2('На що звернути увагу')}
    ${list(risks.map(esc), '!', STYLES.D.ink, STYLES.D.soft)}
    ${button(resultUrl, 'Відкрити результат на сайті')}
    ${p(`${cap(nextLabel)} надішлемо другий лист: як ваш стиль проявляється в керівництві, що відбувається під тиском, і одна практика на тиждень.`, `font-size:14px;color:${MUTED};margin-top:18px;`)}`;
  const text = [
    hello(name), '',
    'Дякуємо, що пройшли тест DISC. Ваш результат:', '',
    `${r.letters}: ${r.name}`, r.tagline, '', r.desc, '',
    'ПРОФІЛЬ', ...textProfile(r), '',
    'СИЛЬНІ СТОРОНИ', ...strengths.map((s) => `+ ${s}`), '',
    'НА ЩО ЗВЕРНУТИ УВАГУ', ...risks.map((s) => `! ${s}`), '',
    `Результат на сайті: ${resultUrl}`, '',
    `Відписатися: ${unsubUrl}`,
  ].join('\n');
  return {
    subject: `Ваш результат DISC: ${r.flat ? 'рівний профіль' : `${r.letters}, ${r.name.toLowerCase()}`}`,
    html: layout({ preheader: `${r.tagline}. Профіль за чотирма стилями, сильні сторони та ризики.`, content, unsubUrl, siteUrl }),
    text,
  };
}

// ---------- Письмо 2: стиль управления ----------
export function emailManage({ r, name, resultUrl, siteUrl, unsubUrl, nextLabel }) {
  const P = STYLES[r.primary];
  const Q = r.second ? STYLES[r.second] : null;
  const intro = r.flat
    ? `Як і обіцяли, розбираємо стиль керівництва. Профіль у вас рівний, тому беремо стиль з найвищим балом: <b style="color:${INK};">${esc(P.name.toLowerCase())}</b> (${r.primary}, ${fmt(r.scores[r.primary])}).`
    : `Як і обіцяли, розбираємо, як ваш стиль проявляється в керівництві. Провідний стиль: <b style="color:${INK};">${esc(P.name.toLowerCase())}</b> (${r.primary}, ${fmt(r.scores[r.primary])}).`;
  const content = `
    ${p(hello(name))}
    ${p(intro)}
    ${h2('Як ви керуєте')}
    ${list(P.manager.map(esc), '&#8250;', INK, MIST)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 4px;"><tr>
      <td valign="top" width="50%" style="padding-right:6px;">${box(`${small('Що заряджає')}${esc(cap(P.motivators))}.`)}</td>
      <td valign="top" width="50%" style="padding-left:6px;">${box(`${small('Що виснажує')}${esc(cap(P.drains))}.`)}</td>
    </tr></table>
    ${box(`${small('Під тиском')}${esc(P.stress)}`)}
    ${Q ? p(`Другий виражений стиль, ${esc(Q.name.toLowerCase())} (${r.second}, ${fmt(r.scores[r.second])}), додає до цього ${esc(Q.strengths[0].toLowerCase())} і ${esc(Q.strengths[1].toLowerCase())}.`) : ''}
    ${hr()}
    ${h2('Що розвивати')}
    ${list(P.growth.map(esc), '&#8593;', STYLES.C.ink, STYLES.C.soft)}
    ${box(`<div style="font-size:13px;color:${STYLES.S.ink};font-weight:700;margin-bottom:6px;">Практика на тиждень</div>${esc(P.practice)}`, STYLES.S.soft)}
    ${button(resultUrl, 'Переглянути свій профіль')}
    ${p(`${cap(nextLabel)} надішлемо останній лист серії: як розпізнати людей інших стилів і як ставити їм завдання.`, `font-size:14px;color:${MUTED};margin-top:18px;`)}`;
  const text = [
    hello(name), '',
    intro.replace(/<[^>]+>/g, ''), '',
    'ЯК ВИ КЕРУЄТЕ', ...P.manager.map((s) => `> ${s}`), '',
    `Що заряджає: ${cap(P.motivators)}.`, `Що виснажує: ${cap(P.drains)}.`, `Під тиском: ${P.stress}`, '',
    ...(Q ? [`Другий виражений стиль, ${Q.name.toLowerCase()}, додає ${Q.strengths[0].toLowerCase()} і ${Q.strengths[1].toLowerCase()}.`, ''] : []),
    'ЩО РОЗВИВАТИ', ...P.growth.map((s) => `* ${s}`), '',
    `ПРАКТИКА НА ТИЖДЕНЬ: ${P.practice}`, '',
    `Ваш профіль: ${resultUrl}`, '',
    `Відписатися: ${unsubUrl}`,
  ].join('\n');
  return {
    subject: `Ваш стиль керівництва: ${P.name.toLowerCase()}`,
    html: layout({ preheader: 'Як ви ставите завдання та даєте зворотний зв’язок, що відбувається під тиском, і практика на тиждень.', content, unsubUrl, siteUrl }),
    text,
  };
}

// ---------- Письмо 3: люди других стилей ----------
export function emailOthers({ r, name, resultUrl, siteUrl, unsubUrl }) {
  const P = STYLES[r.primary];
  const oppKey = OPPOSITE[r.primary];
  const order = [...STYLE_ORDER.filter((k) => k !== r.primary), r.primary];
  const styleBlock = (k) => {
    const st = STYLES[k];
    const mine = k === r.primary;
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px;"><tr>
      <td style="width:4px;background:${st.color};border-radius:4px;font-size:1px;">&nbsp;</td>
      <td style="padding:2px 0 4px 16px;">
        <div style="font-size:17px;font-weight:700;color:${INK};margin-bottom:4px;"><span style="color:${st.color};">${k}</span>&nbsp; ${esc(st.name)}${mine ? ` <span style="font-size:13px;font-weight:600;color:${MUTED};">ваш провідний стиль</span>` : ''}</div>
        <div style="font-size:15px;color:${INK2};margin-bottom:8px;"><b style="color:${INK};">Як розпізнати:</b> ${esc(st.recognize)}</div>
        <div style="font-size:15px;color:${INK2};"><b style="color:${INK};">Як працювати:</b> ${esc(st.workWith.slice(0, 3).map((s) => s.charAt(0).toLowerCase() + s.slice(1)).join('; '))}.</div>
      </td></tr></table>`;
  };
  const content = `
    ${p(hello(name))}
    ${p('Останній лист серії. У будь-якій команді трапляються всі чотири стилі, і більшість непорозумінь між людьми виникає не через характер, а через різний темп і фокус. Ось як розпізнати кожен стиль і знайти до нього підхід.')}
    ${h2('Чотири стилі в команді')}
    ${order.map(styleBlock).join('')}
    ${hr()}
    ${h2(`З ким вам найважче: стиль ${oppKey}`)}
    ${p(`Протилежний до вашого стиль: ${esc(STYLES[oppKey].name.toLowerCase())}. У вас різний темп і різний фокус, тому ви найлегше дратуєте одне одного.`)}
    ${box(esc(P.opposite), STYLES[oppKey].soft)}
    ${hr()}
    ${p(`<b style="color:${INK};">Ідея для команди:</b> запропонуйте колегам пройти тест і порівняйте профілі. Так легше домовитися, кому що доручати і як давати зворотний зв’язок, щоб його чули.`, 'margin-top:20px;')}
    ${button(siteUrl, 'Надіслати тест команді')}
    ${p(`На цьому серія завершується. Ваш профіль завжди доступний <a href="${esc(resultUrl)}" style="color:${INK2};">за посиланням</a>.`, `font-size:14px;color:${MUTED};margin-top:18px;`)}`;
  const text = [
    hello(name), '',
    'Останній лист серії: як розпізнати кожен стиль і знайти до нього підхід.', '',
    ...order.flatMap((k) => [`${k} ${STYLES[k].name}${k === r.primary ? ' (ваш провідний стиль)' : ''}`, `Як розпізнати: ${STYLES[k].recognize}`, `Як працювати: ${STYLES[k].workWith.slice(0, 3).join('; ')}.`, '']),
    `З КИМ ВАМ НАЙВАЖЧЕ: стиль ${oppKey}, ${STYLES[oppKey].name.toLowerCase()}`, P.opposite, '',
    `Пройти тест: ${siteUrl}`, `Ваш профіль: ${resultUrl}`, '',
    `Відписатися: ${unsubUrl}`,
  ].join('\n');
  return {
    subject: 'Як працювати з людьми інших стилів',
    html: layout({ preheader: `Як розпізнати кожен стиль у команді і чому вам найважче зі стилем ${oppKey}.`, content, unsubUrl, siteUrl }),
    text,
  };
}
