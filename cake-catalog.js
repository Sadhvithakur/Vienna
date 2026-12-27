const cakeProducts = [
    {
        id: 'plum-cake',
        name: 'Plum Cake',
        category: 'Vienna classic',
        description: 'A rich, traditional cake made for sharing.',
        image: '/media/plum cake.png',
        sizes: [
            { label: '250 g', price: 595 },
            { label: '500 g', price: 1100 },
            { label: '1 kg', price: 1900 }
        ]
    },
    {
        id: 'carrot-walnut',
        name: 'Carrot Walnut Cake',
        category: 'House favourite',
        description: 'Carrot, walnuts, and a tender, warmly spiced crumb.',
        image: '/media/Rustic Chocolate Leaf Carrot Cake.png',
        sizes: [
            { label: '300 g', price: 645 },
            { label: '500 g', price: 1025 },
            { label: '1 kg', price: 1899 }
        ]
    },
    {
        id: 'blueberry-chocolate',
        name: 'Blueberry Chocolate Cake',
        category: 'Signature cake',
        description: 'A rich chocolate cake with bright blueberry notes.',
        image: '/media/Elegant Blueberry Rosemary Crescent Cake.png',
        sizes: [
            { label: '300 g', price: 645 },
            { label: '500 g', price: 1025 },
            { label: '1 kg', price: 1899 }
        ]
    },
    {
        id: 'strawberry-chocolate',
        name: 'Strawberry Chocolate Cake',
        category: 'Signature cake',
        description: 'A celebration of strawberry and chocolate.',
        image: '/media/straw.png',
        sizes: [
            { label: '300 g', price: 645 },
            { label: '500 g', price: 1025 },
            { label: '1 kg', price: 1899 }
        ]
    },
    {
        id: 'chocolate-truffle',
        name: 'Chocolate Truffle Cake',
        category: 'Chocolate collection',
        description: 'Deep chocolate flavour in a classic celebration cake.',
        image: '/media/Elegant Dark Chocolate Ganache Cake.png',
        sizes: [
            { label: '300 g', price: 595 },
            { label: '500 g', price: 945 },
            { label: '1 kg', price: 1699 }
        ]
    },
    {
        id: 'new-york-cheesecake',
        name: 'Classic New York Cheesecake',
        category: 'Cheesecake',
        description: 'A smooth, classic cheesecake with a rich, creamy centre.',
        image: '/media/Basque Cheesecake with Blueberries and Cream.png',
        sizes: [
            { label: '500 g', price: 1299 },
            { label: '1 kg', price: 2299 }
        ]
    },
    {
        id: 'basque-cheesecake',
        name: 'Basque Cheesecake',
        category: 'Cheesecake',
        description: 'Creamy cheesecake finished with a deeply caramelized top.',
        image: '/media/c1.webp',
        sizes: [
            { label: '500 g', price: 1299 },
            { label: '1 kg', price: 2299 }
        ]
    },
    {
        id: 'strawberry-cheesecake',
        name: 'Strawberry Cheesecake',
        category: 'Cheesecake',
        description: 'A creamy cheesecake with a fresh strawberry finish.',
        image: '/media/b.png',
        sizes: [
            { label: '500 g', price: 1499 },
            { label: '1 kg', price: 2499 }
        ]
    }
];

const cakeCartStorageKey = 'vienna-cake-cart-v1';
const cakeProductById = new Map(cakeProducts.map((product) => [product.id, product]));
const cakeCurrency = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

document.addEventListener('DOMContentLoaded', initializeCakeCatalog);

function initializeCakeCatalog() {
    const catalogView = document.getElementById('cake-catalog-view');
    const orderView = document.getElementById('custom-order-view');

    if (!catalogView || !orderView) {
        console.error('Cake catalog markup is incomplete.');
        return;
    }

    // /cakes/custom-cake is the clean URL; ?custom=1 is kept for old links.
    const path = window.location.pathname.replace(/\/+$/, '');
    const customOrderRequested = path === '/cakes/custom-cake' ||
        new URLSearchParams(window.location.search).get('custom') === '1';
    catalogView.hidden = customOrderRequested;
    orderView.hidden = !customOrderRequested;

    const cakePageLink = document.querySelector('.vienna-nav a[href="/cakes"]');
    if (cakePageLink) {
        cakePageLink.setAttribute('aria-current', 'page');
    }

    if (customOrderRequested) {
        document.title = 'Custom Cake Order | Vienna Bakehouse & Kitchen, Koramangala';
        setPageMeta(
            'https://viennabakehouse.com/cakes/custom-cake',
            'Order a custom cake from Vienna Bakehouse & Kitchen in Koramangala, Bengaluru. Choose your size, flavour, frosting and design, and send your request on WhatsApp.'
        );
        return;
    }

    const productGrid = document.getElementById('cake-grid');
    const sizeDialog = document.getElementById('cake-size-dialog');
    const cartDialog = document.getElementById('cake-cart-dialog');
    const sizeTitle = document.getElementById('cake-size-title');
    const sizeOptions = document.getElementById('cake-size-options');
    const cartItems = document.getElementById('cake-cart-items');
    const cartEmpty = document.getElementById('cake-cart-empty');
    const cartTotal = document.getElementById('cake-cart-total');
    const clearCartButton = document.getElementById('cake-cart-clear');
    const toast = document.getElementById('cake-toast');
    const orderForm = document.getElementById('cake-order-form');
    const orderStatus = document.getElementById('cake-order-status');

    if (!productGrid || !sizeDialog || !cartDialog || !sizeTitle || !sizeOptions ||
        !cartItems || !cartEmpty || !cartTotal || !clearCartButton || !toast ||
        !orderForm || !orderStatus) {
        console.error('Cake catalog controls are incomplete.');
        return;
    }

    let cart = readCakeCart(showCakeToast);
    let activeProduct = null;
    let toastTimer;

    renderProductCards(productGrid);
    const cartTrigger = createCartTrigger();
    window.viennaWhatsApp.bindOrderForm(orderForm, orderStatus, () => ({
        category: 'Cake',
        items: cart.map((item) => {
            const product = cakeProductById.get(item.productId);
            return `${item.quantity} × ${product.name} (${item.sizeLabel}) — ${formatCakePrice(item.unitPrice * item.quantity)}`;
        }),
        total: formatCakePrice(cart.reduce((total, item) => total + item.unitPrice * item.quantity, 0))
    }), () => {
        cart = [];
        saveCakeCart();
        renderCart();
    });
    renderCart();

    productGrid.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        const trigger = event.target.closest('[data-cake-id]');
        if (!trigger) return;

        activeProduct = cakeProductById.get(trigger.dataset.cakeId);
        if (!activeProduct) {
            console.error('Could not find the selected cake.');
            return;
        }

        openSizeDialog(activeProduct);
    });

    sizeOptions.addEventListener('click', (event) => {
        if (!(event.target instanceof Element) || !activeProduct) return;
        const option = event.target.closest('[data-size-index]');
        if (!option) return;

        const selectedSize = activeProduct.sizes[Number(option.dataset.sizeIndex)];
        if (!selectedSize) {
            console.error('Could not find the selected cake size.');
            return;
        }

        addCakeToCart(activeProduct, selectedSize);
        sizeDialog.close();
    });

    cartItems.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        const actionButton = event.target.closest('[data-cart-action]');
        if (!actionButton) return;

        updateCartItem(actionButton.dataset.productId, actionButton.dataset.sizeLabel, actionButton.dataset.cartAction);
    });

    clearCartButton.addEventListener('click', () => {
        cart = [];
        const saved = saveCakeCart();
        renderCart();
        if (saved) showCakeToast('Your cake cart has been cleared.');
    });

    document.querySelectorAll('[data-close-size]').forEach((button) => {
        button.addEventListener('click', () => sizeDialog.close());
    });

    document.querySelectorAll('[data-close-cart]').forEach((button) => {
        button.addEventListener('click', () => cartDialog.close());
    });

    sizeDialog.addEventListener('click', (event) => {
        if (event.target === sizeDialog) sizeDialog.close();
    });

    cartDialog.addEventListener('click', (event) => {
        if (event.target === cartDialog) cartDialog.close();
    });

    cartDialog.addEventListener('close', () => {
        cartTrigger.setAttribute('aria-expanded', 'false');
    });

    function openSizeDialog(product) {
        sizeTitle.textContent = product.name;
        sizeOptions.innerHTML = product.sizes.map((size, index) => `
            <button class="cake-size-option" type="button" data-size-index="${index}">
                <span>${size.label}</span>
                <strong>${formatCakePrice(size.price)}</strong>
                <span aria-hidden="true">+</span>
            </button>
        `).join('');

        sizeDialog.showModal();
    }

    function addCakeToCart(product, size) {
        const existingItem = cart.find((item) =>
            item.productId === product.id && item.sizeLabel === size.label
        );

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                productId: product.id,
                sizeLabel: size.label,
                unitPrice: size.price,
                quantity: 1
            });
        }

        const saved = saveCakeCart();
        renderCart();
        if (saved) showCakeToast(`${product.name} · ${size.label} added to your cart.`);
    }

    function updateCartItem(productId, sizeLabel, action) {
        const itemIndex = cart.findIndex((item) =>
            item.productId === productId && item.sizeLabel === sizeLabel
        );
        if (itemIndex === -1) return;

        if (action === 'remove') {
            cart.splice(itemIndex, 1);
        } else if (action === 'increase') {
            cart[itemIndex].quantity += 1;
        } else if (action === 'decrease') {
            cart[itemIndex].quantity -= 1;
            if (cart[itemIndex].quantity <= 0) cart.splice(itemIndex, 1);
        } else {
            return;
        }

        saveCakeCart();
        renderCart();
    }

    function renderCart() {
        const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0);
        const totalPrice = cart.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
        const count = cartTrigger.querySelector('.cake-cart-count');

        count.textContent = String(totalQuantity);
        cartTrigger.setAttribute('aria-label', `Open cart, ${totalQuantity} ${totalQuantity === 1 ? 'item' : 'items'}`);
        cartItems.replaceChildren();

        cart.forEach((item) => {
            const product = cakeProductById.get(item.productId);
            if (!product) return;

            const line = document.createElement('article');
            line.className = 'cake-cart-line';

            const details = document.createElement('div');
            const name = document.createElement('h3');
            name.className = 'cake-cart-line-name';
            name.textContent = product.name;
            const size = document.createElement('p');
            size.className = 'cake-cart-line-size';
            size.textContent = `${item.sizeLabel} · ${formatCakePrice(item.unitPrice)} each`;
            details.append(name, size);

            const price = document.createElement('strong');
            price.className = 'cake-cart-line-price';
            price.textContent = formatCakePrice(item.unitPrice * item.quantity);

            const controls = document.createElement('div');
            controls.className = 'cake-cart-line-controls';
            controls.setAttribute('aria-label', `Quantity for ${product.name}, ${item.sizeLabel}`);
            controls.append(
                createCartActionButton('decrease', product.id, item.sizeLabel, '−', 'Remove one'),
                createQuantityLabel(item.quantity),
                createCartActionButton('increase', product.id, item.sizeLabel, '+', 'Add one')
            );
            controls.append(createCartActionButton('remove', product.id, item.sizeLabel, 'Remove', 'Remove this item'));

            line.append(details, price, controls);
            cartItems.append(line);
        });

        cartEmpty.hidden = cart.length > 0;
        clearCartButton.hidden = cart.length === 0;
        orderForm.hidden = cart.length === 0;
        cartTotal.textContent = formatCakePrice(totalPrice);
    }

    function createCartActionButton(action, productId, sizeLabel, text, label) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.cartAction = action;
        button.dataset.productId = productId;
        button.dataset.sizeLabel = sizeLabel;
        button.textContent = text;
        button.setAttribute('aria-label', label);
        if (action === 'remove') button.className = 'cake-cart-remove';
        return button;
    }

    function createQuantityLabel(quantity) {
        const label = document.createElement('span');
        label.className = 'cake-cart-quantity';
        label.textContent = String(quantity);
        return label;
    }

    function saveCakeCart() {
        try {
            window.localStorage.setItem(cakeCartStorageKey, JSON.stringify(cart));
            return true;
        } catch (error) {
            console.error('Could not save the cake cart.', error);
            showCakeToast('Cart changes could not be saved for later; they remain only for this visit.');
            return false;
        }
    }

    function showCakeToast(message) {
        window.clearTimeout(toastTimer);
        toast.textContent = message;
        toast.classList.add('is-visible');
        toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
    }
}

function createCartTrigger() {
    const header = document.querySelector('.vienna-header');

    const trigger = document.createElement('button');
    trigger.className = 'cake-cart-trigger';
    trigger.type = 'button';
    trigger.setAttribute('aria-controls', 'cake-cart-dialog');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.innerHTML = '<span>Your cart</span><span class="cake-cart-count">0</span>';

    if (header) {
        header.appendChild(trigger);
    } else {
        console.error('Shared navigation is missing; placing the cake cart button at the top of the page.');
        document.body.prepend(trigger);
    }

    trigger.addEventListener('click', () => {
        const cartDialog = document.getElementById('cake-cart-dialog');
        if (!cartDialog) {
            console.error('Cake cart dialog is missing.');
            return;
        }
        if (cartDialog.open) return;
        cartDialog.showModal();
        trigger.setAttribute('aria-expanded', 'true');
    });

    return trigger;
}

function renderProductCards(productGrid) {
    productGrid.innerHTML = cakeProducts.map((product) => {
        const lowestPrice = Math.min(...product.sizes.map((size) => size.price));
        return `
            <article class="cake-product-card">
                <div class="cake-card-image">
                    <img src="${encodeURI(product.image)}" alt="${product.name}" loading="lazy">
                    <button class="cake-size-trigger" type="button" data-cake-id="${product.id}"
                        aria-label="Choose a size for ${product.name}" aria-haspopup="dialog">
                        <span aria-hidden="true">+</span><span>Choose size</span>
                    </button>
                </div>
                <div class="cake-card-body">
                    <p class="cake-kicker">${product.category}</p>
                    <div class="cake-card-title-row">
                        <h3>${product.name}</h3>
                        <p class="cake-from-price">From ${formatCakePrice(lowestPrice)}</p>
                    </div>
                    <p class="cake-card-description">${product.description}</p>
                </div>
            </article>
        `;
    }).join('');
}

function readCakeCart(reportError) {
    let storedCart;
    try {
        const serializedCart = window.localStorage.getItem(cakeCartStorageKey);
        if (!serializedCart) return [];
        storedCart = JSON.parse(serializedCart);
    } catch (error) {
        console.error('Could not read the saved cake cart.', error);
        reportError('Your saved cart could not be loaded. Please add your cakes again.');
        return [];
    }

    if (!Array.isArray(storedCart)) {
        console.error('The saved cake cart has an invalid format.');
        reportError('Your saved cart could not be loaded. Please add your cakes again.');
        return [];
    }

    let skippedInvalidItem = false;
    const validItems = storedCart.filter((item) => {
        const product = item && cakeProductById.get(item.productId);
        const size = product && product.sizes.find((option) =>
            option.label === item.sizeLabel && option.price === item.unitPrice
        );
        const isValid = Boolean(size) &&
            Number.isSafeInteger(item.quantity) &&
            item.quantity > 0;
        if (!isValid) {
            console.error('Skipped an invalid saved cake cart item.', item);
            skippedInvalidItem = true;
        }
        return isValid;
    });

    if (skippedInvalidItem) {
        reportError('One or more saved cart items could not be restored.');
    }

    return validItems;
}

function formatCakePrice(value) {
    return cakeCurrency.format(value);
}

function setPageMeta(canonicalUrl, description) {
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = canonicalUrl;
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = canonicalUrl;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) metaDescription.content = description;
}
