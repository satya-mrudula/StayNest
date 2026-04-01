const STORAGE_USERS = 'stayNestUsers';
const STORAGE_SESSION = 'stayNestSession';
const STORAGE_WISHLIST = 'stayNestWishlist';
const STORAGE_BOOKINGS = 'stayNestBookings';

const listings = [
  {
    id: 1,
    title: 'Sunlit 2BHK in Vizag',
    price: 2500,
    location: 'Vizag, Andhra Pradesh',
    rating: 4.8,
    category: 'apartment',
    images: ['static/images/property-1.svg', 'static/images/property-2.svg', 'static/images/property-3.svg'],
    description: 'A bright, airy home with modern finishes, rooftop access, and easy access to beach cafes.',
    amenities: ['WiFi', 'AC', 'Parking', 'Kitchen', 'Breakfast'],
    reviews: [
      { name: 'Priya', rating: 4.9, comment: 'Loved the open living area and beach feel.' },
      { name: 'Rahul', rating: 4.7, comment: 'Great location and very clean rooms.' }
    ]
  },
  {
    id: 2,
    title: 'Luxury villa with pool',
    price: 7500,
    location: 'Goa Beachside',
    rating: 4.9,
    category: 'villa',
    images: ['static/images/property-2.svg', 'static/images/property-4.svg', 'static/images/property-5.svg'],
    description: 'A premium villa with private pool, garden terrace, and concierge-level comfort for the perfect getaway.',
    amenities: ['WiFi', 'Private pool', 'Parking', 'Gym', 'Sea view'],
    reviews: [
      { name: 'Nisha', rating: 5.0, comment: 'Perfect luxury retreat with fantastic service.' },
      { name: 'Karan', rating: 4.8, comment: 'Best vacation home I have stayed in.' }
    ]
  },
  {
    id: 3,
    title: 'Cozy budget studio',
    price: 1800,
    location: 'Pune city center',
    rating: 4.5,
    category: 'apartment',
    images: ['static/images/property-3.svg', 'static/images/property-1.svg', 'static/images/property-4.svg'],
    description: 'Comfortable studio near transit, cafes, and city markets—smart for fast trips and business stays.',
    amenities: ['WiFi', 'AC', 'Self check-in', 'Kitchen'],
    reviews: [
      { name: 'Sneha', rating: 4.6, comment: 'Cozy spot and budget-friendly.' },
      { name: 'Manav', rating: 4.4, comment: 'Clean studio close to all transit.' }
    ]
  },
  {
    id: 4,
    title: 'Skyline penthouse',
    price: 9900,
    location: 'Mumbai, Bandra',
    rating: 4.9,
    category: 'luxury',
    images: ['static/images/property-5.svg', 'static/images/property-1.svg', 'static/images/property-2.svg'],
    description: 'A polished penthouse with sweeping city views, marble interiors, and curated hospitality details.',
    amenities: ['WiFi', 'AC', 'Parking', 'Elevator', '24/7 host'],
    reviews: [
      { name: 'Ananya', rating: 4.9, comment: 'Incredible view and premium comfort.' },
      { name: 'Vikram', rating: 5.0, comment: 'Felt like a real luxury staycation.' }
    ]
  }
];

function getUsers() {
  return JSON.parse(localStorage.getItem(STORAGE_USERS) || '[]');
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
}

function getSession() {
  return JSON.parse(localStorage.getItem(STORAGE_SESSION) || 'null');
}

function setSession(user) {
  localStorage.setItem(STORAGE_SESSION, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(STORAGE_SESSION);
}

function getWishlist(email) {
  return JSON.parse(localStorage.getItem(`${STORAGE_WISHLIST}_${email}`) || '[]');
}

function saveWishlist(email, wishlist) {
  localStorage.setItem(`${STORAGE_WISHLIST}_${email}`, JSON.stringify(wishlist));
}

function getBookings(email) {
  return JSON.parse(localStorage.getItem(`${STORAGE_BOOKINGS}_${email}`) || '[]');
}

function saveBookings(email, bookings) {
  localStorage.setItem(`${STORAGE_BOOKINGS}_${email}`, JSON.stringify(bookings));
}

function formatPrice(value) {
  return `₹${value.toLocaleString()}`;
}

function isFirebaseConfigured() {
  return window.firebaseConfig && window.firebaseConfig.apiKey && window.firebaseConfig.apiKey !== 'YOUR_API_KEY_HERE';
}

function initFirebase() {
  if (window.firebase && isFirebaseConfigured()) {
    try {
      firebase.initializeApp(window.firebaseConfig);
    } catch (error) {
      console.warn('Firebase initialization skipped.', error);
    }
  }
}

function loginUser(email, password) {
  const normalized = email.trim().toLowerCase();
  if (isFirebaseConfigured() && window.firebase && firebase.auth) {
    return firebase.auth().signInWithEmailAndPassword(normalized, password)
      .then(result => {
        const name = result.user.displayName || normalized.split('@')[0];
        const user = { name, email: normalized };
        const users = getUsers();
        if (!users.some(u => u.email === normalized)) {
          users.push({ name, email: normalized, password: '' });
          saveUsers(users);
        }
        setSession(user);
        return user;
      });
  }

  return new Promise((resolve, reject) => {
    const users = getUsers();
    const user = users.find(u => u.email === normalized && u.password === password);
    if (!user) {
      reject(new Error('Email and password do not match.'));
      return;
    }
    const session = { name: user.name, email: user.email };
    setSession(session);
    resolve(session);
  });
}

function registerUser(name, email, password) {
  const normalized = email.trim().toLowerCase();
  if (isFirebaseConfigured() && window.firebase && firebase.auth) {
    return firebase.auth().createUserWithEmailAndPassword(normalized, password)
      .then(result => result.user.updateProfile({ displayName: name }))
      .then(() => {
        const user = { name, email: normalized };
        const users = getUsers();
        users.push({ name, email: normalized, password: '' });
        saveUsers(users);
        setSession(user);
        return user;
      });
  }

  return new Promise((resolve, reject) => {
    const users = getUsers();
    if (users.some(u => u.email === normalized)) {
      reject(new Error('An account already exists with this email.'));
      return;
    }
    users.push({ name, email: normalized, password });
    saveUsers(users);
    const session = { name, email: normalized };
    setSession(session);
    resolve(session);
  });
}

function toggleWishlist(propertyId) {
  const session = getSession();
  if (!session) return;
  const wishlist = getWishlist(session.email);
  const index = wishlist.indexOf(propertyId);
  if (index !== -1) {
    wishlist.splice(index, 1);
  } else {
    wishlist.push(propertyId);
  }
  saveWishlist(session.email, wishlist);
}

function updateNavStatus() {
  const authButton = document.getElementById('authButton');
  const wishlistButton = document.getElementById('wishlistButton');
  const session = getSession();

  if (authButton) {
    authButton.textContent = session ? 'Dashboard' : 'Login';
    authButton.onclick = () => {
      location.href = session ? 'dashboard.html' : 'login.html';
    };
  }

  if (wishlistButton) {
    wishlistButton.classList.toggle('hidden', !session);
    wishlistButton.onclick = () => {
      if (!session) {
        location.href = 'login.html';
        return;
      }
      location.href = 'dashboard.html#wishlist';
    };
  }
}

function getActiveCategory() {
  const filterButtons = document.querySelectorAll('.filter-pill');
  const active = Array.from(filterButtons).find(btn => btn.classList.contains('active'));
  return active?.dataset.filter || 'all';
}

function createCard(item) {
  const session = getSession();
  const saved = session ? getWishlist(session.email).includes(item.id) : false;
  const typeLabel = item.category === 'apartment' ? 'Apartment' : item.category.charAt(0).toUpperCase() + item.category.slice(1);
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <div class="card-top">
      <button class="wishlist-icon ${saved ? 'active' : ''}" data-wish="${item.id}" aria-label="Toggle wishlist">${saved ? '♥' : '♡'}</button>
    </div>
    <img src="${item.images[0]}" alt="${item.title}" />
    <div class="card-content">
      <div class="price-row">
        <strong>${formatPrice(item.price)} / night</strong>
      </div>
      <div class="location-row">
        <span>${item.location}</span>
        <span>${item.rating} ⭐</span>
      </div>
      <span class="property-chip">${typeLabel}</span>
      <h3>${item.title}</h3>
      <a href="property.html?id=${item.id}">View details</a>
    </div>
  `;
  return card;
}

function renderListings(data) {
  const listingsContainer = document.getElementById('listingsContainer');
  if (!listingsContainer) return;
  listingsContainer.innerHTML = '';
  if (data.length === 0) {
    listingsContainer.innerHTML = `
      <div class="card" style="padding:60px; text-align:center; background:#fff;">
        <h3>No properties found 😔</h3>
        <p style="color: var(--muted); margin-top: 12px;">Try changing the filters or search for another location.</p>
      </div>
    `;
    return;
  }
  data.forEach(item => listingsContainer.appendChild(createCard(item)));
}

function filterData() {
  const searchInput = document.getElementById('searchInput');
  const query = searchInput?.value.trim().toLowerCase() || '';
  const category = getActiveCategory();
  const minPrice = Number(document.getElementById('minPriceInput')?.value || 0);
  const maxPrice = Number(document.getElementById('maxPriceInput')?.value || 999999);
  const minRating = Number(document.getElementById('ratingSelect')?.value || 0);

  return listings.filter(item => {
    const matchesCategory = category === 'all' || item.category === category;
    const matchesQuery = query === '' || item.location.toLowerCase().includes(query) || item.title.toLowerCase().includes(query);
    const matchesPrice = item.price >= minPrice && item.price <= maxPrice;
    const matchesRating = item.rating >= minRating;
    return matchesCategory && matchesQuery && matchesPrice && matchesRating;
  });
}

function initHomePage() {
  initFirebase();
  updateNavStatus();

  const filterButtons = document.querySelectorAll('.filter-pill');
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      renderListings(filterData());
    });
  });

  [document.getElementById('minPriceInput'), document.getElementById('maxPriceInput')].forEach(input => {
    if (input) input.addEventListener('input', () => renderListings(filterData()));
  });

  const ratingSelect = document.getElementById('ratingSelect');
  if (ratingSelect) ratingSelect.addEventListener('change', () => renderListings(filterData()));

  const searchButton = document.getElementById('searchButton');
  const searchInput = document.getElementById('searchInput');
  if (searchButton && searchInput) {
    searchButton.addEventListener('click', () => renderListings(filterData()));
    searchInput.addEventListener('keyup', event => {
      if (event.key === 'Enter') renderListings(filterData());
    });
  }

  const toggleMapBtn = document.getElementById('toggleMapBtn');
  const mapSection = document.getElementById('mapSection');
  if (toggleMapBtn && mapSection) {
    toggleMapBtn.addEventListener('click', () => {
      const hidden = mapSection.classList.toggle('hidden');
      toggleMapBtn.textContent = hidden ? 'Show map view' : 'Hide map view';
    });
  }

  const listingsContainer = document.getElementById('listingsContainer');
  if (listingsContainer) {
    listingsContainer.addEventListener('click', event => {
      const target = event.target.closest('[data-wish]');
      if (!target) return;
      const propertyId = Number(target.dataset.wish);
      const session = getSession();
      if (!session) {
        location.href = 'login.html';
        return;
      }
      toggleWishlist(propertyId);
      renderListings(filterData());
    });
  }

  setTimeout(() => renderListings(filterData()), 600);
}

function initLoginPage() {
  initFirebase();
  updateNavStatus();

  const session = getSession();
  if (session) {
    location.href = 'dashboard.html';
    return;
  }

  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;

  loginForm.addEventListener('submit', event => {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    loginUser(email, password)
      .then(() => location.href = 'dashboard.html')
      .catch(error => alert(error.message || 'Login failed.'));
  });
}

function initSignupPage() {
  initFirebase();
  updateNavStatus();

  const session = getSession();
  if (session) {
    location.href = 'dashboard.html';
    return;
  }

  const signupForm = document.getElementById('signupForm');
  if (!signupForm) return;

  signupForm.addEventListener('submit', event => {
    event.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    registerUser(name, email, password)
      .then(() => location.href = 'dashboard.html')
      .catch(error => alert(error.message || 'Signup failed.'));
  });
}

function initDashboardPage() {
  initFirebase();
  updateNavStatus();

  const session = getSession();
  if (!session) {
    location.href = 'login.html';
    return;
  }

  const profileName = document.getElementById('profileName');
  const profileEmail = document.getElementById('profileEmail');
  if (profileName) profileName.textContent = session.name;
  if (profileEmail) profileEmail.textContent = session.email;

  const bookings = getBookings(session.email);
  const wishlist = getWishlist(session.email);

  const bookingsCount = document.getElementById('bookingsCount');
  const wishlistCount = document.getElementById('wishlistCount');
  if (bookingsCount) bookingsCount.textContent = bookings.length;
  if (wishlistCount) wishlistCount.textContent = wishlist.length;

  const bookingsList = document.getElementById('bookingsList');
  const wishlistList = document.getElementById('wishlistList');

  if (bookingsList) {
    bookingsList.innerHTML = bookings.length === 0
      ? '<p class="empty-state">No bookings yet. Book a stay to see it here.</p>'
      : bookings.map(booking => `
        <div class="booking-card">
          <h4>${booking.title}</h4>
          <div class="booking-meta"><span>${booking.location}</span><span>${booking.nights} nights</span></div>
          <p>${booking.checkIn} → ${booking.checkOut}</p>
          <div class="booking-meta"><span>Total</span><strong>₹${booking.total.toLocaleString()}</strong></div>
        </div>
      `).join('');
  }

  if (wishlistList) {
    wishlistList.innerHTML = wishlist.length === 0
      ? '<p class="empty-state">Your saved stay list is empty.</p>'
      : wishlist.map(id => {
        const property = listings.find(item => item.id === id);
        if (!property) return '';
        return `
          <div class="wishlist-card-item">
            <h4>${property.title}</h4>
            <div class="booking-meta"><span>${property.location}</span><span>${property.rating} ⭐</span></div>
            <p>${formatPrice(property.price)} / night</p>
            <div class="booking-meta">
              <a href="property.html?id=${property.id}">View property</a>
              <button class="ghost-btn remove-wishlist" data-remove="${property.id}">Remove</button>
            </div>
          </div>
        `;
      }).join('');

    wishlistList.addEventListener('click', event => {
      const target = event.target.closest('[data-remove]');
      if (!target) return;
      const propertyId = Number(target.dataset.remove);
      const updated = getWishlist(session.email).filter(id => id !== propertyId);
      saveWishlist(session.email, updated);
      initDashboardPage();
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearSession();
      location.href = 'login.html';
    });
  }

  const dashboardHome = document.getElementById('dashboardHome');
  if (dashboardHome) {
    dashboardHome.addEventListener('click', () => location.href = 'index.html');
  }
}

function loadPropertyDetails() {
  initFirebase();
  updateNavStatus();

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id'));
  const property = listings.find(item => item.id === id);
  if (!property) {
    document.body.innerHTML = '<div style="padding:80px; text-align:center;"><h1>Property not found</h1><p>Return to the homepage to choose another stay.</p></div>';
    return;
  }

  document.getElementById('heroImage').src = property.images[0];
  document.getElementById('propertyTitle').textContent = property.title;
  document.getElementById('propertyLocation').textContent = property.location;
  document.getElementById('propertyRating').textContent = property.rating.toFixed(1);
  document.getElementById('propertyPrice').textContent = `₹${property.price.toLocaleString()}`;
  document.getElementById('propertyDescription').textContent = property.description;

  const galleryRow = document.getElementById('galleryRow');
  galleryRow.innerHTML = '';
  property.images.forEach(src => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = property.title;
    img.addEventListener('click', () => document.getElementById('heroImage').src = src);
    galleryRow.appendChild(img);
  });

  const amenitiesList = document.getElementById('amenitiesList');
  amenitiesList.innerHTML = property.amenities.map(amenity => `<li>• ${amenity}</li>`).join('');

  const reviewsList = document.getElementById('reviewsList');
  reviewsList.innerHTML = property.reviews.map(review => `
    <div class="review-item">
      <div class="review-meta">
        <strong>${review.name}</strong>
        <span>${review.rating} ⭐</span>
      </div>
      <p>${review.comment}</p>
    </div>
  `).join('');

  const mapFrame = document.getElementById('propertyMap');
  if (mapFrame) {
    mapFrame.src = `https://maps.google.com/maps?q=${encodeURIComponent(property.location)}&t=&z=12&ie=UTF8&iwloc=&output=embed`;
  }

  const checkIn = document.getElementById('checkIn');
  const checkOut = document.getElementById('checkOut');
  const nightlyRate = document.getElementById('nightlyRate');
  const serviceFee = document.getElementById('serviceFee');
  const taxAmount = document.getElementById('taxAmount');
  const totalAmount = document.getElementById('totalAmount');

  function updateTotal() {
    const start = new Date(checkIn.value);
    const end = new Date(checkOut.value);
    const valid = checkIn.value && checkOut.value && end > start;
    if (!valid) {
      nightlyRate.textContent = '₹0';
      serviceFee.textContent = '₹0';
      taxAmount.textContent = '₹0';
      totalAmount.textContent = '₹0';
      return;
    }

    const nights = Math.round((end - start) / (1000 * 60 * 60 * 24));
    const baseTotal = nights * property.price;
    const fee = Math.max(250, Math.round(baseTotal * 0.08));
    const tax = Math.max(150, Math.round(baseTotal * 0.05));
    const total = baseTotal + fee + tax;

    nightlyRate.textContent = `₹${baseTotal.toLocaleString()}`;
    serviceFee.textContent = `₹${fee.toLocaleString()}`;
    taxAmount.textContent = `₹${tax.toLocaleString()}`;
    totalAmount.textContent = `₹${total.toLocaleString()}`;
  }

  if (checkIn && checkOut) {
    checkIn.addEventListener('change', updateTotal);
    checkOut.addEventListener('change', updateTotal);
  }

  const propertyWishlistBtn = document.getElementById('propertyWishlistBtn');
  if (propertyWishlistBtn) {
    function refreshWishlistButton() {
      const session = getSession();
      const saved = session ? getWishlist(session.email).includes(property.id) : false;
      propertyWishlistBtn.textContent = saved ? 'Remove from wishlist' : 'Save to wishlist';
      propertyWishlistBtn.classList.toggle('active', saved);
    }

    propertyWishlistBtn.addEventListener('click', () => {
      const session = getSession();
      if (!session) {
        location.href = 'login.html';
        return;
      }
      toggleWishlist(property.id);
      refreshWishlistButton();
    });

    refreshWishlistButton();
  }

  const bookNowBtn = document.getElementById('bookNowBtn');
  if (bookNowBtn) {
    bookNowBtn.addEventListener('click', () => {
      const session = getSession();
      if (!session) {
        location.href = 'login.html';
        return;
      }

      const start = new Date(checkIn.value);
      const end = new Date(checkOut.value);
      if (!checkIn.value || !checkOut.value || end <= start) {
        alert('Select valid dates first.');
        return;
      }

      const nights = Math.round((end - start) / (1000 * 60 * 60 * 24));
      const baseTotal = nights * property.price;
      const fee = Math.max(250, Math.round(baseTotal * 0.08));
      const tax = Math.max(150, Math.round(baseTotal * 0.05));
      const total = baseTotal + fee + tax;

      const bookings = getBookings(session.email);
      bookings.push({
        id: Date.now(),
        propertyId: property.id,
        title: property.title,
        location: property.location,
        checkIn: checkIn.value,
        checkOut: checkOut.value,
        nights,
        total,
        image: property.images[0],
      });
      saveBookings(session.email, bookings);

      alert('Booking confirmed! Redirecting to your dashboard.');
      location.href = 'dashboard.html';
    });
  }
}

function initDashboardPage() {
  initFirebase();
  updateNavStatus();

  const session = getSession();
  if (!session) {
    location.href = 'login.html';
    return;
  }

  const profileName = document.getElementById('profileName');
  const profileEmail = document.getElementById('profileEmail');
  if (profileName) profileName.textContent = session.name;
  if (profileEmail) profileEmail.textContent = session.email;

  const bookings = getBookings(session.email);
  const wishlist = getWishlist(session.email);

  const bookingsCount = document.getElementById('bookingsCount');
  const wishlistCount = document.getElementById('wishlistCount');
  if (bookingsCount) bookingsCount.textContent = bookings.length;
  if (wishlistCount) wishlistCount.textContent = wishlist.length;

  const bookingsList = document.getElementById('bookingsList');
  const wishlistList = document.getElementById('wishlistList');

  if (bookingsList) {
    bookingsList.innerHTML = bookings.length === 0
      ? '<p class="empty-state">No bookings yet. Book a stay to see it here.</p>'
      : bookings.map(booking => `
        <div class="booking-card">
          <h4>${booking.title}</h4>
          <div class="booking-meta"><span>${booking.location}</span><span>${booking.nights} nights</span></div>
          <p>${booking.checkIn} → ${booking.checkOut}</p>
          <div class="booking-meta"><span>Total</span><strong>₹${booking.total.toLocaleString()}</strong></div>
        </div>
      `).join('');
  }

  if (wishlistList) {
    wishlistList.innerHTML = wishlist.length === 0
      ? '<p class="empty-state">Your saved stay list is empty.</p>'
      : wishlist.map(id => {
        const property = listings.find(item => item.id === id);
        if (!property) return '';
        return `
          <div class="wishlist-card-item">
            <h4>${property.title}</h4>
            <div class="booking-meta"><span>${property.location}</span><span>${property.rating} ⭐</span></div>
            <p>${formatPrice(property.price)} / night</p>
            <div class="booking-meta">
              <a href="property.html?id=${property.id}">View property</a>
              <button class="ghost-btn remove-wishlist" data-remove="${property.id}">Remove</button>
            </div>
          </div>
        `;
      }).join('');

    wishlistList.addEventListener('click', event => {
      const target = event.target.closest('[data-remove]');
      if (!target) return;
      const propertyId = Number(target.dataset.remove);
      const updated = getWishlist(session.email).filter(id => id !== propertyId);
      saveWishlist(session.email, updated);
      initDashboardPage();
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearSession();
      location.href = 'login.html';
    });
  }

  const dashboardHome = document.getElementById('dashboardHome');
  if (dashboardHome) {
    dashboardHome.addEventListener('click', () => location.href = 'index.html');
  }
}

function loadPropertyDetails() {
  initFirebase();
  updateNavStatus();

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id'));
  const property = listings.find(item => item.id === id);
  if (!property) {
    document.body.innerHTML = '<div style="padding:80px; text-align:center;"><h1>Property not found</h1><p>Return to the homepage to choose another stay.</p></div>';
    return;
  }

  document.getElementById('heroImage').src = property.images[0];
  document.getElementById('propertyTitle').textContent = property.title;
  document.getElementById('propertyLocation').textContent = property.location;
  document.getElementById('propertyRating').textContent = property.rating.toFixed(1);
  document.getElementById('propertyPrice').textContent = `₹${property.price.toLocaleString()}`;
  document.getElementById('propertyDescription').textContent = property.description;

  const galleryRow = document.getElementById('galleryRow');
  galleryRow.innerHTML = '';
  property.images.forEach(src => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = property.title;
    img.addEventListener('click', () => document.getElementById('heroImage').src = src);
    galleryRow.appendChild(img);
  });

  const amenitiesList = document.getElementById('amenitiesList');
  amenitiesList.innerHTML = property.amenities.map(amenity => `<li>• ${amenity}</li>`).join('');

  const reviewsList = document.getElementById('reviewsList');
  reviewsList.innerHTML = property.reviews.map(review => `
    <div class="review-item">
      <div class="review-meta">
        <strong>${review.name}</strong>
        <span>${review.rating} ⭐</span>
      </div>
      <p>${review.comment}</p>
    </div>
  `).join('');

  const mapFrame = document.getElementById('propertyMap');
  if (mapFrame) {
    mapFrame.src = `https://maps.google.com/maps?q=${encodeURIComponent(property.location)}&t=&z=12&ie=UTF8&iwloc=&output=embed`;
  }

  const checkIn = document.getElementById('checkIn');
  const checkOut = document.getElementById('checkOut');
  const nightlyRate = document.getElementById('nightlyRate');
  const serviceFee = document.getElementById('serviceFee');
  const taxAmount = document.getElementById('taxAmount');
  const totalAmount = document.getElementById('totalAmount');

  function updateTotal() {
    const start = new Date(checkIn.value);
    const end = new Date(checkOut.value);
    const valid = checkIn.value && checkOut.value && end > start;
    if (!valid) {
      nightlyRate.textContent = '₹0';
      serviceFee.textContent = '₹0';
      taxAmount.textContent = '₹0';
      totalAmount.textContent = '₹0';
      return;
    }

    const nights = Math.round((end - start) / (1000 * 60 * 60 * 24));
    const baseTotal = nights * property.price;
    const fee = Math.max(250, Math.round(baseTotal * 0.08));
    const tax = Math.max(150, Math.round(baseTotal * 0.05));
    const total = baseTotal + fee + tax;

    nightlyRate.textContent = `₹${baseTotal.toLocaleString()}`;
    serviceFee.textContent = `₹${fee.toLocaleString()}`;
    taxAmount.textContent = `₹${tax.toLocaleString()}`;
    totalAmount.textContent = `₹${total.toLocaleString()}`;
  }

  if (checkIn && checkOut) {
    checkIn.addEventListener('change', updateTotal);
    checkOut.addEventListener('change', updateTotal);
  }

  const propertyWishlistBtn = document.getElementById('propertyWishlistBtn');
  if (propertyWishlistBtn) {
    function refreshWishlistButton() {
      const session = getSession();
      const saved = session ? getWishlist(session.email).includes(property.id) : false;
      propertyWishlistBtn.textContent = saved ? 'Remove from wishlist' : 'Save to wishlist';
      propertyWishlistBtn.classList.toggle('active', saved);
    }

    propertyWishlistBtn.addEventListener('click', () => {
      const session = getSession();
      if (!session) {
        location.href = 'login.html';
        return;
      }
      toggleWishlist(property.id);
      refreshWishlistButton();
    });

    refreshWishlistButton();
  }

  const bookNowBtn = document.getElementById('bookNowBtn');
  if (bookNowBtn) {
    bookNowBtn.addEventListener('click', () => {
      const session = getSession();
      if (!session) {
        location.href = 'login.html';
        return;
      }

      const start = new Date(checkIn.value);
      const end = new Date(checkOut.value);
      if (!checkIn.value || !checkOut.value || end <= start) {
        alert('Select valid dates first.');
        return;
      }

      const nights = Math.round((end - start) / (1000 * 60 * 60 * 24));
      const baseTotal = nights * property.price;
      const fee = Math.max(250, Math.round(baseTotal * 0.08));
      const tax = Math.max(150, Math.round(baseTotal * 0.05));
      const total = baseTotal + fee + tax;

      const bookings = getBookings(session.email);
      bookings.push({
        id: Date.now(),
        propertyId: property.id,
        title: property.title,
        location: property.location,
        checkIn: checkIn.value,
        checkOut: checkOut.value,
        nights,
        total,
        image: property.images[0],
      });
      saveBookings(session.email, bookings);

      alert('Booking confirmed! Redirecting to your dashboard.');
      location.href = 'dashboard.html';
    });
  }
}

function initDashboardPage() {
  initFirebase();
  updateNavStatus();

  const session = getSession();
  if (!session) {
    location.href = 'login.html';
    return;
  }

  const profileName = document.getElementById('profileName');
  const profileEmail = document.getElementById('profileEmail');
  if (profileName) profileName.textContent = session.name;
  if (profileEmail) profileEmail.textContent = session.email;

  const bookings = getBookings(session.email);
  const wishlist = getWishlist(session.email);

  const bookingsCount = document.getElementById('bookingsCount');
  const wishlistCount = document.getElementById('wishlistCount');
  if (bookingsCount) bookingsCount.textContent = bookings.length;
  if (wishlistCount) wishlistCount.textContent = wishlist.length;

  const bookingsList = document.getElementById('bookingsList');
  const wishlistList = document.getElementById('wishlistList');

  if (bookingsList) {
    bookingsList.innerHTML = bookings.length === 0
      ? '<p class="empty-state">No bookings yet. Book a stay to see it here.</p>'
      : bookings.map(booking => `
        <div class="booking-card">
          <h4>${booking.title}</h4>
          <div class="booking-meta"><span>${booking.location}</span><span>${booking.nights} nights</span></div>
          <p>${booking.checkIn} → ${booking.checkOut}</p>
          <div class="booking-meta"><span>Total</span><strong>₹${booking.total.toLocaleString()}</strong></div>
        </div>
      `).join('');
  }

  if (wishlistList) {
    wishlistList.innerHTML = wishlist.length === 0
      ? '<p class="empty-state">Your saved stay list is empty.</p>'
      : wishlist.map(id => {
        const property = listings.find(item => item.id === id);
        if (!property) return '';
        return `
          <div class="wishlist-card-item">
            <h4>${property.title}</h4>
            <div class="booking-meta"><span>${property.location}</span><span>${property.rating} ⭐</span></div>
            <p>${formatPrice(property.price)} / night</p>
            <div class="booking-meta">
              <a href="property.html?id=${property.id}">View property</a>
              <button class="ghost-btn remove-wishlist" data-remove="${property.id}">Remove</button>
            </div>
          </div>
        `;
      }).join('');

    wishlistList.addEventListener('click', event => {
      const target = event.target.closest('[data-remove]');
      if (!target) return;
      const propertyId = Number(target.dataset.remove);
      const updated = getWishlist(session.email).filter(id => id !== propertyId);
      saveWishlist(session.email, updated);
      initDashboardPage();
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearSession();
      location.href = 'login.html';
    });
  }

  const dashboardHome = document.getElementById('dashboardHome');
  if (dashboardHome) {
    dashboardHome.addEventListener('click', () => location.href = 'index.html');
  }
}

function loadPropertyDetails() {
  initFirebase();
  updateNavStatus();

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id'));
  const property = listings.find(item => item.id === id);
  if (!property) {
    document.body.innerHTML = '<div style="padding:80px; text-align:center;"><h1>Property not found</h1><p>Return to the homepage to choose another stay.</p></div>';
    return;
  }

  document.getElementById('heroImage').src = property.images[0];
  document.getElementById('propertyTitle').textContent = property.title;
  document.getElementById('propertyLocation').textContent = property.location;
  document.getElementById('propertyRating').textContent = property.rating.toFixed(1);
  document.getElementById('propertyPrice').textContent = `₹${property.price.toLocaleString()}`;
  document.getElementById('propertyDescription').textContent = property.description;

  const galleryRow = document.getElementById('galleryRow');
  galleryRow.innerHTML = '';
  property.images.forEach(src => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = property.title;
    img.addEventListener('click', () => document.getElementById('heroImage').src = src);
    galleryRow.appendChild(img);
  });

  const amenitiesList = document.getElementById('amenitiesList');
  amenitiesList.innerHTML = property.amenities.map(amenity => `<li>• ${amenity}</li>`).join('');

  const reviewsList = document.getElementById('reviewsList');
  reviewsList.innerHTML = property.reviews.map(review => `
    <div class="review-item">
      <div class="review-meta">
        <strong>${review.name}</strong>
        <span>${review.rating} ⭐</span>
      </div>
      <p>${review.comment}</p>
    </div>
  `).join('');

  const mapFrame = document.getElementById('propertyMap');
  if (mapFrame) {
    mapFrame.src = `https://maps.google.com/maps?q=${encodeURIComponent(property.location)}&t=&z=12&ie=UTF8&iwloc=&output=embed`;
  }

  const checkIn = document.getElementById('checkIn');
  const checkOut = document.getElementById('checkOut');
  const nightlyRate = document.getElementById('nightlyRate');
  const serviceFee = document.getElementById('serviceFee');
  const taxAmount = document.getElementById('taxAmount');
  const totalAmount = document.getElementById('totalAmount');

  function updateTotal() {
    const start = new Date(checkIn.value);
    const end = new Date(checkOut.value);
    const valid = checkIn.value && checkOut.value && end > start;
    if (!valid) {
      nightlyRate.textContent = '₹0';
      serviceFee.textContent = '₹0';
      taxAmount.textContent = '₹0';
      totalAmount.textContent = '₹0';
      return;
    }

    const nights = Math.round((end - start) / (1000 * 60 * 60 * 24));
    const baseTotal = nights * property.price;
    const fee = Math.max(250, Math.round(baseTotal * 0.08));
    const tax = Math.max(150, Math.round(baseTotal * 0.05));
    const total = baseTotal + fee + tax;

    nightlyRate.textContent = `₹${baseTotal.toLocaleString()}`;
    serviceFee.textContent = `₹${fee.toLocaleString()}`;
    taxAmount.textContent = `₹${tax.toLocaleString()}`;
    totalAmount.textContent = `₹${total.toLocaleString()}`;
  }

  if (checkIn && checkOut) {
    checkIn.addEventListener('change', updateTotal);
    checkOut.addEventListener('change', updateTotal);
  }

  const propertyWishlistBtn = document.getElementById('propertyWishlistBtn');
  if (propertyWishlistBtn) {
    function refreshWishlistButton() {
      const session = getSession();
      const saved = session ? getWishlist(session.email).includes(property.id) : false;
      propertyWishlistBtn.textContent = saved ? 'Remove from wishlist' : 'Save to wishlist';
      propertyWishlistBtn.classList.toggle('active', saved);
    }

    propertyWishlistBtn.addEventListener('click', () => {
      const session = getSession();
      if (!session) {
        location.href = 'login.html';
        return;
      }
      toggleWishlist(property.id);
      refreshWishlistButton();
    });

    refreshWishlistButton();
  }

  const bookNowBtn = document.getElementById('bookNowBtn');
  if (bookNowBtn) {
    bookNowBtn.addEventListener('click', () => {
      const session = getSession();
      if (!session) {
        location.href = 'login.html';
        return;
      }

      const start = new Date(checkIn.value);
      const end = new Date(checkOut.value);
      if (!checkIn.value || !checkOut.value || end <= start) {
        alert('Select valid dates first.');
        return;
      }

      const nights = Math.round((end - start) / (1000 * 60 * 60 * 24));
      const baseTotal = nights * property.price;
      const fee = Math.max(250, Math.round(baseTotal * 0.08));
      const tax = Math.max(150, Math.round(baseTotal * 0.05));
      const total = baseTotal + fee + tax;

      const bookings = getBookings(session.email);
      bookings.push({
        id: Date.now(),
        propertyId: property.id,
        title: property.title,
        location: property.location,
        checkIn: checkIn.value,
        checkOut: checkOut.value,
        nights,
        total,
        image: property.images[0],
      });
      saveBookings(session.email, bookings);

      alert('Booking confirmed! Redirecting to your dashboard.');
      location.href = 'dashboard.html';
    });
  }
}

if (document.getElementById('listingsContainer')) {
  initHomePage();
}

if (document.getElementById('loginForm')) {
  initLoginPage();
}

if (document.getElementById('signupForm')) {
  initSignupPage();
}

if (document.getElementById('bookNowBtn')) {
  loadPropertyDetails();
}

if (document.getElementById('profileName')) {
  initDashboardPage();
}
