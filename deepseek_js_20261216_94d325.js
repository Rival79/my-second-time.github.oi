(function () {
  'use strict';

  // ---------- Header scroll state ----------
  const header = document.getElementById('header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Generic modal helper ----------
  function setupModal(overlay, closeBtn, onOpen) {
    let lastFocused = null;
    return {
      open() {
        lastFocused = document.activeElement;
        overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
        if (onOpen) onOpen();
        setTimeout(() => {
          const first = overlay.querySelector('input');
          if (first) first.focus();
        }, 300);
      },
      close() {
        overlay.classList.remove('open');
        document.body.style.overflow = '';
        if (lastFocused && lastFocused.focus) lastFocused.focus();
      },
      init() {
        closeBtn.addEventListener('click', () => this.close());
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) this.close();
        });
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && overlay.classList.contains('open')) this.close();
        });
      }
    };
  }

  // ---------- No-tours modal ----------
  const noToursModal = setupModal(
    document.getElementById('noToursModal'),
    document.getElementById('noToursClose')
  );
  noToursModal.init();

  // ---------- Search tabs ----------
  const searchTabs = document.querySelectorAll('.search-tab');
  const searchPanels = document.querySelectorAll('.search-panel');
  searchTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      searchTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      searchPanels.forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const panel = document.querySelector(`.search-panel[data-panel="${tab.dataset.tab}"]`);
      if (panel) panel.classList.add('active');
    });
  });

  // ---------- Search submit → validation + "no tours" modal ----------
  searchPanels.forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputs = form.querySelectorAll('input');
      let allFilled = true;

      inputs.forEach((inp) => {
        if (!inp.value.trim()) {
          allFilled = false;
          const field = inp.closest('.search-field');
          if (field) {
            field.style.borderColor = '#e07a5f';
            setTimeout(() => { field.style.borderColor = ''; }, 1800);
          }
        }
      });

      if (!allFilled) return;

      noToursModal.open();
    });
  });

  // ---------- Tour filters ----------
  const filters = document.querySelectorAll('.filter');
  const cards = document.querySelectorAll('.tour-card');
  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      filters.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const f = btn.dataset.filter;
      cards.forEach((card) => {
        const show = f === 'all' || card.dataset.cat === f;
        card.classList.toggle('hidden', !show);
        if (show) {
          card.style.animation = 'none';
          void card.offsetHeight;
          card.style.animation = '';
        }
      });
    });
  });

  // ---------- Booking modal ----------
  const bookingModalEl = document.getElementById('modal');
  const modalTitle = document.getElementById('modalTitle');
  const modalPrice = document.getElementById('modalPrice');
  const bookingForm = document.getElementById('bookingForm');
  const modalSuccess = document.getElementById('modalSuccess');
  const modalFormWrap = document.getElementById('modalFormWrap');

  const bookingModal = setupModal(
    bookingModalEl,
    document.getElementById('modalClose'),
    () => {
      bookingForm.reset();
      bookingForm.style.display = 'flex';
      modalFormWrap.style.display = 'block';
      modalSuccess.classList.remove('show');
    }
  );
  bookingModal.init();

  function openBooking(tourName, tourPrice) {
    modalTitle.textContent = tourName;
    modalPrice.textContent = tourPrice ? 'от ' + tourPrice : '';
    bookingModal.open();
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.tour-btn');
    if (btn) openBooking(btn.dataset.tour, btn.dataset.price);
  });

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = bookingForm.name.value.trim();
    const phone = bookingForm.phone.value.trim();
    const email = bookingForm.email.value.trim();
    const date = bookingForm.date.value;

    if (!name || !phone || !email || !date) {
      bookingForm.querySelectorAll('input').forEach((inp) => {
        if (!inp.value.trim()) {
          inp.style.borderColor = '#e07a5f';
          setTimeout(() => { inp.style.borderColor = ''; }, 1800);
        }
      });
      return;
    }

    modalFormWrap.style.display = 'none';
    modalSuccess.classList.add('show');

    setTimeout(() => {
      bookingModal.close();
      setTimeout(() => {
        modalSuccess.classList.remove('show');
        modalFormWrap.style.display = 'block';
      }, 350);
    }, 2600);
  });

  // ---------- Register modal ----------
  const registerModalEl = document.getElementById('registerModal');
  const registerForm = document.getElementById('registerForm');
  const registerSuccess = document.getElementById('registerSuccess');
  const registerFormWrap = document.getElementById('registerFormWrap');

  const registerModal = setupModal(
    registerModalEl,
    document.getElementById('registerClose'),
    () => {
      registerForm.reset();
      registerForm.style.display = 'flex';
      registerFormWrap.style.display = 'block';
      registerSuccess.classList.remove('show');
    }
  );
  registerModal.init();

  document.getElementById('headerRegister').addEventListener('click', () => {
    registerModal.open();
  });

  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = registerForm.name.value.trim();
    const email = registerForm.email.value.trim();
    const phone = registerForm.phone.value.trim();
    const password = registerForm.password.value;

    let valid = true;
    if (!name || !email || !phone || password.length < 6) valid = false;

    if (!valid) {
      registerForm.querySelectorAll('input').forEach((inp) => {
        if (!inp.value.trim() || (inp.type === 'password' && inp.value.length < 6)) {
          inp.style.borderColor = '#e07a5f';
          setTimeout(() => { inp.style.borderColor = ''; }, 1800);
        }
      });
      return;
    }

    registerFormWrap.style.display = 'none';
    registerSuccess.classList.add('show');

    setTimeout(() => {
      registerModal.close();
      setTimeout(() => {
        registerSuccess.classList.remove('show');
        registerFormWrap.style.display = 'block';
      }, 350);
    }, 2600);
  });

  // ---------- Reveal on scroll ----------
  const revealEls = document.querySelectorAll('.will-reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('reveal'));
  }

  // ---------- Smooth anchor fallback ----------
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.pageYOffset - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();