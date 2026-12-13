/** Changes theme or accent, sweeping the new look out from where it was chosen. */
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let pointer = { x: innerWidth - 60, y: 40 };
addEventListener('pointerdown', (e) => (pointer = { x: e.clientX, y: e.clientY }), { passive: true });

/** Loads the screenshots on view in their new colours, so the sweep shows them. */
function preload(): Promise<unknown> {
  const visible = [...document.querySelectorAll<HTMLImageElement>('img[data-screen].on')].filter((img) => {
    const r = img.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.width > 0;
  });
  const loads = visible.map((img) => {
    const next = new Image();
    next.src = window.Tally.src(img.dataset.screen!);
    return next.decode().catch(() => {});
  });
  return Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 350))]);
}

document.addEventListener('change', async (e) => {
  const input = e.target as HTMLInputElement;
  const name = input.matches('[data-theme-choice]') ? 'theme' : input.matches('[data-accent-choice]') ? 'accent' : null;
  if (!name) return;
  window.Tally.set(name, input.value);

  if (!document.startViewTransition || calm.matches) return window.Tally.apply();

  const { x, y } = pointer;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('switching');
  const transition = document.startViewTransition(async () => {
    await preload();
    window.Tally.apply();
  });
  try {
    await transition.ready;
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
    );
    await transition.finished;
  } catch {
    // Another choice interrupted this one; the newest still applies.
  } finally {
    root.classList.remove('switching');
  }
});
