/**
 * Event booking form submission
 * Handles form submission and email sending
 */

document.addEventListener('DOMContentLoaded', function () {
    // Get form element
    const bookingForm = document.getElementById('eventBookingForm');
    if (!bookingForm) return;

    // Set minimum date to 7 days from today
    function setMinimumBookingDate() {
        const dateInput = document.getElementById('eventDate');
        if (!dateInput) return;

        const today = new Date();
        const minDate = new Date(today);
        minDate.setDate(minDate.getDate() + 7);

        // Format date as YYYY-MM-DD for the min attribute
        const year = minDate.getFullYear();
        const month = String(minDate.getMonth() + 1).padStart(2, '0');
        const day = String(minDate.getDate()).padStart(2, '0');
        const minDateString = `${year}-${month}-${day}`;

        dateInput.setAttribute('min', minDateString);
        console.log(`✅ Event booking minimum date set to: ${minDateString}`);
    }

    // Apply minimum date restriction on form load
    setMinimumBookingDate();

    // Form validation - check required fields
    function validateRequiredFields(form) {
        const requiredFields = form.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                field.classList.add('error');
            } else {
                field.classList.remove('error');
            }
        });

        // Validate event date is at least 7 days from today
        const eventDateValue = document.getElementById('eventDate').value;
        if (eventDateValue) {
            const selectedDate = new Date(eventDateValue);
            const today = new Date();
            const minDate = new Date(today);
            minDate.setDate(minDate.getDate() + 7);

            // Set time to midnight for accurate comparison
            selectedDate.setHours(0, 0, 0, 0);
            minDate.setHours(0, 0, 0, 0);

            if (selectedDate < minDate) {
                isValid = false;
                document.getElementById('eventDate').classList.add('error');
                showErrorMessage('Bookings must be made at least 7 days in advance.');
            }
        }

        return isValid;
    }

    // Show success message
    function showSuccessMessage() {
        const successDiv = document.getElementById('successMessage');
        if (successDiv) {
            successDiv.style.display = 'block';
            successDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    // Show error message
    function showErrorMessage(errorText = 'Failed to send booking request. Please try again.') {
        let errorDiv = bookingForm.parentNode.querySelector('.error-alert');
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'error-alert';
            errorDiv.setAttribute('role', 'alert');
            const errorTextElement = document.createElement('p');
            errorDiv.append(errorTextElement);
            bookingForm.parentNode.insertBefore(errorDiv, bookingForm);
        }
        errorDiv.querySelector('p').textContent = `Error: ${errorText}`;
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Handle form submission
    bookingForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        // Validate required fields
        if (!validateRequiredFields(this)) {
            console.warn('⚠ Please fill all required fields');
            showErrorMessage('Please fill all required fields.');
            return;
        }
        if (!this.reportValidity()) return;

        if (!window.viennaEmail || !window.viennaEmail.isAvailable('event')) {
            console.error('The email service is unavailable.');
            showErrorMessage('The email service is unavailable. Please try again later or call the café.');
            return;
        }

        // Get submit button
        const submitButton = this.querySelector('button[type="submit"]');
        if (!submitButton) {
            console.error('Event booking submit button was not found.');
            showErrorMessage('The form could not be sent. Please call the café.');
            return;
        }
        const originalButtonText = submitButton.textContent;

        // Show loading state
        submitButton.disabled = true;
        submitButton.textContent = 'Sending...';

        try {
            await window.viennaEmail.sendForm(this);
            showSuccessMessage();
            bookingForm.reset();
            bookingForm.querySelectorAll('.error').forEach((el) => el.classList.remove('error'));
            setMinimumBookingDate();
            const errorDiv = bookingForm.parentNode.querySelector('.error-alert');
            if (errorDiv) errorDiv.remove();
            setTimeout(() => {
                const successDiv = document.getElementById('successMessage');
                if (successDiv) successDiv.style.display = 'none';
            }, 4000);
        } catch (error) {
            console.error('EmailJS failed to send the event enquiry.', error);
            showErrorMessage('We could not send your enquiry. Please try again or call the café.');
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
        }
    });
});
