/* PawPal Phase 3 interactive prototype - matched to Figma (v3) */
(() => {
  'use strict';
  const app = document.getElementById('app');
  const HESITATION_MS = 8000;
  const ERROR_LIMIT = 3;

  const state = {
    screen: 'welcome',
    authed: false,
    user: null,
    selectedPetType: 'Dog',
    pet: null,
    pets: [],
    cart: [],
    errors: 0,
    frustrated: false,
    contrast: false,
    autoContrast: false,
    activePet: 0,
    justSaved: null,
    shopCategory: 'All',
    shopSort: 'featured',
    shopQuery: '',
    events: []
  };

  const petCatalog = {
    Dog: {
      img: 'images/dog.png',
      desc: 'Dogs are loyal, energetic companions that love to play!',
      lifespan: '10 – 13 years',
      tips: ['Daily walks and playtime', 'Balanced diet with fresh water', 'Regular vet check-ups and vaccinations']
    },
    Cat: {
      img: 'images/cat.png',
      desc: 'Cats are independent, curious pets that love cozy corners!',
      lifespan: '12 – 18 years',
      tips: ['High-quality food and clean water', 'Scratching post and interactive toys', 'Clean litter box daily']
    },
    Bird: {
      img: 'images/bird.png',
      desc: 'Budgies are cheerful, social birds that love to chirp!',
      lifespan: '5 – 10 years',
      tips: ['Fresh seeds, fruits and clean water', 'Spacious cage with perches', 'Gentle daily social interaction']
    },
    Fish: {
      img: 'images/fish.png',
      desc: 'Fish are peaceful, colorful pets that bring life to any room!',
      lifespan: '3 – 10 years',
      tips: ['Clean the tank and change water regularly', 'Proper filtration and water temperature', 'Avoid overfeeding']
    },
    Rabbit: {
      img: 'images/rabbit.png',
      desc: 'Rabbits are gentle, social pets that love attention!',
      lifespan: '8 – 12 years',
      tips: ['Provide fresh hay and veggies', 'Keep them in a spacious area', 'Regular vet check-ups']
    },
    Hamster: {
      img: 'images/hamster.png',
      desc: 'Hamsters are tiny, playful pets that love to run and burrow!',
      lifespan: '2 – 3 years',
      tips: ['Spacious cage with a running wheel', 'Deep bedding for burrowing', 'Fresh seeds and small veggie treats']
    },
    Turtle: {
      img: 'images/turtle.png',
      desc: 'Turtles are calm, long-living pets that love to bask in the sun!',
      lifespan: '20 – 50 years',
      tips: ['Clean water and a warm basking area', 'UVB lighting for shell health', 'Varied leafy greens and pellets']
    },
    Hedgehog: {
      img: 'images/hedgehog.png',
      desc: 'Hedgehogs are shy, quirky pets that need patience and warmth!',
      lifespan: '4 – 6 years',
      tips: ['Warm, quiet space away from drafts', 'Solid exercise wheel', 'High-protein insect/cat kibble diet']
    }
  };

  const pets = Object.keys(petCatalog);

  const categoryImg = { Food: 'images/food.png', Toys: 'images/toy.png', Treats: 'images/treat.png', Accessories: 'images/bed.png', Gifts: 'images/bunny-cat.png' };

  // Order = "Featured" order: grouped by category, same as the shop filters.
  const products = [
    { id: 1, name: 'Healthy dog food', price: 45, category: 'Food', for: ['Dog'], desc: 'Balanced everyday nutrition for your dog.' },
    { id: 2, name: 'Salmon cat food', price: 38, category: 'Food', for: ['Cat'], desc: 'Tasty, protein-rich meals for cats.' },
    { id: 3, name: 'Seed & grain mix', price: 16, category: 'Food', for: ['Bird', 'Hamster', 'Rabbit'], desc: 'A wholesome mix for birds and small pets.' },
    { id: 4, name: 'Soft play toy', price: 28, category: 'Toys', for: ['Dog', 'Cat', 'Rabbit'], desc: 'A soft toy for safe, playful moments.' },
    { id: 5, name: 'Squeaky ball', price: 22, category: 'Toys', for: ['Dog', 'Cat'], desc: 'A bouncy ball that keeps pets active.' },
    { id: 6, name: 'Chew treat', price: 18, category: 'Treats', for: ['Dog'], desc: 'A tasty treat for rewarding good behavior.' },
    { id: 7, name: 'Crunchy cat treats', price: 14, category: 'Treats', for: ['Cat'], desc: 'Crunchy bites cats love between meals.' },
    { id: 8, name: 'Cozy pet bed', price: 89, category: 'Accessories', for: ['Dog', 'Cat', 'Rabbit', 'Hedgehog'], desc: 'A comfortable resting place for your pet.' },
    { id: 9, name: 'Adjustable collar', price: 24, category: 'Accessories', for: ['Dog', 'Cat'], desc: 'A soft collar that fits and stays comfortable.' },
    { id: 10, name: 'Gift bundle', price: 55, category: 'Gifts', for: ['Dog', 'Cat', 'Rabbit', 'Hamster'], desc: 'A little bundle of surprises for pets.' },
    { id: 11, name: 'Birthday treat box', price: 40, category: 'Gifts', for: ['Dog', 'Cat'], desc: 'Celebrate your pet’s day with tasty treats.' },
    { id: 12, name: 'Pet photo frame', price: 32, category: 'Gifts', for: ['Dog', 'Cat', 'Bird', 'Rabbit'], desc: 'Keep your favorite pet moment on display.' }
  ].map(p => ({ ...p, img: categoryImg[p.category], fallback: petCatalog[p.for[0]].img }));

  function emit(type, detail = {}) {
    const e = { type, time: new Date().toISOString(), screen: state.screen, ...detail };
    state.events.push(e);
    document.dispatchEvent(new CustomEvent('friction', { detail: e }));
  }

  // Visible session friction log (reads the 'friction' events dispatched by emit()).
  document.addEventListener('friction', ev => {
    const d = ev.detail;
    console.log('[friction]', d);
    const list = document.getElementById('flList');
    if (!list) return;
    const { type, time, screen, ...rest } = d;
    const li = document.createElement('li');
    const extra = Object.entries(rest).map(([k, v]) => `${k}: ${v}`).join(', ');
    li.textContent = `${time.slice(11, 19)} · ${type} · ${screen}${extra ? ' · ' + extra : ''}`;
    list.appendChild(li);
    document.getElementById('flCount').textContent = list.children.length;
  });

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function money(n) { return '$' + Number(n).toFixed(2); }

  function updateNavbar(screen) {
    const activeTab =
      ['pets', 'select-pet', 'other-pets', 'pet-info'].includes(screen) ? 'pets' :
      screen === 'add-pet' ? 'add-pet' :
      ['shop', 'product', 'cart', 'checkout', 'payment'].includes(screen) ? 'shop' :
      ['consult', 'chat'].includes(screen) ? 'consult' :
      screen;

    document.querySelectorAll('.navbar nav button[data-screen]').forEach(btn => {
      const isCurrent = btn.dataset.screen === activeTab;
      btn.classList.toggle('active', isCurrent);
      if (isCurrent) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  const AUTH_SCREENS = ['welcome', 'login', 'signup', 'forgot', 'success'];

  // Load this device's saved pets from the database (if configured) and refresh the page.
  function syncPets() {
    if (!window.PawPalDB || !window.PawPalDB.enabled) return;
    window.PawPalDB.loadPets().then(list => {
      if (!list.length) return;
      state.pets = list;
      state.activePet = Math.min(state.activePet, list.length - 1);
      if (['home', 'pets'].includes(state.screen)) render();
    });
  }

  function signIn(user, msg) {
    state.user = user;
    state.authed = true;
    go('home');
    bannerToast(msg);
    syncPets();
  }

  function signOut() {
    state.user = null;
    state.authed = false;
    emit('logout');
    go('welcome');
    bannerToast('You have been logged out.');
  }

  function go(screen) {
    if (!state.authed && !AUTH_SCREENS.includes(screen)) screen = 'welcome';
    if (['shop', 'gifts'].includes(screen) && state.screen !== 'product' && state.screen !== screen) {
      state.shopQuery = '';
      state.shopCategory = 'All';
      state.shopSort = 'featured';
    }
    if (screen !== 'pets') state.justSaved = null;
    state.screen = screen;
    render();
    app.focus({ preventScroll: true });
  }

  function banner(msg, kind = 'info') {
    return `<p class="notice ${kind}" role="status" aria-live="polite">${msg}</p>`;
  }

  const ADAPTIVE_MSG = 'We noticed repeated difficulty. The page is simplified and extra guidance is available.';

  function adaptiveBanner() {
    return `<p class="notice info" role="status" aria-live="polite" data-adaptive-banner>${ADAPTIVE_MSG} <button type="button" class="secondary small" data-exit-adaptive>Back to normal view</button></p>`;
  }

  // Applies the adaptive state to the page immediately, without re-rendering (keeps typed values and focus).
  function syncAdaptiveUI() {
    document.body.classList.toggle('high-contrast', state.contrast);
    document.body.classList.toggle('frustrated', state.frustrated);
    const toggle = document.getElementById('contrastToggle');
    if (toggle) toggle.setAttribute('aria-pressed', String(state.contrast));
    const existing = app.querySelector('[data-adaptive-banner]');
    if (state.frustrated && !existing) app.insertAdjacentHTML('afterbegin', adaptiveBanner());
    if (!state.frustrated && existing) existing.remove();
  }

  function exitAdaptive() {
    state.frustrated = false;
    state.errors = 0;
    if (state.autoContrast) { state.contrast = false; state.autoContrast = false; }
    emit('adaptive_exit');
    syncAdaptiveUI();
  }

  function shell(title, sub, body) {
    return `<section class="layout"><div class="intro"><p class="eyebrow">PAWPAL PET CARE</p><h1>${title}</h1><p class="subtitle">${sub}</p></div>${body}</section>`;
  }

  function field(id, label, type = 'text', placeholder = '', help = '', defaultVal = '', extraAttrs = '') {
    return `<div class="field" data-field="${id}">
      <label for="${id}">${label}</label>
      <input id="${id}" name="${id}" type="${type}" value="${esc(defaultVal)}" placeholder="${placeholder}" ${extraAttrs} ${type === 'password' ? 'autocomplete="new-password"' : ''} ${type === 'email' ? 'autocomplete="email"' : ''} required aria-describedby="${id}-help ${id}-error">
      <small id="${id}-help" class="hint">${help}</small>
      <small id="${id}-error" class="error" aria-live="polite"></small>
    </div>`;
  }

  const faceIdIcon = (size = 20) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8V6a3 3 0 0 1 3-3h2M16 3h2a3 3 0 0 1 3 3v2M21 16v2a3 3 0 0 1-3 3h-2M8 21H6a3 3 0 0 1-3-3v-2"/><path d="M9 9.5v1.5M15 9.5v1.5M12 9.5v3.5h-1M9 16c1.7 1.4 4.3 1.4 6 0"/></svg>`;

  // Decorative page image. If the file is missing it removes itself (no broken-image icon).
  function media(src, alt, cls) {
    return `<div class="${cls}" data-art><img src="${src}" alt="${esc(alt)}"></div>`;
  }

  function currentPet() {
    return state.pets[state.activePet] || state.pets[state.pets.length - 1] || null;
  }

  function nextStepsHtml() {
    if (!state.justSaved) return '';
    const name = esc(state.justSaved);
    return `<div class="card next-steps" role="status">
      <h2>${name} is ready!</h2>
      <p class="muted">What would you like to do next?</p>
      <div class="actions">
        <button type="button" data-shop-for="${state.activePet}">Shop for ${name}</button>
        <button type="button" class="secondary" data-screen="add-pet">Add another pet</button>
        <button type="button" class="secondary" data-screen="consult">Ask a vet</button>
      </div>
    </div>`;
  }

  function stepper(current) {
    const steps = ['Delivery', 'Payment'];
    return `<ol class="stepper" aria-label="Checkout progress">${steps.map((label, i) => {
      const n = i + 1;
      const cls = n < current ? 'done' : n === current ? 'current' : '';
      return `<li class="${cls}"${n === current ? ' aria-current="step"' : ''}><span class="step-dot">${n < current ? '✓' : n}</span><span>${label}</span></li>`;
    }).join('')}</ol>`;
  }

  function productImg(p) {
    return `<img src="${p.img}" data-fallback="${p.fallback}" alt="${esc(p.name)}">`;
  }

  function forPet(p) {
    const pet = currentPet();
    return !!pet && p.for.includes(pet.type);
  }

  function productCard(p) {
    return `<article class="product">
      <div class="product-art" aria-hidden="true">${productImg(p)}</div>
      <span class="tag">${esc(p.category)}</span>${forPet(p) ? `<span class="tag pet-tag">For ${esc(currentPet().name)}</span>` : ''}
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.desc)}</p>
      <strong>${money(p.price)}</strong>
      <div class="actions">
        <button type="button" class="secondary" data-product="${p.id}">View details</button>
        <button type="button" data-add="${p.id}">Add to cart</button>
      </div>
    </article>`;
  }

  function visibleProducts() {
    const isGifts = state.screen === 'gifts';
    let list = products.filter(p => isGifts ? p.category === 'Gifts' : p.category !== 'Gifts');
    if (!isGifts && state.shopCategory !== 'All') list = list.filter(p => p.category === state.shopCategory);
    const q = state.shopQuery.trim().toLowerCase();
    if (q) list = list.filter(p => (p.name + ' ' + p.category + ' ' + p.desc).toLowerCase().includes(q));
    const sorters = {
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      'name': (a, b) => a.name.localeCompare(b.name)
    };
    if (sorters[state.shopSort]) return [...list].sort(sorters[state.shopSort]);
    // Default order: products that suit the active pet come first
    return [...list].sort((a, b) => Number(forPet(b)) - Number(forPet(a)));
  }

  function recommendedHtml() {
    const pet = currentPet();
    if (!pet || state.screen !== 'shop' || state.shopQuery.trim() || state.shopCategory !== 'All') return '';
    const picks = products.filter(p => p.category !== 'Gifts' && p.for.includes(pet.type)).slice(0, 3);
    if (!picks.length) return '';
    return `<section class="recommended" aria-label="Recommended for ${esc(pet.name)}">
      <h2 class="section-title">Recommended for ${esc(pet.name)}</h2>
      <div class="products">${picks.map(productCard).join('')}</div>
    </section>`;
  }

  function shopResultsHtml() {
    const list = visibleProducts();
    const heading = state.screen === 'gifts' ? '' : `<h2 class="section-title">${state.shopCategory === 'All' ? 'All products' : esc(state.shopCategory)}</h2>`;
    return recommendedHtml() + heading + (list.length
      ? `<div id="productGrid" class="products">${list.map(productCard).join('')}</div>`
      : `<div class="card empty"><p>No matching products. Try another keyword or category.</p><button type="button" class="secondary" data-clear>Clear filters</button></div>`);
  }

  function refreshShop() {
    const box = app.querySelector('#shopResults');
    if (!box) return;
    box.innerHTML = shopResultsHtml();
    bindProductsOnly();
    box.querySelectorAll('[data-clear]').forEach(b => b.addEventListener('click', clearShopFilters));
  }

  function clearShopFilters() {
    state.shopQuery = '';
    state.shopCategory = 'All';
    state.shopSort = 'featured';
    render();
  }

  function startFaceId() {
    if (document.getElementById('faceIdModal')) return;
    const prevFocus = document.activeElement;
    const m = document.createElement('div');
    m.id = 'faceIdModal';
    m.className = 'modal-backdrop';
    m.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="faceIdTitle">
      <div class="faceid-art scanning" id="faceIdArt">${faceIdIcon(76)}</div>
      <h2 id="faceIdTitle">Face ID</h2>
      <p id="faceIdStatus" role="status" aria-live="polite">Look at your device to log in…</p>
      <button type="button" class="secondary" id="faceIdCancel">Cancel</button>
    </div>`;
    document.body.append(m);
    const cancel = m.querySelector('#faceIdCancel');
    cancel.focus();
    emit('faceid_start');

    let t1, t2;
    const onKey = ev => {
      if (ev.key === 'Escape') { ev.stopImmediatePropagation(); emit('faceid_cancel'); close(); }
    };
    const close = () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.removeEventListener('keydown', onKey, true);
      m.remove();
      if (prevFocus && prevFocus.focus) prevFocus.focus();
    };
    document.addEventListener('keydown', onKey, true);
    cancel.addEventListener('click', () => { emit('faceid_cancel'); close(); });

    t1 = setTimeout(() => {
      m.querySelector('#faceIdArt').classList.replace('scanning', 'verified');
      m.querySelector('#faceIdStatus').textContent = 'Face recognized ✓';
      t2 = setTimeout(() => {
        document.removeEventListener('keydown', onKey, true);
        m.remove();
        emit('faceid_valid');
        signIn({ name: '', email: '' }, 'Face ID verified (demo). Welcome back!');
      }, 800);
    }, 1800);
  }

  function renderPetFormBody(includeAddPetButton = false) {
    return `<form class="adaptive-form" novalidate data-form="pet">
      <div class="field">
        <label for="petType">Pet type</label>
        <select id="petType" name="petType">
          ${pets.map(p => `<option ${p === state.selectedPetType ? 'selected' : ''}>${p}</option>`).join('')}
        </select>
        <small id="petType-error" class="error" aria-live="polite"></small>
      </div>
      ${field('petName', 'Pet name', 'text', 'e.g. Luna')}
      ${field('age', 'Age (years)', 'number', 'e.g. 2', 'Numbers only (no letters).', '', 'min="0" step="1" inputmode="numeric"')}
      ${field('weight', 'Weight (kg)', 'number', 'e.g. 4', 'Must be a positive number greater than 0.', '', 'min="0.1" step="any" inputmode="decimal"')}
      <div class="step-nav">
        <button type="button" class="secondary" data-screen="pets">← My Pets</button>
        <button type="submit">Save Pet & Continue →</button>
      </div>
    </form>`;
  }

  function renderSavedPetsList() {
    if (!state.pets.length) {
      return `<div class="card empty" style="margin-top:18px;">
        <p class="muted">No pets yet. Add your first pet, or browse the shop first.</p>
        <div class="actions" style="justify-content:center;">
          <button type="button" data-screen="add-pet">+ Add your first pet</button>
          <button type="button" class="secondary" data-screen="shop">Browse the shop</button>
        </div>
      </div>`;
    }
    return state.pets.map((pt, i) => `<article class="card pet-summary">
      <img class="pet-avatar" src="${(petCatalog[pt.type] || petCatalog.Dog).img}" alt="${esc(pt.type)}">
      <div>
        <h2>${esc(pt.name)}</h2>
        <p>${esc(pt.type)} · Age: ${esc(pt.age)} yrs · Weight: ${esc(pt.weight)} kg</p>
      </div>
      <div class="pet-actions">
        <button type="button" class="small" data-shop-for="${i}">Shop for ${esc(pt.name)}</button>
        <button type="button" class="secondary small" data-screen="consult">Ask a vet</button>
        <button type="button" class="danger small" data-delete-pet="${i}" aria-label="Delete ${esc(pt.name)}">Delete</button>
      </div>
    </article>`).join('');
  }

  // Centered "are you sure" box. Resolves true only for "Yes" (Esc counts as "No").
  function confirmDelete(name) {
    return new Promise(resolve => {
      const box = document.createElement('dialog');
      box.className = 'confirm-box';
      box.dir = 'ltr';
      box.setAttribute('aria-labelledby', 'confirmText');
      box.innerHTML = `<form method="dialog">
        <p id="confirmText">Are you sure you want to delete <bdi>${esc(name)}</bdi>?</p>
        <div class="confirm-actions">
          <button value="yes">Yes</button>
          <button value="no" class="secondary" autofocus>No</button>
        </div>
      </form>`;
      box.addEventListener('close', () => { box.remove(); resolve(box.returnValue === 'yes'); });
      document.body.append(box);
      box.showModal();
    });
  }

  async function deletePet(pet, button) {
    if (!pet || !(await confirmDelete(pet.name))) return;
    button.disabled = true;
    if (window.PawPalDB && window.PawPalDB.enabled) {
      await pet.saving; // a just-added pet gets its id once saving finishes
      if (pet.id && !(await window.PawPalDB.deletePet(pet.id))) {
        button.disabled = false;
        bannerToast(`Couldn't delete ${pet.name}. Please try again.`);
        return;
      }
    }
    // The list may have been reloaded while we were waiting, so match by id too.
    const i = state.pets.findIndex(p => p === pet || (pet.id && p.id === pet.id));
    if (i === -1) return;
    state.pets.splice(i, 1);
    if (i < state.activePet) state.activePet -= 1;
    state.activePet = Math.max(0, Math.min(state.activePet, state.pets.length - 1));
    state.justSaved = null;
    emit('pet_deleted');
    render();
    bannerToast(`${pet.name} was deleted.`);
  }

  function render() {
    document.body.classList.toggle('high-contrast', state.contrast);
    document.body.classList.toggle('frustrated', state.frustrated);
    document.body.classList.toggle('logged-out', !state.authed);
    const authBtn = document.getElementById('authBtn');
    if (state.user) {
      authBtn.textContent = 'Log Out';
      authBtn.removeAttribute('data-screen');
    } else {
      authBtn.textContent = 'Log In';
      authBtn.dataset.screen = 'login';
    }
    document.getElementById('contrastToggle').setAttribute('aria-pressed', String(state.contrast));
    document.getElementById('cartCount').textContent = state.cart.reduce((n, x) => n + x.qty, 0);
    updateNavbar(state.screen);

    let html = '';
    switch (state.screen) {
      case 'welcome':
        html = `<section class="layout welcome">
          <div class="hero">
            <div>
              <p class="eyebrow">PAWPAL PET CARE</p>
              <h1>Welcome to PawPal</h1>
              <p class="subtitle">Everything your furry (and feathered!) friend needs, all in one place.</p>
              <div class="actions">
                <button type="button" data-screen="login">Log In</button>
                <button type="button" class="secondary" data-screen="signup">Create Account</button>
              </div>
              <div class="or-divider"><span>or</span></div>
              <button type="button" class="secondary wide faceid-btn" data-faceid>${faceIdIcon()} Log in with Face ID</button>
              <p class="form-foot"><button type="button" class="text-button" data-guest>Continue as guest</button></p>
            </div>
            <div class="hero-art" aria-hidden="true"><img src="images/bunny-cat.png" alt=""></div>
          </div>
        </section>`;
        break;

      case 'home':
        html = shell(
          'A happier life for every pet',
          'Everything your furry (and feathered!) friend needs, all in one place.',
          `<div class="hero">
            <div>
              <h2>Happy pets, happier days.</h2>
              <p>Discover trusted essentials, keep pet details together, and connect with a veterinarian.</p>
              <div class="actions">
                ${currentPet()
                  ? `<button type="button" data-shop-for="${state.activePet}">Shop for ${esc(currentPet().name)}</button>
                <button type="button" class="secondary" data-screen="select-pet">Add another pet</button>
                <button type="button" class="secondary" data-screen="pets">My Pets</button>`
                  : `<button type="button" data-screen="select-pet">Create Pet Profile</button>
                <button type="button" class="secondary" data-screen="shop">Explore PawPal</button>`}
              </div>
            </div>
            <div class="hero-art" aria-hidden="true"><img src="images/bunny-cat.png" alt="Cute bunny and cat"></div>
          </div>
          <div class="tiles">
            <button type="button" class="tile" data-screen="select-pet">
              <img src="images/paw.svg" alt="">
              <b>Create a pet profile</b>
              <span>Keep all your pets’ details together</span>
            </button>
            <button type="button" class="tile" data-screen="shop">
              <img src="images/dog.png" alt="">
              <b>Find pet products</b>
              <span>Discover food, toys and essentials</span>
            </button>
            <button type="button" class="tile" data-screen="consult">
              <img src="images/cat.png" alt="">
              <b>Vet consultation</b>
              <span>Get help from veterinary professionals</span>
            </button>
          </div>`
        );
        break;

      case 'select-pet':
        html = shell(
          'Select Your Pet',
          'What kind of pet do you have?',
          `<div class="card">
            <div class="pet-grid">
              <button type="button" class="pet-choice ${state.selectedPetType === 'Dog' ? 'selected' : ''}" data-pick-pet="Dog">
                <img src="images/dog.png" alt="Dog">
                <strong>Dog</strong>
                <span class="muted">Choose your pet</span>
              </button>
              <button type="button" class="pet-choice ${state.selectedPetType === 'Cat' ? 'selected' : ''}" data-pick-pet="Cat">
                <img src="images/cat.png" alt="Cat">
                <strong>Cat</strong>
                <span class="muted">Choose your pet</span>
              </button>
              <button type="button" class="pet-choice" data-screen="other-pets">
                <img src="images/paw.svg" alt="Other pets">
                <strong>Other</strong>
                <span class="muted">Choose your pet</span>
              </button>
            </div>
            <div class="step-nav">
              <button type="button" class="secondary" data-screen="home">← Back</button>
              <button type="button" data-screen="pet-info">Continue →</button>
            </div>
          </div>`
        );
        break;

      case 'other-pets':
        html = shell(
          'Other Pets',
          'Choose your pet type',
          `<div class="card">
            <div class="pet-grid">
              ${['Bird', 'Fish', 'Rabbit', 'Hamster', 'Turtle', 'Hedgehog'].map(name => `
                <button type="button" class="pet-choice ${state.selectedPetType === name ? 'selected' : ''}" data-pick-pet="${name}">
                  <img src="${petCatalog[name].img}" alt="${name}">
                  <strong>${name}</strong>
                  <span class="muted">Select pet</span>
                </button>
              `).join('')}
            </div>
            <div class="step-nav">
              <button type="button" class="secondary" data-screen="select-pet">← Back</button>
              <button type="button" data-screen="pet-info">Continue →</button>
            </div>
          </div>`
        );
        break;

      case 'pet-info': {
        const info = petCatalog[state.selectedPetType] || petCatalog.Dog;
        html = shell(
          esc(state.selectedPetType),
          esc(info.desc),
          `<div class="card">
            <div class="pet-info-box">
              <img src="${info.img}" alt="${esc(state.selectedPetType)}">
              <div>
                <p><strong>Average Lifespan:</strong> ${esc(info.lifespan)}</p>
                <strong>Care Tips:</strong>
                <ul class="care-list">
                  ${info.tips.map(t => `<li>${esc(t)}</li>`).join('')}
                </ul>
              </div>
            </div>
            <div class="step-nav">
              <button type="button" class="secondary" data-screen="select-pet">← Back</button>
              <div class="actions" style="margin-top:0;">
                <button type="button" class="secondary" data-screen="shop">Skip to shop</button>
                <button type="button" data-screen="add-pet">Add my ${esc(state.selectedPetType)} →</button>
              </div>
            </div>
          </div>`
        );
        break;
      }

      case 'add-pet':
        html = shell(
          'Add Pet',
          'Enter your pet details to add it to your pets list.',
          `<div class="card">
            ${renderPetFormBody()}
          </div>`
        );
        break;

      case 'signup':
        html = shell(
          'Create Account',
          'Join PawPal to start caring for your pet.',
          `<div class="split has-art"><form class="card adaptive-form" novalidate data-form="signup">
            ${field('name', 'Full Name', 'text', 'Enter your full name', 'Use at least 2 characters.')}
            ${field('email', 'Email Address', 'email', 'name@example.com', 'We will use this for your account.')}
            ${field('password', 'Password', 'password', 'At least 8 characters', 'Choose at least 8 characters.')}
            <button class="wide">Create Account</button>
            <p class="form-foot">Already have an account? <button type="button" class="text-button" data-screen="login">Log in</button></p>
          </form>${media('images/bunny-cat.png', 'Bunny and cat welcoming you to PawPal', 'side-art')}</div>`
        );
        break;

      case 'login':
        html = shell(
          'Welcome Back!',
          'Log in to continue your pet care journey.',
          `<form class="card adaptive-form" novalidate data-form="login">
            ${field('email', 'Email Address', 'email', 'Enter your email')}
            ${field('password', 'Password', 'password', 'Enter your password')}
            <button class="wide">Log In</button>
            <div class="or-divider"><span>or</span></div>
            <button type="button" class="secondary wide faceid-btn" data-faceid>${faceIdIcon()} Log in with Face ID</button>
            <div class="form-foot">
              <button type="button" class="text-button" data-screen="forgot">Forgot Password?</button> ·
              <button type="button" class="text-button" data-screen="signup">Create an Account</button>
            </div>
          </form>`
        );
        break;

      case 'forgot':
        html = shell(
          'Forgot Password?',
          'Enter your email and we will show a reset confirmation.',
          `<form class="card adaptive-form" novalidate data-form="forgot">
            ${field('email', 'Email Address', 'email', 'Enter your email')}
            <button class="wide">Send Reset Link</button>
            <p class="form-foot"><button type="button" class="text-button" data-screen="login">Back to Log In</button></p>
          </form>`
        );
        break;

      case 'pets':
        html = shell(
          'My Pets',
          'All your lovely companions in one place.',
          `${nextStepsHtml()}<div class="card">
            <div class="step-nav" style="margin-top:0;margin-bottom:0;">
              <h2 style="margin:0;">Saved Pets</h2>
              <div class="actions" style="margin-top:0;">
                <button type="button" class="secondary" data-screen="select-pet">Explore Pet Types</button>
                <button type="button" data-screen="add-pet">+ Add Pet</button>
              </div>
            </div>
          </div>
          ${renderSavedPetsList()}`
        );
        break;

      case 'shop':
      case 'gifts': {
        const isGifts = state.screen === 'gifts';
        const cats = ['All', 'Food', 'Toys', 'Treats', 'Accessories'];
        const sortPet = currentPet();
        const sortOpts = [['featured', sortPet ? `Best for ${esc(sortPet.name)}` : 'Featured'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['name', 'Name (A–Z)']];
        html = shell(
          isGifts ? 'Gifts' : 'Find a Suitable Product',
          isGifts ? 'Special treats for your beloved pets ♡' : 'Browse essentials selected for your pet.',
          `${(!isGifts && state.pets.length > 1) ? `<div class="pet-switch" role="group" aria-label="Shopping for">
            <span>Shopping for:</span>
            ${state.pets.map((pt, i) => `<button type="button" class="chip ${i === state.activePet ? 'active' : ''}" data-active-pet="${i}" aria-pressed="${i === state.activePet}">${esc(pt.name)}</button>`).join('')}
          </div>` : ''}
          <div class="toolbar">
            <label for="search">Search products</label>
            <input id="search" type="search" value="${esc(state.shopQuery)}" placeholder="Search food, toys, accessories...">
            <div class="toolbar-row">
              ${isGifts ? '<span></span>' : `<div class="chips" role="group" aria-label="Filter by category">
                ${cats.map(c => `<button type="button" class="chip ${state.shopCategory === c ? 'active' : ''}" data-cat="${c}" aria-pressed="${state.shopCategory === c}">${c}</button>`).join('')}
              </div>`}
              <div class="sort">
                <label for="sort">Sort by</label>
                <select id="sort">${sortOpts.map(([v, l]) => `<option value="${v}" ${state.shopSort === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
              </div>
            </div>
          </div>
          <div id="shopResults">${shopResultsHtml()}</div>`
        );
        break;
      }

      case 'product': {
        const p = products.find(x => x.id === Number(state.productId)) || products[0];
        html = shell(
          'Product Details',
          'Everything your pet needs.',
          `<article class="card product-detail">
            <div class="product-art">${productImg(p)}</div>
            <div>
              <h2>${esc(p.name)}</h2>
              <p>${esc(p.desc)}</p>
              <strong>${money(p.price)}</strong>
              <p>Designed to make everyday pet care a little easier.</p>
              <div class="actions">
                <button type="button" data-add="${p.id}">Add to cart</button>
                <button type="button" class="secondary" data-screen="shop">Continue shopping →</button>
              </div>
            </div>
          </article>`
        );
        break;
      }

      case 'cart': {
        const total = state.cart.reduce((n, x) => n + x.qty * x.price, 0);
        html = shell(
          'Your Cart',
          'Review your items before checkout.',
          `${state.cart.length ? `<div class="card">
            ${state.cart.map(x => `<div class="cart-row">
              <span class="cart-item-info"><img src="${x.img}" data-fallback="${x.fallback}" alt="" class="cart-thumb"> ${esc(x.name)}</span>
              <div>
                <button type="button" class="secondary small" data-qty="${x.id}" data-delta="-1" aria-label="Decrease ${esc(x.name)} quantity">−</button>
                ${x.qty}
                <button type="button" class="secondary small" data-qty="${x.id}" data-delta="1" aria-label="Increase ${esc(x.name)} quantity">+</button>
                <strong>${money(x.qty * x.price)}</strong>
              </div>
            </div>`).join('')}
            <hr>
            <div class="total"><b>Total</b><b>${money(total)}</b></div>
            <div class="step-nav">
              <button type="button" class="secondary" data-screen="shop">Continue Shopping</button>
              <button type="button" data-screen="checkout">Proceed to Checkout →</button>
            </div>
          </div>` : `<div class="card empty"><p>Your cart is empty.</p><button type="button" data-screen="shop">Browse products</button></div>`}`
        );
        break;
      }

      case 'checkout': {
        // Phase 4 fix 3: order summary + step indicator so users see what they are buying
        const orderTotal = state.cart.reduce((n, x) => n + x.qty * x.price, 0);
        const orderSummary = state.cart.length ? `<div class="card order-summary" aria-label="Order summary">
            <h2>Order summary</h2>
            ${state.cart.map(x => `<div class="cart-row">
              <span class="cart-item-info"><img src="${x.img}" data-fallback="${x.fallback}" alt="" class="cart-thumb"> ${esc(x.name)} × ${x.qty}</span>
              <strong>${money(x.qty * x.price)}</strong>
            </div>`).join('')}
            <div class="total"><b>Total</b><b>${money(orderTotal)}</b></div>
            <button type="button" class="secondary back-cart" data-screen="cart">← Back to cart</button>
          </div>` : '';
        html = shell(
          'Checkout',
          '',
          `${stepper(1)}${orderSummary}<form class="card adaptive-form" novalidate data-form="checkout">
            ${field('fullName', 'Full Name', 'text', 'Your name')}
            ${field('address', 'Delivery Address', 'text', 'Street, district, city')}
            ${field('phone', 'Phone Number', 'tel', '05xxxxxxxx')}
            <button class="wide">Continue to Payment →</button>
          </form>`
        );
        break;
      }

      case 'payment':
        html = shell(
          'Payment Method',
          '',
          `${stepper(2)}<form class="card" data-form="payment">
            <label class="choice"><input type="radio" name="method" value="Card" checked> Credit / Debit Card</label>
            <label class="choice"><input type="radio" name="method" value="Apple Pay"> Apple Pay</label>
            <label class="choice"><input type="radio" name="method" value="Cash on Delivery"> Cash on Delivery</label>
            <button class="wide">Confirm Payment →</button>
          </form>`
        );
        break;

      case 'consult':
        html = shell(
          'Veterinary Consultation',
          'Get guidance and support for your pet’s health.',
          `<div class="split has-art"><form class="card adaptive-form" novalidate data-form="consult">
            ${field('owner', 'Your Name', 'text', 'Your name')}
            ${field('pet', 'Pet Name', 'text', 'Your pet name')}
            <div class="field">
              <label for="topic">Consultation topic</label>
              <select id="topic" name="topic">
                <option value="">Choose a topic</option>
                <option>Nutrition</option>
                <option>Behavior</option>
                <option>General health question</option>
                <option>Other</option>
              </select>
              <small id="topic-error" class="error" aria-live="polite"></small>
            </div>
            <div class="field">
              <label for="message">How can we help?</label>
              <textarea id="message" name="message" rows="4" placeholder="Tell us what's happening..."></textarea>
              <small id="message-error" class="error" aria-live="polite"></small>
            </div>
            <button class="wide">Send Request →</button>
          </form>${media('images/dog.png', 'Happy puppy', 'side-art')}</div>`
        );
        break;

      case 'chat':
        html = shell(
          'Chat with a Vet',
          'Ask questions and get expert advice for your pet.',
          `<div class="card">
            <div class="chat-bubble">Hello! How can I help you and your pet today?</div>
            <form data-form="chat">
              <label for="chatMessage">Your message</label>
              <textarea id="chatMessage" name="chatMessage" rows="3" placeholder="Write a message..."></textarea>
              <button class="wide">Send Message</button>
            </form>
            <p class="muted">Demo only: messages are not sent to a real veterinarian.</p>
          </div>`
        );
        break;

      case 'success':
        html = shell(
          'Thank You!',
          'Your action was completed in the PawPal prototype.',
          `<div class="card success">
            <div class="success-icon">✓</div>
            <p>${esc(state.successMessage || 'Thank you for using PawPal.')}</p>
            ${state.authed
              ? '<button type="button" data-screen="home">Back to Home</button>'
              : '<button type="button" data-screen="login">Back to Log In</button>'}
          </div>`
        );
        break;

      default:
        html = shell('PawPal', 'Welcome to your pet-care space.', `<div class="card"><button type="button" data-screen="home">Home</button></div>`);
    }

    app.innerHTML = (state.frustrated ? adaptiveBanner() : '') + html;
    bind();
  }

  function addToCart(id) {
    const p = products.find(x => x.id === id);
    if (!p) return;
    const item = state.cart.find(x => x.id === id);
    if (item) item.qty++;
    else state.cart.push({ ...p, qty: 1 });
    emit('cart_add', { product: p.name });
    render();
    bannerToast(`${p.name} added to cart.`);
  }

  function bannerToast(msg) {
    const n = document.createElement('div');
    n.className = 'toast';
    n.setAttribute('role', 'status');
    n.textContent = msg;
    document.body.append(n);
    setTimeout(() => n.remove(), 2200);
  }

  function bind() {
    app.querySelectorAll('[data-screen]').forEach(b => b.addEventListener('click', () => go(b.dataset.screen)));
    app.querySelectorAll('[data-pick-pet]').forEach(b => b.addEventListener('click', () => {
      state.selectedPetType = b.dataset.pickPet;
      render();
    }));
    app.querySelectorAll('[data-product]').forEach(b => b.addEventListener('click', () => {
      state.productId = b.dataset.product;
      go('product');
    }));
    app.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => addToCart(Number(b.dataset.add))));
    app.querySelectorAll('[data-qty]').forEach(b => b.addEventListener('click', () => {
      const x = state.cart.find(x => x.id === Number(b.dataset.qty));
      if (x) {
        x.qty += Number(b.dataset.delta);
        if (x.qty <= 0) state.cart = state.cart.filter(y => y !== x);
      }
      render();
    }));

    // Prevent typing non-numeric characters in age input
    const ageInput = app.querySelector('#age');
    if (ageInput) {
      ageInput.addEventListener('keydown', e => {
        if (['e', 'E', '+', '-', '.'].includes(e.key)) {
          e.preventDefault();
        }
      });
      ageInput.addEventListener('input', () => {
        ageInput.value = ageInput.value.replace(/[^0-9]/g, '');
      });
    }

    // Prevent minus/e in weight input
    const weightInput = app.querySelector('#weight');
    if (weightInput) {
      weightInput.addEventListener('keydown', e => {
        if (['e', 'E', '+'].includes(e.key)) {
          e.preventDefault();
        }
      });
    }

    const search = app.querySelector('#search');
    if (search && app.querySelector('#shopResults')) {
      search.addEventListener('input', () => {
        state.shopQuery = search.value;
        refreshShop();
      });
    }
    const sort = app.querySelector('#sort');
    if (sort) sort.addEventListener('change', () => { state.shopSort = sort.value; refreshShop(); });
    app.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => {
      state.shopCategory = b.dataset.cat;
      render();
    }));
    app.querySelectorAll('[data-clear]').forEach(b => b.addEventListener('click', clearShopFilters));
    app.querySelectorAll('[data-delete-pet]').forEach(b => b.addEventListener('click', () => deletePet(state.pets[Number(b.dataset.deletePet)], b)));
    app.querySelectorAll('[data-shop-for]').forEach(b => b.addEventListener('click', () => {
      state.activePet = Number(b.dataset.shopFor);
      go('shop');
    }));
    app.querySelectorAll('[data-active-pet]').forEach(b => b.addEventListener('click', () => {
      state.activePet = Number(b.dataset.activePet);
      render();
    }));
    app.querySelectorAll('[data-guest]').forEach(b => b.addEventListener('click', () => {
      state.authed = true;
      state.user = null;
      emit('guest');
      go('home');
      syncPets();
    }));
    app.querySelectorAll('[data-faceid]').forEach(b => b.addEventListener('click', startFaceId));

    app.querySelectorAll('input:not([type=radio]),textarea,select').forEach(el => {
      let timer;
      el.addEventListener('focus', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (document.activeElement === el) {
            const hint = document.getElementById(el.id + '-help');
            if (hint) hint.classList.add('show');
            el.closest('.field')?.classList.add('hesitating');
            emit('hesitation', { field: el.name || el.id, dwellMs: HESITATION_MS });
          }
        }, HESITATION_MS);
      });
      ['input', 'change', 'blur'].forEach(ev => el.addEventListener(ev, () => {
        clearTimeout(timer);
        el.closest('.field')?.classList.remove('hesitating');
      }));
    });

    app.querySelectorAll('form[data-form]').forEach(form => form.addEventListener('submit', e => {
      e.preventDefault();
      handleForm(form);
    }));
  }

  function bindProductsOnly() {
    app.querySelectorAll('[data-product]').forEach(b => b.addEventListener('click', () => {
      state.productId = b.dataset.product;
      go('product');
    }));
    app.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => addToCart(Number(b.dataset.add))));
  }

  // Phase 4 fix 2: specific "empty field" messages instead of the generic "This field is required."
  const REQUIRED_MESSAGES = {
    email: 'Enter your email address.',
    password: 'Enter your password.',
    name: 'Enter your full name.',
    fullName: 'Enter your full name.',
    address: 'Enter your delivery address (street, district, city).',
    phone: 'Enter your phone number, for example 05xxxxxxxx.',
    petName: 'Enter your pet\u2019s name.',
    age: 'Enter your pet\u2019s age in years.',
    weight: 'Enter your pet\u2019s weight in kg.',
    owner: 'Enter your name.',
    pet: 'Enter your pet\u2019s name.'
  };

  function requiredMessage(el, form) {
    if (el.name === 'password' && form.dataset.form === 'signup') {
      return 'Create a password with at least 8 characters.';
    }
    return REQUIRED_MESSAGES[el.name] || 'This field is required.';
  }

  function validate(form) {
    let ok = true;
    form.querySelectorAll('[name]').forEach(el => {
      const err = document.getElementById(el.id + '-error');
      if (!err) return;
      let msg = '';
      const v = el.value.trim();
      if (el.required && !v) msg = requiredMessage(el, form);
      else if (el.name === 'age') {
        if (!/^[0-9]+$/.test(v)) msg = 'Age must contain numbers only (no letters).';
      }
      else if (el.name === 'weight') {
        const num = Number(v);
        if (!v || Number.isNaN(num) || num <= 0) msg = 'Weight must be a positive number greater than 0.';
      }
      else if (el.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Enter a valid email, for example name@example.com.';
      else if (el.name === 'name' && v.length < 2) msg = 'Please enter at least 2 characters.';
      else if (el.type === 'password' && v.length < 8) msg = 'Password must be at least 8 characters.';
      else if (el.name === 'phone' && v && !/^[0-9+\s()-]{8,}$/.test(v)) msg = 'Enter a valid phone number.';
      else if (el.name === 'address' && v.length < 6) msg = 'Please enter a more complete address.';
      else if (el.tagName === 'SELECT' && !v) msg = 'Please choose an option.';

      if (msg) {
        ok = false;
        err.textContent = msg;
        el.setAttribute('aria-invalid', 'true');
        state.errors++;
        emit('error', { field: el.name, message: msg, totalErrors: state.errors });
      } else {
        err.textContent = '';
        el.removeAttribute('aria-invalid');
      }
    });

    if (state.errors >= ERROR_LIMIT && !state.frustrated) {
      state.frustrated = true;
      if (!state.contrast) { state.contrast = true; state.autoContrast = true; }
      emit('frustrated', { totalErrors: state.errors, adaptation: 'simplified layout and high contrast' });
      syncAdaptiveUI();
    }
    return ok;
  }

  function handleForm(form) {
    const kind = form.dataset.form;
    if (kind === 'payment') {
      state.cart = [];
      state.successMessage = 'Your order has been placed successfully in this demo.';
      emit('payment_demo', { method: form.method.value });
      go('success');
      return;
    }
    if (kind === 'chat') {
      state.successMessage = 'Thanks for consulting with our vet. We hope your pet feels better soon.';
      emit('chat_demo');
      go('success');
      return;
    }
    if (!validate(form)) {
      const first = form.querySelector('[aria-invalid=true]');
      first?.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    if (kind === 'signup' || kind === 'login') {
      emit(kind + '_valid');
      const nm = (data.name || (data.email || '').split('@')[0] || '').trim().split(' ')[0];
      signIn(
        { name: nm, email: data.email },
        kind === 'signup' ? `Account created. Welcome${nm ? ', ' + nm : ''}!` : `Welcome back${nm ? ', ' + nm : ''}!`
      );
    } else if (kind === 'forgot') {
      state.successMessage = 'If this were connected to an account service, a reset link would be sent.';
      go('success');
    } else if (kind === 'pet') {
      const newPet = { type: data.petType, name: data.petName, age: data.age, weight: data.weight };
      state.pet = newPet;
      state.pets.push(newPet);
      state.activePet = state.pets.length - 1;
      state.justSaved = newPet.name;
      state.selectedPetType = data.petType;
      emit('pet_saved', { petType: data.petType });
      if (window.PawPalDB) newPet.saving = window.PawPalDB.savePet(newPet);
      go('pets');
      bannerToast(`${newPet.name} saved to My Pets!`);
    } else if (kind === 'checkout') {
      emit('checkout_valid');
      go('payment');
    } else if (kind === 'consult') {
      state.successMessage = 'Your consultation request is saved in this demo. No real vet was contacted.';
      emit('consultation_request', { topic: data.topic });
      go('chat');
    }
  }

  // ربط أزرار الشريط العلوي وزر التباين العالي
  document.addEventListener('click', e => {
    if (e.target.closest('[data-exit-adaptive]')) {
      exitAdaptive();
      return;
    }
    if (e.target.closest('#authBtn') && state.user) {
      signOut();
      return;
    }
    const navBtn = e.target.closest('.navbar [data-screen]');
    if (navBtn) {
      e.preventDefault();
      go(navBtn.dataset.screen);
      return;
    }
    const b = e.target.closest('#contrastToggle');
    if (b) {
      state.contrast = !state.contrast;
      state.autoContrast = false;
      document.body.classList.toggle('high-contrast', state.contrast);
      b.setAttribute('aria-pressed', String(state.contrast));
      emit('contrast_toggle', { enabled: state.contrast });
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && state.frustrated) {
      exitAdaptive();
    }
  });

  // Missing image: try the fallback once, otherwise remove decorative art cleanly.
  document.addEventListener('error', e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.dataset.fallback && !img.dataset.fellBack) {
      img.dataset.fellBack = '1';
      img.src = img.dataset.fallback;
      return;
    }
    const art = img.closest('[data-art]');
    if (art) {
      art.parentElement?.classList.remove('has-art');
      art.remove();
    }
  }, true);

  render();
})();
