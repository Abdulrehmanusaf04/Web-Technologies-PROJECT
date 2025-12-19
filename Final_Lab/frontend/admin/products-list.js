// Products List JavaScript
// Use API_URL from admin.js if available, otherwise declare it
if (typeof window.API_URL === 'undefined') {
    window.API_URL = 'http://localhost:3002/api/products';
}
// Use window.API_URL directly, don't redeclare with const
var API_URL = window.API_URL;

let currentPage = 1;
const limit = 10;
let allProducts = [];
let filteredProducts = [];

// Define functions first
function loadProducts(page = 1) {
    currentPage = page;
    
    $('#productsTableContainer').html('<div class="loading-spinner"><div class="spinner"></div><p class="mt-2">Loading products...</p></div>');
    
    $.ajax({
        url: `${API_URL}?page=${currentPage}&limit=${limit}`,
        method: 'GET',
        dataType: 'json',
        timeout: 10000, // 10 second timeout
        success: function(data) {
            console.log('Products API Response:', data);
            console.log('Response type:', typeof data);
            
            try {
                let products = [];
                let pagination = null;
                
                if (Array.isArray(data)) {
                    products = data;
                } else if (data && typeof data === 'object') {
                    if (data.products && Array.isArray(data.products)) {
                        products = data.products;
                    } else if (data.data && Array.isArray(data.data)) {
                        products = data.data;
                    }
                    pagination = data.pagination || null;
                }
                
                console.log('Products extracted:', products.length);
                console.log('Pagination:', pagination);
                
                allProducts = products;
                filteredProducts = products;
                
                if (products.length === 0) {
                    $('#productsTableContainer').html('<p class="text-muted text-center py-4">No products found.</p>');
                } else {
                    displayProducts(products);
                }
                displayPagination(pagination);
            } catch (error) {
                console.error('Error processing products:', error);
                $('#productsTableContainer').html('<p class="text-danger">Error processing data: ' + error.message + '</p>');
            }
        },
        error: function(xhr, status, error) {
            console.error('Error loading products:', {
                status: xhr.status,
                statusText: xhr.statusText,
                error: error,
                response: xhr.responseText
            });
            
            let errorMsg = 'Failed to load products';
            if (xhr.status === 0 || status === 'timeout') {
                errorMsg = 'Cannot connect to server. Make sure the backend is running on port 3002.';
            } else if (xhr.status === 404) {
                errorMsg = 'API endpoint not found.';
            } else {
                errorMsg = `Error ${xhr.status}: ${xhr.statusText || error}`;
            }
            
            $('#productsTableContainer').html(`
                <div class="text-center py-5">
                    <p class="text-danger mb-2"><strong>${errorMsg}</strong></p>
                    <button onclick="loadProducts(${currentPage})" class="btn-admin btn-admin-primary mt-3">
                        <i class="fas fa-redo"></i> Retry
                    </button>
                </div>
            `);
            
            if (typeof showNotification !== 'undefined') {
                showNotification(errorMsg, 'error');
            } else {
                alert(errorMsg);
            }
        }
    });
}

function filterProducts(searchTerm) {
    if (!searchTerm) {
        filteredProducts = allProducts;
    } else {
        const term = searchTerm.toLowerCase();
        filteredProducts = allProducts.filter(product => {
            return (product.name && product.name.toLowerCase().includes(term)) ||
                   (product.category && product.category.toLowerCase().includes(term)) ||
                   (product.description && product.description.toLowerCase().includes(term));
        });
    }
    displayProducts(filteredProducts);
}

function displayProducts(products) {
    console.log('Displaying products:', products.length);
    
    if (!products || products.length === 0) {
        $('#productsTableContainer').html('<p class="text-muted text-center py-4">No products found.</p>');
        return;
    }
    
    // Ensure formatCurrency is available
    const formatCurrencyFunc = typeof formatCurrency !== 'undefined' ? formatCurrency : function(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };
    
    let html = '<div class="table-responsive"><table class="admin-table"><thead><tr>';
    html += '<th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th>';
    html += '</tr></thead><tbody>';
    
    products.forEach(product => {
        const productId = product._id || product.id;
        const productName = (product.name || 'Unnamed').replace(/'/g, "\\'");
        const imageHtml = product.image ? 
            `<img src="${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px; margin-right: 10px;" onerror="this.style.display='none'">` : 
            '<div style="width: 50px; height: 50px; background: #ecf0f1; border-radius: 4px; margin-right: 10px; display: inline-block;"></div>';
        
        html += `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        ${imageHtml}
                        <div>
                            <strong>${product.name || 'Unnamed'}</strong>
                            ${product.description ? `<br><small class="text-muted">${product.description.substring(0, 50)}...</small>` : ''}
                        </div>
                    </div>
                </td>
                <td><span class="badge-admin badge-success">${product.category || 'N/A'}</span></td>
                <td><strong>${formatCurrencyFunc(product.price || 0)}</strong></td>
                <td>
                    <span class="badge-admin ${(product.quantity || 0) > 10 ? 'badge-success' : 'badge-warning'}">
                        ${product.quantity || 0}
                    </span>
                </td>
                <td>
                    <a href="products-edit.html?id=${productId}" class="btn-admin btn-admin-sm btn-admin-warning me-1">
                        <i class="fas fa-edit"></i>
                    </a>
                    <button onclick="deleteProduct('${productId}', '${productName}')" class="btn-admin btn-admin-sm btn-admin-danger">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    $('#productsTableContainer').html(html);
    console.log('Products displayed successfully');
}

function displayPagination(pagination) {
    if (!pagination || pagination.totalPages <= 1) {
        $('#paginationContainer').html('');
        return;
    }
    
    let html = '';
    
    if (pagination.hasPrevPage) {
        html += `<a href="#" class="page-link" onclick="loadProducts(${pagination.currentPage - 1}); return false;">Previous</a>`;
    }
    
    for (let i = 1; i <= pagination.totalPages; i++) {
        if (i === pagination.currentPage) {
            html += `<a href="#" class="page-link active">${i}</a>`;
        } else {
            html += `<a href="#" class="page-link" onclick="loadProducts(${i}); return false;">${i}</a>`;
        }
    }
    
    if (pagination.hasNextPage) {
        html += `<a href="#" class="page-link" onclick="loadProducts(${pagination.currentPage + 1}); return false;">Next</a>`;
    }
    
    html += `<span class="ms-3 text-muted">Page ${pagination.currentPage} of ${pagination.totalPages} (${pagination.totalProducts} total)</span>`;
    
    $('#paginationContainer').html(html);
}

function deleteProduct(id, name) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) {
        return;
    }
    
    $.ajax({
        url: `${API_URL}/${id}`,
        method: 'DELETE',
        success: function() {
            if (typeof showNotification !== 'undefined') {
                showNotification('Product deleted successfully!', 'success');
            } else {
                alert('Product deleted successfully!');
            }
            loadProducts(currentPage);
        },
        error: function(xhr, status, error) {
            console.error('Error deleting product:', error);
            if (typeof showNotification !== 'undefined') {
                showNotification('Failed to delete product', 'error');
            } else {
                alert('Failed to delete product');
            }
        }
    });
}

// Make functions available globally AFTER they're defined
window.loadProducts = loadProducts;
window.deleteProduct = deleteProduct;

// Initialize when document is ready
$(document).ready(function() {
    console.log('Products page loading...');
    console.log('API URL:', API_URL);
    console.log('jQuery ready:', typeof $ !== 'undefined');
    console.log('jQuery version:', typeof $ !== 'undefined' ? $.fn.jquery : 'N/A');
    
    // Ensure jQuery is loaded
    if (typeof $ === 'undefined') {
        console.error('jQuery is not loaded!');
        $('#productsTableContainer').html('<p class="text-danger">Error: jQuery library not loaded. Please check your internet connection.</p>');
        return;
    }
    
    // Test API connection first
    console.log('Testing API connection...');
    $.ajax({
        url: `${API_URL}?limit=1`,
        method: 'GET',
        dataType: 'json',
        timeout: 5000,
        success: function(data) {
            console.log('API connection test successful:', data);
            // Load products after successful connection test
            loadProducts();
        },
        error: function(xhr, status, error) {
            console.error('API connection test failed:', {
                status: xhr.status,
                statusText: xhr.statusText,
                error: error
            });
            
            let errorMsg = 'Cannot connect to backend server. ';
            if (xhr.status === 0 || status === 'timeout') {
                errorMsg += 'Make sure the backend is running on port 3002.';
            } else {
                errorMsg += `Error: ${xhr.status} ${xhr.statusText}`;
            }
            
            $('#productsTableContainer').html(`
                <div class="text-center py-5">
                    <p class="text-danger mb-3"><strong>${errorMsg}</strong></p>
                    <button onclick="location.reload()" class="btn-admin btn-admin-primary">
                        <i class="fas fa-redo"></i> Retry
                    </button>
                </div>
            `);
        }
    });
    
    // Search functionality
    $('#searchInput').on('input', function() {
        filterProducts($(this).val());
    });
});

