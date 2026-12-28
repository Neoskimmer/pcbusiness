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

const productCards = Array.from(document.querySelectorAll('.product-card'));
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
  cartNote.textContent = 'Checkout is a placeholder. Connect your payment provider before launch.';
});

const inquiryForm = document.querySelector('.inquiry-form');
const formStatus = document.querySelector('.form-status');

inquiryForm.addEventListener('submit', (event) => {
  if (inquiryForm.action.includes('YOUR_KEY')) {
    event.preventDefault();
    formStatus.textContent = 'Demo only. Add your Pageclip endpoint in index.html.';
  }
});

renderCart();
filterProducts();
