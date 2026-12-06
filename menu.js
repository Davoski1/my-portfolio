(function () {
    const trigger = document.getElementById("menu-trigger");
    const backdrop = document.getElementById("index-drawer-backdrop");
    const closeBtn = document.getElementById("menu-close");
    const navLinks = Array.from(document.querySelectorAll(".telxi-drawer-link"));
    const closeTriggers = Array.from(document.querySelectorAll("[data-close-drawer]"));

    if (!trigger || !backdrop || !closeBtn) return;

    let isOpen = false;
    let previousOverflow = "";

    function isEditableTarget(target) {
        if (!(target instanceof HTMLElement)) return false;
        const tag = target.tagName;
        return (
            tag === "INPUT" ||
            tag === "TEXTAREA" ||
            tag === "SELECT" ||
            target.isContentEditable
        );
    }

    function setActiveSection(sectionId) {
        if (!sectionId) return;
        navLinks.forEach((link) => {
            const active = link.dataset.section === sectionId;
            link.classList.toggle("is-active", active);
            if (active) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function openMenu() {
        if (isOpen) return;
        isOpen = true;
        previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        trigger.hidden = true;
        trigger.setAttribute("aria-expanded", "true");
        backdrop.hidden = false;
        closeBtn.focus();
    }

    function closeMenu(restoreFocus = true) {
        if (!isOpen) return;
        isOpen = false;
        document.body.style.overflow = previousOverflow;
        backdrop.hidden = true;
        trigger.hidden = false;
        trigger.setAttribute("aria-expanded", "false");
        if (restoreFocus) {
            trigger.focus();
        }
    }

    trigger.addEventListener("click", openMenu);
    closeBtn.addEventListener("click", () => closeMenu(true));

    backdrop.addEventListener("click", (event) => {
        if (event.target === backdrop) {
            closeMenu(true);
        }
    });

    navLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            const sectionId = link.dataset.section;
            if (!sectionId) {
                closeMenu(false);
                return;
            }

            setActiveSection(sectionId);
            const targetEl = document.getElementById(sectionId);
            if (targetEl) {
                event.preventDefault();
                targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
                history.replaceState(null, "", `#${sectionId}`);
            }
            closeMenu(false);
        });
    });

    closeTriggers.forEach((el) => {
        el.addEventListener("click", (event) => {
            const href = el.getAttribute("href");
            if (href && href.startsWith("#")) {
                const targetEl = document.getElementById(href.slice(1));
                if (targetEl) {
                    event.preventDefault();
                    targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
                    history.replaceState(null, "", href);
                }
            }
            closeMenu(false);
        });
    });

    window.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && isOpen) {
            event.preventDefault();
            closeMenu(true);
            return;
        }

        if (event.metaKey || event.ctrlKey || event.altKey) return;
        if (isEditableTarget(event.target)) return;

        if (event.key === "/" || event.key.toLowerCase() === "m") {
            event.preventDefault();
            if (isOpen) {
                closeMenu(true);
            } else {
                openMenu();
            }
        }
    });

    // Track active section in viewport if sections exist on the page
    const sectionElements = navLinks
        .map((link) => {
            const id = link.dataset.section;
            return id ? document.getElementById(id) : null;
        })
        .filter((el) => el !== null);

    if (sectionElements.length > 0 && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

                if (visible[0] && visible[0].target.id) {
                    setActiveSection(visible[0].target.id);
                }
            },
            {
                rootMargin: "-25% 0px -55% 0px",
                threshold: [0.1, 0.35, 0.6],
            }
        );

        sectionElements.forEach((el) => observer.observe(el));
    } else if (window.location.hash) {
        setActiveSection(window.location.hash.slice(1));
    }

    window.addEventListener("hashchange", () => {
        if (window.location.hash) {
            setActiveSection(window.location.hash.slice(1));
        }
    });

    // Domain filter pills in #projects
    const filterButtons = Array.from(document.querySelectorAll(".filter-pill"));
    const projectCards = Array.from(document.querySelectorAll(".project-card"));

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const filter = btn.dataset.filter || "all";

            filterButtons.forEach((other) => {
                const isSelected = other === btn;
                other.classList.toggle("is-active", isSelected);
                other.setAttribute("aria-pressed", String(isSelected));
            });

            projectCards.forEach((card) => {
                const matches = filter === "all" || card.dataset.category === filter;
                card.hidden = !matches;
            });
        });
    });
})();
