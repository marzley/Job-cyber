// Job Cyber Services: small shared script for every page (no jQuery needed).
(function () {
    "use strict";
    var root = document.documentElement;

    // Dark mode: remember the visitor's choice.
    var saved = null;
    try { saved = localStorage.getItem("jc-theme"); } catch (e) {}
    if (saved) root.setAttribute("data-theme", saved);
    var themeBtn = document.querySelector("[data-theme-toggle]");
    function syncThemeIcon() {
        if (!themeBtn) return;
        var dark = root.getAttribute("data-theme") === "dark";
        themeBtn.innerHTML = dark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        themeBtn.setAttribute("aria-label", dark ? "Light mode" : "Dark mode");
    }
    syncThemeIcon();
    if (themeBtn) themeBtn.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        try { localStorage.setItem("jc-theme", next); } catch (e) {}
        syncThemeIcon();
    });

    // Mobile menu.
    var menuBtn = document.querySelector("[data-menu-toggle]");
    var nav = document.getElementById("main-nav");
    if (menuBtn && nav) {
        menuBtn.addEventListener("click", function () {
            var open = nav.classList.toggle("open");
            menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
            menuBtn.textContent = open ? "Close" : "Menu";
        });
        nav.addEventListener("click", function (e) {
            if (e.target.tagName === "A") { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.textContent = "Menu"; }
        });
    }

    // Mark the current page in the menu.
    var here = location.pathname.split("/").pop() || "index.html";
    if (here.indexOf(".") === -1) here += ".html";
    var section = document.body.getAttribute("data-section");
    document.querySelectorAll("#main-nav a").forEach(function (a) {
        var href = a.getAttribute("href");
        if (href === here || (section && href === section)) a.setAttribute("aria-current", "page");
    });

    // Year in footer.
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

    // Reveal cards as they scroll into view.
    // Anything whose top is above the bottom of the screen is shown, so a fast
    // scroll or a jump to an anchor never leaves a section invisible.
    var pending = [].slice.call(document.querySelectorAll(".reveal"));
    var ticking = false;
    function revealCheck() {
        ticking = false;
        var limit = window.innerHeight - 40;
        pending = pending.filter(function (el) {
            if (el.getBoundingClientRect().top < limit) { el.classList.add("in"); return false; }
            return true;
        });
        if (!pending.length) {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(revealCheck); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    revealCheck();

    // Blog: search and topic filter.
    var list = document.querySelector("[data-post-list]");
    if (list) {
        var posts = Array.prototype.slice.call(list.querySelectorAll("[data-topic]"));
        var search = document.querySelector("[data-post-search]");
        var chips = document.querySelectorAll("[data-filter]");
        var empty = document.querySelector("[data-empty]");
        var topic = "all";
        function apply() {
            var q = (search && search.value || "").trim().toLowerCase();
            var shown = 0;
            posts.forEach(function (p) {
                var okTopic = topic === "all" || p.getAttribute("data-topic") === topic;
                var okText = !q || p.textContent.toLowerCase().indexOf(q) !== -1;
                var show = okTopic && okText;
                p.style.display = show ? "" : "none";
                if (show) { shown++; p.classList.add("in"); }
            });
            if (empty) empty.style.display = shown ? "none" : "block";
        }
        chips.forEach(function (c) {
            c.addEventListener("click", function () {
                topic = c.getAttribute("data-filter");
                chips.forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
                apply();
            });
        });
        if (search) {
            search.addEventListener("input", apply);
            document.addEventListener("keydown", function (e) {
                if (e.key === "/" && document.activeElement !== search) { e.preventDefault(); search.focus(); }
            });
        }
    }

    // Contact form: send the message on WhatsApp (no server needed).
    var form = document.querySelector("[data-wa-form]");
    if (form) form.addEventListener("submit", function (e) {
        e.preventDefault();
        var f = form.elements;
        var text = "Hello Job Cyber, my name is " + f.name.value.trim() +
            ".\nService: " + f.service.value +
            (f.phone.value.trim() ? "\nPhone: " + f.phone.value.trim() : "") +
            "\n\n" + f.message.value.trim();
        window.open("https://wa.me/254110868366?text=" + encodeURIComponent(text), "_blank", "noopener");
    });
})();

// Contact panel: open/closed now, in Kenya time (Mon–Sat 7am–8pm, Sun 2pm–8pm).
(function () {
    var box = document.querySelector('[data-open-status]');
    if (!box) return;
    function update() {
        var parts = {};
        new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
            .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
        var mins = parseInt(parts.hour, 10) * 60 + parseInt(parts.minute, 10);
        var sun = parts.weekday === 'Sun';
        var opens = sun ? 14 * 60 : 7 * 60, closes = 20 * 60;
        var open = mins >= opens && mins < closes;
        var time = parts.hour + ':' + parts.minute;
        var next = mins < opens ? (sun ? 'today at 2:00pm' : 'today at 7:00am')
                 : (parts.weekday === 'Sat' ? 'tomorrow (Sunday) at 2:00pm' : 'tomorrow at 7:00am');
        box.classList.toggle('is-open', open);
        box.classList.toggle('is-closed', !open);
        box.querySelector('[data-status-title]').textContent = open ? 'Open now' : 'Closed now';
        box.querySelector('[data-status-text]').textContent = open
            ? "It's " + time + " in Kenya and we're open until 8:00pm. Walk in, call or WhatsApp us."
            : "It's " + time + " in Kenya. We open " + next + ". Send a WhatsApp now and we'll reply first thing.";
    }
    update();
    setInterval(update, 60000);
})();
// Tabs (How it works): one panel at a time; arrow keys move between tabs.
document.querySelectorAll('[data-tabs]').forEach(function (box) {
    var tabs = [].slice.call(box.querySelectorAll('[role="tab"]'));
    function show(tab, focus) {
        tabs.forEach(function (t) {
            var on = t === tab;
            t.setAttribute('aria-selected', on ? 'true' : 'false');
            t.tabIndex = on ? 0 : -1;
            document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
        });
        if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { show(t); });
        t.addEventListener('keydown', function (e) {
            var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
            if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); }
        });
    });
    show(tabs[0]);
});
/* Count WhatsApp, call and email clicks. Does nothing until an analytics tag
   (Google Analytics "gtag") is added to the pages. No personal data is sent. */
document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || typeof window.gtag !== "function") { return; }
    var href = a.getAttribute("href");
    var method = href.indexOf("https://wa.me/") === 0 ? "whatsapp" : href.indexOf("tel:") === 0 ? "call" : href.indexOf("mailto:") === 0 ? "email" : "";
    if (method) { window.gtag("event", "contact_click", { method: method, page: location.pathname }); }
});