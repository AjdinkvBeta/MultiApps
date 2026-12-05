/* Fælles for alle MultiApps: bed browseren om at gemme data permanent ("persistent storage"),
   så billeder, planer og indstillinger ikke ryddes af browseren ved pladsmangel eller lang tids inaktivitet.
   Alle apps ligger på samme adresse og deler derfor lager og tilladelse. Inkludér i alle nye apps. */
(function () {
  var s = navigator.storage;
  window.maPersist = function () {
    if (!s || !s.persist) return Promise.resolve(false);
    return s.persisted().then(function (p) { return p || s.persist(); }).catch(function () { return false; });
  };
  window.maStorage = function () {
    return Promise.all([
      s && s.persisted ? s.persisted().catch(function () { return false; }) : false,
      s && s.estimate ? s.estimate().catch(function () { return {}; }) : {}
    ]).then(function (r) { return {persisted: r[0], usage: r[1].usage || 0, quota: r[1].quota || 0}; });
  };
  window.maPersist();
  // Nogle browsere giver først tilladelsen efter et tryk – prøv igen ved første tryk
  document.addEventListener('pointerdown', function once() { document.removeEventListener('pointerdown', once, true); window.maPersist(); }, true);
})();

/* Del én app alene: et link med "?solo=1" gør appen selvstændig på modtagerens enhed.
   Tilbage-pilen forsvinder, og prøver man at åbne forsiden eller en anden app, sendes man tilbage til den delte app.
   Lægges appen på hjemmeskærmen, beholdes "?solo=1". "?solo=0" fjerner det igen. */
(function () {
  var KEY = 'ma:solo', q = location.search, here = location.pathname.replace(/[^\/]*$/, ''), on = /[?&]solo(=1)?(&|$)/.test(q), solo = null;
  try {
    if (/[?&]solo=0/.test(q)) localStorage.removeItem(KEY);
    else if (on) localStorage.setItem(KEY, here);
    solo = localStorage.getItem(KEY);
  } catch (e) {}
  if (on) solo = here;
  if (!solo) return;
  window.maSolo = solo;
  if (here !== solo) { location.replace(solo + '?solo=1'); return; }
  var st = document.createElement('style');
  st.textContent = 'a[href="../"],a[href^="../"]:not([href*="persist"]){display:none!important}';
  document.head.appendChild(st);
  document.addEventListener('DOMContentLoaded', function () {
    // Uden manifest bruger iPhone den aktuelle adresse (med ?solo=1), når appen lægges på hjemmeskærmen
    var m = document.querySelector('link[rel="manifest"]'); if (m) m.remove();
    if (!on && history.replaceState) history.replaceState(null, '', location.pathname + (q ? q + '&' : '?') + 'solo=1' + location.hash);
  });
})();
