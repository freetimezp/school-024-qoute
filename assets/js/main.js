/* =========================================
   SCHOOL 024
   SIMPLE QUOTE BLOCK
========================================= */

const QuoteLesson = (() => {
    "use strict";

    /* =====================================
       CONFIGURATION
    ===================================== */

    const CONFIG = {
        lessonId: "024",
        title: "Simple Quote Block",
        storageKey: "freetimezp:school:lesson-progress:v1",
        sectionIds: ["overview", "example", "anatomy", "concepts", "practice"],
    };

    /* =====================================
       DOM ELEMENTS
    ===================================== */

    const elements = {
        sidebar: document.querySelector("#sidebar"),
        menuToggle: document.querySelector("#menuToggle"),
        sidebarOverlay: document.querySelector("#sidebarOverlay"),

        navLinks: [...document.querySelectorAll(".nav-link")],
        sections: CONFIG.sectionIds
            .map((id) => document.getElementById(id))
            .filter(Boolean),

        progressPercent: document.querySelector("#progressPercent"),
        progressFill: document.querySelector("#progressFill"),
        progressCaption: document.querySelector("#progressCaption"),

        completeButton: document.querySelector("#completeLesson"),
        practiceFeedback: document.querySelector("#practiceFeedback"),
    };

    /* =====================================
       STATE
    ===================================== */

    let visitedSections = new Set();
    let isCompleted = false;

    /* =====================================
       STORAGE
    ===================================== */

    function readStorage() {
        try {
            const stored = localStorage.getItem(CONFIG.storageKey);

            if (!stored) {
                return {
                    schemaVersion: 1,
                    updatedAt: null,
                    lessons: {},
                };
            }

            const parsed = JSON.parse(stored);

            if (!parsed || typeof parsed !== "object" || !parsed.lessons) {
                throw new Error("Invalid lesson progress data.");
            }

            return parsed;
        } catch (error) {
            console.warn("Could not read lesson progress:", error);

            return {
                schemaVersion: 1,
                updatedAt: null,
                lessons: {},
            };
        }
    }

    function saveStorage() {
        const data = readStorage();
        const now = new Date().toISOString();

        data.schemaVersion = 1;
        data.updatedAt = now;

        data.lessons[CONFIG.lessonId] = {
            lessonId: CONFIG.lessonId,
            title: CONFIG.title,
            completed: isCompleted,
            visitedSections: [...visitedSections],
            completedAt: isCompleted
                ? data.lessons[CONFIG.lessonId]?.completedAt || now
                : null,
            updatedAt: now,
        };

        try {
            localStorage.setItem(CONFIG.storageKey, JSON.stringify(data));

            return true;
        } catch (error) {
            console.warn("Could not save lesson progress:", error);
            return false;
        }
    }

    function loadProgress() {
        const data = readStorage();
        const lesson = data.lessons?.[CONFIG.lessonId];

        if (!lesson) return;

        visitedSections = new Set(
            (lesson.visitedSections || []).filter((id) =>
                CONFIG.sectionIds.includes(id),
            ),
        );

        isCompleted = Boolean(lesson.completed);

        if (isCompleted) {
            visitedSections = new Set(CONFIG.sectionIds);
        }
    }

    /* =====================================
       PROGRESS
    ===================================== */

    function getProgress() {
        if (isCompleted) return 100;

        const total = CONFIG.sectionIds.length;

        if (!total) return 0;

        return Math.round((visitedSections.size / total) * 100);
    }

    function updateProgress() {
        const percentage = getProgress();

        if (elements.progressPercent) {
            elements.progressPercent.textContent = `${percentage}%`;
        }

        if (elements.progressFill) {
            elements.progressFill.style.width = `${percentage}%`;
        }

        if (elements.progressCaption) {
            if (isCompleted) {
                elements.progressCaption.textContent =
                    "All lesson sections completed";
            } else if (visitedSections.size === 0) {
                elements.progressCaption.textContent =
                    "Start exploring this lesson";
            } else {
                elements.progressCaption.textContent = `${visitedSections.size} of ${CONFIG.sectionIds.length} sections explored`;
            }
        }

        updateCompleteButton();
    }

    function markSectionVisited(sectionId) {
        if (!CONFIG.sectionIds.includes(sectionId)) return;
        if (visitedSections.has(sectionId)) return;

        visitedSections.add(sectionId);

        saveStorage();
        updateProgress();
    }

    /* =====================================
       ACTIVE NAVIGATION
    ===================================== */

    function setActiveLink(sectionId) {
        elements.navLinks.forEach((link) => {
            const target = link.getAttribute("href");
            const isActive = target === `#${sectionId}`;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function initSectionObserver() {
        if (!("IntersectionObserver" in window)) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const visibleSections = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

                if (!visibleSections.length) return;

                const activeSection = visibleSections[0].target;

                setActiveLink(activeSection.id);
                markSectionVisited(activeSection.id);
            },
            {
                root: null,
                rootMargin: "-20% 0px -55% 0px",
                threshold: [0, 0.15, 0.35, 0.6],
            },
        );

        elements.sections.forEach((section) => {
            observer.observe(section);
        });
    }

    /* =====================================
       MOBILE NAVIGATION
    ===================================== */

    function openMenu() {
        elements.sidebar?.classList.add("is-open");
        elements.sidebarOverlay?.classList.add("is-visible");

        elements.menuToggle?.setAttribute("aria-expanded", "true");

        elements.menuToggle?.setAttribute("aria-label", "Close navigation");

        document.body.classList.add("menu-open");
    }

    function closeMenu() {
        elements.sidebar?.classList.remove("is-open");
        elements.sidebarOverlay?.classList.remove("is-visible");

        elements.menuToggle?.setAttribute("aria-expanded", "false");

        elements.menuToggle?.setAttribute("aria-label", "Open navigation");

        document.body.classList.remove("menu-open");
    }

    function toggleMenu() {
        const isOpen = elements.sidebar?.classList.contains("is-open");

        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    }

    function initMobileNavigation() {
        elements.menuToggle?.addEventListener("click", toggleMenu);

        elements.sidebarOverlay?.addEventListener("click", closeMenu);

        elements.navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                const targetId = link.getAttribute("href")?.replace("#", "");

                if (targetId) {
                    markSectionVisited(targetId);
                    setActiveLink(targetId);
                }

                closeMenu();
            });
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 950) {
                closeMenu();
            }
        });
    }

    /* =====================================
       LESSON COMPLETION
    ===================================== */

    function updateCompleteButton() {
        if (!elements.completeButton) return;

        if (isCompleted) {
            elements.completeButton.classList.add("is-complete");
            elements.completeButton.disabled = true;

            elements.completeButton.innerHTML = `
                <span>Lesson completed</span>
                <span class="button-arrow" aria-hidden="true">✓</span>
            `;
        } else {
            elements.completeButton.classList.remove("is-complete");
            elements.completeButton.disabled = false;

            elements.completeButton.innerHTML = `
                <span>Mark lesson as complete</span>
                <span class="button-arrow" aria-hidden="true">↗</span>
            `;
        }
    }

    function completeLesson() {
        if (isCompleted) return;

        isCompleted = true;
        visitedSections = new Set(CONFIG.sectionIds);

        const saved = saveStorage();

        updateProgress();

        if (elements.practiceFeedback) {
            elements.practiceFeedback.textContent = saved
                ? "✓ Lesson completed. Your progress has been saved locally."
                : "Lesson completed, but browser storage is unavailable.";
        }
    }

    function initCompletion() {
        elements.completeButton?.addEventListener("click", completeLesson);
    }

    /* =====================================
       HASH NAVIGATION
    ===================================== */

    function initHashNavigation() {
        function handleHash() {
            const id = window.location.hash.replace("#", "");

            if (!id || !CONFIG.sectionIds.includes(id)) return;

            markSectionVisited(id);
            setActiveLink(id);
        }

        window.addEventListener("hashchange", handleHash);

        handleHash();
    }

    /* =====================================
       INITIALIZATION
    ===================================== */

    function init() {
        loadProgress();

        updateProgress();

        initMobileNavigation();
        initSectionObserver();
        initCompletion();
        initHashNavigation();

        console.log(`School ${CONFIG.lessonId} — ${CONFIG.title} initialized.`);
    }

    return { init };
})();

/* =========================================
   START APPLICATION
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    QuoteLesson.init();
});
