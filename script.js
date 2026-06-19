/* ==========================================================================
   New Industrial Plastics — Site Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- sticky nav ---------- */
  const nav = document.querySelector('.nav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- active nav link ---------- */
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) a.classList.add('active');
  });

  /* ---------- mobile menu ---------- */
  const burger = document.querySelector('.nav-burger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
    });
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      burger.classList.remove('is-open');
      document.body.classList.remove('menu-open');
    }));
  }

  /* ---------- scroll reveal ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el, i) => {
      el.style.setProperty('--i', i % 8);
      io.observe(el);
    });
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- hero art tilt ---------- */
  const heroArt = document.querySelector('.hero-art');
  if (heroArt && window.matchMedia('(min-width: 880px)').matches) {
    const pieces = heroArt.querySelectorAll('.art-piece');
    heroArt.addEventListener('mousemove', (e) => {
      const rect = heroArt.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      pieces.forEach((p, i) => {
        const depth = (i + 1) * 6;
        p.style.transform = `translate(${x * depth}px, ${y * depth}px)`;
      });
    });
    heroArt.addEventListener('mouseleave', () => {
      pieces.forEach(p => p.style.transform = '');
    });
  }

  /* ---------- newsletter form (footer) ---------- */
  document.querySelectorAll('.footer-news form').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      if (input && input.value.trim()) {
        input.placeholder = 'Subscribed — thank you';
        input.value = '';
      }
    });
  });

  /* ======================================================================
     PRODUCTS PAGE — filtering
     ====================================================================== */
  const productGrid = document.querySelector('[data-product-grid]');
  if (productGrid) {
    const cards = Array.from(productGrid.querySelectorAll('.product-card'));
    const checkboxes = Array.from(document.querySelectorAll('.filter-opt input'));
    const noResults = document.querySelector('.no-results');
    const countEl = document.querySelector('[data-result-count]');
    const clearBtn = document.querySelector('.filter-clear');

    const groupsOf = (name) => checkboxes.filter(c => c.dataset.group === name);

    function applyFilters() {
      const active = { material: [], industry: [], type: [] };
      checkboxes.forEach(c => { if (c.checked) active[c.dataset.group].push(c.value); });

      let visibleCount = 0;
      cards.forEach(card => {
        const material = card.dataset.material;
        const industry = card.dataset.industry;
        const type = card.dataset.type;
        const matchMaterial = active.material.length === 0 || active.material.includes(material);
        const matchIndustry = active.industry.length === 0 || active.industry.includes(industry);
        const matchType = active.type.length === 0 || active.type.includes(type);
        const visible = matchMaterial && matchIndustry && matchType;
        card.style.display = visible ? '' : 'none';
        if (visible) visibleCount++;
      });

      if (noResults) noResults.classList.toggle('is-visible', visibleCount === 0);
      if (countEl) countEl.textContent = `${visibleCount} product${visibleCount === 1 ? '' : 's'}`;
    }

    checkboxes.forEach(c => c.addEventListener('change', applyFilters));
    if (clearBtn) clearBtn.addEventListener('click', () => {
      checkboxes.forEach(c => c.checked = false);
      applyFilters();
    });

    /* hash-based category preselect, e.g. products.html#pharma */
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      const match = checkboxes.find(c => c.dataset.group === 'industry' && c.value === hash);
      if (match) { match.checked = true; }
    }
    applyFilters();

    /* ---------- product modal ---------- */
    const overlay = document.querySelector('.modal-overlay');
    const modalVisual = overlay ? overlay.querySelector('.modal-visual') : null;
    const modalBody = overlay ? overlay.querySelector('.modal-body') : null;

    function openModal(card) {
      if (!overlay) return;
      const data = card.dataset;
      modalVisual.innerHTML = card.querySelector('.thumb svg').outerHTML;
      const capacities = (data.capacities || '').split(',').filter(Boolean);
      const finishes = (data.finishes || 'matte,gloss,metallic,frosted').split(',').filter(Boolean);

      modalBody.innerHTML = `
        <span class="tag">${data.tag || ''}</span>
        <h3>${data.name}</h3>
        <p class="desc">${data.desc || ''}</p>
        <div class="specs">
          <div class="spec-row"><span>Material</span><span>${data.materialLabel || data.material}</span></div>
          <div class="spec-row"><span>Industry</span><span>${data.industryLabel || data.industry}</span></div>
          <div class="spec-row"><span>Closure type</span><span>${data.closure || '—'}</span></div>
        </div>
        ${capacities.length ? `
        <span class="option-label">Capacity</span>
        <div class="capacity-pills">
          ${capacities.map((c, i) => `<button type="button" class="pill${i === 0 ? ' is-active' : ''}" data-pill>${c}</button>`).join('')}
        </div>` : ''}
        <span class="option-label">Finish</span>
        <div class="swatches">
          ${finishes.map((f, i) => `<button type="button" class="swatch${i === 0 ? ' is-active' : ''}" data-finish="${f}" aria-label="${f} finish" title="${f.charAt(0).toUpperCase() + f.slice(1)}"></button>`).join('')}
        </div>
        <a href="contact.html" class="btn btn-gold">Inquire about this product
          <svg viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6"/></svg>
        </a>
      `;

      modalBody.querySelectorAll('[data-pill]').forEach(p => p.addEventListener('click', () => {
        modalBody.querySelectorAll('[data-pill]').forEach(x => x.classList.remove('is-active'));
        p.classList.add('is-active');
      }));
      modalBody.querySelectorAll('.swatch').forEach(s => s.addEventListener('click', () => {
        modalBody.querySelectorAll('.swatch').forEach(x => x.classList.remove('is-active'));
        s.classList.add('is-active');
      }));

      overlay.classList.add('is-open');
      document.body.classList.add('menu-open');
    }

    function closeModal() {
      overlay.classList.remove('is-open');
      document.body.classList.remove('menu-open');
    }

    cards.forEach(card => {
      card.addEventListener('click', () => openModal(card));
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card); }
      });
    });

    if (overlay) {
      overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
      overlay.querySelector('.modal-close').addEventListener('click', closeModal);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
    }
  }

  /* ======================================================================
     CONTACT PAGE — form validation
     ====================================================================== */
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    const successBox = document.querySelector('.form-success');

    function setError(field, show) {
      field.classList.toggle('has-error', show);
    }

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      const required = contactForm.querySelectorAll('[data-required]');
      required.forEach(input => {
        const field = input.closest('.field');
        const filled = input.value.trim().length > 0;
        setError(field, !filled);
        if (!filled) valid = false;
      });

      const emailInput = contactForm.querySelector('[name="email"]');
      if (emailInput) {
        const emailField = emailInput.closest('.field');
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim());
        setError(emailField, !emailOk);
        if (!emailOk) valid = false;
      }

      if (valid) {
        contactForm.reset();
        if (successBox) successBox.classList.add('is-visible');
      } else if (successBox) {
        successBox.classList.remove('is-visible');
      }
    });

    contactForm.querySelectorAll('input, select, textarea').forEach(el => {
      el.addEventListener('input', () => setError(el.closest('.field'), false));
    });
  }

  /* ---------- footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

});
