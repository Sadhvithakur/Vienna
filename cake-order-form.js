document.addEventListener('DOMContentLoaded', function () {
    const formContainer = document.getElementById('cake-order-form-container');
    if (!formContainer) {
        console.error('Custom cake form container was not found.');
        return;
    }

    formContainer.innerHTML = getFormHTML();
    initializeForm();
});

function getFormHTML() {
    return `
        <div class="cake-form-wrap custom-cake-order">
            <nav class="custom-order-progress" aria-label="Custom cake order progress">
                <div
                    class="custom-progress-meter"
                    id="order-progress"
                    role="progressbar"
                    aria-label="Required order details completed"
                    aria-valuemin="0"
                    aria-valuemax="3"
                    aria-valuenow="0"
                    aria-valuetext="0 of 3 required sections complete">
                    <span class="custom-progress-fill" id="order-progress-fill"></span>
                </div>
                <ol class="custom-progress-list">
                    <li><a href="#contact-section" data-progress-step="0" aria-current="step"><span class="custom-progress-number">01</span><span>Your details</span></a></li>
                    <li><a href="#pickup-section" data-progress-step="1"><span class="custom-progress-number">02</span><span>Pickup</span></a></li>
                    <li><a href="#cake-details-section" data-progress-step="2"><span class="custom-progress-number">03</span><span>Cake design</span></a></li>
                    <li><a href="#review-section" data-progress-step="3"><span class="custom-progress-number">04</span><span>Review</span></a></li>
                </ol>
            </nav>

            <form id="custom-cake-order-form" class="custom-order-form" novalidate>

                <section class="custom-order-section" id="contact-section" aria-labelledby="contact-section-title">
                    <div class="custom-order-section-heading">
                        <p class="cake-kicker">First, the essentials</p>
                        <h2 id="contact-section-title">Tell us about <em>yourself.</em></h2>
                        <p>So our team knows who to reach when your cake is ready.</p>
                    </div>
                    <div class="custom-form-grid">
                        <div class="field">
                            <label for="f-name">Full name <span aria-hidden="true">*</span></label>
                            <input type="text" id="f-name" name="customer_name" placeholder="Your name" autocomplete="name" required>
                        </div>
                        <div class="field">
                            <label for="f-phone">Phone number <span aria-hidden="true">*</span></label>
                            <input type="tel" id="f-phone" name="customer_phone" placeholder="90090 90XXX" autocomplete="tel" inputmode="tel" required>
                        </div>
                        <div class="field custom-field-full">
                            <label for="f-email">Email address <span aria-hidden="true">*</span></label>
                            <input type="email" id="f-email" name="customer_email" placeholder="you@example.com" autocomplete="email" required>
                        </div>
                    </div>
                </section>

                <section class="custom-order-section" id="pickup-section" aria-labelledby="pickup-section-title">
                    <div class="custom-order-section-heading">
                        <p class="cake-kicker">A date to celebrate</p>
                        <h2 id="pickup-section-title">The <em>occasion.</em></h2>
                    </div>
                    <div class="pickup-note">
                        <i class="ti ti-map-pin" aria-hidden="true"></i>
                        <p><strong>Pickup only</strong> — collect your cake from Vienna Bakehouse &amp; Kitchen. We do not offer delivery.</p>
                    </div>
                    <div class="custom-form-grid">
                        <div class="field">
                            <label id="occasion-label" for="occasion-trigger">Occasion <span aria-hidden="true">*</span></label>
                            <div class="custom-select-wrap" id="occasion-select">
                                <input type="hidden" id="f-occasion" name="occasion">
                                <button
                                    class="custom-select-trigger"
                                    type="button"
                                    id="occasion-trigger"
                                    aria-labelledby="occasion-label occasion-value"
                                    aria-controls="occasion-options"
                                    aria-expanded="false"
                                    aria-haspopup="listbox"
                                    aria-describedby="occasion-error">
                                    <span id="occasion-value">Choose an occasion</span>
                                    <span class="custom-select-chevron" aria-hidden="true"></span>
                                </button>
                                <div
                                    class="custom-select-options"
                                    id="occasion-options"
                                    role="listbox"
                                    aria-labelledby="occasion-label"
                                    hidden>
                                    <button class="custom-select-option" type="button" role="option" data-value="Birthday" aria-selected="false" tabindex="-1">Birthday</button>
                                    <button class="custom-select-option" type="button" role="option" data-value="Anniversary" aria-selected="false" tabindex="-1">Anniversary</button>
                                    <button class="custom-select-option" type="button" role="option" data-value="Wedding" aria-selected="false" tabindex="-1">Wedding</button>
                                    <button class="custom-select-option" type="button" role="option" data-value="Baby shower" aria-selected="false" tabindex="-1">Baby shower</button>
                                    <button class="custom-select-option" type="button" role="option" data-value="Graduation" aria-selected="false" tabindex="-1">Graduation</button>
                                    <button class="custom-select-option" type="button" role="option" data-value="Corporate event" aria-selected="false" tabindex="-1">Corporate event</button>
                                    <button class="custom-select-option" type="button" role="option" data-value="Other" aria-selected="false" tabindex="-1">Other</button>
                                </div>
                            </div>
                            <p class="custom-field-error" id="occasion-error" aria-live="polite"></p>
                        </div>
                        <div class="field">
                            <label for="f-date">Pickup date <span aria-hidden="true">*</span></label>
                            <input type="date" id="f-date" name="pickup_date" required>
                        </div>
                    </div>
                </section>

                <section class="custom-order-section" id="cake-details-section" aria-labelledby="cake-details-title">
                    <div class="custom-order-section-heading">
                        <p class="cake-kicker">Made just for you</p>
                        <h2 id="cake-details-title">Design your <em>dream cake.</em></h2>
                        <p>Share the details that will help our bakers bring your idea to life.</p>
                    </div>

                    <fieldset class="custom-choice-group">
                        <legend>Cake size <span aria-hidden="true">*</span></legend>
                        <input type="hidden" id="f-size" name="cake_size">
                        <div class="custom-choice-grid" id="size-grid">
                            <button class="custom-choice" type="button" data-value="Small · 500g · ~6 guests" aria-pressed="false">
                                <span class="custom-choice-icon" aria-hidden="true">◌</span><strong>Small</strong><small>500 g · ~6 guests</small>
                            </button>
                            <button class="custom-choice" type="button" data-value="Medium · 1kg · ~12 guests" aria-pressed="false">
                                <span class="custom-choice-icon" aria-hidden="true">◌</span><strong>Medium</strong><small>1 kg · ~12 guests</small>
                            </button>
                            <button class="custom-choice" type="button" data-value="Large · 1.5kg · ~20 guests" aria-pressed="false">
                                <span class="custom-choice-icon" aria-hidden="true">◌</span><strong>Large</strong><small>1.5 kg · ~20 guests</small>
                            </button>
                            <button class="custom-choice" type="button" data-value="Custom — see notes" aria-pressed="false">
                                <span class="custom-choice-icon" aria-hidden="true">✦</span><strong>Custom</strong><small>Tell us below</small>
                            </button>
                        </div>
                        <p class="custom-field-error" id="size-error" aria-live="polite"></p>
                    </fieldset>

                    <fieldset class="custom-choice-group">
                        <legend>Base flavour <span aria-hidden="true">*</span></legend>
                        <input type="hidden" id="f-flavour" name="flavour">
                        <div class="custom-choice-grid" id="flav-grid">
                            <button class="custom-choice" type="button" data-value="Classic Vanilla" aria-pressed="false"><span class="custom-choice-icon" aria-hidden="true">✧</span><strong>Vanilla</strong><small>Classic</small></button>
                            <button class="custom-choice" type="button" data-value="Rich Chocolate" aria-pressed="false"><span class="custom-choice-icon" aria-hidden="true">✧</span><strong>Chocolate</strong><small>Rich</small></button>
                            <button class="custom-choice" type="button" data-value="Red Velvet" aria-pressed="false"><span class="custom-choice-icon" aria-hidden="true">✧</span><strong>Red velvet</strong><small>Velvety</small></button>
                            <button class="custom-choice" type="button" data-value="Lemon Zest" aria-pressed="false"><span class="custom-choice-icon" aria-hidden="true">✧</span><strong>Lemon zest</strong><small>Citrus</small></button>
                            <button class="custom-choice" type="button" data-value="Coffee Hazelnut" aria-pressed="false"><span class="custom-choice-icon" aria-hidden="true">✧</span><strong>Coffee hazelnut</strong><small>Toasty</small></button>
                            <button class="custom-choice" type="button" data-value="Strawberry" aria-pressed="false"><span class="custom-choice-icon" aria-hidden="true">✧</span><strong>Strawberry</strong><small>Fresh</small></button>
                            <button class="custom-choice" type="button" data-value="Butterscotch" aria-pressed="false"><span class="custom-choice-icon" aria-hidden="true">✧</span><strong>Butterscotch</strong><small>Caramel</small></button>
                            <button class="custom-choice" type="button" data-value="Other / custom" aria-pressed="false"><span class="custom-choice-icon" aria-hidden="true">✧</span><strong>Other</strong><small>Tell us below</small></button>
                        </div>
                        <p class="custom-field-error" id="flavour-error" aria-live="polite"></p>
                    </fieldset>

                    <fieldset class="custom-choice-group">
                        <legend>Frosting style</legend>
                        <input type="hidden" id="f-frost" name="frosting" value="No preference">
                        <div class="custom-chip-list" id="frost-row">
                            <button class="custom-chip is-selected" type="button" data-value="No preference" aria-pressed="true">No preference</button>
                            <button class="custom-chip" type="button" data-value="Whipped cream" aria-pressed="false">Whipped cream</button>
                            <button class="custom-chip" type="button" data-value="Buttercream" aria-pressed="false">Buttercream</button>
                            <button class="custom-chip" type="button" data-value="Fondant" aria-pressed="false">Fondant</button>
                            <button class="custom-chip" type="button" data-value="Ganache / drip" aria-pressed="false">Ganache / drip</button>
                            <button class="custom-chip" type="button" data-value="Cream cheese" aria-pressed="false">Cream cheese</button>
                            <button class="custom-chip" type="button" data-value="Naked / semi-naked" aria-pressed="false">Naked / semi-naked</button>
                        </div>
                    </fieldset>

                    <fieldset class="custom-choice-group">
                        <legend>Dietary requirements</legend>
                        <input type="hidden" id="f-diet" name="dietary" value="None">
                        <div class="custom-chip-list" id="diet-row">
                            <button class="custom-chip is-selected" type="button" data-value="None" aria-pressed="true">None</button>
                            <button class="custom-chip" type="button" data-value="Eggless" aria-pressed="false">Eggless</button>
                            <button class="custom-chip" type="button" data-value="Vegan" aria-pressed="false">Vegan</button>
                            <button class="custom-chip" type="button" data-value="Gluten-free" aria-pressed="false">Gluten-free</button>
                            <button class="custom-chip" type="button" data-value="Sugar-free" aria-pressed="false">Sugar-free</button>
                        </div>
                    </fieldset>

                    <div class="field">
                        <label for="f-caketxt">Message on the cake</label>
                        <input type="text" id="f-caketxt" name="cake_message" maxlength="60" placeholder="e.g. Happy Birthday!">
                    </div>
                    <div class="field">
                        <label for="f-design">Design vision and inspiration</label>
                        <textarea id="f-design" name="design_notes" placeholder="Describe colours, tiers, theme, flowers, or fondant work."></textarea>
                    </div>
                </section>

                <section class="custom-order-section" id="review-section" aria-labelledby="review-section-title">
                    <div class="custom-order-section-heading">
                        <p class="cake-kicker">One last look</p>
                        <h2 id="review-section-title">Your order, <em>at a glance.</em></h2>
                        <p>Your summary updates as you fill in the details above.</p>
                    </div>
                    <div class="custom-order-summary" id="summary-card" aria-live="polite"></div>
                    <p class="custom-order-legal">This opens WhatsApp with your request filled in — just tap send. We’ll contact you within 24 hours to confirm the details. A 50% advance is required to lock in your date.</p>
                    <button class="custom-order-submit" id="final-btn" type="submit">
                        <i class="ti ti-brand-whatsapp" aria-hidden="true"></i> Send my cake request on WhatsApp
                    </button>
                </section>
            </form>

            <div class="custom-order-success" id="success" role="status" aria-live="polite" hidden>
                <div class="custom-order-success-mark" aria-hidden="true">✓</div>
                <h2>Opening WhatsApp…</h2>
                <p>Tap send in WhatsApp to share your request. Our team will be in touch within 24 hours to confirm your custom cake details.</p>
            </div>

            <div class="toast" id="toast" role="status" aria-live="polite"></div>
        </div>
    `;
}

function initializeForm() {
    const form = document.getElementById('custom-cake-order-form');
    const successMessage = document.getElementById('success');
    const submitButton = document.getElementById('final-btn');
    const nameInput = document.getElementById('f-name');
    const phoneInput = document.getElementById('f-phone');
    const emailInput = document.getElementById('f-email');
    const occasionInput = document.getElementById('f-occasion');
    const dateInput = document.getElementById('f-date');
    const sizeInput = document.getElementById('f-size');
    const flavourInput = document.getElementById('f-flavour');
    const frostingInput = document.getElementById('f-frost');
    const dietInput = document.getElementById('f-diet');
    const messageInput = document.getElementById('f-caketxt');
    const designInput = document.getElementById('f-design');
    const progress = document.getElementById('order-progress');
    const progressFill = document.getElementById('order-progress-fill');
    const progressLinks = Array.from(document.querySelectorAll('[data-progress-step]'));
    const progressSections = progressLinks.map((link) => document.getElementById(link.getAttribute('href').slice(1)));
    const toastElement = document.getElementById('toast');
    let minimumDate = '';
    let toastTimer;

    if (!form || !successMessage || !submitButton || !nameInput || !phoneInput || !emailInput ||
        !occasionInput || !dateInput || !sizeInput || !flavourInput || !progress || !progressFill ||
        !toastElement || progressSections.some((section) => !section)) {
        console.error('Custom cake form controls are incomplete.');
        return;
    }

    setMinimumPickupDate();
    initializeOccasionSelect();
    initializeSingleChoiceGrid('size-grid', sizeInput, 'size-error');
    initializeSingleChoiceGrid('flav-grid', flavourInput, 'flavour-error');
    initializeChipGroup('frost-row', frostingInput);
    initializeChipGroup('diet-row', dietInput);

    form.addEventListener('input', updateFormState);
    form.addEventListener('change', updateFormState);
    form.addEventListener('submit', submitOrder);
    window.addEventListener('scroll', updateActiveProgressStep, { passive: true });

    updateFormState();
    window.requestAnimationFrame(updateActiveProgressStep);

    function setMinimumPickupDate() {
        const minimum = new Date();
        minimum.setHours(0, 0, 0, 0);
        minimum.setDate(minimum.getDate() + 5);
        minimumDate = formatDateInputValue(minimum);
        dateInput.min = minimumDate;
        dateInput.setCustomValidity('');
        dateInput.addEventListener('change', validatePickupDate);
    }

    function formatDateInputValue(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function validatePickupDate() {
        const tooSoon = Boolean(dateInput.value) && dateInput.value < minimumDate;
        dateInput.setCustomValidity(tooSoon ? 'Please select a pickup date at least 5 days from today.' : '');
    }

    function initializeOccasionSelect() {
        const selectWrap = document.getElementById('occasion-select');
        const trigger = document.getElementById('occasion-trigger');
        const selectedLabel = document.getElementById('occasion-value');
        const options = document.getElementById('occasion-options');
        const optionButtons = Array.from(options.querySelectorAll('[role="option"]'));
        const errorMessage = document.getElementById('occasion-error');

        function setOpen(isOpen, focusOption) {
            selectWrap.classList.toggle('is-open', isOpen);
            trigger.setAttribute('aria-expanded', String(isOpen));
            options.hidden = !isOpen;
            if (isOpen && focusOption) {
                const currentOption = optionButtons.find((option) => option.getAttribute('aria-selected') === 'true');
                (currentOption || optionButtons[0]).focus();
            }
        }

        function chooseOption(option) {
            occasionInput.value = option.dataset.value;
            selectedLabel.textContent = option.textContent.trim();
            errorMessage.textContent = '';
            optionButtons.forEach((item) => item.setAttribute('aria-selected', String(item === option)));
            setOpen(false, false);
            trigger.focus();
            updateFormState();
        }

        trigger.addEventListener('click', () => {
            setOpen(trigger.getAttribute('aria-expanded') !== 'true', true);
        });

        trigger.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setOpen(true, true);
            } else if (event.key === 'Escape') {
                setOpen(false, false);
            }
        });

        options.addEventListener('click', (event) => {
            if (!(event.target instanceof Element)) return;
            const option = event.target.closest('[role="option"]');
            if (option) chooseOption(option);
        });

        options.addEventListener('keydown', (event) => {
            const index = optionButtons.indexOf(document.activeElement);
            let nextIndex = index;
            if (event.key === 'ArrowDown') nextIndex = (index + 1) % optionButtons.length;
            else if (event.key === 'ArrowUp') nextIndex = (index - 1 + optionButtons.length) % optionButtons.length;
            else if (event.key === 'Home') nextIndex = 0;
            else if (event.key === 'End') nextIndex = optionButtons.length - 1;
            else if (event.key === 'Escape') {
                event.preventDefault();
                setOpen(false, false);
                trigger.focus();
                return;
            } else {
                return;
            }
            event.preventDefault();
            optionButtons[nextIndex].focus();
        });

        document.addEventListener('click', (event) => {
            if (!selectWrap.contains(event.target)) setOpen(false, false);
        });
    }

    function initializeSingleChoiceGrid(gridId, hiddenInput, errorId) {
        const grid = document.getElementById(gridId);
        const errorMessage = document.getElementById(errorId);
        grid.addEventListener('click', (event) => {
            if (!(event.target instanceof Element)) return;
            const choice = event.target.closest('.custom-choice');
            if (!choice) return;

            grid.querySelectorAll('.custom-choice').forEach((item) => {
                const isSelected = item === choice;
                item.classList.toggle('is-selected', isSelected);
                item.setAttribute('aria-pressed', String(isSelected));
            });
            hiddenInput.value = choice.dataset.value;
            errorMessage.textContent = '';
            updateFormState();
        });
    }

    function initializeChipGroup(groupId, hiddenInput) {
        const group = document.getElementById(groupId);
        group.addEventListener('click', (event) => {
            if (!(event.target instanceof Element)) return;
            const chip = event.target.closest('.custom-chip');
            if (!chip) return;

            group.querySelectorAll('.custom-chip').forEach((item) => {
                const isSelected = item === chip;
                item.classList.toggle('is-selected', isSelected);
                item.setAttribute('aria-pressed', String(isSelected));
            });
            hiddenInput.value = chip.dataset.value;
            updateFormState();
        });
    }

    function updateFormState() {
        validatePickupDate();
        updateOrderSummary();

        const completedSections = [
            Boolean(nameInput.value.trim() && phoneInput.value.trim() && emailInput.value.trim() && emailInput.validity.valid),
            Boolean(occasionInput.value && dateInput.value && dateInput.validity.valid),
            Boolean(sizeInput.value && flavourInput.value)
        ];
        const completedCount = completedSections.filter(Boolean).length;
        progress.setAttribute('aria-valuenow', String(completedCount));
        progress.setAttribute('aria-valuetext', `${completedCount} of 3 required sections complete`);
        progressFill.style.width = `${Math.round((completedCount / completedSections.length) * 100)}%`;

        progressLinks.forEach((link, index) => {
            const isComplete = index < completedSections.length && completedSections[index];
            link.classList.toggle('is-complete', isComplete);
            if (index === completedCount) {
                link.classList.add('is-active');
                link.setAttribute('aria-current', 'step');
            } else {
                link.classList.remove('is-active');
                link.removeAttribute('aria-current');
            }
        });
        updateActiveProgressStep();
    }

    function updateActiveProgressStep() {
        const marker = window.innerHeight * 0.38;
        let currentIndex = 0;
        progressSections.forEach((section, index) => {
            if (section.getBoundingClientRect().top <= marker) currentIndex = index;
        });
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
            currentIndex = progressSections.length - 1;
        }

        progressLinks.forEach((link, index) => {
            const isActive = index === currentIndex;
            link.classList.toggle('is-active', isActive);
            if (isActive) link.setAttribute('aria-current', 'step');
            else link.removeAttribute('aria-current');
        });
    }

    function updateOrderSummary() {
        const rows = [
            ['Name', nameInput.value.trim() || 'Not added'],
            ['Phone', phoneInput.value.trim() || 'Not added'],
            ['Email', emailInput.value.trim() || 'Not added'],
            ['Occasion', occasionInput.value || 'Not selected'],
            ['Pickup date', formatDisplayDate(dateInput.value) || 'Not selected'],
            ['Cake size', sizeInput.value || 'Not selected'],
            ['Base flavour', flavourInput.value || 'Not selected'],
            ['Frosting', frostingInput.value || 'No preference'],
            ['Dietary', dietInput.value || 'None'],
            ['Cake message', messageInput.value.trim() || 'None'],
            ['Design notes', designInput.value.trim() || 'None']
        ];
        const summary = document.getElementById('summary-card');
        summary.replaceChildren();

        rows.forEach(([label, value]) => {
            const row = document.createElement('div');
            row.className = 'custom-summary-row';
            const labelElement = document.createElement('span');
            labelElement.className = 'custom-summary-label';
            labelElement.textContent = label;
            const valueElement = document.createElement('span');
            valueElement.className = 'custom-summary-value';
            valueElement.textContent = value;
            row.append(labelElement, valueElement);
            summary.append(row);
        });
    }

    function formatDisplayDate(value) {
        if (!value) return '';
        const [year, month, day] = value.split('-').map(Number);
        return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }

    function validateForm() {
        validatePickupDate();
        if (!form.checkValidity()) {
            const firstInvalid = form.querySelector('input:invalid, textarea:invalid');
            if (firstInvalid) {
                firstInvalid.focus();
                firstInvalid.reportValidity();
            }
            return false;
        }

        if (!occasionInput.value) {
            document.getElementById('occasion-error').textContent = 'Choose an occasion to continue.';
            document.getElementById('occasion-trigger').focus();
            showToast('Please choose an occasion.');
            return false;
        }
        if (!sizeInput.value) {
            document.getElementById('size-error').textContent = 'Choose a cake size to continue.';
            document.getElementById('size-grid').querySelector('.custom-choice').focus();
            showToast('Please select a cake size.');
            return false;
        }
        if (!flavourInput.value) {
            document.getElementById('flavour-error').textContent = 'Choose a base flavour to continue.';
            document.getElementById('flav-grid').querySelector('.custom-choice').focus();
            showToast('Please select a base flavour.');
            return false;
        }

        return true;
    }

    function submitOrder(event) {
        event.preventDefault();
        if (!validateForm()) return;

        if (!window.viennaWhatsApp) {
            console.error('The WhatsApp helper is unavailable.');
            showToast('Something went wrong. Please contact the bakery directly.');
            return;
        }

        const lines = [
            '*New Custom Cake Request – Vienna Bakehouse*',
            '',
            `*Name:* ${nameInput.value.trim()}`,
            `*Phone:* ${phoneInput.value.trim()}`,
            `*Email:* ${emailInput.value.trim()}`,
            '',
            `*Occasion:* ${occasionInput.value}`,
            `*Pickup date:* ${window.viennaWhatsApp.formatDate(dateInput.value)}`,
            `*Cake size:* ${sizeInput.value}`,
            `*Base flavour:* ${flavourInput.value}`,
            `*Frosting:* ${frostingInput.value || 'No preference'}`,
            `*Dietary:* ${dietInput.value || 'None'}`
        ];
        const cakeMessage = messageInput.value.trim();
        const designNotes = designInput.value.trim();
        if (cakeMessage) lines.push(`*Message on cake:* ${cakeMessage}`);
        if (designNotes) lines.push('', '*Design notes:*', designNotes);

        window.viennaWhatsApp.open(lines.join('\n'));

        form.hidden = true;
        document.querySelector('.custom-order-progress').hidden = true;
        successMessage.hidden = false;
        successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function showToast(message) {
    const toastElement = document.getElementById('toast');
    if (!toastElement) {
        console.error('Custom cake form status message could not be displayed.');
        return;
    }

    window.clearTimeout(showToast.timer);
    toastElement.textContent = message;
    toastElement.classList.add('show');
    showToast.timer = window.setTimeout(() => toastElement.classList.remove('show'), 3800);
}
