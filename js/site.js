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
// How it works: while a step list is on screen its steps light up one after another.
// Pointing at or tapping a step selects it; the button pauses. Nothing moves for
// visitors who ask their device for reduced motion.
(function () {
    var lists = document.querySelectorAll('.flow-steps, .grid.steps');
    if (!lists.length || !('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var TIME = 2600;
    [].forEach.call(lists, function (list) {
        var steps = [].slice.call(list.children);
        if (steps.length < 2) return;
        var at = 0, timer = null, visible = false, paused = false, hover = false;
        list.classList.add('journey');
        list.style.setProperty('--step-time', TIME + 'ms');
        steps.forEach(function (s, n) { s.style.setProperty('--n', n); });

        var bar = document.createElement('div');
        bar.className = 'journey-bar';
        bar.innerHTML = '<span aria-hidden="true"></span><button type="button"></button>';
        list.parentNode.insertBefore(bar, list.nextSibling);
        var count = bar.firstChild, button = bar.lastChild;

        function paint() {
            steps.forEach(function (s, n) {
                s.classList.toggle('is-active', n === at);
                s.classList.toggle('is-done', n < at);
            });
            count.textContent = 'Step ' + (at + 1) + ' of ' + steps.length;
        }
        function label() {
            button.innerHTML = paused ? '<i class="fas fa-play"></i> Play steps' : '<i class="fas fa-pause"></i> Pause';
        }
        function run() {
            clearTimeout(timer);
            var on = visible && !paused && !hover;
            list.classList.remove('is-running');
            if (!on) return;
            void list.offsetWidth; // restart the connector fill from empty
            list.classList.add('is-running');
            timer = setTimeout(function () { at = (at + 1) % steps.length; paint(); run(); }, TIME);
        }
        steps.forEach(function (s, n) {
            s.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; at = n; paint(); run(); } });
            s.addEventListener('click', function () { paused = true; at = n; label(); paint(); run(); });
        });
        list.addEventListener('pointerleave', function () { if (hover) { hover = false; run(); } });
        button.addEventListener('click', function () { paused = !paused; label(); run(); });
        label();
        paint();

        new IntersectionObserver(function (entries) {
            var e = entries[entries.length - 1];
            if (!visible && e.isIntersecting && e.intersectionRatio >= 0.15) {
                visible = true; at = 0; list.classList.add('is-seen'); paint(); run();
            } else if (visible && !e.isIntersecting) {
                visible = false; list.classList.remove('is-seen'); run();
            }
        }, { threshold: [0, 0.15] }).observe(list);
    });
})();

// Testimonials: show one at a time, moving on while on screen. Left as a plain
// grid for visitors who ask their device for reduced motion.
(function () {
    var box = document.querySelector('[data-spotlight]');
    if (!box || !('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var slides = [].slice.call(box.children);
    if (slides.length < 2) return;
    var TIME = 11000, at = 0, timer = null, visible = false, paused = false, held = false, startX = null;
    box.classList.add('spotlight');
    var nav = document.createElement('div');
    nav.className = 'spot-nav';
    nav.style.setProperty('--spot-time', TIME + 'ms');
    function make(cls, html, name, fn) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = cls; b.innerHTML = html; b.setAttribute('aria-label', name);
        b.addEventListener('click', fn);
        nav.appendChild(b);
        return b;
    }
    make('spot-btn', '<i class="fas fa-chevron-left"></i>', 'Previous testimonial', function () { go(at - 1); });
    var people = slides.map(function (s, n) {
        s.classList.remove('reveal');
        var avatar = s.querySelector('.avatar'), photo = avatar.querySelector('img');
        var face = photo ? '<img src="' + photo.getAttribute('src') + '" alt="">' : avatar.textContent;
        var who = s.querySelector('figcaption strong').textContent;
        return make('spot-person', face + '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27"/></svg>',
            'Testimonial from ' + who, function () { go(n); });
    });
    make('spot-btn', '<i class="fas fa-chevron-right"></i>', 'Next testimonial', function () { go(at + 1); });
    var pause = make('spot-btn', '<i class="fas fa-pause"></i>', 'Pause testimonials', function () {
        paused = !paused;
        pause.innerHTML = paused ? '<i class="fas fa-play"></i>' : '<i class="fas fa-pause"></i>';
        pause.setAttribute('aria-label', paused ? 'Play testimonials' : 'Pause testimonials');
        run();
    });
    box.parentNode.insertBefore(nav, box.nextSibling);
    function paint() {
        slides.forEach(function (s, n) {
            s.classList.toggle('is-on', n === at);
            s.classList.toggle('is-past', n < at);
            people[n].setAttribute('aria-pressed', n === at ? 'true' : 'false');
        });
    }
    function run() {
        clearTimeout(timer);
        nav.classList.remove('is-running');
        if (!visible || paused || held) return;
        void nav.offsetWidth;
        nav.classList.add('is-running');
        timer = setTimeout(function () { go(at + 1); }, TIME);
    }
    function go(n) { at = (n + slides.length) % slides.length; paint(); run(); }
    box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { held = true; run(); } });
    box.addEventListener('pointerleave', function () { if (held) { held = false; run(); } });
    box.addEventListener('pointerdown', function (e) { startX = e.clientX; });
    box.addEventListener('pointerup', function (e) {
        if (startX !== null && Math.abs(e.clientX - startX) > 50) go(at + (e.clientX < startX ? 1 : -1));
        startX = null;
    });
    paint();
    new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
        run();
    }, { threshold: 0 }).observe(box);
})();

// Training page: a short typing demonstration. It plays through once; tap it to replay.
(function () {
    var demo = document.querySelector('[data-type-demo]');
    if (!demo) return;
    var title = demo.querySelector('[data-type-title]');
    var text = demo.querySelector('[data-type-text]');
    var board = demo.querySelector('[data-type-keys]');
    var keys = {};
    ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', ' '].forEach(function (row) {
        var line = document.createElement('div');
        row.split('').forEach(function (c) {
            var k = document.createElement('span');
            if (c === ' ') k.className = 'space'; else k.textContent = c;
            keys[c] = k;
            line.appendChild(k);
        });
        board.appendChild(line);
    });
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var lessons = [
        ['Microsoft Word', 'Dear Hiring Manager,'],
        ['Microsoft Excel', '=SUM(B2:B10)'],
        ['Email', 'Please find my CV attached.'],
        ['KRA iTax', 'File a nil return, step by step']
    ];
    var timer = null;
    function type(l, i) {
        var word = lessons[l][1];
        title.textContent = lessons[l][0];
        text.textContent = word.slice(0, i);
        if (i > 0) {
            var k = keys[word.charAt(i - 1).toLowerCase()];
            if (k) { k.classList.add('hit'); setTimeout(function () { k.classList.remove('hit'); }, 140); }
        }
        if (i < word.length) timer = setTimeout(function () { type(l, i + 1); }, 95);
        else if (l < lessons.length - 1) timer = setTimeout(function () { type(l + 1, 0); }, 1300);
    }
    function play() { clearTimeout(timer); type(0, 0); }
    demo.addEventListener('click', play);
    play();
})();

// Numbers strip: reveal and count up the first time it is seen.
(function () {
    var box = document.querySelector('.stats');
    if (!box || !('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var numbers = [].slice.call(box.querySelectorAll('[data-count]'));
    [].forEach.call(box.children, function (li, n) { li.style.setProperty('--n', n); });
    box.classList.add('will-animate');
    var watch = new IntersectionObserver(function (entries) {
        if (!entries[entries.length - 1].isIntersecting) return;
        watch.disconnect();
        box.classList.add('is-seen');
        var start = null, LENGTH = 1800;
        function frame(now) {
            if (start === null) start = now;
            var p = Math.min(1, (now - start) / LENGTH), eased = 1 - Math.pow(1 - p, 3);
            numbers.forEach(function (el) { el.textContent = Math.round(eased * el.getAttribute('data-count')); });
            if (p < 1) requestAnimationFrame(frame);
        }
        numbers.forEach(function (el) { el.textContent = '0'; });
        requestAnimationFrame(frame);
    }, { threshold: 0.3 });
    watch.observe(box);
})();

/* Count WhatsApp, call and email clicks. Does nothing until an analytics tag
   (Google Analytics "gtag") is added to the pages. No personal data is sent. */
document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || typeof window.gtag !== "function") { return; }
    var href = a.getAttribute("href");
    var method = href.indexOf("https://wa.me/") === 0 ? "whatsapp" : href.indexOf("tel:") === 0 ? "call" : href.indexOf("mailto:") === 0 ? "email" : "";
    if (method) { window.gtag("event", "contact_click", { method: method, page: location.pathname }); }
});