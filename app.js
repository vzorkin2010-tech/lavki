(() => {
  'use strict';

  const makers = [
    { id: 'sloy', name: 'Слой', city: 'Ярославль' },
    { id: 'kromka', name: 'Кромка', city: 'Иваново' },
    { id: 'volokno', name: 'Волокно', city: 'Петрозаводск' },
    { id: 'veresk', name: 'Вереск', city: 'Санкт-Петербург' },
    { id: 'gran', name: 'Грань', city: 'Нижний Новгород' }
  ];

  const products = [
    {
      id: 'chess-mug', maker: 'sloy', category: 'Посуда', title: 'Кружка «Шахматы»',
      price: 1950, photo: 'chess-mug', alt: 'Белая кружка в синюю клетку',
      material: 'Каменная керамика', size: '320 мл',
      description: 'Кружка с широкой ручкой и клеткой, нанесённой кистью. Глазурь внутри гладкая, снаружи слегка рельефная.'
    },
    {
      id: 'striped-towel', maker: 'kromka', category: 'Текстиль', title: 'Полотенце «Полоса»',
      price: 890, photo: 'striped-towel', alt: 'Красно-белое полосатое полотенце на спинке стула',
      material: 'Лён и хлопок', size: '45 × 68 см',
      description: 'Мягкое кухонное полотенце с широкой красной полосой и петелькой в углу. После стирки становится мягче.'
    },
    {
      id: 'beech-board', maker: 'volokno', category: 'Для кухни', title: 'Доска из бука',
      price: 1600, photo: 'beech-board', alt: 'Буковая доска с овальной ручкой',
      material: 'Бук, минеральное масло', size: '33 × 18 см',
      description: 'Лёгкая доска с закруглёнными краями. Подойдёт для хлеба, нарезки и подачи. У каждой доски свой рисунок волокон.'
    },
    {
      id: 'olive-plate', maker: 'veresk', category: 'Посуда', title: 'Тарелка «Олива»',
      price: 2450, photo: 'olive-plate', alt: 'Зелёная керамическая тарелка с невысоким бортиком',
      material: 'Каменная керамика', size: 'Диаметр 24 см',
      description: 'Обеденная тарелка с низким бортиком и матовой оливковой глазурью. У края видны небольшие следы ручной обработки.'
    },
    {
      id: 'blue-tote', maker: 'kromka', category: 'Сумки', title: 'Сумка «Море»',
      price: 2290, photo: 'blue-tote', alt: 'Синяя холщовая сумка с длинными ручками',
      material: 'Плотный хлопковый холст', size: '36 × 38 × 9 см',
      description: 'Сумка с длинными ручками, широким дном и внутренним карманом. В неё помещаются книги, покупки или лёгкая куртка.'
    },
    {
      id: 'glass-pair', maker: 'gran', category: 'Посуда', title: 'Пара стаканов «Абрикос»',
      price: 3100, photo: 'glass-pair', alt: 'Два низких стакана, один с абрикосовым оттенком',
      material: 'Стекло', size: '2 × 240 мл',
      description: 'Набор из прозрачного и абрикосового стаканов с тяжёлым дном. Небольшие пузырьки внутри стекла образуются при выдувании.'
    },
    {
      id: 'espresso-cup', maker: 'sloy', category: 'Посуда', title: 'Чашка «Мел» с блюдцем',
      price: 1750, photo: 'espresso-cup', alt: 'Светлая чашка для эспрессо на блюдце',
      material: 'Каменная керамика', size: '90 мл, блюдце 12 см',
      description: 'Небольшая чашка под эспрессо с блюдцем в тон. Слегка шероховатое дно оставили без глазури.'
    },
    {
      id: 'linen-napkins', maker: 'kromka', category: 'Текстиль', title: 'Льняные салфетки «Шалфей»',
      price: 1290, photo: 'linen-napkins', alt: 'Сложенные льняные салфетки в оливковую полоску',
      material: 'Лён', size: '2 шт., 35 × 35 см',
      description: 'Две столовые салфетки из плотного льна с тонкой зелёной полосой. Можно стирать вместе с кухонным текстилем.'
    }
  ];

  const makersById = new Map(makers.map(maker => [maker.id, maker]));
  const productsById = new Map(products.map(product => [product.id, product]));
  const categories = ['all', ...new Set(products.map(product => product.category))];
  const storageKey = 'lavki-favorites-v1';
  const plural = new Intl.PluralRules('ru');
  const number = new Intl.NumberFormat('ru');
  const productForms = { one: 'товар', few: 'товара', many: 'товаров', other: 'товара' };
  const productCount = count => `${number.format(count)} ${productForms[plural.select(count)]}`;
  const price = value => `${number.format(value)} ₽`;
  const media = product => `assets/${product.photo}.jpg`;
  const normalize = value => value.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
  const get = id => document.getElementById(id);

  const productGrid = get('products');
  const productTemplate = get('product-template');
  const makerFilter = get('maker-filter');
  const search = get('search');
  const sort = get('sort');
  const dialog = get('product-dialog');
  const favorites = restoreFavorites();
  let selectedCategory = 'all';
  let favoritesOnly = false;
  let openProduct = null;
  let dialogTriggerClass = null;

  function restoreFavorites() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved)) return new Set(saved.filter(id => productsById.has(id)));
    } catch {
      // Start with an empty list if the browser cannot read saved favorites.
    }
    return new Set();
  }

  function setFavoriteAppearance(button, saved, title) {
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', `Избранное: ${title}`);
    button.querySelector('.heart').textContent = saved ? '♥' : '♡';
  }

  function toggleFavorite(product, focusCard) {
    const saved = !favorites.has(product.id);
    if (saved) favorites.add(product.id);
    else favorites.delete(product.id);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...favorites]));
    } catch {
      // Keep changes available for the current page session.
    }
    render();
    if (openProduct) syncDialogFavorite(openProduct);
    if (focusCard) {
      const target = productGrid.querySelector(`[data-favorite='${product.id}']`) || productGrid.querySelector('.card-favorite') || get('favorites-tab');
      target.focus({ preventScroll: true });
    }
    get('action-status').textContent = saved ? `В избранном: ${product.title}` : `Убрано из избранного: ${product.title}`;
  }

  function cardFor(product) {
    const node = productTemplate.content.firstElementChild.cloneNode(true);
    const maker = makersById.get(product.maker);
    const image = node.querySelector('img');
    const photo = node.querySelector('.product-photo');
    const title = node.querySelector('.product-name');
    const favorite = node.querySelector('.card-favorite');
    image.src = media(product);
    image.alt = product.alt;
    photo.href = title.href = `#item-${product.id}`;
    photo.dataset.product = title.dataset.product = product.id;
    photo.setAttribute('aria-label', `Открыть товар ${product.title}`);
    title.textContent = product.title;
    favorite.dataset.favorite = product.id;
    setFavoriteAppearance(favorite, favorites.has(product.id), product.title);
    node.querySelector('.product-maker').textContent = `${maker.name} · ${maker.city}`;
    node.querySelector('.product-price').textContent = price(product.price);
    return node;
  }

  function selectProductList() {
    const terms = normalize(search.value).split(/\s+/u).filter(Boolean);
    const visible = products.filter(product => {
      if (favoritesOnly && !favorites.has(product.id)) return false;
      if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;
      if (makerFilter.value !== 'all' && product.maker !== makerFilter.value) return false;
      const maker = makersById.get(product.maker);
      const haystack = normalize(`${product.title} ${product.category} ${maker.name} ${maker.city} ${product.material} ${product.description}`);
      return terms.every(term => haystack.includes(term));
    });
    if (sort.value === 'price-up') visible.sort((a, b) => a.price - b.price);
    if (sort.value === 'price-down') visible.sort((a, b) => b.price - a.price);
    return visible;
  }

  function syncEmpty(visibleCount) {
    const empty = get('empty');
    empty.hidden = visibleCount > 0;
    if (empty.hidden) return;
    const noFavorites = favoritesOnly && !favorites.size;
    get('empty-title').textContent = noFavorites ? 'Избранное пока пустое' : 'Товары не найдены';
    get('empty-description').textContent = noFavorites ? 'Нажмите на сердце рядом с вещью, которую хотите сохранить.' : 'Попробуйте другой запрос или сбросьте фильтры.';
    get('empty-action').textContent = noFavorites ? 'Открыть каталог' : 'Сбросить фильтры';
    get('empty-action').dataset.mode = noFavorites ? 'catalog' : 'reset';
  }

  function render() {
    const visible = selectProductList();
    const base = favoritesOnly ? products.filter(product => favorites.has(product.id)) : products;
    for (const button of get('categories').children) {
      const category = button.dataset.category;
      const count = category === 'all' ? base.length : base.filter(product => product.category === category).length;
      button.lastElementChild.textContent = number.format(count);
      button.setAttribute('aria-pressed', String(category === selectedCategory));
    }
    productGrid.replaceChildren(...visible.map(cardFor));
    get('result-count').textContent = productCount(visible.length);
    get('favorite-count').textContent = number.format(favorites.size);
    get('clear-filters').hidden = !search.value && selectedCategory === 'all' && makerFilter.value === 'all';
    get('sort').disabled = visible.length < 2;
    syncEmpty(visible.length);
  }

  function clearFilters() {
    search.value = '';
    selectedCategory = 'all';
    makerFilter.value = 'all';
  }

  function setView(showFavorites) {
    if (favoritesOnly === showFavorites) return;
    favoritesOnly = showFavorites;
    clearFilters();
    sort.value = 'featured';
    const nav = get('favorites-tab');
    nav.setAttribute('aria-pressed', String(showFavorites));
    nav.querySelector('.heart').textContent = showFavorites ? '♥' : '♡';
    get('catalog-title').textContent = showFavorites ? 'Избранное' : 'Каталог';
    get('catalog-description').textContent = showFavorites ? 'Вещи, которые вы сохранили в этом браузере.' : 'От утренней чашки до сумки на каждый день.';
    render();
  }

  function syncDialogFavorite(product) {
    const saved = favorites.has(product.id);
    const button = get('dialog-favorite');
    setFavoriteAppearance(button, saved, product.title);
    button.querySelector('.dialog-favorite-label').textContent = saved ? 'Убрать из избранного' : 'В избранное';
  }

  function showDetails(product, triggerClass = null) {
    openProduct = product;
    dialogTriggerClass = triggerClass;
    const maker = makersById.get(product.maker);
    const photo = get('dialog-photo');
    photo.src = media(product);
    photo.alt = product.alt;
    get('dialog-maker').textContent = `${maker.name} · ${maker.city}`;
    get('product-dialog-title').textContent = product.title;
    get('dialog-price').textContent = price(product.price);
    get('dialog-description').textContent = product.description;
    get('dialog-material').textContent = product.material;
    get('dialog-size').textContent = product.size;
    syncDialogFavorite(product);
    if (!dialog.open) dialog.showModal();
  }

  function handleHash() {
    const match = location.hash.match(/^#item-([a-z-]+)$/u);
    const product = match && productsById.get(match[1]);
    if (product) showDetails(product);
  }

  function goToCatalog() {
    get('catalog').scrollIntoView({ block: 'start' });
  }

  function setupFilters() {
    for (const category of categories) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'category';
      button.dataset.category = category;
      const label = document.createElement('span');
      label.textContent = category === 'all' ? 'Все товары' : category;
      const count = document.createElement('span');
      count.setAttribute('aria-hidden', 'true');
      button.append(label, count);
      button.addEventListener('click', () => {
        selectedCategory = category;
        render();
      });
      get('categories').append(button);
    }
    makers.forEach(maker => makerFilter.add(new Option(maker.name, maker.id)));
    makerFilter.addEventListener('change', render);
    sort.addEventListener('change', render);
    search.addEventListener('input', render);
  }

  function setupMakers() {
    const makerCards = get('maker-cards');
    for (const maker of makers) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'maker-card';
      const city = document.createElement('span');
      city.className = 'maker-city';
      city.textContent = maker.city;
      const name = document.createElement('span');
      name.className = 'maker-name';
      name.textContent = maker.name;
      const stock = document.createElement('span');
      stock.className = 'maker-stock';
      stock.textContent = productCount(products.filter(product => product.maker === maker.id).length);
      card.append(city, name, stock);
      card.addEventListener('click', () => {
        setView(false);
        clearFilters();
        makerFilter.value = maker.id;
        render();
        goToCatalog();
        makerFilter.focus({ preventScroll: true });
      });
      makerCards.append(card);
    }
  }

  productGrid.addEventListener('click', event => {
    const trigger = event.target.closest('[data-product], [data-favorite]');
    if (!trigger) return;
    if (trigger.dataset.favorite) {
      toggleFavorite(productsById.get(trigger.dataset.favorite), true);
      return;
    }
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showDetails(productsById.get(trigger.dataset.product), trigger.className);
  });

  get('favorites-tab').addEventListener('click', () => {
    setView(!favoritesOnly);
    goToCatalog();
    get('catalog-title').focus({ preventScroll: true });
  });
  document.querySelectorAll('[data-show-catalog]').forEach(link => link.addEventListener('click', () => setView(false)));
  get('clear-filters').addEventListener('click', () => {
    clearFilters();
    render();
    search.focus();
  });
  get('empty-action').addEventListener('click', event => {
    if (event.currentTarget.dataset.mode === 'catalog') setView(false);
    else clearFilters();
    render();
    search.focus();
  });
  get('dialog-close').addEventListener('click', () => dialog.close());
  get('dialog-favorite').addEventListener('click', () => toggleFavorite(openProduct, false));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    const button = dialogTriggerClass && productGrid.querySelector(`.${dialogTriggerClass}[data-product='${openProduct.id}']`);
    (button || get('favorites-tab')).focus({ preventScroll: true });
    openProduct = null;
    dialogTriggerClass = null;
  });
  window.addEventListener('hashchange', handleHash);
  setupFilters();
  setupMakers();
  render();
  handleHash();
})();
