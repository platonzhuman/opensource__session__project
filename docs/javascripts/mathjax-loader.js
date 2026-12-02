/* Load MathJax only on pages that actually contain formulas.
   The 2.1 MB tex-svg bundle stays local; no CDN request is made. */
(function () {
  var script = document.currentScript || document.querySelector('script[src$="mathjax-loader.js"]');
  var base = script ? script.src.replace(/mathjax-loader\.js(?:\?.*)?$/, '') : 'javascripts/';
  var state = 0;

  function hasMath() {
    return !!document.querySelector('.arithmatex');
  }

  function typeset() {
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
      return window.MathJax.typesetPromise();
    }
  }

  function load() {
    if (state !== 0) return;
    state = 1;
    window.MathJax = {
      tex: {
        inlineMath: [['\\(', '\\)']],
        displayMath: [['\\[', '\\]']],
        processEscapes: true,
        processEnvironments: true
      },
      svg: { fontCache: 'global' },
      options: {
        ignoreHtmlClass: '.*|',
        processHtmlClass: 'arithmatex'
      }
    };
    var element = document.createElement('script');
    element.src = base + 'vendor/mathjax/tex-svg.js';
    element.async = true;
    element.onload = function () {
      state = 2;
      typeset();
    };
    element.onerror = function () {
      state = 0;
    };
    document.head.appendChild(element);
  }

  function run() {
    if (!hasMath()) return;
    if (state === 2) typeset();
    else load();
  }

  if (window.document$ && typeof window.document$.subscribe === 'function') {
    window.document$.subscribe(run);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
