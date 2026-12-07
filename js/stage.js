/* Vigil · the opening's live layer. The picture is a still; what moves here is real:
   warm dust drifting through the light and a glow that follows the pointer.
   Nothing runs off screen, in a hidden tab, or when reduced motion is asked for. */
(function () {
  'use strict';
  var d = document, hero = d.querySelector('.hero'), stage = d.querySelector('.hero-stage'), cv = d.getElementById('hero-canvas');
  if (!hero || !stage || !cv || !d.documentElement.classList.contains('motion')) return;
  var ctx = cv.getContext('2d'); if (!ctx) return;

  var W = 0, H = 0, dpr = 1, parts = [], px = -9999, py = -9999, running = false, visible = true, raf = 0, last = 0;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  function size() {
    var r = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var n = Math.round(Math.min(90, Math.max(26, W * H / 16000)));
    while (parts.length < n) parts.push(make(true));
    parts.length = n;
  }
  function make(anywhere) {
    var depth = Math.random();
    return {
      x: Math.random() * W, y: anywhere ? Math.random() * H : H + 10, vx: 0, vy: 0,
      r: .6 + depth * 2.2, a: .08 + depth * .3, sp: 4 + depth * 13, ph: Math.random() * 6.283, sw: .2 + Math.random() * .5,
      warm: Math.random() < .22
    };
  }
  function frame(t) {
    raf = 0; if (!running) return;
    var dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.ph += dt * p.sw;
      var dx = p.x - px, dy = p.y - py, q = dx * dx + dy * dy;
      if (q < 25600) { var f = (1 - q / 25600) * 260 * dt, l = Math.sqrt(q) || 1; p.vx += dx / l * f; p.vy += dy / l * f; }
      p.vx *= .94; p.vy *= .94;
      p.x += (Math.sin(p.ph) * 6 + p.vx) * dt * 6; p.y += (-p.sp + p.vy * 6) * dt;
      if (p.y < -12 || p.x < -20 || p.x > W + 20) { parts[i] = p = make(false); p.x = Math.random() * W; }
      ctx.globalAlpha = p.a * (.7 + .3 * Math.sin(p.ph * 2.3));
      ctx.fillStyle = p.warm ? '#d9643f' : '#f9e8ac';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }
  function sync() {
    var on = visible && !d.hidden;
    if (on && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    else if (!on && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  }

  size(); addEventListener('resize', size);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; sync(); }).observe(hero);
  d.addEventListener('visibilitychange', sync);
  sync();

  if (fine) {
    hero.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top;
      stage.style.setProperty('--lx', px + 'px'); stage.style.setProperty('--ly', py + 'px'); stage.classList.add('lit');
    });
    hero.addEventListener('pointerleave', function () { px = py = -9999; stage.classList.remove('lit'); });
  }
})();
