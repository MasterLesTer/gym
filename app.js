'use strict';

/* ---------- constants ---------- */
const KEY = 'gym.v1', TKEY = 'gym.timer';
const UNITS = {
  kg_reps: { label: 'Кг × повторения', a: 'кг', b: 'повт' },
  kg:      { label: 'Килограммы', a: 'кг' },
  reps:    { label: 'Повторения', a: 'повт' },
  sec:     { label: 'Секунды', a: 'сек' },
  min:     { label: 'Минуты', a: 'мин' },
  km:      { label: 'Километры', a: 'км' },
  km_min:  { label: 'Км + минуты', a: 'км', b: 'мин' },
};
const MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const MONTHS_G = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MONTHS_S = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const WD = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const WD_FULL = ['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
const IC = {
  check: '<polyline points="20 6 9 17 4 12"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  minus: '<line x1="5" y1="12" x2="19" y2="12"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  left: '<polyline points="15 18 9 12 15 6"/>',
  right: '<polyline points="9 18 15 12 9 6"/>',
  up: '<polyline points="18 15 12 9 6 15"/>',
  down: '<polyline points="6 9 12 15 18 9"/>',
  clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
  cal: '<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><line x1="16" y1="2.5" x2="16" y2="6.5"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="3" y1="10" x2="21" y2="10"/>',
  list: '<line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  chart: '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
};
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
const addDays = (s, k) => { const d = parse(s); d.setDate(d.getDate() + k); return iso(d); };
const wdi = d => (d.getDay() + 6) % 7;
const num = v => { if (v == null || v === '') return null; const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : null; };
const has = v => num(v) != null;
const fn = x => String(Math.round(x * 100) / 100).replace('.', ',');
const key = s => String(s || '').trim().toLowerCase().replace(/ё/g, 'е');
const mmss = sec => Math.floor(sec / 60) + ':' + pad(sec % 60);
const short = s => { const d = parse(s); return d.getDate() + ' ' + MONTHS_S[d.getMonth()]; };
function fmtDate(s, wd) {
  const d = parse(s);
  let r = d.getDate() + ' ' + MONTHS_G[d.getMonth()];
  if (d.getFullYear() !== new Date().getFullYear()) r += ' ' + d.getFullYear();
  return wd ? WD_FULL[wdi(d)] + ', ' + r : r;
}
function plural(n, f) {
  const a = n % 10, b = n % 100;
  return n + ' ' + (a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]);
}
const U = u => UNITS[u] || UNITS.kg_reps;
function move(arr, i, k) { const j = i + k; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; }
function toast(t) {
  const el = $('#toast'); el.textContent = t; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2300);
}

/* ---------- data ---------- */
// db.days: [{id, name, ex:[{id, name, unit, sets, plan, rest}]}]   — шаблоны программы
// db.log:  {'YYYY-MM-DD': {dayId, name, note, ex:[{id, tid, name, unit, rest, plan, ps, sets:[{a,b,done}]}]}}
let db = load();
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && d.v === 1 && Array.isArray(d.days) && d.log && typeof d.log === 'object') return d;
  } catch (e) {}
  return { v: 1, days: [], log: {} };
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch (e) { toast('Не удалось сохранить данные'); }
}
const visited = s => !!(db.log[s] && db.log[s].name);
function cleanRec(s) { const r = db.log[s]; if (r && !r.name && !(r.note && r.note.trim())) delete db.log[s]; }
const exNames = d => d.ex.map(e => e.name.trim()).filter(Boolean).join(', ') || 'Нет упражнений';
function setTxt(u, s) {
  const a = num(s.a), b = num(s.b);
  if (a == null) return '';
  if (u === 'kg_reps') return b != null ? `${fn(a)}×${fn(b)}` : `${fn(a)} кг`;
  if (u === 'km_min') return b != null ? `${fn(a)} км / ${fn(b)} мин` : `${fn(a)} км`;
  return fn(a);
}
function setsTxt(u, sets) {
  const p = sets.map(s => setTxt(u, s)).filter(Boolean);
  if (!p.length) return '';
  let t = p.join(' · ');
  if (u !== 'kg_reps' && u !== 'km_min') t += ' ' + U(u).a;
  return t;
}
// Последний результат по упражнению из программы (упражнения «вне плана» не учитываются)
function prevFor(date, name) {
  const k = key(name); if (!k) return null;
  const dates = Object.keys(db.log).filter(d => d < date).sort().reverse();
  for (const d of dates) {
    const r = db.log[d]; if (!r.ex) continue;
    const e = r.ex.find(e => e.tid && key(e.name) === k && e.sets.some(s => has(s.a)));
    if (e) return { date: d, ex: e };
  }
  return null;
}
function allNames() {
  const m = new Map();
  for (const d of db.days) for (const e of d.ex) if (e.name.trim()) m.set(key(e.name), e.name.trim());
  for (const r of Object.values(db.log)) for (const e of r.ex || []) if (e.name.trim()) m.set(key(e.name), e.name.trim());
  return [...m.values()].sort((a, b) => a.localeCompare(b, 'ru'));
}
function lastUse(name) {
  const k = key(name); let found = null;
  for (const d of Object.keys(db.log).sort()) for (const e of db.log[d].ex || []) if (key(e.name) === k) found = e;
  if (!found) for (const d of db.days) for (const e of d.ex) if (key(e.name) === k) found = e;
  return found;
}

/* ---------- ui state ---------- */
const now = new Date();
const ui = {
  tab: 'cal',
  cal: { view: 'month', date: today(), y: now.getFullYear(), m: now.getMonth() },
  prog: { view: 'list', id: null },
  stats: { view: 'list', k: null },
  collapsed: new Set(),
  addEx: false,
};
let scrollUp = false;
const toTop = () => { scrollUp = true; };

/* ---------- views: calendar ---------- */
function vMonth() {
  const { y, m } = ui.cal, t = today();
  const off = wdi(new Date(y, m, 1)), dim = new Date(y, m + 1, 0).getDate();
  let g = WD.map(w => `<div class="wd">${w}</div>`).join('') + '<div></div>'.repeat(off);
  for (let k = 1; k <= dim; k++) {
    const s = iso(new Date(y, m, k)), r = db.log[s], cl = ['d'];
    if (visited(s)) cl.push('visit');
    if (s === t) cl.push('today');
    if (r && r.note && r.note.trim()) cl.push('nt');
    g += `<button class="${cl.join(' ')}" data-a="openDay" data-d="${s}">${k}</button>`;
  }
  const pre = `${y}-${pad(m + 1)}-`;
  const list = Object.keys(db.log).filter(s => s.startsWith(pre) && visited(s)).sort().reverse();
  let h = `<div class="top"><h1>Календарь</h1><button class="pill" data-a="openDay" data-d="${t}">Сегодня</button></div>
  <div class="month-nav"><button class="icon-btn" data-a="mShift" data-k="-1" aria-label="Предыдущий месяц">${ic('left')}</button>
  <div class="m">${MONTHS[m]} ${y}</div>
  <button class="icon-btn" data-a="mShift" data-k="1" aria-label="Следующий месяц">${ic('right')}</button></div>
  <div class="cal">${g}</div>
  <div class="section-title">${list.length ? 'Тренировки за месяц: ' + list.length : 'В этом месяце тренировок пока нет'}</div>`;
  h += list.map(s => {
    const r = db.log[s], d = parse(s);
    const n = (r.ex || []).filter(e => e.sets.some(x => has(x.a))).length;
    return `<button class="item" data-a="openDay" data-d="${s}">
      <div class="date-box"><div class="n">${d.getDate()}</div><div class="wd">${WD[wdi(d)]}</div></div>
      <div class="grow"><div class="t">${esc(r.name)}</div><div class="sub">${n ? plural(n, ['упражнение', 'упражнения', 'упражнений']) + ' с результатом' : 'Без записей'}</div></div>
      ${ic('right', 'chev')}</button>`;
  }).join('');
  return h;
}

function vDay() {
  const s = ui.cal.date, r = db.log[s], t = today();
  const mon = addDays(s, -wdi(parse(s)));
  let wk = `<button class="arr" data-a="day" data-d="${addDays(s, -7)}" aria-label="Неделя назад">${ic('left')}</button>`;
  for (let i = 0; i < 7; i++) {
    const d = addDays(mon, i);
    wk += `<button class="${d === s ? 'sel' : ''} ${visited(d) ? 'visit' : ''} ${d === t ? 'today' : ''}" data-a="day" data-d="${d}">
      <div class="wd">${WD[i]}</div><div class="n">${parse(d).getDate()}</div><div class="dot"></div></button>`;
  }
  wk += `<button class="arr" data-a="day" data-d="${addDays(s, 7)}" aria-label="Неделя вперёд">${ic('right')}</button>`;

  let h = `<div class="top"><button class="back" data-a="month">${ic('left')}Календарь</button><div class="sp"></div>
    ${visited(s) ? `<button class="icon-btn" data-a="delWorkout" aria-label="Удалить тренировку">${ic('trash')}</button>` : ''}</div>
    <div class="sub">${fmtDate(s, true)}${s === t ? ' · сегодня' : ''}</div>`;

  if (visited(s)) {
    h += `<div class="title">${esc(r.name)}</div><div class="week">${wk}</div>`;
    if (!r.ex.length && !ui.addEx) h += `<div class="empty">Добавь упражнения, которые делаешь сегодня.</div>`;
    r.ex.forEach((e, i) => { h += exCard(s, e, i); });
    h += addExHtml();
  } else {
    h += `<div class="title">Тренировки нет</div><div class="week">${wk}</div>`;
    if (db.days.length) {
      h += `<div class="section-title">Выбери тренировку из программы</div>` + db.days.map(d =>
        `<button class="item" data-a="start" data-id="${d.id}"><div class="grow"><div class="t">${esc(d.name || 'Без названия')}</div>
        <div class="sub">${esc(exNames(d))}</div></div>${ic('right', 'chev')}</button>`).join('');
    } else {
      h += `<div class="empty">Программа пока пустая. Создай дни тренировок во вкладке «Программа».</div>
        <button class="btn" data-a="tab" data-t="prog">${ic('list')}Открыть программу</button>`;
    }
    h += `<button class="btn ghost" data-a="startFree">${ic('plus')}Свободная тренировка</button>`;
  }
  h += `<div class="section-title">Заметка к дню</div>
    <textarea class="note" data-in="note" placeholder="Самочувствие, сон, что болело…">${esc(r?.note || '')}</textarea>`;
  return h;
}

function inp(i, j, k, v, ph, unit) {
  const im = (k === 'b' && unit === 'kg_reps') || unit === 'reps' || unit === 'sec' ? 'numeric' : 'decimal';
  const p = has(ph) ? fn(num(ph)) : '';
  return `<input inputmode="${im}" enterkeyhint="done" autocomplete="off" data-in="set" data-i="${i}" data-j="${j}" data-k="${k}" value="${esc(v)}" placeholder="${p}">`;
}

function exCard(s, e, i) {
  const u = U(e.unit);
  const prev = e.tid ? prevFor(s, e.name) : null;
  const pf = prev && prev.ex.unit === e.unit ? prev.ex.sets.filter(x => has(x.a)) : [];
  let h = `<div class="card"><div class="ex-head">
    <button class="ex-name" data-a="toggle" data-id="${e.id}">${esc(e.name || 'Без названия')}${e.tid ? '' : '<span class="chip">вне плана</span>'}</button>`;
  if (+e.rest > 0) h += `<button class="rest-btn" data-a="rest" data-i="${i}">${ic('clock')}Отдых ${mmss(+e.rest)}</button>`;
  h += '</div>';
  if (e.plan) h += `<div class="prev">План: ${e.ps || e.sets.length} × ${esc(e.plan)}</div>`;
  if (prev) h += `<div class="prev">Прошлый раз, ${short(prev.date)}: ${esc(setsTxt(prev.ex.unit, prev.ex.sets))}</div>`;
  if (ui.collapsed.has(e.id)) {
    const tx = setsTxt(e.unit, e.sets);
    return h + `<div class="prev" style="color:var(--tx)">${tx ? 'Сегодня: ' + esc(tx) : 'Пока без записей'}</div></div>`;
  }
  e.sets.forEach((st, j) => {
    const p = pf[j] || pf[pf.length - 1] || {};
    h += `<div class="set"><div class="num">${j + 1}</div>${inp(i, j, 'a', st.a, p.a, e.unit)}
      <span class="u">${u.b === 'повт' ? u.a + ' ×' : u.a}</span>
      ${u.b ? inp(i, j, 'b', st.b, p.b, e.unit) + (u.b !== 'повт' ? `<span class="u">${u.b}</span>` : '') : ''}
      <button class="chk ${st.done ? 'on' : ''}" data-a="chk" data-i="${i}" data-j="${j}" aria-label="Подход выполнен">${ic('check')}</button></div>`;
  });
  h += `<div class="ex-foot"><button class="link" data-a="addSet" data-i="${i}">${ic('plus')}Подход</button>
    ${e.sets.length ? `<button class="link mu" data-a="delSet" data-i="${i}">${ic('minus')}Подход</button>` : ''}
    <div class="sp"></div><button class="link mu" data-a="delEx" data-i="${i}" aria-label="Убрать упражнение из этого дня">${ic('trash')}</button></div></div>`;
  return h;
}

function unitSel(attrs, v) {
  return `<select class="inp" ${attrs}>${Object.entries(UNITS).map(([k, u]) =>
    `<option value="${k}" ${k === v ? 'selected' : ''}>${u.label}</option>`).join('')}</select>`;
}

function addExHtml() {
  if (!ui.addEx) return `<button class="btn ghost" data-a="addExOpen">${ic('plus')}Добавить упражнение</button>`;
  return `<div class="card"><div class="t2">Упражнение только для этого дня</div>
    <label class="field"><span>Название</span><input class="inp" id="nxName" list="exlist" autocomplete="off" placeholder="Подтягивания"></label>
    <datalist id="exlist">${allNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <div class="row"><label class="field"><span>Единица</span>${unitSel('id="nxUnit"', 'kg_reps')}</label>
    <label class="field" style="flex:0 0 32%"><span>Отдых, сек</span><input class="inp" id="nxRest" inputmode="numeric" value="90"></label></div>
    <div class="row"><button class="btn" data-a="addExCancel">Отмена</button><button class="btn primary" data-a="addExOk">Добавить</button></div></div>`;
}

/* ---------- views: program ---------- */
function vProg() {
  let h = `<div class="top"><h1>Программа</h1></div>`;
  if (!db.days.length) h += `<div class="empty">Создай дни программы, например «День 1 · Грудь + трицепс».<br>Потом в календаре выбираешь день и записываешь результаты.</div>`;
  h += db.days.map(d => `<button class="item" data-a="editDay" data-id="${d.id}"><div class="grow">
    <div class="t">${esc(d.name || 'Без названия')}</div>
    <div class="sub">${plural(d.ex.length, ['упражнение', 'упражнения', 'упражнений'])}${d.ex.length ? ' · ' + esc(exNames(d)) : ''}</div></div>
    ${ic('right', 'chev')}</button>`).join('');
  h += `<button class="btn ghost" data-a="newDay">${ic('plus')}Новый день</button>
    <div class="section-title">Резервная копия</div>
    <div class="card"><div class="sub" style="line-height:1.5">Все данные хранятся только на этом телефоне. Если удалить иконку приложения, они пропадут. Время от времени сохраняй копию в «Файлы» или iCloud Drive.</div>
    <div class="row"><button class="btn" data-a="export">${ic('download')}Сохранить</button><button class="btn" data-a="import">${ic('upload')}Загрузить</button></div></div>`;
  return h;
}

function vEdit() {
  const d = db.days.find(x => x.id === ui.prog.id);
  if (!d) { ui.prog.view = 'list'; return vProg(); }
  let h = `<div class="top"><button class="back" data-a="progList">${ic('left')}Программа</button></div>
    <label class="field"><span>Название дня</span><input class="inp big" data-in="dName" value="${esc(d.name)}" placeholder="День 1 · Грудь + трицепс"></label>
    <div class="section-title">Упражнения</div>`;
  if (!d.ex.length) h += `<div class="empty">Пока нет упражнений.</div>`;
  d.ex.forEach((e, i) => {
    h += `<div class="card"><div class="ex-head"><div class="num-badge">${i + 1}</div>
      <input class="inp" data-in="tName" data-i="${i}" value="${esc(e.name)}" placeholder="Название упражнения" list="exlist" autocomplete="off"></div>
      <label class="field"><span>Единица измерения</span>${unitSel(`data-in="tUnit" data-i="${i}"`, e.unit)}</label>
      <div class="row3">
        <label class="field"><span>Подходов</span><input class="inp" inputmode="numeric" data-in="tSets" data-i="${i}" value="${e.sets}"></label>
        <label class="field"><span>План</span><input class="inp" data-in="tPlan" data-i="${i}" value="${esc(e.plan)}" placeholder="8–10"></label>
        <label class="field"><span>Отдых, сек</span><input class="inp" inputmode="numeric" data-in="tRest" data-i="${i}" value="${e.rest}" placeholder="0"></label>
      </div>
      <div class="ex-foot"><button class="link mu" data-a="tUp" data-i="${i}">${ic('up')}Выше</button>
      <button class="link mu" data-a="tDown" data-i="${i}">${ic('down')}Ниже</button><div class="sp"></div>
      <button class="link danger" data-a="tDel" data-i="${i}">${ic('trash')}Удалить</button></div></div>`;
  });
  h += `<datalist id="exlist">${allNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <button class="btn ghost" data-a="tAdd">${ic('plus')}Упражнение</button>
    <div class="sub" style="margin:10px 4px 0;line-height:1.45">Отдых 0 — без таймера. Изменения программы не трогают уже записанные тренировки.</div>
    <div class="section-title">Порядок дней в программе</div>
    <div class="row"><button class="btn" data-a="dUp">${ic('up')}Выше</button><button class="btn" data-a="dDown">${ic('down')}Ниже</button></div>
    <button class="btn danger" data-a="dDel">${ic('trash')}Удалить день</button>`;
  return h;
}

/* ---------- views: progress ---------- */
function collect() {
  const m = new Map();
  for (const d of Object.keys(db.log).sort()) {
    for (const e of db.log[d].ex || []) {
      const k = key(e.name);
      if (!k || !e.sets.some(s => has(s.a))) continue;
      let o = m.get(k);
      if (!o) { o = { k, list: [] }; m.set(k, o); }
      o.name = e.name.trim(); o.unit = e.unit;
      o.list.push({ date: d, ex: e });
    }
  }
  return [...m.values()].sort((a, b) => b.list.at(-1).date.localeCompare(a.list.at(-1).date));
}

function analyze(o) {
  const u = o.unit, un = U(u), L = o.list.filter(x => x.ex.unit === u);
  const pts = [], R = [];
  let best = null, bestSet = null, bestVol = null, bestTot = null, bestPace = null;
  for (const x of L) {
    const v = x.ex.sets.map(s => ({ a: num(s.a), b: num(s.b) })).filter(s => s.a != null);
    if (!v.length) continue;
    const mx = v.reduce((p, c) => c.a > p.a || (c.a === p.a && (c.b || 0) > (p.b || 0)) ? c : p);
    pts.push({ date: x.date, y: mx.a });
    if (!best || mx.a > best.s.a || (mx.a === best.s.a && (mx.b || 0) > (best.s.b || 0))) best = { s: mx, date: x.date };
    if (u === 'kg_reps') {
      for (const s of v) if (s.b != null) { const vol = s.a * s.b; if (!bestSet || vol > bestSet.vol) bestSet = { s, vol, date: x.date }; }
      const tv = v.reduce((p, s) => p + s.a * (s.b || 0), 0);
      if (tv > 0 && (!bestVol || tv > bestVol.v)) bestVol = { v: tv, date: x.date };
    } else if (u === 'km_min') {
      for (const s of v) if (s.b && s.a > 0) { const pace = s.b / s.a; if (!bestPace || pace < bestPace.v) bestPace = { v: pace, date: x.date }; }
    } else if (u !== 'kg') {
      const tot = v.reduce((p, s) => p + s.a, 0);
      if (!bestTot || tot > bestTot.v) bestTot = { v: tot, date: x.date };
    }
  }
  if (best) {
    const lbl = { kg_reps: 'Макс. вес', kg: 'Макс. вес', reps: 'Макс. за подход', sec: 'Лучший подход', min: 'Лучший подход', km: 'Макс. дистанция', km_min: 'Макс. дистанция' }[u];
    const sub = (u === 'kg_reps' && best.s.b != null ? `на ${fn(best.s.b)} повт · ` : '') + short(best.date);
    R.push({ l: lbl, v: fn(best.s.a) + ' ' + un.a, s: sub });
  }
  if (bestSet) R.push({ l: 'Лучший подход', v: `${fn(bestSet.s.a)}×${fn(bestSet.s.b)}`, s: `${fn(bestSet.vol)} кг · ${short(bestSet.date)}` });
  if (bestVol) R.push({ l: 'Объём за тренировку', v: fn(bestVol.v) + ' кг', s: short(bestVol.date) });
  if (bestTot) R.push({ l: 'Сумма за тренировку', v: fn(bestTot.v) + ' ' + un.a, s: short(bestTot.date) });
  if (bestPace) R.push({ l: 'Лучший темп', v: mmss(Math.round(bestPace.v * 60)) + ' /км', s: short(bestPace.date) });
  R.push({ l: 'Тренировок', v: String(L.length), s: L.length ? 'с ' + short(L[0].date) : '' });
  return { pts, R, L };
}

function chart(pts, unitA) {
  if (!pts.length) return '';
  const W = 340, H = 190, l = 38, r = 16, t = 22, b = 24;
  const t0 = parse(pts[0].date).getTime(), t1 = parse(pts.at(-1).date).getTime();
  let lo = Math.min(...pts.map(p => p.y)), hi = Math.max(...pts.map(p => p.y));
  if (lo === hi) { lo -= Math.max(1, lo * 0.1); hi += Math.max(1, hi * 0.1); }
  const pd = (hi - lo) * 0.12; lo = Math.max(0, lo - pd); hi += pd;
  const X = p => t1 === t0 ? (l + W - r) / 2 : l + (parse(p.date).getTime() - t0) / (t1 - t0) * (W - l - r);
  const Y = v => t + (1 - (v - lo) / (hi - lo)) * (H - t - b);
  let g = '';
  for (let k = 0; k <= 3; k++) {
    const v = lo + (hi - lo) * k / 3, y = Y(v).toFixed(1);
    g += `<line x1="${l}" y1="${y}" x2="${W - r}" y2="${y}" stroke="#2E2E2E" stroke-width="1"/>
      <text x="${l - 6}" y="${(+y + 4).toFixed(1)}" text-anchor="end">${fn(Math.round(v * 10) / 10)}</text>`;
  }
  const line = pts.map((p, i) => (i ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(' ');
  const area = line + ` L${X(pts.at(-1)).toFixed(1)} ${H - b} L${X(pts[0]).toFixed(1)} ${H - b} Z`;
  const dots = pts.map(p => `<circle cx="${X(p).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="3.5" fill="#2DD4BF"/>`).join('');
  const lp = pts.at(-1), lx = X(lp);
  const lbl = `<text x="${lx.toFixed(1)}" y="${(Y(lp.y) - 9).toFixed(1)}" text-anchor="${lx > W - 50 ? 'end' : 'middle'}" style="fill:#2DD4BF;font-weight:600;font-size:12px">${fn(lp.y)} ${unitA}</text>`;
  const xl = `<text x="${l}" y="${H - 6}" text-anchor="start">${short(pts[0].date)}</text>` +
    (pts.length > 1 ? `<text x="${W - r}" y="${H - 6}" text-anchor="end">${short(lp.date)}</text>` : '');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}">${g}
    ${pts.length > 1 ? `<path d="${area}" fill="rgba(45,212,191,.12)"/><path d="${line}" fill="none" stroke="#2DD4BF" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
    ${dots}${lbl}${xl}</svg>`;
}

function vStats() {
  const all = collect();
  let h = `<div class="top"><h1>Прогресс</h1></div>`;
  if (!all.length) return h + `<div class="empty">Здесь появятся упражнения, по которым ты записал результаты: график по датам и личные рекорды.</div>`;
  h += all.map(o => {
    const { R, L } = analyze(o);
    return `<button class="item" data-a="statEx" data-k="${esc(o.k)}"><div class="grow"><div class="t">${esc(o.name)}</div>
      <div class="sub">${plural(L.length, ['тренировка', 'тренировки', 'тренировок'])} · последняя ${short(o.list.at(-1).date)}</div></div>
      <div class="best">${esc(R[0].v)}</div>${ic('right', 'chev')}</button>`;
  }).join('');
  return h;
}

function vEx() {
  const o = collect().find(x => x.k === ui.stats.k);
  if (!o) { ui.stats.view = 'list'; return vStats(); }
  const { pts, R, L } = analyze(o), un = U(o.unit);
  const cl = o.unit === 'kg_reps' || o.unit === 'kg' ? 'Рабочий вес по датам (лучший подход), кг' : `Лучший результат по датам, ${un.a}`;
  let h = `<div class="top"><button class="back" data-a="statList">${ic('left')}Прогресс</button></div>
    <div class="title" style="margin-bottom:2px">${esc(o.name)}</div><div class="sub" style="margin-bottom:12px">${un.label}</div>
    <div class="card"><div class="sub">${cl}</div>${chart(pts, un.a)}
    ${pts.length < 2 ? '<div class="sub" style="text-align:center;margin-top:4px">Линия графика появится после второй тренировки</div>' : ''}</div>
    <div class="recs">${R.map(x => `<div class="rec"><div class="sub">${x.l}</div><div class="v">${esc(x.v)}</div><div class="sub">${esc(x.s)}</div></div>`).join('')}</div>
    <div class="section-title">История</div>`;
  h += L.slice().reverse().map(x => `<button class="item" data-a="openDay" data-d="${x.date}"><div class="grow">
    <div class="t" style="font-size:15px">${fmtDate(x.date)}</div><div class="sub">${esc(setsTxt(o.unit, x.ex.sets))}</div></div>${ic('right', 'chev')}</button>`).join('');
  return h;
}

/* ---------- render ---------- */
function grow(el) { el.style.height = 'auto'; el.style.height = Math.max(84, el.scrollHeight + 3) + 'px'; }
function render() {
  let h;
  if (ui.tab === 'cal') h = ui.cal.view === 'day' ? vDay() : vMonth();
  else if (ui.tab === 'prog') h = ui.prog.view === 'edit' ? vEdit() : vProg();
  else h = ui.stats.view === 'ex' ? vEx() : vStats();
  $('#app').innerHTML = h;
  $('#tabs').innerHTML = [['cal', 'cal', 'Календарь'], ['prog', 'list', 'Программа'], ['stats', 'chart', 'Прогресс']]
    .map(([t, i, l]) => `<button class="${ui.tab === t ? 'on' : ''}" data-a="tab" data-t="${t}">${ic(i)}<span>${l}</span></button>`).join('');
  document.querySelectorAll('textarea.note').forEach(grow);
  if (scrollUp) { window.scrollTo(0, 0); scrollUp = false; }
}

/* ---------- events ---------- */
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, ds = el.dataset, i = +ds.i, j = +ds.j;
  const s = ui.cal.date, r = db.log[s];
  const d = db.days.find(x => x.id === ui.prog.id);
  switch (a) {
    case 'tab':
      if (ui.tab === ds.t) {
        if (ds.t === 'cal') { const dd = parse(s); ui.cal.view = 'month'; ui.cal.y = dd.getFullYear(); ui.cal.m = dd.getMonth(); }
        if (ds.t === 'prog') ui.prog.view = 'list';
        if (ds.t === 'stats') ui.stats.view = 'list';
      }
      ui.tab = ds.t; toTop(); break;
    case 'month': { const dd = parse(s); ui.cal.y = dd.getFullYear(); ui.cal.m = dd.getMonth(); ui.cal.view = 'month'; toTop(); break; }
    case 'mShift': {
      let m = ui.cal.m + +ds.k, y = ui.cal.y;
      if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
      ui.cal.m = m; ui.cal.y = y; break;
    }
    case 'openDay': case 'day':
      ui.tab = 'cal'; ui.cal.view = 'day'; ui.cal.date = ds.d; ui.addEx = false; toTop(); break;
    case 'start': {
      const t = db.days.find(x => x.id === ds.id); if (!t) return;
      const rec = db.log[s] || (db.log[s] = {});
      rec.dayId = t.id; rec.name = t.name.trim() || 'Тренировка';
      rec.ex = t.ex.map(e => ({
        id: uid(), tid: e.id, name: e.name.trim(), unit: e.unit, rest: e.rest, plan: e.plan, ps: e.sets,
        sets: Array.from({ length: Math.max(1, e.sets | 0) }, () => ({ a: '', b: '', done: false })),
      }));
      save(); toTop(); break;
    }
    case 'startFree': {
      const rec = db.log[s] || (db.log[s] = {});
      rec.dayId = null; rec.name = 'Свободная тренировка'; rec.ex = []; ui.addEx = true; save(); break;
    }
    case 'delWorkout':
      if (!confirm('Удалить тренировку за этот день? Записанные результаты пропадут, заметка останется.')) return;
      delete r.name; delete r.dayId; delete r.ex; cleanRec(s); save(); break;
    case 'toggle': ui.collapsed.has(ds.id) ? ui.collapsed.delete(ds.id) : ui.collapsed.add(ds.id); break;
    case 'rest': { const e = r.ex[i]; startTimer(+e.rest, e.name); return; }
    case 'chk': {
      const st = r.ex[i].sets[j];
      if (!st.done) { // пустой подход отмечаем значениями прошлого раза
        const q = k => document.querySelector(`input[data-in="set"][data-i="${i}"][data-j="${j}"][data-k="${k}"]`);
        if (!has(st.a) && q('a')?.placeholder) st.a = q('a').placeholder;
        if (!has(st.b) && q('b')?.placeholder) st.b = q('b').placeholder;
      }
      st.done = !st.done; save(); break;
    }
    case 'addSet': r.ex[i].sets.push({ a: '', b: '', done: false }); save(); break;
    case 'delSet': {
      const st = r.ex[i].sets.at(-1);
      if (st && (has(st.a) || has(st.b)) && !confirm('Удалить последний подход с результатом?')) return;
      r.ex[i].sets.pop(); save(); break;
    }
    case 'delEx': {
      const e = r.ex[i];
      if (!confirm(`Убрать «${e.name || 'упражнение'}» из этого дня? Программа не изменится.`)) return;
      r.ex.splice(i, 1); save(); break;
    }
    case 'addExOpen': ui.addEx = true; render(); $('#nxName')?.focus(); return;
    case 'addExCancel': ui.addEx = false; break;
    case 'addExOk': {
      const name = $('#nxName').value.trim();
      if (!name) { toast('Введи название упражнения'); $('#nxName').focus(); return; }
      r.ex.push({ id: uid(), tid: null, name, unit: $('#nxUnit').value, rest: Math.max(0, parseInt($('#nxRest').value) || 0), plan: '',
        sets: [0, 1, 2].map(() => ({ a: '', b: '', done: false })) });
      ui.addEx = false; save(); break;
    }
    case 'newDay': {
      const nd = { id: uid(), name: `День ${db.days.length + 1}`, ex: [] };
      db.days.push(nd); ui.prog = { view: 'edit', id: nd.id }; save(); toTop(); break;
    }
    case 'editDay': ui.prog = { view: 'edit', id: ds.id }; toTop(); break;
    case 'progList': ui.prog.view = 'list'; toTop(); break;
    case 'tAdd': {
      d.ex.push({ id: uid(), name: '', unit: 'kg_reps', sets: 3, plan: '', rest: 90 }); save(); render();
      const ins = document.querySelectorAll('[data-in="tName"]'); ins[ins.length - 1]?.focus(); return;
    }
    case 'tUp': case 'tDown': move(d.ex, i, a === 'tUp' ? -1 : 1); save(); break;
    case 'tDel':
      if (!confirm(`Удалить «${d.ex[i].name || 'упражнение'}» из программы? Уже записанные тренировки не изменятся.`)) return;
      d.ex.splice(i, 1); save(); break;
    case 'dUp': case 'dDown': {
      const k = db.days.indexOf(d); move(db.days, k, a === 'dUp' ? -1 : 1); save();
      toast(`Место в программе: ${db.days.indexOf(d) + 1} из ${db.days.length}`); break;
    }
    case 'dDel':
      if (!confirm(`Удалить «${d.name || 'день'}» из программы? Записанные тренировки останутся в календаре.`)) return;
      db.days.splice(db.days.indexOf(d), 1); ui.prog.view = 'list'; save(); toTop(); break;
    case 'statEx': ui.stats = { view: 'ex', k: ds.k }; toTop(); break;
    case 'statList': ui.stats.view = 'list'; toTop(); break;
    case 'export': exportData(); return;
    case 'import': $('#file').value = ''; $('#file').click(); return;
    case 'timerOff': stopTimer(); return;
    default: return;
  }
  render();
});

function onInput(ev) {
  const el = ev.target, k = el.dataset.in;
  if (el.id === 'nxName') {
    const e = lastUse(el.value);
    if (e) { $('#nxUnit').value = e.unit; $('#nxRest').value = e.rest; }
    return;
  }
  if (!k) return;
  const v = el.value;
  if (k === 'set') {
    const st = db.log[ui.cal.date]?.ex?.[+el.dataset.i]?.sets?.[+el.dataset.j]; if (!st) return;
    const c = v.replace(/[^\d.,]/g, '');
    if (c !== v) el.value = c;
    st[el.dataset.k] = c; save(); return;
  }
  if (k === 'note') {
    grow(el);
    const s = ui.cal.date, r = db.log[s] || (db.log[s] = {});
    r.note = v; cleanRec(s); save(); return;
  }
  const d = db.days.find(x => x.id === ui.prog.id); if (!d) return;
  const e = d.ex[+el.dataset.i];
  switch (k) {
    case 'dName': d.name = v; break;
    case 'tName': e.name = v; break;
    case 'tUnit': e.unit = v; break;
    case 'tSets': e.sets = Math.min(30, Math.max(1, parseInt(v) || 1)); break;
    case 'tPlan': e.plan = v; break;
    case 'tRest': e.rest = Math.max(0, parseInt(v) || 0); break;
  }
  save();
}
document.addEventListener('input', onInput);
document.addEventListener('change', ev => {
  if (ev.target.id === 'file') { const f = ev.target.files[0]; if (f) importFile(f); return; }
  if (ev.target.tagName === 'SELECT') onInput(ev);
});

/* ---------- backup ---------- */
async function exportData() {
  const name = `zal-backup-${today()}.json`;
  const file = new File([JSON.stringify(db)], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Резервная копия' }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(file), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
}
async function importFile(f) {
  try {
    const d = JSON.parse(await f.text());
    if (!(d && d.v === 1 && Array.isArray(d.days) && d.log && typeof d.log === 'object')) throw 0;
    if (!confirm('Заменить все текущие данные данными из копии?')) return;
    db = d; save(); ui.prog.view = 'list'; render(); toast('Данные загружены');
  } catch (e) { toast('Это не похоже на файл резервной копии'); }
}

/* ---------- rest timer (only visual signal) ---------- */
let timer = null, tState = '';
try { timer = JSON.parse(localStorage.getItem(TKEY)); } catch (e) {}
function startTimer(sec, label) {
  timer = { end: Date.now() + sec * 1000, total: sec, label };
  localStorage.setItem(TKEY, JSON.stringify(timer)); tick(true);
}
function stopTimer() { timer = null; localStorage.removeItem(TKEY); tick(true); }
function tick(force) {
  const el = $('#timer');
  if (timer && Date.now() - timer.end > 10 * 60e3) { timer = null; localStorage.removeItem(TKEY); }
  if (!timer) {
    if (tState !== 'off' || force) { el.className = 'timer hidden'; el.innerHTML = ''; delete el.dataset.a; tState = 'off'; }
    return;
  }
  const left = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000)), st = left > 0 ? 'run' : 'done';
  if (st !== tState || force) {
    tState = st;
    el.className = 'timer' + (st === 'done' ? ' done' : '');
    el.innerHTML = st === 'run'
      ? `<div class="tt"></div><div class="lbl">Отдых · ${esc(timer.label)}</div><button class="icon-btn" data-a="timerOff" aria-label="Остановить таймер">${ic('x')}</button><div class="bar"></div>`
      : `<div class="tt">${ic('check')}</div><div class="lbl">Отдых окончен · ${esc(timer.label)}</div><button class="icon-btn" data-a="timerOff" aria-label="Закрыть">${ic('x')}</button>`;
    if (st === 'done') el.dataset.a = 'timerOff'; else delete el.dataset.a;
  }
  if (st === 'run') {
    el.querySelector('.tt').textContent = mmss(left);
    el.querySelector('.bar').style.width = (left / timer.total * 100) + '%';
  }
}
setInterval(tick, 250);

/* ---------- start ---------- */
render(); tick(true);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
