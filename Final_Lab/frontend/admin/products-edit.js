// Edit Product JavaScript
// Use API_URL from admin.js if available, otherwise declare it
if (typeof window.API_URL === 'undefined') {
    window.API_URL = 'http://localhost:3002/api/products';
}
// Use window.API_URL directly, don't redeclare with const
var API_URL = window.API_URL;

$(document).ready(function() {
    console.log('Edit product page loaded');
    
    if (typeof $ === 'undefined') {
        console.error('jQuery is not loaded!');
        return;
    }
    
    // Get product ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    console.log('Product ID from URL:', productId);
    
    if (!productId) {
        if (typeof showNotification !== 'undefined') {
            showNotification('Product ID not found', 'error');
        } else {
            alert('Product ID not found');
        }
        setTimeout(() => {
            window.location.href = 'products.html';
        }, 2000);
        return;
    }
    
    loadProduct(productId);
    $('#updateProductForm').on('submit', function(e) {
        e.preventDefault();
        console.log('Update form submitted');
        updateProduct(productId);
    });
});

function loadProduct(id) {
    console.log('Loading product:', id);
    
    $.ajax({
        url: `${API_URL}/${id}`,
        method: 'GET',
        dataType: 'json',
        timeout: 10000,
        success: function(product) {
            console.log('Product loaded:', product);
            
            // Populate form
            $('#productId').val(product._id);
            $('#productName').val(product.name || '');
            $('#productCategory').val(product.category || '');
            $('#productPrice').val(product.price || '');
            $('#productQuantity').val(product.quantity || '');
            $('#productImage').val(product.image || '');
            $('#productDescription').val(product.description || '');
            
            // Show form
            $('#loadingSpinner').hide();
            $('#editProductForm').show();
        },
        error: function(xhr, status, error) {
            console.error('Error loading product:', {
                status: xhr.status,
                statusText: xhr.statusText,
                error: error
            });
            
            let errorMsg = 'Failed to load product';
            if (xhr.status === 0 || status === 'timeout') {
                errorMsg = 'Cannot connect to server. Make sure the backend is running.';
            } else if (xhr.status === 404) {
                errorMsg = 'Product not found.';
            } else {
                errorMsg = `Error ${xhr.status}: ${xhr.statusText || error}`;
            }
            
            if (typeof showNotification !== 'undefined') {
                showNotification(errorMsg, 'error');
            } else {
                alert(errorMsg);
            }
            $('#loadingSpinner').html(`<p class="text-danger">${errorMsg}. <a href="products.html">Go back</a></p>`);
        }
    });
}

function updateProduct(id) {
    const productData = {
        name: $('#productName').val().trim(),
        category: $('#productCategory').val().trim(),
        price: parseFloat($('#productPrice').val()) || 0,
        quantity: parseInt($('#productQuantity').val()) || 0,
        image: $('#productImage').val().trim(),
        description: $('#productDescription').val().trim()
    };
    
    // Validation
    if (!productData.name || !productData.category || !productData.price) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Show loading
    const submitBtn = $('#updateProductForm button[type="submit"]');
    const originalText = submitBtn.html();
    submitBtn.html('<i class="fas fa-spinner fa-spin"></i> Updating...').prop('disabled', true);
    
    console.log('Updating product:', id, productData);
    
    $.ajax({
        url: `${API_URL}/${id}`,
        method: 'PUT',
        contentType: 'application/json',
        data: JSON.stringify(productData),
        dataType: 'json',
        timeout: 10000,
        success: function(data) {
            console.log('Product updated successfully:', data);
            if (typeof showNotification !== 'undefined') {
                showNotification('Product updated successfully!', 'success');
            } else {
                alert('Product updated successfully!');
            }
            setTimeout(() => {
                window.location.href = 'products.html';
            }, 1500);
        },
        error: function(xhr, status, error) {
            console.error('Error updating product:', {
                status: xhr.status,
                statusText: xhr.statusText,
                error: error,
                response: xhr.responseText
            });
            
            let errorMsg = 'Failed to update product';
            if (xhr.status === 0 || status === 'timeout') {
                errorMsg = 'Cannot connect to server. Make sure the backend is running.';
            } else if (xhr.responseJSON && xhr.responseJSON.message) {
                errorMsg = xhr.responseJSON.message;
            } else {
                errorMsg = `Error ${xhr.status}: ${xhr.statusText || error}`;
            }
            
            if (typeof showNotification !== 'undefined') {
                showNotification(errorMsg, 'error');
            } else {
                alert(errorMsg);
            }
            submitBtn.html(originalText).prop('disabled', false);
        }
    });
}

