$(document).ready(function() {
    // Initialize Bootstrap toasts
    const successToast = new bootstrap.Toast(document.getElementById('successToast'));
    const errorToast = new bootstrap.Toast(document.getElementById('errorToast'));

    // Base URL for API
    const API_URL = 'http://localhost:3002/api/products';

    // State variables
    let products = [];
    let isEditing = false;
    let currentEditId = null;
    let currentPage = 1;
    const limit = 10; // Products per page
    let paginationInfo = null;

    // DOM elements
    const $productForm = $('#userForm'); // Keeping ID same to match your HTML
    const $productsList = $('#usersList'); // Keeping ID same to match your HTML
    const $loadingSpinner = $('#loadingSpinner');
    const $productsCount = $('#usersCount');
    const $submitBtn = $('#submitBtn');
    const $formTitle = $('#formTitle');
    const $resetFormBtn = $('#resetFormBtn');

    // Show notification
    function showNotification(message, type = 'success') {
        if (type === 'success') {
            $('#successMessage').text(message);
            successToast.show();
        } else {
            $('#errorMessage').text(message);
            errorToast.show();
        }
    }

    // Show/Hide loading
    function showLoading() { $loadingSpinner.show(); $productsList.hide(); }
    function hideLoading() { $loadingSpinner.hide(); $productsList.show(); }

    // Fetch products with pagination
    function fetchProducts(page = currentPage) {
        currentPage = page;
        showLoading();
        $.ajax({
            url: `${API_URL}?page=${currentPage}&limit=${limit}`,
            method: 'GET',
            success: function(data) {
                // Handle different response structures
                // New API returns { products: [...], pagination: {...} }
                // Old format might be just array
                if (Array.isArray(data)) {
                    products = data;
                    paginationInfo = null;
                } else if (data.products) {
                    products = data.products;
                    paginationInfo = data.pagination;
                } else {
                    products = [];
                    paginationInfo = null;
                }
                renderProducts(products);
                renderPagination();
                hideLoading();
            },
            error: function(xhr, status, error) {
                hideLoading();
                showNotification('Failed to load products', 'error');
                console.error(error);
            }
        });
    }

    // Create Product
    function createProduct(productData) {
        showLoading();
        $.ajax({
            url: API_URL,
            method: 'POST',
            data: JSON.stringify(productData),
            contentType: 'application/json',
            success: function(data) {
                // Refresh products list to show new product
                fetchProducts(currentPage);
                hideLoading();
                showNotification('Product created successfully!');
                resetForm();
            },
            error: function(xhr) {
                hideLoading();
                showNotification('Error creating product', 'error');
            }
        });
    }

    // Update Product
    function updateProduct(id, productData) {
        showLoading();
        $.ajax({
            url: `${API_URL}/${id}`,
            method: 'PUT', // Check if your backend uses PUT or PATCH
            data: JSON.stringify(productData),
            contentType: 'application/json',
            success: function(data) {
                // Refresh products list
                fetchProducts(currentPage);
                hideLoading();
                showNotification('Product updated successfully!');
                resetForm();
            },
            error: function(xhr) {
                hideLoading();
                showNotification('Error updating product', 'error');
            }
        });
    }

    // Delete Product
    function deleteProduct(id) {
        if (!confirm('Are you sure you want to delete this product?')) return;
        
        showLoading();
        $.ajax({
            url: `${API_URL}/${id}`,
            method: 'DELETE',
            success: function() {
                // Refresh products list
                fetchProducts(currentPage);
                hideLoading();
                showNotification('Product deleted!');
            },
            error: function(xhr) {
                hideLoading();
                showNotification('Error deleting product', 'error');
            }
        });
    }

    // Render List
    function renderProducts(items) {
        if (!items || items.length === 0) {
            $productsList.html('<div class="text-center py-5"><p>No products found</p></div>');
            return;
        }

        let html = '';
        items.forEach(item => {
            // FIX: Use _id for MongoDB, fallback to id
            const itemId = item._id || item.id; 
            
            html += `
                <div class="card post-item mb-3">
                    <div class="card-body">
                        <div class="d-flex align-items-start">
                            <div class="user-avatar bg-primary text-white">
                                ${item.name.charAt(0).toUpperCase()}
                            </div>
                            <div class="flex-grow-1 ms-3">
                                <h5 class="card-title">${item.name}</h5>
                                <p class="card-text mb-1">
                                    <strong>Price:</strong> $${item.price || 0}
                                </p>
                                <p class="card-text mb-1">
                                    <strong>Quantity:</strong> ${item.quantity || 0}
                                </p>
                                ${item.category ? `<p class="card-text mb-1"><strong>Category:</strong> ${item.category}</p>` : ''}
                                <p class="card-text text-muted">
                                    ${item.description || 'No description'}
                                </p>
                            </div>
                            <div class="action-buttons">
                                <button class="btn btn-sm btn-outline-primary edit-btn" data-id="${itemId}">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${itemId}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        $productsList.html(html);
        
        // Update product count with pagination info
        if (paginationInfo) {
            const start = (paginationInfo.currentPage - 1) * paginationInfo.limit + 1;
            const end = Math.min(start + items.length - 1, paginationInfo.totalProducts);
            $productsCount.text(`Showing ${start}-${end} of ${paginationInfo.totalProducts} products`);
        } else {
            $productsCount.text(`${items.length} Product(s)`);
        }
    }

    // Render pagination controls
    function renderPagination() {
        const $paginationContainer = $('#paginationContainer');
        
        if (!paginationInfo || paginationInfo.totalPages <= 1) {
            $paginationContainer.html('');
            return;
        }

        let paginationHTML = '<nav aria-label="Product pagination"><ul class="pagination justify-content-center">';
        
        // Previous button
        if (paginationInfo.hasPrevPage) {
            paginationHTML += `<li class="page-item"><a class="page-link" href="#" onclick="goToPage(${paginationInfo.currentPage - 1}); return false;">Previous</a></li>`;
        } else {
            paginationHTML += `<li class="page-item disabled"><span class="page-link">Previous</span></li>`;
        }
        
        // Page numbers
        const maxPagesToShow = 5;
        let startPage = Math.max(1, paginationInfo.currentPage - Math.floor(maxPagesToShow / 2));
        let endPage = Math.min(paginationInfo.totalPages, startPage + maxPagesToShow - 1);
        
        if (endPage - startPage < maxPagesToShow - 1) {
            startPage = Math.max(1, endPage - maxPagesToShow + 1);
        }
        
        if (startPage > 1) {
            paginationHTML += `<li class="page-item"><a class="page-link" href="#" onclick="goToPage(1); return false;">1</a></li>`;
            if (startPage > 2) {
                paginationHTML += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
            }
        }
        
        for (let i = startPage; i <= endPage; i++) {
            if (i === paginationInfo.currentPage) {
                paginationHTML += `<li class="page-item active"><span class="page-link">${i}</span></li>`;
            } else {
                paginationHTML += `<li class="page-item"><a class="page-link" href="#" onclick="goToPage(${i}); return false;">${i}</a></li>`;
            }
        }
        
        if (endPage < paginationInfo.totalPages) {
            if (endPage < paginationInfo.totalPages - 1) {
                paginationHTML += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
            }
            paginationHTML += `<li class="page-item"><a class="page-link" href="#" onclick="goToPage(${paginationInfo.totalPages}); return false;">${paginationInfo.totalPages}</a></li>`;
        }
        
        // Next button
        if (paginationInfo.hasNextPage) {
            paginationHTML += `<li class="page-item"><a class="page-link" href="#" onclick="goToPage(${paginationInfo.currentPage + 1}); return false;">Next</a></li>`;
        } else {
            paginationHTML += `<li class="page-item disabled"><span class="page-link">Next</span></li>`;
        }
        
        paginationHTML += '</ul></nav>';
        $paginationContainer.html(paginationHTML);
    }

    // Go to specific page
    window.goToPage = function(page) {
        fetchProducts(page);
        // Scroll to top of products list
        $('html, body').animate({
            scrollTop: $productsList.offset().top - 100
        }, 300);
    }

    // Form Submit
    $productForm.on('submit', function(e) {
        e.preventDefault();
        
        // Mapping input fields to Product properties
        const productData = {
            name: $('#userName').val().trim(),
            price: parseFloat($('#userEmail').val()) || 0,
            quantity: parseInt($('#userPhone').val()) || 0,
            image: $('#userWebsite').val().trim(),
            category: $('#productCategory').val().trim(),
            description: $('#productDescription').val().trim()
        };
        
        if (isEditing && currentEditId) {
            updateProduct(currentEditId, productData);
        } else {
            createProduct(productData);
        }
    });

    // Handle Edit Click
    $(document).on('click', '.edit-btn', function() {
        const id = $(this).data('id'); // Keep as String for MongoDB
        const product = products.find(p => p._id === id || p.id === id);
        
        if (product) {
            $('#userName').val(product.name || '');
            $('#userEmail').val(product.price || '');
            $('#userPhone').val(product.quantity || '');
            $('#userWebsite').val(product.image || '');
            $('#productCategory').val(product.category || '');
            $('#productDescription').val(product.description || '');
            
            isEditing = true;
            currentEditId = id;
            $formTitle.text('Edit Product');
            $submitBtn.html('Update Product');
            $resetFormBtn.show();
        }
    });

    // Handle Delete Click
    $(document).on('click', '.delete-btn', function() {
        const id = $(this).data('id'); // Keep as String
        deleteProduct(id);
    });

    // Reset Form
    function resetForm() {
        $productForm[0].reset();
        isEditing = false;
        currentEditId = null;
        $formTitle.text('Add New Product');
        $submitBtn.html('Add Product');
        $resetFormBtn.hide();
    }
    
    $resetFormBtn.click(resetForm);

    // Initial Load
    fetchProducts();
});