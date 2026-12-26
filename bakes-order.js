const bakesCartStorageKey = 'vienna-bakes-cart-v1';
const bakesCurrency = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

document.addEventListener('DOMContentLoaded', initializeBakesOrder);

function initializeBakesOrder() {
    const cards = [...document.querySelectorAll('.bakes-product-card')]
        .filter((card) => !card.closest('.bakes-category--empty'));
    const cartDialog = document.getElementById('bakes-order-dialog');
    const cartItems = document.getElementById('bakes-order-items');
    const cartEmpty = document.getElementById('bakes-order-empty');
    const cartTotal = document.getElementById('bakes-order-total');
    const clearCartButton = document.getElementById('bakes-order-clear');
    const orderForm = document.getElementById('bakes-order-form');
    const orderStatus = document.getElementById('bakes-order-status');
    const toast = document.getElementById('bakes-order-toast');

    if (!cards.length || !cartDialog || !cartItems || !cartEmpty || !cartTotal ||
        !clearCartButton || !orderForm || !orderStatus || !toast) {
        console.error('Bakery order markup is incomplete.');
        return;
    }

    const products = cards.map((card) => {
        const title = card.querySelector('h1, h2, h3');
        if (!title) return null;

        const name = title.textContent.trim();
        const priceText = card.querySelector('.bakes-product-price')?.textContent.trim() || '';
        const fixedPrice = /^₹([\d,]+)$/.exec(priceText);
        const category = card.closest('.bakes-category')
            ?.querySelector('.bakes-section-heading h1, .bakes-section-heading h2')
            ?.textContent.trim() || 'Bakery';
        const product = {
            id: createBakesProductId(name),
            name,
            category,
            priceText: priceText || 'Price to be confirmed',
            unitPrice: fixedPrice ? Number(fixedPrice[1].replace(/,/g, '')) : null
        };
        const button = document.createElement('button');
        button.className = 'bakes-add-to-order';
        button.type = 'button';
        button.dataset.bakesId = product.id;
        button.textContent = 'Add to order';
        card.append(button);
        return product;
    }).filter(Boolean);

    const productById = new Map(products.map((product) => [product.id, product]));
    let toastTimer;
    let cart = readBakesCart();
    const cartTrigger = createBakesCartTrigger();

    window.viennaEmail.bindOrderForm(orderForm, orderStatus, () => {
        const hasUnpricedItem = cart.some((item) => productById.get(item.productId).unitPrice === null);
        const total = hasUnpricedItem
            ? 'To be confirmed by the bakery'
            : formatBakesPrice(cart.reduce((sum, item) =>
                sum + productById.get(item.productId).unitPrice * item.quantity, 0));
        return {
            category: 'Bakery',
            items: cart.map((item) => {
                const product = productById.get(item.productId);
                const linePrice = product.unitPrice === null
                    ? product.priceText
                    : formatBakesPrice(product.unitPrice * item.quantity);
                return `${item.quantity} × ${product.name} (${product.category}) — ${linePrice}`;
            }),
            total
        };
    }, () => {
        cart = [];
        saveBakesCart();
        renderCart();
    });

    cards.forEach((card) => {
        card.addEventListener('click', (event) => {
            if (!(event.target instanceof Element)) return;
            const button = event.target.closest('[data-bakes-id]');
            if (!button) return;
            const product = productById.get(button.dataset.bakesId);
            if (!product) {
                console.error('Could not find the selected bakery item.');
                return;
            }
            addBakesItem(product);
        });
    });

    cartItems.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest('[data-bakes-action]');
        if (!button) return;
        updateBakesCartItem(button.dataset.productId, button.dataset.bakesAction);
    });

    clearCartButton.addEventListener('click', () => {
        cart = [];
        saveBakesCart();
        orderForm.reset();
        orderStatus.textContent = '';
        delete orderStatus.dataset.state;
        renderCart();
    });

    document.querySelectorAll('[data-close-bakes-cart]').forEach((button) => {
        button.addEventListener('click', () => cartDialog.close());
    });
    cartDialog.addEventListener('click', (event) => {
        if (event.target === cartDialog) cartDialog.close();
    });
    cartDialog.addEventListener('close', () => {
        cartTrigger.setAttribute('aria-expanded', 'false');
    });

    renderCart();

    function addBakesItem(product) {
        const existingItem = cart.find((item) => item.productId === product.id);
        if (existingItem) existingItem.quantity += 1;
        else cart.push({ productId: product.id, quantity: 1 });
        if (saveBakesCart()) showToast(`${product.name} added to your order.`);
        renderCart();
    }

    function updateBakesCartItem(productId, action) {
        const itemIndex = cart.findIndex((item) => item.productId === productId);
        if (itemIndex === -1) return;
        if (action === 'remove') cart.splice(itemIndex, 1);
        else if (action === 'increase') cart[itemIndex].quantity += 1;
        else if (action === 'decrease') {
            cart[itemIndex].quantity -= 1;
            if (cart[itemIndex].quantity <= 0) cart.splice(itemIndex, 1);
        } else return;

        saveBakesCart();
        renderCart();
    }

    function renderCart() {
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        const countElement = cartTrigger.querySelector('.bakes-cart-count');
        countElement.textContent = String(count);
        cartTrigger.setAttribute('aria-label', `Open bakery order, ${count} ${count === 1 ? 'item' : 'items'}`);
        cartItems.replaceChildren(...cart.map(createBakesCartLine));
        cartEmpty.hidden = cart.length > 0;
        clearCartButton.hidden = cart.length === 0;
        orderForm.hidden = cart.length === 0;

        const hasUnpricedItem = cart.some((item) => productById.get(item.productId).unitPrice === null);
        const subtotal = cart.reduce((sum, item) => {
            const product = productById.get(item.productId);
            return sum + (product.unitPrice || 0) * item.quantity;
        }, 0);
        cartTotal.textContent = hasUnpricedItem
            ? 'To be confirmed'
            : formatBakesPrice(subtotal);
    }

    function createBakesCartLine(item) {
        const product = productById.get(item.productId);
        if (!product) return null;

        const line = document.createElement('article');
        line.className = 'bakes-order-line';
        const details = document.createElement('div');
        const name = document.createElement('h3');
        name.textContent = product.name;
        const meta = document.createElement('p');
        meta.textContent = `${product.category} · ${product.priceText}`;
        details.append(name, meta);

        const price = document.createElement('strong');
        price.textContent = product.unitPrice === null
            ? product.priceText
            : formatBakesPrice(product.unitPrice * item.quantity);

        const controls = document.createElement('div');
        controls.className = 'bakes-order-line-controls';
        controls.setAttribute('aria-label', `Quantity for ${product.name}`);
        controls.append(
            createBakesCartAction('decrease', product.id, '−', 'Remove one'),
            createBakesQuantity(item.quantity),
            createBakesCartAction('increase', product.id, '+', 'Add one'),
            createBakesCartAction('remove', product.id, 'Remove', 'Remove this item')
        );
        line.append(details, price, controls);
        return line;
    }

    function createBakesCartAction(action, productId, text, label) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.bakesAction = action;
        button.dataset.productId = productId;
        button.textContent = text;
        button.setAttribute('aria-label', label);
        return button;
    }

    function createBakesQuantity(quantity) {
        const label = document.createElement('span');
        label.className = 'bakes-order-quantity';
        label.textContent = String(quantity);
        return label;
    }

    function readBakesCart() {
        let storedCart;
        try {
            const serializedCart = window.localStorage.getItem(bakesCartStorageKey);
            if (!serializedCart) return [];
            storedCart = JSON.parse(serializedCart);
        } catch (error) {
            console.error('Could not read the saved bakery order.', error);
            orderStatus.textContent = 'Your saved bakery order could not be loaded.';
            orderStatus.dataset.state = 'error';
            return [];
        }

        if (!Array.isArray(storedCart)) {
            console.error('The saved bakery order has an invalid format.');
            return [];
        }

        return storedCart.filter((item) => {
            const isValid = item && productById.has(item.productId) &&
                Number.isSafeInteger(item.quantity) && item.quantity > 0;
            if (!isValid) console.error('Skipped an invalid saved bakery order item.', item);
            return isValid;
        });
    }

    function saveBakesCart() {
        try {
            window.localStorage.setItem(bakesCartStorageKey, JSON.stringify(cart));
            return true;
        } catch (error) {
            console.error('Could not save the bakery order.', error);
            orderStatus.textContent = 'Your order could not be saved on this device.';
            orderStatus.dataset.state = 'error';
            return false;
        }
    }

    function showToast(message) {
        window.clearTimeout(toastTimer);
        toast.textContent = message;
        toast.classList.add('is-visible');
        toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
    }
}

function createBakesCartTrigger() {
    const header = document.querySelector('.vienna-header');
    const trigger = document.createElement('button');
    trigger.className = 'bakes-cart-trigger';
    trigger.type = 'button';
    trigger.setAttribute('aria-controls', 'bakes-order-dialog');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.innerHTML = '<span>Your order</span><span class="bakes-cart-count">0</span>';

    if (header) header.appendChild(trigger);
    else {
        console.error('Shared navigation is missing; placing the bakery order button at the top of the page.');
        document.body.prepend(trigger);
    }

    trigger.addEventListener('click', () => {
        const dialog = document.getElementById('bakes-order-dialog');
        if (!dialog) {
            console.error('Bakery order dialog is missing.');
            return;
        }
        if (!dialog.open) {
            dialog.showModal();
            trigger.setAttribute('aria-expanded', 'true');
        }
    });

    return trigger;
}

function createBakesProductId(name) {
    return name.toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

function formatBakesPrice(value) {
    return bakesCurrency.format(value);
}
