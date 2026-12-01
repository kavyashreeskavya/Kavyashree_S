/* ════════════════════════════════════════════
   KAVYASHREE S  —  Portfolio v2  |  main.js
   ════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────
   HELPER: check user motion preference
───────────────────────────────────────────── */
const prefersReducedMotion =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ─────────────────────────────────────────────
   1.  HERO CANVAS  —  particle field
───────────────────────────────────────────── */
(function initCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || prefersReducedMotion) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles;

  // Particle configuration — silver/aurora palette for charcoal theme
  const COUNT   = 55;
  const MAX_D   = 130;    // max connection distance in px
  const COLOURS = ['rgba(165,180,252,', 'rgba(103,232,249,', 'rgba(192,197,206,'];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function createParticles() {
    particles = Array.from({ length: COUNT }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - .5) * .35,
      vy: (Math.random() - .5) * .35,
      r:  Math.random() * 1.5 + .5,
      col: COLOURS[Math.floor(Math.random() * COLOURS.length)],
    }));
  }

  function step() {
    ctx.clearRect(0, 0, W, H);

    // Move particles
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    });

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_D) {
          const alpha = (1 - dist / MAX_D) * .18;
          ctx.strokeStyle = particles[i].col + alpha + ')';
          ctx.lineWidth   = .6;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    // Draw particles
    particles.forEach(p => {
      ctx.fillStyle = p.col + '.6)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    requestAnimationFrame(step);
  }

  resize();
  createParticles();
  step();

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });
})();


/* ─────────────────────────────────────────────
   2.  NAVBAR  —  scroll glass + active indicator
───────────────────────────────────────────── */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const navLinks  = document.querySelectorAll('.nav-link');
  const indicator = document.getElementById('navIndicator');
  const sections  = document.querySelectorAll('section[id]');

  function moveIndicator(link) {
    if (!indicator || !link) return;
    const parent = link.closest('ul');
    const pRect  = parent.getBoundingClientRect();
    const lRect  = link.getBoundingClientRect();
    indicator.style.left  = (lRect.left - pRect.left) + 'px';
    indicator.style.width = lRect.width + 'px';
  }

  function setActive(id) {
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === '#' + id;
      link.classList.toggle('active', active);
      if (active) moveIndicator(link);
    });
  }

  function onScroll() {
    // Frosted navbar after 10px
    navbar.classList.toggle('scrolled', window.scrollY > 10);

    // Active section detection
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 110) current = sec.id;
    });
    setActive(current);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reposition indicator on resize
  window.addEventListener('resize', () => {
    const active = document.querySelector('.nav-link.active');
    if (active) moveIndicator(active);
  });
})();


/* ─────────────────────────────────────────────
   3.  MOBILE MENU
───────────────────────────────────────────── */
(function initMobileMenu() {
  const btn      = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (!btn || !navLinks) return;

  function close() {
    btn.classList.remove('open');
    navLinks.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  }

  btn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    btn.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', String(isOpen));
  });

  // Close on link click
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', close);
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!btn.contains(e.target) && !navLinks.contains(e.target)) close();
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
  });
})();


/* ─────────────────────────────────────────────
   4.  SCROLL REVEAL  (IntersectionObserver)
───────────────────────────────────────────── */
(function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (prefersReducedMotion) {
    items.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

  items.forEach(el => observer.observe(el));
})();


/* ─────────────────────────────────────────────
   5.  CGPA PROGRESS BAR  (triggered by reveal)
───────────────────────────────────────────── */
(function initCgpaBar() {
  const bar = document.querySelector('.cgpa-progress');
  if (!bar) return;

  const target = parseFloat(bar.dataset.width) || 90.5;

  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      // Small delay so the reveal animation finishes first
      setTimeout(() => { bar.style.width = target + '%'; }, 300);
      observer.disconnect();
    }
  }, { threshold: 0.4 });

  observer.observe(bar);
})();


/* ─────────────────────────────────────────────
   6.  BACK TO TOP
───────────────────────────────────────────── */
(function initBackTop() {
  const btn = document.getElementById('backTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 450);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ─────────────────────────────────────────────
   7.  CONTACT FORM VALIDATION
───────────────────────────────────────────── */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    name    : { el: form.querySelector('#name'),    err: form.querySelector('#nameError') },
    email   : { el: form.querySelector('#email'),   err: form.querySelector('#emailError') },
    subject : { el: form.querySelector('#subject'), err: form.querySelector('#subjectError') },
    message : { el: form.querySelector('#message'), err: form.querySelector('#messageError') },
  };
  const successMsg = document.getElementById('formSuccess');
  const emailRE    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Validate a single field — returns true if OK
  function validateField(key) {
    const { el, err } = fields[key];
    let msg = '';
    const val = el.value.trim();

    if (key === 'name'    && val.length < 2)        msg = 'Please enter your name.';
    if (key === 'email'   && !emailRE.test(val))     msg = 'Please enter a valid email.';
    if (key === 'subject' && val.length < 2)         msg = 'Please enter a subject.';
    if (key === 'message' && val.length < 10)        msg = 'Message should be at least 10 characters.';

    err.textContent = msg;
    el.style.borderColor = msg ? '#f87171' : '';
    return !msg;
  }

  // Clear error on input
  Object.keys(fields).forEach(key => {
    fields[key].el.addEventListener('input', () => validateField(key));
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    const allValid = Object.keys(fields).every(key => validateField(key));
    if (!allValid) return;

    // Show success, reset form
    successMsg.style.display = 'flex';
    form.reset();

    // Restore border colours
    Object.values(fields).forEach(({ el }) => { el.style.borderColor = ''; });

    setTimeout(() => { successMsg.style.display = 'none'; }, 6000);
  });
})();


/* ─────────────────────────────────────────────
   8.  SMOOTH SCROLL  (fallback for older Safari)
───────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href   = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();

    const navH = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10
    ) || 68;

    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - navH,
      behavior: 'smooth',
    });
  });
});


/* ─────────────────────────────────────────────
   9.  PROJECT CARD  —  subtle tilt on hover
        (desktop only, respects reduced-motion)
───────────────────────────────────────────── */
(function initTilt() {
  if (prefersReducedMotion) return;
  const screen = document.querySelector('.pf-screen');
  const visual = document.querySelector('.pf-visual');
  if (!screen || !visual) return;

  visual.addEventListener('mousemove', e => {
    const rect  = visual.getBoundingClientRect();
    const x     = (e.clientX - rect.left) / rect.width  - .5;   // –0.5 → 0.5
    const y     = (e.clientY - rect.top)  / rect.height - .5;
    const tiltX = y * -8;   // degrees
    const tiltY = x *  8;
    screen.style.transform =
      `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
  });

  visual.addEventListener('mouseleave', () => {
    screen.style.transform = 'perspective(1000px) rotateY(-3deg) rotateX(2deg)';
  });
})();


/* ─────────────────────────────────────────────
   10.  RESUME DOWNLOAD
        Uses fetch → Blob so the browser saves the
        file as "Kavyashree_S_Resume.pdf" regardless
        of what Google Drive sends as the filename.
        Falls back to a direct link if fetch fails
        (e.g. CORS block in some environments).
───────────────────────────────────────────── */
(function initResumeDownload() {
  const btn = document.getElementById('resumeDownloadBtn');
  if (!btn) return;

  // Google Drive direct-download URL for file ID 1YeoQFU5H7LZAzUqJqBVp7IL4jQfP98J2
  const DOWNLOAD_URL =
    'https://drive.google.com/uc?export=download&id=1YeoQFU5H7LZAzUqJqBVp7IL4jQfP98J2';

  const FILENAME = 'Kavyashree_S_Resume.pdf';

  // Visual states
  function setLoading(on) {
    if (on) {
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Downloading…';
      btn.querySelector('i').className = 'ri-loader-4-line ri-spin';
    } else {
      btn.disabled = false;
      btn.querySelector('span').textContent = 'Download';
      btn.querySelector('i').className = 'ri-download-2-line';
    }
  }

  btn.addEventListener('click', async () => {
    setLoading(true);

    try {
      const response = await fetch(DOWNLOAD_URL);

      if (!response.ok) {
        throw new Error('Network response was not ok: ' + response.status);
      }

      const blob = await response.blob();
      const url  = URL.createObjectURL(blob);

      // Create a temporary <a>, click it, then clean up
      const a       = document.createElement('a');
      a.href        = url;
      a.download    = FILENAME;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();

      // Small delay so the download dialog has time to open
      setTimeout(() => {
        URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }, 300);

    } catch (err) {
      // Fetch failed (CORS or network) — fall back to opening the file directly
      console.warn('Resume fetch failed, falling back to direct link.', err);
      window.open(DOWNLOAD_URL, '_blank', 'noopener,noreferrer');
    } finally {
      setLoading(false);
    }
  });
})();
