// Order Preview Page JavaScript
const API_BASE_URL = 'http://localhost:3002/api';

$(document).ready(function() {
    let currentCouponCode = null;
    
    // Load order preview on page load
    loadOrderPreview();
    
    // Apply coupon code
    $('#applyCoupon').on('click', function() {
        const couponCode = $('#couponCode').val().trim();
        if (couponCode) {
            applyCoupon(couponCode);
        } else {
            showCouponMessage('Please enter a coupon code', 'error');
        }
    });
    
    // Allow Enter key to apply coupon
    $('#couponCode').on('keypress', function(e) {
        if (e.which === 13) {
            $('#applyCoupon').click();
        }
    });
    
    // Go back to cart
    $('#goBackBtn').on('click', function() {
        window.location.href = '../index.html';
    });
    
    // Confirm order
    $('#confirmOrderBtn').on('click', function() {
        confirmOrder();
    });
    
    // Load order preview
    function loadOrderPreview(couponCode = null) {
        let url = `${API_BASE_URL}/order/preview`;
        if (couponCode) {
            url += `?coupon=${couponCode}`;
        }
        
        $.ajax({
            url: url,
            method: 'GET',
            xhrFields: {
                withCredentials: true
            },
            success: function(response) {
                if (response.cart && response.cart.length > 0) {
                    renderCartItems(response.cart);
                    renderPricing(response.pricing);
                    currentCouponCode = response.pricing.couponCode;
                    $('#emptyCart').hide();
                    $('#cartItems').show();
                } else {
                    $('#cartItems').hide();
                    $('#emptyCart').show();
                }
            },
            error: function(xhr) {
                console.error('Error loading order preview:', xhr);
                if (xhr.status === 400 && xhr.responseJSON && xhr.responseJSON.message === 'Cart is empty') {
                    $('#cartItems').hide();
                    $('#emptyCart').show();
                } else {
                    alert('Error loading order preview. Please try again.');
                }
            }
        });
    }
    
    // Render cart items
    function renderCartItems(cart) {
        const cartItemsHtml = cart.map(item => `
            <div class="cart-item">
                ${item.image ? `<img src="${item.image}" alt="${item.name}" class="cart-item-image" onerror="this.style.display='none'">` : ''}
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">Price: $${item.unitPrice.toFixed(2)}</div>
                    <div class="cart-item-quantity">Quantity: ${item.quantity}</div>
                </div>
                <div class="cart-item-total">$${item.lineTotal.toFixed(2)}</div>
            </div>
        `).join('');
        
        $('#cartItems').html(cartItemsHtml);
    }
    
    // Render pricing
    function renderPricing(pricing) {
        $('#subtotal').text(`$${pricing.subtotal.toFixed(2)}`);
        $('#grandTotal').text(`$${pricing.total.toFixed(2)}`);
        
        if (pricing.discountPercent > 0) {
            $('#discountPercent').text(pricing.discountPercent);
            $('#discountAmount').text(`-$${pricing.discountAmount.toFixed(2)}`);
            $('#discountRow').show();
            $('#couponCode').val(pricing.couponCode);
            showCouponMessage(`Coupon "${pricing.couponCode}" applied! ${pricing.discountPercent}% discount.`, 'success');
        } else {
            $('#discountRow').hide();
            if (pricing.couponCode === null) {
                $('#couponMessage').text('');
            }
        }
    }
    
    // Apply coupon
    function applyCoupon(couponCode) {
        loadOrderPreview(couponCode);
    }
    
    // Show coupon message
    function showCouponMessage(message, type) {
        const $message = $('#couponMessage');
        $message.text(message);
        $message.removeClass('success error');
        $message.addClass(type);
    }
    
    // Confirm order
    function confirmOrder() {
        const customerEmail = $('#customerEmail').val().trim();
        
        // Validate email
        if (!customerEmail) {
            alert('Please enter your email address');
            $('#customerEmail').focus();
            return;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(customerEmail)) {
            alert('Please enter a valid email address');
            $('#customerEmail').focus();
            return;
        }
        
        // Show loading overlay
        $('#loadingOverlay').show();
        
        // Prepare order data
        const orderData = {
            customerEmail: customerEmail
        };
        
        if (currentCouponCode) {
            orderData.couponCode = currentCouponCode;
        }
        
        // Submit order
        $.ajax({
            url: `${API_BASE_URL}/order/confirm`,
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify(orderData),
            xhrFields: {
                withCredentials: true
            },
            success: function(response) {
                // Redirect to success page
                window.location.href = `/order/success?orderId=${response.orderId}`;
            },
            error: function(xhr) {
                $('#loadingOverlay').hide();
                const errorMessage = xhr.responseJSON && xhr.responseJSON.message 
                    ? xhr.responseJSON.message 
                    : 'Error placing order. Please try again.';
                alert(errorMessage);
            }
        });
    }
});

