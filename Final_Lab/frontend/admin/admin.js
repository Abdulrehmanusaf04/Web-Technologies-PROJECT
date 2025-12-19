// Admin Panel JavaScript
// API_URL is declared here and shared across all admin pages
if (typeof window.API_URL === 'undefined') {
    window.API_URL = 'http://localhost:3002/api/products';
}
// Use window.API_URL directly, don't redeclare
var API_URL = window.API_URL;

// Set active navigation based on current page
document.addEventListener('DOMContentLoaded', function() {
    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
    
    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Set active based on current page
    if (currentPage === 'dashboard.html' || currentPage === '') {
        document.querySelector('a[href="dashboard.html"]')?.classList.add('active');
    } else if (currentPage === 'products.html') {
        document.querySelector('a[href="products.html"]')?.classList.add('active');
    } else if (currentPage === 'products-add.html') {
        document.querySelector('a[href="products-add.html"]')?.classList.add('active');
    } else if (currentPage === 'orders.html') {
        document.querySelector('a[href="orders.html"]')?.classList.add('active');
    }
});

// Utility function to show notifications
function showNotification(message, type = 'success') {
    const toastContainer = document.querySelector('.toast-container') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `alert alert-${type === 'success' ? 'success' : 'danger'} alert-dismissible fade show`;
    toast.style.minWidth = '300px';
    toast.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

