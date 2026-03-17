// API Configuration
// Customer Service directly (for registration/login)
const CUSTOMER_API_URL = 'http://localhost:8001/api';
const STAFF_API_URL = 'http://localhost:8002/api';
const MANAGER_API_URL = 'http://localhost:8003/api';
const BOOK_API_URL = 'http://localhost:8004/api';
const CATALOG_API_URL = 'http://localhost:8005/api';
// Other services
const API_BASE_URL = 'http://localhost:8000/api';

// State Management
let currentUser = null;
let currentStaff = null;
let currentManager = null;
let currentCart = [];
let allBooks = [];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    checkAuthStatus();
    loadBooks();
});

function initializeApp() {
    // Load user from localStorage
    const savedUser = localStorage.getItem('user');
    const savedStaff = localStorage.getItem('staff');
    const savedManager = localStorage.getItem('manager');
    
    if (savedManager) {
        currentManager = JSON.parse(savedManager);
        updateUIForLoggedInManager();
    } else if (savedStaff) {
        currentStaff = JSON.parse(savedStaff);
        updateUIForLoggedInStaff();
    } else if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUIForLoggedInUser();
    }
}

function setupEventListeners() {
    // Navigation
    document.getElementById('btn-home').addEventListener('click', () => showSection('home'));
    document.getElementById('btn-cart').addEventListener('click', () => {
        showSection('cart');
        loadCart();
    });
    document.getElementById('btn-orders').addEventListener('click', () => {
        showSection('orders');
        loadOrders();
    });
    document.getElementById('btn-staff-books').addEventListener('click', () => {
        showSection('staff-books');
        loadStaffBooks();
    });
    document.getElementById('btn-manager-dashboard').addEventListener('click', () => {
        showSection('manager-dashboard');
        loadManagerDashboard();
    });

    // Auth buttons
    document.getElementById('btn-login').addEventListener('click', () => showModal('login-modal'));
    document.getElementById('btn-register').addEventListener('click', () => showModal('register-modal'));
    document.getElementById('btn-staff-login').addEventListener('click', () => showModal('staff-login-modal'));
    document.getElementById('btn-manager-login').addEventListener('click', () => showModal('manager-login-modal'));
    document.getElementById('btn-logout').addEventListener('click', logout);
    document.getElementById('btn-add-book').addEventListener('click', () => showAddBookModal());

    // Forms
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('staff-login-form').addEventListener('submit', handleStaffLogin);
    document.getElementById('manager-login-form').addEventListener('submit', handleManagerLogin);
    document.getElementById('checkout-form').addEventListener('submit', handleCheckoutSubmit);
    document.getElementById('book-form').addEventListener('submit', handleBookFormSubmit);

    // Search
    document.getElementById('btn-search').addEventListener('click', searchBooks);
    document.getElementById('search-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchBooks();
    });
    document.getElementById('category-filter').addEventListener('change', searchBooks);
    document.getElementById('btn-reset-filter').addEventListener('click', resetHomeFilters);
    document.getElementById('btn-refresh-managers').addEventListener('click', loadManagerDashboard);

    // Checkout
    document.getElementById('btn-checkout').addEventListener('click', openCheckoutModal);

    // Modal close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('show');
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('show');
        }
    });
}

// Section Navigation
function showSection(sectionName) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(`${sectionName}-section`).classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(`btn-${sectionName}`).classList.add('active');
}

function showModal(modalId) {
    document.getElementById(modalId).classList.add('show');
}

// Authentication
function checkAuthStatus() {
    if (currentUser) {
        updateUIForLoggedInUser();
    }
}

function updateUIForLoggedInUser() {
    document.getElementById('btn-login').style.display = 'none';
    document.getElementById('btn-register').style.display = 'none';
    document.getElementById('btn-staff-login').style.display = 'none';
    document.getElementById('btn-manager-login').style.display = 'none';
    document.getElementById('user-info').style.display = 'flex';
    document.getElementById('btn-manager-dashboard').style.display = 'none';
    const displayName = currentUser.first_name 
        ? `${currentUser.first_name} ${currentUser.last_name}` 
        : currentUser.name || currentUser.email;
    document.getElementById('user-name').textContent = displayName;
}

function updateUIForLoggedInStaff() {
    document.getElementById('btn-login').style.display = 'none';
    document.getElementById('btn-register').style.display = 'none';
    document.getElementById('btn-staff-login').style.display = 'none';
    document.getElementById('btn-manager-login').style.display = 'none';
    document.getElementById('user-info').style.display = 'flex';
    
    // Hide customer nav items
    document.getElementById('btn-cart').style.display = 'none';
    document.getElementById('btn-orders').style.display = 'none';
    
    // Show staff nav items
    document.getElementById('btn-staff-books').style.display = 'block';
    document.getElementById('btn-manager-dashboard').style.display = 'none';
    
    const displayName = currentStaff.first_name 
        ? `Staff: ${currentStaff.first_name} ${currentStaff.last_name}` 
        : `Staff: ${currentStaff.email}`;
    document.getElementById('user-name').textContent = displayName;
    
    // Show staff section by default
    showSection('staff-books');
    loadStaffBooks();
}

function updateUIForLoggedInManager() {
    document.getElementById('btn-login').style.display = 'none';
    document.getElementById('btn-register').style.display = 'none';
    document.getElementById('btn-staff-login').style.display = 'none';
    document.getElementById('btn-manager-login').style.display = 'none';
    document.getElementById('user-info').style.display = 'flex';

    // Hide customer/staff specific nav items
    document.getElementById('btn-cart').style.display = 'none';
    document.getElementById('btn-orders').style.display = 'none';
    document.getElementById('btn-staff-books').style.display = 'none';

    // Show manager-specific nav
    document.getElementById('btn-manager-dashboard').style.display = 'block';

    const displayName = currentManager.first_name
        ? `Manager: ${currentManager.first_name} ${currentManager.last_name}`
        : `Manager: ${currentManager.email}`;
    document.getElementById('user-name').textContent = displayName;

    showSection('manager-dashboard');
    loadManagerDashboard();
}

function updateUIForLoggedOutUser() {
    document.getElementById('btn-login').style.display = 'block';
    document.getElementById('btn-register').style.display = 'block';
    document.getElementById('btn-staff-login').style.display = 'block';
    document.getElementById('btn-manager-login').style.display = 'block';
    document.getElementById('user-info').style.display = 'none';
    
    // Show customer nav items
    document.getElementById('btn-cart').style.display = 'block';
    document.getElementById('btn-orders').style.display = 'block';
    
    // Hide staff nav items
    document.getElementById('btn-staff-books').style.display = 'none';
    document.getElementById('btn-manager-dashboard').style.display = 'none';
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch(`${CUSTOMER_API_URL}/customers/login/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });

        if (response.ok) {
            const data = await response.json();
            currentUser = data;
            localStorage.setItem('user', JSON.stringify(data));
            updateUIForLoggedInUser();
            document.getElementById('login-modal').classList.remove('show');
            showNotification('Đăng nhập thành công!', 'success');
        } else {
            showError('login-error', 'Email hoặc mật khẩu không đúng');
        }
    } catch (error) {
        console.error('Login error:', error);
        showError('login-error', 'Không thể kết nối đến máy chủ');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    // Get form elements with null checks
    const firstNameEl = document.getElementById('register-first-name');
    const lastNameEl = document.getElementById('register-last-name');
    const emailEl = document.getElementById('register-email');
    const passwordEl = document.getElementById('register-password');
    const phoneEl = document.getElementById('register-phone');
    const addressEl = document.getElementById('register-address');
    
    // Validate elements exist
    if (!firstNameEl || !lastNameEl || !emailEl || !passwordEl) {
        console.error('Form elements not found!');
        showError('register-error', 'Lỗi form. Vui lòng tải lại trang.');
        return;
    }
    
    const first_name = firstNameEl.value;
    const last_name = lastNameEl.value;
    const email = emailEl.value;
    const password = passwordEl.value;
    const phone = phoneEl ? phoneEl.value : '';
    const address = addressEl ? addressEl.value : '';

    console.log('Sending registration request...', { first_name, last_name, email });

    try {
        const response = await fetch(`${CUSTOMER_API_URL}/customers/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ first_name, last_name, email, password, phone, address })
        });

        console.log('Registration response status:', response.status);
        const data = await response.json();
        console.log('Registration response data:', data);

        if (response.ok || response.status === 201) {
            document.getElementById('register-modal').classList.remove('show');
            showNotification('Đăng ký thành công! Vui lòng đăng nhập.', 'success');
            setTimeout(() => {
                showModal('login-modal');
            }, 500);
        } else {
            const errorMsg = data.message || data.email?.[0] || data.error || 'Đăng ký thất bại';
            showError('register-error', errorMsg);
        }
    } catch (error) {
        console.error('Register error:', error);
        showError('register-error', 'Không thể kết nối đến máy chủ');
    }
}

function logout() {
    currentUser = null;
    currentStaff = null;
    currentManager = null;
    localStorage.removeItem('user');
    localStorage.removeItem('staff');
    localStorage.removeItem('manager');
    currentCart = [];
    updateUIForLoggedOutUser();
    updateCartCount();
    showNotification('Đã đăng xuất', 'info');
    showSection('home');
    loadBooks();
}

// Books
async function loadBooks() {
    const loading = document.getElementById('books-loading');
    const booksList = document.getElementById('books-list');
    
    loading.style.display = 'block';
    booksList.innerHTML = '';

    try {
        const response = await fetch(`${CATALOG_API_URL}/catalog/`);
        if (response.ok) {
            const payload = await response.json();
            allBooks = payload.catalog || [];
            renderCategoryFilterOptions(allBooks);
            displayBooks(allBooks);
        } else {
            // Show error message
            booksList.innerHTML = '<div class="error-message">Không thể tải danh sách sách. Vui lòng thử lại sau.</div>';
        }
    } catch (error) {
        console.error('Error loading books:', error);
        booksList.innerHTML = '<div class="error-message">Lỗi kết nối đến máy chủ.</div>';
    } finally {
        loading.style.display = 'none';
    }
}

function displayBooks(books) {
    const booksList = document.getElementById('books-list');
    booksList.innerHTML = '';

    if (books.length === 0) {
        booksList.innerHTML = '<div class="empty-state"><p>Không tìm thấy sách nào</p></div>';
        return;
    }

    books.forEach(book => {
        const bookCard = createBookCard(book);
        booksList.appendChild(bookCard);
    });
}

function createBookCard(book) {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.innerHTML = `
        <div class="book-cover">📖</div>
        <div class="book-title">${book.title}</div>
        <div class="book-author">${book.author}</div>
        <div class="book-price">${formatPrice(book.price)}</div>
        <div class="book-actions">
            <button class="btn-primary btn-small" onclick="addToCart(${book.id})">
                Thêm vào giỏ
            </button>
            <button class="btn-secondary btn-small" onclick="viewBookDetail(${book.id})">
                Chi tiết
            </button>
        </div>
    `;
    return card;
}

function searchBooks() {
    const query = document.getElementById('search-input').value.trim();
    const category = document.getElementById('category-filter').value;
    searchCatalog(query, category);
}

function renderCategoryFilterOptions(books) {
    const categoryFilter = document.getElementById('category-filter');
    const uniqueCategories = [...new Set((books || []).map(book => book.category).filter(Boolean))].sort();
    categoryFilter.innerHTML = '<option value="">Tất cả thể loại</option>';
    uniqueCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

async function searchCatalog(query, category) {
    const loading = document.getElementById('books-loading');
    const booksList = document.getElementById('books-list');

    loading.style.display = 'block';
    booksList.innerHTML = '';

    try {
        let url = `${CATALOG_API_URL}/catalog/`;
        if (query) {
            url = `${CATALOG_API_URL}/catalog/search/?q=${encodeURIComponent(query)}`;
        } else if (category) {
            url = `${CATALOG_API_URL}/catalog/search/?category=${encodeURIComponent(category)}`;
        }

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Failed to search catalog');
        }

        const payload = await response.json();
        const books = payload.catalog || payload.results || [];
        const filteredBooks = category ? books.filter(book => (book.category || '') === category) : books;
        displayBooks(filteredBooks);
    } catch (error) {
        console.error('Catalog search error:', error);
        booksList.innerHTML = '<div class="error-message">Lỗi tìm kiếm catalog</div>';
    } finally {
        loading.style.display = 'none';
    }
}

function resetHomeFilters() {
    document.getElementById('search-input').value = '';
    document.getElementById('category-filter').value = '';
    loadBooks();
}

async function viewBookDetail(bookId) {
    const book = allBooks.find(b => b.id === bookId);
    if (!book) return;

    const modal = document.getElementById('book-modal');
    const detail = document.getElementById('book-detail');
    
    // Load ratings for this book
    let ratingsHtml = '<div class="ratings-loading">Đang tải đánh giá...</div>';
    try {
        const response = await fetch(`http://localhost:8010/api/ratings/book/${bookId}/`);
        if (response.ok) {
            const ratingsData = await response.json();
            const avgRating = ratingsData.average_rating || 0;
            const totalRatings = ratingsData.total_ratings || 0;
            const ratings = ratingsData.ratings || [];
            
            ratingsHtml = `
                <div class="ratings-section">
                    <h3>Đánh giá (${totalRatings})</h3>
                    <div class="rating-summary">
                        <div class="rating-stars">${renderStars(avgRating)}</div>
                        <span>${avgRating.toFixed(1)}/5</span>
                    </div>
                    ${currentUser ? `
                    <div class="add-rating">
                        <h4>Đánh giá của bạn:</h4>
                        <div class="rating-input">
                            <select id="rating-value" class="form-control">
                                <option value="5">⭐⭐⭐⭐⭐ Xuất sắc</option>
                                <option value="4">⭐⭐⭐⭐ Tốt</option>
                                <option value="3">⭐⭐⭐ Trung bình</option>
                                <option value="2">⭐⭐ Kém</option>
                                <option value="1">⭐ Rất kém</option>
                            </select>
                            <textarea id="rating-comment" placeholder="Nhận xét của bạn..." class="form-control"></textarea>
                            <button class="btn-primary" onclick="submitRating(${bookId})">Gửi đánh giá</button>
                        </div>
                    </div>
                    ` : '<p><em>Đăng nhập để đánh giá sách</em></p>'}
                    <div class="ratings-list">
                        ${ratings.map(r => `
                            <div class="rating-item">
                                <div class="rating-header">
                                    <div class="rating-stars">${renderStars(r.rating)}</div>
                                    <span class="rating-date">${new Date(r.created_at).toLocaleDateString('vi-VN')}</span>
                                </div>
                                ${r.comment ? `<p class="rating-comment">${r.comment}</p>` : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading ratings:', error);
        ratingsHtml = '<div class="error-message">Không thể tải đánh giá</div>';
    }
    
    detail.innerHTML = `
        <div class="book-detail-content">
            <div>
                <div class="book-cover" style="height: 400px; font-size: 8rem;">📖</div>
            </div>
            <div class="book-detail-info">
                <h2>${book.title}</h2>
                <div class="book-detail-meta">
                    <p><strong>Tác giả:</strong> ${book.author}</p>
                    <p><strong>ISBN:</strong> ${book.isbn || 'N/A'}</p>
                    <p><strong>Thể loại:</strong> ${book.category || 'N/A'}</p>
                    <p><strong>Nhà xuất bản:</strong> ${book.publisher || 'N/A'}</p>
                    <p><strong>Ngày xuất bản:</strong> ${book.published_date ? new Date(book.published_date).toLocaleDateString('vi-VN') : 'N/A'}</p>
                    <p><strong>Số lượng còn lại:</strong> ${book.stock_quantity || 0} cuốn</p>
                </div>
                <div class="book-detail-description">
                    ${book.description || 'Không có mô tả'}
                </div>
                <div class="book-detail-price">${formatPrice(book.price)}</div>
                <div class="book-detail-actions">
                    <button class="btn-primary btn-large" onclick="addToCart(${book.id}); document.getElementById('book-modal').classList.remove('show');">
                        Thêm vào giỏ hàng
                    </button>
                </div>
                ${ratingsHtml}
            </div>
        </div>
    `;
    
    modal.classList.add('show');
}

function renderStars(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '⭐';
    }
    if (halfStar) {
        stars += '⭐';
    }
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
        stars += '☆';
    }
    
    return stars;
}

async function submitRating(bookId) {
    if (!currentUser) {
        showNotification('Vui lòng đăng nhập để đánh giá', 'warning');
        return;
    }
    
    const ratingValue = document.getElementById('rating-value').value;
    const comment = document.getElementById('rating-comment').value;
    
    try {
        const response = await fetch('http://localhost:8010/api/ratings/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                book_id: bookId,
                customer_id: currentUser.id,
                rating: parseInt(ratingValue),
                comment: comment
            })
        });
        
        if (response.ok) {
            showNotification('Đánh giá của bạn đã được gửi!', 'success');
            // Reload book detail to show new rating
            viewBookDetail(bookId);
        } else {
            showNotification('Không thể gửi đánh giá', 'error');
        }
    } catch (error) {
        console.error('Error submitting rating:', error);
        showNotification('Lỗi kết nối', 'error');
    }
}

// Cart
async function addToCart(bookId) {
    if (!currentUser) {
        showNotification('Vui lòng đăng nhập để thêm vào giỏ hàng', 'warning');
        showModal('login-modal');
        return;
    }

    try {
        // Add to backend cart
        const response = await fetch(`http://localhost:8006/api/items/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                customer_id: currentUser.id,
                book_id: bookId,
                quantity: 1
            })
        });

        if (!response.ok) {
            throw new Error('Failed to add to cart');
        }

        // Always refresh from backend to avoid frontend/backend mismatch.
        await loadCart();
        showNotification('Đã thêm vào giỏ hàng', 'success');
    } catch (error) {
        console.error('Add to cart error:', error);
        showNotification('Không thể thêm vào giỏ hàng', 'error');
    }
}

function updateCartCount() {
    const count = currentCart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = count;
}

async function loadCart() {
    const cartItems = document.getElementById('cart-items');
    const cartEmpty = document.getElementById('cart-empty');
    const cartSummary = document.getElementById('cart-summary');

    if (!currentUser) {
        currentCart = [];
        updateCartCount();
        cartEmpty.style.display = 'block';
        cartItems.innerHTML = '';
        cartSummary.style.display = 'none';
        return;
    }

    try {
        const response = await fetch(`http://localhost:8006/api/carts/customer/${currentUser.id}/`);
        if (response.ok) {
            const cartData = await response.json();
            currentCart = (cartData.items || []).map(item => {
                const matchedBook = allBooks.find(book => book.id === item.book_id) || {};
                return {
                    id: item.id,
                    book_id: item.book_id,
                    quantity: item.quantity,
                    price: parseFloat(item.price),
                    subtotal: parseFloat(item.subtotal),
                    book: {
                        id: item.book_id,
                        title: matchedBook.title || `Sách ID #${item.book_id}`,
                        price: matchedBook.price !== undefined ? parseFloat(matchedBook.price) : parseFloat(item.price)
                    }
                };
            });
        } else {
            currentCart = [];
        }
    } catch (error) {
        console.error('Load cart error:', error);
        currentCart = [];
    }

    updateCartCount();

    if (currentCart.length === 0) {
        cartEmpty.style.display = 'block';
        cartItems.innerHTML = '';
        cartSummary.style.display = 'none';
        return;
    }

    cartEmpty.style.display = 'none';
    cartSummary.style.display = 'block';
    cartItems.innerHTML = '';

    let total = 0;
    currentCart.forEach((item, index) => {
        const itemTotal = item.book.price * item.quantity;
        total += itemTotal;

        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-title">${item.book.title}</div>
                <div class="cart-item-price">${formatPrice(item.book.price)} x ${item.quantity} = ${formatPrice(itemTotal)}</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
                    <span class="quantity-value">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${index})">Xóa</button>
        `;
        cartItems.appendChild(cartItem);
    });

    document.getElementById('cart-total-amount').textContent = formatPrice(total);
}

function updateQuantity(index, change) {
    if (!currentCart[index]) return;

    const nextQuantity = currentCart[index].quantity + change;
    if (nextQuantity <= 0) {
        removeFromCart(index);
        return;
    }

    updateCartItemQuantity(currentCart[index].id, nextQuantity);
}

async function updateCartItemQuantity(itemId, quantity) {
    try {
        const response = await fetch(`http://localhost:8006/api/items/${itemId}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ quantity })
        });

        if (!response.ok) {
            throw new Error('Failed to update cart item');
        }

        await loadCart();
    } catch (error) {
        console.error('Update cart item error:', error);
        showNotification('Không thể cập nhật giỏ hàng', 'error');
    }
}

async function removeFromCart(index) {
    if (!currentCart[index]) return;

    try {
        const itemId = currentCart[index].id;
        const response = await fetch(`http://localhost:8006/api/items/${itemId}/remove/`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to remove cart item');
        }

        await loadCart();
        showNotification('Đã xóa khỏi giỏ hàng', 'info');
    } catch (error) {
        console.error('Remove from cart error:', error);
        showNotification('Không thể xóa sản phẩm khỏi giỏ hàng', 'error');
    }
}

function openCheckoutModal() {
    if (!currentUser) {
        showNotification('Vui lòng đăng nhập', 'warning');
        return;
    }

    if (currentCart.length === 0) {
        showNotification('Giỏ hàng trống', 'warning');
        return;
    }

    if (!currentUser.id) {
        showNotification('Vui lòng đăng xuất và đăng nhập lại để cập nhật thông tin tài khoản', 'warning');
        return;
    }

    // Pre-fill address
    document.getElementById('checkout-address').value = currentUser.address || '';
    
    // Calculate total
    const total = currentCart.reduce((sum, item) => sum + (item.book.price * item.quantity), 0);
    document.getElementById('checkout-total').textContent = formatPrice(total);
    
    showModal('checkout-modal');
}

async function handleCheckoutSubmit(e) {
    e.preventDefault();
    
    const shippingAddress = document.getElementById('checkout-address').value;
    const paymentMethod = document.getElementById('checkout-payment').value;
    const shippingMethod = document.getElementById('checkout-shipping').value;

    try {
        // Create order - backend will fetch items from cart
        const orderData = {
            customer_id: currentUser.id,
            shipping_address: shippingAddress,
            payment_method: paymentMethod,
            shipping_method: shippingMethod
        };

        console.log('Order data being sent:', orderData);

        const response = await fetch(`http://localhost:8007/api/orders/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(orderData)
        });

        const data = await response.json();
        console.log('Order response:', data);

        if (response.ok) {
            currentCart = [];
            updateCartCount();
            loadCart();
            document.getElementById('checkout-modal').classList.remove('show');
            showNotification('Đặt hàng thành công!', 'success');
            showSection('orders');
            loadOrders();
        } else {
            const errorMsg = data.error || 'Không thể tạo đơn hàng';
            showError('checkout-error', errorMsg);
        }
    } catch (error) {
        console.error('Checkout error:', error);
        showError('checkout-error', 'Lỗi kết nối đến server');
    }
}

// Orders
async function loadOrders() {
    const ordersLoading = document.getElementById('orders-loading');
    const ordersEmpty = document.getElementById('orders-empty');
    const ordersList = document.getElementById('orders-list');

    if (!currentUser) {
        ordersEmpty.innerHTML = '<p>Vui lòng đăng nhập để xem đơn hàng</p>';
        ordersEmpty.style.display = 'block';
        ordersList.innerHTML = '';
        return;
    }

    ordersLoading.style.display = 'block';
    ordersEmpty.style.display = 'none';
    ordersList.innerHTML = '';

    try {
        // Use customer-specific endpoint
        const response = await fetch(`http://localhost:8007/api/orders/customer/${currentUser.id}/`);
        if (response.ok) {
            const orders = await response.json();
            console.log('Orders loaded:', orders);
            displayOrders(orders);
        } else {
            console.error('Failed to load orders:', response.status);
            ordersEmpty.innerHTML = '<p>Không tải được đơn hàng</p>';
            ordersEmpty.style.display = 'block';
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        ordersEmpty.innerHTML = '<p>Lỗi kết nối đến server</p>';
        ordersEmpty.style.display = 'block';
    } finally {
        ordersLoading.style.display = 'none';
    }
}

function getSampleOrders() {
    return [
        {
            id: 1,
            date: new Date().toLocaleDateString('vi-VN'),
            status: 'completed',
            items: [
                { title: 'Đắc Nhân Tâm', quantity: 1, price: 85000 },
                { title: 'Nhà Giả Kim', quantity: 2, price: 79000 }
            ],
            total: 243000
        }
    ];
}

function displayOrders(orders) {
    const ordersEmpty = document.getElementById('orders-empty');
    const ordersList = document.getElementById('orders-list');

    if (orders.length === 0) {
        ordersEmpty.style.display = 'block';
        ordersList.innerHTML = '';
        return;
    }

    ordersEmpty.style.display = 'none';
    ordersList.innerHTML = '';

    orders.forEach(order => {
        const orderCard = createOrderCard(order);
        ordersList.appendChild(orderCard);
    });
}

function createOrderCard(order) {
    const card = document.createElement('div');
    card.className = 'order-card';
    
    const statusClass = order.status || 'pending';
    const statusText = {
        'pending': 'Đang xử lý',
        'confirmed': 'Đã xác nhận',
        'completed': 'Hoàn thành',
        'cancelled': 'Đã hủy'
    }[statusClass] || 'Đang xử lý';

    // Format date from created_at
    const orderDate = order.created_at ? new Date(order.created_at).toLocaleDateString('vi-VN') : '';

    let itemsHTML = '';
    if (order.items && order.items.length > 0) {
        itemsHTML = order.items.map(item => `
            <div class="order-item">
                <span>Sách ID #${item.book_id} x ${item.quantity}</span>
                <span>${formatPrice(parseFloat(item.subtotal))}</span>
            </div>
        `).join('');
    } else {
        itemsHTML = '<div class="order-item"><span>Không có sản phẩm</span></div>';
    }

    // Use total_amount instead of total
    const totalAmount = order.total_amount ? parseFloat(order.total_amount) : 0;

    card.innerHTML = `
        <div class="order-header">
            <div>
                <div class="order-id">Đơn hàng #${order.id}</div>
                <div style="color: var(--secondary-color); margin-top: 0.25rem;">
                    ${orderDate}
                </div>
            </div>
            <div class="order-status ${statusClass}">${statusText}</div>
        </div>
        <div class="order-items">
            ${itemsHTML}
        </div>
        <div class="order-total">
            Tổng: ${formatPrice(totalAmount)}
        </div>
    `;
    
    return card;
}

// Utility Functions
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price);
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    errorElement.classList.add('show');
    setTimeout(() => {
        errorElement.classList.remove('show');
    }, 5000);
}

function showNotification(message, type = 'info') {
    // Simple notification using alert for now
    // In production, use a proper notification library
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : '#3b82f6'};
        color: white;
        border-radius: 0.5rem;
        box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ==================== STAFF FEATURES ====================

async function handleStaffLogin(e) {
    e.preventDefault();
    const email = document.getElementById('staff-login-email').value;
    const password = document.getElementById('staff-login-password').value;

    try {
        const response = await fetch(`${STAFF_API_URL}/staff/login/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });

        if (response.ok) {
            const data = await response.json();
            currentStaff = data;
            localStorage.setItem('staff', JSON.stringify(data));
            updateUIForLoggedInStaff();
            document.getElementById('staff-login-modal').classList.remove('show');
            showNotification('Đăng nhập Staff thành công!', 'success');
        } else {
            showError('staff-login-error', 'Email hoặc mật khẩu không đúng');
        }
    } catch (error) {
        console.error('Staff login error:', error);
        showError('staff-login-error', 'Không thể kết nối đến máy chủ');
    }
}

async function handleManagerLogin(e) {
    e.preventDefault();
    const email = document.getElementById('manager-login-email').value;
    const password = document.getElementById('manager-login-password').value;

    try {
        const response = await fetch(`${MANAGER_API_URL}/managers/login/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) {
            throw new Error('Invalid manager credentials');
        }

        const data = await response.json();
        currentManager = data;
        localStorage.setItem('manager', JSON.stringify(data));
        document.getElementById('manager-login-modal').classList.remove('show');
        updateUIForLoggedInManager();
        showNotification('Đăng nhập Manager thành công!', 'success');
    } catch (error) {
        console.error('Manager login error:', error);
        showError('manager-login-error', 'Đăng nhập manager thất bại');
    }
}

async function loadManagerDashboard() {
    if (!currentManager) {
        showNotification('Vui lòng đăng nhập manager', 'warning');
        return;
    }

    const loading = document.getElementById('manager-loading');
    const managerList = document.getElementById('manager-list');
    const managerStats = document.getElementById('manager-stats');

    loading.style.display = 'block';
    managerList.innerHTML = '';

    try {
        const [managersRes, catalogRes, customersRes, staffRes] = await Promise.all([
            fetch(`${MANAGER_API_URL}/managers/`),
            fetch(`${CATALOG_API_URL}/catalog/`),
            fetch(`${CUSTOMER_API_URL}/customers/`),
            fetch(`${STAFF_API_URL}/staff/`)
        ]);

        const managers = managersRes.ok ? await managersRes.json() : [];
        const catalogPayload = catalogRes.ok ? await catalogRes.json() : { catalog: [] };
        const customers = customersRes.ok ? await customersRes.json() : [];
        const staffs = staffRes.ok ? await staffRes.json() : [];
        const catalogBooks = catalogPayload.catalog || [];

        managerStats.innerHTML = `
            <div class="stats-card"><strong>Tổng sách:</strong> ${catalogBooks.length}</div>
            <div class="stats-card"><strong>Tổng user:</strong> ${customers.length}</div>
            <div class="stats-card"><strong>Tổng staff:</strong> ${staffs.length}</div>
            <div class="stats-card"><strong>Tổng managers:</strong> ${managers.length}</div>
            <div class="stats-card"><strong>Manager hiện tại:</strong> ${currentManager.email}</div>
        `;

        if (managers.length === 0) {
            managerList.innerHTML = '<div class="empty-state"><p>Chưa có manager nào</p></div>';
        } else {
            managerList.innerHTML = managers.map(manager => `
                <div class="order-card">
                    <div class="order-header">
                        <div>
                            <div class="order-id">#${manager.id} - ${manager.first_name} ${manager.last_name}</div>
                            <div style="color: var(--secondary-color); margin-top: 0.25rem;">${manager.email}</div>
                        </div>
                        <div class="order-status confirmed">${manager.department || 'General'}</div>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Manager dashboard error:', error);
        managerList.innerHTML = '<div class="error-message">Không tải được dashboard manager</div>';
    } finally {
        loading.style.display = 'none';
    }
}

async function loadStaffBooks() {
    if (!currentStaff) {
        showNotification('Vui lòng đăng nhập với tài khoản Staff', 'warning');
        return;
    }

    const loading = document.getElementById('staff-books-loading');
    const booksList = document.getElementById('staff-books-list');
    
    loading.style.display = 'block';
    booksList.innerHTML = '';

    try {
        const response = await fetch(`${BOOK_API_URL}/books/`);
        const data = await response.json();
        
        loading.style.display = 'none';
        
        if (data.length === 0) {
            booksList.innerHTML = '<p class="empty-state">Chưa có sách nào</p>';
            return;
        }

        allBooks = data;
        data.forEach(book => {
            const bookCard = createStaffBookCard(book);
            booksList.appendChild(bookCard);
        });
    } catch (error) {
        console.error('Load books error:', error);
        loading.style.display = 'none';
        booksList.innerHTML = '<p class="error-message">Lỗi tải danh sách sách</p>';
    }
}

function createStaffBookCard(book) {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.innerHTML = `
        <div class="book-image">📚</div>
        <div class="book-info">
            <h3 class="book-title">${book.title}</h3>
            <p class="book-author">${book.author || 'Unknown'}</p>
            <p class="book-category" style="color: var(--secondary-color); font-size: 0.875rem;">${book.category || 'Chưa phân loại'}</p>
            <p class="book-price">${formatPrice(parseFloat(book.price))}</p>
            <p class="book-stock">Kho: ${book.stock_quantity || 0}</p>
            <div class="book-actions">
                <button class="btn-primary btn-sm" onclick="editBook(${book.id})">Sửa</button>
                <button class="btn-secondary btn-sm" onclick="deleteBook(${book.id})">Xóa</button>
            </div>
        </div>
    `;
    return card;
}

function showAddBookModal() {
    document.getElementById('book-form-title').textContent = 'Thêm sách mới';
    document.getElementById('book-form-id').value = '';
    document.getElementById('book-form-title-input').value = '';
    document.getElementById('book-form-author').value = '';
    document.getElementById('book-form-isbn').value = '';
    document.getElementById('book-form-category').value = '';
    document.getElementById('book-form-price').value = '';
    document.getElementById('book-form-stock').value = '';
    document.getElementById('book-form-description').value = '';
    document.getElementById('book-form-publisher').value = '';
    document.getElementById('book-form-published-date').value = '';
    showModal('book-form-modal');
}

async function editBook(bookId) {
    const book = allBooks.find(b => b.id === bookId);
    if (!book) return;

    document.getElementById('book-form-title').textContent = 'Sửa thông tin sách';
    document.getElementById('book-form-id').value = book.id;
    document.getElementById('book-form-title-input').value = book.title;
    document.getElementById('book-form-author').value = book.author || '';
    document.getElementById('book-form-isbn').value = book.isbn || '';
    document.getElementById('book-form-category').value = book.category || '';
    document.getElementById('book-form-price').value = book.price;
    document.getElementById('book-form-stock').value = book.stock_quantity || 0;
    document.getElementById('book-form-description').value = book.description || '';
    document.getElementById('book-form-publisher').value = book.publisher || '';
    document.getElementById('book-form-published-date').value = book.published_date || '';
    showModal('book-form-modal');
}

async function deleteBook(bookId) {
    if (!confirm('Bạn có chắc muốn xóa sách này?')) {
        return;
    }

    try {
        const response = await fetch(`${BOOK_API_URL}/books/${bookId}/`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showNotification('Đã xóa sách', 'success');
            loadStaffBooks();
        } else {
            showNotification('Không thể xóa sách', 'error');
        }
    } catch (error) {
        console.error('Delete book error:', error);
        showNotification('Lỗi kết nối đến server', 'error');
    }
}

async function handleBookFormSubmit(e) {
    e.preventDefault();
    
    const bookId = document.getElementById('book-form-id').value;
    const bookData = {
        title: document.getElementById('book-form-title-input').value,
        author: document.getElementById('book-form-author').value,
        isbn: document.getElementById('book-form-isbn').value,
        category: document.getElementById('book-form-category').value,
        price: parseFloat(document.getElementById('book-form-price').value),
        stock_quantity: parseInt(document.getElementById('book-form-stock').value),
        description: document.getElementById('book-form-description').value,
        publisher: document.getElementById('book-form-publisher').value,
        published_date: document.getElementById('book-form-published-date').value || null
    };

    try {
        const url = bookId 
            ? `${BOOK_API_URL}/books/${bookId}/` 
            : `${BOOK_API_URL}/books/`;
        const method = bookId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookData)
        });

        if (response.ok) {
            document.getElementById('book-form-modal').classList.remove('show');
            showNotification(bookId ? 'Đã cập nhật sách' : 'Đã thêm sách mới', 'success');
            loadStaffBooks();
            loadBooks(); // Reload catalog for customers too
        } else {
            const data = await response.json();
            const errorMsg = data.error || 'Không thể lưu sách';
            showError('book-form-error', errorMsg);
        }
    } catch (error) {
        console.error('Save book error:', error);
        showError('book-form-error', 'Lỗi kết nối đến server');
    }
}
