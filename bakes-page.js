document.addEventListener('DOMContentLoaded', () => {
    const categoryNav = document.getElementById('bakes-category-nav');
    const categories = [...document.querySelectorAll('.bakes-category')];
    const links = [...categoryNav.querySelectorAll('a')];
    const arrowButtons = document.querySelectorAll('.bakes-category-arrow');

    function setActiveCategory(id) {
        links.forEach(link => {
            if (link.hash === `#${id}`) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    function updateArrowStates() {
        const maxScroll = categoryNav.scrollWidth - categoryNav.clientWidth;
        arrowButtons.forEach(button => {
            button.disabled = button.dataset.scroll === 'left'
                ? categoryNav.scrollLeft <= 1
                : categoryNav.scrollLeft >= maxScroll - 1;
        });
    }

    function updateActiveCategory() {
        const categoryBar = categoryNav.closest('.bakes-category-bar');
        const activationPoint = categoryBar.getBoundingClientRect().bottom + 16;
        const atPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        const visibleCategory = atPageEnd
            ? categories[categories.length - 1]
            : categories.filter(category => category.getBoundingClientRect().top <= activationPoint).pop() || categories[0];

        setActiveCategory(visibleCategory.id);
    }

    arrowButtons.forEach(button => {
        button.addEventListener('click', () => {
            const direction = button.dataset.scroll === 'left' ? -1 : 1;
            categoryNav.scrollBy({ left: direction * Math.max(categoryNav.clientWidth * 0.7, 180), behavior: 'smooth' });
        });
    });

    links.forEach(link => {
        link.addEventListener('click', () => setActiveCategory(link.hash.slice(1)));
    });

    categoryNav.addEventListener('scroll', updateArrowStates, { passive: true });
    window.addEventListener('resize', updateArrowStates);
    window.addEventListener('scroll', updateActiveCategory, { passive: true });
    window.addEventListener('resize', updateActiveCategory);
    updateArrowStates();
    updateActiveCategory();
});
