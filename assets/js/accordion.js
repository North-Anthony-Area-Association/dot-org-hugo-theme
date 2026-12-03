const accordions = document.querySelectorAll(".accordion");
const stickyHeader = document.body?.dataset.stickyHeader === "true";

const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const openAccordion = (accordion) => {
    const title = accordion.querySelector(".accordion__title");
    const content = accordion.querySelector(".accordion__content");
    if (!content) return;

    accordion.classList.add("accordion__active");
    title?.setAttribute("aria-expanded", "true");
    content.hidden = false;

    if (prefersReducedMotion()) {
        content.style.maxHeight = "none";
        return;
    }

    content.style.maxHeight = content.scrollHeight + "px";
    window.setTimeout(() => {
        // Release fixed pixel height once expanded so text zoom/reflow never clips content.
        if (accordion.classList.contains("accordion__active")) {
            content.style.maxHeight = "none";
        }
    }, 260);
};

const closeAccordion = (accordion) => {
    const title = accordion.querySelector(".accordion__title");
    const content = accordion.querySelector(".accordion__content");
    if (!content) return;

    accordion.classList.remove("accordion__active");
    title?.setAttribute("aria-expanded", "false");
    content.style.maxHeight = null;
    content.hidden = true;
};

// If sticky_header and not small screen size, offset of 80/100 based on device width.
const getScrollOffset = () => {
    // Based on .header.sticky media breakpoints.
    const isSmallCategory = window.innerWidth >= 515 && window.innerHeight <= 615;

    if (isSmallCategory) {
        return 0;
    } else if (window.innerWidth < 1000) {
        return stickyHeader ? 80 : 0;
    } else {
        return stickyHeader ? 100 : 0;
    }
};

accordions.forEach((accordion) => {
    const title = accordion.querySelector(".accordion__title");
    if (!title) return;

    title.addEventListener("click", () => {
        if (accordion.classList.contains("accordion__active")) {
            closeAccordion(accordion);
        } else {
            accordions.forEach((item) => closeAccordion(item));
            openAccordion(accordion);

            const scrollDelay = prefersReducedMotion() ? 0 : 250;
            window.setTimeout(() => {
                const offset = getScrollOffset();
                const elementTop = accordion.getBoundingClientRect().top;
                window.scrollBy({
                    top: elementTop - offset,
                    behavior: prefersReducedMotion() ? "auto" : "smooth",
                });
            }, scrollDelay);
        }
    });
});
