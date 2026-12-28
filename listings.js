(() => {
  const grid = document.querySelector('.product-grid');
  const category = document.body.dataset.listCategory;
  if (!grid || !category || !window.API_BASE_URL) {
    return;
  }

  const createImage = (pc) => {
    if (pc.imageUrl) {
      try {
        const url = new URL(pc.imageUrl);
        if (url.protocol === 'https:') {
          const image = document.createElement('img');
          image.className = 'product-image';
          image.src = url.href;
          image.alt = pc.name;
          image.loading = 'lazy';
          return image;
        }
      } catch {
      }
    }
    const placeholder = document.createElement('div');
    placeholder.className = 'image-placeholder';
    placeholder.setAttribute('role', 'img');
    placeholder.setAttribute('aria-label', 'Product image placeholder');
    placeholder.textContent = '[Image]';
    return placeholder;
  };

  const createCard = (pc) => {
    const card = document.createElement('article');
    card.className = category === 'second-hand' ? 'product-card used-card' : 'product-card';
    card.dataset.category = category === 'prebuilt' ? 'category-one' : 'second-hand';

    const meta = document.createElement('div');
    meta.className = 'product-meta';
    const rating = document.createElement('span');
    rating.textContent = pc.rating || '[Rating]';
    meta.append(rating);

    const title = document.createElement('h3');
    title.textContent = pc.name;
    const description = document.createElement('p');
    description.className = 'product-description';
    description.textContent = pc.description;

    const purchase = document.createElement('div');
    purchase.className = 'product-purchase';
    const price = document.createElement('p');
    price.className = 'product-price';
    price.textContent = `$${pc.price}`;
    const button = document.createElement('button');
    button.className = 'button button-primary add-to-cart';
    button.type = 'button';
    button.dataset.product = pc.name;
    button.dataset.price = String(pc.price);
    button.textContent = 'Add to cart';
    purchase.append(price, button);

    card.append(createImage(pc), meta, title, description, purchase);
    return card;
  };

  const loadPCs = async () => {
    try {
      const response = await fetch(`${window.API_BASE_URL}/pcs?category=${encodeURIComponent(category)}`);
      if (!response.ok) {
        return;
      }
      const pcs = await response.json();
      if (!Array.isArray(pcs)) {
        return;
      }
      grid.replaceChildren(...pcs.map(createCard));
      const count = document.querySelector('.product-count');
      if (count) {
        count.textContent = `${pcs.length} ${pcs.length === 1 ? 'product' : 'products'}`;
      }
      const search = document.querySelector('.product-search');
      if (search) {
        search.dispatchEvent(new Event('input'));
      } else {
        const empty = document.querySelector('#no-results');
        if (empty) {
          empty.hidden = pcs.length !== 0;
        }
      }
    } catch {
    }
  };

  loadPCs();
})();
