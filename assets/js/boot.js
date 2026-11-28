// Runs before first paint (classic, blocking, tiny): sets language/direction so Arabic visitors never see an English/LTR flash.
(function () {
  var lang = 'en';
  try {
    var saved = localStorage.getItem('bb-lang');
    if (saved === 'en' || saved === 'ar') lang = saved;
    else if ((navigator.language || '').toLowerCase().indexOf('ar') === 0) lang = 'ar';
  } catch (e) { /* storage blocked: keep English */ }
  var root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  root.classList.add('js');
  // Arabic copy is applied by JS; hide text briefly so English doesn't flash first.
  if (lang === 'ar') root.classList.add('i18n-pending');
})();
