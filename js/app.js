/* Vigil · page behaviour. Everything here works with touch and keyboard; the mouse only adds to it. */
(function () {
  'use strict';
  window.VIGIL_APP = true;
  var d = document, root = d.documentElement, V = window.VIGIL = window.VIGIL || {};
  var $ = function (s, p) { return (p || d).querySelector(s); }, $$ = function (s, p) { return [].slice.call((p || d).querySelectorAll(s)); };
  var motion = root.classList.contains('motion');

  /* ---- menu ---- */
  var mb = $('.menu-btn'), menu = $('#menu');
  function setMenu(open) {
    menu.hidden = !open; mb.setAttribute('aria-expanded', open ? 'true' : 'false'); mb.setAttribute('aria-label', open ? mb.dataset.close : mb.dataset.open);
    d.body.style.overflow = open ? 'hidden' : '';
  }
  if (mb) {
    mb.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mb.focus(); } });
    matchMedia('(min-width:1100px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  /* ---- services: one open at a time; the picture beside the list follows the open row ---- */
  var rows = $$('.svc'), figs = $$('.svc-fig'), cur = $('#svc-cur'), narrow = matchMedia('(max-width:899px)');
  function show(i) {
    figs.forEach(function (f, n) {
      if (n === i) { f.classList.remove('out'); f.classList.add('on'); }
      else if (f.classList.contains('on')) { f.classList.remove('on'); f.classList.add('out'); setTimeout(function () { f.classList.remove('out'); }, 750); }
    });
  }
  function select(i, user) {
    rows.forEach(function (r, n) { var on = n === i; r.classList.toggle('open', on); $('.svc-btn', r).setAttribute('aria-expanded', on ? 'true' : 'false'); });
    V.active = i; if (cur && i >= 0) cur.textContent = $('.svc-num', rows[i]).textContent;
    if (i >= 0) show(i);
    if (user && narrow.matches && i >= 0) setTimeout(function () { var r = rows[i].getBoundingClientRect(); if (r.top < 70 || r.top > innerHeight * .5) scrollTo({ top: scrollY + r.top - 84, behavior: motion ? 'smooth' : 'auto' }); }, 520);
  }
  if (rows.length) {
    rows.forEach(function (r, i) {
      var b = $('.svc-btn', r);
      b.addEventListener('click', function () { select(r.classList.contains('open') && narrow.matches ? -1 : i, true); });
      if (matchMedia('(hover:hover) and (pointer:fine)').matches) b.addEventListener('pointerenter', function () { if (!narrow.matches) select(i); });
    });
    select(0);
  }

  /* ---- work details ---- */
  $$('[data-dialog]').forEach(function (b) {
    var dlg = d.getElementById(b.dataset.dialog); if (!dlg || !dlg.showModal) return;
    b.addEventListener('click', function () { dlg.showModal(); dlg.scrollTop = 0; });
  });
  $$('dialog').forEach(function (dlg) {
    $$('[data-close]', dlg).forEach(function (x) { x.addEventListener('click', function () { dlg.close(); }); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  });

  /* ---- reveals: lines rise into place, then stay ---- */
  var hero = $('.hero'), top = $('#header');
  if (hero && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { top.classList.toggle('past', !e[0].isIntersecting); }, { rootMargin: '-35% 0px 0px 0px' }).observe(hero);
  else if (top) top.classList.add('past');
  if (hero) requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('in'); }); });
  if (motion && 'IntersectionObserver' in window) {
    $$('.traits li,.steps li,.sec-sub,.con-sub,.contact .acts,.foot-tag').forEach(function (el, i) { el.classList.add('rv'); el.style.transitionDelay = (i % 4) * 90 + 'ms'; });
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -12% 0px', threshold: .12 });
    $$('.sec-head h2,.contact h2,.tile,.rv').forEach(function (el) { io.observe(el); });
    var lo = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('on', x.isIntersecting || x.boundingClientRect.top < 0); }); }, { rootMargin: '0px 0px -34% 0px' });
    $$('.sl').forEach(function (el) { lo.observe(el); });
  } else { $$('.sl').forEach(function (el) { el.classList.add('on'); }); }

  /* ---- scroll-linked motion (GSAP): the opening hands over to the page, images drift inside their frames ---- */
  function scrollFx() {
    var G = window.gsap, ST = window.ScrollTrigger; if (!motion || !G || !ST || !hero) return;
    G.registerPlugin(ST);
    G.to('.hero-stage', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .4 } });
    G.to('.hero-copy', { yPercent: -18, opacity: .0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 35%', scrub: .4 } });
    $$('.tile-img img').forEach(function (img) { G.fromTo(img, { yPercent: -5, scale: 1.1 }, { yPercent: 5, scale: 1.1, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: .5 } }); });
    G.fromTo('.contact', { scale: .94 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top 30%', scrub: .5 } });
    addEventListener('load', function () { ST.refresh(); });
  }
  scrollFx();

  /* ---- nav: mark the section in view ---- */
  var links = $$('.nav a');
  if (links.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) { es.forEach(function (x) { var a = links.filter(function (l) { return l.getAttribute('href') === '#' + x.target.id; })[0]; if (!a) return; if (x.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }, { rootMargin: '-45% 0px -50% 0px' });
    ['work', 'services', 'process', 'contact'].forEach(function (id) { var s = d.getElementById(id); if (s) so.observe(s); });
  }
})();
