const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const themeKey = 'pcbusiness-theme';

const readTheme = () => {
  try {
    return localStorage.getItem(themeKey);
  } catch {
    return null;
  }
};

const saveTheme = (theme) => {
  try {
    localStorage.setItem(themeKey, theme);
    return true;
  } catch {
    return false;
  }
};

const getPreferredTheme = () => {
  const savedTheme = readTheme();
  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const applyTheme = (theme) => {
  const isDark = theme === 'dark';
  root.dataset.theme = theme;
  themeToggle.textContent = isDark ? 'Light mode' : 'Dark mode';
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
};

applyTheme(getPreferredTheme());

themeToggle.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
  saveTheme(nextTheme);
});

const inquiryForm = document.querySelector('.inquiry-form');
const formStatus = document.querySelector('.form-status');

inquiryForm.addEventListener('submit', (event) => {
  if (inquiryForm.action.includes('YOUR_KEY')) {
    event.preventDefault();
    formStatus.textContent = 'Demo only. Add your Pageclip endpoint in index.html.';
  }
});
