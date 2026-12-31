/* ═══════════════════════════════════════════════════════════
   AKSHAYGUNA™  ·  main.js v5  ·  Lean, accessible, zero-slop
   Removed: cursor glow, magnetic buttons, count-up, parallax
   Fixed: reveal/hover CSS collision via post-reveal cleanup
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const cfg = window.AKG || {
    waNumber: '919312438306',
    waLink: (msg) => `https://wa.me/919312438306?text=${encodeURIComponent(msg)}`
  };

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 0 ── Light / Dark Theme Toggle (Light is default; persists in localStorage) */
  const applyTheme = (theme) => {
    const isDark = theme === 'dark';
    if (isDark) document.documentElement.dataset.theme = 'dark';
    else delete document.documentElement.dataset.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#080a08' : '#e9e1d3');
    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    });
  };

  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem('akg.theme') === 'dark' ? 'dark' : 'light'; } catch {}
  applyTheme(savedTheme);

  document.querySelectorAll('.theme-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('akg.theme', next); } catch {}
    });
  });

  /* 1 ── Nav shrink + scroll progress line */
  const nav = document.getElementById('navbar');
  const progress = document.getElementById('scrollProgress');
  let ticking = false;

  const updateScrollUI = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 50);

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = `scaleY(${pct})`;
    }

    const fab = document.getElementById('waFab');
    if (fab) {
      const enquiry = document.getElementById('enquiry');
      const heroEnd = Math.min(window.innerHeight * 0.72, 620);
      let hideForEnquiry = false;
      if (enquiry) {
        const rect = enquiry.getBoundingClientRect();
        hideForEnquiry = rect.top < window.innerHeight * 0.85 && rect.bottom > 100;
      }
      fab.classList.toggle('visible', y > heroEnd && !hideForEnquiry);
    }

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateScrollUI);
      ticking = true;
    }
  }, { passive: true });
  updateScrollUI();

  /* 2 ── Accessible Hamburger / Mobile Overlay with focus management */
  const ham = document.getElementById('hamburger');
  const mob = document.getElementById('mobileNav');
  if (ham && mob) {
    const focusables = () => Array.from(mob.querySelectorAll('a, button'));

    const closeMenu = (returnFocus = false) => {
      mob.classList.remove('open');
      ham.classList.remove('open');
      ham.setAttribute('aria-expanded', 'false');
      ham.setAttribute('aria-label', 'Open menu');
      mob.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (returnFocus) ham.focus();
    };

    const openMenu = () => {
      mob.classList.add('open');
      ham.classList.add('open');
      ham.setAttribute('aria-expanded', 'true');
      ham.setAttribute('aria-label', 'Close menu');
      mob.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      const items = focusables();
      if (items.length) setTimeout(() => items[0].focus(), 60);
    };

    ham.addEventListener('click', () => {
      mob.classList.contains('open') ? closeMenu(true) : openMenu();
    });

    mob.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeMenu(false)));

    document.addEventListener('keydown', (e) => {
      if (!mob.classList.contains('open')) return;
      if (e.key === 'Escape') {
        closeMenu(true);
        return;
      }
      if (e.key === 'Tab') {
        const items = focusables();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* 3 ── Reveal engine with permanent post-reveal cleanup (fixes hover collision) */
  const revealTargets = Array.from(document.querySelectorAll('[data-reveal], .fade-up, .fade-left, .scale-in'));

  const finishReveal = (el) => {
    el.classList.add('revealed', 'visible');
    el.classList.remove('fade-up', 'fade-left', 'scale-in');
    el.removeAttribute('data-reveal');
    el.style.transitionDelay = '';
    el.style.transition = '';
    el.style.transform = '';
    el.style.opacity = '';
  };

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealTargets.forEach(finishReveal);
  } else {
    // Normalize legacy classes to data-reveal
    revealTargets.forEach((el) => {
      if (!el.hasAttribute('data-reveal')) {
        if (el.classList.contains('scale-in')) el.setAttribute('data-reveal', 'scale');
        else if (el.classList.contains('fade-left')) el.setAttribute('data-reveal', 'left');
        else el.setAttribute('data-reveal', 'up');
      }
    });

    // Auto-stagger grid children cleanly (max 6 items per chain)
    document.querySelectorAll('.prod-grid, .products-full-grid, .links-grid, .work-grid, .why-grid, .contact-actions').forEach((grid) => {
      const kids = grid.querySelectorAll('[data-reveal]');
      kids.forEach((kid, idx) => {
        if (!kid.dataset.delay && idx > 0) {
          kid.dataset.delay = String(Math.min(idx, 5) * 60);
        }
      });
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || '0', 10);
        if (delay) el.style.transitionDelay = `${delay}ms`;
        el.classList.add('is-in');
        io.unobserve(el);

        // Once reveal finishes, strip reveal attrs/inline styles so native :hover owns transform/transition
        const cleanupMs = delay + 900;
        window.setTimeout(() => finishReveal(el), cleanupMs);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    revealTargets.forEach((el) => io.observe(el));

    // Failsafe: never leave any content permanently hidden
    window.setTimeout(() => {
      document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.15) finishReveal(el);
      });
    }, 2000);
  }

  /* 3b ── Signature Hero Blueprint Cycle: Kitchen → Ladder → Wardrobe → Partition */
  const ext = document.getElementById('heroExtrusion');
  if (ext) {
    const frame = ext.querySelector('.extrusion-frame');
    const stages = Array.from(ext.querySelectorAll('.bp-stage'));
    const dots = Array.from(ext.querySelectorAll('.bp-dot'));
    const idxEl = document.getElementById('bpIndex');
    const titleEl = document.getElementById('bpTitle');
    const specEl = document.getElementById('bpSpec');

    // Measure exact stroke length per SVG path/circle so every line draws at perfect speed
    stages.forEach((stage) => {
      stage.querySelectorAll('path, circle').forEach((shape, i) => {
        try {
          const len = Math.ceil(shape.getTotalLength());
          shape.style.setProperty('--len', String(len));
          shape.style.transitionDelay = `${Math.min(i * 42, 420)}ms`;
        } catch {}
      });
    });

    let current = 0;
    let timer = null;
    let transitioning = false;

    const setMeta = (i) => {
      const s = stages[i];
      if (!s) return;
      if (idxEl) idxEl.textContent = `0${i + 1} / 0${stages.length}`;
      if (titleEl) titleEl.textContent = s.dataset.label || '';
      if (specEl) specEl.textContent = s.dataset.spec || '';
      dots.forEach((d, di) => {
        const active = di === i;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-selected', String(active));
      });
    };

    const triggerSweep = () => {
      if (!frame || prefersReduced) return;
      frame.classList.remove('is-sweeping');
      void frame.offsetWidth; // restart single pass cleanly
      frame.classList.add('is-sweeping');
    };

    const drawStage = (i) => {
      stages.forEach((s, si) => {
        if (si !== i) s.classList.remove('is-active', 'is-drawn', 'is-retracting');
      });
      const s = stages[i];
      if (!s) return;
      setMeta(i);
      s.classList.add('is-active');
      if (prefersReduced) {
        s.classList.add('is-drawn');
        return;
      }
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          s.classList.add('is-drawn');
          window.setTimeout(triggerSweep, 750);
        });
      });
    };

    const goTo = (nextIdx) => {
      if (transitioning || nextIdx === current) return;
      if (timer) clearTimeout(timer);
      const prev = stages[current];
      current = nextIdx;

      if (prefersReduced) {
        drawStage(current);
        return;
      }

      transitioning = true;
      prev.classList.remove('is-drawn');
      prev.classList.add('is-retracting');
      window.setTimeout(() => {
        prev.classList.remove('is-active', 'is-retracting');
        drawStage(current);
        transitioning = false;
        scheduleNext();
      }, 480);
    };

    const scheduleNext = () => {
      if (prefersReduced) return;
      if (timer) clearTimeout(timer);
      timer = window.setTimeout(() => {
        goTo((current + 1) % stages.length);
      }, 3600);
    };

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const target = parseInt(dot.dataset.goto || '0', 10);
        goTo(target);
      });
    });

    // Kick off first draw right after hero headline settles
    if (prefersReduced) {
      drawStage(0);
    } else {
      window.setTimeout(() => {
        drawStage(0);
        scheduleNext();
      }, 350);
    }
  }

  /* 3c ── "Lights-on" reveal for product & work imagery (once only) */
  const imgBoxes = Array.from(document.querySelectorAll('.prod-img, .prod-full-img, .work-img'));
  if (!prefersReduced && 'IntersectionObserver' in window && imgBoxes.length) {
    imgBoxes.forEach((b) => b.classList.add('lights-on'));
    const lio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const box = entry.target;
        box.classList.add('is-lit');
        lio.unobserve(box);
        window.setTimeout(() => box.classList.remove('lights-on', 'is-lit'), 950);
      });
    }, { threshold: 0.12 });
    imgBoxes.forEach((b) => lio.observe(b));
  }

  /* 4 ── Enquiry v2 Form (chips + name/area/note -> prefilled WhatsApp message) */
  document.querySelectorAll('#waForm').forEach((form) => {
    const chips = form.querySelectorAll('.chip-btn');
    let selectedTopic = 'Modular Kitchen';

    chips.forEach((btn) => {
      btn.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('active'));
        chips.forEach((c) => c.setAttribute('aria-pressed', 'false'));
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        selectedTopic = btn.dataset.topic || btn.textContent.trim();
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = form.querySelector('[name="name"]');
      const areaInput = form.querySelector('[name="area"]');
      const noteInput = form.querySelector('[name="note"]');

      const name = nameInput ? nameInput.value.trim() : '';
      const area = areaInput ? areaInput.value.trim() : '';
      const note = noteInput ? noteInput.value.trim() : '';

      const parts = [`Hi AKSHAYGUNA! I'd like to enquire about: ${selectedTopic}.`];
      if (name) parts.push(`Name: ${name}`);
      if (area) parts.push(`Area: ${area}`);
      if (note) parts.push(`Details: ${note}`);

      const url = cfg.waLink(parts.join('\n'), 'Enquiry Form');
      window.open(url, '_blank', 'noopener');

      const thanks = document.getElementById('waThanks');
      if (thanks) {
        thanks.style.display = 'block';
        window.setTimeout(() => { thanks.style.display = 'none'; }, 6000);
      }
      form.reset();
      if (chips.length) {
        chips.forEach((c, i) => {
          c.classList.toggle('active', i === 0);
          c.setAttribute('aria-pressed', String(i === 0));
        });
        selectedTopic = chips[0].dataset.topic || chips[0].textContent.trim();
      }
    });
  });

  /* 5 ── Native <dialog> lightbox for Our Work photos */
  const lightbox = document.getElementById('workLightbox');
  if (lightbox) {
    const lbImg = lightbox.querySelector('img');
    const lbCap = lightbox.querySelector('figcaption');
    const lbClose = lightbox.querySelector('.lb-close');

    document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        if (!lbImg || !lbCap) return;
        lbImg.src = trigger.dataset.lightbox;
        lbImg.alt = trigger.dataset.alt || '';
        lbCap.textContent = trigger.dataset.caption || '';
        lightbox.showModal();
      });
    });

    if (lbClose) lbClose.addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  /* 6 ── Products sticky category jump bar active state */
  const jumpLinks = document.querySelectorAll('.cat-jump a');
  if (jumpLinks.length && 'IntersectionObserver' in window) {
    const sections = Array.from(jumpLinks)
      .map((a) => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);

    const sio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = '#' + entry.target.id;
        jumpLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
      });
    }, { rootMargin: '-25% 0px -60% 0px', threshold: 0 });

    sections.forEach((sec) => sio.observe(sec));
  }

  /* 7 ── Analytics-ready click delegation (safe no-op if GA4/Meta Pixel not loaded) */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-track]');
    if (!a) return;
    const ev = a.dataset.track;
    const src = a.dataset.source || window.location.pathname;
    if (typeof window.gtag === 'function') {
      window.gtag('event', ev, { source: src });
    }
    if (ev === 'wa_click' && typeof window.fbq === 'function') {
      window.fbq('track', 'Contact', { content_name: src });
    }
  });

  /* 8 ── Brushed-light specular sheen on hovered cards (pointer-scoped, zero idle loops) */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReduced) {
    document.querySelectorAll('.prod-card, .tool-card, .link-card, .work-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }, { passive: true });
    });
  }

  /* 9 ── Live "How It Works" vertical extrusion track & active step highlight */
  const procList = document.querySelector('.process-list');
  if (procList) {
    const track = document.createElement('div');
    track.className = 'process-track';
    track.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('div');
    fill.className = 'process-track-fill';
    track.appendChild(fill);
    procList.prepend(track);

    const steps = Array.from(procList.querySelectorAll('.process-step'));
    let pTick = false;
    const updateProcess = () => {
      const r = procList.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.62;
      const pct = Math.min(1, Math.max(0, (triggerY - r.top) / r.height));
      fill.style.transform = `scaleY(${pct})`;
      steps.forEach((step) => {
        const sr = step.getBoundingClientRect();
        step.classList.toggle('is-active', sr.top < triggerY && sr.bottom > 100);
      });
      pTick = false;
    };
    window.addEventListener('scroll', () => {
      if (!pTick) {
        requestAnimationFrame(updateProcess);
        pTick = true;
      }
    }, { passive: true });
    updateProcess();
  }

  /* 10 ── Smooth animated FAQ <details> open/close */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const summary = item.querySelector('summary');
    const answer = item.querySelector('.faq-answer');
    if (!summary || !answer) return;

    // Wrap answer in grid-rows animator
    const wrap = document.createElement('div');
    wrap.className = 'faq-body';
    answer.parentNode.insertBefore(wrap, answer);
    wrap.appendChild(answer);

    if (prefersReduced) return;
    summary.addEventListener('click', (e) => {
      e.preventDefault();
      if (item.open) {
        wrap.style.gridTemplateRows = '0fr';
        wrap.style.opacity = '0';
        window.setTimeout(() => { item.open = false; }, 320);
      } else {
        item.open = true;
        requestAnimationFrame(() => {
          wrap.style.gridTemplateRows = '1fr';
          wrap.style.opacity = '1';
        });
      }
    });
  });
  /* 11 ── Tactile Material Finish Swatch Board */
  const swatchPills = document.querySelectorAll('.swatch-pill');
  const swatchSample = document.getElementById('swatchSample');
  const swatchName = document.getElementById('swatchName');
  const swatchNote = document.getElementById('swatchNote');
  if (swatchPills.length && swatchSample) {
    swatchPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        swatchPills.forEach((p) => {
          p.classList.remove('is-active');
          p.setAttribute('aria-selected', 'false');
        });
        pill.classList.add('is-active');
        pill.setAttribute('aria-selected', 'true');
        swatchSample.style.setProperty('--sw', pill.dataset.color || '#3a3d3b');
        if (swatchName) swatchName.textContent = pill.dataset.name || '';
        if (swatchNote) swatchNote.textContent = pill.dataset.note || '';
      });
    });
  }
})();
