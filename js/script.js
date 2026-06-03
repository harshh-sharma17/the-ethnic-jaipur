/* ==================================================
   THE ETHNIC JAIPUR - LUXURY ECOMMERCE WEBSITE
   JavaScript Main Script
   ================================================== */

// ===== CART MANAGEMENT =====
class Cart {
  constructor() {
    this.items = JSON.parse(localStorage.getItem('cart')) || [];
  }

  addItem(product) {
    const quantity = Number(product.quantity) || 1;
    const existing = this.items.find(item => item.id === product.id);
    if (existing) {
      existing.quantity = Math.max(1, Number(existing.quantity) + quantity);
    } else {
      this.items.push({ ...product, quantity });
    }
    this.save();
  }

  removeItem(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.save();
  }

  updateQuantity(productId, quantity) {
    const item = this.items.find(item => item.id === productId);
    const parsedQty = Math.max(1, Number(quantity) || 1);
    if (item) {
      item.quantity = parsedQty;
      this.save();
    }
  }

  getTotal() {
    return this.items.reduce((total, item) => {
      const price = Number(item.price) || 0;
      const qty = Number(item.quantity) || 1;
      return total + price * qty;
    }, 0);
  }

  save() {
    localStorage.setItem('cart', JSON.stringify(this.items));
    this.updateCartUI();
  }

  updateCartUI() {
    const count = this.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
      cartCount.textContent = count;
      cartCount.style.display = count > 0 ? 'flex' : 'none';
    }
  }
}

// ===== WISHLIST MANAGEMENT =====
class Wishlist {
  constructor() {
    this.items = JSON.parse(localStorage.getItem('wishlist')) || [];
  }

  addItem(product) {
    if (!this.items.find(item => item.id === product.id)) {
      this.items.push(product);
      this.save();
    }
  }

  removeItem(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.save();
  }

  isFavorite(productId) {
    return this.items.some(item => item.id === productId);
  }

  save() {
    localStorage.setItem('wishlist', JSON.stringify(this.items));
  }
}

// ===== INITIALIZE GLOBAL INSTANCES =====
const cart = new Cart();
const wishlist = new Wishlist();

// ===== MOBILE MENU TOGGLE =====
document.addEventListener('DOMContentLoaded', function() {
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  if (hamburger) {
    hamburger.addEventListener('click', function() {
      navLinks.classList.toggle('active');
    });

    // Close menu when link is clicked
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
      });
    });
  }

  // Initialize cart UI
  cart.updateCartUI();
  renderAccountState();

  // Scroll animations
  observeScrollAnimations();
  // Shop page bindings
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', () => applyFilters());
  }
  const priceMin = document.getElementById('priceMin');
  const priceMax = document.getElementById('priceMax');
  if (priceMin) priceMin.addEventListener('input', () => applyFilters());
  if (priceMax) priceMax.addEventListener('input', () => applyFilters());
});

// ===== SCROLL ANIMATIONS =====
function observeScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1
  });

  document.querySelectorAll('.scroll-animate').forEach(element => {
    observer.observe(element);
  });
}

// ===== ADD TO CART FUNCTION =====
function addToCart(productId, quantity = 1) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  let qty = Number(quantity);
  if (!qty || qty < 1) {
    qty = 1;
  }

  cart.addItem({
    id: product.id,
    name: product.name,
    price: Number(product.price) || parseFloat(String(product.price).replace(/[^\d.]/g, '')) || 0,
    image: normalizeImagePath(product.image),
    quantity: qty
  });
  
  // Show toast notification
  showNotification(`${product.name} added to cart!`);
}

// ===== ADD TO WISHLIST FUNCTION =====
function addToWishlist(productId) {
  const wishlistBtn = document.querySelector(`[data-wishlist="${productId}"]`);
  const product = products.find(p => p.id === productId);
  if (!product) return;

  if (wishlist.isFavorite(productId)) {
    wishlist.removeItem(productId);
    if (wishlistBtn) {
      wishlistBtn.style.background = 'rgba(255, 255, 255, 0.9)';
      wishlistBtn.innerHTML = '🤍';
    }
  } else {
    wishlist.addItem({
      id: product.id,
      name: product.name,
      price: parseFloat(product.price),
      image: product.image
    });

    if (wishlistBtn) {
      wishlistBtn.style.background = '#D4AF73';
      wishlistBtn.innerHTML = '❤️';
    }
  }
  // update all wishlist UI elements
  updateWishlistButtons();
}

// ===== TOAST NOTIFICATION =====
function showNotification(message) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    bottom: 100px;
    right: 20px;
    background: linear-gradient(135deg, #D4AF73 0%, #C4A574 100%);
    color: #2C2C2C;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(212, 175, 115, 0.4);
    z-index: 1000;
    animation: slideInRight 0.3s ease-out;
    font-weight: 600;
    max-width: 300px;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideInLeft 0.3s ease-out reverse';
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

function getSessionUser() {
  return JSON.parse(localStorage.getItem('ethnicUser')) || null;
}

function saveSessionUser(user) {
  localStorage.setItem('ethnicUser', JSON.stringify(user));
  renderAccountState();
}

function renderAccountState() {
  const accountEl = document.querySelector('.nav-icon[title="Account"]');
  if (!accountEl) return;
  const user = getSessionUser();
  accountEl.title = user ? `Signed in as ${user.name}` : 'Account';
  accountEl.innerHTML = user
    ? `<span class="user-badge">${user.name.split(' ')[0]}</span>`
    : '<i class="fas fa-user"></i>';
  accountEl.onclick = openAccountModal;
}

function openAccountModal() {
  if (document.getElementById('accountModal')) return;
  const user = getSessionUser();
  const modal = document.createElement('div');
  modal.id = 'accountModal';
  modal.className = 'modal active';
  modal.innerHTML = `
    <div class="modal-content account-modal-content">
      <button class="modal-close" onclick="closeAccountModal()">&times;</button>
      ${user ? `
        <h2>Welcome back, ${user.name}</h2>
        <p class="modal-text">You are signed in securely. Your preferences, cart and wishlist stay saved across visits.</p>
        <button class="btn btn-primary btn-lg" onclick="logoutUser()">Sign Out</button>
      ` : `
        <h2>Secure Login</h2>
        <p class="modal-text">Use Google to enjoy a seamless checkout experience and persistent styling history.</p>
        <button class="btn btn-primary btn-lg" onclick="loginWithGoogle()">
          <i class="fab fa-google"></i> Sign in with Google
        </button>
        <button class="btn btn-outline btn-lg" onclick="closeAccountModal()">Continue as Guest</button>
      `}
    </div>
  `;
  document.body.appendChild(modal);
}

function closeAccountModal() {
  const modal = document.getElementById('accountModal');
  if (modal) modal.remove();
}

function loginWithGoogle() {
  const user = {
    id: `g-${Date.now()}`,
    name: 'Priya Sharma',
    email: 'priya@ethnicjaipur.com'
  };
  saveSessionUser(user);
  showNotification(`Welcome, ${user.name}!`);
  closeAccountModal();
}

function logoutUser() {
  localStorage.removeItem('ethnicUser');
  renderAccountState();
  showNotification('Signed out successfully.');
  closeAccountModal();
}

function orderViaWhatsApp(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  const size = selectedSize || 'M';
  const color = selectedColor || product.colors?.[0] || product.color || '';
  const message = encodeURIComponent(`Hello, I would like to order the ${product.name} (${color}, size ${size}). Please help me with the next steps.`);
  window.open(`https://wa.me/919352525775?text=${message}`, '_blank');
}

function copyUpiId() {
  const upiId = 'ethnicjaipur@oksbi';
  navigator.clipboard.writeText(upiId).then(() => {
    showNotification('UPI ID copied to clipboard');
  }).catch(() => {
    showNotification('Unable to copy. Please copy manually.');
  });
}

function renderHomeSections() {
  if (document.getElementById('trendingProducts')) {
    renderProducts('trendingProducts', products.slice(0, 4));
  }
  if (document.getElementById('new-arrivals')) {
    renderProducts('new-arrivals', products.slice(4, 8));
  }
}

// ===== UTILITY: Detect page context and fix relative paths =====
function getBasePath() {
  // Detect if we're in pages/ subfolder or root
  const isInPages = window.location.pathname.includes('/pages/');
  return isInPages ? '../' : '';
}

function normalizeImagePath(imagePath) {
  if (!imagePath) return '';
  // If path already has ../, leave it as is
  if (imagePath.startsWith('../')) return imagePath;
  // If path starts with images/, prepend ../ if in pages folder
  if (imagePath.startsWith('images/')) {
    const basePath = getBasePath();
    return basePath + imagePath;
  }
  // If it's an absolute path or data URI, return as is
  if (imagePath.startsWith('data:') || imagePath.startsWith('http')) return imagePath;
  return imagePath;
}

// ===== DATA LOADING =====
let products = [];
let activeCategoryTab = '';
const basePath = getBasePath();
const productDataPaths = [
  basePath + 'data/products.json',
  basePath + './data/products.json',
  '../data/products.json',
  'data/products.json',
  '/data/products.json'
];

function normalizeProduct(item) {
  const normalized = {
    id: Number(item.id || item.productId || 0),
    name: item.name || item.title || 'Product',
    title: item.title || item.name || 'Product',
    category: item.category || item.type || 'Uncategorized',
    type: item.type || item.category || 'Uncategorized',
    colors: item.colors || (item.color ? [item.color] : []),
    fabric: item.fabric || '',
    price: Number(item.price || item.amount || 0),
    originalPrice: Number(item.originalPrice || item.mrp || item.price || 0),
    sizes: item.sizes || ['XS', 'S', 'M', 'L', 'XL'],
    images: (Array.isArray(item.images) && item.images.length ? item.images : item.image ? [item.image] : []).map(normalizeImagePath),
    image: normalizeImagePath(Array.isArray(item.images) && item.images.length ? item.images[0] : item.image || ''),
    careInstructions: item.careInstructions || item.care || 'Machine wash cold with similar colors. Do not bleach.',
    stockStatus: item.stockStatus || 'In Stock',
    discount: Number(item.discount || 0),
    description: item.description || item.summary || item.title || 'Elegant ethnic wear from The Ethnic Jaipur.',
    rating: Number(item.rating || 4.5),
    reviews: Number(item.reviews || 0)
  };
  if (!normalized.discount && normalized.originalPrice > normalized.price) {
    normalized.discount = Math.round(((normalized.originalPrice - normalized.price) / normalized.originalPrice) * 100);
  }
  return normalized;
}

async function tryLoadProductsJSON() {
  for (const path of productDataPaths) {
    try {
      const response = await fetch(path);
      if (!response.ok) continue;
      const json = await response.json();
      if (!Array.isArray(json) || !json.length) continue;
      products = json.map(normalizeProduct);
      console.info('Loaded products from', path);
      return true;
    } catch (error) {
      console.warn('Could not load products from', path, error);
    }
  }
  return false;
}

function onProductsReady(callback) {
  if (products && products.length) {
    callback();
  } else {
    document.addEventListener('productsReady', callback);
  }
}

async function loadProducts() {
  const loaded = await tryLoadProductsJSON();
  if (!loaded) {
    buildProductsFromImages();
    console.warn('Products data not found; using fallback image-based catalog.');
  }
  cart.updateCartUI();
  updateWishlistButtons();
  document.dispatchEvent(new CustomEvent('productsReady'));
}

loadProducts();

// Attempt to render category tabs once the page DOM is ready and products are available
document.addEventListener('DOMContentLoaded', function() {
  onProductsReady(() => {
    if (document.getElementById('categoryTabs')) {
      renderCategoryTabs(products);
    }
  });
});

// ===== RENDER PRODUCT CARDS =====
function renderProducts(containerId, productsToRender = products) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '';

  productsToRender.forEach((product, index) => {
    const card = createProductCard(product);
    card.style.animation = `fadeInUp 0.6s ease-out ${index * 0.1}s both`;
    container.appendChild(card);
  });

  observeScrollAnimations();
}

// ===== FALLBACK: build products from raw image filenames if data/products.json not present =====
const allImageFiles = [
  "WhatsApp Image 2026-05-27 at 11.08.15 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.15 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.15 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.16 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.16 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.16 AM (3).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.16 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.17 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.17 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.17 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.18 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.18 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.18 AM (3).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.18 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.19 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.19 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.19 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.20 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.20 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.20 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.21 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.21 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.21 AM (3).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.21 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.22 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.22 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.22 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.23 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.23 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.23 AM (3).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.23 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.24 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.24 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.24 AM (3).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.24 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.25 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.25 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.25 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.26 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.26 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.26 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.27 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.27 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.27 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.28 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.28 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.28 AM (3).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.28 AM.jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.29 AM (1).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.29 AM (2).jpeg",
  "WhatsApp Image 2026-05-27 at 11.08.29 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.29.29 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.29.30 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.29.30 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.29.30 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.29.31 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.09 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.09 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.10 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.10 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.40 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.40 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.40 AM (3).jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.40 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.41 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.41 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.41 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.42 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.30.42 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.00 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.00 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.01 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.01 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.01 AM (3).jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.01 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.24 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.24 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.24 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.25 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.25 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.25 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.51 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.51 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.52 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.52 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.52 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.31.53 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.32.19 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.32.20 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.32.20 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.32.20 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.32.21 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.32.21 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.32.21 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.32.43 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.32.43 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.32.44 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.32.44 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.34.12 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.34.13 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.34.13 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.34.13 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.34.14 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.34.14 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.34.14 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.35.02 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.35.03 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.35.03 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.35.03 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.35.04 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.35.24 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.35.24 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.35.25 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.35.25 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.35.25 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.36.11 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.36.11 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.36.12 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.36.12 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.36.12 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.36.13 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.36.13 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.36.13 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.36.14 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.36.14 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.36.14 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.00 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.01 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.01 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.02 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.03 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.03 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.03 AM (3).jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.03 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.04 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.04 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.04 AM (3).jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.04 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.05 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.05 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.05 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.06 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 10.37.06 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.19.31 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.19.31 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 11.19.31 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.19.32 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.19.32 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.09 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.09 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.10 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.10 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.11 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.11 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.11 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.12 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.12 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.12 AM (3).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.12 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.22 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.22 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.23 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.23 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.23 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.24 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.24 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.24 AM (3).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.24 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.25 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.25 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.25 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.26 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.26 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.26 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.27 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.42 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.43 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.43 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.43 AM (3).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.43 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.44 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.44 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.44 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.45 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.45 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.45 AM.jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.46 AM (1).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.46 AM (2).jpeg",
  "WhatsApp Image 2026-05-29 at 11.20.46 AM.jpeg",
  "WhatsApp Video 2026-05-29 at 11.20.09 AM.mp4",
  "WhatsApp Video 2026-05-29 at 11.20.10 AM.mp4"
];

function buildProductsFromImages() {
  const groups = {};
  function baseKey(name) {
    return name.replace(/\.[a-zA-Z0-9]+$/, '').replace(/\s*\(\d+\)$/, '').trim();
  }
  allImageFiles.forEach(fn => {
    const low = fn.toLowerCase();
    if (low.startsWith('logo') || low.endsWith('.mp4') || low.endsWith('.mov') || low.endsWith('.avi')) return;
    if (/kid|kids|children|baby|boys|girls/.test(low)) return;
    const key = baseKey(fn);
    groups[key] = groups[key] || [];
    groups[key].push(`images/${fn}`);
  });

  let id = 1000;
  const built = Object.keys(groups).sort().map(k => ({
    id: id++,
    name: k,
    images: groups[k],
    image: groups[k][0],
    price: 399 + (id % 7) * 50,
    originalPrice: 549 + (id % 7) * 60,
    category: 'Premium Cotton Kurtis',
    rating: 4.8,
    reviews: 80 + (id % 120),
    colors: ['Pastel Pink', 'Cream', 'Gold'],
    sizes: ['XS','S','M','L','XL','XXL'],
    discount: 25,
    fabric: '100% Cotton',
    careInstructions: 'Machine wash cold with similar colors. Do not bleach.',
    stockStatus: 'In Stock',
    description: `Elegant ${k} crafted from premium cotton with a luxe finish, designed for graceful everyday styling and modern comfort.`
  }));

  products = built;
  // render by category if shop available
  if (document.getElementById('productsContainer')) {
    renderCategoryTabs(products);
    renderProductsByCategory(products);
  }
  document.dispatchEvent(new CustomEvent('productsReady'));
}

function renderProductsByCategory(list) {
  const container = document.getElementById('productsContainer');
  if (!container) return;
  container.innerHTML = '';
  const groups = {};
  list.forEach(p => {
    const category = p.category || 'Uncategorized';
    groups[category] = groups[category] || [];
    groups[category].push(p);
  });
  if (!list.length) {
    container.innerHTML = `<div class="empty-state"><h3>No products found</h3><p>Try adjusting your search terms or filters for a better result.</p></div>`;
    return;
  }
  Object.keys(groups).forEach(cat => {
    const section = document.createElement('section');
    section.className = 'category-section';
    const h = document.createElement('h2');
    h.textContent = cat;
    h.style.margin = '1rem 0';
    section.appendChild(h);
    const grid = document.createElement('div');
    grid.className = 'products-grid';
    groups[cat].forEach((p, i) => {
      const card = createProductCard(p);
      grid.appendChild(card);
    });
    section.appendChild(grid);
    container.appendChild(section);
  });
}

function renderCategoryTabs(list) {
  const tabContainer = document.getElementById('categoryTabs');
  if (!tabContainer) return;
  const categories = Array.from(new Set(list.map(p => p.category))).sort();
  tabContainer.innerHTML = categories.map(category => `
    <button class="category-tab ${activeCategoryTab === category ? 'active' : ''}" onclick="setCategoryTab('${category}')">${category}</button>
  `).join('');
}

function setCategoryTab(category) {
  activeCategoryTab = activeCategoryTab === category ? '' : category;
  document.querySelectorAll('.category-tab').forEach(btn => {
    btn.classList.toggle('active', btn.textContent === activeCategoryTab);
  });
  applyFilters();
}

// ===== CREATE PRODUCT CARD =====
function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card scroll-animate';
  card.setAttribute('data-product-id', product.id);

  const stars = '★'.repeat(Math.floor(product.rating)) + '☆'.repeat(5 - Math.floor(product.rating));

  card.innerHTML = `
    <div class="product-image">
      <img src="${product.image}" alt="${product.name}" loading="lazy" decoding="async" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22300%22><rect fill=%22%23E8DDD2%22 width=%22300%22 height=%22300%22/><text x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22rgba(0,0,0,0.3)%22 font-size=%2220%22>Product Image</text></svg>'">
      <span class="product-badge">${product.discount}% OFF</span>
      <div class="product-wishlist" data-wishlist="${product.id}" onclick="addToWishlist(${product.id})">
        ${wishlist.isFavorite(product.id) ? '❤️' : '🤍'}
      </div>
    </div>
    <div class="product-info">
      <h5 class="product-name">${product.name}</h5>
      <div class="product-price">
        <span class="product-price-current">₹${product.price}</span>
        <span class="product-price-original">₹${product.originalPrice}</span>
      </div>
      <div class="product-rating">
        <span class="star">${stars}</span>
        <span>(${product.reviews})</span>
      </div>
      <div class="product-actions">
        <button class="action-cart" onclick="addToCart(${product.id})">
          Add to Cart
        </button>
        <button class="action-view" onclick="viewProduct(${product.id})">
          View
        </button>
      </div>
    </div>
  `;

  return card;
}

// ===== VIEW PRODUCT DETAIL =====
function viewProduct(productId) {
  const product = products.find(p => p.id === productId);
  if (product) {
    sessionStorage.setItem('selectedProduct', JSON.stringify(product));
    // Use dynamic base path so pages/shop.html and root pages both resolve correctly
    const productDetailPath = getBasePath() + 'pages/product-detail.html';
    window.location.href = `${productDetailPath}?id=${productId}`;
  }
}

// ===== RECENTLY VIEWED PRODUCTS =====
function addToRecentlyViewed(product) {
  let recentIds = JSON.parse(localStorage.getItem('recentlyViewed')) || [];
  recentIds = recentIds.filter(id => id !== product.id);
  recentIds.unshift(product.id);
  if (recentIds.length > 8) recentIds.pop();
  localStorage.setItem('recentlyViewed', JSON.stringify(recentIds));
}

// ===== SEARCH PRODUCTS =====
function searchProducts(query) {
  if (!query.trim()) return products;
  const lower = query.toLowerCase();
  return products.filter(product =>
    product.name.toLowerCase().includes(lower) ||
    product.title?.toLowerCase().includes(lower) ||
    product.category.toLowerCase().includes(lower) ||
    product.fabric.toLowerCase().includes(lower) ||
    product.description.toLowerCase().includes(lower) ||
    product.careInstructions?.toLowerCase().includes(lower) ||
    (product.colors || []).some(color => color.toLowerCase().includes(lower))
  );
}

// ===== FILTER PRODUCTS =====
function filterProducts(filters) {
  return products.filter(product => {
    if (filters.category && product.category !== filters.category) return false;
    if (filters.minPrice && product.price < filters.minPrice) return false;
    if (filters.maxPrice && product.price > filters.maxPrice) return false;
    if (filters.color && !product.colors.includes(filters.color)) return false;
    if (filters.fabric && product.fabric !== filters.fabric) return false;
    return true;
  });
}

// ===== SORT PRODUCTS =====
function sortProducts(sortBy) {
  let sorted = [...products];
  
  switch(sortBy) {
    case 'price-low':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating);
      break;
    case 'newest':
      sorted.reverse();
      break;
  }
  
  return sorted;
}

// ===== SHOP PAGE HELPERS: filters, sort, view =====
function handleSort() {
  const val = document.getElementById('sortSelect')?.value || '';
  let list = [...products];
  if (val) list = sortProducts(val);
  const query = document.getElementById('searchInput')?.value || '';
  if (query) list = searchProducts(query).filter(p => list.some(x => x.id === p.id));
  renderProductsByCategory(list);
}

function setView(view) {
  const container = document.getElementById('productsContainer');
  if (!container) return;
  if (view === 'list') {
    container.classList.add('list-view');
  } else {
    container.classList.remove('list-view');
  }
}

function clearFilters() {
  document.querySelectorAll('.filters-sidebar input[type=checkbox], .filters-sidebar input[type=radio]').forEach(i => i.checked = false);
  document.getElementById('priceMin').value = 500;
  document.getElementById('priceMax').value = 5000;
  activeCategoryTab = '';
  document.querySelectorAll('.category-tab').forEach(btn => btn.classList.remove('active'));
  applyFilters();
}

function applyFilters() {
  let list = [...products];
  const min = parseInt(document.getElementById('priceMin')?.value || 0, 10);
  const max = parseInt(document.getElementById('priceMax')?.value || Infinity, 10);
  document.getElementById('priceDisplay') && (document.getElementById('priceDisplay').textContent = `₹${min} - ₹${max}`);
  list = list.filter(p => p.price >= min && p.price <= max);

  const catChecks = Array.from(document.querySelectorAll('.category-checkbox')).filter(i => i.checked).map(i => i.value);
  if (catChecks.length) {
    list = list.filter(p => catChecks.includes(p.category));
  }

  if (activeCategoryTab) {
    list = list.filter(p => p.category === activeCategoryTab);
  }

  const colorChecks = Array.from(document.querySelectorAll('.color-checkbox')).filter(i => i.checked).map(i => i.value);
  if (colorChecks.length) list = list.filter(p => p.colors.some(c => colorChecks.includes(c)));

  const fabChecks = Array.from(document.querySelectorAll('.fabric-checkbox')).filter(i => i.checked).map(i => i.value);
  if (fabChecks.length) list = list.filter(p => fabChecks.includes(p.fabric));

  const rating = document.querySelector('.filters-sidebar input[name=rating]:checked')?.value;
  if (rating) list = list.filter(p => Math.floor(p.rating) >= parseInt(rating,10));

  const query = document.getElementById('searchInput')?.value || '';
  if (query) list = searchProducts(query).filter(p => list.some(x => x.id === p.id));

  renderProductsByCategory(list);
}

// ===== CURRENCY FORMATTER =====
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0
  }).format(amount);
}

// ===== UPDATE WISHLIST BUTTON =====
function updateWishlistButtons() {
  document.querySelectorAll('.product-wishlist').forEach(btn => {
    const productId = parseInt(btn.getAttribute('data-wishlist'));
    if (wishlist.isFavorite(productId)) {
      btn.style.background = '#D4AF73';
      btn.innerHTML = '❤️';
    } else {
      btn.style.background = 'rgba(255, 255, 255, 0.9)';
      btn.innerHTML = '🤍';
    }
  });
}

// ===== SMOOTH SCROLL ===== 
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// ===== LAZY LOAD IMAGES =====
if ('IntersectionObserver' in window) {
  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src || img.src;
        imageObserver.unobserve(img);
      }
    });
  });

  document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
}

console.log('%c The Ethnic Jaipur - Premium Ecommerce Website', 'font-size: 16px; color: #D4AF73; font-weight: bold;');
