(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const body = document.body;
    const intro = document.querySelector("[data-intro]");
    const header = document.querySelector("[data-header]");
    const menuToggle = document.querySelector("[data-menu-toggle]");
    const navLinks = document.querySelectorAll("[data-nav-link]");
    const sections = document.querySelectorAll("[data-section]");
    const revealItems = document.querySelectorAll("[data-reveal]");
    const progressBars = document.querySelectorAll("[data-progress]");
    const counters = document.querySelectorAll("[data-count]");
    const rotatingImages = document.querySelectorAll("[data-rotating-image]");

    const hideIntro = () => {
        if (!intro) return;
        intro.classList.add("is-hidden");
        body.classList.remove("no-scroll");
        window.setTimeout(() => intro.setAttribute("aria-hidden", "true"), 850);
    };

    if (intro) {
        body.classList.add("no-scroll");
        window.addEventListener("load", () => {
            window.setTimeout(hideIntro, prefersReducedMotion ? 150 : 1850);
        });
    }

    const setHeaderState = () => {
        if (!header) return;
        header.classList.toggle("is-scrolled", window.scrollY > 12);
    };

    setHeaderState();
    window.addEventListener("scroll", setHeaderState, { passive: true });

    if (menuToggle && header) {
        menuToggle.addEventListener("click", () => {
            const isOpen = header.classList.toggle("is-open");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            header?.classList.remove("is-open");
            menuToggle?.setAttribute("aria-expanded", "false");
        });
    });

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.16,
            rootMargin: "0px 0px -70px 0px"
        });

        revealItems.forEach((item, index) => {
            item.style.transitionDelay = `${Math.min(index % 3, 2) * 90}ms`;
            revealObserver.observe(item);
        });

        const activeObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                const id = entry.target.getAttribute("id");
                const active = document.querySelector(`[data-nav-link][href="#${id}"]`);
                if (!active) return;

                navLinks.forEach((link) => link.classList.remove("is-active"));
                active.classList.add("is-active");
            });
        }, {
            threshold: 0.36,
            rootMargin: "-96px 0px -42% 0px"
        });

        sections.forEach((section) => activeObserver.observe(section));

        const progressObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-animated");
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.6 });

        progressBars.forEach((bar) => progressObserver.observe(bar));

        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.7 });

        counters.forEach((counter) => counterObserver.observe(counter));
    } else {
        revealItems.forEach((item) => item.classList.add("is-visible"));
        progressBars.forEach((bar) => bar.classList.add("is-animated"));
        counters.forEach((counter) => animateCounter(counter));
    }

    document.querySelectorAll("[data-hover]").forEach((element) => {
        element.addEventListener("mouseenter", () => element.classList.add("is-hovered"));
        element.addEventListener("mouseleave", () => element.classList.remove("is-hovered"));
        element.addEventListener("focus", () => element.classList.add("is-hovered"));
        element.addEventListener("blur", () => element.classList.remove("is-hovered"));
    });

    rotatingImages.forEach((image) => {
        const sources = (image.dataset.images || "")
            .split(",")
            .map((source) => source.trim())
            .filter(Boolean);

        if (sources.length < 2 || prefersReducedMotion) return;

        sources.forEach((source) => {
            const preload = new Image();
            preload.src = source;
        });

        let index = Math.max(0, sources.indexOf(image.getAttribute("src")));

        window.setInterval(() => {
            index = (index + 1) % sources.length;
            image.classList.add("is-switching");

            window.setTimeout(() => {
                image.src = sources[index];
                image.classList.remove("is-switching");
            }, 360);
        }, 5200);
    });

    function animateCounter(element) {
        if (element.dataset.done === "true") return;
        element.dataset.done = "true";

        const target = Number(element.dataset.count);
        const suffix = element.dataset.suffix || "";
        const decimals = Number(element.dataset.decimals || 0);
        const duration = prefersReducedMotion ? 1 : 1100;
        const start = performance.now();

        const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = target * eased;
            element.textContent = `${value.toFixed(decimals)}${suffix}`;

            if (progress < 1) {
                requestAnimationFrame(tick);
            } else {
                element.textContent = `${target.toFixed(decimals)}${suffix}`;
            }
        };

        requestAnimationFrame(tick);
    }
})();
