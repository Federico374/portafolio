import { translations } from './i18n.js';

let currentLang = 'es';
let activeModalId = null;

// --- Kinetic Hero Title Word Split ---
function animateHeroTitle(text) {
  const heroTitle = document.querySelector('.hero-title');
  if (!heroTitle) return;

  const content = text ?? heroTitle.textContent.trim();
  const words = content.split(/\s+/);
  heroTitle.classList.remove('is-revealed');
  heroTitle.innerHTML = words
    .map(
      (word, i) =>
        `<span class="word-mask"><span class="word-inner" style="transition-delay: ${i * 55}ms">${word}</span></span>`
    )
    .join(' ');

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      heroTitle.classList.add('is-revealed');
    });
  });
}

// --- I18n Functionality ---
window.changeLanguage = function (lang) {
  if (!translations[lang]) return;
  currentLang = lang;
  document.documentElement.lang = lang;

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.textContent.trim().toLowerCase() === lang);
  });

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const value = translations[lang][key];
    if (!value) return;

    if (el.classList.contains('hero-title')) {
      animateHeroTitle(value);
    } else {
      el.textContent = value;
    }
  });
};

// --- Modals ---
window.openModal = function (modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.style.display = 'flex';
  activeModalId = modalId;
  document.body.style.overflow = 'hidden';
};

window.closeModal = function (modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.style.display = 'none';
  if (activeModalId === modalId) {
    activeModalId = null;
  }
  document.body.style.overflow = '';
};

window.addEventListener('click', (event) => {
  if (event.target.classList.contains('modal')) {
    window.closeModal(event.target.id);
  }
});

// --- Image Zoom ---
const zoomModal = document.getElementById('zoom-modal');
const zoomedImg = document.getElementById('zoomed-img');

window.zoomImg = function (imgElement, event) {
  if (event) event.stopPropagation();
  if (!zoomModal || !zoomedImg) return;
  zoomModal.style.display = 'flex';
  zoomedImg.src = imgElement.src;
  zoomedImg.alt = imgElement.alt || 'Vista ampliada';
};

window.closeZoom = function () {
  if (!zoomModal) return;
  zoomModal.style.display = 'none';
};

// --- Gallery Logic ---
window.changeGalleryImage = function (galleryId, direction) {
  const gallery = document.getElementById(galleryId);
  if (!gallery) return;
  const thumbs = gallery.querySelectorAll('.modal-img-small');
  if (!thumbs.length) return;

  let currentIndex = 0;
  thumbs.forEach((thumb, index) => {
    if (thumb.classList.contains('active-thumb')) currentIndex = index;
  });

  const nextIndex = (currentIndex + direction + thumbs.length) % thumbs.length;
  window.setGalleryImage(galleryId, nextIndex);
};

window.setGalleryImage = function (galleryId, index) {
  const gallery = document.getElementById(galleryId);
  if (!gallery) return;
  const thumbs = gallery.querySelectorAll('.modal-img-small');
  const mainImg = gallery.querySelector('.main-gallery-img');

  if (thumbs.length > 0 && index >= 0 && index < thumbs.length) {
    thumbs.forEach((thumb) => thumb.classList.remove('active-thumb'));
    thumbs[index].classList.add('active-thumb');
    mainImg.src = thumbs[index].src;
    mainImg.alt = thumbs[index].alt;
  }
};

// --- Keyboard navigation ---
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (zoomModal && zoomModal.style.display === 'flex') {
      window.closeZoom();
    } else if (activeModalId) {
      window.closeModal(activeModalId);
    }
  } else if (
    activeModalId === 'modal-fdph' ||
    activeModalId === 'modal-tumarqueria' ||
    activeModalId === 'modal-kinesiologia'
  ) {
    const galleryMap = {
      'modal-fdph': 'fdph-gallery',
      'modal-tumarqueria': 'tumarqueria-gallery',
      'modal-kinesiologia': 'kinesiologia-gallery',
    };
    const galleryId = galleryMap[activeModalId];
    if (event.key === 'ArrowRight') {
      window.changeGalleryImage(galleryId, 1);
    } else if (event.key === 'ArrowLeft') {
      window.changeGalleryImage(galleryId, -1);
    }
  }
});

// =========================================================================
// SURREAL INTERACTIVE BACKGROUND CANVAS (Liquid Topographic Silk + Ripples)
// =========================================================================
function initSurrealCanvas() {
  const canvas = document.getElementById('surreal-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const mouse = {
    x: -9999,
    y: -9999,
    tx: -9999,
    ty: -9999,
    vx: 0,
    vy: 0,
    active: false,
  };

  const ripples = [];
  const motes = [];
  const MOTE_COUNT = 34;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (motes.length === 0) {
      for (let i = 0; i < MOTE_COUNT; i++) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.1 + Math.random() * 2.1,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          phase: Math.random() * Math.PI * 2,
          accent: Math.random() > 0.65,
        });
      }
    }
  }

  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (e) => {
    if (!mouse.active) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }
    mouse.vx = (e.clientX - mouse.tx) * 0.35;
    mouse.vy = (e.clientY - mouse.ty) * 0.35;
    mouse.tx = e.clientX;
    mouse.ty = e.clientY;
    mouse.active = true;
  });

  window.addEventListener('pointerleave', () => {
    mouse.active = false;
  });

  window.addEventListener('pointerdown', (e) => {
    ripples.push({
      x: e.clientX,
      y: e.clientY,
      radius: 10,
      maxRadius: Math.max(width, height) * 0.55,
      strength: 1,
    });
  });

  let time = 0;

  function draw() {
    time += prefersReduced ? 0.002 : 0.011;

    // Smooth cursor inertia
    if (mouse.active) {
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
    }
    mouse.vx *= 0.9;
    mouse.vy *= 0.9;

    ctx.clearRect(0, 0, width, height);

    // 1. Surreal warm gravitational aura following the cursor
    if (mouse.active) {
      const aura = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 340);
      aura.addColorStop(0, 'rgba(184, 68, 36, 0.11)');
      aura.addColorStop(0.45, 'rgba(217, 134, 66, 0.055)');
      aura.addColorStop(1, 'rgba(246, 244, 238, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);
    }

    // Update shockwave ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.radius += 9;
      r.strength *= 0.955;
      if (r.strength < 0.02 || r.radius > r.maxRadius) {
        ripples.splice(i, 1);
      }
    }

    // 2. Flowing topographic silk ribbons that warp around cursor + ripples
    const ribbonCount = 15;
    const stepX = Math.max(22, Math.floor(width / 46));
    const scrollShift = (window.scrollY || 0) * 0.18;

    for (let i = 0; i < ribbonCount; i++) {
      const ratio = i / (ribbonCount - 1);
      const baseY = ratio * (height + 140) - 70;
      const isAccentLine = i % 4 === 1;

      ctx.beginPath();
      for (let x = -stepX; x <= width + stepX; x += stepX) {
        // Organic surreal wave interference
        const wave1 = Math.sin(x * 0.0032 + time + i * 0.55) * 24;
        const wave2 = Math.cos(x * 0.0017 - time * 0.7 + i * 0.9 - scrollShift * 0.01) * 16;
        let y = baseY + wave1 + wave2;

        // Gravitational distortion near cursor
        if (mouse.active) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const dist = Math.hypot(dx, dy);
          const influenceRadius = 240;

          if (dist < influenceRadius) {
            const norm = 1 - dist / influenceRadius;
            const ease = norm * norm * (3 - 2 * norm);
            const push = ease * 64;
            const dir = dy >= 0 ? 1 : -1;
            const swirl = Math.sin(dist * 0.03 - time * 2.4) * ease * 14;
            y += dir * push + swirl + mouse.vy * ease * 1.4;
          }
        }

        // Expanding click shockwaves
        for (let k = 0; k < ripples.length; k++) {
          const r = ripples[k];
          const dx = x - r.x;
          const dy = y - r.y;
          const dist = Math.hypot(dx, dy);
          const band = Math.abs(dist - r.radius);
          if (band < 70) {
            const wave = Math.cos((band / 70) * Math.PI * 0.5);
            y += (dy >= 0 ? 1 : -1) * wave * 34 * r.strength;
          }
        }

        if (x === -stepX) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.strokeStyle = isAccentLine
        ? 'rgba(184, 68, 36, 0.16)'
        : 'rgba(23, 22, 20, 0.075)';
      ctx.lineWidth = isAccentLine ? 1.25 : 0.9;
      ctx.stroke();
    }

    // 3. Subtle magnetic ink motes with faint proximity filaments
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.x += m.vx + Math.sin(time + m.phase) * 0.12;
      m.y += m.vy + Math.cos(time * 0.8 + m.phase) * 0.12;

      if (m.x < -20) m.x = width + 20;
      if (m.x > width + 20) m.x = -20;
      if (m.y < -20) m.y = height + 20;
      if (m.y > height + 20) m.y = -20;

      if (mouse.active) {
        const dx = m.x - mouse.x;
        const dy = m.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 170 && dist > 1) {
          const force = (1 - dist / 170) * 1.6;
          m.x += (dx / dist) * force;
          m.y += (dy / dist) * force;

          // Delicate filament linking mote to cursor aura
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(184, 68, 36, ${(1 - dist / 170) * 0.18})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = m.accent ? 'rgba(184, 68, 36, 0.34)' : 'rgba(23, 22, 20, 0.2)';
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}

// =========================================================================
// CUSTOM MAGNETIC CURSOR
// =========================================================================
function initCustomCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  const label = document.getElementById('cursor-label');
  if (!dot || !ring || !label) return;

  let mx = -100;
  let my = -100;
  let rx = -100;
  let ry = -100;

  window.addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    document.body.classList.add('has-custom-cursor');
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
  });

  window.addEventListener('pointerleave', () => {
    document.body.classList.remove('has-custom-cursor');
  });

  function animateRing() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    requestAnimationFrame(animateRing);
  }
  requestAnimationFrame(animateRing);

  // Interactive hover states
  const interactiveSelector = 'a, button, input, textarea, .skill-chip, .modal-img-small';
  document.addEventListener('pointerover', (e) => {
    const labeledEl = e.target.closest('[data-cursor]');
    if (labeledEl) {
      label.textContent = labeledEl.getAttribute('data-cursor');
      document.body.classList.add('cursor-labeled');
      document.body.classList.remove('cursor-hover');
      return;
    }
    if (e.target.closest(interactiveSelector)) {
      document.body.classList.add('cursor-hover');
      document.body.classList.remove('cursor-labeled');
    }
  });

  document.addEventListener('pointerout', (e) => {
    if (e.target.closest('[data-cursor]')) {
      document.body.classList.remove('cursor-labeled');
    }
    if (e.target.closest(interactiveSelector)) {
      document.body.classList.remove('cursor-hover');
    }
  });
}

// =========================================================================
// MAGNETIC BUTTONS & 3D TILT CARDS + SKILL SPOTLIGHT
// =========================================================================
function initTactileEffects() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  // Magnetic pull
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      const dx = (relX / rect.width - 0.5) * 14;
      const dy = (relY / rect.height - 0.5) * 10;
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      el.style.setProperty('--bx', `${relX}px`);
      el.style.setProperty('--by', `${relY}px`);
    });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });

  // 3D Tilt + Specular Sheen
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = x / rect.width - 0.5;
      const py = y / rect.height - 0.5;
      const rotX = (-py * 7).toFixed(2);
      const rotY = (px * 7).toFixed(2);

      card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-3px)`;
      card.style.setProperty('--sx', `${x}px`);
      card.style.setProperty('--sy', `${y}px`);
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });

  // Skill Row Spotlight
  document.querySelectorAll('.skill-row').forEach((row) => {
    row.addEventListener('pointermove', (e) => {
      const rect = row.getBoundingClientRect();
      row.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      row.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

// =========================================================================
// SCROLL PROGRESS & SUBTLE PARALLAX
// =========================================================================
function initScrollChoreography() {
  const progressBar = document.getElementById('scroll-progress');
  const parallaxEls = document.querySelectorAll('[data-parallax]');

  function onScroll() {
    const scrollTop = window.scrollY || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollTop / docHeight))})`;
    }

    if (window.innerWidth > 960) {
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-parallax') || '0.05');
        el.style.transform = `translate3d(0, ${scrollTop * speed}px, 0)`;
      });
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// =========================================================================
// CONTACT FORM (Vercel Serverless API + Resend)
// =========================================================================
function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  if (!form || !statusEl) return;

  const submitBtn = form.querySelector('.submit-btn');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const t = translations[currentLang] || translations.es;
    const formData = new FormData(form);
    const payload = {
      email: String(formData.get('email') || '').trim(),
      subject: String(formData.get('subject') || '').trim(),
      message: String(formData.get('message') || '').trim(),
      website: String(formData.get('website') || '').trim(),
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = t.form_sending;
    }
    statusEl.textContent = '';
    statusEl.className = 'form-status';

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error('Request failed');
      }

      statusEl.textContent = t.form_success;
      statusEl.className = 'form-status is-success';
      form.reset();
    } catch {
      statusEl.textContent = t.form_error;
      statusEl.className = 'form-status is-error';
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = (translations[currentLang] || translations.es).form_send;
      }
    }
  });
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
  animateHeroTitle();
  initSurrealCanvas();
  initCustomCursor();
  initTactileEffects();
  initScrollChoreography();
  initContactForm();

  const reveals = document.querySelectorAll('.reveal');
  const revealOnScroll = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
  );

  reveals.forEach((el) => revealOnScroll.observe(el));
});
