// Product Listing with Pagination and Filters
const API_URL = 'http://localhost:3002/api/products';
const CART_API_URL = 'http://localhost:3002/api/cart';

// State management
let currentPage = 1;
const limit = 10;
let currentFilters = {
    category: 'all',
    minPrice: '',
    maxPrice: ''
};
let allCategories = [];

// DOM elements
const productsGrid = document.getElementById('productsGrid');
const productsLoading = document.getElementById('productsLoading');
const paginationControls = document.getElementById('paginationControls');
const productsInfo = document.getElementById('productsInfo');
const categoryFilter = document.getElementById('categoryFilter');
const minPriceInput = document.getElementById('minPrice');
const maxPriceInput = document.getElementById('maxPrice');
const applyFiltersBtn = document.getElementById('applyFilters');
const clearFiltersBtn = document.getElementById('clearFilters');

// Show loading state
function showLoading() {
    productsLoading.style.display = 'block';
    productsGrid.style.display = 'none';
}

// Hide loading state
function hideLoading() {
    productsLoading.style.display = 'none';
    productsGrid.style.display = 'grid';
}

// Build query string from filters and pagination
function buildQueryString() {
    const params = new URLSearchParams();
    params.append('page', currentPage);
    params.append('limit', limit);
    
    if (currentFilters.category && currentFilters.category !== 'all') {
        params.append('category', currentFilters.category);
    }
    if (currentFilters.minPrice) {
        params.append('minPrice', currentFilters.minPrice);
    }
    if (currentFilters.maxPrice) {
        params.append('maxPrice', currentFilters.maxPrice);
    }
    
    return params.toString();
}

// Fetch products from API
async function fetchProducts() {
    showLoading();
    
    try {
        const queryString = buildQueryString();
        const response = await fetch(`${API_URL}?${queryString}`);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch products');
        }
        
        // Handle both old format (array) and new format (object with products and pagination)
        const products = Array.isArray(data) ? data : (data.products || []);
        const pagination = data.pagination || null;
        
        // Fetch all products once to get categories
        if (allCategories.length === 0) {
            await fetchCategories();
        }
        
        renderProducts(products);
        renderPagination(pagination);
        renderProductsInfo(pagination, products.length);
        hideLoading();
    } catch (error) {
        console.error('Error fetching products:', error);
        productsGrid.innerHTML = `<div class="error-message">Error loading products: ${error.message}</div>`;
        hideLoading();
    }
}

// Fetch all products to extract unique categories
async function fetchCategories() {
    try {
        const response = await fetch(`${API_URL}?limit=1000`);
        const data = await response.json();
        const products = Array.isArray(data) ? data : (data.products || []);
        
        // Extract unique categories
        const categories = [...new Set(products.map(p => p.category).filter(c => c))];
        allCategories = categories.sort();
        
        // Populate category filter dropdown
        categoryFilter.innerHTML = '<option value="all">All Categories</option>';
        allCategories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });
    } catch (error) {
        console.error('Error fetching categories:', error);
    }
}

// Render products grid
function renderProducts(products) {
    if (!products || products.length === 0) {
        productsGrid.innerHTML = '<div class="no-products">No products found. Try adjusting your filters.</div>';
        return;
    }
    
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card">
            ${product.image ? `<img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.style.display='none'">` : ''}
            <div class="product-info">
                <h3 class="product-name">${product.name || 'Unnamed Product'}</h3>
                ${product.category ? `<p class="product-category">${product.category}</p>` : ''}
                <p class="product-price">$${product.price ? product.price.toFixed(2) : '0.00'}</p>
                ${product.description ? `<p class="product-description">${product.description}</p>` : ''}
                ${product.quantity !== undefined ? `<p class="product-quantity">Stock: ${product.quantity}</p>` : ''}
                <button class="add-to-cart-btn" onclick="addToCart('${product._id}', '${product.name.replace(/'/g, "\\'")}')">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

// Render pagination controls
function renderPagination(pagination) {
    if (!pagination || pagination.totalPages <= 1) {
        paginationControls.innerHTML = '';
        return;
    }
    
    let paginationHTML = '<div class="pagination">';
    
    // Previous button
    if (pagination.hasPrevPage) {
        paginationHTML += `<button class="pagination-btn" onclick="goToPage(${pagination.currentPage - 1})">Previous</button>`;
    } else {
        paginationHTML += `<button class="pagination-btn disabled" disabled>Previous</button>`;
    }
    
    // Page numbers
    const maxPagesToShow = 5;
    let startPage = Math.max(1, pagination.currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(pagination.totalPages, startPage + maxPagesToShow - 1);
    
    if (endPage - startPage < maxPagesToShow - 1) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }
    
    if (startPage > 1) {
        paginationHTML += `<button class="pagination-btn" onclick="goToPage(1)">1</button>`;
        if (startPage > 2) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        if (i === pagination.currentPage) {
            paginationHTML += `<button class="pagination-btn active">${i}</button>`;
        } else {
            paginationHTML += `<button class="pagination-btn" onclick="goToPage(${i})">${i}</button>`;
        }
    }
    
    if (endPage < pagination.totalPages) {
        if (endPage < pagination.totalPages - 1) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
        paginationHTML += `<button class="pagination-btn" onclick="goToPage(${pagination.totalPages})">${pagination.totalPages}</button>`;
    }
    
    // Next button
    if (pagination.hasNextPage) {
        paginationHTML += `<button class="pagination-btn" onclick="goToPage(${pagination.currentPage + 1})">Next</button>`;
    } else {
        paginationHTML += `<button class="pagination-btn disabled" disabled>Next</button>`;
    }
    
    paginationHTML += '</div>';
    paginationControls.innerHTML = paginationHTML;
}

// Render products info
function renderProductsInfo(pagination, currentCount) {
    if (!pagination) {
        productsInfo.innerHTML = `<p>Showing ${currentCount} product(s)</p>`;
        return;
    }
    
    const start = (pagination.currentPage - 1) * pagination.limit + 1;
    const end = Math.min(start + currentCount - 1, pagination.totalProducts);
    
    productsInfo.innerHTML = `
        <p>Showing ${start}-${end} of ${pagination.totalProducts} product(s) | Page ${pagination.currentPage} of ${pagination.totalPages}</p>
    `;
}

// Go to specific page
function goToPage(page) {
    currentPage = page;
    fetchProducts();
    // Scroll to top of products section
    document.querySelector('.product-listing-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Apply filters
function applyFilters() {
    currentFilters = {
        category: categoryFilter.value,
        minPrice: minPriceInput.value,
        maxPrice: maxPriceInput.value
    };
    currentPage = 1; // Reset to first page when filtering
    fetchProducts();
}

// Clear filters
function clearFilters() {
    categoryFilter.value = 'all';
    minPriceInput.value = '';
    maxPriceInput.value = '';
    currentFilters = {
        category: 'all',
        minPrice: '',
        maxPrice: ''
    };
    currentPage = 1;
    fetchProducts();
}

// Event listeners
applyFiltersBtn.addEventListener('click', applyFilters);
clearFiltersBtn.addEventListener('click', clearFilters);

// Allow Enter key to apply filters
minPriceInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') applyFilters();
});
maxPriceInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') applyFilters();
});

// Add to cart function
async function addToCart(productId, productName) {
    try {
        const response = await fetch(`${CART_API_URL}/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include', // Include cookies for session
            body: JSON.stringify({
                productId: productId,
                quantity: 1
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert(`${productName} added to cart!`);
            // Optionally update cart count or show notification
        } else {
            alert(`Error: ${data.message || 'Failed to add to cart'}`);
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        alert('Error adding to cart. Please try again.');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
});

