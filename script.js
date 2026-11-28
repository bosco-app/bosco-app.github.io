/* =====================================================================
   Bosco site — shared behaviour (plain JavaScript, no libraries).
   Used by index.html (parents) and banks.html (banks); every part runs
   only if its elements are on the page. banks.js adds the bank page's own
   parts and uses the helpers this file shares as window.BOSCO.
   1. hot buttons: sticky bar, active section, sliding marker
   2. menu drawer · 3. "Learn more" · 4. reveal on scroll
   5. hero demo: live round-ups and a request to approve
   6. sample quiz with XP and points
   7. "What we do": bank switcher and round-up calculator
   8. open-account dialog
   Demo only: nothing is stored or sent (mock data, CLAUDE.md rule 9).
   ===================================================================== */
(function () {
  "use strict";
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var hasIO = "IntersectionObserver" in window;
  /* The four EXAMPLE banks (CLAUDE.md rule 9): we are not partnering with any of them, and every place
     that shows one has a .concept-note. Logos, icons, colours and sources: brand/partners/README.md.
     cardLogo/cardMark: the variant for the bank half of the kids' card; bosco: the Bosco wordmark
     allowed on that card's Bosco half (DESIGN.md §7, §15). */
  var PARTNERS = "brand/partners/";
  var BANKS = {
    bancastato:  { name: "BancaStato",  cardLogo: "logo.svg",      cardMark: "mark.svg",      bosco: "bosco-logo-white.svg" },
    ubs:         { name: "UBS",         cardLogo: "logo-dark.svg", cardMark: "mark-dark.svg", bosco: "bosco-logo-forest.svg" },
    postfinance: { name: "PostFinance", cardLogo: "logo.svg",      cardMark: "mark.svg",      bosco: "bosco-logo-white.svg" },
    raiffeisen:  { name: "Raiffeisen",  cardLogo: "logo.svg",      cardMark: "mark.svg",      bosco: "bosco-logo-sprout.svg" }
  };

  /* Show one example bank on the whole page: its colours (data-bank), name, logo, icon and kids' card. */
  function setBank(key) {
    var b = BANKS[key];
    if (!b) return;
    document.documentElement.setAttribute("data-bank", key);
    $$(".js-bank-name").forEach(function (el) { el.textContent = b.name; });
    $$(".js-bank-logo").forEach(function (el) { el.src = PARTNERS + key + "/logo.svg"; el.alt = b.name; });
    $$(".js-bank-icon").forEach(function (el) { el.src = PARTNERS + key + "/icon.png"; });
    $$(".kcard").forEach(function (card) {
      card.setAttribute("aria-label", "Example: " + b.name + " × Bosco Kids Card. " + b.name + " is not a Bosco partner.");
      var logo = $(".kcard-logo", card), mark = $(".kcard-mark", card), bosco = $(".kcard-bosco-logo", card);
      if (logo) logo.src = PARTNERS + key + "/" + b.cardLogo;
      if (mark) mark.src = PARTNERS + key + "/" + b.cardMark;
      if (bosco) bosco.src = "brand/logo/" + b.bosco;
    });
    $$("[data-pick]").forEach(function (o) { o.setAttribute("aria-pressed", String(o.getAttribute("data-pick") === key)); });
  }

  /* Swiss amount format from Rappen (integers, no rounding errors): 18640 → "CHF 186.40", 125000 → "CHF 1'250.00" */
  function chf(rappen) {
    var r = Math.round(Math.abs(rappen));
    var francs = String(Math.floor(r / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, "'");
    var cents = r % 100;
    return (rappen < 0 ? "−" : "") + "CHF " + francs + "." + (cents < 10 ? "0" : "") + cents;
  }

  /* Count a number smoothly from one value to another */
  function countTo(el, from, to, format) {
    if (reduce || from === to) { el.textContent = format(to); return; }
    var start = null, duration = 700;
    function frame(t) {
      if (start === null) start = t;
      var k = Math.min(1, (t - start) / duration), eased = 1 - Math.pow(1 - k, 3);
      el.textContent = format(Math.round(from + (to - from) * eased));
      if (k < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* Restart a CSS animation class on an element */
  function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  /* ---------- 1. Hot buttons: sticky bar, active section, sliding marker ---------- */
  var header = $("#top"), hot = $("#hot"), track = $("#hot-track"), marker = $(".hot-ind", track);
  var hotBtns = $$(".hot-btn", track), activeBtn = null, spyPausedUntil = 0;

  function placeMarker(animate) {
    if (!activeBtn) { marker.classList.remove("is-on"); return; }
    if (!animate) marker.classList.add("no-anim");
    marker.style.width = activeBtn.offsetWidth + "px";
    marker.style.transform = "translateX(" + activeBtn.offsetLeft + "px)";
    marker.classList.add("is-on");
    if (!animate) { void marker.offsetWidth; marker.classList.remove("no-anim"); }
  }
  function setActive(id) {
    var next = null;
    hotBtns.forEach(function (b) {
      var on = b.getAttribute("href") === "#" + id;
      b.classList.toggle("is-active", on);
      if (on) { b.setAttribute("aria-current", "true"); next = b; } else { b.removeAttribute("aria-current"); }
    });
    if (next === activeBtn) return;
    var first = activeBtn === null;
    activeBtn = next;
    placeMarker(!first);
    if (activeBtn && track.scrollWidth > track.clientWidth + 1) {   // phones: keep the active button in view
      track.scrollTo({ left: activeBtn.offsetLeft - (track.clientWidth - activeBtn.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    }
  }
  function jumpTo(id) { spyPausedUntil = Date.now() + 1000; setActive(id); }

  if (hasIO) {
    new IntersectionObserver(function (entries) {
      hot.classList.toggle("is-stuck", !entries[0].isIntersecting);
    }).observe(header);

    var spy = new IntersectionObserver(function (entries) {
      if (Date.now() < spyPausedUntil) return;
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.getAttribute("data-nav")); });
    }, { rootMargin: "-35% 0px -60% 0px" });
    $$("[data-nav]").forEach(function (s) { spy.observe(s); });
  } else {
    var firstNav = $("[data-nav]");
    if (firstNav) setActive(firstNav.getAttribute("data-nav"));
  }
  hotBtns.forEach(function (b) { b.addEventListener("click", function () { jumpTo(b.getAttribute("href").slice(1)); }); });
  window.addEventListener("resize", function () { placeMarker(false); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placeMarker(false); });

  /* ---------- 2. Menu drawer (a modal <dialog>: focus stays inside, Esc closes) ---------- */
  function showDialog(dlg) {
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function hideDialog(dlg, after) {
    if (!dlg.open) { if (after) after(); return; }
    var done = false;
    function finish(e) {
      if (done || (e && e.target !== dlg)) return;
      done = true;
      dlg.removeEventListener("animationend", finish);
      dlg.classList.remove("is-closing");
      if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open");
      if (after) after();
    }
    if (reduce) { finish(); return; }
    dlg.classList.add("is-closing");
    dlg.addEventListener("animationend", finish);
    setTimeout(finish, 450);
  }
  function goTo(target) {
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }

  var menu = $("#menu"), menuBtn = $("#menu-btn");
  function closeMenu(after) { menuBtn.setAttribute("aria-expanded", "false"); hideDialog(menu, after); }
  menuBtn.addEventListener("click", function () { menuBtn.setAttribute("aria-expanded", "true"); showDialog(menu); });
  $("#menu-close").addEventListener("click", function () { closeMenu(); });
  menu.addEventListener("cancel", function (e) { e.preventDefault(); closeMenu(); });
  menu.addEventListener("click", function (e) { if (e.target === menu) closeMenu(); });   // click on the backdrop
  $$("a[href^='#']", menu).forEach(function (a) {
    a.addEventListener("click", function (e) {
      var target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      closeMenu(function () { jumpTo(target.getAttribute("data-nav") || ""); goTo(target); });
    });
  });

  /* ---------- 3. "Learn more" panels (they slide open; closed ones are inert) ---------- */
  $$(".more[aria-controls]").forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    var label = $(".more-label", btn);
    if (!panel) return;
    panel.inert = true;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      if (label) label.textContent = open ? "Show less" : "Learn more";
      panel.classList.toggle("is-open", open);
      panel.inert = !open;
      if (!open) return;
      setTimeout(function () {   // bring the opened panel into view if it ends below the screen
        var r = panel.getBoundingClientRect(), overflow = r.bottom - window.innerHeight + 24;
        if (overflow > 0) window.scrollBy({ top: Math.min(overflow, r.top - 96), behavior: reduce ? "auto" : "smooth" });
      }, 520);
    });
  });

  /* ---------- 4. Reveal on scroll ---------- */
  var reveals = $$(".reveal");
  if (hasIO && !reduce) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); rio.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
    reveals.forEach(function (el) { rio.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- 5. Hero demo: live round-ups and a request to approve (mock data) ---------- */
  (function () {
    var stage = $("#open .stage");
    if (!stage) return;
    var amountEl = $("#ph-amount"), todayEl = $("#ph-today"), goalText = $("#ph-goal-text"), goalBar = $("#ph-goal-bar");
    var list = $("#ph-list"), sw = $("#ph-switch"), note = $("#fc-note"), noteText = $("#fc-note-text"), noteSub = $("#fc-note-sub");
    var savings = 18640, today = 80, GOAL = 45000, MULT = 2;   // Rappen; ×2 as in the demo journey (starting-prompt.md §5)
    var buys = [
      { what: "Bread", price: 420 }, { what: "Bus ticket", price: 280 }, { what: "Groceries", price: 2345 },
      { what: "Newspaper", price: 350 }, { what: "Lunch", price: 1670 }, { what: "Coffee", price: 360 },
      { what: "Pharmacy", price: 1290 }
    ];
    var n = 0, visible = !hasIO, noteTimer = null;

    function renderGoal() {
      goalText.textContent = "CHF " + Math.floor(savings / 100) + " of CHF " + GOAL / 100;
      goalBar.style.width = Math.min(100, savings / GOAL * 100).toFixed(1) + "%";
    }
    function isOn() { return sw.getAttribute("aria-checked") === "true"; }

    function tick() {
      if (!visible || document.hidden || !isOn()) return;
      var b = buys[n++ % buys.length];
      var add = (Math.ceil(b.price / 100) * 100 - b.price) * MULT;
      if (!add) return;
      var from = savings;
      savings += add; today += add;
      countTo(amountEl, from, savings, chf);
      todayEl.textContent = "+" + chf(today) + " today";
      renderGoal();

      $$("small", list).forEach(function (s) { if (s.textContent === "Round-up · Just now") s.textContent = "Round-up · Today"; });
      var li = document.createElement("li");
      li.className = "is-new";
      li.innerHTML = '<span class="ph-ic up"><svg class="ic" aria-hidden="true"><use href="#i-up"/></svg></span>' +
        '<span class="ph-li-tx"><b></b><small>Round-up · Just now</small></span><b class="amt up"></b>';
      $(".ph-li-tx b", li).textContent = b.what;
      $(".amt", li).textContent = "+" + chf(add);
      list.insertBefore(li, list.firstChild);
      while (list.children.length > 4) list.removeChild(list.lastChild);

      noteText.textContent = "+" + chf(add) + " to Mia's savings";
      noteSub.textContent = b.what + ", " + chf(b.price) + " on Mum's card";
      note.classList.add("is-on");
      clearTimeout(noteTimer);
      noteTimer = setTimeout(function () { note.classList.remove("is-on"); }, 2800);
    }

    if (hasIO) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.3 }).observe(stage);
    setInterval(tick, 4200);
    setTimeout(tick, 1800);

    /* the switch is also the pause button for the moving demo */
    sw.addEventListener("click", function () {
      var on = !isOn();
      sw.setAttribute("aria-checked", String(on));
      todayEl.textContent = on ? "+" + chf(today) + " today" : "Round-ups paused";
      todayEl.classList.toggle("paused", !on);
      if (!on) note.classList.remove("is-on");
    });

    /* a request from the child: approve or not now */
    var asks = [
      { text: "Can I buy a football?", amt: 2490 },
      { text: "Can I buy a comic?", amt: 750 },
      { text: "Can I buy three cinema tickets?", amt: 3300 }
    ];
    var a = 0, askQ = $("#fc-ask-q"), askDone = $("#ask-done");
    function showAsk() {
      var q = asks[a % asks.length], hadFocus = document.activeElement === askDone;
      $("#ask-text").textContent = q.text;
      $("#ask-amt").textContent = chf(q.amt);
      askDone.hidden = true; askQ.hidden = false;
      replay(askQ, "swap");
      if (hadFocus) $("#ask-yes").focus();
    }
    function answer(yes) {
      var q = asks[a % asks.length];
      askQ.hidden = true;
      askDone.className = "fc-ask-done" + (yes ? "" : " no");
      askDone.innerHTML = '<span class="tick"><svg class="ic" aria-hidden="true"><use href="#' + (yes ? "i-check" : "i-chat") + '"/></svg></span><span></span>';
      $("span:last-child", askDone).textContent = yes
        ? "Approved. Mia can pay " + chf(q.amt) + " with her card."
        : "Not now. Mia sees: “Let's talk about it.”";
      askDone.hidden = false;
      askDone.focus({ preventScroll: true });
      a += 1;
      setTimeout(showAsk, 3400);
    }
    $("#ask-yes").addEventListener("click", function () { answer(true); });
    $("#ask-no").addEventListener("click", function () { answer(false); });
  })();

  /* ---------- 6. Sample quiz ---------- */
  var ALL = window.BOSCO_QUESTIONS || [];
  var POINTS_PER_RIGHT = 5;   // [A] example value from the whiteboard (meeting 01)
  var XP_PER_RIGHT = 10;      // [A] the iOS app's value; points = XP ÷ 2 (PROJECT.md §5.6)
  var BAND_ORDER = ["10-11", "12-13", "14-15", "16-17"];
  var band = "10-11", list = [], idx = 0, points = 0, xp = 0, right = 0;
  var elText = $("#q-text"), elAns = $("#answers"), elFb = $("#feedback"), elNext = $("#next"), elNextLabel = $(".next-label", elNext),
      elCount = $("#q-count"), elPts = $("#points"), elXp = $("#xp"), elBar = $("#q-bar"), elBody = $("#q-body"), ptsBox = $("#points-box");
  var KEYS = ["A", "B", "C", "D"];
  var buddy = $("#quiz-buddy");   // the coin buddy hosting the quiz: "happy" after a right answer, "kind" after a wrong one

  function face(mood) {
    if (!buddy) return;
    buddy.classList.toggle("is-happy", mood === "happy");
    buddy.classList.toggle("is-kind", mood === "kind");
    if (mood === "happy" && !reduce) replay(buddy, "hop");
  }
  function progress(done) { elBar.style.width = (list.length ? Math.min(1, done / list.length) * 100 : 0) + "%"; }
  function bandLabel(b) { return "age " + b.replace("-", "–"); }
  function makeButton(cls, html, onClick) {
    var b = document.createElement("button");
    b.type = "button"; b.className = cls; b.innerHTML = html;
    b.addEventListener("click", onClick);
    elAns.appendChild(b);
    return b;
  }

  function show() {
    elFb.innerHTML = ""; elNext.hidden = true; elAns.innerHTML = "";
    if (!reduce) replay(elBody, "swap");
    if (!list.length) { elCount.textContent = ""; elText.textContent = "No questions found."; progress(0); return; }
    face(idx >= list.length && right ? "happy" : "");
    if (idx >= list.length) {
      progress(list.length);
      elCount.textContent = "Well played";
      elText.textContent = "You got " + right + " of " + list.length + " right: +" + right * XP_PER_RIGHT + " XP and +" + right * POINTS_PER_RIGHT + " points. Try another age, or open an account to see the full app.";
      var nextBand = BAND_ORDER[(BAND_ORDER.indexOf(band) + 1) % BAND_ORDER.length];
      makeButton("answer", '<span class="key" aria-hidden="true">↻</span><span>Start this age again</span>', function () { start(band); });
      makeButton("answer", '<span class="key" aria-hidden="true">→</span><span>Try ' + bandLabel(nextBand) + "</span>", function () { start(nextBand); });
      makeButton("answer cta js-open-account", "<span>Open an account</span>", openAccount);
      return;
    }
    var q = list[idx];
    progress(idx);
    elCount.textContent = "Question " + (idx + 1) + " of " + list.length;
    elText.textContent = q.question;
    q.options.forEach(function (opt, i) {
      var b = makeButton("answer", '<span class="key" aria-hidden="true">' + KEYS[i] + '</span><span class="opt"></span>', function () { answer(i, b); });
      $(".opt", b).textContent = opt;
    });
  }
  function answer(i, btn) {
    var q = list[idx], buttons = $$(".answer", elAns), fb = document.createElement("div");
    buttons.forEach(function (b, j) { b.disabled = true; if (j !== i && j !== q.answer) b.classList.add("dim"); });
    if (i === q.answer) {
      btn.classList.add("right");
      right += 1;
      var from = points, fromXp = xp;
      points += POINTS_PER_RIGHT;
      xp += XP_PER_RIGHT;
      countTo(elPts, from, points, String);
      countTo(elXp, fromXp, xp, String);
      replay(ptsBox, "bump");
      face("happy");
      fb.className = "fb";
      fb.innerHTML = "<b>Nice one! +" + XP_PER_RIGHT + " XP and +" + POINTS_PER_RIGHT + " points.</b> ";
    } else {
      btn.classList.add("wrong");
      buttons[q.answer].classList.add("right");
      face("kind");
      fb.className = "fb warn";
      fb.innerHTML = "<b>Good try!</b> ";
    }
    fb.appendChild(document.createTextNode(q.explain));
    elFb.appendChild(fb);
    progress(idx + 1);
    elNextLabel.textContent = idx + 1 < list.length ? "Next question" : "See my result";
    elNext.hidden = false;
    elNext.focus({ preventScroll: true });
  }
  function start(b) {
    band = b; idx = 0; right = 0;
    list = ALL.filter(function (q) { return q.band === b; });
    $$(".band-pick button").forEach(function (t) { t.setAttribute("aria-pressed", String(t.dataset.band === b)); });
    show();
  }
  if (elText) {   // the quiz is on the landing page only
    elNext.addEventListener("click", function () { idx += 1; show(); });
    $$(".band-pick button").forEach(function (t) { t.addEventListener("click", function () { start(t.dataset.band); }); });
    start(band);
  }

  /* ---------- 7a. "What we do": the same Bosco with each of the four EXAMPLE banks ---------- */
  var flow = $("#flow");
  if (flow) {
    $$(".flow-pick button", flow).forEach(function (btn) {
      btn.addEventListener("click", function () {
        setBank(btn.getAttribute("data-pick"));
        if (!reduce) $$(".node", flow).slice(0, 2).forEach(function (node) { replay(node, "flash"); });
      });
    });
  }

  /* ---------- 7b. Round-up calculator ---------- */
  var price = $("#price");
  if (price) {
    var mult = 2, perWeek = 5;
    var out = { pay: $("#ru-pay"), up: $("#ru-up"), save: $("#ru-save"), year: $("#ru-year"), week: $("#ru-week"), note: $("#ru-note"), sr: $("#ru-sr") };
    var calc = function () {
      var p = Math.round(parseFloat(price.value) * 100);
      var up = Math.ceil(p / 100) * 100;
      var add = (up - p) * mult;
      out.pay.textContent = chf(p);
      out.up.textContent = chf(up);
      out.save.textContent = "+" + chf(add);
      out.week.textContent = perWeek;
      out.year.textContent = chf(add * perWeek * 52);
      out.note.hidden = add !== 0;
      price.setAttribute("aria-valuetext", chf(p));
      return { p: p, add: add };
    };
    var announce = function () {
      var r = calc();
      out.sr.textContent = "You pay " + chf(r.p) + ". " + (r.add ? "+" + chf(r.add) + " to your child's savings." : "Nothing to round up.");
    };
    price.addEventListener("input", calc);
    price.addEventListener("change", announce);
    $$(".mult button").forEach(function (b) {
      b.addEventListener("click", function () {
        mult = Number(b.dataset.mult);
        $$(".mult button").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        announce();
      });
    });
    $("#ru-less").addEventListener("click", function () { perWeek = Math.max(1, perWeek - 1); calc(); });
    $("#ru-more").addEventListener("click", function () { perWeek = Math.min(21, perWeek + 1); calc(); });
    calc();
  }

  /* ---------- 8. Open-account dialog (demo) ---------- */
  var dlg = $("#account-dialog"), form = $("#account-form"), step = 1;
  var btnNext = $("#acc-next"), btnBack = $("#acc-back"), err = $("#acc-error"), email = $("#acc-email");

  function value(name) { var c = $("input[name='" + name + "']:checked", dlg); return c ? c.value : ""; }
  function setStep(n) {
    step = n;
    $$(".acc-pane", dlg).forEach(function (p) {
      var on = Number(p.dataset.step) === n;
      p.hidden = !on;
      if (on && !reduce) replay(p, "pane-in");
    });
    $("#acc-step").textContent = n <= 3 ? "Step " + n + " of 3" : "All set";
    $("#acc-bar").style.width = (Math.min(n, 3) / 3 * 100) + "%";
    btnBack.hidden = n === 1 || n === 4;
    btnNext.textContent = n === 3 ? "Open my account" : (n === 4 ? "Done" : "Next");
    err.textContent = "";
    email.removeAttribute("aria-invalid");
    if (!dlg.open) return;
    var pane = $(".acc-pane[data-step='" + n + "']", dlg);
    var focus = n === 3 ? email : (n === 4 ? btnNext : ($("input:checked", pane) || $("input", pane)));
    if (focus) focus.focus({ preventScroll: true });
  }
  function openAccount() {
    form.reset();
    setStep(1);
    showDialog(dlg);
    var first = $(".acc-pane[data-step='1'] input", dlg);
    if (first) first.focus({ preventScroll: true });
  }
  function next() {
    if (step === 1 && !value("bank")) { err.textContent = "Please choose your bank."; return; }
    if (step === 2 && !value("band")) { err.textContent = "Please choose your child's age."; return; }
    if (step === 3) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        err.textContent = "Please enter a valid e-mail address.";
        email.setAttribute("aria-invalid", "true");
        email.focus();
        return;
      }
      var bank = value("bank"), cob = $("#cobrand");
      if (bank === "other") {
        cob.hidden = true;
        $("#done-msg").textContent = "Thank you! Your bank isn't a Bosco partner yet. Sign-ups open soon. You can also tell your bank you'd like Bosco.";
      } else {
        cob.hidden = false;
        cob.setAttribute("data-bank", bank);
        $("#cobrand-logo").src = PARTNERS + bank + "/logo.svg";
        $("#cobrand-logo").alt = BANKS[bank].name;
        $("#done-msg").textContent = "Thank you! " + BANKS[bank].name + " doesn't offer Bosco: it is only an example, and we are not partnering with it. Sign-ups open soon.";
      }
      var url = (window.BOSCO_CONFIG || {}).WAITLIST_URL;
      if (url && url !== "#") window.open(url, "_blank", "noopener");
      setStep(4);
      return;
    }
    if (step === 4) { hideDialog(dlg); return; }
    setStep(step + 1);
  }

  if (dlg) {   // the open-account dialog is on the landing page only
    $$(".js-open-account").forEach(function (b) {
      b.addEventListener("click", function () { if (menu.open) closeMenu(openAccount); else openAccount(); });
    });
    form.addEventListener("submit", function (e) { e.preventDefault(); next(); });   // Enter works on every step
    btnBack.addEventListener("click", function () { setStep(step - 1); });
    $("#acc-close").addEventListener("click", function () { hideDialog(dlg); });
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); hideDialog(dlg); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) hideDialog(dlg); });   // click on the backdrop
  }

  /* ---------- Shared with banks.js ---------- */
  window.BOSCO = {
    $: $, $$: $$, reduce: reduce, hasIO: hasIO, BANKS: BANKS, setBank: setBank,
    chf: chf, countTo: countTo, replay: replay,
    showDialog: showDialog, hideDialog: hideDialog, menu: menu, closeMenu: closeMenu
  };
})();
