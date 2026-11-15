/* Основной скрипт MoonLight. Поддерживает поле image в products.js. */
const $ = (selector, root = document) => root.querySelector(selector);
const money = value => new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
const iconMap = {laptop:'💻', monitor:'🖥️', mouse:'🖱️', Mouse:'🖱️', keyboard:'⌨️', headphones:'🎧', mic:'🎙️', camera:'📷', drive:'💾', console:'🎮', router:'📶', tablet:'📱'};
const allCategories = [...new Set((window.PRODUCTS || []).map(p => p.category))];

// Стили для настоящих фотографий товара (не требует правки styles.css).
const photoStyles = document.createElement('style');
photoStyles.textContent = `.product-photo{width:100%;height:100%;max-height:160px;object-fit:contain;display:block}.product-photo-detail{max-height:380px;width:100%;height:100%;object-fit:contain}.product-image{overflow:hidden}.detail-image{overflow:hidden}.product-fallback{align-items:center;justify-content:center;width:100%;height:100%;font-size:64px}`;
document.head.appendChild(photoStyles);


function getCart() {
  try { return JSON.parse(localStorage.getItem('techstore-cart') || '{}'); }
  catch { return {}; }
}
function saveCart(cart) {
  localStorage.setItem('techstore-cart', JSON.stringify(cart));
  updateCartCount();
}
function updateCartCount() {
  const count = Object.values(getCart()).reduce((sum, qty) => sum + Number(qty || 0), 0);
  document.querySelectorAll('[data-cart-count]').forEach(el => el.textContent = count);
}
function addToCart(id) {
  const cart = getCart();
  cart[id] = (cart[id] || 0) + 1;
  saveCart(cart);
  showToast('Товар добавлен в корзину');
}
function changeQty(id, qty) {
  const cart = getCart();
  if (qty <= 0) delete cart[id]; else cart[id] = qty;
  saveCart(cart);
  renderPage();
}
function removeFromCart(id) {
  const cart = getCart(); delete cart[id]; saveCart(cart); renderPage();
}
function showToast(message) {
  let toast = $('#site-toast');
  if (!toast) {
    toast = document.createElement('div'); toast.id = 'site-toast';
    toast.style.cssText = 'position:fixed;right:20px;bottom:20px;background:#172033;color:#fff;padding:13px 18px;border-radius:10px;z-index:99;box-shadow:0 5px 24px #0002';
    document.body.appendChild(toast);
  }
  toast.textContent = message; toast.hidden = false;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { toast.hidden = true; }, 1800);
}
function productVisual(product, detail = false) {
  const image = (Array.isArray(product.images) && product.images.length ? product.images[0] : product.image);
  if (image) {
    return `<img ${detail ? 'id="product-main-image"' : ''} src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" class="${detail ? 'product-photo product-photo-detail' : 'product-photo'}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><span class="product-fallback" style="display:none">${iconMap[product.icon] || '📦'}</span>`;
  }
  return `<span class="product-fallback">${iconMap[product.icon] || '📦'}</span>`;
}
function productGallery(product) {
  const images = Array.isArray(product.images) && product.images.length ? product.images : product.image ? [product.image] : [];
  if (images.length < 2) return '';
  return `<div class="detail-thumbnails" aria-label="Фотографии товара">${images.map((image, index) => `<button class="detail-thumbnail${index === 0 ? ' selected' : ''}" type="button" data-image="${escapeHtml(image)}" aria-label="Показать фото ${index + 1}" aria-pressed="${index === 0}" onclick="selectProductImage(this)"><img src="${escapeHtml(image)}" alt=""></button>`).join('')}</div>`;
}
function selectProductImage(button) {
  const gallery = button.closest('.product-gallery');
  const mainImage = gallery && $('#product-main-image', gallery);
  if (!mainImage) return;
  mainImage.src = button.dataset.image;
  mainImage.style.display = '';
  mainImage.nextElementSibling.style.display = 'none';
  gallery.querySelectorAll('.detail-thumbnail').forEach(thumbnail => {
    const selected = thumbnail === button;
    thumbnail.classList.toggle('selected', selected);
    thumbnail.setAttribute('aria-pressed', String(selected));
  });
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function header() {
  return `<header class="top"><div class="wrap"><div class="header">
    <a class="logo" href="index.html"><img class="logo-moon" data-theme-moon data-light-src="images/moonlight-moon-dark.png" data-dark-src="images/moonlight-moon-light.png" src="images/moonlight-moon-dark.png" alt="Чёрная луна"><span class="logo-name">Moon<span>Light</span></span></a>
    <form class="search" id="search-form"><span>⌕</span><input id="search-input" placeholder="Поиск товаров..." aria-label="Поиск товаров"><button class="secondary" type="submit">Найти</button></form>
    <div class="headlinks"><a href="catalog.html">Каталог</a><a class="account-link" href="account.html">Войти</a><a href="cart.html">🛒 Корзина <b data-cart-count>0</b></a><button class="theme-toggle secondary" type="button" data-theme-toggle aria-pressed="false">☾ Тёмная тема</button></div>
  </div><nav class="nav"><a class="all" href="catalog.html">☰ Все категории</a>${allCategories.slice(0,5).map(c=>`<a href="catalog.html?category=${encodeURIComponent(c)}">${escapeHtml(c)}</a>`).join('')}</nav></div></header>`;
}
function footer() {
  return `<footer class="footer"><div class="wrap">🛡️ Гарантия на товары　　🚚 Доставка　　💳 Удобная оплата<br><small>MoonLight — демонстрационный магазин. Реальные платежи не выполняются.</small></div></footer>`;
}
function productCard(p) {
  return `<article class="product-card"><a href="product.html?id=${encodeURIComponent(p.id)}"><div class="product-image">${productVisual(p)}</div><div class="product-name">${escapeHtml(p.name)}</div></a>
    <div class="rating">⭐ ${p.rating || '—'} ${p.reviews ? `<span class="muted">· ${p.reviews} отзывов</span>` : ''}</div>
    <div class="price">${money(p.price)} ${p.oldPrice ? `<del class="muted" style="font-size:13px;font-weight:400">${money(p.oldPrice)}</del>` : ''}</div>
    <div class="card-actions"><button class="btn" onclick="addToCart('${p.id}')">В корзину</button><a class="btn secondary" href="product.html?id=${encodeURIComponent(p.id)}">Подробнее</a></div></article>`;
}
function homePage() {
  const popular = PRODUCTS.filter(p => p.popular).slice(0, 8);
  const categoryIcons = {'Ноутбуки':'💻','Мониторы':'🖥️','Мыши':'🖱️','Клавиатуры':'⌨️','Наушники':'🎧','Аксессуары':'📷','Микрофоны':'🎙️','Накопители':'💾','Игровые консоли':'🎮','Сетевое оборудование':'📶','Планшеты':'📱'};
  return `<main class="wrap"><section class="hero" style="margin-top:24px"><div><h1>Техника в свете MoonLight</h1><p>Компьютеры, игровые устройства и полезные аксессуары.</p><a class="btn" href="catalog.html">Перейти в каталог →</a></div><img class="hero-art" data-theme-moon data-light-src="images/moonlight-moon-dark.png" data-dark-src="images/moonlight-moon-light.png" src="images/moonlight-moon-dark.png" alt="Чёрная луна"></section>
    <section class="section"><div class="section-title"><h2>Категории</h2><a href="catalog.html">Все товары →</a></div><div class="categories">${allCategories.map(c=>`<a class="category" href="catalog.html?category=${encodeURIComponent(c)}"><span class="emoji">${categoryIcons[c] || '📦'}</span>${escapeHtml(c)}</a>`).join('')}</div></section>
    <section class="section"><div class="section-title"><h2>Популярные товары</h2><a href="catalog.html">Смотреть все →</a></div><div class="grid">${popular.map(productCard).join('')}</div></section></main>`;
}
function catalogPage() {
  const params = new URLSearchParams(location.search);
  const category = params.get('category') || 'Все товары';
  const query = params.get('q') || '';
  const min = params.get('min') || '';
  const max = params.get('max') || '';
  const sort = params.get('sort') || 'popular';
  let items = PRODUCTS.filter(p => (category === 'Все товары' || p.category === category) && p.name.toLowerCase().includes(query.toLowerCase()) && (!min || p.price >= Number(min)) && (!max || p.price <= Number(max)));
  if (sort === 'cheap') items.sort((a,b)=>a.price-b.price);
  if (sort === 'expensive') items.sort((a,b)=>b.price-a.price);
  if (sort === 'popular') items.sort((a,b)=>Number(b.popular)-Number(a.popular));
  return `<main class="wrap"><div class="breadcrumbs"><a href="index.html">Главная</a> / Каталог</div><h1>Каталог товаров</h1>
    <form class="toolbar" id="filter-form"><select name="category"><option value="Все товары">Все товары</option>${allCategories.map(c=>`<option value="${escapeHtml(c)}" ${c===category?'selected':''}>${escapeHtml(c)}</option>`).join('')}</select>
    <input name="q" placeholder="Название товара" value="${escapeHtml(query)}"><input name="min" type="number" min="0" placeholder="Цена от" value="${escapeHtml(min)}"><input name="max" type="number" min="0" placeholder="Цена до" value="${escapeHtml(max)}">
    <select name="sort"><option value="popular" ${sort==='popular'?'selected':''}>Сначала популярные</option><option value="cheap" ${sort==='cheap'?'selected':''}>Сначала дешевле</option><option value="expensive" ${sort==='expensive'?'selected':''}>Сначала дороже</option></select><button>Применить</button><a class="btn secondary" href="catalog.html">Сбросить</a></form>
    <p class="muted">Найдено товаров: ${items.length}</p><div class="catalog-grid">${items.length ? items.map(productCard).join('') : '<div class="empty">Ничего не найдено. Попробуйте изменить фильтры.</div>'}</div></main>`;
}
function productPage() {
  const id = new URLSearchParams(location.search).get('id');
  const p = PRODUCTS.find(item => item.id === id);
  if (!p) return `<main class="wrap section"><div class="empty"><h2>Товар не найден</h2><a class="btn" href="catalog.html">Вернуться в каталог</a></div></main>`;
  return `<main class="wrap"><div class="breadcrumbs"><a href="index.html">Главная</a> / <a href="catalog.html">Каталог</a> / ${escapeHtml(p.name)}</div><section class="product-detail"><div class="product-gallery"><div class="detail-image">${productVisual(p, true)}</div>${productGallery(p)}</div><div class="detail-box">${p.badge?`<span class="pill">${escapeHtml(p.badge)}</span>`:''}<h1>${escapeHtml(p.name)}</h1><div class="rating">⭐ ${p.rating || '—'} · ${p.reviews || 0} отзывов</div><div class="detail-price">${money(p.price)} ${p.oldPrice?`<del class="muted" style="font-size:18px;font-weight:400">${money(p.oldPrice)}</del>`:''}</div><p>${escapeHtml(p.description || '')}</p><p class="muted">Категория: ${escapeHtml(p.category)}</p><button class="btn" onclick="addToCart('${p.id}')">Добавить в корзину</button> <a class="btn secondary" href="cart.html">В корзину →</a>
  ${p.specs?.length?`<hr style="border:0;border-top:1px solid var(--line);margin:24px 0"><h3>Характеристики</h3><ul>${p.specs.map(s=>`<li>${escapeHtml(s)}</li>`).join('')}</ul>`:''}</div></section></main>`;
}
function cartPage() {
  const cart = getCart();
  const items = Object.entries(cart).map(([id,qty])=>({p:PRODUCTS.find(p=>p.id===id),qty})).filter(x=>x.p);
  const total = items.reduce((sum,x)=>sum+x.p.price*x.qty,0);
  if (!items.length) return `<main class="wrap section"><h1>Корзина</h1><div class="empty"><div style="font-size:50px">🛒</div><h2>Корзина пока пустая</h2><a class="btn" href="catalog.html">Перейти в каталог</a></div></main>`;
  return `<main class="wrap section"><h1>Корзина</h1>${items.map(({p,qty})=>`<div class="cart-row"><div><b>${escapeHtml(p.name)}</b><div class="muted">${money(p.price)} за шт.</div></div><div class="qty"><button onclick="changeQty('${p.id}',${qty-1})">−</button><b>${qty}</b><button onclick="changeQty('${p.id}',${qty+1})">+</button></div><div><b>${money(p.price*qty)}</b> <button class="secondary" onclick="removeFromCart('${p.id}')">✕</button></div></div>`).join('')}<div class="cart-summary"><div>Товаров: <b>${items.reduce((s,x)=>s+x.qty,0)}</b></div><h2>Итого: ${money(total)}</h2><a class="btn" href="checkout.html">Оформить заказ</a><p class="muted">Демонстрационная покупка, деньги не списываются.</p></div></main>`;
}
function checkoutPage() {
  const cart = getCart();
  const items = Object.entries(cart).map(([id,qty])=>({p:PRODUCTS.find(p=>p.id===id),qty})).filter(x=>x.p);
  const total = items.reduce((sum,x)=>sum+x.p.price*x.qty,0);
  if (!items.length) return `<main class="wrap section"><div class="empty">Корзина пуста. <a href="catalog.html">Выбрать товары</a></div></main>`;
  return `<main class="wrap section"><h1>Оформление заказа</h1><div class="detail-box"><div class="notice">Демо-режим: заказ не отправляется, оплата не выполняется.</div><form id="checkout-form"><div class="formgrid"><label>Имя<input class="formfield" name="name" required></label><label>Телефон или email<input class="formfield" name="contact" required></label><label style="grid-column:1/-1">Комментарий<textarea class="formfield" name="comment" rows="3"></textarea></label></div><h2>Итого: ${money(total)}</h2><button class="btn">Подтвердить демо-заказ</button></form><div id="order-result"></div></div></main>`;
}
function renderPage() {
  const file = location.pathname.split('/').pop() || 'index.html';
  const content = file === 'catalog.html' ? catalogPage() : file === 'product.html' ? productPage() : file === 'cart.html' ? cartPage() : file === 'checkout.html' ? checkoutPage() : homePage();
  $('#app').innerHTML = header() + content + footer();
  updateCartCount();
  $('#search-form')?.addEventListener('submit', e => { e.preventDefault(); location.href = 'catalog.html?q=' + encodeURIComponent($('#search-input').value.trim()); });
  $('#filter-form')?.addEventListener('submit', e => { e.preventDefault(); const data = new FormData(e.currentTarget); const params = new URLSearchParams(); for (const [key,value] of data.entries()) if (value && !(key==='category' && value==='Все товары')) params.set(key,value); location.href = 'catalog.html' + (params.toString() ? '?' + params.toString() : ''); });
  $('#checkout-form')?.addEventListener('submit', e => { e.preventDefault(); const name = new FormData(e.currentTarget).get('name'); $('#order-result').innerHTML = `<div class="notice">Спасибо, ${escapeHtml(name)}! Демо-заказ оформлен только в браузере.</div>`; localStorage.removeItem('techstore-cart'); updateCartCount(); });
}
renderPage();
