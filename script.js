const navButtons = Array.from(document.querySelectorAll('.nav-button'));
const indicator = document.querySelector('.nav-indicator');
const pages = document.querySelectorAll('.page-panel');
const drawer = document.querySelector('.drawer-menu');
const drawerToggle = document.querySelector('.menu-toggle');
const browseView = document.querySelector('.browse-view');
const genreData = ['Fantasy', 'Romance', 'Mystery', 'Science Fiction', 'Adventure', 'Others'];
const genreIcons = {
  Fantasy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 5.1L20 9l-4.2 3.2L16.8 18 12 15.2 7.2 18l1-5.8L4 9l5.8-.9L12 3z"></path></svg>',
  Romance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-6-3.7-6-9a4 4 0 0 1 7-2.4A4 4 0 0 1 18 11c0 5.3-6 9-6 9z"></path></svg>',
  Mystery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16"></path><path d="M7 8V5h10v3"></path><path d="M6 8l1 10h10l1-10"></path><path d="M9 12h6"></path></svg>',
  'Science Fiction': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14"></path><path d="M7 7v10"></path><path d="M17 7v10"></path><path d="M4 17h16"></path><path d="M9 12h6"></path></svg>',
  Adventure: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19l6-14 4 6 6-6"></path><path d="M14 11l6 8"></path></svg>',
  Others: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"></circle><path d="M8 12h8"></path><path d="M12 8v8"></path></svg>'
};
const moodChips = [
  'Feeling Good & Uplifted',
  'Emotional & Deep Stories',
  'Thoughtful & Reflective',
  'Mystery & Curiosity',
  'Fantasy & Escape',
  'Creative & Inspiring',
  'Romance & Soft Emotions',
  'Cozy & Comforting Vibes',
  'Adventure & Action',
  'Thriller & Suspense'
];
const cartItemsContainer = document.querySelector('.cart-items');
const subtotalValue = document.querySelector('[data-subtotal]');
const deliveryFeeValue = document.querySelector('[data-delivery-fee]');
const totalValue = document.querySelector('[data-total]');
const discountRow = document.querySelector('[data-discount-row]');
const discountLabel = document.querySelector('[data-discount-label]');
const discountValue = document.querySelector('[data-discount]');
const couponInput = document.querySelector('#coupon-code');
const couponMessage = document.querySelector('#coupon-message');
const couponForm = document.querySelector('#coupon-form');
const deliveryButtons = document.querySelectorAll('.segmented-control .segment');
const checkoutButton = document.querySelector('.checkout-button');
const checkoutOverlay = document.querySelector('.checkout-overlay');
const overlayClose = document.querySelector('.overlay-close');
const orderHistoryList = document.querySelector('#order-history-list');
const clearHistoryButton = document.querySelector('#clear-history-button');
const drawerLinks = Array.from(document.querySelectorAll('.drawer-link'));
const accountFields = Array.from(document.querySelectorAll('.account-card .info-field input, .account-card .info-field textarea'));
const accountButtons = Array.from(document.querySelectorAll('.account-card .info-action'));
const discoverSearchForm = document.querySelector('#discover-search-form');
const discoverSearchInput = document.querySelector('#discover-search-input');
const discoverSearchResults = document.querySelector('#discover-search-results');
let activePage = 'home';
let appliedCouponRate = 0;
let appliedCouponCode = '';
let selectedMoods = [];
let checkoutPending = false;
let orderHistory = [];

const defaultCartItems = [
  { id: 'book-1', title: 'Starlight Paradox', author: 'E. K. Vale', genre: 'Fantasy', image: 'images/books/fantasy-1.jpg', quantity: 1, price: 14.99 },
  { id: 'book-2', title: 'Moonlit Atlas', author: 'R. Quinn', genre: 'Science Fiction', image: 'images/books/scifi-1.jpg', quantity: 2, price: 11.49 },
  { id: 'book-3', title: 'Whispered Echoes', author: 'L. Ira', genre: 'Mystery', image: 'images/books/mystery-1.jpg', quantity: 1, price: 9.99 }
];

const CART_STORAGE_KEY = 'novelleCartItems';
const ACTIVE_PAGE_KEY = 'novelleActivePage';
const ORDER_HISTORY_KEY = 'novelleOrderHistory';

function loadCartItems() {
  try {
    const storage = localStorage.getItem(CART_STORAGE_KEY);
    return storage ? JSON.parse(storage) : [...defaultCartItems];
  } catch {
    return [...defaultCartItems];
  }
}

function saveCartItems() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  } catch {
    // ignore storage errors
  }
}

function loadOrderHistory() {
  try {
    const stored = localStorage.getItem(ORDER_HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveOrderHistory() {
  try {
    localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(orderHistory));
  } catch {
    // ignore storage errors
  }
}

function formatCurrency(value) {
  return `RM${Number(value).toFixed(2)}`;
}

function generateCartId(book) {
  return `${book.title}-${book.author}`.replace(/\s+/g, '-').toLowerCase();
}

function isBookInCart(book) {
  return cartItems.some((item) => item.title === book.title && item.author === book.author);
}

function addBookToCart(book) {
  if (isBookInCart(book)) return false;
  const item = {
    id: generateCartId(book),
    title: book.title,
    author: book.author,
    genre: book.genre,
    image: book.image,
    quantity: 1,
    price: book.price
  };
  cartItems.push(item);
  saveCartItems();
  renderCart();
  return true;
}

function getNumericPrice(price) {
  if (typeof price === 'number') return price;
  return parseFloat(String(price).replace(/[^0-9.]/g, '')) || 0;
}

function removeCartItemById(id) {
  const index = cartItems.findIndex((item) => item.id === id);
  if (index === -1) return;
  cartItems.splice(index, 1);
  saveCartItems();
  renderCart();
}

let cartItems = loadCartItems();
orderHistory = loadOrderHistory();

const books = [
  // FANTASY
  {
    title: "One Dark Window",
    author: "Rachel Gillig",
    genre: "Fantasy",
    moods: [
      "Fantasy & Escape",
      "Mystery & Curiosity",
      "Thriller & Suspense",
      "Feeling Good & Uplifted"
    ],
    image: "images/books/fantasy-1.jpg",
    price: "RM22.90"
  },
  {
    title: "His Wicked Heart",
    author: "Merrie Destefano",
    genre: "Fantasy",
    moods: [
      "Fantasy & Escape",
      "Emotional & Deep Stories",
      "Creative & Inspiring"
    ],
    image: "images/books/fantasy-2.jpg",
    price: "RM18.90"
  },

  // ROMANCE
  {
    title: "Phantasma",
    author: "Kaylie Smith",
    genre: "Romance",
    moods: [
      "Romance & Soft Emotions",
      "Fantasy & Escape",
      "Feeling Good & Uplifted"
    ],
    image: "images/books/romance-1.jpg",
    price: "RM20.90"
  },
  {
    title: "Bride of Night",
    author: "Merrie Destefano",
    genre: "Romance",
    moods: [
      "Romance & Soft Emotions",
      "Cozy & Comforting Vibes"
    ],
    image: "images/books/romance-2.jpg",
    price: "RM17.90"
  },

  // MYSTERY
  {
    title: "Blood Moon Sanctum",
    author: "Zian Schafer",
    genre: "Mystery",
    moods: [
      "Mystery & Curiosity",
      "Emotional & Deep Stories",
      "Thriller & Suspense"
    ],
    image: "images/books/mystery-1.jpg",
    price: "RM21.90"
  },
  {
    title: "A Mansão Na Colina",
    author: "Agatha Souza",
    genre: "Mystery",
    moods: [
      "Mystery & Curiosity",
      "Thoughtful & Reflective",
      "Thriller & Suspense"
    ],
    image: "images/books/mystery-2.jpg",
    price: "RM19.90"
  },

  // SCIENCE FICTION
  {
    title: "Locklands",
    author: "Robert Jackson Bennett",
    genre: "Science Fiction",
    moods: [
      "Thoughtful & Reflective",
      "Mystery & Curiosity",
      "Creative & Inspiring"
    ],
    image: "images/books/scifi-1.jpg",
    price: "RM23.90"
  },
  {
    title: "Enceladus",
    author: "Brandon Q. Morris",
    genre: "Science Fiction",
    moods: [
      "Thoughtful & Reflective",
      "Adventure & Action",
      "Thriller & Suspense",
      "Creative & Inspiring"
    ],
    image: "images/books/scifi-2.jpg",
    price: "RM22.90"
  },

  // ADVENTURE
  {
    title: "Ash and Ice",
    author: "Mike Anthony",
    genre: "Adventure",
    moods: [
      "Adventure & Action",
      "Fantasy & Escape"
    ],
    image: "images/books/adventure-1.jpg",
    price: "RM19.90"
  },
  {
    title: "Art in the Blood",
    author: "Bonnie Macbird",
    genre: "Adventure",
    moods: [
      "Adventure & Action",
      "Mystery & Curiosity",
      "Thriller & Suspense"
    ],
    image: "images/books/adventure-2.jpg",
    price: "RM20.90"
  }
];

const discover = {
  hiddenGems: [
    {
      title: "His Wicked Heart",
      author: "Merrie Destefano",
      genre: "Fantasy",
      image: "images/books/fantasy-2.jpg",
      price: "RM18.90"
    },
    {
      title: "A Mansão Na Colina",
      author: "Agatha Souza",
      genre: "Mystery",
      image: "images/books/mystery-2.jpg",
      price: "RM19.90"
    },
    {
      title: "Art in the Blood",
      author: "Bonnie Macbird",
      genre: "Adventure",
      image: "images/books/adventure-2.jpg",
      price: "RM20.90"
    }
  ],

  staffPicks: [
    {
      title: "One Dark Window",
      author: "Rachel Gillig",
      genre: "Fantasy",
      image: "images/books/fantasy-1.jpg",
      price: "RM22.90"
    },
    {
      title: "Blood Moon Sanctum",
      author: "Zian Schafer",
      genre: "Mystery",
      image: "images/books/mystery-1.jpg",
      price: "RM21.90"
    },
    {
      title: "Phantasma",
      author: "Kaylie Smith",
      genre: "Romance",
      image: "images/books/romance-1.jpg",
      price: "RM20.90"
    }
  ],

  newReleases: [
    {
      title: "Phantasma",
      author: "Kaylie Smith",
      genre: "Romance",
      image: "images/books/romance-1.jpg",
      price: "RM20.90"
    },
    {
      title: "Enceladus",
      author: "Brandon Q. Morris",
      genre: "Science Fiction",
      image: "images/books/scifi-2.jpg",
      price: "RM22.90"
    },
    {
      title: "One Dark Window",
      author: "Rachel Gillig",
      genre: "Fantasy",
      image: "images/books/fantasy-1.jpg",
      price: "RM22.90"
    }
  ],

  aroundTheWorld: [
    {
      title: "A Mansão Na Colina",
      author: "Agatha Souza",
      genre: "Mystery",
      image: "images/books/mystery-2.jpg",
      price: "RM19.90"
    },
    {
      title: "Art in the Blood",
      author: "Bonnie Macbird",
      genre: "Adventure",
      image: "images/books/adventure-2.jpg",
      price: "RM20.90"
    },
    {
      title: "Locklands",
      author: "Robert Jackson Bennett",
      genre: "Science Fiction",
      image: "images/books/scifi-1.jpg",
      price: "RM23.90"
    }
  ],

  trending: [
    {
      title: "One Dark Window",
      author: "Rachel Gillig",
      genre: "Fantasy",
      image: "images/books/fantasy-1.jpg",
      price: "RM22.90"
    },
    {
      title: "Blood Moon Sanctum",
      author: "Zian Schafer",
      genre: "Mystery",
      image: "images/books/mystery-1.jpg",
      price: "RM21.90"
    },
    {
      title: "Enceladus",
      author: "Brandon Q. Morris",
      genre: "Science Fiction",
      image: "images/books/scifi-2.jpg",
      price: "RM22.90"
    }
  ]
};

function updateIndicator(target) {
  const rect = target.getBoundingClientRect();
  const navListRect = target.closest('.nav-list').getBoundingClientRect();
  indicator.style.width = `${rect.width}px`;
  indicator.style.transform = `translateX(${rect.left - navListRect.left}px) translateY(-50%)`;
}

function setActiveNav(page) {
  activePage = page;
  try {
    localStorage.setItem(ACTIVE_PAGE_KEY, page);
  } catch {
    // ignore storage errors
  }
  if (page === 'browse') {
    renderBrowseIntro();
  }
  // ensure browse panel scrollable state is cleared when leaving browse
  const browsePanel = document.querySelector('.page-panel[data-page="browse"]');
  if (browsePanel && page !== 'browse') browsePanel.classList.remove('scrollable-genre');

  pages.forEach((section) => {
    section.classList.toggle('active', section.dataset.page === page);
  });

  navButtons.forEach((button) => {
    const isCurrent = button.dataset.target === page;
    button.setAttribute('aria-current', isCurrent ? 'page' : 'false');
  });

  const activeButton = navButtons.find((button) => button.dataset.target === page);
  if (activeButton) updateIndicator(activeButton);
  // update document scroll behavior based on newly active page
  setDocumentScrollForPage(page);
}

function setDocumentScrollForPage(page) {
  const browsePanel = document.querySelector('.page-panel[data-page="browse"]');
  const browseGenreActive = browsePanel && browsePanel.classList.contains('scrollable-genre');

  if (page === 'discover' || page === 'account' || page === 'order-history' || page === 'cart' || (page === 'browse' && browseGenreActive)) {
    document.documentElement.style.overflowY = 'auto';
    document.body.style.overflowY = 'auto';
  } else {
    document.documentElement.style.overflowY = 'hidden';
    document.body.style.overflowY = 'hidden';
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }
}

function renderGenreCards() {
  browseView.innerHTML = `
    <div class="genre-panel">
      <h3>Find a Genre</h3>
      <p>Browse story categories with elegant cards to find your perfect tone.</p>
      <div class="genre-grid" role="list">
        ${genreData
          .map(
            (genre) => `
          <article class="genre-card" role="listitem" tabindex="0" data-genre="${genre}">
            <div class="genre-image" aria-hidden="true">${genreIcons[genre] || genreIcons.Others}</div>
            <p class="genre-label">${genre}</p>
          </article>`
          )
          .join('')}
      </div>
    </div>`;
  // allow vertical scrolling for the browse panel when viewing the genre page
  const browsePanel = document.querySelector('.page-panel[data-page="browse"]');
  if (browsePanel) browsePanel.classList.add('scrollable-genre');
  // ensure document scrolling is enabled for genre view
  setDocumentScrollForPage('browse');

  // attach genre card click handlers
  document.querySelectorAll('.genre-card').forEach((card) => {
    card.addEventListener('click', () => {
      const genre = card.dataset.genre;
      if (genre === 'Others') {
        renderBookResults(books);
      } else {
        const filteredBooks = books.filter((book) => book.genre === genre).slice(0, 2);
        renderBookResults(filteredBooks);
      }
    });
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        card.click();
      }
    });
  });
}
function buildDiscoverStoryCard(book) {
  const inCart = isBookInCart(book);
  return `
    <div class="story-card" data-title="${book.title}" data-author="${book.author}" data-genre="${book.genre}" data-image="${book.image}" data-price="${book.price}">
      <div class="story-thumb">
        <img src="${book.image}" alt="${book.title}">
      </div>
      <div class="story-meta">
        <strong>${book.title}</strong>
        <span>${book.author}</span>
        <span>${book.genre}</span>
        <span class="book-price">${book.price}</span>
        <button type="button" class="add-to-cart-button" ${inCart ? 'disabled' : ''}>${inCart ? 'In Cart' : 'Add to Cart'}</button>
      </div>
    </div>`;
}

function attachAddToCartButtons(root = document) {
  root.querySelectorAll('.add-to-cart-button').forEach((button) => {
    if (button.dataset.bound === 'true') return;
    button.dataset.bound = 'true';

    button.addEventListener('click', (event) => {
      const card = event.currentTarget.closest('[data-title][data-author][data-genre][data-image]');
      if (!card) return;

      const book = {
        title: card.dataset.title,
        author: card.dataset.author,
        genre: card.dataset.genre,
        image: card.dataset.image,
        price: card.dataset.price || ''
      };

      const added = addBookToCart(book);
      if (added) {
        event.currentTarget.textContent = 'Added to Cart';
        event.currentTarget.disabled = true;
      } else {
        event.currentTarget.textContent = 'In Cart';
        event.currentTarget.disabled = true;
      }
    });
  });
}

function buildDiscoverSearchCard(book) {
  const inCart = isBookInCart(book);
  return `
    <article class="book-card" data-title="${book.title}" data-author="${book.author}" data-genre="${book.genre}" data-image="${book.image}" data-price="${book.price}">
      <div class="book-thumb">
        <img src="${book.image}" alt="${book.title}" loading="lazy">
      </div>
      <div class="book-meta">
        <h4>${book.title}</h4>
        <span>${book.author}</span>
        <span class="book-genre">${book.genre}</span>
        <span class="book-price">${book.price}</span>
        <button type="button" class="add-to-cart-button" ${inCart ? 'disabled' : ''}>${inCart ? 'In Cart' : 'Add to Cart'}</button>
      </div>
    </article>`;
}

function renderDiscoverSearchResults(query = '') {
  if (!discoverSearchResults) return;

  const trimmedQuery = query.trim().toLowerCase();
  if (!trimmedQuery) {
    discoverSearchResults.innerHTML = '';
    return;
  }

  const matches = books.filter((book) => {
    const haystack = `${book.title} ${book.author} ${book.genre}`.toLowerCase();
    return haystack.includes(trimmedQuery);
  });

  if (!matches.length) {
    discoverSearchResults.innerHTML = `<p class="discover-search-empty">No books found for “${query.trim()}”.</p>`;
    return;
  }

  discoverSearchResults.innerHTML = `
    <div class="discover-search-results__header">
      <h3>Search results</h3>
      <p>${matches.length} book${matches.length === 1 ? '' : 's'} found</p>
    </div>
    <div class="discover-search-grid">
      ${matches.map(buildDiscoverSearchCard).join('')}
    </div>`;

  attachAddToCartButtons(discoverSearchResults);
}

function handleDiscoverSearch(event) {
  event.preventDefault();
  if (!discoverSearchInput) return;
  renderDiscoverSearchResults(discoverSearchInput.value);
}

function renderDiscoverSections() {
  console.log('renderDiscoverSections running', discover);
  const sectionMap = {
    'hidden gems': 'hiddenGems',
    'staff picks': 'staffPicks',
    'trending': 'trending',
    'around the world': 'aroundTheWorld',
    'new releases': 'newReleases'
  };

  document.querySelectorAll('.discover-scroll .category-panel').forEach((panel) => {
    const headingText = panel.querySelector('h3')?.textContent.trim();
    const normalizedHeading = headingText?.toLowerCase().replace(/\s+/g, ' ');
    const key = sectionMap[normalizedHeading];
    const storyList = panel.querySelector('.story-list');

    if (!headingText) {
      console.log('Discover panel missing heading', panel);
      return;
    }
    if (!key) {
      console.log('Discover heading did not match any section:', headingText, normalizedHeading);
      return;
    }
    if (!storyList) {
      console.log('Discover section missing .story-list for heading:', headingText);
      return;
    }

    storyList.innerHTML = discover[key].map(buildDiscoverStoryCard).join('');
  });

  attachAddToCartButtons(document);
}
function renderBookResults(filteredBooks) {
  const booksHTML = filteredBooks
    .map(
      (book) => {
        const inCart = isBookInCart(book);
        return `
          <article class="book-card" data-title="${book.title}" data-author="${book.author}" data-genre="${book.genre}" data-image="${book.image}" data-price="${book.price}">
            <div class="book-thumb">
              <img src="${book.image}" alt="${book.title}" loading="lazy">
            </div>
            <div class="book-meta">
              <h4>${book.title}</h4>
              <span>${book.author}</span>
              <span class="book-genre">${book.genre}</span>
              <span class="book-price">${book.price}</span>
              <button type="button" class="add-to-cart-button" ${inCart ? 'disabled' : ''}>${inCart ? 'In Cart' : 'Add to Cart'}</button>
            </div>
          </article>`;
      }
    )
    .join('');

  browseView.innerHTML = `
    <div class="book-results-panel">
      <button type="button" class="back-button" aria-label="Back to genres">← Back</button>
      <div class="books-grid" role="list">
        ${booksHTML}
      </div>
    </div>`;

  attachAddToCartButtons(browseView);
  document.querySelector('.back-button').addEventListener('click', renderGenreCards);
}

function renderMoodPanel() {
  const row1 = moodChips.slice(0, 3);
  const row2 = moodChips.slice(3, 5);
  const row3 = moodChips.slice(5, 8);
  const row4 = moodChips.slice(8);

  browseView.innerHTML = `
    <div class="mood-panel">
      <h3>What are you into?</h3>
      <p>Pick a vibe and explore stories that match it.</p>
      <div class="mood-chip-grid">
        <div class="mood-row mood-row--full">
          ${row1.map((mood) => `<button type="button" class="mood-chip" aria-pressed="false">${mood}</button>`).join('')}
        </div>
        <div class="mood-row mood-row--centered">
          ${row2.map((mood) => `<button type="button" class="mood-chip" aria-pressed="false">${mood}</button>`).join('')}
        </div>
        <div class="mood-row mood-row--full">
          ${row3.map((mood) => `<button type="button" class="mood-chip" aria-pressed="false">${mood}</button>`).join('')}
        </div>
        <div class="mood-row mood-row--centered">
          ${row4.map((mood) => `<button type="button" class="mood-chip" aria-pressed="false">${mood}</button>`).join('')}
        </div>
      </div>
      <button type="button" class="mood-next-button" disabled>Next</button>
    </div>`;

  selectedMoods = [];
  const chips = Array.from(document.querySelectorAll('.mood-chip'));
  const nextButton = document.querySelector('.mood-next-button');

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('selected');
      const pressed = chip.classList.contains('selected');
      chip.setAttribute('aria-pressed', pressed);

      // update selectedMoods array
      selectedMoods = chips
        .filter((c) => c.classList.contains('selected'))
        .map((c) => c.textContent.trim());

      const hasSelection = selectedMoods.length > 0;
      nextButton.disabled = !hasSelection;
      nextButton.hidden = !hasSelection;
    });
  });

  nextButton.addEventListener('click', () => {
    const filteredBooks = books.filter((book) =>
      book.moods.some((mood) => selectedMoods.includes(mood))
    );
    renderMoodResults(filteredBooks);
  });

  nextButton.hidden = true;
  nextButton.disabled = true;

  const browsePanel = document.querySelector('.page-panel[data-page="browse"]');
  if (browsePanel) browsePanel.classList.remove('scrollable-genre');
  setDocumentScrollForPage('browse');
}

function renderMoodResults(filteredBooks) {
  const booksHTML = filteredBooks
    .map(
      (book) => {
        const inCart = isBookInCart(book);
        return `
          <article class="book-card" data-title="${book.title}" data-author="${book.author}" data-genre="${book.genre}" data-image="${book.image}" data-price="${book.price}">
            <div class="book-thumb">
              <img src="${book.image}" alt="${book.title}" loading="lazy">
            </div>
            <div class="book-meta">
              <h4>${book.title}</h4>
              <span>${book.author}</span>
              <span class="book-genre">${book.genre}</span>
              <span class="book-price">${book.price}</span>
              <button type="button" class="add-to-cart-button" ${inCart ? 'disabled' : ''}>${inCart ? 'In Cart' : 'Add to Cart'}</button>
            </div>
          </article>`;
      }
    )
    .join('');

  browseView.innerHTML = `
    <div class="mood-results-panel">
      <button type="button" class="back-button" aria-label="Back to moods">← Back</button>
      <div class="books-grid" role="list">
        ${booksHTML}
      </div>
    </div>`;

  attachAddToCartButtons(browseView);
  const browsePanel = document.querySelector('.page-panel[data-page="browse"]');
  if (browsePanel) browsePanel.classList.add('scrollable-genre');
  setDocumentScrollForPage('browse');

  document.querySelector('.back-button').addEventListener('click', renderMoodPanel);
}

function renderBrowseIntro() {
  browseView.innerHTML = `
    <div class="browse-intro">
      <h2>Choose how you want to explore</h2>
      <p>Select one of the discovery paths below and uncover stories curated for your next reading session.</p>
    </div>
    <div class="browse-actions">
      <button type="button" class="option-button" data-action="mood">Mood-Based Discovery</button>
      <button type="button" class="option-button" data-action="genre">Genre Discovery</button>
    </div>`;

  document.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', (event) => {
      const action = event.currentTarget.dataset.action;
      if (action === 'genre') renderGenreCards();
      if (action === 'mood') renderMoodPanel();
    });
  });
  // ensure browse panel is not scrollable on initial intro
  const browsePanel = document.querySelector('.page-panel[data-page="browse"]');
  if (browsePanel) browsePanel.classList.remove('scrollable-genre');
  // update document scroll state for browse intro
  setDocumentScrollForPage('browse');
}

function buildCartItem(item) {
  return `
    <article class="cart-item" data-id="${item.id}">
      <div class="item-thumb" aria-hidden="true"><img src="${item.image}" alt="${item.title}"></div>
      <div class="item-details">
        <div class="item-meta">
          <div>
            <h3>${item.title}</h3>
            <span>${item.author}</span>
            <span>RM${getNumericPrice(item.price).toFixed(2)}</span>
          </div>
          <strong>RM${(getNumericPrice(item.price) * item.quantity).toFixed(2)}</strong>
        </div>
        <div class="quantity-area">
          <label class="quantity-control">
            <button type="button" class="quantity-decrease" aria-label="Decrease quantity for ${item.title}">-</button>
            <span>${item.quantity}</span>
            <button type="button" class="quantity-increase" aria-label="Increase quantity for ${item.title}">+</button>
          </label>
          <div class="item-actions">
            <button type="button" class="icon-button delete-item" aria-label="Remove ${item.title} from cart">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
                <path d="M5 6l1 14h12l1-14" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </article>`;
}

function renderCart() {
  cartItemsContainer.innerHTML = cartItems.map(buildCartItem).join('');
  attachCartEvents();
  refreshTotals();
  updateCheckoutButtonState();
}

function getSelectedDeliveryOption() {
  const activeButton = document.querySelector('.segmented-control .segment.selected');
  return activeButton?.dataset.delivery || 'delivery';
}

function refreshTotals() {
  const subtotal = cartItems.reduce((sum, item) => sum + getNumericPrice(item.price) * item.quantity, 0);
  const deliverySelection = getSelectedDeliveryOption();
  const delivery = cartItems.length === 0 ? 0 : deliverySelection === 'pickup' ? 0 : 4.99;
  const discount = appliedCouponRate ? subtotal * appliedCouponRate : 0;
  const total = Math.max(0, subtotal + delivery - discount);
  subtotalValue.textContent = formatCurrency(subtotal);
  deliveryFeeValue.textContent = formatCurrency(delivery);
  if (discountRow) {
    discountRow.hidden = !(appliedCouponRate > 0 && appliedCouponCode);
  }
  if (discountLabel && discountValue) {
    discountLabel.textContent = appliedCouponCode ? `Discount (${appliedCouponCode})` : 'Discount';
    discountValue.textContent = appliedCouponCode ? `-${formatCurrency(discount)}` : '-RM0.00';
  }
  totalValue.textContent = formatCurrency(total);
}

function updateCheckoutButtonState() {
  if (!checkoutButton) return;
  const enabled = cartItems.length > 0;
  checkoutButton.disabled = !enabled;
}

function showCheckoutOverlay() {
  if (!checkoutOverlay) return;
  checkoutOverlay.classList.add('visible');
  checkoutOverlay.setAttribute('aria-hidden', 'false');
}

function hideCheckoutOverlay() {
  if (!checkoutOverlay) return;
  checkoutOverlay.classList.remove('visible');
  checkoutOverlay.setAttribute('aria-hidden', 'true');
}

function resetDeliverySelection() {
  deliveryButtons.forEach((button) => {
    const isDefault = button.dataset.delivery === 'delivery';
    button.classList.toggle('selected', isDefault);
    button.setAttribute('aria-pressed', isDefault ? 'true' : 'false');
  });
  const indicator = document.querySelector('.segment-active-indicator');
  if (indicator) {
    indicator.style.transform = 'translateX(0%)';
  }
}

function resetCheckoutState() {
  cartItems = [];
  saveCartItems();
  appliedCouponRate = 0;
  appliedCouponCode = '';
  if (couponInput) couponInput.value = '';
  if (couponMessage) {
    couponMessage.textContent = '';
    couponMessage.style.color = '';
  }
  resetDeliverySelection();
  renderCart();
  renderOrderHistory();
}

function saveCompletedOrder() {
  const subtotal = cartItems.reduce((sum, item) => sum + getNumericPrice(item.price) * item.quantity, 0);
  const deliverySelection = getSelectedDeliveryOption();
  const deliveryFee = cartItems.length === 0 ? 0 : deliverySelection === 'pickup' ? 0 : 4.99;
  const discount = appliedCouponRate ? subtotal * appliedCouponRate : 0;
  const totalPaid = Math.max(0, subtotal + deliveryFee - discount);

  const completedOrder = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    books: cartItems.map((item) => ({ ...item })),
    deliveryOption: deliverySelection,
    couponCode: appliedCouponCode || null,
    discountAmount: discount,
    deliveryFee,
    totalPaid
  };

  orderHistory = [completedOrder, ...orderHistory];
  saveOrderHistory();
}

function completeCheckout() {
  if (!checkoutPending || cartItems.length === 0) {
    hideCheckoutOverlay();
    checkoutPending = false;
    return;
  }

  saveCompletedOrder();
  resetCheckoutState();
  checkoutPending = false;
  hideCheckoutOverlay();
}

function handleCheckout() {
  if (cartItems.length === 0) return;
  checkoutPending = true;
  showCheckoutOverlay();
}

function attachCartEvents() {
  cartItemsContainer.querySelectorAll('.quantity-increase, .quantity-decrease').forEach((button) => {
    button.addEventListener('click', (event) => {
      const itemElement = event.currentTarget.closest('.cart-item');
      const id = itemElement.dataset.id;
      const item = cartItems.find((cartItem) => cartItem.id === id);
      if (!item) return;
      if (event.currentTarget.classList.contains('quantity-increase')) {
        item.quantity += 1;
      } else if (event.currentTarget.classList.contains('quantity-decrease')) {
        item.quantity = Math.max(1, item.quantity - 1);
      }
      saveCartItems();
      renderCart();
    });
  });

  cartItemsContainer.querySelectorAll('.delete-item').forEach((button) => {
    button.addEventListener('click', (event) => {
      const itemElement = event.currentTarget.closest('.cart-item');
      itemElement.classList.add('removing');
      const id = itemElement.dataset.id;
      setTimeout(() => {
        removeCartItemById(id);
      }, 240);
    });
  });
}

function initializeDeliveryOptions() {
  deliveryButtons.forEach((button) => {
    button.addEventListener('click', (event) => {
      const selected = event.currentTarget;
      deliveryButtons.forEach((btn) => {
        btn.classList.toggle('selected', btn === selected);
        btn.setAttribute('aria-pressed', btn === selected ? 'true' : 'false');
      });
      const indicator = document.querySelector('.segment-active-indicator');
      if (indicator) {
        const index = Array.from(deliveryButtons).indexOf(selected);
        indicator.style.transform = `translateX(${index * 100}%)`;
      }
      refreshTotals();
    });
  });
}

function handleCouponSubmission(event) {
  event.preventDefault();
  const code = couponInput.value.trim().toUpperCase();
  const match = /^NOVELLE(\d{2})$/.exec(code);
  const validValue = match ? Number(match[1]) : NaN;

  if (!match || Number.isNaN(validValue) || validValue < 10 || validValue > 90 || validValue % 10 !== 0) {
    couponMessage.textContent = 'Invalid coupon code.';
    couponMessage.style.color = '#f86f6b';
    appliedCouponRate = 0;
    appliedCouponCode = '';
  } else {
    appliedCouponRate = validValue / 100;
    appliedCouponCode = code;
    couponMessage.textContent = `Coupon applied: ${code} (${validValue}% off)`;
    couponMessage.style.color = '#b7a1ff';
  }

  refreshTotals();
}

function setFieldState(field, editable) {
  if (!field) return;
  field.readOnly = !editable;
  field.setAttribute('aria-readonly', String(!editable));
  field.style.cursor = editable ? 'text' : 'default';
}

function getButtonLabel(button) {
  return button.dataset.editLabel || button.textContent.trim();
}

function updateButtonLabel(button, label) {
  const icon = button.querySelector('svg');
  button.textContent = `${label} `;
  if (icon) button.appendChild(icon);
}

function saveAccountField(field) {
  if (!field) return;
  try {
    const stored = localStorage.getItem('novelleAccountProfile');
    const profile = stored ? JSON.parse(stored) : {};
    profile[field.id] = field.value;
    localStorage.setItem('novelleAccountProfile', JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

function initializeAccountEditing() {
  accountButtons.forEach((button) => {
    const row = button.closest('.info-row');
    if (!row) return;
    const field = row.querySelector('.info-field input, .info-field textarea');
    if (!field) return;
    button.dataset.field = field.id;
    button.dataset.mode = 'edit';
    button.dataset.editLabel = button.textContent.trim();

    button.addEventListener('click', (event) => {
      event.preventDefault();
      const mode = button.dataset.mode;
      if (mode === 'edit') {
        setFieldState(field, true);
        field.focus();
        button.dataset.mode = 'save';
        updateButtonLabel(button, 'Save');
      } else {
        setFieldState(field, false);
        saveAccountField(field);
        button.dataset.mode = 'edit';
        updateButtonLabel(button, button.dataset.editLabel || 'Edit');
      }
    });
  });

  try {
    const stored = localStorage.getItem('novelleAccountProfile');
    if (stored) {
      const profile = JSON.parse(stored);
      accountFields.forEach((field) => {
        if (!field) return;
        if (profile[field.id]) field.value = profile[field.id];
      });
    }
  } catch {
    // ignore parse errors
  }
}

function clearOrderHistory() {
  const confirmed = window.confirm('Are you sure you want to clear your order history?');
  if (!confirmed) return;

  orderHistory = [];
  saveOrderHistory();
  renderOrderHistory();
}

function renderOrderHistory() {
  if (!orderHistoryList) return;
  const orders = [...orderHistory].sort((left, right) => new Date(right.timestamp) - new Date(left.timestamp));

  if (!orders.length) {
    orderHistoryList.innerHTML = `
      <div class="order-history-empty">
        <div>
          <h3>No orders yet.</h3>
          <p>Your completed purchases will appear here.</p>
        </div>
      </div>`;
    return;
  }

  orderHistoryList.innerHTML = orders.map((order) => {
    const booksText = order.books.map((item) => `${item.title} ×${item.quantity}`).join(', ');
    const deliveryLabel = order.deliveryOption === 'pickup' ? 'Self Pickup' : 'Delivery';
    const couponText = order.couponCode ? order.couponCode : 'None';
    const discountText = order.discountAmount > 0 ? `-${formatCurrency(order.discountAmount)}` : formatCurrency(0);

    const booksMarkup = order.books.map((item) => {
      const thumbnail = item.image
        ? `<img src="${item.image}" alt="${item.title} cover">`
        : '<div class="order-history-book__placeholder"></div>';

      return `
        <div class="order-history-book">
          <div class="order-history-book__thumb">${thumbnail}</div>
          <div class="order-history-book__details">
            <strong>${item.title}</strong>
            <span>Qty ${item.quantity}</span>
          </div>
          <div class="order-history-book__price">${formatCurrency(getNumericPrice(item.price) * item.quantity)}</div>
        </div>`;
    }).join('');

    return `
      <article class="order-history-card">
        <div class="order-history-card__header">
          <div class="order-history-card__meta">
            <span class="order-history-card__id">Order ID ${order.id}</span>
            <span class="order-history-card__date">${new Date(order.timestamp).toLocaleString()}</span>
          </div>
          <span class="order-history-status">Completed</span>
        </div>
        <div class="order-history-card__summary">
          <div class="order-history-detail">
            <span>Total paid</span>
            <strong>${formatCurrency(order.totalPaid)}</strong>
          </div>
          <div class="order-history-detail">
            <span>Delivery</span>
            <strong>${deliveryLabel}</strong>
          </div>
          <div class="order-history-detail">
            <span>Coupon</span>
            <strong>${couponText}</strong>
          </div>
          <div class="order-history-detail">
            <span>Discount</span>
            <strong>${discountText}</strong>
          </div>
        </div>
        <div class="order-history-books">
          <div class="order-history-books__label">Purchased books</div>
          ${booksMarkup}
        </div>
      </article>`;
  }).join('');
}

function initializeDrawer() {
  drawerToggle.addEventListener('click', () => {
    const open = drawer.classList.toggle('open');
    drawerToggle.setAttribute('aria-expanded', open);
  });

  drawerLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetPage = event.currentTarget.dataset.target;
      if (targetPage) {
        setActiveNav(targetPage);
      }
      drawer.classList.remove('open');
      drawerToggle.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', (event) => {
    if (!drawer.contains(event.target) && !drawerToggle.contains(event.target)) {
      drawer.classList.remove('open');
      drawerToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

function initNav() {
  navButtons.forEach((button) => {
    button.addEventListener('click', () => {
      setActiveNav(button.dataset.target);
    });
    button.addEventListener('keyup', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        button.click();
      }
    });
  });
}

window.addEventListener('DOMContentLoaded', () => {
  initNav();
  const savedPage = localStorage.getItem(ACTIVE_PAGE_KEY);
  const validPages = Array.from(pages).map((section) => section.dataset.page);
  if (savedPage && validPages.includes(savedPage)) {
    activePage = savedPage;
  } else {
    activePage = 'home';
  }
  setActiveNav(activePage);
  renderDiscoverSections();
  renderDiscoverSearchResults('');
  renderCart();
  renderOrderHistory();
  initializeDeliveryOptions();
  couponForm.addEventListener('submit', handleCouponSubmission);
  initializeDrawer();
  initializeAccountEditing();
  if (discoverSearchForm) {
    discoverSearchForm.addEventListener('submit', handleDiscoverSearch);
  }
  if (checkoutButton) {
    checkoutButton.addEventListener('click', handleCheckout);
  }
  if (overlayClose) {
    overlayClose.addEventListener('click', completeCheckout);
  }
  if (clearHistoryButton) {
    clearHistoryButton.addEventListener('click', clearOrderHistory);
  }
  if (checkoutOverlay) {
    checkoutOverlay.addEventListener('click', (event) => {
      if (event.target === checkoutOverlay) {
        completeCheckout();
      }
    });
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      completeCheckout();
      drawer.classList.remove('open');
      drawerToggle.setAttribute('aria-expanded', 'false');
    }
  });
  updateCheckoutButtonState();
  window.addEventListener('resize', () => {
    const activeButton = navButtons.find((button) => button.dataset.target === activePage);
    if (activeButton) updateIndicator(activeButton);
  });
});
