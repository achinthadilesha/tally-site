// Runs before the page is drawn, so it never flashes the wrong theme.
(() => {
  const root = document.documentElement;
  const themes = ['system', 'light', 'dark'];
  const accents = ['violet', 'blue', 'teal', 'pink', 'orange', 'graphite'];
  const light = matchMedia('(prefers-color-scheme: light)');

  // Storage can be blocked; the page works without it.
  const read = (key) => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, value); } catch {}
  };

  // ?theme= and ?accent= let a link open the page a certain way.
  const query = new URLSearchParams(location.search);
  const pick = (name, allowed) =>
    [query.get(name), read(`tally-${name}`)].find((v) => allowed.includes(v)) ?? allowed[0];

  let theme = pick('theme', themes);
  let accent = pick('accent', accents);

  const apply = () => {
    root.dataset.theme = theme === 'system' ? (light.matches ? 'light' : 'dark') : theme;
    root.dataset.themeChoice = theme;
    root.dataset.accent = accent;
    dispatchEvent(new Event('tally:appearance'));
  };

  window.Tally = {
    accents,
    get theme() { return theme; },
    get accent() { return accent; },
    setTheme(value) { theme = value; write('tally-theme', value); apply(); },
    setAccent(value) { accent = value; write('tally-accent', value); apply(); },
  };

  root.classList.add('js');
  light.addEventListener('change', apply);
  apply();
})();
