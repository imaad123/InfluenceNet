/*
 * InfluenceNet client-side logic
 * Handles marketplace rendering, booking management, invoice generation and
 * simple contact form submission. Cart data is stored in localStorage so
 * bookings persist across pages.
 */

// Sample influencer packages available for booking.
// Each object represents a campaign offering. Users can choose their preferred influencer when booking.
const packages = [
  {
    id: 1,
    title: 'Reel + Stories Package',
    description: 'Includes one Instagram Reel and two Story posts promoting your brand.',
    price: 200.0,
    image: 'assets/img/package1.png'
  },
  {
    id: 2,
    title: 'Tech Review Video',
    description: 'A detailed YouTube video reviewing your product, plus cross‑promotion on Instagram.',
    price: 350.0,
    image: 'assets/img/package2.png'
  },
  {
    id: 3,
    title: 'Fashion Lookbook',
    description: 'A curated lookbook showcasing your clothing line in a stylish video montage.',
    price: 180.0,
    image: 'assets/img/package3.png'
  },
  {
    id: 4,
    title: 'Entrepreneur Q&A',
    description: 'A live Q&A session discussing your product’s story and value for aspiring entrepreneurs.',
    price: 250.0,
    image: 'assets/img/package2.png'
  }
];

// List of influencers available on the platform. Users can choose any of these
// creators when selecting a package.
const influencersList = [
  'Sarah Thompson',
  'James Nguyen',
  'Aisha Patel',
  'Michael Kim'
];

// Helper functions to get and save cart data from localStorage
function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Add a package with a selected influencer to the cart; if the same
// combination exists, increment quantity. Each entry in the cart stores
// the package id, chosen influencer and quantity.
function addToCart(id, influencer) {
  let cart = getCart();
  const index = cart.findIndex(item => item.id === id && item.influencer === influencer);
  if (index === -1) {
    cart.push({ id: id, influencer: influencer, qty: 1 });
  } else {
    cart[index].qty += 1;
  }
  saveCart(cart);
  alert('Package added to bookings.');
}

// Render packages on the marketplace page. Each card includes a
// dropdown to select an influencer and an add button.
function renderBooks() {
  const list = document.getElementById('book-list');
  if (!list) return;
  list.innerHTML = '';
  packages.forEach(pkg => {
    const card = document.createElement('div');
    card.className = 'book-card';
    // Build a dropdown of influencers
    const selectOptions = influencersList
      .map(name => `<option value="${name}">${name}</option>`) 
      .join('');
    const selectId = `select-${pkg.id}`;
    card.innerHTML = `
      <img src="${pkg.image}" alt="${pkg.title}">
      <h3>${pkg.title}</h3>
      <p>${pkg.description}</p>
      <p><strong>$${pkg.price.toFixed(2)}</strong></p>
      <label for="${selectId}">Choose Influencer:</label>
      <select id="${selectId}" class="influencer-select">${selectOptions}</select>
      <button onclick="addToCart(${pkg.id}, document.getElementById('${selectId}').value)">Add to Booking</button>
    `;
    list.appendChild(card);
  });
}

// Render the cart/bookings on the booking page.
// Each row shows the package title and chosen influencer.
function renderCart() {
  const itemsContainer = document.getElementById('cart-items');
  const totalEl = document.getElementById('total');
  if (!itemsContainer || !totalEl) return;
  const cart = getCart();
  if (cart.length === 0) {
    itemsContainer.innerHTML = '<p>Your bookings list is empty.</p>';
    totalEl.textContent = '$0.00';
    return;
  }
  let html = '<table class="cart-table">';
  html += '<tr><th>Package</th><th>Influencer</th><th>Qty</th><th>Price</th><th>Subtotal</th><th></th></tr>';
  let total = 0;
  cart.forEach((item, i) => {
    const pkg = packages.find(p => p.id === item.id);
    if (!pkg) return;
    const subtotal = pkg.price * item.qty;
    total += subtotal;
    html += `<tr>
      <td>${pkg.title}</td>
      <td>${item.influencer}</td>
      <td><input type="number" min="1" value="${item.qty}" onchange="updateQty(${i}, this.value)"></td>
      <td>$${pkg.price.toFixed(2)}</td>
      <td>$${subtotal.toFixed(2)}</td>
      <td><button onclick="removeItem(${i})">Remove</button></td>
    </tr>`;
  });
  html += '</table>';
  itemsContainer.innerHTML = html;
  totalEl.textContent = '$' + total.toFixed(2);
}

function updateQty(index, qty) {
  qty = parseInt(qty);
  if (isNaN(qty) || qty < 1) return;
  const cart = getCart();
  cart[index].qty = qty;
  saveCart(cart);
  renderCart();
}

function removeItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
}

// Generate a simple invoice in a new window
function generateInvoice() {
  const cart = getCart();
  if (cart.length === 0) {
    alert('You have no bookings.');
    return;
  }
  let invoiceWindow = window.open('', '_blank');
  invoiceWindow.document.write('<html><head><title>Invoice</title>');
  invoiceWindow.document.write('<style>body{font-family:Arial,sans-serif;padding:20px;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #ccc;padding:8px;text-align:left;}th{background:#f0f0f0;}</style>');
  invoiceWindow.document.write('</head><body>');
  invoiceWindow.document.write('<h2>InfluenceNet Booking Invoice</h2>');
  invoiceWindow.document.write('<table><tr><th>Package</th><th>Influencer</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr>');
  let total = 0;
  cart.forEach(item => {
    const pkg = packages.find(p => p.id === item.id);
    const subtotal = pkg.price * item.qty;
    total += subtotal;
    invoiceWindow.document.write(`<tr><td>${pkg.title}</td><td>${item.influencer}</td><td>${item.qty}</td><td>$${pkg.price.toFixed(2)}</td><td>$${subtotal.toFixed(2)}</td></tr>`);
  });
  invoiceWindow.document.write(`<tr><td colspan="4"><strong>Total</strong></td><td><strong>$${total.toFixed(2)}</strong></td></tr>`);
  invoiceWindow.document.write('</table>');
  invoiceWindow.document.write('<p>Thank you for choosing InfluenceNet. Your influencer will contact you soon to finalise details.</p>');
  invoiceWindow.document.write('</body></html>');
  invoiceWindow.document.close();
  invoiceWindow.focus();
  // Clear cart after invoice generation
  localStorage.removeItem('cart');
}

// Contact form handler: display a confirmation message
function submitContactForm(event) {
  event.preventDefault();
  const response = document.getElementById('contact-response');
  if (response) {
    response.style.display = 'block';
  }
  // Optionally clear form fields
  event.target.reset();
}

// Scroll reveal animations: use IntersectionObserver to reveal elements
// with the class 'reveal' when they come into view. This adds the
// 'active' class which triggers CSS transitions defined in style.css.
document.addEventListener('DOMContentLoaded', () => {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // Parallax scroll effect for floating patterns in the hero
  const patternVert = document.querySelector('.pattern-vert');
  const patternCorner = document.querySelector('.pattern-corner');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    // Move the vertical pattern down at a slower rate than the scroll
    if (patternVert) {
      patternVert.style.transform = `translateY(${scrollY * 0.15}px)`;
    }
    // Move the corner pattern up slightly as you scroll down
    if (patternCorner) {
      patternCorner.style.transform = `translateY(${scrollY * -0.1}px)`;
    }
  });
});