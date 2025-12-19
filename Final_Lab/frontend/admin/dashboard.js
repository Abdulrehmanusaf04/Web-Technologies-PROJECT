// Dashboard JavaScript
// Use API_URL from admin.js if available, otherwise declare it
if (typeof window.API_URL === 'undefined') {
    window.API_URL = 'http://localhost:3002/api/products';
}
// Use window.API_URL directly, don't redeclare with const
var API_URL = window.API_URL;

// Ensure formatCurrency is available (fallback if admin.js hasn't loaded)
if (typeof formatCurrency === 'undefined') {
    window.formatCurrency = function(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };
}

// Ensure showNotification is available
if (typeof showNotification === 'undefined') {
    window.showNotification = function(message, type = 'success') {
        const toastContainer = document.querySelector('.toast-container') || (function() {
            const container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
            return container;
        })();
        
        const toast = document.createElement('div');
        toast.className = `alert alert-${type === 'success' ? 'success' : 'danger'} alert-dismissible fade show`;
        toast.style.minWidth = '300px';
        toast.style.position = 'fixed';
        toast.style.top = '20px';
        toast.style.right = '20px';
        toast.style.zIndex = '9999';
        toast.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    };
}

// Make functions available globally
window.loadDashboardData = loadDashboardData;
window.formatCurrency = formatCurrency;

$(document).ready(function() {
    console.log('Dashboard loading...');
    console.log('API URL:', API_URL);
    console.log('jQuery ready:', typeof $ !== 'undefined');
    
    // Ensure jQuery is loaded
    if (typeof $ === 'undefined') {
        console.error('jQuery is not loaded!');
        return;
    }
    
    // Load data after a small delay to ensure DOM is ready
    setTimeout(function() {
        loadDashboardData();
    }, 100);
});

function loadDashboardData() {
    console.log('Fetching products from:', `${API_URL}?limit=1000`);
    
    // Show loading state
    $('#recentProducts').html('<div class="loading-spinner"><div class="spinner"></div></div>');
    $('#categoryChart').html('<div class="loading-spinner"><div class="spinner"></div></div>');
    
    // Fetch all products for statistics
    $.ajax({
        url: `${API_URL}?limit=1000`,
        method: 'GET',
        dataType: 'json',
        timeout: 10000, // 10 second timeout
        success: function(data) {
            console.log('API Response received:', data);
            console.log('Response type:', typeof data);
            console.log('Is array?', Array.isArray(data));
            
            try {
                // Handle different response structures
                let products = [];
                if (Array.isArray(data)) {
                    products = data;
                    console.log('Data is array, products:', products.length);
                } else if (data && typeof data === 'object') {
                    if (data.products && Array.isArray(data.products)) {
                        products = data.products;
                        console.log('Data has products array, count:', products.length);
                    } else if (data.data && Array.isArray(data.data)) {
                        products = data.data;
                        console.log('Data has data array, count:', products.length);
                    }
                }
                
                console.log('Final products array length:', products.length);
                console.log('First product:', products[0]);
                
                if (!products || products.length === 0) {
                    console.log('No products found');
                    $('#recentProducts').html('<p class="text-muted">No products found. <a href="products-add.html">Add your first product</a></p>');
                    $('#categoryChart').html('<p class="text-muted">No categories found.</p>');
                    // Still update stats to show 0
                    updateDashboardStats([]);
                } else {
                    console.log('Updating dashboard with', products.length, 'products');
                    updateDashboardStats(products);
                    displayRecentProducts(products);
                    displayCategoryDistribution(products);
                }
            } catch (error) {
                console.error('Error processing response:', error);
                $('#recentProducts').html('<p class="text-danger">Error processing data: ' + error.message + '</p>');
                $('#categoryChart').html('<p class="text-danger">Error processing data</p>');
            }
        },
        error: function(xhr, status, error) {
            console.error('Error loading dashboard data:', {
                status: xhr.status,
                statusText: xhr.statusText,
                error: error,
                response: xhr.responseText
            });
            
            let errorMsg = 'Failed to load dashboard data';
            if (xhr.status === 0 || status === 'timeout') {
                errorMsg = 'Cannot connect to server. Make sure the backend is running on port 3002.';
            } else if (xhr.status === 404) {
                errorMsg = 'API endpoint not found. Check the API URL.';
            } else {
                errorMsg = `Error ${xhr.status}: ${xhr.statusText || error}`;
            }
            
            $('#recentProducts').html(`
                <div class="text-center py-4">
                    <p class="text-danger mb-2"><strong>${errorMsg}</strong></p>
                    <button onclick="loadDashboardData()" class="btn-admin btn-admin-primary mt-2">
                        <i class="fas fa-redo"></i> Retry
                    </button>
                </div>
            `);
            $('#categoryChart').html(`<p class="text-danger">${errorMsg}</p>`);
            
            // Update stats to show 0 if error
            $('#totalProducts').text('0');
            $('#totalCategories').text('0');
            $('#totalValue').text('$0.00');
            $('#totalStock').text('0');
            
            if (typeof showNotification !== 'undefined') {
                showNotification(errorMsg, 'error');
            } else {
                alert(errorMsg);
            }
        }
    });
}

function updateDashboardStats(products) {
    console.log('Updating dashboard stats with', products.length, 'products');
    
    // Total Products
    $('#totalProducts').text(products.length || 0);
    
    // Total Categories
    const categories = [...new Set(products.map(p => p.category).filter(c => c))];
    $('#totalCategories').text(categories.length || 0);
    
    // Total Inventory Value
    const totalValue = products.reduce((sum, p) => {
        const price = parseFloat(p.price) || 0;
        const qty = parseInt(p.quantity) || 0;
        return sum + (price * qty);
    }, 0);
    $('#totalValue').text(formatCurrency(totalValue));
    
    // Total Stock
    const totalStock = products.reduce((sum, p) => {
        return sum + (parseInt(p.quantity) || 0);
    }, 0);
    $('#totalStock').text(totalStock || 0);
    
    console.log('Stats updated:', {
        products: products.length,
        categories: categories.length,
        totalValue: totalValue,
        totalStock: totalStock
    });
}

function displayRecentProducts(products) {
    // Sort by creation date (newest first) and take 5
    // Handle different date formats
    const recent = products
        .map(p => ({
            ...p,
            sortDate: p.createdAt ? new Date(p.createdAt) : (p._id ? new Date(parseInt(p._id.substring(0, 8), 16) * 1000) : new Date(0))
        }))
        .sort((a, b) => b.sortDate - a.sortDate)
        .slice(0, 5)
        .map(p => {
            const { sortDate, ...product } = p;
            return product;
        });
    
    if (recent.length === 0) {
        $('#recentProducts').html('<p class="text-muted">No products found.</p>');
        return;
    }
    
    let html = '<div class="table-responsive"><table class="table table-hover">';
    html += '<thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>';
    html += '<tbody>';
    
    recent.forEach(product => {
        const productId = product._id || product.id;
        html += `
            <tr>
                <td>
                    <strong>${product.name || 'Unnamed'}</strong>
                </td>
                <td><span class="badge-admin badge-success">${product.category || 'N/A'}</span></td>
                <td>${formatCurrency(product.price || 0)}</td>
                <td>${product.quantity || 0}</td>
                <td>
                    <a href="products-edit.html?id=${productId}" class="btn-admin btn-admin-sm btn-admin-warning">
                        <i class="fas fa-edit"></i> Edit
                    </a>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    $('#recentProducts').html(html);
}

function displayCategoryDistribution(products) {
    const categoryCount = {};
    products.forEach(product => {
        const category = product.category || 'Uncategorized';
        categoryCount[category] = (categoryCount[category] || 0) + 1;
    });
    
    if (Object.keys(categoryCount).length === 0) {
        $('#categoryChart').html('<p class="text-muted">No categories found.</p>');
        return;
    }
    
    let html = '<div class="row g-3">';
    Object.entries(categoryCount)
        .sort((a, b) => b[1] - a[1])
        .forEach(([category, count]) => {
            const percentage = ((count / products.length) * 100).toFixed(1);
            html += `
                <div class="col-md-6">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span><strong>${category}</strong></span>
                        <span class="badge-admin badge-success">${count} products</span>
                    </div>
                    <div class="progress" style="height: 20px;">
                        <div class="progress-bar bg-primary" role="progressbar" 
                             style="width: ${percentage}%" 
                             aria-valuenow="${percentage}" 
                             aria-valuemin="0" 
                             aria-valuemax="100">
                            ${percentage}%
                        </div>
                    </div>
                </div>
            `;
        });
    html += '</div>';
    
    $('#categoryChart').html(html);
}

