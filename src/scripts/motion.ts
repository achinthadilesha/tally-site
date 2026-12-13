/**
 * Appearing and pointer motion for the whole site. Motion tied to scrolling is
 * done by CSS scroll timelines, so no script runs while the page scrolls.
 */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const all = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];

// ------------------------------------------------------------ reveal
const reveals = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      reveals.unobserve(entry.target);
    }
  },
  { rootMargin: '0px 0px -8% 0px' },
);
all('[data-reveal]').forEach((el) => (calm ? el.classList.add('in') : reveals.observe(el)));

// ------------------------------------------------------------ pointer
if (!calm && fine) {
  for (const el of all('[data-tilt]')) {
    const strength = Number(el.dataset.tilt);
    const area = el.closest<HTMLElement>('[data-tilt-area]') ?? el;
    area.addEventListener('pointermove', (e) => {
      const r = area.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--ry', `${(x * strength).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(-y * strength).toFixed(2)}deg`);
    });
    area.addEventListener('pointerleave', () => {
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    });
  }
}

// The light that follows the pointer across a card.
document.addEventListener(
  'pointermove',
  (e) => {
    const el = (e.target as Element).closest?.<HTMLElement>('.spot');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  },
  { passive: true },
);

// ------------------------------------------------------------ rest what is out of sight
const loops = new IntersectionObserver((entries) => {
  for (const e of entries) e.target.classList.toggle('offscreen', !e.isIntersecting);
});
all('[data-loops]').forEach((el) => loops.observe(el));
