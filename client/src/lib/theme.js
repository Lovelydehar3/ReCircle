// Colour theme switching. The colours themselves live in src/themes.css.
export const THEMES = [
  { id: 'teal', label: 'Teal', swatch: '#0f766e' },
  { id: 'violet', label: 'Violet', swatch: '#7c3aed' },
  { id: 'rose', label: 'Rose', swatch: '#e11d48' },
];
export const DEFAULT_THEME = 'teal';
const STORAGE_KEY = 'recircle-theme';

const isTheme = (id) => THEMES.some((theme) => theme.id === id);

export function getTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isTheme(saved)) return saved;
  } catch {
    // storage unavailable: use the default
  }
  return DEFAULT_THEME;
}

export function setTheme(id) {
  const theme = isTheme(id) ? id : DEFAULT_THEME;
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // ignore: theme still applies for this visit
  }
  return theme;
}

export function initTheme() {
  setTheme(getTheme());
}
