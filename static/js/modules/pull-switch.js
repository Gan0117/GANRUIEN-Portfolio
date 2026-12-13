export function initPullSwitch() {
  const btn = document.getElementById('theme-pull-switch');
  const cord = document.getElementById('pull-cord-line');
  const handle = document.getElementById('pull-handle-group');
  if (!btn || !cord || !handle) return;

  const BASE_CORD_Y = 52;
  const MAX_PULL = 42;
  const TRIGGER_PULL = 20;

  let dragging = false;
  let startY = 0;
  let currentPull = 0;
  let moved = false;

  const syncAria = () => {
    const isDark = document.documentElement.dataset.theme === 'dark';
    btn.setAttribute('aria-checked', String(isDark));
  };

  const skyBg = document.querySelector('.sky-bg');
  let skyTimer = null;

  const throwSky = () => {
    if (!skyBg) return;
    skyBg.classList.remove('is-throwing');
    void skyBg.offsetWidth; // restart keyframe cleanly
    skyBg.classList.add('is-throwing');
    clearTimeout(skyTimer);
    skyTimer = setTimeout(() => skyBg.classList.remove('is-throwing'), 3500);
  };

  const applyTheme = (nextTheme) => {
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem('theme', nextTheme);
    } catch (_) {}
    syncAria();
    throwSky();
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: nextTheme } }));
  };

  const toggleTheme = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  };

  const setPullOffset = (px) => {
    currentPull = Math.max(0, Math.min(MAX_PULL, px));
    cord.setAttribute('y2', String(BASE_CORD_Y + currentPull));
    handle.style.transform = `translateY(${currentPull}px)`;
  };

  const animateClickPull = () => {
    setPullOffset(24);
    setTimeout(() => {
      toggleTheme();
      setPullOffset(0);
    }, 140);
  };

  btn.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    moved = false;
    startY = e.clientY;
    btn.classList.add('is-dragging');
    btn.setPointerCapture(e.pointerId);
  });

  btn.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const delta = e.clientY - startY;
    if (delta > 4) moved = true;
    // Rubber-band damping
    const damped = delta > 0 ? Math.min(MAX_PULL, delta * 0.72) : 0;
    setPullOffset(damped);
  });

  const finishDrag = () => {
    if (!dragging) return;
    dragging = false;
    btn.classList.remove('is-dragging');
    if (moved) {
      if (currentPull >= TRIGGER_PULL) {
        toggleTheme();
      }
      setPullOffset(0);
    } else {
      animateClickPull();
    }
  };

  btn.addEventListener('pointerup', finishDrag);
  btn.addEventListener('pointercancel', () => {
    dragging = false;
    btn.classList.remove('is-dragging');
    setPullOffset(0);
  });

  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      animateClickPull();
    }
  });

  syncAria();
  // Slide Sun/Moon in once when visitor accesses the website
  requestAnimationFrame(() => throwSky());
}
