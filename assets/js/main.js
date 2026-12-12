(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const base = root.dataset.base ?? '';

  /* ---------------------------------------------------- appearance */

  const toggle = $('.appearance-button');
  const panel = $('#appearance');
  const openPanel = (open) => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle?.addEventListener('click', () => openPanel(panel.hidden));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel && !panel.hidden) {
      openPanel(false);
      toggle.focus();
    }
  });
  addEventListener('pointerdown', (e) => {
    if (panel && !panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target)) {
      openPanel(false);
    }
  });
  $$('a', panel ?? document.createElement('div')).forEach((a) =>
    a.addEventListener('click', () => openPanel(false)));

  document.addEventListener('change', (e) => {
    const { name, value } = e.target;
    if (name?.startsWith('theme')) Tally.setTheme(value);
    if (name?.startsWith('accent')) Tally.setAccent(value);
  });

  /* The app screenshots follow the theme and colour chosen here. */
  const shots = $$('img[data-screen]');
  const source = (screen) =>
    `${base}assets/img/screens/${screen}-${root.dataset.theme}-${root.dataset.accent}.webp`;

  const show = () => {
    for (const img of shots) {
      const next = source(img.dataset.screen);
      if (img.dataset.want === next) continue;
      img.dataset.want = next;
      if (!img.getAttribute('src') || still.matches) {
        img.src = next;
        continue;
      }
      // Swap once the new one has loaded, so the old one never blinks out.
      const loader = new Image();
      loader.onload = () => {
        if (img.dataset.want !== next) return;
        img.animate([{ opacity: 0.35 }, { opacity: 1 }], 260);
        img.src = next;
      };
      loader.src = next;
    }
  };

  const reflect = () => {
    $$('input[name^="theme"]').forEach((i) => (i.checked = i.value === Tally.theme));
    $$('input[name^="accent"]').forEach((i) => (i.checked = i.value === Tally.accent));
    $$('[data-accent-name]').forEach((n) => {
      n.textContent = Tally.accent[0].toUpperCase() + Tally.accent.slice(1);
    });
    show();
  };
  addEventListener('tally:appearance', reflect);
  reflect();

  /* ---------------------------------------------------- reveal */

  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        seen.unobserve(entry.target);
      }
    }, { threshold: 0.15 });
    reveals.forEach((el) => seen.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* Looping animations rest while off screen. */
  if ('IntersectionObserver' in window) {
    const busy = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.classList.toggle('offscreen', !e.isIntersecting);
    });
    $$('[data-loops]').forEach((el) => busy.observe(el));
  }

  /* ---------------------------------------------------- 3D tilt */

  // Eases each element's --rx/--ry towards where the pointer is, and stops
  // asking for frames once everything has arrived.
  const moving = new Set();
  let ticking = false;
  const step = () => {
    for (const t of moving) {
      t.x += (t.tx - t.x) * 0.12;
      t.y += (t.ty - t.y) * 0.12;
      t.el.style.setProperty('--rx', `${t.x.toFixed(2)}deg`);
      t.el.style.setProperty('--ry', `${t.y.toFixed(2)}deg`);
      if (Math.abs(t.tx - t.x) + Math.abs(t.ty - t.y) < 0.05) moving.delete(t);
    }
    ticking = moving.size > 0;
    if (ticking) requestAnimationFrame(step);
  };
  const aim = (t, tx, ty) => {
    t.tx = tx;
    t.ty = ty;
    moving.add(t);
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(step);
    }
  };

  if (hover.matches && !still.matches) {
    $$('[data-tilt]').forEach((el) => {
      const t = { el, x: 0, y: 0, tx: 0, ty: 0 };
      const max = Number(el.dataset.tilt) || 8;
      // The hero follows the pointer anywhere over its section.
      const area = el.closest('[data-tilt-area]') ?? el;
      area.addEventListener('pointermove', (e) => {
        const box = area.getBoundingClientRect();
        const px = (e.clientX - box.left) / box.width - 0.5;
        const py = (e.clientY - box.top) / box.height - 0.5;
        aim(t, -py * max, px * max * 1.6);
        el.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
        el.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
      });
      area.addEventListener('pointerleave', () => aim(t, 0, 0));
    });
  }

  /* ---------------------------------------------------- scroll depth */

  // --p runs from 0 as an element enters the screen to 1 as it leaves.
  const scrubbed = $$('[data-scrub]');
  if (scrubbed.length && !still.matches) {
    let queued = false;
    const scrub = () => {
      queued = false;
      for (const el of scrubbed) {
        const box = el.getBoundingClientRect();
        const p = (innerHeight - box.top) / (innerHeight + box.height);
        el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(3));
      }
    };
    const queue = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(scrub);
      }
    };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    scrub();
  }

  /* ---------------------------------------------------- carousel */

  const carousel = $('.carousel');
  if (carousel) {
    const slides = $$('.slide', carousel);
    const tabs = $$('[role="tab"]', carousel);
    const caption = $('.caption', carousel);
    const pause = $('.pause', carousel);
    let at = 0;
    let timer = null;
    let playing = !still.matches;
    let visible = false;

    const go = (to) => {
      at = (to + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        // The shortest way round, so the ends wrap.
        let d = i - at;
        if (d > slides.length / 2) d -= slides.length;
        if (d < -slides.length / 2) d += slides.length;
        slide.style.setProperty('--d', d);
        slide.style.setProperty('--a', Math.abs(d));
        slide.toggleAttribute('inert', d !== 0);
      });
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === at));
        tab.tabIndex = i === at ? 0 : -1;
      });
      caption.textContent = slides[at].dataset.caption;
    };

    const run = () => {
      clearInterval(timer);
      timer = playing && visible ? setInterval(() => go(at + 1), 4000) : null;
      pause.textContent = playing ? 'Pause' : 'Play';
    };
    const stop = () => {
      playing = false;
      run();
    };

    tabs.forEach((tab, i) => tab.addEventListener('click', () => { stop(); go(i); }));
    carousel.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step || e.target.getAttribute('role') !== 'tab') return;
      stop();
      go(at + step);
      tabs[at].focus();
    });
    pause.addEventListener('click', () => { playing = !playing; run(); });

    const stage = $('.stage', carousel);
    let from = null;
    stage.addEventListener('pointerdown', (e) => (from = e.clientX));
    stage.addEventListener('pointerup', (e) => {
      if (from === null) return;
      const dx = e.clientX - from;
      from = null;
      const slide = e.target.closest('.slide');
      if (Math.abs(dx) > 40) { stop(); go(at - Math.sign(dx)); }
      else if (slide) { stop(); go(slides.indexOf(slide)); }
    });

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: 0.4 })
      .observe(carousel);
    go(0);
  }
})();
