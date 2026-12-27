/**
 * Event enquiry form
 * Validates the form and opens WhatsApp with the full enquiry pre-filled.
 */

document.addEventListener('DOMContentLoaded', function () {
    if (!window.viennaWhatsApp) return;

    const bookingForm = document.getElementById('eventBookingForm');
    if (!bookingForm) return;

    function getMinimumDate() {
        const minDate = new Date();
        minDate.setDate(minDate.getDate() + 7);
        minDate.setHours(0, 0, 0, 0);
        return minDate;
    }

    // Set minimum date to 7 days from today
    function setMinimumBookingDate() {
        const dateInput = document.getElementById('eventDate');
        if (!dateInput) return;

        const minDate = getMinimumDate();
        const year = minDate.getFullYear();
        const month = String(minDate.getMonth() + 1).padStart(2, '0');
        const day = String(minDate.getDate()).padStart(2, '0');
        dateInput.setAttribute('min', `${year}-${month}-${day}`);
    }

    setMinimumBookingDate();

    function showErrorMessage(errorText) {
        let errorDiv = bookingForm.parentNode.querySelector('.error-alert');
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'error-alert';
            errorDiv.setAttribute('role', 'alert');
            errorDiv.append(document.createElement('p'));
            bookingForm.parentNode.insertBefore(errorDiv, bookingForm);
        }
        errorDiv.querySelector('p').textContent = `Error: ${errorText}`;
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function clearErrorMessage() {
        const errorDiv = bookingForm.parentNode.querySelector('.error-alert');
        if (errorDiv) errorDiv.remove();
    }

    function validateRequiredFields(form) {
        let isValid = true;

        form.querySelectorAll('[required]').forEach((field) => {
            const empty = !field.value.trim();
            field.classList.toggle('error', empty);
            if (empty) isValid = false;
        });

        return isValid;
    }

    function isDateFarEnough() {
        const dateInput = document.getElementById('eventDate');
        if (!dateInput.value) return true;

        // Parse YYYY-MM-DD as a local date
        const [y, m, d] = dateInput.value.split('-').map(Number);
        const selectedDate = new Date(y, m - 1, d);
        const ok = selectedDate >= getMinimumDate();
        dateInput.classList.toggle('error', !ok);
        return ok;
    }

    const { formatDate, formatTime } = window.viennaWhatsApp;

    function buildMessage(form) {
        const field = (id) => form.querySelector(`#${id}`);
        const eventTypeSelect = field('eventType');
        const eventType = eventTypeSelect.options[eventTypeSelect.selectedIndex]?.text || eventTypeSelect.value;
        const notes = field('message').value.trim();

        const lines = [
            '*New Event Enquiry – Vienna Bakehouse*',
            '',
            `*Name:* ${field('fullName').value.trim()}`,
            `*Phone:* ${field('phone').value.trim()}`,
            `*Email:* ${field('email').value.trim()}`,
            `*Occasion:* ${eventType}`,
            `*Guests:* ${field('guestCount').value.trim()}`,
            `*Preferred date:* ${formatDate(field('eventDate').value)}`,
            `*Preferred time:* ${formatTime(field('eventTime').value)}`
        ];

        if (notes) {
            lines.push('', '*Additional details:*', notes);
        }

        return lines.join('\n');
    }

    function showSuccessMessage() {
        const successDiv = document.getElementById('successMessage');
        if (!successDiv) return;
        successDiv.style.display = 'block';
        successDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setTimeout(() => { successDiv.style.display = 'none'; }, 6000);
    }

    bookingForm.addEventListener('submit', function (e) {
        e.preventDefault();

        if (!validateRequiredFields(this)) {
            showErrorMessage('Please fill all required fields.');
            return;
        }
        if (!isDateFarEnough()) {
            showErrorMessage('Bookings must be made at least 7 days in advance.');
            return;
        }
        if (!this.reportValidity()) return;

        window.viennaWhatsApp.open(buildMessage(this));

        clearErrorMessage();
        showSuccessMessage();
        bookingForm.reset();
        bookingForm.querySelectorAll('.error').forEach((el) => el.classList.remove('error'));
        setMinimumBookingDate();
    });
});
