(function () {
    // Constants.
    const desktopBreakpoint = 1000;
    const animationSpeed = 300;

    // DOM queries.
    const hamburger = document.querySelector('.hamburger');
    const mainMenu = document.querySelector('.main-menu');
    const menuItems = Array.from(document.querySelectorAll('.menu-item-has-children'));
    const menuSubs = Array.from(document.querySelectorAll('.sub-menu'));
    const menuHeadings = document.querySelectorAll('.menu-item-has-children > .menu-link');
    const dropdowns = document.querySelectorAll('.dropdown');
    const header = document.querySelector('.header .container');
    const skipLinks = Array.from(document.querySelectorAll('.skip-link[href^="#"]'));

    // States.
    let closeMenuTimeout;
    let isMobile = window.innerWidth < desktopBreakpoint;
    let isAnimating = false;

    const prefersReducedMotion = () =>
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const getMenuTrigger = (item) => item?.querySelector(':scope > .menu-link');

    /**
     * Throttle
     */
    const throttle = (func, limit) => {
        let inThrottle;
        return function () {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => (inThrottle = false), limit);
            }
        };
    };

    /**
     * Slideup
     */
    const slideUp = (target, duration = animationSpeed) => {
        if (!target) return;
        if (prefersReducedMotion() || duration <= 0) {
            target.style.display = 'none';
            return;
        }
        isAnimating = true;
        target.style.transitionProperty = 'height, margin, padding';
        target.style.transitionDuration = duration + 'ms';
        target.style.height = target.offsetHeight + 'px';
        target.offsetHeight;
        target.style.overflow = 'hidden';
        target.style.height = 0;
        target.style.paddingTop = 0;
        target.style.paddingBottom = 0;
        target.style.marginTop = 0;
        target.style.marginBottom = 0;
        window.setTimeout(() => {
            target.style.display = 'none';
            target.style.removeProperty('height');
            target.style.removeProperty('padding-top');
            target.style.removeProperty('padding-bottom');
            target.style.removeProperty('margin-top');
            target.style.removeProperty('margin-bottom');
            target.style.removeProperty('overflow');
            target.style.removeProperty('transition-duration');
            target.style.removeProperty('transition-property');
            isAnimating = false;
        }, duration);
    };

    /**
     * Slide Down
     */
    const slideDown = (target, duration = animationSpeed) => {
        if (!target) return;
        target.style.removeProperty('display');
        let display = window.getComputedStyle(target).display;
        if (display === 'none') {
            display = 'block';
        }
        target.style.display = display;
        if (prefersReducedMotion() || duration <= 0) {
            return;
        }
        isAnimating = true;
        const height = target.offsetHeight;
        target.style.overflow = 'hidden';
        target.style.height = 0;
        target.style.paddingTop = 0;
        target.style.paddingBottom = 0;
        target.style.marginTop = 0;
        target.style.marginBottom = 0;
        target.offsetHeight;
        target.style.transitionProperty = 'height, margin, padding';
        target.style.transitionDuration = duration + 'ms';
        target.style.height = height + 'px';
        target.style.removeProperty('padding-top');
        target.style.removeProperty('padding-bottom');
        target.style.removeProperty('margin-top');
        target.style.removeProperty('margin-bottom');
        window.setTimeout(() => {
            target.style.removeProperty('height');
            target.style.removeProperty('overflow');
            target.style.removeProperty('transition-duration');
            target.style.removeProperty('transition-property');
            isAnimating = false;
        }, duration);
    };

    /**
     * Toggle Slide
     */
    const slideToggle = (target, duration = animationSpeed) => {
        if (!target) return;
        if (window.getComputedStyle(target).display === 'none') {
            return slideDown(target, duration);
        }
        return slideUp(target, duration);
    };

    // Menu accessibility sync for off-screen mobile drawer.
    const syncMobileMenuState = () => {
        if (!mainMenu) return;
        const isClosedOnMobile = isMobile && !mainMenu.classList.contains('is-active');
        mainMenu.inert = isClosedOnMobile;
        if (isClosedOnMobile) {
            mainMenu.setAttribute('aria-hidden', 'true');
        } else {
            mainMenu.removeAttribute('aria-hidden');
        }
    };

    // Menu functions.
    const updateHeaderTop = () => {
        if (!header || !mainMenu) return;
        const headerRect = header.getBoundingClientRect();
        const isHeaderSticky = headerRect.top === 0 || window.pageYOffset > 0;
        const distanceFromTop = isHeaderSticky ? headerRect.height : headerRect.bottom + window.pageYOffset;
        if (isMobile) {
            mainMenu.style.top = `${distanceFromTop}px`;
        } else {
            mainMenu.style.removeProperty('top');
        }
    };

    const startCloseMenuTimeout = () => {
        closeMenuTimeout = setTimeout(() => closeMenu(), 50);
    };

    const stopCloseMenuTimeout = () => {
        clearTimeout(closeMenuTimeout);
    };

    const openMenu = (el) => {
        if (!el) return;
        menuItems.forEach((item) => {
            if (item !== el) {
                item.classList.remove('is-open');
                getMenuTrigger(item)?.setAttribute('aria-expanded', 'false');
            }
        });
        el.classList.add('is-open');
        getMenuTrigger(el)?.setAttribute('aria-expanded', 'true');
    };

    const closeMenu = ({ returnFocus = false } = {}) => {
        let triggerToFocus = null;
        menuItems.forEach((item) => {
            if (item.classList.contains('is-open')) {
                if (returnFocus && item.contains(document.activeElement)) {
                    triggerToFocus = getMenuTrigger(item);
                }
                item.classList.remove('is-open');
                getMenuTrigger(item)?.setAttribute('aria-expanded', 'false');
            }
        });
        if (triggerToFocus) {
            triggerToFocus.focus();
        }
    };

    const closeMobileMenu = ({ returnFocus = false } = {}) => {
        if (!hamburger || !mainMenu) return;
        hamburger.classList.remove('is-active');
        mainMenu.classList.remove('is-active');
        document.body.classList.remove('has-menu-active');
        hamburger.setAttribute('aria-expanded', 'false');
        syncMobileMenuState();
        if (returnFocus) {
            hamburger.focus();
        }
    };

    // Dropdown functions.
    const handleDropdownMouseIn = function () {
        if (!isMobile) {
            this.classList.add('is-expanded');
        }
    };

    const handleDropdownMouseOut = function () {
        if (!isMobile) {
            this.classList.remove('is-expanded');
        }
    };

    // Reset function.
    const resetMenusAndDropdowns = () => {
        menuItems.forEach((item) => {
            item.classList.remove('is-open');
            getMenuTrigger(item)?.setAttribute('aria-expanded', 'false');
        });

        dropdowns.forEach((dropdown) => {
            dropdown.classList.remove('is-expanded');
        });
    };

    const handleScroll = throttle(() => {
        updateHeaderTop();
    }, 200);

    // Event handlers.
    const handleResize = throttle(() => {
        const wasMobile = isMobile;
        isMobile = window.innerWidth < desktopBreakpoint;

        if (isMobile !== wasMobile) {
            closeMobileMenu();
            if (!isMobile) {
                menuSubs.forEach((subMenu) => subMenu.style.removeProperty('display'));
            }
            applyDropdownListeners();
            resetMenusAndDropdowns();
        }

        syncMobileMenuState();
        updateHeaderTop();
    }, 200);

    const handleHamburgerClick = (e) => {
        e.preventDefault();
        if (!isMobile || !hamburger || !mainMenu) {
            return;
        }
        const willOpen = !hamburger.classList.contains('is-active');
        hamburger.classList.toggle('is-active', willOpen);
        mainMenu.classList.toggle('is-active', willOpen);
        document.body.classList.toggle('has-menu-active', willOpen);
        hamburger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        syncMobileMenuState();
    };

    const handleHeadingClick = (e) => {
        if (isAnimating) {
            return;
        }
        const trigger = e.currentTarget;
        const menuItem = trigger.parentNode;
        if (isMobile) {
            const willOpen = !menuItem.classList.contains('is-open');
            menuItem.classList.toggle('is-open', willOpen);
            trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            const subMenu = trigger.nextElementSibling;
            slideToggle(subMenu, animationSpeed);
        } else {
            const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
            closeMenu();
            if (!isExpanded) {
                openMenu(menuItem);
            }
        }
    };

    const handleMenuFocusOut = (e) => {
        if (isMobile) return;
        const menuItem = e.currentTarget;
        if (!menuItem.classList.contains('is-open')) return;
        if (e.relatedTarget && menuItem.contains(e.relatedTarget)) return;
        menuItem.classList.remove('is-open');
        getMenuTrigger(menuItem)?.setAttribute('aria-expanded', 'false');
    };

    const handleDocumentClick = (e) => {
        if (isMobile || !mainMenu) return;
        if (!mainMenu.contains(e.target)) {
            closeMenu();
        }
    };

    const handleDropdownClick = function () {
        this.classList.toggle('is-expanded');
    };

    const handleEscapeKey = (e) => {
        const isEscape = e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27;
        if (!isEscape) return;

        if (isMobile && mainMenu?.classList.contains('is-active')) {
            closeMobileMenu({ returnFocus: true });
            return;
        }

        if (!isMobile && menuItems.some((item) => item.classList.contains('is-open'))) {
            stopCloseMenuTimeout();
            closeMenu({ returnFocus: true });
        }
    };

    const handleSkipLinkClick = (e) => {
        const href = e.currentTarget.getAttribute('href');
        if (!href || href === '#') {
            return;
        }

        const target = document.querySelector(href);
        if (!target) {
            return;
        }

        // Focus the landmark container directly so screen readers start from the page heading.
        if (!target.hasAttribute('tabindex')) {
            target.setAttribute('tabindex', '-1');
        }
        target.focus();
    };

    // Apply hover intent once on load.
    const applyHoverIntent = () => {
        menuItems.forEach((item) => {
            hoverintent(
                item,
                () => {
                    if (isMobile) return;
                    stopCloseMenuTimeout();
                    openMenu(item);
                },
                () => {
                    if (isMobile) return;
                    stopCloseMenuTimeout();
                    startCloseMenuTimeout();
                }
            ).options({
                sensitivity: 8,
                interval: 50,
            });
        });

        menuSubs.forEach((element) => {
            element.addEventListener('mouseenter', () => {
                if (!isMobile) stopCloseMenuTimeout();
            });
            element.addEventListener('mouseleave', () => {
                if (!isMobile) startCloseMenuTimeout();
            });
        });
    };

    // Apply dropdown listeners.
    const applyDropdownListeners = () => {
        dropdowns.forEach((dropdown) => {
            dropdown.removeEventListener('click', handleDropdownClick);
            dropdown.removeEventListener('mouseover', handleDropdownMouseIn);
            dropdown.removeEventListener('mouseout', handleDropdownMouseOut);

            if (isMobile) {
                dropdown.addEventListener('click', handleDropdownClick);
            } else {
                hoverintent(dropdown, handleDropdownMouseIn, handleDropdownMouseOut).options({
                    sensitivity: 8,
                    interval: 50,
                });
            }
        });
    };

    // Initialize.
    document.addEventListener('DOMContentLoaded', () => {
        window.addEventListener('resize', handleResize);
        window.addEventListener('scroll', handleScroll);
        document.addEventListener('keydown', handleEscapeKey);
        document.addEventListener('click', handleDocumentClick);
        hamburger?.addEventListener('click', handleHamburgerClick);
        menuHeadings.forEach((heading) => heading.addEventListener('click', handleHeadingClick));
        menuItems.forEach((item) => item.addEventListener('focusout', handleMenuFocusOut));
        skipLinks.forEach((link) => link.addEventListener('click', handleSkipLinkClick));
        applyHoverIntent();
        applyDropdownListeners();
        syncMobileMenuState();
        updateHeaderTop();
    });
}());
