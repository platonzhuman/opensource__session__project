/* Small accessibility fixes for Material's search/progress chrome. */
(function () {
  function fix() {
    document.querySelectorAll('.md-search[role="dialog"]').forEach(function (element) {
      if (!element.getAttribute('aria-label') && !element.getAttribute('aria-labelledby')) {
        element.setAttribute('aria-label', 'Поиск по сайту');
      }
    });
    document.querySelectorAll('.md-progress').forEach(function (element) {
      element.setAttribute('aria-hidden', 'true');
    });
    var search = document.getElementById('__search');
    if (search && !search.getAttribute('aria-label')) search.setAttribute('aria-label', 'Поиск');
    var drawer = document.getElementById('__drawer');
    if (drawer && !drawer.getAttribute('aria-label')) drawer.setAttribute('aria-label', 'Меню');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix);
  else fix();
  if (window.document$ && typeof window.document$.subscribe === 'function') window.document$.subscribe(fix);
})();

/* Landmarks and editor labels that are created after the first paint. */
(function () {
  function late() {
    document.querySelectorAll('a.practice-dock').forEach(function (element) {
      if (element.parentElement && element.parentElement.classList.contains('practice-dock-region')) return;
      var region = document.createElement('aside');
      region.className = 'practice-dock-region';
      region.setAttribute('aria-label', 'Практика');
      element.parentNode.insertBefore(region, element);
      region.appendChild(element);
    });
    document.querySelectorAll('.CodeMirror textarea').forEach(function (element) {
      if (!element.getAttribute('aria-label')) element.setAttribute('aria-label', 'Редактор кода');
    });
    var navs = Array.prototype.slice.call(document.querySelectorAll('nav[data-md-level]'));
    navs.forEach(function (nav, index) {
      var label = nav.getAttribute('aria-label') || '';
      if (!label || label === 'Навигация') nav.setAttribute('aria-label', 'Навигация ' + (index + 1));
    });
  }
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    ['__drawer', '__search'].forEach(function (id) {
      var toggle = document.getElementById(id);
      if (!toggle || !toggle.checked) return;
      toggle.checked = false;
      var label = document.querySelector('.md-header__button[for="' + id + '"]');
      if (label) {
        label.setAttribute('tabindex', '0');
        label.focus();
      }
    });
  });
  window.addEventListener('load', late);
  if (window.document$ && typeof window.document$.subscribe === 'function') window.document$.subscribe(late);
  setTimeout(late, 800);
})();
