// Orders List Management
const API_BASE_URL = 'http://localhost:3002/api';

$(document).ready(function() {
    loadOrders();
});

function loadOrders() {
    showLoading();
    
    $.ajax({
        url: `${API_BASE_URL}/admin/orders`,
        method: 'GET',
        success: function(response) {
            hideLoading();
            if (response.orders && response.orders.length > 0) {
                renderOrders(response.orders);
                $('#ordersCount').text(`${response.count} order${response.count !== 1 ? 's' : ''} total`);
            } else {
                showNoOrders();
            }
        },
        error: function(xhr) {
            hideLoading();
            showError('Failed to load orders. Please try again.');
            console.error('Error loading orders:', xhr);
        }
    });
}

function renderOrders(orders) {
    const ordersHtml = `
        <div class="table-responsive">
            <table class="table table-hover">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Customer Email</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${orders.map(order => {
                        const orderDate = new Date(order.createdAt);
                        const formattedDate = orderDate.toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        });
                        
                        const shortOrderId = order.orderId.toString().substring(0, 8) + '...';
                        const statusClass = order.status.toLowerCase();
                        
                        // Determine next status
                        const statusTransitions = {
                            'Placed': 'Processing',
                            'Processing': 'Delivered',
                            'Delivered': null
                        };
                        const nextStatus = statusTransitions[order.status];
                        const isDisabled = !nextStatus;
                        const buttonText = nextStatus ? `Advance to ${nextStatus}` : 'Delivered';
                        
                        return `
                            <tr>
                                <td>
                                    <code title="${order.orderId}">${shortOrderId}</code>
                                </td>
                                <td>${order.customerEmail}</td>
                                <td>${order.itemsCount} item${order.itemsCount !== 1 ? 's' : ''}</td>
                                <td><strong>$${order.total.toFixed(2)}</strong></td>
                                <td>
                                    <span class="badge bg-${getStatusColor(order.status)}">${order.status}</span>
                                </td>
                                <td>${formattedDate}</td>
                                <td>
                                    <button 
                                        class="btn-admin btn-admin-sm btn-admin-success advance-status-btn" 
                                        data-order-id="${order.orderId}"
                                        data-current-status="${order.status}"
                                        ${isDisabled ? 'disabled' : ''}
                                        onclick="advanceOrderStatus('${order.orderId}', '${order.status}', this)"
                                    >
                                        <i class="fas fa-arrow-right"></i> ${buttonText}
                                    </button>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    $('#ordersTableContainer').html(ordersHtml);
}

function getStatusColor(status) {
    const colors = {
        'Placed': 'warning',
        'Processing': 'info',
        'Delivered': 'success'
    };
    return colors[status] || 'secondary';
}

function advanceOrderStatus(orderId, currentStatus, buttonElement) {
    const $btn = $(buttonElement);
    const originalHtml = $btn.html();
    
    // Disable button and show loading
    $btn.prop('disabled', true);
    $btn.html('<i class="fas fa-spinner fa-spin"></i> Processing...');
    
    $.ajax({
        url: `${API_BASE_URL}/admin/orders/${orderId}/advance`,
        method: 'PATCH',
        success: function(response) {
            // Use showNotification if available, otherwise alert
            if (typeof showNotification !== 'undefined') {
                showNotification(`Order status updated: ${response.order.previousStatus} → ${response.order.status}`, 'success');
            } else {
                alert(`Order status updated: ${response.order.previousStatus} → ${response.order.status}`);
            }
            // Reload orders to show updated status
            loadOrders();
        },
        error: function(xhr) {
            $btn.prop('disabled', false);
            $btn.html(originalHtml);
            
            const errorMessage = xhr.responseJSON && xhr.responseJSON.message 
                ? xhr.responseJSON.message 
                : 'Error updating order status. Please try again.';
            
            // Use showNotification if available, otherwise alert
            if (typeof showNotification !== 'undefined') {
                showNotification(errorMessage, 'error');
            } else {
                alert(errorMessage);
            }
        }
    });
}

function showLoading() {
    $('#ordersTableContainer').html(`
        <div class="loading-spinner">
            <div class="spinner"></div>
            <p class="mt-2 text-muted">Loading orders...</p>
        </div>
    `);
}

function hideLoading() {
    // Loading will be replaced by content
}

function showNoOrders() {
    $('#ordersTableContainer').html(`
        <div class="text-center py-5">
            <i class="fas fa-shopping-cart fa-3x text-muted mb-3"></i>
            <p class="text-muted">No orders found.</p>
        </div>
    `);
}

function showError(message) {
    $('#ordersTableContainer').html(`
        <div class="alert alert-danger">
            <i class="fas fa-exclamation-circle me-2"></i>${message}
        </div>
    `);
}

// Make function available globally
window.loadOrders = loadOrders;
window.advanceOrderStatus = advanceOrderStatus;

