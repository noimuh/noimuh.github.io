/* ==========================================================
   Naima's Portfolio — interaction layer
   Handles: scroll reveals, header state, active nav link,
   and the "issue rail" section tracker.
   Respects prefers-reduced-motion throughout.
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const header = document.querySelector('header');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const railItems = Array.from(document.querySelectorAll('.issue-rail-list li'));
  const railFill = document.querySelector('.issue-rail-fill');
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  /* ---------- 1. Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal-up');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in-view'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );

    revealEls.forEach((el, i) => {
      // small stagger for elements that share a row (values, process cards, etc.)
      el.style.transitionDelay = `${(i % 3) * 90}ms`;
      revealObserver.observe(el);
    });
  }

  /* ---------- 2. Header background on scroll ---------- */
  const toggleHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  toggleHeader();
  window.addEventListener('scroll', toggleHeader, { passive: true });

  /* ---------- 3. Active section tracking (nav + issue rail) ---------- */
  const setActiveSection = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
    });
    railItems.forEach((item) => {
      item.classList.toggle('is-active', item.dataset.section === id);
    });
  };

  if (sections.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        // pick the entry closest to the viewport center among intersecting ones
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) {
          const closest = visible.reduce((a, b) =>
            Math.abs(a.boundingClientRect.top) < Math.abs(b.boundingClientRect.top) ? a : b
          );
          setActiveSection(closest.target.id);
        }
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );
    sections.forEach((s) => sectionObserver.observe(s));
  }

  /* ---------- 4. Issue rail fill = overall scroll progress ---------- */
  const updateRailFill = () => {
    if (!railFill) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
    railFill.style.height = `${progress * 100}%`;
  };
  updateRailFill();
  window.addEventListener('scroll', updateRailFill, { passive: true });
  window.addEventListener('resize', updateRailFill);

  /* ---------- 5. Smooth-scroll offset correction for fixed header ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId.length <= 1) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const headerOffset = 90;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });
});
