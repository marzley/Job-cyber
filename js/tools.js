/* Tools and search pages. Nothing is stored or sent from here: buttons only
   open WhatsApp or email with a prepared message. */
(function () {
    var WA = "https://wa.me/254110868366?text=";
    var MAIL = "mailto:jobkarani399@gmail.com";

    var LISTS = {
        "KRA PIN registration": ["National ID", "Your email address and phone", "Where you live, and employer details if employed"],
        "KRA returns": ["KRA PIN and iTax access", "P9 form from your employer (if employed)", "The email on your KRA account"],
        "Passport application": ["National ID", "Birth certificate", "Parents' ID copies", "Passport photos", "eCitizen account and your phone"],
        "Good Conduct certificate": ["National ID", "eCitizen account and your phone", "A visit in person for fingerprints"],
        "HELB application": ["National ID", "KCSE index number and year", "Admission details from your institution", "Parents' or guardians' ID details", "Guarantor details", "Your phone and bank or M-Pesa details"],
        "KUCCPS application": ["KCSE index number and year", "Your phone and email", "A list of courses you are interested in"],
        "Replacing a lost ID": ["Police abstract", "ID number or a copy of the old ID, if you have it", "Birth certificate, if asked"],
        "CV and job application": ["Education and training history", "Work experience", "Referees' contacts", "Any old CV and the job advert"],
        "Printing": ["Your file (PDF is best) by WhatsApp, email or flash disk", "Number of copies, colour or black and white", "Binding or lamination wanted"],
        "Branding and T-shirts": ["Your logo file", "Wording and colours", "Quantities and sizes", "Date you need them"],
        "Laptop repair": ["The laptop and its charger", "What is wrong and when it started", "A backup of important files, if you can"]
    };

    var select = document.querySelector("[data-check-select]");
    if (select) {
        var list = document.querySelector("[data-check-list]");
        var wa = document.querySelector("[data-check-wa]");
        var copy = document.querySelector("[data-check-copy]");
        var text = "";
        Object.keys(LISTS).forEach(function (name) { select.add(new Option(name, name)); });
        var show = function () {
            var name = select.value;
            list.textContent = "";
            LISTS[name].forEach(function (item) {
                var li = document.createElement("li");
                li.textContent = item;
                list.appendChild(li);
            });
            text = "Checklist for " + name + ":\n- " + LISTS[name].join("\n- ");
            wa.href = WA + encodeURIComponent("Hello Job Cyber, I need help with " + name + ".\n\n" + text);
        };
        select.addEventListener("change", show);
        copy.addEventListener("click", function () {
            if (!navigator.clipboard) { return; }
            navigator.clipboard.writeText(text).then(function () { copy.textContent = "Copied"; });
        });
        show();
    }

    var form = document.querySelector("[data-request-form]");
    if (form) {
        var service = form.querySelector("[data-request-service]");
        var extras = form.querySelectorAll("[data-print-only]");
        var toggle = function () {
            var isPrint = service.options[service.selectedIndex].hasAttribute("data-print");
            extras.forEach(function (el) {
                el.hidden = !isPrint;
                el.querySelector("input").disabled = !isPrint;
            });
        };
        var message = function () {
            var lines = ["Hello Job Cyber, I have a request."];
            new FormData(form).forEach(function (value, key) {
                if (String(value).trim()) { lines.push(key + ": " + String(value).trim()); }
            });
            return lines.join("\n");
        };
        service.addEventListener("change", toggle);
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            window.open(WA + encodeURIComponent(message()), "_blank", "noopener");
        });
        form.querySelector("[data-request-email]").addEventListener("click", function () {
            if (!form.reportValidity()) { return; }
            location.href = MAIL + "?subject=" + encodeURIComponent("Request: " + service.value) + "&body=" + encodeURIComponent(message());
        });
        toggle();
    }

    var count = document.querySelector("[data-countdown]");
    if (count) {
        var parts = count.getAttribute("data-countdown").split("-").map(Number);
        var now = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(new Date()).split("-").map(Number);
        var today = Date.UTC(now[0], now[1] - 1, now[2]);
        var year = now[0];
        if (Date.UTC(year, parts[0] - 1, parts[1]) < today) { year++; }
        var days = Math.round((Date.UTC(year, parts[0] - 1, parts[1]) - today) / 86400000);
        count.textContent = days === 0 ? "Today" : days;
        document.querySelector("[data-countdown-label]").textContent =
            days === 0 ? "returns are due" : (days === 1 ? "day" : "days") + " to 30 June " + year;
    }

    var box = document.querySelector("[data-site-search]");
    if (box && window.JC_INDEX) {
        var results = document.querySelector("[data-site-results]");
        var status = document.querySelector("[data-site-status]");
        var run = function () {
            var words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
            results.textContent = "";
            if (!words.length) { status.textContent = "Type a word, for example passport, HELB or laptop."; return; }
            var found = window.JC_INDEX.map(function (p) {
                var title = p.t.toLowerCase(), all = title + " " + p.d.toLowerCase() + " " + p.x;
                var score = 0;
                for (var i = 0; i < words.length; i++) {
                    if (all.indexOf(words[i]) < 0) { return null; }
                    score += title.indexOf(words[i]) >= 0 ? 10 : 1;
                }
                return { p: p, s: score };
            }).filter(Boolean).sort(function (a, b) { return b.s - a.s; });
            status.textContent = found.length ? found.length + (found.length === 1 ? " result" : " results") : "Nothing found. Ask us on WhatsApp.";
            found.slice(0, 20).forEach(function (f) {
                var a = document.createElement("a"), h = document.createElement("h3"), d = document.createElement("p");
                a.className = "card"; a.href = f.p.u;
                h.textContent = f.p.t; d.textContent = f.p.d;
                a.appendChild(h); a.appendChild(d); results.appendChild(a);
            });
        };
        box.addEventListener("input", run);
        box.value = new URLSearchParams(location.search).get("q") || "";
        run();
    }
})();
