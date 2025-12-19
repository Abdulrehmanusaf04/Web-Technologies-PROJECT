// Admin Orders Page JavaScript
const API_BASE_URL = 'http://localhost:3002/api';
let adminToken = '';

$(document).ready(function() {
    // Load orders button
    $('#loadOrdersBtn').on('click', function() {
        const token = $('#adminToken').val().trim();
        if (!token) {
            alert('Please enter admin token');
            return;
        }
        adminToken = token;
        loadOrders();
    });
    
    // Allow Enter key to load orders
    $('#adminToken').on('keypress', function(e) {
        if (e.which === 13) {
            $('#loadOrdersBtn').click();
        }
    });
    
    // Check if token is stored in localStorage
    const savedToken = localStorage.getItem('adminToken');
    if (savedToken) {
        $('#adminToken').val(savedToken);
        adminToken = savedToken;
        loadOrders();
    }
});

function loadOrders() {
    if (!adminToken) {
        alert('Please enter admin token');
        return;
    }
    
    // Save token to localStorage
    localStorage.setItem('adminToken', adminToken);
    
    // Hide all states
    $('#loadingState').show();
    $('#errorState').hide();
    $('#ordersSection').hide();
    
    $.ajax({
        url: `${API_BASE_URL}/admin/orders`,
        method: 'GET',
        headers: {
            'x-admin-token': adminToken
        },
        success: function(response) {
            $('#loadingState').hide();
            displayOrders(response);
        },
        error: function(xhr) {
            $('#loadingState').hide();
            const errorMessage = xhr.responseJSON && xhr.responseJSON.message 
                ? xhr.responseJSON.message 
                : 'Error loading orders. Please check your admin token.';
            $('#errorMessage').text(errorMessage);
            $('#errorState').show();
            
            // Clear invalid token
            if (xhr.status === 401 || xhr.status === 403) {
                localStorage.removeItem('adminToken');
                adminToken = '';
            }
        }
    });
}

function displayOrders(data) {
    const { orders, count } = data;
    
    // Update header
    $('#ordersCount').text(`${count} order${count !== 1 ? 's' : ''} total`);
    
    if (orders.length === 0) {
        $('#ordersList').html('<p style="text-align: center; color: #666; padding: 40px;">No orders found.</p>');
        $('#ordersSection').show();
        return;
    }
    
    // Render orders
    const ordersHtml = orders.map(order => {
        const orderDate = new Date(order.createdAt);
        const formattedDate = orderDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const statusClass = order.status.toLowerCase();
        const shortOrderId = order.orderId.toString().substring(0, 8) + '...';
        
        // Determine next status and button state
        const statusTransitions = {
            'Placed': 'Processing',
            'Processing': 'Delivered',
            'Delivered': null
        };
        
        const nextStatus = statusTransitions[order.status];
        const isDisabled = !nextStatus;
        const buttonText = nextStatus ? `Advance to ${nextStatus}` : 'Already Delivered';
        
        return `
            <div class="order-card" data-order-id="${order.orderId}">
                <div class="order-header">
                    <div class="order-id-section">
                        <div class="order-id-label">Order ID</div>
                        <div class="order-id-value" title="${order.orderId}">${shortOrderId}</div>
                    </div>
                    <div class="order-date-section">
                        <div class="order-date-label">Order Date</div>
                        <div class="order-date-value">${formattedDate}</div>
                    </div>
                </div>
                <div class="order-details">
                    <div class="order-detail-item">
                        <div class="order-detail-label">Customer Email</div>
                        <div class="order-detail-value">${order.customerEmail}</div>
                    </div>
                    <div class="order-detail-item">
                        <div class="order-detail-label">Items</div>
                        <div class="order-detail-value">${order.itemsCount} item${order.itemsCount !== 1 ? 's' : ''}</div>
                    </div>
                    <div class="order-detail-item">
                        <div class="order-detail-label">Total</div>
                        <div class="order-detail-value order-total">$${order.total.toFixed(2)}</div>
                    </div>
                    <div class="order-detail-item">
                        <div class="order-detail-label">Status</div>
                        <div class="order-detail-value">
                            <span class="status-badge ${statusClass}">${order.status}</span>
                        </div>
                    </div>
                </div>
                <div class="order-actions">
                    <button 
                        class="advance-status-btn" 
                        data-order-id="${order.orderId}"
                        data-current-status="${order.status}"
                        ${isDisabled ? 'disabled' : ''}
                    >
                        <i class="fas fa-arrow-right"></i>
                        ${buttonText}
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    $('#ordersList').html(ordersHtml);
    $('#ordersSection').show();
    
    // Attach click handlers to advance buttons
    $('.advance-status-btn').on('click', function() {
        const orderId = $(this).data('order-id');
        const currentStatus = $(this).data('current-status');
        advanceOrderStatus(orderId, currentStatus, $(this));
    });
    
    // Scroll to orders section
    $('html, body').animate({
        scrollTop: $('#ordersSection').offset().top - 100
    }, 500);
}

function advanceOrderStatus(orderId, currentStatus, buttonElement) {
    if (!adminToken) {
        alert('Admin token is required');
        return;
    }
    
    // Disable button during request
    buttonElement.prop('disabled', true);
    buttonElement.html('<i class="fas fa-spinner fa-spin"></i> Processing...');
    
    $.ajax({
        url: `${API_BASE_URL}/admin/orders/${orderId}/advance`,
        method: 'PATCH',
        headers: {
            'x-admin-token': adminToken
        },
        success: function(response) {
            // Show success message
            alert(`Order status updated: ${response.order.previousStatus} → ${response.order.status}`);
            
            // Reload orders to show updated status
            loadOrders();
        },
        error: function(xhr) {
            buttonElement.prop('disabled', false);
            buttonElement.html(`<i class="fas fa-arrow-right"></i> Advance to ${getNextStatus(currentStatus)}`);
            
            const errorMessage = xhr.responseJSON && xhr.responseJSON.message 
                ? xhr.responseJSON.message 
                : 'Error updating order status. Please try again.';
            alert(errorMessage);
        }
    });
}

function getNextStatus(currentStatus) {
    const statusTransitions = {
        'Placed': 'Processing',
        'Processing': 'Delivered',
        'Delivered': null
    };
    return statusTransitions[currentStatus] || 'Unknown';
}

