/** A small working copy of quick entry. Kept in memory only. */
import { categories, samples, type Kind } from '../data/demo';

const root = document.querySelector<HTMLElement>('[data-demo]')!;
const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Entry {
  kind: Kind;
  category: string;
  minor: number;
}

let entries: Entry[] = samples.map((e) => ({ ...e }));
let kind: Kind = 'expense';
const chosen: Record<Kind, string> = { expense: 'food', income: 'salary' };
let typed = '';
let busy = 0;

// ------------------------------------------------------------ money
const whole = new Intl.NumberFormat('en-US');
/** `Rs 6,420` or `Rs 12.50`, from whole cents. */
const money = (minor: number) => {
  const abs = Math.abs(minor);
  const cents = abs % 100;
  const text = whole.format(Math.floor(abs / 100)) + (cents ? `.${String(cents).padStart(2, '0')}` : '');
  return `${minor < 0 ? '−' : ''}Rs ${text}`;
};
const toMinor = (text: string) => {
  const [units = '0', cents = ''] = text.split('.');
  return Number(units || '0') * 100 + Number(cents.padEnd(2, '0'));
};
const shown = () => {
  if (!typed) return '0';
  const [units, cents] = typed.split('.');
  return whole.format(Number(units || '0')) + (cents === undefined ? '' : `.${cents}`);
};

// ------------------------------------------------------------ typing
/** The same rules as the app's keypad. */
function press(key: string) {
  if (key === 'back') typed = typed.slice(0, -1);
  else if (key === '.') {
    if (!typed.includes('.')) typed = typed ? `${typed}.` : '0.';
  } else if (typed.includes('.')) {
    if (typed.split('.')[1].length < 2) typed += key;
  } else if (typed === '0') typed = key;
  else if (typed.length < 9) typed += key;
  renderAmount();
}

function renderAmount() {
  $('[data-amount]').textContent = shown();
}

function setKind(next: Kind) {
  kind = next;
  for (const b of $$('[data-kind]')) b.setAttribute('aria-pressed', String(b.dataset.kind === kind));
  for (const g of $$('[data-categories]')) g.hidden = g.dataset.categories !== kind;
  $('[data-entry]').dataset.kind = kind;
  $('[data-save-label]').textContent = `Save ${kind}`;
}

function save() {
  const minor = toMinor(typed);
  if (!minor) {
    if (!calm) {
      $('[data-amount-box]').animate(
        { transform: ['translateX(0)', 'translateX(-10px)', 'translateX(8px)', 'translateX(-5px)', 'translateX(0)'] },
        { duration: 320 },
      );
    }
    $('[data-status]').textContent = 'Type an amount first.';
    return;
  }
  const entry: Entry = { kind, category: chosen[kind], minor };
  entries.push(entry);
  typed = '';
  renderAmount();
  render(true);

  const name = categories[kind].find((c) => c.id === entry.category)!.name;
  $('[data-status]').textContent = `Saved ${name}, ${money(minor)}.`;
  const button = $('[data-save]');
  button.classList.add('done');
  clearTimeout(busy);
  busy = window.setTimeout(() => button.classList.remove('done'), 900);
}

// ------------------------------------------------------------ the month
const counters = new Map<Element, number>();
/** Rolls a figure from what it shows to its new value. */
function count(el: Element, to: number) {
  const from = counters.get(el) ?? 0;
  counters.set(el, to);
  if (calm || from === to) {
    el.textContent = money(to);
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    if (counters.get(el) !== to) return;
    const t = Math.min(1, (now - start) / 700);
    const eased = 1 - (1 - t) ** 3;
    // Whole units while moving, so the cents do not flicker.
    el.textContent = money(t === 1 ? to : Math.round((from + (to - from) * eased) / 100) * 100);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const sum = (list: Entry[]) => list.reduce((total, e) => total + e.minor, 0);

function render(added = false) {
  const earned = sum(entries.filter((e) => e.kind === 'income'));
  const spending = entries.filter((e) => e.kind === 'expense');
  const spent = sum(spending);

  count($('[data-net]'), earned - spent);
  count($('[data-earned]'), earned);
  count($('[data-spent]'), spent);
  $('[data-kept]').textContent = earned > spent ? `${Math.round(((earned - spent) * 100) / earned)}% of earnings kept` : earned ? 'Nothing left over yet' : 'No earnings yet';

  // Donut: each slice starts where the one before ends.
  let start = 0;
  const totals = categories.expense.map((c) => ({ ...c, total: sum(spending.filter((e) => e.category === c.id)) }));
  for (const c of totals) {
    const share = spent ? (c.total * 100) / spent : 0;
    const slice = $<SVGCircleElement>(`[data-slice="${c.id}"]`);
    slice.style.strokeDasharray = `${Math.max(0, share - (share > 2 ? 1.2 : 0))} 100`;
    slice.style.strokeDashoffset = String(-start);
    start += share;
  }

  $('[data-legend]').replaceChildren(
    ...totals
      .filter((c) => c.total)
      .sort((a, b) => b.total - a.total)
      .slice(0, 3)
      .map((c) => {
        const li = document.createElement('li');
        li.style.setProperty('--c', c.color);
        li.append(c.name);
        const b = document.createElement('b');
        b.textContent = `${Math.round((c.total * 100) / spent)}%`;
        li.append(b);
        return li;
      }),
  );

  const template = $<HTMLTemplateElement>('[data-row]');
  const rows = entries
    .map((entry, index) => ({ entry, index }))
    .reverse()
    .slice(0, 4)
    .map(({ entry, index }) => {
      const category = categories[entry.kind].find((c) => c.id === entry.category)!;
      const row = template.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
      row.style.setProperty('--c', category.color);
      // The icon is already drawn on the category's button.
      const icon = root.querySelector(`[data-categories="${entry.kind}"] [data-category="${category.id}"] svg`)!;
      row.querySelector('.demo-badge')!.append(icon.cloneNode(true));
      row.querySelector('.demo-name')!.textContent = category.name;
      const amount = row.querySelector('b')!;
      amount.textContent = (entry.kind === 'income' ? '+' : '−') + money(entry.minor);
      amount.className = entry.kind === 'income' ? 'text-income' : 'text-expense';
      row.querySelector('button')!.addEventListener('click', () => {
        entries.splice(index, 1);
        render();
      });
      return row;
    });
  $('[data-list]').replaceChildren(...rows);

  if (added && !calm) {
    rows[0]?.animate(
      [{ opacity: 0, transform: 'translateY(-14px) scale(0.96)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
    );
  }
}

// ------------------------------------------------------------ input
for (const key of $$<HTMLButtonElement>('[data-key]')) {
  // Type the moment the key is touched; a keyboard sends a click with no detail.
  key.addEventListener('pointerdown', (e) => {
    if (e.button === 0) press(key.dataset.key!);
  });
  key.addEventListener('click', (e) => {
    if (e.detail === 0) press(key.dataset.key!);
  });
}
for (const b of $$('[data-kind]')) b.addEventListener('click', () => setKind(b.dataset.kind as Kind));
for (const b of $$('[data-category]')) {
  b.addEventListener('click', () => {
    chosen[kind] = b.dataset.category!;
    for (const other of b.parentElement!.children) other.setAttribute('aria-pressed', String(other === b));
  });
}
$('[data-save]').addEventListener('click', save);
$('[data-reset]').addEventListener('click', () => {
  entries = samples.map((e) => ({ ...e }));
  typed = '';
  renderAmount();
  render();
});

root.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[0-9.]$/.test(e.key)) press(e.key);
  else if (e.key === 'Backspace') press('back');
  else if (e.key === 'Enter' && !(e.target as Element).closest('button')) save();
  else return;
  e.preventDefault();
});
// Typing works as soon as the pointer is over the demo and nothing else has the keyboard.
addEventListener('keydown', (e) => {
  if (e.target !== document.body || !root.matches(':hover') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[0-9.]$/.test(e.key)) press(e.key);
  else if (e.key === 'Backspace') press('back');
  else if (e.key === 'Enter') save();
});

// Figures count up when the demo first comes into view.
render();
if (!calm) {
  const first = new IntersectionObserver((list) => {
    if (!list[0].isIntersecting) return;
    first.disconnect();
    counters.clear();
    render();
  });
  counters.clear();
  first.observe(root);
}
