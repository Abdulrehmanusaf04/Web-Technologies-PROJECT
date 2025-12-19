// Order Success Page JavaScript
const API_BASE_URL = 'http://localhost:3002/api';

$(document).ready(function() {
    // Get order ID from URL query parameter
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('orderId');
    
    if (!orderId) {
        showError('Order ID is missing from the URL.');
        return;
    }
    
    // Load order details
    loadOrderDetails(orderId);
    
    // View orders button
    $('#viewOrdersBtn').on('click', function(e) {
        e.preventDefault();
        // Get email from order details and navigate to my orders page
        const orderEmail = $('#orderEmail').text();
        if (orderEmail && orderEmail !== '-') {
            window.location.href = `/my-orders?email=${encodeURIComponent(orderEmail)}`;
        } else {
            window.location.href = '/my-orders';
        }
    });
});

function loadOrderDetails(orderId) {
    $('#loadingState').show();
    $('#errorState').hide();
    
    $.ajax({
        url: `${API_BASE_URL}/order/success?orderId=${orderId}`,
        method: 'GET',
        xhrFields: {
            withCredentials: true
        },
        success: function(response) {
            $('#loadingState').hide();
            if (response.order) {
                renderOrderDetails(response.order);
            } else {
                showError('Order details not found.');
            }
        },
        error: function(xhr) {
            $('#loadingState').hide();
            const errorMessage = xhr.responseJSON && xhr.responseJSON.message 
                ? xhr.responseJSON.message 
                : 'Error loading order details. Please try again.';
            showError(errorMessage);
        }
    });
}

function renderOrderDetails(order) {
    // Order basic details
    $('#orderId').text(order._id);
    $('#orderEmail').text(order.customerEmail);
    
    // Format date
    const orderDate = new Date(order.createdAt);
    $('#orderDate').text(orderDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }));
    
    // Status badge
    const status = order.status.toLowerCase();
    $('#orderStatus').text(order.status);
    $('#orderStatus').removeClass('placed processing delivered');
    $('#orderStatus').addClass(status);
    
    // Render order items
    renderOrderItems(order.items);
    
    // Render pricing
    $('#subtotal').text(`$${order.subtotal.toFixed(2)}`);
    $('#total').text(`$${order.total.toFixed(2)}`);
    
    if (order.discountAmount > 0) {
        $('#discountAmount').text(`-$${order.discountAmount.toFixed(2)}`);
        $('#discountRow').show();
    } else {
        $('#discountRow').hide();
    }
}

function renderOrderItems(items) {
    const itemsHtml = items.map(item => `
        <div class="order-item">
            <div class="order-item-details">
                <div class="order-item-name">${item.name}</div>
                <div class="order-item-info">
                    Price: $${item.unitPrice.toFixed(2)} × Quantity: ${item.quantity}
                </div>
            </div>
            <div class="order-item-total">$${item.lineTotal.toFixed(2)}</div>
        </div>
    `).join('');
    
    $('#orderItems').html(itemsHtml);
}

function showError(message) {
    $('#errorMessage').text(message);
    $('#errorState').show();
}

