const stripePaymentLink = 'https://buy.stripe.com/YOUR_PAYMENT_LINK';

const getProductCards = () => Array.from(document.querySelectorAll('.product-grid .product-card'));
const productSearch = document.querySelector('.product-search');
const filterButtons = Array.from(document.querySelectorAll('.filter-button'));
const productCount = document.querySelector('#product-count');
const noResults = document.querySelector('#no-results');
let activeFilter = 'all';

const filterProducts = () => {
  const query = productSearch ? productSearch.value.trim().toLowerCase() : '';
  let visibleProducts = 0;

  getProductCards().forEach((card) => {
    const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
    const matchesSearch = card.textContent.toLowerCase().includes(query);
    const isVisible = matchesCategory && matchesSearch;
    card.hidden = !isVisible;
    if (isVisible) {
      visibleProducts += 1;
    }
  });

  if (productCount) {
    productCount.textContent = `${visibleProducts} ${visibleProducts === 1 ? 'product' : 'products'}`;
  }
  if (noResults) {
    noResults.hidden = visibleProducts !== 0;
  }
};

if (productSearch) {
  productSearch.addEventListener('input', filterProducts);
}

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

document.addEventListener('click', (event) => {
  const button = event.target.closest?.('.add-to-cart');
  if (!button) {
    return;
  }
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


renderCart();
if (productSearch && productCount && noResults) {
  filterProducts();
}
