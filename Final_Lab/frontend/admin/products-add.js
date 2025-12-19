// Add Product JavaScript
// Use API_URL from admin.js if available, otherwise declare it
if (typeof window.API_URL === 'undefined') {
    window.API_URL = 'http://localhost:3002/api/products';
}
// Use window.API_URL directly, don't redeclare with const
var API_URL = window.API_URL;

$(document).ready(function() {
    console.log('Add product page loaded');
    
    if (typeof $ === 'undefined') {
        console.error('jQuery is not loaded!');
        return;
    }
    
    $('#addProductForm').on('submit', function(e) {
        e.preventDefault();
        console.log('Form submitted');
        addProduct();
    });
});

function addProduct() {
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
    const submitBtn = $('#addProductForm button[type="submit"]');
    const originalText = submitBtn.html();
    submitBtn.html('<i class="fas fa-spinner fa-spin"></i> Adding...').prop('disabled', true);
    
    console.log('Sending product data:', productData);
    
    $.ajax({
        url: API_URL,
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(productData),
        dataType: 'json',
        timeout: 10000,
        success: function(data) {
            console.log('Product added successfully:', data);
            if (typeof showNotification !== 'undefined') {
                showNotification('Product added successfully!', 'success');
            } else {
                alert('Product added successfully!');
            }
            setTimeout(() => {
                window.location.href = 'products.html';
            }, 1500);
        },
        error: function(xhr, status, error) {
            console.error('Error adding product:', {
                status: xhr.status,
                statusText: xhr.statusText,
                error: error,
                response: xhr.responseText
            });
            
            let errorMsg = 'Failed to add product';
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

