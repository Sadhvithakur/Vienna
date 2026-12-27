/**
 * ==================== SHARED LAYOUT SYSTEM ====================
 * Vienna Bakehouse & Kitchen - Reusable Header and Footer
 * 
 * This system dynamically injects the header and footer on all pages
 * ensuring consistent design and easy maintenance.
 */

// ==================== CLEAN ADDRESS BAR ====================
// If a page was opened by its file name (e.g. /cakes.html — which happens on
// local preview servers like VS Code Live Server), show the clean URL
// (/cakes) in the address bar instead, without reloading. Vercel already
// serves clean URLs, so there this does nothing.
(() => {
    const { pathname, search, hash } = window.location;
    const params = new URLSearchParams(search);
    let cleanPath = null;

    if (pathname === '/index.html') {
        cleanPath = '/';
    } else if (pathname === '/cakes.html' && params.get('custom') === '1') {
        cleanPath = '/cakes/custom-cake';
        params.delete('custom');
    } else if (/^\/[a-z-]+\.html$/.test(pathname) && pathname !== '/404.html') {
        cleanPath = pathname.slice(0, -'.html'.length);
    } else if (pathname.length > 1 && pathname.endsWith('/')) {
        cleanPath = pathname.replace(/\/+$/, '');
    }

    if (cleanPath && cleanPath !== pathname) {
        const query = params.toString();
        window.history.replaceState(window.history.state, '', cleanPath + (query ? `?${query}` : '') + hash);
    }
})();

// Create header HTML template
function createHeader() {
    return `
        <header class="vienna-header">
            <a href="/" class="vienna-brand" aria-label="Vienna Bakehouse and Kitchen, home">
                <img src="/media/logoo.png" alt="" class="vienna-brand-mark">
            </a>
            <nav class="vienna-nav" aria-label="Primary navigation">
                <a href="/events">Events</a>
                <a href="/bakes">Bakery</a>
                <a href="/cakes">Cakes</a>
                <a href="/about">Story</a>
                <a class="vienna-nav-location" href="https://www.google.com/maps/search/Vienna+Kitchen+Bakehouse/@12.9410472,77.6241113,15z" target="_blank" rel="noopener" aria-label="Our location (opens Google Maps in a new tab)"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>Location</a>
            </nav>
        </header>
    `;
}

// Create footer HTML template
function createFooter() {
    return `
        <footer class="vienna-footer">
            <div class="footer-intro">
                <p class="eyebrow">VISIT VIENNA</p>
                <h2>We'll keep <em>a table warm.</em></h2>
            </div>
            <div class="footer-meta">
                <p class="footer-address">
                    <span>Find us</span>
                    435, 18th Main Road<br>Opp. DEVI Eye Hospital<br>6th Block, Koramangala<br>Bengaluru 560095
                </p>
                <p class="footer-hours"><span>Opening hours</span>Monday — Sunday<br>9:00 AM — 11:30 PM</p>
                <div class="footer-contact">
                    <span>Say hello</span>
                    <a href="tel:+919741616814">+91 97416 16814</a>
                    <a href="mailto:info@viennabakehouse.com">info@viennabakehouse.com</a>
                    <a class="footer-whatsapp" href="https://wa.me/918792668418?text=Hello%20Vienna%20Bakehouse,%20I%20would%20like%20to%20enquire." target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
                </div>
                <div class="footer-socials">
                    <span>Follow along</span>
                    <a href="https://www.facebook.com/vienna.bakehouse" target="_blank" rel="noopener" aria-label="Vienna Bakehouse on Facebook">Facebook <svg class="vienna-arrow" aria-hidden="true" focusable="false" viewBox="0 0 12 12"><path d="M3 9 9 3M5 3h4v4"/></svg></a>
                    <a href="https://www.instagram.com/vienna.in" target="_blank" rel="noopener" aria-label="Vienna Bakehouse on Instagram">Instagram <svg class="vienna-arrow" aria-hidden="true" focusable="false" viewBox="0 0 12 12"><path d="M3 9 9 3M5 3h4v4"/></svg></a>
                </div>
                <a class="footer-directions" href="https://www.google.com/maps/search/Vienna+Kitchen+Bakehouse/@12.9410472,77.6241113,15z" target="_blank" rel="noopener">Get directions <svg class="vienna-arrow" aria-hidden="true" focusable="false" viewBox="0 0 12 12"><path d="M3 9 9 3M5 3h4v4"/></svg></a>
            </div>
            <div class="footer-base"><span>© 2026 Vienna Bakehouse &amp; Kitchen. All rights reserved.</span></div>
        </footer>
    `;
}

// Inject header at the beginning of body
function injectHeader() {
    const body = document.body;
    const header = document.createElement('div');
    header.innerHTML = createHeader();
    body.insertBefore(header.firstElementChild, body.firstChild);

    // Initialize smart navigation after injection
    initializeSmartNavigation();
}

// Inject footer at the end of body
function injectFooter() {
    const body = document.body;
    if (!document.querySelector('link[href="/vienna-premium.css"]')) {
        const premiumStyles = document.createElement('link');
        premiumStyles.rel = 'stylesheet';
        premiumStyles.href = '/vienna-premium.css';
        document.head.appendChild(premiumStyles);
    }
    const footer = document.createElement('div');
    footer.innerHTML = createFooter();
    const footerElement = footer.firstElementChild;
    if (!document.getElementById('contact')) footerElement.id = 'contact';
    body.appendChild(footerElement);
}

// Initialize scroll-triggered navbar collapse
function initializeScrollNavigation() {
    const navbar = document.querySelector('.navbar');

    if (!navbar) return;

    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (scrollTop > 50) {
            // When scrolling down, collapse navbar for design effect
            navbar.classList.add('nav-collapsed');
        } else {
            // At top, expand navbar
            navbar.classList.remove('nav-collapsed');
        }
    }, { passive: true });
}

// Detect current page
function getCurrentPage() {
    const path = window.location.pathname;
    if (path === '/' || path.endsWith('/index.html')) {
        return 'home';
    } else if (path.includes('/about')) {
        return 'about';
    } else if (path.includes('/menu')) {
        return 'menu';
    } else if (path.includes('/gallery')) {
        return 'gallery';
    } else if (path.includes('/events')) {
        return 'events';
    } else if (path.includes('/contact')) {
        return 'contact';
    }
    return 'home';
}

// Initialize smart navigation
function initializeSmartNavigation() {
    // Get all nav links
    const navLinks = document.querySelectorAll('.nav-link, .footer-contact-link');

    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            const section = this.getAttribute('data-section') || this.getAttribute('href').substring(1);
            const customCakesLink = this.classList.contains('custom-cakes-link');

            // Check if we're on the homepage
            const isHomePage = window.location.pathname === '/' ||
                window.location.pathname === '/index.html' ||
                window.location.pathname.endsWith('/index.html');

            // Check if the section exists on this page
            const sectionExists = document.getElementById(section);

            // Special handling for custom cakes link
            if (customCakesLink && (!isHomePage || !sectionExists)) {
                e.preventDefault();
                window.location.href = '/cakes';
                return;
            }

            if (!isHomePage || !sectionExists) {
                // Not on homepage or section doesn't exist - go to homepage first
                e.preventDefault();
                window.location.href = '/#' + section;
                return;
            }

            // On homepage and section exists - smooth scroll
            if (sectionExists) {
                e.preventDefault();
                const navbar = document.querySelector('.navbar');
                const navbarHeight = navbar ? navbar.offsetHeight : 80;
                const targetPosition = sectionExists.offsetTop - navbarHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

            }
        });
    });

    // Handle hash navigation on page load
    window.addEventListener('load', function () {
        const hash = window.location.hash;
        if (hash) {
            const section = hash.substring(1);
            const sectionElement = document.getElementById(section);
            if (sectionElement) {
                setTimeout(() => {
                    const navbar = document.querySelector('.navbar');
                    const navbarHeight = navbar ? navbar.offsetHeight : 80;
                    const targetPosition = sectionElement.offsetTop - navbarHeight;
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }, 100);
            }
        }
    });
}

// Handle smooth scrolling for anchor links on current page
function initializeSmoothScroll() {
    document.addEventListener('click', function (e) {
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;

        const targetId = link.getAttribute('href').substring(1);
        const targetElement = document.getElementById(targetId);

        if (targetElement) {
            e.preventDefault();
            targetElement.scrollIntoView({ behavior: 'smooth' });
        }
    });
}

// Initialize route-based navigation
function initializeRouting() {
    const sections = ['home', 'about', 'menu', 'gallery', 'events', 'contact'];

    // Flag to track if we're handling initial route
    window.isInitialRouteHandled = false;

    // Function to scroll to section
    function scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            const navbar = document.querySelector('.navbar');
            const navbarHeight = navbar ? navbar.offsetHeight : 80;
            const targetPosition = section.offsetTop - navbarHeight;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    }

    // Check URL on page load and navigate accordingly
    function handleRouteOnLoad() {
        const path = window.location.pathname;

        // Match path to section
        let sectionId = 'home';

        if (path === '/' || path.endsWith('/index.html')) {
            sectionId = 'home';
        } else {
            // Check for each section in the path
            if (path.includes('/home')) sectionId = 'home';
            else if (path.includes('/menu')) sectionId = 'menu';
            else if (path.includes('/about')) sectionId = 'about';
            else if (path.includes('/gallery')) sectionId = 'gallery';
            else if (path.includes('/events')) sectionId = 'events';
            else if (path.includes('/contact')) sectionId = 'contact';
        }

        // Auto-scroll to section after a short delay to ensure DOM is ready
        setTimeout(() => {
            scrollToSection(sectionId);
            window.isInitialRouteHandled = true;
        }, 300);
    }

    // Handle browser back/forward buttons
    window.addEventListener('popstate', (e) => {
        if (e.state && e.state.section) {
            scrollToSection(e.state.section);
        }
    });

    // Run on page load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', handleRouteOnLoad);
    } else {
        handleRouteOnLoad();
    }
}

// Update URL when section comes into view
function initializeUrlUpdater() {
    const sections = document.querySelectorAll('section[id]');
    let lastUpdatedUrl = window.location.pathname;
    let updateTimeout;
    let isScrolling = false;

    // Debounced URL update function
    function updateUrlForSection() {
        // Wait for initial routing to complete
        if (!window.isInitialRouteHandled) {
            return;
        }

        clearTimeout(updateTimeout);

        updateTimeout = setTimeout(() => {
            let currentSection = 'home';
            const navbar = document.querySelector('.navbar');
            const navbarHeight = navbar ? navbar.offsetHeight : 80;

            // Find which section is currently most visible
            sections.forEach(section => {
                const rect = section.getBoundingClientRect();
                const sectionTop = rect.top;
                const sectionHeight = rect.height;

                // If section's top is in the upper half of viewport
                if (sectionTop <= window.innerHeight / 2) {
                    if (sectionTop + sectionHeight > navbarHeight) {
                        currentSection = section.id;
                    }
                }
            });

            // Update URL if section changed
            const newUrl = currentSection === 'home' ? '/' : '/' + currentSection;

            if (lastUpdatedUrl !== newUrl) {
                window.history.pushState(
                    { section: currentSection },
                    currentSection,
                    newUrl
                );
                lastUpdatedUrl = newUrl;
            }
        }, 150); // Debounce delay
    }

    // Listen to scroll events
    window.addEventListener('scroll', updateUrlForSection, { passive: true });

    // Initial check after delay
    setTimeout(() => {
        updateUrlForSection();
    }, 500);
}

// Run initialization when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    injectHeader();
    injectFooter();
});

