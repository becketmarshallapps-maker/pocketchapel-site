// Liquid glass Help / Privacy / Terms switcher (Becket, Dec 15).
// One gold glass pill sits behind the page you're on. Tap another page and the pill slides over to it,
// stretching as it moves and settling with a little bounce, then that page opens. Pressing the glass bar
// makes it squish and wobble back (the jiggle). You can also press the gold pill and drag it to another page.
// Help, Privacy and Terms are separate pages, so the slide plays first and the next page opens with the pill
// already in place. Without scripts the plain gold button from style.css still shows. Reduce Motion: no
// sliding or jiggling, pages just open.
(function () {
  var nav = document.querySelector('.top nav');
  if (!nav || !nav.animate) return;
  var links = [].slice.call(nav.querySelectorAll('a'));
  var cur = links.findIndex(function (a) { return a.classList.contains('on'); });
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var pill = document.createElement('span');
  pill.className = 'nav-pill';
  pill.setAttribute('aria-hidden', 'true');
  nav.prepend(pill);
  nav.classList.add('glass-js');

  function box(i) { var a = links[i]; return { x: a.offsetLeft, w: a.offsetWidth }; }
  function t(x, sy, s) { return 'translateX(' + x + 'px) scaleY(' + (sy || 1) + ') scale(' + (s || 1) + ')'; }
  function place(b) { pill.style.transform = t(b.x); pill.style.width = b.w + 'px'; }
  function show(on) { pill.classList.toggle('show', on); }
  function mark(i) { links.forEach(function (a, k) { a.classList.toggle('on', k === i); }); }

  // Slide from box a to box b: stretch wide and a little flatter mid-way, overshoot, settle.
  function slide(a, b) {
    place(b);
    if (reduce) return null;
    var dir = b.x > a.x ? 1 : -1;
    var stretch = Math.min(Math.abs(b.x - a.x) * 0.4, 44);
    var mx = a.x + (b.x - a.x) * 0.55, mw = a.w + (b.w - a.w) * 0.55 + stretch;
    return pill.animate([
      { transform: t(a.x), width: a.w + 'px' },
      { transform: t(dir > 0 ? mx - stretch * 0.6 : mx - stretch * 0.4, 0.86), width: mw + 'px', offset: 0.45 },
      { transform: t(b.x + dir * 4, 1.06), width: (b.w + 2) + 'px', offset: 0.75 },
      { transform: t(b.x - dir, 0.98), width: b.w + 'px', offset: 0.9 },
      { transform: t(b.x), width: b.w + 'px' }
    ], { duration: 560, easing: 'cubic-bezier(.3,.7,.4,1)' });
  }
  // The pill appearing (from the home page, where no page is picked).
  function pop(b) {
    place(b);
    if (reduce) return null;
    return pill.animate([
      { transform: t(b.x, 1, 0.6), opacity: 0 },
      { transform: t(b.x, 1, 1.08), opacity: 1, offset: 0.55 },
      { transform: t(b.x, 1, 0.97), offset: 0.8 },
      { transform: t(b.x, 1, 1), opacity: 1 }
    ], { duration: 460, easing: 'cubic-bezier(.3,.7,.4,1)' });
  }
  // The jiggle: the glass squishes like something soft, then wobbles back.
  function jiggle(el, big) {
    if (reduce) return;
    var k = big ? 1.6 : 1;
    el.animate([
      { transform: 'scale(1, 1)' },
      { transform: 'scale(' + (1 + 0.035 * k) + ',' + (1 - 0.05 * k) + ')', offset: 0.25 },
      { transform: 'scale(' + (1 - 0.015 * k) + ',' + (1 + 0.025 * k) + ')', offset: 0.5 },
      { transform: 'scale(' + (1 + 0.006 * k) + ',' + (1 - 0.008 * k) + ')', offset: 0.75 },
      { transform: 'scale(1, 1)' }
    ], { duration: 480, easing: 'ease-out' });
  }

  function go(i) {
    var a = links[i];
    if (i === cur) { jiggle(nav, true); return; }
    var anim = cur >= 0 ? slide(box(cur), box(i)) : pop(box(i));
    show(true);
    mark(i);
    cur = i;
    // Open the page once the pill has mostly arrived.
    setTimeout(function () { location.href = a.href; }, anim ? 300 : 0);
  }

  // Put the pill where it belongs (again after the fonts load, since they change the buttons' widths).
  function settle() {
    if (cur >= 0) { place(box(cur)); show(true); } else show(false);
  }
  settle();
  if (document.fonts) document.fonts.ready.then(settle);
  addEventListener('resize', settle);
  // Coming back with the Back button can show the page as it was left (pill already moved): reset it.
  addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    cur = links.findIndex(function (a) { return a.getAttribute('aria-current') === 'page'; });
    mark(cur);
    settle();
  });
  if (cur >= 0) links[cur].setAttribute('aria-current', 'page');

  // Taps. Cmd/Ctrl/Shift-click and middle-click still open a new tab or window as usual.
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (dragged) { e.preventDefault(); dragged = false; return; }
      if (reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      go(i);
    });
  });
  nav.addEventListener('pointerdown', function (e) { if (e.button === 0) jiggle(nav, false); });

  // Drag the gold pill to another page.
  var drag = null, dragged = false;
  nav.addEventListener('pointerdown', function (e) {
    if (reduce || cur < 0 || e.button !== 0) return;
    var i = links.indexOf(e.target.closest('a'));
    if (i !== cur) return;
    var b = box(cur);
    drag = { id: e.pointerId, startX: e.clientX, x0: b.x, w: b.w, moved: false };
  });
  nav.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) < 6) return;
    if (!drag.moved) { drag.moved = true; nav.setPointerCapture(e.pointerId); nav.classList.add('dragging'); }
    var first = box(0), last = box(links.length - 1);
    var x = Math.max(first.x - 6, Math.min(last.x + last.w - drag.w + 6, drag.x0 + dx));
    pill.style.transform = t(x, 1, 1.06);
    // Light up the page the pill is over.
    var mid = x + drag.w / 2, near = nearest(mid);
    links.forEach(function (a, k) { a.classList.toggle('on', k === near); });
    drag.x = x;
  });
  function nearest(mid) {
    var best = 0, d = Infinity;
    links.forEach(function (a, k) { var c = a.offsetLeft + a.offsetWidth / 2, dd = Math.abs(c - mid); if (dd < d) { d = dd; best = k; } });
    return best;
  }
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null;
    if (!d.moved) return;
    dragged = true;
    setTimeout(function () { dragged = false; }, 150);
    nav.classList.remove('dragging');
    var i = nearest(d.x + d.w / 2);
    var from = { x: d.x, w: d.w };
    if (i === cur) { mark(cur); slide(from, box(cur)); return; }
    var anim = slide(from, box(i));
    mark(i);
    cur = i;
    setTimeout(function () { location.href = links[i].href; }, anim ? 300 : 0);
  }
  nav.addEventListener('pointerup', endDrag);
  nav.addEventListener('pointercancel', endDrag);
})();
