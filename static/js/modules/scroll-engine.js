export function initScrollEngine() {
  // 1. Top Scroll Progress Hairline & Left Dynamic Flow Line
  const progressBar = document.getElementById('scroll-progress');
  const flowFill = document.getElementById('flow-line-fill');
  const flowPoints = Array.from(document.querySelectorAll('[data-flow-point]'));
  const flowSections = flowPoints
    .map((el) => document.getElementById(el.getAttribute('data-flow-point')))
    .filter(Boolean);

  if (progressBar || flowFill || flowPoints.length) {
    let ticking = false;
    const updateProgress = () => {
      ticking = false;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;
      if (flowFill) flowFill.style.transform = `scaleY(${ratio})`;

      if (flowPoints.length && flowSections.length) {
        let activeIdx = 0;
        const triggerY = window.scrollY + window.innerHeight * 0.35;
        flowSections.forEach((sec, idx) => {
          if (sec.offsetTop <= triggerY) activeIdx = idx;
        });
        flowPoints.forEach((pt, idx) => {
          pt.classList.toggle('is-current', idx === activeIdx);
          pt.classList.toggle('is-passed', idx < activeIdx);
        });
      }
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateProgress);
        }
      },
      { passive: true }
    );
    updateProgress();
  }

  // 2. IntersectionObserver Section Reveals
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // 3. Scroll-Driven Sticky Project Timeline & Arrow Navigation (← / → + Timeline Nodes)
  const projectCards = Array.from(document.querySelectorAll('[data-project-card]'));
  const timelineNodes = Array.from(document.querySelectorAll('[data-proj-timeline-node]'));
  const timelineRail = document.getElementById('proj-timeline-rail');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobileViewport = () => window.innerWidth < 768;
  let activeProject = 0;

  const centerActiveNodeInRail = (idx) => {
    if (!timelineRail || !timelineNodes[idx] || !isMobileViewport()) return;
    const node = timelineNodes[idx];
    const targetLeft = node.offsetLeft - (timelineRail.clientWidth - node.offsetWidth) / 2;
    timelineRail.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  };

  const setActiveProject = (idx, notifyMascot = false) => {
    const nextIdx = (idx + projectCards.length) % projectCards.length;
    const changed = nextIdx !== activeProject;
    activeProject = nextIdx;
    projectCards.forEach((card, i) => card.classList.toggle('is-selected', i === activeProject));
    timelineNodes.forEach((node, i) => node.classList.toggle('is-active', i === activeProject));
    if (changed) {
      centerActiveNodeInRail(activeProject);
    }
    if (notifyMascot) {
      const slug = projectCards[activeProject]?.getAttribute('data-project-slug');
      if (slug) {
        window.dispatchEvent(new CustomEvent('mascotzone', { detail: { zone: slug } }));
      }
    }
  };

  const selectProject = (idx, scrollIntoView = false) => {
    if (!projectCards.length) return;
    setActiveProject(idx, true);
    centerActiveNodeInRail(activeProject);
    if (scrollIntoView) {
      projectCards[activeProject].scrollIntoView({
        behavior: 'smooth',
        block: isMobileViewport() ? 'start' : 'center',
      });
    }
  };

  if (projectCards.length) {
    setActiveProject(0, false);
    document.getElementById('proj-prev')?.addEventListener('click', () => selectProject(activeProject - 1, true));
    document.getElementById('proj-next')?.addEventListener('click', () => selectProject(activeProject + 1, true));
    timelineNodes.forEach((node, i) => node.addEventListener('click', () => selectProject(i, true)));
    projectCards.forEach((card, i) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        selectProject(i, false);
      });
    });

    // Scroll-path motion: cards glide in smoothly on desktop; stay clean & static on mobile
    let projTicking = false;
    const updateProjectTimelineMotion = () => {
      projTicking = false;
      const vh = window.innerHeight || 800;
      const mobile = isMobileViewport();
      let currentIdx = 0;
      const heroEl = document.getElementById('hero');
      const careerEl = document.getElementById('career');

      projectCards.forEach((card, i) => {
        const rect = card.getBoundingClientRect();
        if (mobile) {
          if (card.style.transform) card.style.transform = '';
          if (card.style.opacity) card.style.opacity = '';
        } else {
          const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.55)));
          if (!reducedMotion) {
            const offsetX = (1 - progress) * (i % 2 === 0 ? -36 : 36);
            const scale = 0.94 + progress * 0.06;
            card.style.transform = `translate3d(${offsetX.toFixed(1)}px, 0, 0) scale(${scale.toFixed(3)})`;
            card.style.opacity = String((0.35 + progress * 0.65).toFixed(2));
          }
        }
        if (rect.top <= vh * 0.45) {
          currentIdx = i;
        }
      });

      const inCareer = careerEl && careerEl.getBoundingClientRect().top <= vh * 0.55;
      const inHero = heroEl && heroEl.getBoundingClientRect().bottom > vh * 0.45;
      if (inCareer) {
        window.dispatchEvent(new CustomEvent('mascotzone', { detail: { zone: 'career' } }));
      } else if (inHero) {
        window.dispatchEvent(new CustomEvent('mascotzone', { detail: { zone: 'hero' } }));
      } else {
        setActiveProject(currentIdx, true);
        return;
      }
      setActiveProject(currentIdx, false);
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!projTicking) {
          projTicking = true;
          requestAnimationFrame(updateProjectTimelineMotion);
        }
      },
      { passive: true }
    );
    updateProjectTimelineMotion();
  }

  // 4. Arrow-Driven Career Timeline Navigation (↑ / ↓ + buttons)
  const milestones = Array.from(document.querySelectorAll('[data-milestone-card]'));
  let activeMilestone = 0;
  const selectMilestone = (idx, scrollIntoView = false) => {
    if (!milestones.length) return;
    activeMilestone = (idx + milestones.length) % milestones.length;
    milestones.forEach((m, i) => m.classList.toggle('is-active', i === activeMilestone));
    if (scrollIntoView) {
      milestones[activeMilestone].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };
  if (milestones.length) {
    selectMilestone(0, false);
    document.getElementById('career-prev')?.addEventListener('click', () => selectMilestone(activeMilestone - 1, true));
    document.getElementById('career-next')?.addEventListener('click', () => selectMilestone(activeMilestone + 1, true));
    milestones.forEach((m, i) => m.addEventListener('click', () => selectMilestone(i, false)));
  }

  // Global Keyboard Arrow Support (when not typing in an input)
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'ArrowRight' && projectCards.length) {
      selectProject(activeProject + 1, true);
    } else if (e.key === 'ArrowLeft' && projectCards.length) {
      selectProject(activeProject - 1, true);
    } else if (e.altKey && e.key === 'ArrowDown' && milestones.length) {
      e.preventDefault();
      selectMilestone(activeMilestone + 1, true);
    } else if (e.altKey && e.key === 'ArrowUp' && milestones.length) {
      e.preventDefault();
      selectMilestone(activeMilestone - 1, true);
    }
  });
}
