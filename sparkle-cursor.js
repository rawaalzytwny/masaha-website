/* =========================================================
   بريق يتبع الماوس واللمس — sparkle-cursor.js
   ========================================================= */
(function () {
  'use strict';

  if (document.getElementById('sparkle-cursor')) return;                     // ممنوع التكرار
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // احترام إعدادات تقليل الحركة

  const coarse = window.matchMedia('(pointer: coarse)').matches;             // موبايل / تابلت

  /* --- إنشاء الكانفس --- */
  const canvas = document.createElement('canvas');
  canvas.id = 'sparkle-cursor';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',   /* مش بيمنع أي ضغط أو تمرير */
    zIndex: '9999'
  });
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width  = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  /* --- إعدادات البريق --- */
  const COLORS = ['#c96b8a', '#5e1f3a', '#e29ab0', '#b8802f', '#8c3a5a', '#d99cae'];
  const MAX    = coarse ? 70 : 120;          // حد أقصى للجزيئات
  const parts  = [];
  const rnd    = (a, b) => a + Math.random() * (b - a);

  function emit(x, y, count, power) {
    for (let i = 0; i < count; i++) {
      if (parts.length >= MAX) parts.shift();
      const ang = rnd(0, Math.PI * 2);
      const spd = rnd(0.2, power);
      parts.push({
        x: x + rnd(-4, 4),
        y: y + rnd(-4, 4),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rnd(0.15, 0.7),
        life: 0,
        ttl: rnd(450, 1000),
        size: rnd(1.4, power > 1.8 ? 3.6 : 2.6),
        color: COLORS[(Math.random() * COLORS.length) | 0],
        rot: rnd(0, Math.PI),
        spin: rnd(-0.5, 0.5),
        seed: rnd(0, Math.PI * 2)
      });
    }
  }

  /* --- حركة الماوس --- */
  let lx = -999, ly = -999, lt = 0;
  function trail(x, y) {
    const now = performance.now();
    if (now - lt < 14) return;                  // حد أقصى ~70 مرة/ثانية
    if (Math.hypot(x - lx, y - ly) < 3) return; // لو مش اتحرك كفاية
    lt = now; lx = x; ly = y;
    emit(x, y, 2, 1.4);
  }

  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;      // اللمس ليه معالجة لوحده
    trail(e.clientX, e.clientY);
  }, { passive: true });

  /* --- حركة الصبع على الشاشة --- */
  let tt = 0;
  window.addEventListener('touchmove', e => {
    const now = performance.now();
    if (now - tt < 16) return;
    tt = now;
    const t = e.touches[0];
    if (t) trail(t.clientX, t.clientY);
  }, { passive: true });

  /* --- انفجار بريق عند الضغط / اللمس --- */
  window.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    emit(e.clientX, e.clientY, 16, 2.6);
  });
  window.addEventListener('touchstart', e => {
    const t = e.touches[0];
    if (t) emit(t.clientX, t.clientY, 14, 2.4);
  }, { passive: true });

  /* --- رسم نجمة رباعية --- */
  function star(p, now) {
    const fade    = 1 - p.life / p.ttl;
    const twinkle = 0.6 + 0.4 * Math.sin(now * 0.008 + p.seed);
    const s       = p.size * (0.5 + fade * 1.6);

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot + now * 0.001 * p.spin);
    ctx.globalAlpha = Math.max(0, fade * twinkle);
    ctx.fillStyle = p.color;
    if (!coarse) { ctx.shadowColor = p.color; ctx.shadowBlur = 8; }

    ctx.beginPath();
    ctx.moveTo(0, -s * 2.3);
    ctx.quadraticCurveTo(s * 0.4, -s * 0.4, s * 2.3, 0);
    ctx.quadraticCurveTo(s * 0.4,  s * 0.4, 0, s * 2.3);
    ctx.quadraticCurveTo(-s * 0.4, s * 0.4, -s * 2.3, 0);
    ctx.quadraticCurveTo(-s * 0.4, -s * 0.4, 0, -s * 2.3);
    ctx.closePath();
    ctx.fill();

    if (!coarse) {                 /* قلب أبيض صغير للنعومة */
      ctx.shadowBlur = 0;
      ctx.globalAlpha *= 0.85;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0.7, s * 0.5), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.fill();
    }
    ctx.restore();
  }

  /* --- الحلقة الرئيسية --- */
  let prev = performance.now();
  function loop(now) {
    const dt = Math.min(64, now - prev);
    prev = now;
    const k = dt / 16.67;

    ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      if (p.life >= p.ttl) { parts.splice(i, 1); continue; }
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.vy += 0.02 * k;            /* جاذبية خفيفة */
      p.vx *= 0.995;
      star(p, now);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
