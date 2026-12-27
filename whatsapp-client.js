/**
 * Shared WhatsApp helper.
 * Opens a WhatsApp chat with the bakery, with a message pre-filled.
 */
(() => {
    const WHATSAPP_NUMBER = '918792668418';

    function buildUrl(message) {
        return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    }

    // Call this synchronously from a click/submit handler so popup blockers allow it.
    function open(message) {
        const url = buildUrl(message);
        // Don't pass 'noopener' as a feature: it makes window.open return null.
        const win = window.open(url, '_blank');
        if (win) {
            win.opener = null;
        } else {
            window.location.href = url;
        }
    }

    function formatDate(value) {
        if (!value) return '';
        const [y, m, d] = value.split('-').map(Number);
        return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
            weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
        });
    }

    function formatTime(value) {
        if (!value) return '';
        const [h, min] = value.split(':').map(Number);
        const date = new Date();
        date.setHours(h, min, 0, 0);
        return date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
    }

    /**
     * Cart-style order form (name, phone, email, notes + items list).
     * getOrder() returns { category, items: string[], total }.
     */
    function bindOrderForm(form, status, getOrder, onSuccess) {
        if (!(form instanceof HTMLFormElement) || !(status instanceof HTMLElement) ||
            typeof getOrder !== 'function' || typeof onSuccess !== 'function') {
            throw new TypeError('Order form controls and callbacks are required.');
        }

        function setStatus(message, state) {
            status.textContent = message;
            if (state) status.dataset.state = state;
            else delete status.dataset.state;
        }

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!form.reportValidity()) return;

            const order = getOrder();
            if (!order || !Array.isArray(order.items) || !order.items.length) {
                setStatus('Add at least one item before sending an order.', 'error');
                return;
            }

            const data = new FormData(form);
            const get = (key) => String(data.get(key) || '').trim();
            const lines = [
                `*New ${order.category} Order – Vienna Bakehouse*`,
                '',
                `*Name:* ${get('customer_name')}`,
                `*Phone:* ${get('customer_phone')}`,
                `*Email:* ${get('customer_email')}`,
                '',
                '*Items:*',
                ...order.items.map((item) => `• ${item}`),
                '',
                `*Subtotal:* ${order.total}`
            ];
            const notes = get('customer_notes');
            if (notes) lines.push('', `*Notes:* ${notes}`);

            open(lines.join('\n'));

            form.reset();
            try {
                onSuccess();
            } catch (error) {
                console.error('The cart could not be cleared.', error);
            }
            setStatus('WhatsApp is opening with your order. Tap send to share it with us, and our team will confirm your pickup.', 'success');
        });
    }

    window.viennaWhatsApp = Object.freeze({ open, buildUrl, formatDate, formatTime, bindOrderForm });
})();
