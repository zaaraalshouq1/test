function toggleMenu() {
    const menuButton = document.querySelector(".menu-toggle");
    const navigation = document.querySelector("#main-navigation");

    if (!menuButton || !navigation) {
        return;
    }

    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
}

const menuButton = document.querySelector(".menu-toggle");

if (menuButton) {
    menuButton.addEventListener("click", toggleMenu);
}

const internalLinks = document.querySelectorAll('#main-navigation a[href^="#"]');

internalLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
        const target = document.querySelector(link.getAttribute("href"));

        if (!target) {
            return;
        }

        event.preventDefault();
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start"
        });

        if (window.history && window.history.pushState) {
            window.history.pushState(null, "", link.getAttribute("href"));
        }

        if (window.innerWidth <= 600) {
            const navigation = document.querySelector("#main-navigation");
            if (navigation) {
                navigation.classList.remove("open");
            }
            if (menuButton) {
                menuButton.setAttribute("aria-expanded", "false");
            }
        }
    });
});

function filterProjects(category) {
    const cards = document.querySelectorAll(".project-card");
    const buttons = document.querySelectorAll(".filter-button");

    cards.forEach((card) => {
        const matches = category === "all" || card.dataset.category === category;
        card.classList.toggle("hidden", !matches);
    });

    buttons.forEach((button) => {
        const isActive = button.dataset.category === category;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });

    const visibleCount = document.querySelectorAll(".project-card:not(.hidden)").length;
    const filterStatus = document.querySelector(".filter-status");
    if (filterStatus) {
        const categoryLabel = category === "all" ? "all projects" : `${category} projects`;
        const projectLabel = visibleCount === 1
            ? category === "all" ? "1 project" : `1 ${category} project`
            : `${visibleCount} ${categoryLabel}`;
        filterStatus.textContent = `${projectLabel} shown.`;
    }
}

document.querySelectorAll(".filter-button").forEach((button) => {
    button.addEventListener("click", () => filterProjects(button.dataset.category));
});

const lightbox = document.querySelector("#project-lightbox");
const lightboxImage = document.querySelector(".lightbox-image");
const lightboxClose = document.querySelector(".lightbox-close");
let previouslyFocusedElement = null;

function openLightbox(image) {
    if (!lightbox || !lightboxImage) {
        return;
    }

    previouslyFocusedElement = document.activeElement;
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightbox.hidden = false;
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    if (lightboxClose) {
        lightboxClose.focus();
    }
}

function closeLightbox() {
    if (!lightbox) {
        return;
    }

    lightbox.classList.remove("open");
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (previouslyFocusedElement) {
        previouslyFocusedElement.focus();
    }
}

document.querySelectorAll(".project-image-button").forEach((button) => {
    button.addEventListener("click", () => {
        const image = button.querySelector("img");
        if (image) {
            openLightbox(image);
        }
    });
});

if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
}

if (lightbox) {
    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });
}

document.addEventListener("keydown", (event) => {
    if (lightbox && lightbox.classList.contains("open")) {
        if (event.key === "Escape") {
            closeLightbox();
        }

        if (event.key === "Tab") {
            const focusableElements = Array.from(
                lightbox.querySelectorAll("button, [href], input, textarea, [tabindex]:not([tabindex='-1'])")
            ).filter((element) => !element.hasAttribute("disabled"));

            if (focusableElements.length === 0) {
                event.preventDefault();
                return;
            }

            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            } else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        }
    }
});

const contactForm = document.querySelector("#contact-form");

function getFieldError(field) {
    const value = field.value.trim();

    if (!value) {
        return `${field.labels[0].textContent} is required.`;
    }

    if (field.type === "email" && !field.validity.valid) {
        return "Enter a valid email address.";
    }

    if (field.id === "name" && value.length < 2) {
        return "Name must be at least 2 characters.";
    }

    if (field.id === "message" && value.length < 10) {
        return "Message must be at least 10 characters.";
    }

    return "";
}

function validateField(field) {
    const error = getFieldError(field);
    const errorElement = document.querySelector(`#${field.id}-error`);

    field.classList.toggle("invalid", Boolean(error));
    field.classList.toggle("valid", !error);
    field.setAttribute("aria-invalid", String(Boolean(error)));

    if (errorElement) {
        errorElement.textContent = error;
    }

    return !error;
}

if (contactForm) {
    const fields = Array.from(contactForm.querySelectorAll("input, textarea"));

    fields.forEach((field) => {
        field.addEventListener("blur", () => validateField(field));
        field.addEventListener("input", () => {
            if (field.classList.contains("invalid")) {
                validateField(field);
            }
        });
    });

    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const isValid = fields.map(validateField).every(Boolean);
        const status = document.querySelector("#form-status");

        if (!isValid) {
            status.textContent = "Please correct the highlighted fields.";
            status.className = "form-status error";
            const firstInvalidField = fields.find((field) => field.getAttribute("aria-invalid") === "true");
            if (firstInvalidField) {
                firstInvalidField.focus();
            }
            return;
        }

        status.textContent = "Thank you! Your message has been submitted.";
        status.className = "form-status success";
        contactForm.reset();
        fields.forEach((field) => {
            field.classList.remove("valid", "invalid");
            field.setAttribute("aria-invalid", "false");
        });
    });
}