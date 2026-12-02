(() => {
  const $ = (s) => [...document.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;

  // Scroll Reveal
  const els = $('.tag, h2, .section-intro, .show-card, .service, .story-copy p, .steps, .contact-pills, .story-media, .booking p, .pole');
  els.forEach((el, i) => {
    el.classList.add('rv');
    el.style.setProperty('--d', ((i % 3) * 0.08) + 's');
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add('in'));
  }

  // Animated Counters
  if (!rm && 'IntersectionObserver' in window) {
    const counters = $('[data-count]');
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.decimals || '0', 10);
        const start = performance.now();
        const dur = 1100;
        function tick(now) {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = (target * eased).toFixed(dec).replace('.', ',');
          el.textContent = val;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => cio.observe(c));
  }

  // Scroll Progress + Sticky Header
  const prog = document.getElementById('progress');
  const header = document.getElementById('siteHeader');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (prog) prog.style.transform = `scaleX(${Math.min(1, window.scrollY / maxS)})`;
    if (header) header.classList.toggle('scrolled', window.scrollY > 30);
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Ambient Cursor Glow + Magnetic Buttons + 3D Tilt
  if (!rm && finePointer) {
    const glow = document.getElementById('cursorGlow');
    window.addEventListener('mousemove', (e) => {
      if (glow) {
        glow.style.left = e.clientX + 'px';
        glow.style.top = e.clientY + 'px';
      }
    }, { passive: true });

    $('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });

    $('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  // Service Category Filter
  const tabs = $('.filter-btn');
  const services = $('.service');
  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      tabs.forEach((t) => {
        const active = t === btn;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      services.forEach((item) => {
        const match = f === 'all' || item.dataset.cat === f;
        item.classList.toggle('is-hidden', !match);
        if (match) item.classList.add('in');
      });
    });
  });

  // Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCap');
  function closeLb() {
    if (!lb) return;
    lb.hidden = true;
    document.body.classList.remove('modal-open');
  }
  $('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', () => {
      if (!lb) return;
      lbImg.src = el.dataset.lightboxSrc;
      lbImg.alt = el.dataset.lightboxCap || '';
      lbCap.textContent = el.dataset.lightboxCap || '';
      lb.hidden = false;
      document.body.classList.add('modal-open');
    });
  });
  $('[data-close-lb]').forEach((el) => el.addEventListener('click', closeLb));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lb && !lb.hidden) closeLb(); });
})();
