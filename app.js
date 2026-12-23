/* RAPTOM: інтерактивний прототип. Усі дані лишаються лише в цьому браузері. */

const KEY = 'raptom.v2', OLD = 'raptom.v1';
const MIN = 60e3, DAY = 864e5;
const q = new URLSearchParams(location.search);
const DEMO = q.get('demo'); // ?demo=home&theme=dark показує один екран із тестовими даними
const IN_TG = !!(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData); // відкрито всередині Telegram: нагадування шле бот
const MONO = ['language', 'welcome', 'verify', 'guide'];
const NAV = [['home', 'home', 'Головна'], ['moves', 'moves', 'Тренування'], ['progress', 'chart', 'Прогрес'], ['settings', 'tune', 'Ще']];
const SKIP = { public: 'На людях', road: 'У дорозі', busy: 'Зайнятий', tired: 'Немає сил' };
const FOCUS = [['any', 'Будь-яка'], ['face', 'Обличчя<br>й щелепа'], ['neck', 'Шия й очі'], ['body', 'Тіло']];
const BODY = ['breath', 'stretch', 'strength', 'cardio'];
const SIDES = ['ЛІВА СТОРОНА', 'ПРАВА СТОРОНА'];
const SWITCH_SEC = 4, COUNT_SEC = 5, MAX_COUNT = 24;
/* ---------- тренування: набір вправ під настрій тіла ----------
   pat — послідовність категорій, з якої добираємо вправи; rank — порядок у готовому наборі; max — найвищий рівень навантаження */
const MODES = {
  warm: { t: 'Розім’ятись', d: 'Дихання, шия, спина, легка сила. Без поту', pat: ['breath', 'neck', 'stretch', 'neck', 'stretch', 'strength'], rank: ['breath', 'neck', 'stretch', 'strength'], max: 0 },
  calm: { t: 'Спокійно', d: 'Шия, очі, обличчя й дихання. Тихо й без стрибків', pat: ['neck', 'face', 'breath', 'face', 'neck', 'breath'], rank: ['neck', 'face', 'breath'], max: 0 },
  active: { t: 'Активно', d: 'Розтяжка, сила й швидкі рухи. Наприкінці дихання', pat: ['stretch', 'strength', 'cardio', 'strength', 'cardio', 'breath'], rank: ['stretch', 'strength', 'cardio', 'breath'], max: 2 },
};
const ZONES = [['face', 'Щелепа'], ['neck', 'Шия й очі'], ['stretch', 'Спина'], ['strength', 'Ноги й сила']];

/* ---------- утиліти ---------- */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayDiff = (a, b) => Math.round((fromIso(b) - fromIso(a)) / DAY);
const hm = ts => new Date(ts).toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const plural = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; };
/* скільки триватиме вправа (точно) */
const secText = s => s < 60 ? `${s} с` : s % 60 ? `${Math.floor(s / 60)} хв ${s % 60} с` : `${s / 60} хв`;
/* скільки вже зроблено: одна формула для Головної, «Готово» і Прогресу */
const formatTotalTime = totalSec => { const s = Math.round(totalSec) || 0; return s < 60 ? `${s} с` : `${Math.round(s / 60)} хв`; };
const sumSec = list => list.reduce((a, l) => a + (+l.sec || 0), 0);
const exOf = id => byId(id) || EX[0];
const logName = l => (byId(l.id) ? byId(l.id).n : 'Вправа');
const demoNow = (() => { const d = new Date(); d.setHours(15, 10, 0, 0); return d.getTime(); })();
const nowTs = () => (DEMO ? demoNow : Date.now());
const buzz = p => { try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(p); } catch {} };

/* ---------- стан і міграція ---------- */
function fresh() {
  const now = new Date(), y = now.getFullYear();
  let end = new Date(y, 1, 7);
  if (end <= addDays(now, 7)) end = new Date(y + 1, 1, 7);
  return { v: 3, lang: 'uk', langPicked: false, theme: 'auto', sound: true, fastStart: false, onboarded: false, guided: false, name: '', goal: null, state: 0, cats: [], count: 3, dur: 60, from: 10, to: 20,
    start: iso(now), end: iso(end), focus: 'any', tr: { mode: 'warm', mins: 10, zones: [] }, quiet: '', missedPending: 0, log: [], events: [], hurt: [], recent: [], plan: null,
    snooze: null, cur: null, factor: 1, factorBeforeRate: null, auth: { in: false, guest: false, email: '', since: 0 } };
}
const mapCat = c => (Object.hasOwn(CATS, c) ? c : Object.hasOwn(CAT_OLD, c) ? CAT_OLD[c] : null);
const mapGoal = g => (GOALS.some(x => x.id === g) ? g : Object.hasOwn(GOAL_OLD, g) ? GOAL_OLD[g] : null);
function sanitize(s, o, fromV1) {
  const arr = a => (Array.isArray(a) ? a : []), num = (v, a, b, d) => (Number.isFinite(+v) && v !== null && v !== '' ? clamp(+v, a, b) : d);
  const cats = arr(s.cats);
  if (fromV1 && cats.includes('mobility') && !cats.includes('breath')) cats.push('breath'); // «Дихання» у v1 жило в «Мобільності»
  s.cats = [...new Set(cats.map(mapCat).filter(Boolean))];
  s.goal = mapGoal(s.goal);
  if (!s.cats.length && s.onboarded) s.cats = [...(GOALS.find(g => g.id === s.goal) || GOALS[3]).cats];
  s.hurt = [...new Set(arr(s.hurt).filter(id => byId(id)))]; s.recent = arr(s.recent).filter(id => byId(id));
  /* журнал не губимо: навіть якщо вправу перейменовано, її час і день лишаються в прогресі */
  s.log = arr(s.log).filter(l => l && Number.isFinite(+l.ts)).map(l => {
    const r = { ...l, ts: +l.ts, sec: Math.max(0, Math.round(+l.sec) || 0) };
    for (const k of ['c', 'cat']) if (r[k]) r[k] = mapCat(r[k]) || r[k];
    return r;
  });
  s.events = arr(s.events).filter(e => e && e.type && Number.isFinite(e.ts)).map(e => (e.type === 'miss' ? { ...e, type: 'missed' } : e));
  s.state = num(s.state, 0, 2, 0); s.count = Math.round(num(s.count, 1, MAX_COUNT, 3)); if (!['uk', 'en'].includes(s.lang)) s.lang = 'uk'; s.langPicked = !!s.langPicked || !!s.onboarded; s.dur = [30, 60, 120, 180].includes(+s.dur) ? +s.dur : 60;
  s.from = Math.round(num(s.from, 0, 23, 10)); s.to = Math.round(num(s.to, s.from + 1, 24, 20));
  if (!FOCUS.some(f => f[0] === s.focus)) s.focus = 'any';
  const tr = s.tr && typeof s.tr === 'object' ? s.tr : {};
  s.tr = { mode: MODES[tr.mode] ? tr.mode : 'warm', mins: [5, 10, 15].includes(+tr.mins) ? +tr.mins : 10, zones: arr(tr.zones).filter(z => ZONES.some(x => x[0] === z)) };
  s.guided = !!s.guided || !!s.onboarded; s.fastStart = !!s.fastStart; s.sound = s.sound !== false;
  if (!['auto', 'light', 'dark'].includes(s.theme)) s.theme = 'auto';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.start || '')) s.start = iso(new Date());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.end || '')) s.end = fresh().end;
  if (s.cur && !byId(s.cur)) s.cur = null;
  s.snooze = num(s.snooze, 0, Infinity, null);
  if (!s.plan || !Array.isArray(s.plan.slots)) s.plan = null;
  s.auth = { in: false, guest: false, email: '', since: 0, ...(s.auth && typeof s.auth === 'object' ? s.auth : {}) };
  delete s.auth.ph; // раніше тут лежав відбиток пароля: стираємо, паролі не зберігаємо
  if (fromV1 && s.onboarded) s.auth.guest = true; // старі користувачі не бачать екран акаунта
  s.name = String(s.name || '').slice(0, 20);
  /* у v2 коефіцієнт рахувався з журналу: переносимо його значення */
  const rated = s.log.filter(l => l.rate).slice(-8);
  s.factor = Number.isFinite(o.factor) ? clamp(o.factor, .5, 1.6) : clamp(1 + rated.reduce((a, l) => a + (l.rate === 'easy' ? .08 : l.rate === 'hard' ? -.08 : 0), 0), .5, 1.6);
  s.factorBeforeRate = null; s.missedPending = num(s.missedPending, 0, 99, 0); s.v = 3;
  for (const k of ['mode', 'plus', 'ctxf', 'askWhere', 'hintOff', 'bannerOff']) delete s[k];
  return s;
}
function load() {
  let raw = null, fromV1 = false;
  try { raw = localStorage.getItem(KEY); if (!raw) { raw = localStorage.getItem(OLD); fromV1 = !!raw; } } catch {}
  let o = {}; try { o = raw ? JSON.parse(raw) : {}; } catch { o = {}; }
  if (!o || typeof o !== 'object' || Array.isArray(o)) o = {};
  return sanitize({ ...fresh(), ...o }, o, fromV1);
}
let S = DEMO ? fresh() : load();
const save = () => { if (!DEMO) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const logEvent = (type, extra) => { S.events.push({ ts: Date.now(), type, ...extra }); if (S.events.length > 500) S.events = S.events.slice(-500); };

let view = 'welcome', step = 1, gs = 0, filter = 'all', mtab = 'train', W = null, SER = null, sdone = null, prep = null, last = null, run = null, T = null, toastT = 0, seen = '', M = null;
let authCtx = { mode: 'create', next: 'ready' }, form = { email: '', pass: '', agree: false, err: {} }, pending = null, otp = '', cd = 0, cdT = 0;

/* ---------- підбір вправи ---------- */
const allowed = e => e.lvl <= S.state && !S.hurt.includes(e.id);
const inFocus = (e, f) => f === 'any' || (f === 'body' ? BODY.includes(e.c) : e.c === f);
/* фокус ніколи не виходить за свою зону; «Будь-яка» і нагадування беруть обрані категорії */
function pick({ focus = 'any', ctx, not } = {}) {
  let pool = EX.filter(e => allowed(e) && inFocus(e, focus) && (!ctx || e.ctx === ctx));
  if (focus === 'any') { const mine = pool.filter(e => S.cats.includes(e.c)); if (mine.length) pool = mine; }
  for (const skip of [[not, ...S.recent], [not]]) { const rest = pool.filter(e => !skip.includes(e.id)); if (rest.length) { pool = rest; break; } }
  if (!pool.length) return null;
  const e = pool[Math.floor(Math.random() * pool.length)];
  S.recent = [e.id, ...S.recent.filter(x => x !== e.id)].slice(0, 5);
  return e.id;
}
/* базову тривалість множимо на коефіцієнт оцінок; двобічні округлюємо так, щоб половини були рівні */
const length = id => { const e = exOf(id), r = e.sides ? 10 : 5; return clamp(Math.round(S.dur * (e.s / 60) * S.factor / r) * r, e.sides ? 20 : 15, 300); };
const suggest = () => { S.cur = pick({ focus: S.focus, not: S.cur }); };
const refreshPick = () => { const e = byId(S.cur); if (S.onboarded && (!e || !allowed(e) || !inFocus(e, S.focus) || (S.focus === 'any' && !S.cats.includes(e.c) && EX.some(x => allowed(x) && S.cats.includes(x.c))))) suggest(); };

/* «Карта тіла»: скільки секунд за 7 днів дісталось кожній частині тіла */
function bodyWeek() {
  const from = nowTs() - 7 * 864e5, by = {}; Object.keys(CATS).forEach(k => by[k] = 0);
  S.log.forEach(l => { const e = byId(l.id); if (e && l.ts >= from) by[e.c] += l.sec; });
  return by;
}
function neglected() { const by = bodyWeek(); if (!S.log.length) return null; return ZONES.map(z => z[0]).sort((a, b) => by[a] - by[b])[0]; }
function bodyLine(by) {
  if (!S.log.length) return 'Тут буде видно, яким частинам тіла дісталось уваги.';
  const low = Object.keys(by).sort((a, b) => by[a] - by[b])[0];
  return by[low] === 0 ? `Найбільше чекає: ${CATS[low].toLowerCase()}.` : `Рухались усі частини тіла. Найменше: ${CATS[low].toLowerCase()}.`;
}
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const setTime = items => sumSec(items.map(id => ({ sec: length(id) }))) + 10 * Math.max(0, items.length - 1);
function buildSet() {
  const t = S.tr, m = MODES[t.mode], target = t.mins * 60, pat = [...t.zones.flatMap(c => [c, c]), ...m.pat], rank = [...new Set([...m.rank, ...t.zones])];
  const pools = {}, poolOf = c => pools[c] || (pools[c] = shuffle(EX.filter(e => e.c === c && allowed(e) && e.lvl <= Math.max(m.max, t.zones.includes(c) ? 1 : 0))));
  const items = []; let total = 0, i = 0;
  for (let guard = 0; total < target * .92 && guard < 80; guard++) {
    if (pat.every(c => !poolOf(c).length)) break;
    const e = poolOf(pat[i++ % pat.length]).pop(); if (!e) continue;
    const add = length(e.id) + (items.length ? 10 : 0); if (items.length && total + add > target * 1.25) continue;
    items.push(e.id); total += add;
  }
  return items.sort((a, b) => rank.indexOf(byId(a).c) - rank.indexOf(byId(b).c));
}
function trainHtml() {
  if (!W) W = buildSet();
  const n = W.length, m = MODES[S.tr.mode], ng = neglected(), ngOn = ng && !S.tr.zones.includes(ng);
  return `${ngOn ? `<button class="nudge" data-act="trzone:${ng}"><span><b>Цього тижня мало: ${CATS[ng].toLowerCase()}</b><span class="small">Додати до набору</span></span>${ic('plus')}</button>` : ''}
    <div class="card set"><p class="h2">Що хочеш зараз?</p>${seg(Object.entries(MODES).map(([k, v]) => [k, v.t]), 'trmode', S.tr.mode, 'Тип тренування')}<p class="small muted">${m.d}${S.tr.mode === 'active' && S.state < 2 ? `. Зараз у тебе «${STATES[S.state].t}», тому рухи м’якші` : ''}</p>
    <p class="h2" style="margin-top:4px">Скільки часу?</p>${seg([[5, '5 хв'], [10, '10 хв'], [15, '15 хв']], 'trmins', S.tr.mins, 'Скільки часу')}</div>
    <div class="card set"><div><p class="h2">Що напружене?</p><p class="small muted">Необов’язково. Додамо більше таких вправ</p></div><div class="chips wrap" role="group" aria-label="Що напружене">${ZONES.map(([k, t]) => `<button class="chip" data-act="trzone:${k}" aria-pressed="${S.tr.zones.includes(k)}">${t}</button>`).join('')}</div></div>
    ${btn(n ? `Почати · ${n} ${plural(n, 'вправа', 'вправи', 'вправ')}, ≈ ${formatTotalTime(setTime(W))}` : 'Немає вправ для набору', 'trstart', { icon: 'play', off: !n })}
    <div class="row between" style="padding:8px 8px 0"><p class="h2">Твій набір</p><button class="link inl row" style="gap:6px;min-height:44px" data-act="trshuffle">${ic('swap')}Перемішати</button></div>
    ${n ? W.map((id, i) => `<div class="move item"><span class="thumb">${fig(id)}</span><button class="grow tl" data-act="detail:${id}"><b>${i + 1}. ${exOf(id).n}</b><span class="small muted">${secText(length(id))} · ${exOf(id).zone}</span></button><button class="round" data-act="trswap:${i}" aria-label="Замінити: ${exOf(id).n}">${ic('swap')}</button><button class="round" data-act="trdel:${i}" aria-label="Прибрати: ${exOf(id).n}">${ic('close')}</button></div>`).join('') : '<p class="muted" style="padding:8px">Набір порожній. Натисни «Перемішати».</p>'}`;
}
function serGo() { const id = SER.items[SER.idx]; if (S.fastStart) startTimer(id, true); else openPrep(id, 'series'); }
function finishSeries() {
  const done = SER.done; sdone = { done, sec: sumSec(done) }; SER = null; suggest(); save(); beep('end'); buzz([100, 60, 100, 60, 200]); go2('done');
}
function endSeries() { stopTimer(); if (SER.done.length) finishSeries(); else { SER = null; go2('home'); } }
function nextInSeries() { SER.idx++; if (SER.idx >= SER.items.length) return finishSeries(); serGo(); }
function markHurt(id) { if (!S.hurt.includes(id)) S.hurt.push(id); S.state = 0; logEvent('hurt', { ex: id }); W = null; refreshPick(); save(); go2('home'); toast('<b>Вправу прибрано.</b> Увімкнено «Відновлююсь»'); }
const doneSeries = () => `<div class="view full" tabindex="-1"><div class="head" style="padding-top:24px"><h1 class="display">Тренування завершено</h1><p class="muted" style="margin-top:10px">Час руху: ${formatTotalTime(sdone.sec)}</p></div>
  <div class="card mono tally"><p class="num">${sdone.done.length}</p><p class="h2">${plural(sdone.done.length, 'вправа', 'вправи', 'вправ')} зроблено</p>${fig('breath')}</div>
  <div class="card"><ul class="reasons">${sdone.done.map(l => `<li><span>${logName(l)}</span><b>${formatTotalTime(l.sec)}</b></li>`).join('')}</ul></div>
  <button class="link" data-act="hurtser">Було боляче</button><div class="grow"></div>${cta(btn('На Головну', 'home'))}</div>`;

/* ---------- нагадування: вікно ділимо на рівні відрізки, у кожному один випадковий момент ---------- */
function makePlan(now = Date.now()) {
  const d = new Date(now), at = h => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h).getTime();
  const past = S.plan && S.plan.date === iso(d) ? S.plan.slots.filter(s => s.fired) : [];
  const a = Math.max(at(S.from), now + 2 * MIN), b = at(S.to), want = S.count - past.length;
  const n = b - a < 15 * MIN || want < 1 ? 0 : Math.min(want, Math.max(1, Math.floor((b - a) / (15 * MIN))));
  const w = (b - a) / (n || 1);
  S.plan = { date: iso(d), slots: [...past, ...Array.from({ length: n }, (_, i) => ({ a: a + i * w, b: a + (i + 1) * w, ts: a + (i + 0.1 + Math.random() * 0.8) * w, fired: false }))] };
}
const nextSlot = () => S.plan && S.plan.slots.find(s => !s.fired);
const todayLog = () => S.log.filter(l => iso(new Date(l.ts)) === iso(new Date(nowTs())));

function tick() {
  if (DEMO || !S.onboarded) return;
  const now = Date.now(), today = iso(new Date());
  if (!S.plan || S.plan.date !== today) {
    /* день змінився: незакриті вчорашні нагадування записуємо як пропущені, а не губимо */
    if (S.plan && S.plan.date !== S.quiet) S.plan.slots.forEach(s => { if (!s.fired && s.ts < now) logEvent('missed', { ts: s.ts }); });
    makePlan(); save(); if (view === 'home' && !M) render();
  }
  const quiet = S.quiet === today; let due = false, missed = 0;
  const miss = ts => { logEvent('missed', { ts }); missed++; };
  if (S.snooze && S.snooze <= now) { if (!quiet) { if (now - S.snooze < 30 * MIN) due = true; else miss(S.snooze); } S.snooze = null; }
  S.plan.slots.forEach(s => {
    if (s.fired || s.ts > now) return;
    s.fired = true;
    if (quiet) return;
    if (now - s.ts < 30 * MIN) due = true; else miss(s.ts);
  });
  if (missed) S.missedPending += missed;
  const free = !M && NAV.some(n => n[0] === view);
  if (due && !free) S.snooze = now + 5 * MIN; // людина зайнята в застосунку: нагадаємо трохи згодом
  save();
  if (due && free) return fire();
  if (S.missedPending > 0 && free) askMissed();
}
function askMissed() {
  const n = S.missedPending;
  modal({ t: `Пропущено ${n} ${plural(n, 'нагадування', 'нагадування', 'нагадувань')}`, d: 'Нічого страшного. Зробити одну вправу зараз?', ok: 'Зробити зараз', cancel: 'Пізніше',
    onOk: () => { M = null; S.missedPending = 0; save(); fire(); return false; }, onCancel: () => { S.missedPending = 0; save(); } });
}
function fire() {
  const id = pick(); if (!id) { M = null; return render(); }
  logEvent('fire', { ex: id }); save();
  const e = exOf(id);
  if ('Notification' in window && Notification.permission === 'granted') {
    try { const n = new Notification(I18N.t('Раптом: ' + e.n), { body: I18N.t(`. Почнемо?`), tag: 'raptom' }); n.onclick = () => { window.focus(); n.close(); }; } catch {}
  }
  buzz([120, 60, 120]); M = null; openPrep(id, 'reminder');
}
function openPrep(id, from) { prep = { id, from }; seen = ''; go2('prep'); }

/* ---------- звук: м’які синусоїди, Web Audio ---------- */
let AC = null;
function audio() {
  if (!S.sound) return null;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume().catch(() => {}); return AC; } catch { return null; }
}
const SND = { go: [[660, .16], [880, .22]], step: [[740, .18]], side: [[660, .16], [550, .24]], end: [[660, .16], [880, .16], [1047, .34]], test: [[740, .18]] };
function beep(name) {
  const ac = audio(); if (!ac) return; let t = ac.currentTime + .02;
  for (const [f, d] of SND[name]) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); t += d + .05;
  }
}

/* ---------- таймер ----------
   phase: count (відлік 5 с, якщо ввімкнено) → go → [switch → go для другої сторони] → готово.
   half: скільки триває одна сторона (або вся вправа, якщо сторона одна). */
let wake = null;
async function lockScreen() {
  if (!navigator.wakeLock || wake || !run) return;
  try { const w = await navigator.wakeLock.request('screen'); if (!run) return w.release(); wake = w; w.addEventListener('release', () => { if (wake === w) wake = null; }); } catch {}
}
function startTimer(id, count) {
  const total = length(id);
  run = { id, total, half: exOf(id).sides ? total / 2 : total, side: 0, phase: 'go', left: 0, end: 0, paused: false, step: -1 };
  audio(); lockScreen(); view = 'timer';
  if (count) enter('count', COUNT_SEC); else { beep('go'); enter('go', run.half); }
}
function enter(ph, sec) { run.phase = ph; run.left = sec; run.end = Date.now() + sec * 1000; run.paused = false; run.step = -1; render(); }
function stopTimer() { run = null; if (wake) { wake.release().catch(() => {}); wake = null; } }
const elapsed = () => run.side * run.half + (run.phase === 'go' ? run.half - run.left : run.phase === 'switch' ? run.half : 0);
function timerFrame() {
  if (view !== 'timer' || !run || run.paused || DEMO) return;
  run.left = Math.max(0, (run.end - Date.now()) / 1000);
  if (run.left > 0) return paintTimer();
  advance();
}
function advance() {
  if (run.phase === 'count') { beep('go'); buzz(80); return enter('go', run.half); }
  if (run.phase === 'switch') { run.side = 1; beep('go'); buzz(80); return enter('go', run.half); }
  if (exOf(run.id).sides && run.side === 0) { beep('side'); buzz([80, 40, 80]); return enter('switch', SWITCH_SEC); }
  finish(run.total);
}
function finish(sec) {
  last = { id: run.id, sec, ts: Date.now(), rate: null };
  if (SER) { S.log.push(last); SER.done.push(last); save(); stopTimer(); if (SER.idx + 1 >= SER.items.length) return (SER.idx++, finishSeries()); beep('step'); buzz(60); return nextInSeries(); }
  S.log.push(last); S.factorBeforeRate = S.factor; suggest(); save(); stopTimer(); beep('end'); buzz([100, 60, 100, 60, 200]); go2('done');
}
/* активний крок за stepSec, розтягнутим на тривалість однієї сторони */
function stepAt(e, t, half) {
  const k = half / e.stepSec.reduce((a, b) => a + b, 0); let acc = 0;
  for (let i = 0; i < e.stepSec.length; i++) { acc += e.stepSec[i] * k; if (t < acc || i === e.stepSec.length - 1) return { i, left: Math.max(0, acc - t) }; }
}
/* активна фаза для 'cycle': той крок, чия частка циклу почалась останньою */
function beatAt(e, ph) {
  let best = -1, late = -1;
  e.beat.forEach((b, i) => { if (b === null) return; if (b <= ph && (best < 0 || b > e.beat[best])) best = i; if (late < 0 || b > e.beat[late]) late = i; });
  return best < 0 ? late : best;
}
const FAST = 1.2; // швидші за це цикли не підсвічуємо, щоб не миготіло: лишається ритм-маркер
const RING = 2 * Math.PI * 154;
const byRef = id => document.getElementById(id);
const put = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
function paintTimer() {
  const c = byRef('clock'); if (!c || !run) return;
  const e = exOf(run.id), s = Math.ceil(run.left - .001), go = run.phase === 'go';
  put(c, go ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s));
  const ring = byRef('ring'); if (ring) ring.style.strokeDashoffset = RING * (1 - run.left / (go ? run.half : run.phase === 'count' ? COUNT_SEC : SWITCH_SEC));
  phone.querySelector('.timer').classList.toggle('heat', go && s <= 10 && (!e.sides || run.side === 1));
  if (!go) return;
  let i = -1;
  if (e.mode === 'cycle') { if (e.p >= FAST) i = beatAt(e, DEMO ? .2 : phase(e)); }
  else {
    const st = stepAt(e, run.half - run.left, run.half); i = st.i;
    if (run.step !== i) { if (run.step >= 0 && i > run.step) { beep('step'); buzz(40); } run.step = i; put(byRef('live'), `Крок ${i + 1}. ${e.how[i]}`); }
    let cue = ''; if (e.cue) { const on = !run.paused && i === 1, ph = phase(e); cue = on ? e.cue.filter(x => x[0] <= ph).pop()[1] : ''; }
    put(byRef('hint'), `Крок ${i + 1} з ${e.how.length} · ще ${Math.max(1, Math.ceil(st.left - .001))} с`); const cu = byRef('cue'); if (cu) put(cu, cue);
  }
  phone.querySelectorAll('.live li').forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('past', e.mode !== 'cycle' && k < i); if (k === i && e.mode !== 'cycle') li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
}

/* ---------- частини ---------- */
const round = (icon, act, label, cls = '') => `<button class="round ${cls}" data-act="${act}" aria-label="${label}">${ic(icon)}</button>`;
const btn = (t, act, { off, icon = 'right' } = {}) => `<button class="btn" data-act="${act}" ${off ? 'disabled' : ''}><span>${t}</span><span class="dot">${ic(icon)}</span></button>`;
const cta = html => `<div class="cta">${html}</div>`;
const opt = (t, d, act, on) => `<button class="opt" data-act="${act}" aria-pressed="${!!on}"><span><b>${t}</b>${d ? `<span class="small muted">${d}</span>` : ''}</span><span class="mark">${ic('check')}</span></button>`;
const seg = (items, act, val, label) => `<div class="seg" role="group" aria-label="${label}">${items.map(([v, t]) => `<button data-act="${act}:${v}" aria-pressed="${String(v) === String(val)}">${t}</button>`).join('')}</div>`;
const stepper = (val, act, label) => `<div class="stepper" role="group" aria-label="${label}">${round('minus', act + ':-1', 'Менше')}<span class="num" aria-live="polite">${val}</span>${round('plus', act + ':1', 'Більше')}</div>`;
const sw = (t, d, act, on) => `<button class="sw" role="switch" aria-checked="${on}" data-act="${act}"><span><b>${t}</b><span class="small muted">${d}</span></span><i></i></button>`;
const langSeg = () => seg([['uk', 'Українська'], ['en', 'English']], 'lang', q.get('lang') || S.lang, 'Мова / Language');
const rowBtn = (t, d, act, icon = 'right') => `<button class="card row between" data-act="${act}"><span><b class="row-t">${t}</b><span class="small muted">${d}</span></span>${ic(icon)}</button>`;
const title = (t, d = '') => `<div class="head"><h1 class="display" style="font-size:36px">${t}</h1>${d ? `<p class="muted" style="margin-top:6px">${d}</p>` : ''}</div>`;
const initials = () => { const n = (S.name || '').trim(); return n ? n.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() : S.auth.email ? S.auth.email[0].toUpperCase() : 'R'; };
const avatar = sm => `<span class="avatar ${sm ? 'sm' : ''}" aria-hidden="true">${esc(initials())}</span>`;
function controls() {
  return `<div class="card set"><div><p class="h2">Нагадувань на день</p><p class="small muted">Одне нагадування — одна вправа. Торкнись числа, щоб ввести своє</p></div>${stepper(`<input class="num-in" id="count-in" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" value="${S.count}" aria-label="Нагадувань на день">`, 'count', 'Нагадувань на день')}${S.count > (S.to - S.from) * 4 ? '<p class="small muted">У такому вікні прийде не більше одного нагадування на 15 хвилин.</p>' : ''}</div>
  <div class="card set"><p class="h2">Тривалість вправи</p>${seg([[30, '30 с'], [60, '1 хв'], [120, '2 хв'], [180, '3 хв']], 'dur', S.dur, 'Тривалість вправи')}</div>`;
}
function windowCard() {
  const one = (t, v, a) => `<div class="card set"><p class="kicker">${t}</p><span class="num" aria-live="polite">${v}:00</span><div class="row">${round('minus', a + ':-1', `${t}: раніше`)}${round('plus', a + ':1', `${t}: пізніше`)}</div></div>`;
  return `<div class="grid2">${one('Початок', S.from, 'from')}${one('Кінець', S.to, 'to')}</div>
  <button class="chip allday" data-act="allday" aria-pressed="${S.from === 0 && S.to === 24}">Цілодобово</button>`;
}
function timeline(slot) {
  const d = new Date(nowTs()), now = nowTs(), at = h => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h).getTime(), a = at(S.from), b = at(S.to);
  const pc = t => clamp((t - a) / (b - a) * 100, 0, 100).toFixed(1);
  const sg = slot ? `<i class="seg" style="left:${pc(slot.a)}%;width:${(pc(slot.b) - pc(slot.a)).toFixed(1)}%"></i>` : '';
  const done = todayLog().map(l => `<b class="mk" style="left:${pc(l.ts)}%"></b>`).join('');
  const cur = now >= a && now <= b ? `<em class="cur" style="left:${pc(now)}%"></em>` : '';
  return `<div class="tl" role="img" aria-label="День від ${S.from}:00 до ${S.to}:00, виконано ${todayLog().length}"><div class="tl-track">${sg}${done}${cur}</div><div class="tl-ends"><span>${S.from}:00</span><span>${S.to}:00</span></div></div>`;
}
const field = (id, label, type, val, err, auto) => `<div class="fld"><label for="${id}" class="kicker">${label}</label><input class="field" id="${id}" type="${type}" ${type === 'email' ? 'inputmode="email"' : ''} autocomplete="${auto}" value="${esc(val)}" ${err ? `aria-invalid="true" aria-describedby="${id}-e"` : ''}>${err ? `<p class="err" id="${id}-e" role="alert">${ic('close')}${err}</p>` : ''}</div>`;
const steps = e => `<ol class="how">${e.how.map((t, i) => `<li><span>${i + 1}</span><p>${t}</p></li>`).join('')}</ol>`;
const technique = e => `${steps(e)}${e.pressure || e.tempo ? `<dl class="facts">${e.pressure ? `<div><dt>Тиск</dt><dd>${e.pressure}</dd></div>` : ''}${e.tempo ? `<div><dt>Темп</dt><dd>${e.tempo}</dd></div>` : ''}</dl>` : ''}`;
const feelBox = e => `<div class="feel"><b>Відчуття та стоп-сигнал</b><p>${e.feel}</p></div>`;

/* ---------- екрани ---------- */
const V = {
  language: () => `<div class="view full" tabindex="-1">
    <div class="row" style="padding:6px 8px;gap:8px">${LOGO}<span class="h2">raptom</span></div>
    <div class="grow"></div>
    <div class="head" data-no-i18n><h1 class="display" style="font-size:40px">Обери мову<br>Choose language</h1></div>
    <div class="set" style="gap:var(--s2);margin-top:var(--s5)" data-no-i18n>
      ${[['uk', 'Українська', 'Продовжити українською'], ['en', 'English', 'Continue in English']].map(([k, t, d]) => `<button class="opt langopt" lang="${k}" data-act="picklang:${k}"><span><b>${t}</b><span class="small muted">${d}</span></span>${ic('right')}</button>`).join('')}
    </div>
    <p class="small muted center" data-no-i18n style="margin-top:var(--s5)">Мову можна змінити в «Ще» · You can change it in “More”</p>
    <div class="grow"></div></div>`,
  welcome: () => `<div class="view full" tabindex="-1">
    <div class="row" style="padding:6px 8px;gap:8px">${LOGO}<span class="h2">raptom</span><span class="grow"></span><button class="chip" data-act="language" data-no-i18n aria-label="Мова / Language">${(q.get('lang') || S.lang) === 'en' ? 'EN' : 'UA'}</button></div>
    <div class="hero-fig">${fig('jab-cross')}</div>
    <div class="head"><h1 class="display">Раптом час порухатись</h1>
    <p class="muted" style="margin-top:14px">Одна коротка вправа в несподіваний момент дня. Пам’ятати не треба: ми нагадаємо.</p></div>
    ${cta(`${btn('Почати', 'start')}<button class="link" data-act="have">У мене вже є акаунт</button>`)}</div>`,

  onb: () => {
    const pages = {
      1: ['Навіщо тобі рух?', 'Підберемо вправи під ціль.', GOALS.map(g => opt(g.t, g.d, 'goal:' + g.id, S.goal === g.id)).join(''), !!S.goal],
      2: ['Як ти зараз?', 'Від цього залежить навантаження. Змінити можна будь-коли.', STATES.map((s, i) => opt(s.t, s.d, 'state:' + i, S.state === i)).join('') + '<p class="small muted" style="padding:12px 8px">Це не медична порада. Якщо хворієш або маєш травму, спершу поговори з лікарем.</p>', true],
      3: ['Що надсилати?', S.state === 0 && S.cats.includes('cardio') ? 'Активні вправи прийдуть, коли зміниш стан на «У нормі».' : 'Обери хоча б одну категорію.', `<div class="grid2">${Object.entries(CATS).map(([k, t]) => `<button class="opt catopt" data-act="cat:${k}" aria-pressed="${S.cats.includes(k)}"><b>${t}</b>${fig(CAT_FIG[k])}<span class="mark">${ic('check')}</span></button>`).join('')}</div>`, S.cats.length > 0],
      4: ['Скільки й коли нагадувати?', 'Нагадування приходить у випадковий момент і пропонує одну коротку вправу.', controls() + '<p class="h2 sect">Коли можна турбувати?</p>' + windowCard(), true],
      5: ['Як тебе звати?', 'Ім’я збережеться лише на цьому пристрої.', `<input class="field" id="name" maxlength="20" autocomplete="given-name" placeholder="Твоє ім’я" aria-label="Твоє ім’я" value="${esc(S.name)}">`, true],
    };
    const [t, d, body, ok] = pages[step];
    return `<div class="view full" tabindex="-1">${stepHead(step, 'back')}
      <div class="head"><h1 class="h1">${t}</h1><p class="muted" style="margin-top:8px">${d}</p></div><div class="set" style="gap:var(--s2)">${body}</div><div class="grow"></div>${cta(btn('Далі', 'next', { off: !ok }))}</div>`;
  },

  auth: () => {
    const login = authCtx.mode === 'login', e = form.err || {}, flow = authCtx.next === 'ready';
    return `<div class="view full" tabindex="-1">${flow ? stepHead(6, 'auth-back') : `<div class="row" style="margin-bottom:12px">${round('back', 'auth-back', 'Назад')}</div>`}
      <div class="head" style="padding-bottom:var(--s3)"><h1 class="h1">${login ? 'Увійти' : 'Створити акаунт'}</h1><p class="muted" style="margin-top:8px">Це необов’язково. Дані зберігаються на цьому пристрої.</p></div>
      <div class="set" style="gap:var(--s3)">
      ${seg([['create', 'Новий акаунт'], ['login', 'Увійти']], 'authtab', authCtx.mode, 'Новий акаунт або вхід')}
      ${field('f-email', 'Email', 'email', form.email, e.email, 'email')}
      ${field('f-pass', 'Пароль', 'password', form.pass, e.pass, login ? 'current-password' : 'new-password')}
      ${login ? '' : `<button class="check ${e.agree ? 'bad' : ''}" role="checkbox" aria-checked="${form.agree}" data-act="agree"><span class="box">${ic('check')}</span><span class="small">Я розумію, що вправи не замінюють лікаря.${e.agree ? `<span class="err" role="alert" style="padding:4px 0 0">${ic('close')}${e.agree}</span>` : ''}</span></button>`}
      <p class="small muted">Це демонстрація: пароль нікуди не надсилається й не зберігається. Не вводь свій справжній пароль.</p>
      </div><div class="grow"></div>
      ${cta(`${btn('Продовжити', 'authsubmit')}<button class="link" data-act="guest">Продовжити без акаунта</button>`)}</div>`;
  },

  verify: () => `<div class="view full" tabindex="-1"><div class="orb" aria-hidden="true"></div>
    <div class="row" style="margin-bottom:12px">${round('back', 'verify-back', 'Назад', 'glass')}</div>
    <div class="head" style="padding-top:24px"><h1 class="h1">Введи код</h1><p class="muted" style="margin-top:10px">Для ${esc(pending ? pending.email : '')}. Це прототип, лист не надсилається: підійдуть будь-які 4 цифри.</p></div>
    <div class="otp" id="otpbox">${[0, 1, 2, 3].map(i => `<span class="otp-box ${i === otp.length ? 'cur' : ''}" aria-hidden="true">${otp[i] || ''}</span>`).join('')}<input id="otp" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="one-time-code" aria-label="Код з 4 цифр" value="${otp}"></div>
    <div class="grow"></div>${cta(`${btn('Підтвердити', 'otp-ok', { off: otp.length < 4 })}<button class="link" id="resend" data-act="resend" ${cd > 0 ? 'disabled' : ''}>${resendText()}</button>`)}</div>`,

  ready: () => {
    const days = dayDiff(S.start, S.end) + 1;
    return `<div class="view full" tabindex="-1"><div class="head" style="padding-top:24px"><h1 class="display">План готовий</h1></div>
      <div class="card ink"><p class="kicker">До ${fromIso(S.end).toLocaleDateString(LOC(), { day: 'numeric', month: 'long' })}</p><p class="num" style="font-size:76px;margin:14px 0 6px;font-weight:600">${days}</p><p>${plural(days, 'день', 'дні', 'днів')} руху</p></div>
      <div class="grid2"><div class="card"><p class="num">${S.count}</p><p class="small muted" style="margin-top:8px">${plural(S.count, 'нагадування', 'нагадування', 'нагадувань')} на день</p></div>
      <div class="card"><p class="num">${S.from}–${S.to}</p><p class="small muted" style="margin-top:8px">години нагадувань</p></div></div>
      ${IN_TG
        ? `<div class="card set"><div class="row">${ic('bell')}<p class="h2">Сповіщення</p></div><p class="small muted">Нагадування приходять у чат із ботом, як звичайні повідомлення Telegram. Не вимикай звук цього чату.</p></div>`
        : `<div class="card set"><div class="row">${ic('bell')}<p class="h2">Сповіщення</p></div><p class="small muted">Нагадування приходять, поки ця сторінка відкрита.</p>
      <button class="btn2 solo" data-act="notify">Дозволити сповіщення</button></div>`}
      <div class="grow"></div>${cta(btn('Далі', 'enter'))}</div>`;
  },

  guide: () => {
    const P = [
      ['Ми нагадаємо самі', `Щодня між ${S.from}:00 і ${S.to}:00. Нагадувань на день: ${S.count}. Точний час — сюрприз, планувати нічого не треба.`, 'breath'],
      ['Спершу покажемо, як', 'Прочитай кроки без поспіху й натисни «Зрозуміло, почати». Кроки лишаються на екрані, а таймер підкаже, коли переходити далі.', 'lymph-sweep'],
      ['Не зараз? Не страшно', 'Відклади нагадування на зручний час. Пропущений день нічого не обнуляє. Якщо після вправи боляче, скажи нам, і ми її приберемо.', 'child'],
    ];
    const [t, d, f] = P[gs], end = gs === P.length - 1;
    return `<div class="view full" tabindex="-1"><div class="row between"><span class="kicker" style="padding-left:8px">${gs + 1} з ${P.length}</span><button class="link" data-act="gdone">Пропустити</button></div>
      <div class="hero-fig">${fig(f, true)}</div>
      <div class="head" style="padding-bottom:var(--s2)"><h1 class="display" style="font-size:36px">${t}</h1><p class="muted" style="margin-top:12px">${d}</p></div>
      <div class="steps" style="padding:8px;flex:none">${P.map((_, i) => `<span class="${i <= gs ? 'on' : ''}"></span>`).join('')}</div>
      ${cta(`${btn(end ? 'Зрозуміло' : 'Далі', end ? 'gdone' : 'gnext')}${gs ? '<button class="link" data-act="gback">Назад</button>' : ''}`)}</div>`;
  },

  home: () => {
    const now = new Date(nowTs()), today = iso(now), h = now.getHours();
    const hi = h < 5 ? 'Доброї ночі' : h < 12 ? 'Доброго ранку' : h < 18 ? 'Добрий день' : 'Добрий вечір';
    const n = nextSlot(), done = todayLog().length, paused = S.quiet === today, e = byId(S.cur);
    const snz = S.snooze && (!n || S.snooze <= n.b);
    const when = paused ? ['Пауза до завтра', 'Сьогодні більше не турбуємо'] : snz ? [`${iso(new Date(S.snooze)) === today ? 'О' : 'Завтра о'} ${hm(S.snooze)}`, 'Відкладене нагадування'] : n ? [`Між ${hm(n.a)} і ${hm(n.b)}`, 'Точний момент — сюрприз'] : [`Завтра з ${S.from}:00`, 'На сьогодні нагадувань більше немає'];
    const total = formatTotalTime(sumSec(S.log)), active = new Set(S.log.map(l => iso(new Date(l.ts)))).size, dk = isDark();
    return `<div class="view" tabindex="-1">
      <div class="row between head home-head"><div><p class="kicker">${now.toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1 class="h1" style="margin-top:4px">${hi}${S.name ? `, ${esc(S.name)}` : ''}</h1></div>${round(dk ? 'sun' : 'moon', 'flip', dk ? 'Світла тема' : 'Темна тема', 'glass')}</div>
      <section class="card ink" aria-label="Наступне нагадування"><p class="kicker">Наступне нагадування</p><p class="h1" style="font-size:27px;margin-top:6px">${when[0]}</p><p class="small muted" style="margin-top:4px">${when[1]}</p>
        ${timeline(!paused && !snz && n)}<div class="row between" style="margin-top:8px"><span>Сьогодні ${done} з ${S.count}</span><button class="link inl" data-act="pausetoday">${paused ? 'Увімкнути знову' : 'Пауза на сьогодні'}</button></div></section>
      <section class="card mono now" aria-label="Зробити зараз"><p class="h2">Зробити зараз</p>
        <div class="focus" role="group" aria-label="На що фокус">${FOCUS.map(([v, t]) => `<button data-act="focus:${v}" aria-pressed="${S.focus === v}">${t}</button>`).join('')}</div>
        ${e ? `<div class="offer"><div><b>${e.n}</b><span class="small muted">${e.zone}</span><span class="small muted">${secText(length(e.id))}${e.sides ? ' · 2 сторони' : ''}</span></div>${fig(e.id)}</div>` : '<p class="muted" style="padding:20px 0">Усі вправи цієї зони виключено. Повернути їх можна в Налаштуваннях.</p>'}
        ${btn('Почати цю вправу', 'now', { icon: 'play', off: !e })}<button class="btn2 solo" data-act="shuffle" ${e ? '' : 'disabled'}>${ic('swap')}Інша вправа</button><button class="link inl" data-act="moves">Хочеш більше? Зібрати тренування →</button></section>
      <div class="grid2"><div class="card"><p class="num">${active}</p><p class="small muted" style="margin-top:8px">${plural(active, 'Активний день', 'Активні дні', 'Активних днів')}</p></div>
      <div class="card"><p class="num">${total}</p><p class="small muted" style="margin-top:8px">Час руху</p></div></div></div>`;
  },

  /* спокійний екран перед вправою; він же опис вправи з бібліотеки */
  prep: () => {
    const e = exOf(prep.id), rem = prep.from === 'reminder', ser = prep.from === 'series', hurt = S.hurt.includes(e.id);
    return `<div class="view full" tabindex="-1"><div class="row between">${round(rem || ser ? 'close' : 'back', 'prepback', rem ? 'Закрити' : ser ? 'Завершити тренування' : 'Назад')}<span class="kicker">${ser ? `Тренування · ${SER.idx + 1} з ${SER.items.length}` : 'Підготовка'}</span>${rem ? '<button class="link inl" data-act="laterask">Не зараз</button>' : ser ? '<button class="link inl" data-act="serskip">Пропустити</button>' : '<span style="width:48px"></span>'}</div>
      ${rem ? `<button class="swapline" data-act="swapdesk">За столом? Потрібна інша вправа →</button>` : ''}
      <figure class="card mono scheme">${fig(e.id, true)}<figcaption>${e.rig === 'face' ? e.dir : e.dir || e.zone}</figcaption></figure>
      <div class="head" style="padding:8px 8px 4px"><h1 class="h1" style="font-size:28px">${e.n}</h1><p class="muted" style="margin-top:6px">${CATS[e.c]} · ${secText(length(e.id))}${e.sides ? ' · 2 сторони' : ''}</p></div>
      ${!hurt && e.lvl > S.state ? `<p class="note">Це навантаження для стану «${STATES[e.lvl].t}». Зараз у тебе «${STATES[S.state].t}»: почни повільно й зупинись, якщо важко.</p>` : ''}
      ${hurt ? '<p class="note">Вправу виключено, бо після неї було боляче. У нагадуваннях вона не приходить.</p>' : ''}
      <section class="card how-card" aria-label="Як робити"><h2 class="h2">Як робити</h2>${technique(e)}${feelBox(e)}</section>
      ${cta(hurt ? btn('Повернути вправу', 'unhurt:' + e.id) : btn('Зрозуміло, почати', 'prepgo', { icon: 'play' }))}</div>`;
  },

  timer: () => {
    const e = exOf(run.id), go = run.phase === 'go', count = run.phase === 'count', swt = run.phase === 'switch', cyc = e.mode === 'cycle';
    return `<div class="view full timer" tabindex="-1"><div class="row between">${round('close', 'quit', 'Вийти з вправи')}<span class="side">${e.sides ? (swt ? `ДАЛІ ${SIDES[1]}` : SIDES[run.side]) : CATS[e.c]}</span>${round('help', 'help', 'Як робити цю вправу')}</div>
      ${SER ? `<p class="kicker center">Тренування · ${SER.idx + 1} з ${SER.items.length}</p>` : ''}<h1 class="h2 center" style="font-weight:600">${swt ? 'Зміни сторону' : count ? 'Приготуйся' : e.n}</h1>
      <div class="dial ${swt ? 'swt' : ''}"><svg class="ring" viewBox="0 0 320 320" aria-hidden="true"><circle class="bg" cx="160" cy="160" r="154"/><circle class="fg" id="ring" cx="160" cy="160" r="154" stroke-dasharray="${RING}"/></svg>${swt ? `<div class="inner swt-in">${ic('swap')}</div>` : `<div class="inner ${run.side === 1 ? 'mirror' : ''}">${fig(e.id, true)}</div>`}</div>
      <div class="clock" id="clock" role="timer"></div>
      <p class="hint center">${run.paused ? 'Пауза' : swt ? 'Повтори все те саме з іншого боку' : count ? 'Зараз почнемо' : cyc ? `<i class="beat" style="animation-duration:${e.p}s"></i>Зберігай рівний темп · дихай` : `<span id="hint"></span>${e.cue ? '<b id="cue"></b>' : ''}`}</p>
      <ol class="live ${cyc ? 'cyc' : ''}" aria-label="Кроки">${e.how.map((t, i) => `<li><span>${i + 1}</span><p>${t}</p></li>`).join('')}</ol><p class="sr" id="live" aria-live="polite"></p>
      ${cta(swt ? btn('Готово, далі', 'skip', { icon: 'right' }) : `<div class="row" style="gap:8px"><button class="btn2 tall" data-act="pause">${ic(run.paused ? 'play' : 'pause')}${run.paused ? 'Продовжити' : 'Пауза'}</button><button class="btn2 tall" data-act="${count ? 'skip' : 'early'}">${ic(count ? 'right' : 'check')}${count ? 'Почати одразу' : SER ? 'Далі' : 'Завершити'}</button></div>`)}</div>`;
  },

  done: () => {
    if (sdone) return doneSeries();
    const n = todayLog().length;
    return `<div class="view full" tabindex="-1"><div class="head" style="padding-top:24px"><h1 class="display">Готово</h1><p class="muted" style="margin-top:10px">${logName(last)}, ${formatTotalTime(last.sec)}</p></div>
      <div class="card mono tally"><p class="num">${n}</p><p class="h2">${plural(n, 'вправа', 'вправи', 'вправ')} сьогодні</p>${fig('breath')}</div>
      <div class="card set"><p class="h2">Як було?</p>${seg([['easy', 'Легко'], ['ok', 'Добре'], ['hard', 'Важко']], 'rate', last.rate, 'Оцінка вправи')}<p class="small muted" aria-live="polite">${{ easy: 'Наступні вправи будуть трохи довшими.', ok: 'Лишаємо так само.', hard: 'Наступні вправи будуть коротшими.' }[last.rate] || 'Від відповіді залежить тривалість наступних вправ.'}</p></div>
      <button class="link" data-act="hurt">Було боляче</button><div class="grow"></div>${cta(btn('На Головну', 'home'))}</div>`;
  },

  moves: () => {
    const list = EX.filter(e => filter === 'all' || e.c === filter), lib = mtab === 'lib';
    return `<div class="view" tabindex="-1">${title('Тренування')}
      ${seg([['train', 'Зібрати набір'], ['lib', 'Усі вправи']], 'mtab', mtab, 'Розділ')}
      ${lib ? `<div class="chips" role="group" aria-label="Категорія">${[['all', 'Усі'], ...Object.entries(CATS)].map(([k, t]) => `<button data-act="filter:${k}" aria-pressed="${filter === k}">${t}</button>`).join('')}</div>
      ${list.map(e => `<button class="move" data-act="detail:${e.id}"><span class="thumb">${fig(e.id)}</span><span class="grow"><b>${e.n}</b><span class="small muted">${S.hurt.includes(e.id) ? 'Виключено' : `${secText(length(e.id))} · ${e.zone}${e.lvl > S.state ? ` · для «${STATES[e.lvl].t}»` : ''}`}</span></span>${ic('right')}</button>`).join('')}` : trainHtml()}</div>`;
  },

  progress: () => {
    const today = iso(new Date(nowTs())), by = {};
    S.log.forEach(l => { const k = iso(new Date(l.ts)); by[k] = (by[k] || 0) + l.sec; });
    const sd = fromIso(S.start), ed = fromIso(S.end), lead = (sd.getDay() + 6) % 7, cells = Array(lead).fill(null);
    for (let d = sd, i = 0; d <= ed && i < 200; d = addDays(d, 1), i++) cells.push(iso(d));
    const days = cells.filter(Boolean).length, active = cells.filter(d => d && by[d] !== undefined).length;
    const week = Array.from({ length: 7 }, (_, i) => iso(addDays(new Date(nowTs()), i - 6))), max = Math.max(60, ...week.map(d => by[d] || 0));
    const sk = [...Object.keys(SKIP).map(k => [SKIP[k], S.events.filter(e => e.type === 'skip' && e.reason === k).length]), ['Пропущені нагадування', S.events.filter(e => e.type === 'missed').length]].filter(x => x[1]);
    return `<div class="view" tabindex="-1">${title('Прогрес', `План до ${ed.toLocaleDateString(LOC(), { day: 'numeric', month: 'long' })}`)}
      <div class="card ink"><div class="row between" style="margin-bottom:18px;align-items:flex-end"><p><span class="num">${active}</span> з ${days} ${plural(days, 'дня', 'днів', 'днів')}</p><p>Час руху: <b id="total">${formatTotalTime(sumSec(S.log))}</b></p></div>
        <div class="cal-h" aria-hidden="true">${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].map(d => `<span>${d}</span>`).join('')}</div>
        <div class="cal" role="img" aria-label="Активних днів: ${active} з ${days}">${cells.map(d => d ? `<span class="${by[d] !== undefined ? 'done' : d < today ? 'past' : ''} ${d === today ? 'today' : ''}">${+d.slice(8)}</span>` : '<span class="void"></span>').join('')}</div>
        <p class="small muted" style="margin-top:16px">Пропущений день нічого не обнуляє.</p></div>
      <div class="card"><div class="row between" style="margin-bottom:6px"><p class="h2">Карта тіла</p><p class="small muted">за 7 днів</p></div>
        <p class="small muted" style="margin-bottom:14px">${bodyLine(bodyWeek())}</p>
        <div class="zmap">${Object.entries(CATS).map(([k, t]) => { const v = bodyWeek()[k]; return `<div class="${v ? 'lit' : ''}"><span class="zt"><b>${t}</b><span class="small">${v ? formatTotalTime(v) : 'Ще не було'}</span></span><i style="--w:${Math.min(100, v / 3).toFixed(0)}%"></i></div>`; }).join('')}</div></div>
      <div class="card"><div class="row between" style="margin-bottom:16px"><p class="h2">За 7 днів</p><p>${formatTotalTime(week.reduce((a, d) => a + (by[d] || 0), 0))}</p></div>
        <div class="bars">${week.map(d => `<div class="${by[d] ? 'has' : ''} ${d === today && by[d] ? 'is-today' : ''}"><span>${by[d] ? formatTotalTime(by[d]) : ''}</span><i style="height:${((by[d] || 0) / max * 88).toFixed(0)}px"></i><span>${fromIso(d).toLocaleDateString(LOC(), { weekday: 'short' })}</span></div>`).join('')}</div></div>
      ${sk.length ? `<div class="card"><p class="h2">Чому не вийшло</p><ul class="reasons" style="margin-top:8px">${sk.map(([t, n]) => `<li><span>${t}</span><b>${n}</b></li>`).join('')}</ul></div>` : ''}
      ${S.log.length ? `<p class="h2" style="padding:14px 8px 4px">Останні вправи</p>${S.log.slice(-4).reverse().map(l => `<div class="move"><span class="thumb">${fig(l.id)}</span><span class="grow"><b>${logName(l)}</b><span class="small muted">${new Date(l.ts).toLocaleDateString(LOC(), { day: 'numeric', month: 'short' })}, ${hm(l.ts)}</span></span><span class="small">${formatTotalTime(l.sec)}</span></div>`).join('')}` : `<div class="empty"><div>${fig('child')}</div><p class="h2">Тут з’явиться твоя перша вправа</p></div>`}</div>`;
  },

  settings: () => `<div class="view" tabindex="-1">${title('Налаштування')}
      <button class="card row between" data-act="profile"><span class="row">${avatar(true)}<span><b class="row-t">${esc(S.name || 'Без імені')}</b><span class="small muted">${S.auth.in ? esc(S.auth.email) : 'Без акаунта'}</span></span></span>${ic('right')}</button>
      <p class="h2 sect">Нагадування</p>
      ${controls()}${windowCard()}
      ${IN_TG ? `<div class="card"><p class="b">Сповіщення</p><p class="small muted">Приходять у чат із ботом. Не вимикай звук цього чату.</p></div>` : rowBtn('Дозволити сповіщення', 'Приходять, поки сторінка відкрита', 'notify', 'bell')}
      <p class="h2 sect">Вправи</p>
      <div class="card set"><p class="h2">Мій стан</p>${STATES.map((s, i) => opt(s.t, s.d, 'state:' + i, S.state === i)).join('')}</div>
      <div class="card set"><p class="h2">Що надсилати</p><div class="chips wrap" role="group" aria-label="Категорії">${Object.entries(CATS).map(([k, t]) => `<button class="chip" data-act="cat:${k}" aria-pressed="${S.cats.includes(k)}">${t}</button>`).join('')}</div></div>
      ${rowBtn('Моя ціль', (GOALS.find(g => g.id === S.goal) || { t: 'Не обрано' }).t, 'goalsheet')}
      <div class="card set" id="hurtlist"><p class="h2">Виключені вправи</p>${S.hurt.length ? S.hurt.map(id => `<div class="row between"><span>${exOf(id).n}</span><button class="btn2 fit" data-act="unhurt:${id}" aria-label="Повернути: ${exOf(id).n}">Повернути</button></div>`).join('') : '<p class="small muted">Порожньо. Тут будуть вправи, після яких було боляче.</p>'}</div>
      <p class="h2 sect">Вигляд і звук</p>
      <div class="card set"><p class="h2">Мова / Language</p>${langSeg()}</div>
      <div class="card" style="padding-block:6px">${sw('Одразу стартувати з відліком 5 с', 'Вправа почнеться без екрана «Підготовка»', 'fast', S.fastStart)}${sw('Звук підказок', 'М’який сигнал: старт, новий крок, зміна сторони, кінець', 'sound', S.sound)}</div>
      <div class="card set"><p class="h2">Тема</p>${seg([['auto', 'Як у системі'], ['light', 'Світла'], ['dark', 'Темна']], 'theme', S.theme, 'Тема')}</div>
      <p class="h2 sect">Інше</p>
      <div class="card row between"><label for="end">План до</label><input type="date" id="end" value="${S.end}" min="${iso(addDays(new Date(), 1))}"></div>
      ${rowBtn('Як це працює', 'Короткий гайд із 3 кроків', 'guide')}
      <button class="btn2 solo no-rig" data-act="test">${ic('bell')}Показати нагадування зараз</button>
      <button class="link" data-act="reset">Стерти всі дані</button></div>`,

  profile: () => {
    const acct = S.auth.in;
    return `<div class="view bare" tabindex="-1"><div class="row between">${round('back', 'settings', 'Назад')}<span class="kicker">Профіль</span><span style="width:48px"></span></div>
      <div class="head center" style="padding-top:18px">${avatar()}<h1 class="h1" style="margin-top:14px">${esc(S.name || 'Без імені')}</h1><p class="muted" style="margin-top:6px">${acct ? esc(S.auth.email) : 'Дані зберігаються на цьому пристрої'}</p></div>
      <div class="card set"><div class="fld"><label for="pname" class="kicker">Ім’я</label><input class="field" id="pname" maxlength="20" value="${esc(S.name)}" autocomplete="given-name"></div><button class="btn2 solo" data-act="savename">${ic('edit')}Зберегти ім’я</button></div>
      ${acct ? `${rowBtn('Пароль', 'Змінити пароль', 'pwd', 'lock')}<button class="btn2 solo" data-act="logout">${ic('logout')}Вийти</button>` : `<button class="btn2 solo primary" data-act="mkacct">${ic('user')}Увійти / Створити акаунт</button>`}</div>`;
  },
};
const stepHead = (n, back) => `<div class="row" style="margin-bottom:12px">${round('back', back, 'Назад')}<div class="steps" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map(i => `<span class="${i <= n ? 'on' : ''}"></span>`).join('')}</div><span class="kicker" style="min-width:40px;text-align:right">${n} з 6</span></div>`;
const resendText = () => (cd > 0 ? `Ще раз через 0:${String(cd).padStart(2, '0')}` : 'Новий код');

/* ---------- показ ---------- */
const dark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => document.documentElement.dataset.theme === 'dark';
function applyTheme() {
  I18N.set(q.get('lang') || S.lang);
  const t = q.get('theme') || S.theme, th = t === 'auto' ? (dark.matches ? 'dark' : 'light') : t;
  document.documentElement.dataset.theme = th; document.documentElement.style.background = '';
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = th === 'dark' ? '#10131b' : '#e6e6ec';
}
const phone = document.getElementById('phone');
function sheetHtml() {
  const still = M.fresh ? '' : 'still';
  return `<div class="scrim ${still}" data-act="m-cancel"></div><div class="sheet ${still}" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 class="h2" id="mt">${M.t}</h2>${M.d ? `<p class="muted">${M.d}</p>` : ''}${M.html ? M.html() : ''}${M.err ? `<p class="err" role="alert">${ic('close')}${M.err}</p>` : ''}
    <div class="row sheet-act"><button class="btn2" data-act="m-cancel">${M.cancel || 'Скасувати'}</button>${M.noOk ? '' : `<button class="btn2 ${M.danger ? 'danger' : 'primary'}" data-act="m-ok" ${M.off && M.off() ? 'disabled' : ''}>${M.ok || 'Гаразд'}</button>`}</div></div>`;
}
function render() {
  applyTheme();
  if (view === 'timer' && !run) view = 'home';
  if (view === 'home') refreshPick();
  const id = view + (view === 'onb' ? step : view === 'guide' ? gs : view === 'prep' ? prep.id : view === 'auth' ? authCtx.mode : '');
  const same = seen === id, old = phone.querySelector('.view'), keep = same && old ? old.scrollTop : 0, chipX = phone.querySelector('.chips')?.scrollLeft || 0, sheetY = phone.querySelector('.sheet')?.scrollTop || 0;
  const focused = document.activeElement?.dataset?.act, hasNav = NAV.some(n => n[0] === view);
  phone.className = 'phone' + (MONO.includes(view) ? ' mono-screen' : '');
  phone.innerHTML = `<div class="status" aria-hidden="true"><span>9:41</span><i></i><svg viewBox="0 0 50 14"><path d="M0 9h3v5H0zM5 6h3v8H5zM10 3h3v11h-3z"/><rect x="22" y="1" width="24" height="12" rx="4"/><rect x="47.500" y="5" width="2" height="4" rx="1"/></svg></div>${V[view]()}${hasNav ? `<div class="nav-fade"></div><nav class="nav glass" aria-label="Розділи">${NAV.map(([v, i, t]) => `<button data-act="${v}" ${v === view ? 'aria-current="page"' : `aria-label="${t}"`}>${ic(i)}${v === view ? `<span>${t}</span>` : ''}</button>`).join('')}</nav>` : ''}${M ? sheetHtml() : ''}`;
  const el = phone.querySelector('.view');
  if (same) { el.style.animation = 'none'; el.scrollTop = keep; const c = phone.querySelector('.chips'); if (c) c.scrollLeft = chipX; }
  else if (!DEMO && !M) el.focus({ preventScroll: true });
  seen = id;
  if (M) {
    el.setAttribute('inert', ''); phone.querySelector('.nav')?.setAttribute('inert', '');
    const sh = phone.querySelector('.sheet'); sh.scrollTop = sheetY;
    if (M.fresh) { M.fresh = false; (sh.querySelector('input') || sh.querySelector('button'))?.focus({ preventScroll: true }); }
    else if (focused) sh.querySelector(`[data-act="${focused}"]`)?.focus({ preventScroll: true });
  } else if (same && focused) phone.querySelector(`[data-act="${focused}"]`)?.focus({ preventScroll: true });
  if (view === 'timer') paintTimer();
  paintToast(); renderRig();
}
function renderRig() {
  const r = document.getElementById('rig'); if (!r || DEMO) return;
  const d = isDark();
  r.innerHTML = `<h2 class="h2">Стенд</h2>
    <button class="rig-btn" data-act="flip"><span>Тема: ${d ? 'темна' : 'світла'}</span>${ic(d ? 'moon' : 'sun')}</button>
    <button class="rig-btn" data-act="test"><span>Тестове нагадування</span>${ic('bell')}</button>
    <p class="kicker" style="margin-top:6px">Режим стану</p>
    <div class="rig-states" role="group" aria-label="Режим стану">${STATES.map((s, i) => `<button class="rig-btn" data-act="state:${i}" aria-pressed="${S.state === i}">${s.t}</button>`).join('')}</div>
    <a class="rig-btn" href="design-system.html"><span>Дизайн-система</span>${ic('up')}</a>`;
}
function go2(v) { if (view === 'done' && v !== 'done') { S.factorBeforeRate = null; sdone = null; save(); } view = v; render(); }
function toast(t) { T = { t, anim: true }; paintToast(); clearTimeout(toastT); toastT = setTimeout(() => A.toastx(), 5000); }
function paintToast() {
  phone.querySelector('.toast')?.remove(); if (!T) return;
  const d = document.createElement('div'); d.className = 'toast' + (T.anim ? '' : ' still'); d.setAttribute('role', 'status');
  d.innerHTML = `<span>${T.t}</span><button data-act="toastx" aria-label="Закрити">${ic('close')}</button>`; T.anim = false;
  phone.append(d);
}
function modal(o) { M = { ...o, fresh: true }; render(); }
function closeModal() { M = null; render(); }

/* ---------- акаунт ---------- */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const passOk = p => p.length >= 8 && /\d/.test(p) && /\D/.test(p);
function openAuth(mode, next) { authCtx = { mode, next }; form = { email: '', pass: '', agree: false, err: {} }; go2('auth'); }
function startCd() { stopCd(); cd = 30; if (DEMO) return; cdT = setInterval(() => { cd = Math.max(0, cd - 1); const r = byRef('resend'); if (r) { r.disabled = cd > 0; r.textContent = resendText(); } if (!cd) stopCd(); }, 1000); }
function stopCd() { clearInterval(cdT); cdT = 0; }
function afterAuth() { if (S.onboarded) go2('home'); else { step = 1; go2('onb'); } }
function authDone() {
  S.auth = { in: true, guest: false, email: pending.email, since: Date.now() }; save();
  const nx = pending.next; pending = null; stopCd();
  if (nx === 'ready') go2('ready');
  else if (nx === 'profile') { go2('profile'); toast('Готово. Дані лишаються на цьому пристрої'); }
  else { afterAuth(); toast(S.onboarded ? 'З поверненням!' : 'На цьому пристрої плану ще немає. Налаштуймо його'); }
}

/* ---------- «Не зараз»: коли нагадати ---------- */
const EVE = 19;
const LATER = () => [['15', '15 хв'], ['60', '1 год'], ...(new Date().getHours() < EVE - 1 ? [['eve', 'Ввечері']] : []), ['tom', 'Завтра'], ['own', 'Свій час']];
function laterTs(w, own) {
  const now = Date.now(), t = new Date();
  if (w === 'eve') return t.setHours(EVE, 0, 0, 0);
  if (w === 'tom') { t.setDate(t.getDate() + 1); return t.setHours(Math.max(S.from, Math.min(9, S.to - 1)), 0, 0, 0); }
  if (w === 'own') { const [h, m] = (own || '').split(':').map(Number); if (!own || Number.isNaN(h)) return null; t.setHours(h, m, 0, 0); if (t.getTime() <= now + MIN) t.setDate(t.getDate() + 1); return t.getTime(); }
  return w ? now + +w * MIN : null;
}

/* ---------- дії ---------- */
const A = {
  start: () => { if (S.onboarded) return go2('home'); step = 1; go2('onb'); },
  have: () => openAuth('login', 'home'),
  back: () => { if (step === 1) go2('welcome'); else { step--; render(); } },
  next: () => {
    if (step < 5) { step++; return render(); }
    S.start = iso(new Date()); S.onboarded = true; suggest(); makePlan(); save();
    if (S.auth.in || S.auth.guest) go2('ready'); else openAuth('create', 'ready');
  },
  enter: () => { if (S.guided) go2('home'); else { gs = 0; go2('guide'); } },
  guide: () => { gs = 0; go2('guide'); }, gnext: () => { gs++; render(); }, gback: () => { gs = Math.max(0, gs - 1); render(); },
  gdone: () => { const first = !S.guided; S.guided = true; save(); go2(first ? 'home' : 'settings'); },
  home: () => go2('home'), moves: () => go2('moves'), progress: () => go2('progress'), settings: () => go2('settings'), profile: () => go2('profile'),

  focus: v => { S.focus = v; suggest(); save(); render(); },
  shuffle: () => { suggest(); save(); render(); },
  now: () => { if (S.cur) S.fastStart ? startTimer(S.cur, true) : openPrep(S.cur, 'home'); },
  detail: id => openPrep(id, 'moves'),
  prepback: () => (prep.from === 'series' ? A.sercancel() : go2(prep.from === 'moves' ? 'moves' : 'home')),
  mtab: v => { mtab = v; render(); },
  trmode: v => { S.tr.mode = v; W = null; save(); render(); },
  trmins: v => { S.tr.mins = +v; W = null; save(); render(); },
  trzone: v => { S.tr.zones = S.tr.zones.includes(v) ? S.tr.zones.filter(z => z !== v) : [...S.tr.zones, v]; W = null; save(); render(); },
  trshuffle: () => { W = null; render(); },
  trdel: i => { W.splice(+i, 1); render(); },
  trswap: i => {
    const cur = byId(W[+i]), m = MODES[S.tr.mode], pool = EX.filter(e => allowed(e) && !W.includes(e.id) && e.lvl <= Math.max(m.max, cur.lvl));
    const same = pool.filter(e => e.c === cur.c), from = same.length ? same : pool;
    if (!from.length) return toast('Інших вправ для заміни немає');
    W[+i] = from[Math.floor(Math.random() * from.length)].id; render();
  },
  trstart: () => { if (!W || !W.length) return; SER = { items: [...W], idx: 0, done: [] }; serGo(); },
  serskip: () => { SER.idx++; if (SER.idx < SER.items.length) return serGo(); if (SER.done.length) finishSeries(); else { SER = null; go2('home'); } },
  sercancel: () => modal({ t: 'Завершити тренування?', d: SER.done.length ? 'Зроблені вправи збережуться.' : 'Нічого не буде зараховано.', ok: 'Завершити', cancel: 'Продовжити', danger: true, onOk: () => { M = null; endSeries(); return false; } }),
  hurtser: () => modal({ t: 'Яка вправа викликала біль?', d: 'Ми приберемо її з нагадувань і наборів.', noOk: true, cancel: 'Закрити',
    html: () => `<div class="set" style="gap:var(--s2)">${sdone.done.map(l => `<button class="opt" data-act="hurtone:${l.id}"><span><b>${logName(l)}</b></span>${ic('right')}</button>`).join('')}</div>` }),
  hurtone: id => { M = null; markHurt(id); },
  prepgo: () => startTimer(prep.id),
  swapdesk: () => { const id = pick({ ctx: 'desk', not: prep.id }); if (!id) return toast('Інших вправ за столом зараз немає'); save(); openPrep(id, 'reminder'); },

  laterask: () => modal({ t: 'Коли нагадати?', ok: 'Нагадати', cancel: 'Закрити', when: '', why: '', own: hm(Date.now() + 2 * 3600e3), off: () => !laterTs(M.when, M.own),
    html: () => `<div class="chips wrap" role="group" aria-label="Коли нагадати">${LATER().map(([k, t]) => `<button class="chip" data-act="when:${k}" aria-pressed="${M.when === k}">${t}</button>`).join('')}</div>
      ${M.when === 'own' ? `<input type="time" id="lt" class="field" aria-label="Свій час" value="${M.own}">` : ''}
      <div class="why"><p class="small muted">Чому? Необов’язково, щоб краще підбирати час</p><div class="chips wrap" role="group" aria-label="Чому не зараз">${Object.entries(SKIP).map(([k, t]) => `<button class="chip" data-act="why:${k}" aria-pressed="${M.why === k}">${t}</button>`).join('')}</div></div>`,
    onOk: () => {
      const ts = laterTs(M.when, M.own); if (!ts) return false;
      S.snooze = ts; logEvent(M.why ? 'skip' : 'snooze', { ex: prep.id, reason: M.why || undefined }); save(); M = null; go2('home');
      toast(`Нагадаємо ${iso(new Date(ts)) === iso(new Date()) ? 'о' : 'завтра о'} ${hm(ts)}`); return false;
    } }),
  when: v => { M.when = v; render(); if (v === 'own') byRef('lt')?.focus(); },
  why: v => { M.why = M.why === v ? '' : v; render(); },
  pausetoday: () => { const t = iso(new Date()); if (S.quiet === t) { S.quiet = ''; toast('Нагадування знову ввімкнено'); } else { S.quiet = t; logEvent('pause'); toast('Сьогодні більше не турбуємо'); } save(); render(); },

  goal: v => { S.goal = v; S.cats = [...GOALS.find(g => g.id === v).cats]; render(); },
  state: v => { S.state = +v; W = null; refreshPick(); save(); render(); },
  cat: v => {
    if (S.cats.includes(v)) { if (S.onboarded && S.cats.length === 1) return toast('Лиши хоча б одну категорію'); S.cats = S.cats.filter(c => c !== v); } else S.cats.push(v);
    refreshPick(); save(); render();
  },
  count: v => { if (+v > 0 && S.count >= MAX_COUNT) return toast('Найбільше 24 нагадування на день'); S.count = clamp(S.count + +v, 1, MAX_COUNT); replan(); },
  allday: () => { if (S.from === 0 && S.to === 24) { S.from = 10; S.to = 20; } else { S.from = 0; S.to = 24; } replan(); },
  lang: v => { S.lang = v; S.langPicked = true; save(); render(); },
  picklang: v => { S.lang = v; S.langPicked = true; save(); go2('welcome'); },
  language: () => go2('language'),
  dur: v => { S.dur = +v; save(); render(); },
  from: v => { S.from = clamp(S.from + +v, 0, S.to - 1); replan(); },
  to: v => { S.to = clamp(S.to + +v, S.from + 1, 24); replan(); },
  theme: v => { S.theme = v; save(); render(); },
  flip: () => { S.theme = isDark() ? 'light' : 'dark'; save(); render(); },
  sound: () => { S.sound = !S.sound; save(); if (S.sound) beep('test'); render(); },
  fast: () => { S.fastStart = !S.fastStart; save(); render(); },

  pause: () => { if (run.paused) { run.end = Date.now() + run.left * 1000; run.paused = false; audio(); lockScreen(); } else { run.left = Math.max(0, (run.end - Date.now()) / 1000); run.paused = true; } render(); },
  skip: () => advance(),
  help: () => { const e = exOf(run.id), was = run.paused; if (!was) A.pause(); modal({ t: e.n, noOk: true, cancel: 'Продовжити', html: () => `<div class="help">${e.dir ? `<p class="dir">${e.dir}</p>` : ''}${technique(e)}${feelBox(e)}</div>`, onCancel: () => { if (!was && run) A.pause(); } }); },
  early: () => { const did = Math.round(elapsed()); if (did < 10) return toast('Ще трохи: зараховуємо від 10 секунд'); finish(did); },
  quit: () => {
    if (!run) return go2('home');
    const was = run.paused; if (!was) A.pause();
    modal({ t: SER ? 'Завершити тренування?' : 'Вийти з вправи?', d: SER ? (SER.done.length ? 'Зроблені вправи збережуться. Ця не буде зарахована.' : 'Ця вправа не буде зарахована.') : 'Її не буде зараховано. Можна повернутись будь-коли.', ok: SER ? 'Завершити' : 'Вийти', cancel: 'Продовжити', danger: true,
      onOk: () => { M = null; if (SER) endSeries(); else { stopTimer(); go2('home'); } return false; }, onCancel: () => { if (!was && run) A.pause(); } });
  },
  /* рахуємо завжди від значення до оцінки, тому перемикання кнопок не накопичується */
  rate: v => { const base = S.factorBeforeRate ?? S.factor; S.factorBeforeRate = base; S.factor = clamp(base * { easy: 1.1, ok: 1, hard: .9 }[v], .5, 1.6); last.rate = v; save(); render(); },
  hurt: () => markHurt(last.id),
  unhurt: id => { S.hurt = S.hurt.filter(x => x !== id); W = null; save(); render(); toast('Вправу повернуто'); },
  toastx: () => { T = null; clearTimeout(toastT); phone.querySelector('.toast')?.remove(); },
  filter: v => { filter = v; render(); },
  test: () => { if (!S.onboarded) return toast('Спочатку заверши налаштування'); if (run || SER) return toast('Спершу заверши вправу'); fire(); },
  notify: async () => {
    if (!('Notification' in window)) return toast('Цей браузер не підтримує сповіщення');
    let r; try { r = await Notification.requestPermission(); } catch { r = 'denied'; }
    toast(r === 'granted' ? 'Сповіщення ввімкнено' : 'Сповіщення вимкнені в налаштуваннях браузера');
  },
  reset: () => modal({ t: 'Стерти всі дані?', d: 'Налаштування, акаунт і прогрес зникнуть із цього пристрою. Повернути їх не можна.', ok: 'Стерти', cancel: 'Лишити', danger: true,
    onOk: () => { try { localStorage.removeItem(KEY); localStorage.removeItem(OLD); } catch {} S = fresh(); SER = null; sdone = null; W = null; stopTimer(); stopCd(); pending = null; M = null; go2('welcome'); toast('Дані стерто'); return false; } }),

  authtab: v => { authCtx.mode = v; form.err = {}; render(); },
  agree: () => { form.agree = !form.agree; if (form.agree) delete form.err.agree; render(); },
  authsubmit: () => {
    form.email = byRef('f-email')?.value ?? form.email; form.pass = byRef('f-pass')?.value ?? form.pass;
    const e = {}, em = form.email.trim(), login = authCtx.mode === 'login';
    if (!EMAIL.test(em)) e.email = 'Введи email у форматі name@mail.com';
    if (!passOk(form.pass)) e.pass = 'Мінімум 8 символів, літери й цифри';
    if (!login && !form.agree) e.agree = 'Підтверди, щоб продовжити';
    form.err = e;
    if (Object.keys(e).length) { render(); const first = e.email ? 'f-email' : e.pass ? 'f-pass' : null; if (first) byRef(first)?.focus(); return; }
    pending = { email: em.toLowerCase(), mode: authCtx.mode, next: authCtx.next }; otp = ''; startCd(); go2('verify');
    byRef('otp')?.focus();
  },
  guest: () => { S.auth = { ...S.auth, in: false, guest: true }; save(); if (authCtx.next === 'ready') go2('ready'); else if (authCtx.next === 'profile') go2('profile'); else afterAuth(); },
  'auth-back': () => { if (authCtx.next === 'ready') { step = 5; go2('onb'); } else if (authCtx.next === 'profile') go2('profile'); else go2('welcome'); },
  'verify-back': () => { stopCd(); go2('auth'); },
  'otp-ok': () => { if (otp.length === 4 && pending) authDone(); },
  resend: () => { if (cd > 0) return; startCd(); render(); toast('Підійдуть будь-які 4 цифри'); },
  mkacct: () => openAuth('create', 'profile'),
  savename: () => { S.name = (byRef('pname')?.value || '').trim().slice(0, 20); save(); render(); toast('Ім’я збережено'); },
  goalsheet: () => modal({ t: 'Моя ціль', d: 'Категорії вправ оновляться під неї.', noOk: true, cancel: 'Закрити',
    html: () => `<div class="set" style="gap:var(--s2)">${GOALS.map(g => opt(g.t, g.d, 'setgoal:' + g.id, S.goal === g.id)).join('')}</div>` }),
  setgoal: v => { M = null; A.goal(v); refreshPick(); save(); render(); toast('Ціль змінено'); },
  pwd: () => modal({ t: 'Змінити пароль', ok: 'Зберегти',
    html: () => `<div class="set" style="gap:var(--s3)">${field('pw1', 'Новий пароль', 'password', '', '', 'new-password')}${field('pw2', 'Повтори пароль', 'password', '', '', 'new-password')}</div>`,
    onOk: () => {
      const a = byRef('pw1').value, b = byRef('pw2').value, err = !passOk(a) ? 'Мінімум 8 символів, літери й цифри' : a !== b ? 'Паролі не збігаються' : '';
      if (err) { M.err = err; render(); byRef('pw1')?.focus(); return false; }
      toast('Пароль змінено');
    } }),
  logout: () => modal({ t: 'Вийти з акаунта?', d: 'Дані на цьому пристрої залишаться.', ok: 'Вийти', cancel: 'Лишитись', danger: true,
    onOk: () => { S.auth = { ...fresh().auth, guest: true }; save(); M = null; go2('profile'); toast('Вихід виконано'); return false; } }),

  'm-ok': () => { const o = M; if (!o || (o.off && o.off())) return; const r = o.onOk ? o.onOk() : undefined; if (r !== false && M === o) closeModal(); },
  'm-cancel': () => { const o = M; if (!o) return; closeModal(); if (o.onCancel) o.onCancel(); },
};
function replan() { if (S.onboarded) makePlan(); save(); render(); }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  if (b.closest('[inert]')) return;
  const raw = b.dataset.act, i = raw.indexOf(':'), fn = A[i < 0 ? raw : raw.slice(0, i)];
  if (fn) fn(i < 0 ? undefined : raw.slice(i + 1));
});
document.addEventListener('focusin', e => { if (e.target.id === 'count-in') e.target.select(); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'count-in') t.value = t.value.replace(/\D/g, '').slice(0, 2);
  if (t.id === 'name') S.name = t.value.trim();
  else if (t.id === 'f-email') form.email = t.value;
  else if (t.id === 'f-pass') form.pass = t.value;
  else if (t.id === 'lt' && M) { M.own = t.value; const ok = phone.querySelector('[data-act="m-ok"]'); if (ok) ok.disabled = M.off(); }
  else if (t.id === 'otp') {
    otp = t.value.replace(/\D/g, '').slice(0, 4); t.value = otp;
    document.querySelectorAll('#otpbox .otp-box').forEach((el, i) => { el.textContent = otp[i] || ''; el.classList.toggle('cur', i === otp.length); });
    const ok = phone.querySelector('[data-act="otp-ok"]'); if (ok) ok.disabled = otp.length < 4;
    if (otp.length === 4) setTimeout(A['otp-ok'], 250);
  }
});
document.addEventListener('change', e => {
  const { id, value } = e.target;
  if (id === 'count-in') { const n = parseInt(value, 10); S.count = Number.isFinite(n) ? clamp(n, 1, MAX_COUNT) : S.count; replan(); if (n > MAX_COUNT) toast('Найбільше 24 нагадування на день'); return; }
});
document.addEventListener('change', e => { if (e.target.id === 'end' && e.target.value > iso(new Date())) { S.end = e.target.value; save(); render(); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && M) return A['m-cancel']();
  if (e.key !== 'Enter') return;
  const id = e.target.id;
  if (id === 'count-in') return e.target.blur();
  if (id === 'name') A.next(); else if (id === 'f-email' || id === 'f-pass') A.authsubmit(); else if (id === 'pname') A.savename();
});
dark.addEventListener('change', () => { applyTheme(); renderRig(); });
/* iPhone відпускає Wake Lock і присипляє звук, коли вкладку сховано: повертаємо обидва */
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (run) { lockScreen(); audio(); }
  tick();
});

/* ---------- старт ---------- */
if (DEMO) {
  document.getElementById('stage').classList.remove('framed');
  document.body.classList.add('show-status');
  const t = new Date(demoNow), ids = ['wall-stand', 'cat-cow', 'bridge', 'chin-tuck', 'bird-dog', 'wall-push', 'breath', 'box-breath', 'lymph-sweep'], at = (h, m = 0) => new Date(t.getFullYear(), t.getMonth(), t.getDate(), h, m).getTime();
  Object.assign(S, { onboarded: !/^(language|welcome|onb|auth|verify)/.test(DEMO), name: 'Марко', goal: 'face', state: q.get('state') ? +q.get('state') : 0, cats: ['face', 'neck', 'breath', 'stretch'], start: iso(DEMO === 'ready' ? t : addDays(t, -16)), end: iso(addDays(t, 34)), cur: q.get('cur') || 'jaw-release',
    hurt: ['pushup'], auth: { in: !q.get('guest'), guest: !!q.get('guest'), email: 'marko@mail.ua', since: demoNow } });
  for (let d = 16; d >= 0; d--) if (![12, 7, 3].includes(d)) for (let k = 0; k < (d ? 1 + (d * 5) % 3 : 2); k++) {
    const x = addDays(t, -d); x.setHours(11 + k * 3, 17 + (d * 13 + k * 7) % 40);
    S.log.push({ id: ids[(d + k) % ids.length], sec: 45 + ((d + k) % 3) * 15, ts: x.getTime(), rate: 'ok' });
  }
  S.plan = { date: iso(t), slots: [{ a: at(10), b: at(13), ts: at(11, 17), fired: true }, { a: at(13), b: at(16, 30), ts: at(14, 24), fired: true }, { a: at(16, 40), b: at(20), ts: at(18, 10), fired: false }] };
  S.events.push({ ts: at(9, 40), type: 'missed' }, { ts: addDays(t, -1).getTime(), type: 'skip', reason: 'busy' }, { ts: addDays(t, -2).getTime(), type: 'skip', reason: 'tired' });
  const ex = q.get('ex');
  if (DEMO.startsWith('onb')) { view = 'onb'; step = +DEMO.slice(3) || 1; }
  else view = V[DEMO] ? DEMO : 'home';
  if (view === 'auth') { authCtx = { mode: q.get('tab') || 'create', next: 'ready' }; form.email = 'marko@mail.ua'; if (q.get('err')) form.err = { pass: 'Мінімум 8 символів, літери й цифри', agree: 'Підтверди, щоб продовжити' }; }
  if (view === 'verify') { pending = { email: 'marko@mail.ua' }; otp = '40'; cd = 24; }
  if (view === 'guide') gs = clamp((+q.get('p') || 1) - 1, 0, 2);
  if (view === 'prep') prep = { id: exOf(ex || 'lymph-sweep').id, from: q.get('rem') ? 'reminder' : 'home' };
  if (view === 'timer') { const e = exOf(ex || 'lymph-sweep'), total = length(e.id), half = e.sides ? total / 2 : total, swt = !!q.get('switch'); run = { id: e.id, total, half, side: 0, phase: swt ? 'switch' : 'go', left: swt ? 3 : half * .62, end: 0, paused: false, step: -1 }; }
  if (view === 'done') last = { id: 'lymph-sweep', sec: 60, rate: 'ok' };
  if (view === 'moves' && q.get('cat')) { filter = q.get('cat'); mtab = 'lib'; }
  if (q.get('series')) { SER = { items: ['neck-semi', 'cat-cow', 'squat', 'breath'], idx: 1, done: [{ id: 'neck-semi', sec: 40, ts: demoNow }] }; if (view === 'prep') prep.from = 'series'; if (view === 'done') { SER = null; sdone = { done: [{ id: 'neck-semi', sec: 40, ts: demoNow }, { id: 'cat-cow', sec: 60, ts: demoNow }, { id: 'squat', sec: 45, ts: demoNow }], sec: 145 }; } }
  if (q.get('later')) { prep = { id: 'lymph-sweep', from: 'reminder' }; view = 'prep'; A.laterask(); M.when = '15'; }
} else {
  const sync = () => document.body.classList.toggle('show-status', innerWidth >= 560);
  sync(); addEventListener('resize', sync);
  if (S.onboarded) { refreshPick(); view = 'home'; save(); }
  else if (!S.langPicked) view = 'language';
  setInterval(tick, 5000); setTimeout(tick, 1500);
}
setInterval(timerFrame, 100);
render();
