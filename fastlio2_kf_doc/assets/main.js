(function () {
  var renderOptions = {
    delimiters: [
      {left: '$$', right: '$$', display: true},
      {left: '$', right: '$', display: false}, {left: '\\(', right: '\\)', display: false}, {left: '\\[', right: '\\]', display: true}
    ],
    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
    throwOnError: false,
    errorColor: '#b03a2e',
    macros: {
      '\\bx': '\\mathbf{x}',
      '\\bp': '\\mathbf{p}',
      '\\bv': '\\mathbf{v}',
      '\\bR': '\\mathbf{R}',
      '\\bg': '\\mathbf{b}_g',
      '\\ba': '\\mathbf{b}_a',
      '\\bw': '\\boldsymbol{\\omega}',
      '\\Exp': '\\operatorname{Exp}',
      '\\Log': '\\operatorname{Log}',
      '\\dd': '\\mathrm{d}'
    }
  };

  function renderMath() {
    if (window.renderMathInElement) {
      renderMathInElement(document.body, renderOptions);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderMath);
  } else {
    renderMath();
  }

  // 目录高亮
  var links = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  function setActive(id) {
    links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + id); });
  }
  function updateActive() {
    if (!sections.length) return;
    var y = (window.scrollY || document.documentElement.scrollTop || 0) + 150;
    var current = sections[0].id;
    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].getBoundingClientRect().top + (window.scrollY || document.documentElement.scrollTop || 0);
      if (top <= y) current = sections[i].id;
      else break;
    }
    setActive(current);
  }

  // 阅读进度、目录高亮与回到顶部
  var bar = document.getElementById('progressBar');
  var backTop = document.getElementById('backTop');
  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var y = window.scrollY || doc.scrollTop || 0;
    bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    backTop.classList.toggle('show', y > 700);
    updateActive();
  }
  window.addEventListener('scroll', onScroll, {passive: true});
  onScroll();
  backTop.addEventListener('click', function () { window.scrollTo({top: 0, behavior: 'smooth'}); });

  // 证明块：一键展开/收起、深链自动展开、打印前展开
  var proofBlocks = Array.prototype.slice.call(document.querySelectorAll('details.proof'));
  Array.prototype.forEach.call(document.querySelectorAll('[data-proof-toggle]'), function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('data-proof-toggle') === 'open';
      proofBlocks.forEach(function (d) { d.open = open; });
    });
  });
  function openHashTarget() {
    var raw = (location.hash || '').slice(1);
    if (!raw) return;
    var id;
    try { id = decodeURIComponent(raw); } catch (e) { id = raw; }
    var el = document.getElementById(id);
    if (!el) return;
    var d = el.tagName === 'DETAILS' ? el : (el.closest ? el.closest('details.proof') : null);
    if (d) d.open = true;
    if (el.tagName !== 'DETAILS') el.scrollIntoView({block: 'start'});
  }
  window.addEventListener('hashchange', openHashTarget);
  openHashTarget();
  window.addEventListener('beforeprint', function () {
    proofBlocks.forEach(function (d) { d.dataset.wasOpen = d.open ? '1' : '0'; d.open = true; });
  });
  window.addEventListener('afterprint', function () {
    proofBlocks.forEach(function (d) { if (d.dataset.wasOpen === '0') d.open = false; });
  });
})();
