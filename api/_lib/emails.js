// Шаблоны трёх писем серии. Таблицы и инлайн-стили, чтобы письма одинаково выглядели в Gmail, Outlook и Apple Mail.
import { CONFIG, STYLES, STYLE_ORDER, OPPOSITE, fmt, intensity } from '../../lib/content.js';

const FONT = "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const INK = '#1A2130';
const INK2 = '#465062';
const MUTED = '#6B7484';
const RULE = '#D8DEE6';
const MIST = '#EEF1F4';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const hello = (name) => (name ? `Здравствуйте, ${esc(name)}!` : 'Здравствуйте!');

// Логотип: круг DISC из четырёх цветных четвертей (таблица, потому что SVG в Gmail не показывается).
const logo = `<table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-table;vertical-align:-5px;margin-right:9px;"><tr>
  <td style="width:10px;height:10px;background:${STYLES.D.color};border-radius:10px 0 0 0;font-size:1px;line-height:1px;">&nbsp;</td>
  <td style="width:10px;height:10px;background:${STYLES.I.color};border-radius:0 10px 0 0;font-size:1px;line-height:1px;">&nbsp;</td></tr><tr>
  <td style="width:10px;height:10px;background:${STYLES.C.color};border-radius:0 0 0 10px;font-size:1px;line-height:1px;">&nbsp;</td>
  <td style="width:10px;height:10px;background:${STYLES.S.color};border-radius:0 0 10px 0;font-size:1px;line-height:1px;">&nbsp;</td></tr></table>`;

function layout({ preheader, content, unsubUrl, siteUrl }) {
  return `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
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
      Вы получили это письмо, потому что прошли тест DISC на <a href="${esc(siteUrl)}" style="color:${MUTED};">${esc(siteUrl.replace(/^https?:\/\//, ''))}</a> и оставили почту.<br>
      <a href="${esc(unsubUrl)}" style="color:${MUTED};">Отписаться</a>
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`;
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
    ${p('Спасибо, что прошли тест DISC. Вот ваш результат, сохраните письмо, чтобы он был под рукой.')}
    ${hr()}
    <div style="padding-top:22px;">${letters(r)}${h1(esc(r.name))}
    <div style="font-size:16px;color:${INK2};margin-bottom:16px;">${esc(r.tagline)}</div></div>
    ${p(esc(r.desc))}
    ${h2('Ваш профиль')}
    ${p('Чем длиннее полоса вправо, тем сильнее стиль проявляется сейчас. Сумма баллов всегда равна нулю.', `font-size:14px;color:${MUTED};`)}
    ${r.sorted.map((k) => profileRow(k, r.scores[k], scale)).join('')}
    ${h2('Сильные стороны')}
    ${list(strengths.map(esc), '+', STYLES.S.ink, STYLES.S.soft)}
    ${h2('На что обратить внимание')}
    ${list(risks.map(esc), '!', STYLES.D.ink, STYLES.D.soft)}
    ${button(resultUrl, 'Открыть результат на сайте')}
    ${p(`${cap(nextLabel)} пришлём второе письмо: как ваш стиль проявляется в управлении, что происходит под давлением и одна практика на неделю.`, `font-size:14px;color:${MUTED};margin-top:18px;`)}`;
  const text = [
    hello(name), '',
    'Спасибо, что прошли тест DISC. Ваш результат:', '',
    `${r.letters}: ${r.name}`, r.tagline, '', r.desc, '',
    'ПРОФИЛЬ', ...textProfile(r), '',
    'СИЛЬНЫЕ СТОРОНЫ', ...strengths.map((s) => `+ ${s}`), '',
    'НА ЧТО ОБРАТИТЬ ВНИМАНИЕ', ...risks.map((s) => `! ${s}`), '',
    `Результат на сайте: ${resultUrl}`, '',
    `Отписаться: ${unsubUrl}`,
  ].join('\n');
  return {
    subject: `Ваш результат DISC: ${r.flat ? 'ровный профиль' : `${r.letters}, ${r.name.toLowerCase()}`}`,
    html: layout({ preheader: `${r.tagline}. Профиль по четырём стилям, сильные стороны и риски.`, content, unsubUrl, siteUrl }),
    text,
  };
}

// ---------- Письмо 2: стиль управления ----------
export function emailManage({ r, name, resultUrl, siteUrl, unsubUrl, nextLabel }) {
  const P = STYLES[r.primary];
  const Q = r.second ? STYLES[r.second] : null;
  const intro = r.flat
    ? `Как и обещали, разбираем стиль управления. Профиль у вас ровный, поэтому берём стиль с самым высоким баллом: <b style="color:${INK};">${esc(P.name.toLowerCase())}</b> (${r.primary}, ${fmt(r.scores[r.primary])}).`
    : `Как и обещали, разбираем, как ваш стиль проявляется в управлении. Ведущий стиль: <b style="color:${INK};">${esc(P.name.toLowerCase())}</b> (${r.primary}, ${fmt(r.scores[r.primary])}).`;
  const content = `
    ${p(hello(name))}
    ${p(intro)}
    ${h2('Как вы руководите')}
    ${list(P.manager.map(esc), '&#8250;', INK, MIST)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 4px;"><tr>
      <td valign="top" width="50%" style="padding-right:6px;">${box(`${small('Что заряжает')}${esc(cap(P.motivators))}.`)}</td>
      <td valign="top" width="50%" style="padding-left:6px;">${box(`${small('Что выбивает')}${esc(cap(P.drains))}.`)}</td>
    </tr></table>
    ${box(`${small('Под давлением')}${esc(P.stress)}`)}
    ${Q ? p(`Второй выраженный стиль, ${esc(Q.name.toLowerCase())} (${r.second}, ${fmt(r.scores[r.second])}), добавляет к этому ${esc(Q.strengths[0].toLowerCase())} и ${esc(Q.strengths[1].toLowerCase())}.`) : ''}
    ${hr()}
    ${h2('Что развивать')}
    ${list(P.growth.map(esc), '&#8593;', STYLES.C.ink, STYLES.C.soft)}
    ${box(`<div style="font-size:13px;color:${STYLES.S.ink};font-weight:700;margin-bottom:6px;">Практика на неделю</div>${esc(P.practice)}`, STYLES.S.soft)}
    ${button(resultUrl, 'Посмотреть свой профиль')}
    ${p(`${cap(nextLabel)} пришлём последнее письмо серии: как узнать людей других стилей и как ставить им задачи.`, `font-size:14px;color:${MUTED};margin-top:18px;`)}`;
  const text = [
    hello(name), '',
    intro.replace(/<[^>]+>/g, ''), '',
    'КАК ВЫ РУКОВОДИТЕ', ...P.manager.map((s) => `> ${s}`), '',
    `Что заряжает: ${cap(P.motivators)}.`, `Что выбивает: ${cap(P.drains)}.`, `Под давлением: ${P.stress}`, '',
    ...(Q ? [`Второй выраженный стиль, ${Q.name.toLowerCase()}, добавляет ${Q.strengths[0].toLowerCase()} и ${Q.strengths[1].toLowerCase()}.`, ''] : []),
    'ЧТО РАЗВИВАТЬ', ...P.growth.map((s) => `* ${s}`), '',
    `ПРАКТИКА НА НЕДЕЛЮ: ${P.practice}`, '',
    `Ваш профиль: ${resultUrl}`, '',
    `Отписаться: ${unsubUrl}`,
  ].join('\n');
  return {
    subject: `Ваш стиль управления: ${P.name.toLowerCase()}`,
    html: layout({ preheader: 'Как вы ставите задачи и даёте обратную связь, что происходит под давлением и практика на неделю.', content, unsubUrl, siteUrl }),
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
        <div style="font-size:17px;font-weight:700;color:${INK};margin-bottom:4px;"><span style="color:${st.color};">${k}</span>&nbsp; ${esc(st.name)}${mine ? ` <span style="font-size:13px;font-weight:600;color:${MUTED};">ваш ведущий стиль</span>` : ''}</div>
        <div style="font-size:15px;color:${INK2};margin-bottom:8px;"><b style="color:${INK};">Как узнать:</b> ${esc(st.recognize)}</div>
        <div style="font-size:15px;color:${INK2};"><b style="color:${INK};">Как работать:</b> ${esc(st.workWith.slice(0, 3).map((s) => s.charAt(0).toLowerCase() + s.slice(1)).join('; '))}.</div>
      </td></tr></table>`;
  };
  const content = `
    ${p(hello(name))}
    ${p('Последнее письмо серии. В любой команде встречаются все четыре стиля, и большая часть недопонимания между людьми возникает не из-за характера, а из-за разного темпа и фокуса. Вот как узнать каждый стиль и найти к нему подход.')}
    ${h2('Четыре стиля в команде')}
    ${order.map(styleBlock).join('')}
    ${hr()}
    ${h2(`С кем вам сложнее всего: стиль ${oppKey}`)}
    ${p(`Противоположный вашему стиль: ${esc(STYLES[oppKey].name.toLowerCase())}. У вас разный темп и разный фокус, поэтому вы легче всего раздражаете друг друга.`)}
    ${box(esc(P.opposite), STYLES[oppKey].soft)}
    ${hr()}
    ${p(`<b style="color:${INK};">Идея для команды:</b> предложите пройти тест коллегам и сравните профили. Так проще договориться, кому что поручать и как давать обратную связь, чтобы её слышали.`, 'margin-top:20px;')}
    ${button(siteUrl, 'Отправить тест команде')}
    ${p(`На этом серия заканчивается. Ваш профиль всегда доступен <a href="${esc(resultUrl)}" style="color:${INK2};">по ссылке</a>.`, `font-size:14px;color:${MUTED};margin-top:18px;`)}`;
  const text = [
    hello(name), '',
    'Последнее письмо серии: как узнать каждый стиль и найти к нему подход.', '',
    ...order.flatMap((k) => [`${k} ${STYLES[k].name}${k === r.primary ? ' (ваш ведущий стиль)' : ''}`, `Как узнать: ${STYLES[k].recognize}`, `Как работать: ${STYLES[k].workWith.slice(0, 3).join('; ')}.`, '']),
    `С КЕМ ВАМ СЛОЖНЕЕ ВСЕГО: стиль ${oppKey}, ${STYLES[oppKey].name.toLowerCase()}`, P.opposite, '',
    `Пройти тест: ${siteUrl}`, `Ваш профиль: ${resultUrl}`, '',
    `Отписаться: ${unsubUrl}`,
  ].join('\n');
  return {
    subject: 'Как работать с людьми других стилей',
    html: layout({ preheader: `Как узнать каждый стиль в команде и почему вам сложнее всего со стилем ${oppKey}.`, content, unsubUrl, siteUrl }),
    text,
  };
}
