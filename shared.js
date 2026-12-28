const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const themeKey = 'pcbusiness-theme';
const clerkPublishableKey = 'pk_test_cHJpbWFyeS1kb2ctOTYwMy5jbGVyay5hY2NvdW50cy5kZXYk';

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

const signInButton = document.querySelector('#sign-in-button');
const signUpButton = document.querySelector('#sign-up-button');
const signOutButton = document.querySelector('#sign-out-button');
const accountStatus = document.querySelector('#account-status');
window.clerkReady = false;

const showClerkDemo = () => {
  accountStatus.textContent = 'Accounts demo. Add your Clerk publishable key in shared.js.';
};

const updateAccountUI = () => {
  if (!window.clerkReady || !window.Clerk) {
    return;
  }
  const isSignedIn = Boolean(window.Clerk.user);
  signInButton.hidden = isSignedIn;
  signUpButton.hidden = isSignedIn;
  signOutButton.hidden = !isSignedIn;
  accountStatus.textContent = isSignedIn ? 'Signed in with Clerk.' : 'Signed out.';
};

signInButton.addEventListener('click', () => {
  if (!window.clerkReady) {
    showClerkDemo();
    return;
  }
  window.Clerk.openSignIn();
});

signUpButton.addEventListener('click', () => {
  if (!window.clerkReady) {
    showClerkDemo();
    return;
  }
  window.Clerk.openSignUp();
});

const getClerkDomain = (publishableKey) => {
  try {
    const encodedDomain = publishableKey.split('_')[2];
    return encodedDomain ? atob(encodedDomain).slice(0, -1) : null;
  } catch {
    return null;
  }
};

const loadScript = (src, attributes = {}) => new Promise((resolve, reject) => {
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  script.crossOrigin = 'anonymous';
  Object.entries(attributes).forEach(([name, value]) => script.setAttribute(name, value));
  script.addEventListener('load', resolve);
  script.addEventListener('error', reject);
  document.head.append(script);
});

const loadClerk = async () => {
  if (clerkPublishableKey.includes('YOUR_CLERK_PUBLISHABLE_KEY')) {
    showClerkDemo();
    return;
  }
  const clerkDomain = getClerkDomain(clerkPublishableKey);
  if (!clerkDomain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(clerkDomain)) {
    accountStatus.textContent = 'Clerk publishable key is invalid.';
    return;
  }
  try {
    await loadScript(`https://${clerkDomain}/npm/@clerk/ui@1/dist/ui.browser.js`);
    await loadScript(`https://${clerkDomain}/npm/@clerk/clerk-js@6/dist/clerk.browser.js`, {
      'data-clerk-publishable-key': clerkPublishableKey
    });
    await window.Clerk.load({ ui: { ClerkUI: window.__internal_ClerkUICtor } });
    window.clerkReady = true;
    signInButton.disabled = false;
    signUpButton.disabled = false;
    updateAccountUI();
    window.Clerk.addListener(updateAccountUI);
  } catch {
    accountStatus.textContent = 'Clerk could not be initialized.';
  }
};

signInButton.disabled = true;
signUpButton.disabled = true;
signOutButton.addEventListener('click', async () => {
  if (!window.clerkReady) {
    return;
  }
  try {
    await window.Clerk.signOut();
  } catch {
    accountStatus.textContent = 'Could not sign out.';
  }
});

window.clerkReadyPromise = loadClerk();
