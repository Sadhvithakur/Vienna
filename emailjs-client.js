(() => {
    let initializedClient = null;
    let initializedPublicKey = '';
    const templateAliases = [
        ['customer_name', 'customerName', 'fullName', 'full_name', 'name', 'from_name'],
        ['customer_phone', 'customerPhone', 'phone', 'phone_number'],
        ['customer_email', 'customerEmail', 'email', 'from_email', 'reply_to'],
        ['occasion', 'eventType', 'event_type'],
        ['pickup_date', 'pickupDate', 'eventDate', 'event_date', 'date'],
        ['pickup_time', 'pickupTime', 'eventTime', 'event_time', 'time'],
        ['guestCount', 'guest_count'],
        ['cake_size', 'cakeSize', 'size'],
        ['flavour', 'flavor', 'base_flavour', 'base_flavor', 'baseFlavour', 'baseFlavor'],
        ['frosting', 'frosting_style', 'frostingStyle'],
        ['dietary', 'dietary_requirements', 'dietaryRequirements'],
        ['cake_message', 'cakeMessage', 'message'],
        ['design_notes', 'designNotes']
    ];
    const templateDefaults = {
        occasion: 'Not specified',
        pickup_date: 'Not specified',
        pickup_time: 'Not specified',
        cake_size: 'Not specified',
        flavour: 'Not specified',
        frosting: 'Not specified',
        dietary: 'Not specified',
        cake_message: 'None',
        design_notes: 'None'
    };

    function getConfig() {
        return window.emailConfig || null;
    }

    function isAvailable(templateType = 'order') {
        const config = getConfig();
        return Boolean(
            window.emailjs &&
            typeof window.emailjs.init === 'function' &&
            typeof window.emailjs.send === 'function' &&
            typeof window.emailjs.sendForm === 'function' &&
            config &&
            config.publicKey &&
            config.serviceId &&
            config.toEmail &&
            (templateType === 'event' ? config.eventTemplateId : config.orderTemplateId)
        );
    }

    function prepareClient(templateType = 'order') {
        if (!isAvailable(templateType)) {
            throw new Error('EmailJS is unavailable or not configured.');
        }

        const config = getConfig();
        if (initializedClient !== window.emailjs || initializedPublicKey !== config.publicKey) {
            window.emailjs.init({ publicKey: config.publicKey });
            initializedClient = window.emailjs;
            initializedPublicKey = config.publicKey;
        }

        return {
            client: window.emailjs,
            config,
            templateId: templateType === 'event' ? config.eventTemplateId : config.orderTemplateId
        };
    }

    function normalizeTemplateParams(templateParams) {
        const normalized = { ...templateParams };
        for (const aliases of templateAliases) {
            const value = aliases
                .map((key) => normalized[key])
                .find((candidate) => candidate !== undefined && candidate !== null && String(candidate).trim());
            if (value === undefined) continue;

            for (const key of aliases) {
                if (normalized[key] === undefined || normalized[key] === null || !String(normalized[key]).trim()) {
                    normalized[key] = value;
                }
            }
        }

        for (const [key, fallback] of Object.entries(templateDefaults)) {
            if (normalized[key] === undefined || normalized[key] === null || !String(normalized[key]).trim()) {
                normalized[key] = fallback;
            }
        }
        return normalized;
    }

    function getFormParams(form) {
        const formData = new FormData(form);
        const params = {};
        for (const [key, value] of formData.entries()) {
            if (typeof value === 'string') params[key] = value.trim();
        }

        return normalizeTemplateParams(params);
    }

    function formatCakeOrderDetails(params) {
        return [
            `Name: ${params.customer_name}`,
            `Phone: ${params.customer_phone}`,
            `Email: ${params.customer_email}`,
            `Occasion: ${params.occasion}`,
            `Pickup date: ${params.pickup_date}`,
            `Pickup time: ${params.pickup_time}`,
            `Cake size: ${params.cake_size}`,
            `Flavour: ${params.flavour}`,
            `Frosting: ${params.frosting}`,
            `Dietary requirements: ${params.dietary}`,
            `Cake message: ${params.cake_message}`,
            `Design notes: ${params.design_notes}`
        ].join('\n');
    }

    function send(templateParams, templateType = 'order') {
        const { client, config, templateId } = prepareClient(templateType);
        return client.send(config.serviceId, templateId, normalizeTemplateParams({
            ...templateParams,
            order_type: templateParams.order_type || 'Custom cake order',
            to_email: config.toEmail
        }));
    }

    function sendForm(form) {
        if (!(form instanceof HTMLFormElement)) {
            throw new TypeError('EmailJS requires a form element.');
        }

        const templateParams = getFormParams(form);
        const isEventEnquiry = Boolean(templateParams.guestCount || templateParams.guest_count);
        const templateType = isEventEnquiry ? 'event' : 'order';
        const { client, config, templateId } = prepareClient(templateType);
        const originalMessage = templateParams.message;
        const orderDetails = formatCakeOrderDetails(templateParams);
        templateParams.order_type = templateParams.order_type ||
            (isEventEnquiry ? 'Event enquiry' : 'Custom cake order');
        templateParams.order_details = orderDetails;
        templateParams.order_summary = orderDetails;
        templateParams.message = isEventEnquiry
            ? (originalMessage || 'None')
            : orderDetails;

        return client.send(config.serviceId, templateId, normalizeTemplateParams({
            ...templateParams,
            to_email: config.toEmail
        }));
    }

    function sendOrder(form, order) {
        if (!(form instanceof HTMLFormElement) || !order || !Array.isArray(order.items)) {
            throw new TypeError('A valid order form and item list are required.');
        }
        if (!order.items.length) {
            throw new Error('Add at least one item before sending an order.');
        }

        const formData = new FormData(form);
        const fullName = String(formData.get('customer_name') || '').trim();
        const phone = String(formData.get('customer_phone') || '').trim();
        const email = String(formData.get('customer_email') || '').trim();
        const notes = String(formData.get('customer_notes') || '').trim();
        if (!fullName || !phone || !email) {
            throw new Error('Name, phone number, and email address are required.');
        }
        const itemList = order.items.join('\n');
        const message = [
            `${order.category} pickup order`,
            `Customer: ${fullName}`,
            `Phone: ${phone}`,
            `Email: ${email}`,
            '',
            'Items:',
            itemList,
            `Subtotal: ${order.total}`,
            `Customer notes: ${notes || 'None'}`
        ].join('\n');

        return send({
            fullName,
            customer_name: fullName,
            from_name: fullName,
            name: fullName,
            phone,
            customer_phone: phone,
            phone_number: phone,
            email,
            customer_email: email,
            from_email: email,
            reply_to: email,
            eventType: `${order.category} pickup order`,
            order_type: `${order.category} pickup order`,
            order_category: order.category,
            order_items: itemList,
            order_details: itemList,
            order_total: order.total,
            total: order.total,
            customer_notes: notes || 'None',
            subject: `${order.category} pickup order request`,
            message
        }, 'order');
    }

    function bindOrderForm(form, status, getOrder, onSuccess) {
        if (!(form instanceof HTMLFormElement) || !(status instanceof HTMLElement) ||
            typeof getOrder !== 'function' || typeof onSuccess !== 'function') {
            throw new TypeError('Order form controls and callbacks are required.');
        }

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (!form.reportValidity()) return;

            const submitButton = form.querySelector('button[type="submit"]');
            if (!submitButton) {
                console.error('Order form submit button was not found.');
                setStatus('The request could not be sent. Please call the café.', 'error');
                return;
            }

            if (!isAvailable('order')) {
                console.error('EmailJS is unavailable or not configured.');
                setStatus('Email is temporarily unavailable. Please try again or call the café.', 'error');
                return;
            }

            const originalText = submitButton.textContent;
            submitButton.disabled = true;
            submitButton.textContent = 'Sending…';
            setStatus('', '');

            try {
                await sendOrder(form, getOrder());
            } catch (error) {
                console.error('EmailJS failed to send the pickup order.', error);
                setStatus('We could not send your request. Please try again; your cart is unchanged.', 'error');
                submitButton.disabled = false;
                submitButton.textContent = originalText;
                return;
            }

            form.reset();
            try {
                onSuccess();
            } catch (error) {
                console.error('The order was sent, but the cart could not be cleared.', error);
            }
            setStatus('Your request was sent. Our team will contact you to confirm your pickup.', 'success');
            submitButton.disabled = false;
            submitButton.textContent = originalText;
        });

        function setStatus(message, state) {
            status.textContent = message;
            if (state) status.dataset.state = state;
            else delete status.dataset.state;
        }
    }

    window.viennaEmail = Object.freeze({
        isAvailable,
        send,
        sendForm,
        sendOrder,
        bindOrderForm
    });
})();
