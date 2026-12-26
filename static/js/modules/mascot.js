export function initMascot() {
  const btn = document.getElementById('mascot-btn');
  const bubble = document.getElementById('mascot-bubble');
  const bubbleText = document.getElementById('mascot-bubble-text');
  const bubbleTag = document.getElementById('mascot-bubble-tag');
  if (!btn || !bubble || !bubbleText) return;

  const funFacts = [
    'I hit a buzzer beater in a MSSD basketball competition in 2022!',
    'I won a handball competition before',
    'My first project is called Lost and Found system which is my Airost internship project.',
    'I am from a kampung called Paloh, NOT Pagoh.',
    'I love chewing Gums whenever studying for final test'
  ];

  const sectionMessages = {
    hero: "Hello I'm Gan Rui En, nice to meet you.",
    ecopal: 'This is my first ever project get into hackathon finalist.',
    holyship: 'First Championship. We get wet from raining but still a champion!',
    cityresponder: 'Great Experience in IoT Hackathon. Learn a lot from this competition.',
    tapfish: 'A cozy 2D pixel-art fishing game — try it on itch.io!',
    career: 'Know more about me here!'
  };

  let factIdx = 0;
  let chatDismissed = false;
  let lastZone = '';
  let rafPending = false;
  let pointerX = 0;
  let pointerY = 0;
  let mobileHideTimer = null;

  const isMobile = () => window.innerWidth < 768;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scheduleMobileAutoHide = () => {
    clearTimeout(mobileHideTimer);
    if (!isMobile()) return;
    mobileHideTimer = setTimeout(() => {
      bubble.classList.add('hidden');
    }, 4200);
  };

  const say = (text, { isFunFact = false, force = false } = {}) => {
    if (chatDismissed && !force) return;
    if (force) chatDismissed = false;
    bubbleText.textContent = text;
    if (bubbleTag) {
      bubbleTag.classList.toggle('hidden', !isFunFact);
    }
    bubble.classList.remove('hidden');
    scheduleMobileAutoHide();
  };

  // On mobile, tapping the speech bubble immediately dismisses it so it never blocks reading
  bubble.addEventListener('click', () => {
    if (!isMobile()) return;
    clearTimeout(mobileHideTimer);
    bubble.classList.add('hidden');
  });

  // Clicking ANY cat (laying, hanging, or sitting mascot) shows a fun fact
  document.querySelectorAll('[data-funfact-cat]').forEach((catEl) => {
    catEl.addEventListener('click', () => {
      say(funFacts[factIdx % funFacts.length], { isFunFact: true, force: true });
      factIdx += 1;
    });
  });

  // Greet visitor on initial access
  say(sectionMessages.hero, { force: true });
  lastZone = 'hero';

  // React to scroll zones & project focus events
  window.addEventListener('mascotzone', (e) => {
    const zone = e.detail && e.detail.zone;
    if (!zone || zone === lastZone || !sectionMessages[zone]) return;
    lastZone = zone;
    say(sectionMessages[zone]);
  });

  // React to Sun / Moon theme toggle with Lumos! / Nox!
  window.addEventListener('themechange', (e) => {
    const theme = e.detail && e.detail.theme;
    if (!theme) return;
    say(theme === 'dark' ? 'Nox!' : 'Lumos!', { force: true });
  });

  // Universal cursor-follow eyeball effect for ALL 3 cats ([data-track-eye])
  const allEyes = Array.from(document.querySelectorAll('[data-track-eye]'));
  if (!reducedMotion && allEyes.length && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener(
      'pointermove',
      (e) => {
        pointerX = e.clientX;
        pointerY = e.clientY;
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          allEyes.forEach((eye) => {
            const svg = eye.closest('svg');
            if (!svg) return;
            const rect = svg.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;
            const baseCx = parseFloat(eye.getAttribute('data-cx') || '0');
            const baseCy = parseFloat(eye.getAttribute('data-cy') || '0');
            const maxR = parseFloat(eye.getAttribute('data-r') || '2.5');
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const angle = Math.atan2(pointerY - cy, pointerX - cx);
            const dist = Math.min(maxR, Math.hypot(pointerX - cx, pointerY - cy) / 90);
            eye.setAttribute('cx', (baseCx + Math.cos(angle) * dist).toFixed(2));
            eye.setAttribute('cy', (baseCy + Math.sin(angle) * dist).toFixed(2));
          });
        });
      },
      { passive: true }
    );
  }
}
