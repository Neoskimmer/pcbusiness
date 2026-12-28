const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const themeKey = 'pcbusiness-theme';
const stripePaymentLink = 'https://buy.stripe.com/YOUR_PAYMENT_LINK';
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

const productCards = Array.from(document.querySelectorAll('#shop .product-card'));
const productSearch = document.querySelector('.product-search');
const filterButtons = Array.from(document.querySelectorAll('.filter-button'));
const productCount = document.querySelector('#product-count');
const noResults = document.querySelector('#no-results');
let activeFilter = 'all';

const filterProducts = () => {
  const query = productSearch.value.trim().toLowerCase();
  let visibleProducts = 0;

  productCards.forEach((card) => {
    const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
    const matchesSearch = card.textContent.toLowerCase().includes(query);
    const isVisible = matchesCategory && matchesSearch;
    card.hidden = !isVisible;
    if (isVisible) {
      visibleProducts += 1;
    }
  });

  productCount.textContent = `${visibleProducts} ${visibleProducts === 1 ? 'product' : 'products'}`;
  noResults.hidden = visibleProducts !== 0;
};

productSearch.addEventListener('input', filterProducts);

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle('is-active', isActive);
      filterButton.setAttribute('aria-pressed', String(isActive));
    });
    filterProducts();
  });
});

document.querySelectorAll('[data-category-link]').forEach((link) => {
  link.addEventListener('click', () => {
    const matchingButton = filterButtons.find((button) => button.dataset.filter === link.dataset.categoryLink);
    if (matchingButton) {
      matchingButton.click();
    }
  });
});

const cart = new Map();
const cartDialog = document.querySelector('#cart-dialog');
const cartToggle = document.querySelector('.cart-toggle');
const cartCount = document.querySelector('.cart-count');
const cartClose = document.querySelector('.cart-close');
const cartEmpty = document.querySelector('#cart-empty');
const cartItemsList = document.querySelector('#cart-items');
const cartNote = document.querySelector('#cart-note');
const checkoutButton = document.querySelector('#checkout-button');

const renderCart = () => {
  const itemCount = Array.from(cart.values()).reduce((total, item) => total + item.quantity, 0);
  cartCount.textContent = String(itemCount);
  cartToggle.setAttribute('aria-label', `Open cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`);
  cartEmpty.hidden = itemCount > 0;
  cartItemsList.replaceChildren();

  cart.forEach((item) => {
    const listItem = document.createElement('li');
    listItem.className = 'cart-item';

    const details = document.createElement('div');
    const name = document.createElement('p');
    name.className = 'cart-item-name';
    name.textContent = item.name;
    const price = document.createElement('p');
    price.className = 'cart-item-price';
    price.textContent = item.price;
    details.append(name, price);

    const actions = document.createElement('div');
    actions.className = 'cart-item-actions';
    const quantity = document.createElement('span');
    quantity.textContent = `Quantity ${item.quantity}`;
    const removeButton = document.createElement('button');
    removeButton.className = 'cart-remove';
    removeButton.type = 'button';
    removeButton.textContent = 'Remove';
    removeButton.addEventListener('click', () => {
      cart.delete(item.name);
      renderCart();
    });
    actions.append(quantity, removeButton);

    listItem.append(details, actions);
    cartItemsList.append(listItem);
  });
};

document.querySelectorAll('.add-to-cart').forEach((button) => {
  button.addEventListener('click', () => {
    const name = button.dataset.product;
    const existingItem = cart.get(name);
    cart.set(name, {
      name,
      price: button.dataset.price,
      quantity: existingItem ? existingItem.quantity + 1 : 1
    });
    renderCart();
    cartNote.textContent = `${name} added to your demo cart.`;
  });
});

cartToggle.addEventListener('click', () => {
  cartDialog.showModal();
});

cartClose.addEventListener('click', () => {
  cartDialog.close();
});

cartDialog.addEventListener('click', (event) => {
  if (event.target === cartDialog) {
    cartDialog.close();
  }
});

checkoutButton.addEventListener('click', () => {
  const isConfigured = stripePaymentLink.startsWith('https://buy.stripe.com/') && !stripePaymentLink.includes('YOUR_PAYMENT_LINK');
  if (!isConfigured) {
    cartNote.textContent = 'Stripe demo. Add your Payment Link URL in script.js.';
    return;
  }
  window.location.assign(stripePaymentLink);
});

const signInButton = document.querySelector('#sign-in-button');
const signUpButton = document.querySelector('#sign-up-button');
const signOutButton = document.querySelector('#sign-out-button');
const accountStatus = document.querySelector('#account-status');
let clerkReady = false;

const showClerkDemo = () => {
  accountStatus.textContent = 'Accounts demo. Add your Clerk publishable key in script.js.';
};

const updateAccountUI = () => {
  if (!clerkReady || !window.Clerk) {
    return;
  }
  const isSignedIn = Boolean(window.Clerk.user);
  signInButton.hidden = isSignedIn;
  signUpButton.hidden = isSignedIn;
  signOutButton.hidden = !isSignedIn;
  accountStatus.textContent = isSignedIn ? 'Signed in with Clerk.' : 'Signed out.';
};

signInButton.addEventListener('click', () => {
  if (!clerkReady) {
    showClerkDemo();
    return;
  }
  window.Clerk.openSignIn();
});

signUpButton.addEventListener('click', () => {
  if (!clerkReady) {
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
    clerkReady = true;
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
  if (!clerkReady) {
    return;
  }
  try {
    await window.Clerk.signOut();
  } catch {
    accountStatus.textContent = 'Could not sign out.';
  }
});

loadClerk();

const inquiryForms = document.querySelectorAll('.inquiry-form');

inquiryForms.forEach((form) => {
  const formStatus = form.querySelector('.form-status');
  form.addEventListener('submit', (event) => {
    if (form.action.includes('YOUR_KEY')) {
      event.preventDefault();
      formStatus.textContent = 'Demo only. Add your Pageclip endpoint in index.html.';
    }
  });
});

renderCart();
filterProducts();
