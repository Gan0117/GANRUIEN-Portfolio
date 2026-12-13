import { initPullSwitch } from './modules/pull-switch.js';
import { initMascot } from './modules/mascot.js';
import { initScrollEngine } from './modules/scroll-engine.js';
import { initGalleries } from './modules/gallery.js';
import { initStarWind } from './modules/star-wind.js';

document.addEventListener('DOMContentLoaded', () => {
  initPullSwitch();
  initMascot();
  initScrollEngine();
  initGalleries();
  initStarWind();

  // Click-to-reveal & copy phone number (privacy-friendly)
  document.querySelectorAll('[data-phone-reveal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const phone = btn.getAttribute('data-phone-reveal');
      if (!phone) return;
      btn.textContent = phone;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(phone).catch(() => {});
      }
    });
  });
});
