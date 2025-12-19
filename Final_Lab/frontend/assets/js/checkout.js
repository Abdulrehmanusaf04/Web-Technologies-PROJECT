$(document).ready(function() {
    // Show address form when "Add New Address" is clicked
    $('#showAddressForm').on('click', function() {
        $('#addressForm').slideDown();
        $('.address-cards .address-card').removeClass('selected');
        $('.btn-select-address').text('Select');
        $(this).hide();
    });

    // Select address card
    $('.address-card').on('click', function() {
        $('.address-card').removeClass('selected');
        $(this).addClass('selected');
        $('.btn-select-address').text('Select');
        $(this).find('.btn-select-address').text('Selected');
        $('#addressForm').slideUp();
        $('#showAddressForm').show();
    });

    // Select payment method
    $('.payment-method').on('click', function() {
        $('.payment-method').removeClass('selected');
        $(this).addClass('selected');
        $(this).find('input[type="radio"]').prop('checked', true);
    });

    // Form validation
    $('#placeOrderBtn').on('click', function(e) {
        e.preventDefault();
        let isValid = true;
        let firstErrorField = null;

        // Reset validation states
        $('.form-control').removeClass('is-invalid is-valid');
        $('.invalid-feedback').hide();

        // Check if address form is visible (new address being added)
        if ($('#addressForm').is(':visible')) {
            // Validate Full Name
            const fullName = $('#fullName').val().trim();
            if (fullName.length < 3) {
                $('#fullName').addClass('is-invalid');
                $('#fullName').siblings('.invalid-feedback').show();
                isValid = false;
                if (!firstErrorField) firstErrorField = $('#fullName');
            }

            // Validate Email
            const email = $('#email').val().trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                $('#email').addClass('is-invalid');
                $('#email').siblings('.invalid-feedback').show();
                isValid = false;
                if (!firstErrorField) firstErrorField = $('#email');
            }

            // Validate Phone
            const phone = $('#phone').val().trim();
            const phoneRegex = /^\d+$/;
            if (!phoneRegex.test(phone) || phone.length < 10) {
                $('#phone').addClass('is-invalid');
                $('#phone').siblings('.invalid-feedback').show();
                isValid = false;
                if (!firstErrorField) firstErrorField = $('#phone');
            }

            // Validate Address
            const address = $('#address').val().trim();
            if (address === '') {
                $('#address').addClass('is-invalid');
                $('#address').siblings('.invalid-feedback').show();
                isValid = false;
                if (!firstErrorField) firstErrorField = $('#address');
            }

            // Validate City
            const city = $('#city').val().trim();
            if (city === '') {
                $('#city').addClass('is-invalid');
                $('#city').siblings('.invalid-feedback').show();
                isValid = false;
                if (!firstErrorField) firstErrorField = $('#city');
            }

            // Validate Postal Code
            const postalCode = $('#postalCode').val().trim();
            const postalRegex = /^\d+$/;
            if (!postalRegex.test(postalCode) || postalCode.length < 4 || postalCode.length > 6) {
                $('#postalCode').addClass('is-invalid');
                $('#postalCode').siblings('.invalid-feedback').show();
                isValid = false;
                if (!firstErrorField) firstErrorField = $('#postalCode');
            }

            // Validate Country
            const country = $('#country').val();
            if (country === '') {
                $('#country').addClass('is-invalid');
                $('#country').siblings('.invalid-feedback').show();
                isValid = false;
                if (!firstErrorField) firstErrorField = $('#country');
            }
        } else {
            // Check if an address is selected
            if (!$('.address-card').hasClass('selected')) {
                isValid = false;
                alert('Please select a delivery address or add a new one.');
            }
        }

        // Validate Payment Method
        const paymentMethod = $('input[name="payment"]:checked').attr('id');
        if (!paymentMethod) {
            isValid = false;
            alert('Please select a payment method.');
        }

        // If form is valid, proceed to thank you page
        if (isValid) {
            window.location.href = 'thankyou.html';
        } else {
            // Scroll to the first error field
            if (firstErrorField) {
                $('html, body').animate({
                    scrollTop: firstErrorField.offset().top - 100
                }, 500);
            }
        }
    });
});