/* ---------- Mobile menu ---------- */
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");

if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
        const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!isExpanded));
        siteNav.classList.toggle("is-open", !isExpanded);
    });

    siteNav.addEventListener("click", (event) => {
        if (event.target instanceof HTMLAnchorElement) {
            menuToggle.setAttribute("aria-expanded", "false");
            siteNav.classList.remove("is-open");
        }
    });
}

/* ---------- Footer year ---------- */
const currentYear = document.querySelector("#current-year");
if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
}

/* ---------- Dark / light mode ---------- */
const root = document.documentElement;
const themeBtn = document.querySelector(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
    root.dataset.theme = theme;
    if (themeBtn) themeBtn.setAttribute("aria-pressed", String(theme === "dark"));
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#1b1a17" : "#f5f2eb");
}
applyTheme(root.dataset.theme || "light");

if (themeBtn) {
    themeBtn.addEventListener("click", () => {
        const next = root.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(next);
        try { localStorage.setItem("theme", next); } catch (e) {}
    });
}

/* ---------- Scroll reveal + active nav link ---------- */
if ("IntersectionObserver" in window) {
    const reveal = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                reveal.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll(".work-heading, .project-card, .flyer").forEach((el) => {
        el.classList.add("reveal");
        reveal.observe(el);
    });

    const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
    const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                navLinks.forEach((a) => {
                    a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
                });
            }
        });
    }, { rootMargin: "-40% 0px -55% 0px" });

    document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));
}

/* ---------- Project details ----------
   Edit the text below to match your real projects.
   Optional: add  image: "images/projects/your-image.jpg"  to any project. */
const projects = {
    soma: {
        title: "Soft forms, bold identity",
        kind: "Visual identity · Concept exploration",
        text: "A concept identity for a slow-living goods brand. I paired soft, rounded shapes with a heavy wordmark so a quiet brand could still feel confident.",
        details: [["Type", "Concept study"], ["Focus", "Wordmark, shapes, color"]]
    },
    studio: {
        title: "A home for a creative studio",
        kind: "Web design · Layout study",
        text: "A layout study for a creative studio website. The goal was a clear headline, one obvious action, and room for the work to breathe.",
        details: [["Type", "Layout study"], ["Focus", "Hierarchy, spacing, responsive layout"]]
    },
    poster: {
        title: "Make room to play",
        kind: "Graphic design · Poster study",
        text: "A poster exploring color and type. Big, playful lettering sits on overlapping shapes to give the page energy.",
        details: [["Type", "Poster study"], ["Focus", "Color, typography, composition"]]
    },
    portal: {
        title: "Web development school portal",
        kind: "Front-end · HTML prototype",
        text: "A prototype portal for a web development school, with a student dashboard, a courses page and an assignments page.",
        details: [["Built with", "HTML, CSS, JavaScript"], ["Status", "Prototype"]]
    },
    gigshive: {
        title: "GigsHive frontend",
        kind: "Front-end · Laravel",
        text: "The front end for GigsHive, built as a Laravel app with reusable Blade views and interactive pieces.",
        details: [["Built with", "Laravel, Blade, Livewire, Alpine.js, Tailwind CSS"], ["Status", "In progress"]],
        link: { href: "https://github.com/bigadejumo/gigshive-laravel", label: "View the code on GitHub" }
    },
    calc: {
        title: "Terminal calculator",
        kind: "JavaScript · Node.js",
        text: "My first Node.js project from my JavaScript class: a calculator that runs in the terminal.",
        details: [["Built with", "JavaScript, Node.js"], ["Status", "Learning project"]]
    }
};

const projectDialog = document.querySelector("#project-dialog");
const projectBody = document.querySelector("#project-body");
let lastCard = null;

if (projectDialog && projectBody) {
    document.querySelectorAll(".project-card[data-project]").forEach((card) => {
        card.tabIndex = 0;
        card.setAttribute("role", "button");

        const open = () => {
            const p = projects[card.dataset.project];
            if (!p) return;
            lastCard = card;
            projectBody.innerHTML =
                (p.image ? `<img class="dialog-image" src="${p.image}" alt="" onerror="this.remove()">` : "") +
                `<p class="dialog-kind">${p.kind}</p>` +
                `<h3 id="project-title">${p.title}</h3>` +
                `<p>${p.text}</p>` +
                `<dl>${p.details.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>` +
                (p.link ? `<a class="button button-dark" href="${p.link.href}" target="_blank" rel="noopener">${p.link.label} <span aria-hidden="true">↗</span></a>` : "");
            projectDialog.showModal();
        };

        card.addEventListener("click", open);
        card.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                open();
            }
        });
    });

    projectDialog.addEventListener("close", () => lastCard && lastCard.focus());
}

/* ---------- Flyer lightbox ---------- */
const lightbox = document.querySelector("#lightbox");
const lightboxImg = document.querySelector("#lightbox-img");
const lightboxCaption = document.querySelector("#lightbox-caption");

if (lightbox) {
    document.querySelectorAll(".flyer").forEach((flyer) => {
        flyer.addEventListener("click", () => {
            if (flyer.classList.contains("is-missing")) return;
            lightboxImg.src = flyer.dataset.full;
            lightboxImg.alt = flyer.dataset.label;
            lightboxCaption.textContent = flyer.dataset.label;
            lightbox.showModal();
        });
    });
}

/* ---------- Close buttons + click outside to close ---------- */
document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog || event.target.closest("[data-close]")) dialog.close();
    });
});

/* ---------- Contact form ---------- */
const form = document.querySelector("#contact-form");
const statusEl = document.querySelector("#form-status");

if (form && statusEl) {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const data = new FormData(form);

        // Formspree not set up yet: open the visitor's email app instead.
        if (form.action.includes("YOUR_FORM_ID")) {
            const body = `${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`;
            location.href = "mailto:adejumofaruq8@gmail.com?subject=" +
                encodeURIComponent("Portfolio message from " + data.get("name")) +
                "&body=" + encodeURIComponent(body);
            return;
        }

        const button = form.querySelector("button[type='submit']");
        button.disabled = true;
        statusEl.textContent = "Sending…";
        try {
            const response = await fetch(form.action, {
                method: "POST",
                body: data,
                headers: { Accept: "application/json" }
            });
            if (!response.ok) throw new Error("Request failed");
            form.reset();
            statusEl.textContent = "Message sent. Thank you, I’ll reply soon.";
        } catch (error) {
            statusEl.textContent = "The message didn’t send. Please email me directly instead.";
        }
        button.disabled = false;
    });
}
/* ---------- Contact form ---------- */
const form = document.querySelector("#contact-form");
const statusEl = document.querySelector("#form-status");

if (form && statusEl) {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const button = form.querySelector("button[type='submit']");
        button.disabled = true;
        statusEl.textContent = "Sending…";
        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(new FormData(form)))
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error);
            form.reset();
            statusEl.textContent = "Message sent. Thank you, I’ll reply soon.";
        } catch (error) {
            statusEl.textContent = error.message || "The message didn’t send. Please try again.";
        }
        button.disabled = false;
    });
}
