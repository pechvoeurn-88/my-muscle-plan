/* Light/dark switch for this site's design (Bold color blocks). Added by KOOMPI Cloud; design_app replaces it. */
(function () {
  var key = 'd-theme';
  var initial = 'dark';
  var root = document.documentElement;
  var theme = initial;
  try { var saved = localStorage.getItem(key); if (saved === 'light' || saved === 'dark') theme = saved; } catch (e) {}
  function apply() {
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  }
  apply();
  // The buttons change only when pressed: changed as the page loaded, before React, they were a hydration warning.
  document.addEventListener('click', function (e) {
    var button = e.target && e.target.closest && e.target.closest('[data-theme-toggle], [data-k-theme-toggle]');
    if (!button) return;
    theme = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(key, theme); } catch (e2) {}
    apply();
    document.querySelectorAll('[data-theme-toggle], [data-k-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    });
  });
  // Opening hours (<ul data-hours> of <li data-day="1" data-open="07:00" data-close="21:00">, 1 is Monday): which day
  // it is and whether it is open, by the clock in Cambodia (or data-hours="Asia/Bangkok"). Two attributes on <html>
  // are all it sets, and design.css shows the rest: the page's own text and elements stay as React was sent them.
  function hours() {
    var list = document.querySelector('[data-hours]');
    if (!list) return;
    var zone = list.getAttribute('data-hours') || '';
    var now = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: zone.indexOf('/') > 0 ? zone : 'Asia/Phnom_Penh', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (p) { now[p.type] = p.value; });
    } catch (e) { return; }
    var day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(now.weekday) + 1;
    if (!day) return;
    var at = Number(now.hour) * 60 + Number(now.minute);
    var minutes = function (s) { var m = /^(\d{1,2})[:.](\d{2})$/.exec(s || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : -1; };
    var open = false;
    var known = false;
    list.querySelectorAll('[data-day]').forEach(function (row) {
      var days = (row.getAttribute('data-day') || '').match(/[1-7]/g) || [];
      var from = minutes(row.getAttribute('data-open'));
      var to = minutes(row.getAttribute('data-close'));
      if (from < 0 || to < 0) return;
      known = true;
      var today = days.indexOf(String(day)) >= 0;
      var yesterday = days.indexOf(String(day === 1 ? 7 : day - 1)) >= 0;
      // Closing at or before it opens runs past midnight (18:00 to 02:00); 00:00 to 00:00 is all day.
      if (to > from ? today && at >= from && at < to : (today && at >= from) || (yesterday && at < to)) open = true;
    });
    root.setAttribute('data-d-day', String(day));
    if (known) root.setAttribute('data-d-open', open ? 'yes' : 'no');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hours); else hours();
  // A page React draws has its hours a moment later; one left open passes closing time.
  window.addEventListener('load', function () { hours(); setTimeout(hours, 1500); });
  setInterval(hours, 30000);
})();
