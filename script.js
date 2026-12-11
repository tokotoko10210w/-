const products = [
  {
    id: 'gallery-bed-blue',
    title: 'საძინებლის კომპოზიცია 01',
    category: 'საწოლი',
    color: 'ღია ლურჯი',
    image: 'https://www.tbilisipavilion.ge/_astro/1.BfdmBUCp_1dUvcS.jpg',
    description: 'Art Maison-ის შოურუმის გვერდზე გამოქვეყნებული საძინებლის ფოტო. კონკრეტული მოდელის დასახელება, ზომა, ქსოვილი და მარაგი საჯაროდ მითითებული არ არის.',
    price: null,
    tag: 'შოურუმის ფოტო'
  },
  {
    id: 'gallery-bedroom-beige',
    title: 'საძინებლის კომპოზიცია 02',
    category: 'საძინებელი',
    color: 'ბეჟი',
    image: 'https://www.tbilisipavilion.ge/_astro/2.CBN5sxTJ_Z1Ma5Ig.jpg',
    description: 'Art Maison-ის შოურუმის გვერდზე გამოქვეყნებული საძინებლის ფოტო. ფერი ფოტოზე აღქმული ტონია და არა დადასტურებული პროდუქტის ფერის დასახელება.',
    price: null,
    tag: 'შოურუმის ფოტო'
  },
  {
    id: 'gallery-lounge-dark',
    title: 'მისაღების კომპოზიცია 01',
    category: 'რბილი ავეჯი',
    color: 'შავი',
    image: 'https://www.tbilisipavilion.ge/_astro/3.DYR-2cNq_Z2qYALP.jpg',
    description: 'Art Maison-ის შოურუმის გვერდზე გამოქვეყნებული მისაღების ინტერიერის ფოტო. სავარძლის/ავეჯის ზუსტი მოდელი და ფასი საჯაროდ მითითებული არ არის.',
    price: null,
    tag: 'შოურუმის ფოტო'
  }
];

const grid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const colorFilter = document.getElementById('colorFilter');
const priceFilter = document.getElementById('priceFilter');
const emptyState = document.getElementById('emptyState');
const lightbox = document.getElementById('lightbox');
const toast = document.getElementById('toast');
let favorites = new Set();
try { favorites = new Set(JSON.parse(localStorage.getItem('artMaisonFavorites') || '[]')); } catch (_) { favorites = new Set(); }

function renderProducts() {
  const term = searchInput.value.trim().toLocaleLowerCase('ka-GE');
  const category = categoryFilter.value;
  const color = colorFilter.value;
  const price = priceFilter.value;
  const filtered = products.filter(item => {
    const matchesTerm = !term || `${item.title} ${item.category} ${item.color}`.toLocaleLowerCase('ka-GE').includes(term);
    const matchesCategory = category === 'ყველა' || item.category === category;
    const matchesColor = color === 'ყველა' || item.color === color;
    const matchesPrice = price === 'ყველა' || (price === 'known' ? Number.isFinite(item.price) : item.price === null);
    return matchesTerm && matchesCategory && matchesColor && matchesPrice;
  });
  grid.innerHTML = filtered.map(item => `
    <article class="product-card">
      <div class="product-image-wrap" data-open="${item.id}" tabindex="0" role="button" aria-label="${item.title} — ფოტოს ნახვა">
        <img src="${item.image}" alt="${item.title}" loading="lazy" />
        <span class="product-tag">${item.tag}</span>
        <button class="product-fav ${favorites.has(item.id) ? 'active' : ''}" data-fav="${item.id}" aria-label="${favorites.has(item.id) ? 'რჩეულებიდან წაშლა' : 'რჩეულებში დამატება'}">${favorites.has(item.id) ? '♥' : '♡'}</button>
      </div>
      <div class="product-info">
        <div class="product-meta"><span>${item.category}</span><span>ფერი ფოტოზე: ${item.color}</span></div>
        <h3>${item.title}</h3>
        <p>გალერეის ფოტო · მოდელი დასაზუსტებელია</p>
        <div class="product-bottom"><span class="price-label">ფასი დასაზუსტებელია</span><button class="details-button" data-open="${item.id}">ფოტოს დეტალები ↗</button></div>
      </div>
    </article>`).join('');
  emptyState.hidden = filtered.length > 0;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('show'), 2300);
}

function openDetails(id) {
  const item = products.find(product => product.id === id);
  if (!item) return;
  document.getElementById('lightboxImage').src = item.image;
  document.getElementById('lightboxImage').alt = item.title;
  document.getElementById('lightboxTitle').textContent = item.title;
  document.getElementById('lightboxDescription').textContent = item.description;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeDetails() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function toggleFavorite(id) {
  if (favorites.has(id)) {
    favorites.delete(id);
    showToast('ფოტო წაიშალა რჩეულებიდან');
  } else {
    favorites.add(id);
    showToast('ფოტო დაემატა რჩეულებში');
  }
  localStorage.setItem('artMaisonFavorites', JSON.stringify([...favorites]));
  renderProducts();
}

[searchInput, categoryFilter, colorFilter, priceFilter].forEach(control => control.addEventListener('input', renderProducts));
document.getElementById('resetFilters').addEventListener('click', () => {
  searchInput.value = '';
  categoryFilter.value = 'ყველა';
  colorFilter.value = 'ყველა';
  priceFilter.value = 'ყველა';
  renderProducts();
});

grid.addEventListener('click', event => {
  const favoriteButton = event.target.closest('[data-fav]');
  if (favoriteButton) { event.stopPropagation(); toggleFavorite(favoriteButton.dataset.fav); return; }
  const opener = event.target.closest('[data-open]');
  if (opener) openDetails(opener.dataset.open);
});
grid.addEventListener('keydown', event => {
  const opener = event.target.closest('[data-open]');
  if (opener && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); openDetails(opener.dataset.open); }
});

document.querySelectorAll('.category-tile').forEach(tile => tile.addEventListener('click', () => {
  categoryFilter.value = tile.dataset.category;
  renderProducts();
  document.getElementById('gallery').scrollIntoView({ behavior: 'smooth' });
}));

document.getElementById('lightboxClose').addEventListener('click', closeDetails);
lightbox.addEventListener('click', event => { if (event.target === lightbox) closeDetails(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeDetails(); });

const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

document.getElementById('year').textContent = new Date().getFullYear();
renderProducts();
