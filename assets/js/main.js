/* ============================================================
   Les Amis de Doudou Fwamba — main.js
   Fonctionnalités : menu mobile, animations au scroll,
   retour en haut, galerie lightbox, filtres galerie
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ── Mobile menu ──────────────────────────────────────── */
  const menuBtn   = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      const isOpen = mobileMenu.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', isOpen);

      // Swap hamburger ↔ close icon
      menuBtn.querySelector('svg').innerHTML = isOpen
        ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>'
        : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>';
    });

    // Close on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.querySelector('svg').innerHTML =
          '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>';
      });
    });
  }

  /* ── Sticky header shadow ─────────────────────────────── */
  const header = document.getElementById('main-header');
  if (header) {
    const updateHeader = () => {
      header.style.boxShadow = window.scrollY > 20
        ? '0 4px 24px rgba(84,53,11,0.22)'
        : 'none';
    };
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  /* ── Scroll-driven animations (Intersection Observer) ─── */
  const animEl = document.querySelectorAll('.fade-up, .fade-left, .fade-right');
  if (animEl.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        // Stagger siblings for a cascade effect
        const parent = entry.target.parentElement;
        const siblings = [...parent.querySelectorAll('.fade-up, .fade-left, .fade-right')];
        const idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 0.08}s`;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    animEl.forEach(el => io.observe(el));
  }

  /* ── Active nav link on scroll (index.html) ───────────── */
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-link[href^="#"]');

  if (sections.length && navLinks.length) {
    const highlightNav = () => {
      let current = '';
      sections.forEach(sec => {
        if (window.scrollY >= sec.offsetTop - 110) current = sec.id;
      });
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
      });
    };
    window.addEventListener('scroll', highlightNav, { passive: true });
    highlightNav();
  }

  /* ── Back to top ──────────────────────────────────────── */
  const btt = document.getElementById('back-to-top');
  if (btt) {
    window.addEventListener('scroll', () => {
      btt.classList.toggle('visible', window.scrollY > 450);
    }, { passive: true });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ── Newsletter form (placeholder UI feedback) ────────── */
  const newsletterForms = document.querySelectorAll('.newsletter-form');
  newsletterForms.forEach(form => {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const email = this.querySelector('input[type="email"]')?.value;
      if (email) {
        showToast('Merci pour votre abonnement ! Vous recevrez bientôt nos actualités.');
        this.reset();
      }
    });
  });

  /* ── Contact / Join forms (placeholder) ───────────────── */
  document.querySelectorAll('form[data-static-form]').forEach(form => {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      showToast('Votre message a bien été envoyé. Nous vous répondrons dans les meilleurs délais.');
      this.reset();
    });
  });

  /* ── Toast notification ───────────────────────────────── */
  function showToast(message) {
    const existing = document.getElementById('toast-msg');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'toast-msg';
    toast.style.cssText = `
      position:fixed; bottom:2rem; left:50%; transform:translateX(-50%) translateY(20px);
      background:#54350B; color:#fff; padding:0.85rem 1.75rem;
      border-radius:0.625rem; font-family:'Montserrat',sans-serif;
      font-size:0.875rem; font-weight:600; z-index:9999;
      box-shadow:0 8px 24px rgba(84,53,11,0.35);
      opacity:0; transition:opacity 0.3s, transform 0.3s;
      max-width:90vw; text-align:center; border-left:4px solid #CD8F1C;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(12px)';
      setTimeout(() => toast.remove(), 350);
    }, 4000);
  }

  /* ── Gallery lightbox ─────────────────────────────────── */
  const galleryItems = document.querySelectorAll('.gallery-item');
  if (galleryItems.length) {
    // Build lightbox DOM
    const lb = document.createElement('div');
    lb.id = 'lightbox';
    lb.innerHTML = `
      <button id="lightbox-close" aria-label="Fermer">×</button>
      <button id="lb-prev" aria-label="Précédent" style="position:absolute;left:1.5rem;background:rgba(255,255,255,0.12);border:none;color:#fff;width:3rem;height:3rem;border-radius:50%;font-size:1.5rem;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background 0.2s;">&#8249;</button>
      <img id="lightbox-img" alt="Photo ASBL" style="cursor:default;">
      <button id="lb-next" aria-label="Suivant" style="position:absolute;right:1.5rem;background:rgba(255,255,255,0.12);border:none;color:#fff;width:3rem;height:3rem;border-radius:50%;font-size:1.5rem;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background 0.2s;">&#8250;</button>
    `;
    document.body.appendChild(lb);

    const lbImg  = document.getElementById('lightbox-img');
    const lbClose = document.getElementById('lightbox-close');
    let currentIdx = 0;
    const imgs = [...galleryItems].map(el => el.querySelector('img'));

    function openLb(idx) {
      currentIdx = (idx + imgs.length) % imgs.length;
      lbImg.src = imgs[currentIdx].src;
      lbImg.alt = imgs[currentIdx].alt;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function closeLb() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }

    galleryItems.forEach((item, i) => {
      item.addEventListener('click', () => openLb(i));
    });
    lbClose.addEventListener('click', (e) => { e.stopPropagation(); closeLb(); });
    lb.addEventListener('click', closeLb);
    lbImg.addEventListener('click', (e) => e.stopPropagation());

    document.getElementById('lb-prev')?.addEventListener('click', (e) => { e.stopPropagation(); openLb(currentIdx - 1); });
    document.getElementById('lb-next')?.addEventListener('click', (e) => { e.stopPropagation(); openLb(currentIdx + 1); });

    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft')  openLb(currentIdx - 1);
      if (e.key === 'ArrowRight') openLb(currentIdx + 1);
    });
  }

  /* ── Gallery filter tabs ──────────────────────────────── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryCards = document.querySelectorAll('[data-category]');

  if (filterBtns.length && galleryCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');

        const cat = this.dataset.filter;
        galleryCards.forEach(card => {
          const match = cat === 'all' || card.dataset.category === cat;
          card.style.display = match ? '' : 'none';
          // Re-trigger animation
          if (match) {
            card.classList.remove('is-visible');
            setTimeout(() => card.classList.add('is-visible'), 20);
          }
        });
      });
    });
  }

});
