export function initStarWind() {
  let canvas = document.getElementById('star-wind-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'star-wind-canvas';
    canvas.className = 'no-print pointer-events-none fixed inset-0';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
  }
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '0';

  // Ensure main content and footer always sit above the background canvas
  const mainEl = document.querySelector('main');
  if (mainEl) {
    mainEl.style.position = 'relative';
    mainEl.style.zIndex = '10';
  }
  const footerEl = document.querySelector('footer');
  if (footerEl) {
    footerEl.style.position = 'relative';
    footerEl.style.zIndex = '10';
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = 1;

  // Scroll wind physics (flows strictly against scroll direction with wavy horizontal sway)
  let lastScrollY = window.scrollY || 0;
  let scrollWindY = 0;

  // Cursor interaction physics
  const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
  let lastPointerX = 0;
  let lastPointerY = 0;

  const LIGHT_COLORS = ['#4f46e5', '#f59e0b', '#6366f1', '#0ea5e9'];
  const DARK_COLORS = ['#fde68a', '#93c5fd', '#c4b5fd', '#f8fafc'];

  const isDark = () => document.documentElement.dataset.theme === 'dark';

  const STAR_COUNT = window.innerWidth < 640 ? 9 : 15;
  const stars = [];

  function createStar() {
    const size = 3.5 + Math.random() * 5.2;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      size,
      points: Math.random() < 0.72 ? 4 : 5,
      // Gentle slow upward float when idle
      idleSpeedY: -(0.14 + Math.random() * 0.24),
      // Wavy S-curve wind parameters
      wavePhase: Math.random() * Math.PI * 2,
      waveFreq: 0.7 + Math.random() * 0.9,
      waveAmp: 0.35 + Math.random() * 0.55,
      vx: 0,
      vy: 0,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.015,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.02 + Math.random() * 0.03,
      baseAlpha: 0.45 + Math.random() * 0.38,
      depth: 0.55 + Math.random() * 0.9,
      colorIdx: Math.floor(Math.random() * 4),
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push(createStar());
  }

  window.addEventListener('resize', resize, { passive: true });

  // Scrolling down (deltaY > 0) pushes stars UPWARD (negative Y); scrolling up pushes them DOWNWARD
  window.addEventListener(
    'scroll',
    () => {
      const currentY = window.scrollY || 0;
      const deltaY = currentY - lastScrollY;
      lastScrollY = currentY;
      const clamped = Math.max(-80, Math.min(80, deltaY));
      scrollWindY -= clamped * 0.11;
    },
    { passive: true }
  );

  // Cursor breeze interaction
  window.addEventListener(
    'pointermove',
    (e) => {
      if (pointer.active) {
        pointer.vx = Math.max(-30, Math.min(30, e.clientX - lastPointerX));
        pointer.vy = Math.max(-30, Math.min(30, e.clientY - lastPointerY));
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      pointer.active = true;
    },
    { passive: true }
  );

  window.addEventListener(
    'pointerleave',
    () => {
      pointer.active = false;
    },
    { passive: true }
  );

  function drawStar(x, y, radius, points, rotation, color, alpha, trailX, trailY) {
    ctx.save();

    // Subtle wavy wind trail when flowing fast during scroll
    const speed = Math.hypot(trailX, trailY);
    if (speed > 1.8) {
      const grad = ctx.createLinearGradient(x, y, x - trailX * 4.5, y - trailY * 4.5);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'transparent');
      ctx.globalAlpha = Math.min(0.45, alpha * 0.5);
      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(1, radius * 0.34);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - trailX * 4.5, y - trailY * 4.5);
      ctx.stroke();
    }

    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;

    const innerRadius = points === 4 ? radius * 0.32 : radius * 0.44;
    const step = Math.PI / points;

    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? radius : innerRadius;
      const a = i * step - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderStatic() {
    ctx.clearRect(0, 0, width, height);
    const palette = isDark() ? DARK_COLORS : LIGHT_COLORS;
    for (const s of stars) {
      drawStar(s.x, s.y, s.size, s.points, s.angle, palette[s.colorIdx], s.baseAlpha * 0.85, 0, 0);
    }
  }

  if (reducedMotion) {
    renderStatic();
    return;
  }

  let time = 0;
  function animate() {
    time += 0.016;
    ctx.clearRect(0, 0, width, height);

    const palette = isDark() ? DARK_COLORS : LIGHT_COLORS;

    // Smoothly decay scroll wind and cursor velocity
    scrollWindY *= 0.92;
    pointer.vx *= 0.85;
    pointer.vy *= 0.85;

    const windMag = Math.abs(scrollWindY);

    for (const s of stars) {
      // Wavy S-curve horizontal sway (amplifies slightly when wind blows!)
      const swayBoost = 1 + Math.min(2.8, windMag * 0.35);
      const waveX = Math.sin(time * s.waveFreq + s.wavePhase + s.y * 0.012) * s.waveAmp * swayBoost;

      // Vertical flow: slow gentle float when idle + strong flow against scroll direction
      const flowY = s.idleSpeedY + scrollWindY * s.depth;

      // Cursor breeze repulsion + wake swirl
      if (pointer.active) {
        const dx = s.x - pointer.x;
        const dy = s.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        const radius = 135;
        if (dist < radius && dist > 0.1) {
          const force = (1 - dist / radius) * 0.22;
          s.vx += (dx / dist) * force + pointer.vx * force * 0.07;
          s.vy += (dy / dist) * force + pointer.vy * force * 0.07;
        }
      }

      s.vx *= 0.92;
      s.vy *= 0.92;

      const moveX = waveX + s.vx;
      const moveY = flowY + s.vy;

      s.x += moveX;
      s.y += moveY;

      s.angle += s.spin + scrollWindY * 0.006 * s.depth;
      s.twinklePhase += s.twinkleSpeed;

      // Wrap around viewport edges seamlessly
      const pad = 24;
      if (s.x > width + pad) s.x = -pad;
      else if (s.x < -pad) s.x = width + pad;
      if (s.y < -pad) s.y = height + pad;
      else if (s.y > height + pad) s.y = -pad;

      const twinkle = 0.72 + 0.28 * Math.sin(s.twinklePhase);
      const boost = Math.min(0.32, windMag * 0.03);
      const alpha = Math.min(0.95, s.baseAlpha * twinkle + boost);

      drawStar(s.x, s.y, s.size, s.points, s.angle, palette[s.colorIdx], alpha, moveX, moveY);
    }

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}
