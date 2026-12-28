(() => {
  const form = document.querySelector('#pc-form');
  const list = document.querySelector('#admin-pc-list');
  const accessStatus = document.querySelector('#admin-access-status');
  const content = document.querySelector('#admin-content');
  const formStatus = document.querySelector('#admin-form-status');
  const apiBase = window.API_BASE_URL;

  const apiRequest = async (path, options = {}) => {
    const token = await window.Clerk.session?.getToken();
    if (!token) {
      throw new Error('Please sign in again to continue.');
    }
    const response = await fetch(`${apiBase}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers
      }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'The request could not be completed.');
    }
    return data;
  };

  const renderPCs = (pcs) => {
    list.replaceChildren();
    pcs.forEach((pc) => {
      const item = document.createElement('li');
      item.className = 'admin-pc-item';
      const details = document.createElement('div');
      const name = document.createElement('strong');
      name.textContent = pc.name;
      const meta = document.createElement('span');
      meta.textContent = `${pc.category} · ${pc.price} · ${pc.condition || '[Condition]'}`;
      details.append(name, meta);
      const removeButton = document.createElement('button');
      removeButton.className = 'cart-remove';
      removeButton.type = 'button';
      removeButton.textContent = 'Remove';
      removeButton.addEventListener('click', async () => {
        try {
          await apiRequest(`/pcs/${pc._id}`, { method: 'DELETE' });
          formStatus.textContent = 'PC removed.';
          await loadPCs();
        } catch (error) {
          formStatus.textContent = error.message;
        }
      });
      item.append(details, removeButton);
      list.append(item);
    });
  };

  const loadPCs = async () => {
    const pcs = await apiRequest('/pcs');
    renderPCs(pcs);
  };

  const initialize = async () => {
    if (window.clerkReadyPromise) {
      await window.clerkReadyPromise;
    }
    if (!window.Clerk || !window.clerkReady) {
      accessStatus.textContent = 'Clerk is not configured or could not be loaded.';
      return;
    }
    if (!window.Clerk.user) {
      accessStatus.textContent = 'Sign in with an administrator account to continue.';
      return;
    }
    if (window.Clerk.user?.publicMetadata?.role !== 'admin') {
      accessStatus.textContent = 'Administrator access is required.';
      return;
    }
    content.hidden = false;
    accessStatus.textContent = 'Administrator access verified.';
    await loadPCs();
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    data.price = Number(data.price);
    try {
      await apiRequest('/pcs', { method: 'POST', body: JSON.stringify(data) });
      form.reset();
      formStatus.textContent = 'PC added.';
      await loadPCs();
    } catch (error) {
      formStatus.textContent = error.message;
    }
  });

  initialize().catch((error) => {
    accessStatus.textContent = error.message;
  });
})();
