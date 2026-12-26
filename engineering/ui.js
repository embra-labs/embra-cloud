// /engineering/: filter on the index; table of contents and heading links on posts.
(function () {
  var grid = document.getElementById('e-grid');
  if (grid) {
    var tabs = [].slice.call(document.querySelectorAll('.e-tabs button'));
    var cards = [].slice.call(grid.children), top = cards[0];
    var apply = function (k) {
      if (!tabs.some(function (t) { return t.dataset.k === k; })) k = '';
      tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.k === k)); });
      cards.forEach(function (c) { c.hidden = !!k && c.dataset.kind !== k; });
      top.classList.toggle('e-top', !k);
    };
    var go = function (k) { if (document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches) document.startViewTransition(function () { apply(k); }); else apply(k); };
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        go(t.dataset.k); var y = grid.getBoundingClientRect().top + scrollY - 114; if (scrollY > y) scrollTo(0, y); history.replaceState(null, '', t.dataset.k ? '#' + t.dataset.k : location.pathname);
      });
    });
    apply(location.hash.slice(1));
    addEventListener('hashchange', function () { apply(location.hash.slice(1)); });
    return;
  }
  var main = document.querySelector('.pg-post main'), art = main && main.querySelector('article');
  if (!art) return;
  var hs = [].slice.call(art.querySelectorAll(':scope > h2')).filter(function (h) { return h.id; });
  [].slice.call(art.querySelectorAll(':scope > h2[id], :scope > h3[id]')).forEach(function (h) {
    var a = document.createElement('a'); a.className = 'p-anchor'; a.href = '#' + h.id; a.textContent = '#'; a.setAttribute('aria-label', 'Link tới mục ' + h.textContent); h.appendChild(a);
  });
  if (hs.length < 3) return;
  var name = function (h) { return h.firstChild === h.lastChild ? h.textContent : h.textContent.replace(/#$/, ''); };
  var list = function () { return hs.map(function (h) { var a = document.createElement('a'); a.href = '#' + h.id; a.textContent = name(h); return a; }); };
  var rail = document.createElement('nav'), box = document.createElement('div'), links = list();
  rail.className = 'p-rail'; rail.setAttribute('aria-label', 'Trong bài này'); links.forEach(function (a) { box.appendChild(a); }); rail.appendChild(box);
  main.insertBefore(rail, art); main.classList.add('has-rail');
  if (!art.querySelector('details.toc')) {
    var d = document.createElement('details'), s = document.createElement('summary'), ul = document.createElement('ul');
    d.className = 'p-toc'; s.textContent = 'Trong bài này'; d.appendChild(s);
    list().forEach(function (a) { var li = document.createElement('li'); li.appendChild(a); ul.appendChild(li); a.addEventListener('click', function () { d.open = false; }); });
    d.appendChild(ul); var k = art.querySelector(':scope > .key-points'); art.insertBefore(d, k ? k.nextSibling : art.firstChild);
  }
  var tick = false, mark = function () {
    tick = false; var i = -1; hs.forEach(function (h, n) { if (h.getBoundingClientRect().top < 140) i = n; });
    links.forEach(function (a, n) { if (n === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(mark); } }, { passive: true }); mark();
})();
