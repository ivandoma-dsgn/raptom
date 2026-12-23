/* Міст між RAPTOM і Telegram Mini App.
   Поза Telegram нічого не робить. Якщо адреса бота не вказана (RAPTOM_API порожній), теж нічого не відправляє. */
(function () {
  const tg = window.Telegram && window.Telegram.WebApp;
  if (!tg || !tg.initData) return;
  try { tg.ready(); tg.expand(); } catch (e) {}
  document.documentElement.classList.add('in-telegram');
  const ver = v => { try { return tg.isVersionAtLeast(v); } catch (e) { return false; } };
  // Повний екран (iPhone, Android): Telegram 8.0 і новіші
  try { if (ver('8.0') && tg.requestFullscreen && !tg.isFullscreen) tg.requestFullscreen(); } catch (e) {}
  // Щоб прокрутка вниз не згортала вікно
  try { if (ver('7.7') && tg.disableVerticalSwipes) tg.disableVerticalSwipes(); } catch (e) {}
  // Безпечні зони: у повноекранному режимі зверху лежать кнопки Telegram
  function insets() {
    const a = tg.safeAreaInset || {}, c = tg.contentSafeAreaInset || {}, s = document.documentElement.style;
    s.setProperty('--tg-top', ((a.top || 0) + (c.top || 0)) + 'px');
    s.setProperty('--tg-bottom', (a.bottom || 0) + 'px');
  }
  insets();
  ['safeAreaChanged', 'contentSafeAreaChanged', 'fullscreenChanged', 'viewportChanged'].forEach(e => { try { tg.onEvent(e, insets); } catch (x) {} });

  // 1. Відкрити вправу з нагадування: ?ex=ID&rem=1
  try {
    const q = new URLSearchParams(location.search), id = q.get('ex');
    if (id && q.get('rem') && !q.get('demo') && typeof S !== 'undefined' && S.onboarded && typeof openPrep === 'function' && typeof byId === 'function' && byId(id)) openPrep(id, 'reminder');
  } catch (e) {}

  // 2. Передати боту налаштування нагадувань (щоб він знав, коли писати)
  const API = (window.RAPTOM_API || '').replace(/\/$/, '');
  if (!API) return;
  let last = '';
  function sync() {
    try {
      if (typeof S === 'undefined' || !S.onboarded) return;
      const today = new Date().toISOString().slice(0, 10);
      const s = { lang: S.lang, count: S.count, from: S.from, to: S.to, state: S.state, cats: S.cats, hurt: S.hurt, tz: -new Date().getTimezoneOffset(), pausedToday: S.quiet === today };
      const body = JSON.stringify({ initData: tg.initData, settings: s });
      if (body === last) return; last = body;
      fetch(API + '/api/sync', { method: 'POST', headers: { 'content-type': 'application/json' }, body }).catch(() => { last = ''; });
    } catch (e) {}
  }
  setTimeout(sync, 2500); setInterval(sync, 60000); document.addEventListener('visibilitychange', () => { if (document.hidden) sync(); });
})();
