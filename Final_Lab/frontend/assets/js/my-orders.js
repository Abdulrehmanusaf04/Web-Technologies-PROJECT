// My Orders Page JavaScript
const API_BASE_URL = 'http://localhost:3002/api';

$(document).ready(function() {
    // Handle form submission
    $('#emailForm').on('submit', function(e) {
        e.preventDefault();
        const email = $('#emailInput').val().trim();
        
        if (email) {
            loadOrders(email);
        }
    });
    
    // Check if email is in URL query parameter
    const urlParams = new URLSearchParams(window.location.search);
    const emailFromUrl = urlParams.get('email');
    if (emailFromUrl) {
        $('#emailInput').val(emailFromUrl);
        loadOrders(emailFromUrl);
    }
});

function loadOrders(email) {
    // Hide all states
    $('#loadingState').show();
    $('#errorState').hide();
    $('#noOrdersState').hide();
    $('#ordersSection').hide();
    
    $.ajax({
        url: `${API_BASE_URL}/order/my-orders?email=${encodeURIComponent(email)}`,
        method: 'GET',
        success: function(response) {
            $('#loadingState').hide();
            
            if (response.orders && response.orders.length > 0) {
                displayOrders(response);
            } else {
                $('#noOrdersState').show();
            }
        },
        error: function(xhr) {
            $('#loadingState').hide();
            const errorMessage = xhr.responseJSON && xhr.responseJSON.message 
                ? xhr.responseJSON.message 
                : 'Error loading orders. Please try again.';
            $('#errorMessage').text(errorMessage);
            $('#errorState').show();
        }
    });
}

function displayOrders(data) {
    const { email, orders, count } = data;
    
    // Update header
    $('#ordersTitle').text(`Orders for ${email}`);
    $('#ordersCount').text(`${count} order${count !== 1 ? 's' : ''} found`);
    
    // Render orders
    const ordersHtml = orders.map(order => {
        const orderDate = new Date(order.date);
        const formattedDate = orderDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const statusClass = order.status.toLowerCase();
        const shortOrderId = order.orderId.toString().substring(0, 8) + '...';
        
        return `
            <div class="order-card">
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
                        <div class="order-detail-label">Total</div>
                        <div class="order-detail-value order-total">$${order.total.toFixed(2)}</div>
                    </div>
                    <div class="order-detail-item">
                        <div class="order-detail-label">Status</div>
                        <div class="order-detail-value">
                            <span class="status-badge ${statusClass}">${order.status}</span>
                        </div>
                    </div>
                    ${order.discountAmount > 0 ? `
                    <div class="order-detail-item">
                        <div class="order-detail-label">Discount</div>
                        <div class="order-detail-value" style="color: #28a745;">-$${order.discountAmount.toFixed(2)}</div>
                    </div>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
    
    $('#ordersList').html(ordersHtml);
    $('#ordersSection').show();
    
    // Scroll to orders section
    $('html, body').animate({
        scrollTop: $('#ordersSection').offset().top - 100
    }, 500);
}

