export function initGalleries() {
  document.querySelectorAll('[data-gallery]').forEach((root) => {
    const track = root.querySelector('[data-gallery-track]');
    const prev = root.querySelector('[data-gallery-prev]');
    const next = root.querySelector('[data-gallery-next]');
    const counter = root.querySelector('[data-gallery-counter]');
    const slides = track ? Array.from(track.children) : [];
    if (!track || slides.length <= 1) return;

    const getIndex = () => {
      const w = track.clientWidth || 1;
      return Math.round(track.scrollLeft / w);
    };

    const updateCounter = () => {
      if (counter) {
        const idx = Math.min(slides.length, Math.max(1, getIndex() + 1));
        counter.textContent = `${idx} / ${slides.length}`;
      }
    };

    const scrollBySlide = (dir) => {
      const w = track.clientWidth || 1;
      const target = (getIndex() + dir + slides.length) % slides.length;
      track.scrollTo({ left: target * w, behavior: 'smooth' });
    };

    prev?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      scrollBySlide(-1);
    });

    next?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      scrollBySlide(1);
    });

    let raf = false;
    track.addEventListener(
      'scroll',
      () => {
        if (raf) return;
        raf = true;
        requestAnimationFrame(() => {
          raf = false;
          updateCounter();
        });
      },
      { passive: true }
    );

    updateCounter();
  });
}
