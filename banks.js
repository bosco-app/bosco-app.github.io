/* =====================================================================
   Bosco for banks — page behaviour (plain JavaScript, no libraries).
   script.js runs first and does the shared parts (section bar, menu,
   "Learn more", reveal on scroll); this file adds:
   1. the bank switcher (the four EXAMPLE banks, not partners — CLAUDE.md rule 9)
   2. hero demo: three generations, one bank (mock data, Rappen integers)
   3. "A client for life": life stages as tabs
   4. the pilot-request dialog (demo — nothing is stored or sent)
   ===================================================================== */
(function () {
  "use strict";
  var B = window.BOSCO;
  if (!B) return;
  var $ = B.$, $$ = B.$$;

  /* ---------- 1. Bank switcher: the same page with each of the four EXAMPLE banks ---------- */
  $$("[data-pick]").forEach(function (b) {
    b.addEventListener("click", function () {
      B.setBank(b.getAttribute("data-pick"));
      if (!B.reduce) { var card = $(".gen-card"); if (card) B.replay(card, "flash"); }
    });
  });

  /* ---------- 2. Hero demo: money moves from parents and grandparents to the children ---------- */
  (function () {
    var gen = $("#gen");
    if (!gen) return;
    var kids = {
      mia: { el: $("#kid-mia"), amt: 18640, goal: 45000 },    // bike: CHF 450
      leo: { el: $("#kid-leo"), amt: 74210, goal: 120000 }    // laptop: CHF 1'200
    };
    var MULT = 2;   // round-ups ×2, as in the demo journey (starting-prompt.md §5)
    function roundUp(price) { return (Math.ceil(price / 100) * 100 - price) * MULT; }
    var events = [
      { from: ["mum"], to: "mia", who: "Mum → Mia", what: "Round-up · Coffee, CHF 3.60", add: roundUp(360) },
      { from: ["grandma"], to: "leo", who: "Grandma → Leo", what: "Gift for the laptop goal", add: 2000 },
      { from: ["dad"], to: "mia", who: "Dad → Mia", what: "Round-up · Groceries, CHF 23.45", add: roundUp(2345) },
      { from: ["mum"], to: "leo", who: "Leo saved CHF 10.00", what: "Savings matching · Mum adds CHF 2.00", add: 1200 }
    ];
    var feed = $("#gen-feed"), feedAmt = $("#gen-feed-amt"), totalEl = $("#gen-total"), pause = $("#gen-pause");
    var n = 0, visible = !B.hasIO, paused = false;

    function total() { return kids.mia.amt + kids.leo.amt; }
    function renderKid(k) {
      $(".kid-amt", k.el).textContent = B.chf(k.amt);
      $(".bar > span", k.el).style.width = Math.min(100, k.amt / k.goal * 100).toFixed(1) + "%";
    }
    renderKid(kids.mia); renderKid(kids.leo);
    totalEl.textContent = B.chf(total());

    function tick() {
      if (paused || !visible || document.hidden) return;
      var ev = events[n++ % events.length], k = kids[ev.to];
      var fromKid = k.amt, fromTotal = total();
      k.amt += ev.add;
      B.countTo($(".kid-amt", k.el), fromKid, k.amt, B.chf);
      B.countTo(totalEl, fromTotal, total(), B.chf);
      $(".bar > span", k.el).style.width = Math.min(100, k.amt / k.goal * 100).toFixed(1) + "%";
      $("b", feed).textContent = ev.who;
      $("small", feed).textContent = ev.what;
      feedAmt.textContent = "+" + B.chf(ev.add);
      if (!B.reduce) {
        B.replay(feed, "swap");
        B.replay(k.el, "is-getting");
        ev.from.forEach(function (w) { var a = $("[data-who='" + w + "']", gen); if (a) B.replay(a, "is-giving"); });
      }
    }

    if (B.hasIO) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.3 }).observe(gen);
    setInterval(tick, 4200);
    setTimeout(tick, 1600);

    pause.addEventListener("click", function () {   // moving content can be paused (WCAG 2.2.2)
      paused = !paused;
      pause.setAttribute("aria-pressed", String(paused));
      pause.setAttribute("aria-label", paused ? "Play the animation" : "Pause the animation");
      $("use", pause).setAttribute("href", paused ? "#i-play" : "#i-pause");
    });
  })();

  /* ---------- 3. A client for life: life stages as tabs (arrow keys move between them) ---------- */
  (function () {
    var pipe = $("#pipe");
    if (!pipe) return;
    var stops = $$(".pipe-stop", pipe), panels = $$(".pipe-panel", pipe), fill = $(".pipe-fill", pipe), cur = 0;

    function select(i, focus) {
      cur = (i + stops.length) % stops.length;
      stops.forEach(function (s, j) {
        var on = j === cur;
        s.setAttribute("aria-selected", String(on));
        s.tabIndex = on ? 0 : -1;
        s.classList.toggle("is-past", j < cur);
      });
      panels.forEach(function (p, j) {
        p.hidden = j !== cur;
        if (j === cur && !B.reduce) B.replay(p, "swap");
      });
      fill.style.setProperty("--p", String(cur / (stops.length - 1)));
      if (focus) stops[cur].focus();
    }
    stops.forEach(function (s, j) {
      s.addEventListener("click", function () { select(j); });
      s.addEventListener("keydown", function (e) {
        var to = { ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: 0, End: stops.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        select(to, true);
      });
    });
    $$(".pp-next", pipe).forEach(function (b) { b.addEventListener("click", function () { select(cur + 1, true); }); });
    select(0);
  })();

  /* ---------- 4. Pilot-request dialog (demo) ---------- */
  (function () {
    var dlg = $("#pilot-dialog");
    if (!dlg) return;
    var form = $("#pilot-form"), err = $("#pilot-error"), send = $("#pilot-send");
    var paneForm = $(".pilot-pane[data-pane='form']", dlg), paneDone = $(".pilot-pane[data-pane='done']", dlg);
    var fields = { name: $("#p-name"), bank: $("#p-bank"), email: $("#p-email") };
    var done = false;

    function clearErrors() {
      err.textContent = "";
      Object.keys(fields).forEach(function (k) { fields[k].removeAttribute("aria-invalid"); });
    }
    function open() {
      form.reset();
      clearErrors();
      done = false;
      paneForm.hidden = false;
      paneDone.hidden = true;
      send.textContent = "Send request";
      B.showDialog(dlg);
      fields.name.focus({ preventScroll: true });
    }
    function fail(field, msg) {
      err.textContent = msg;
      field.setAttribute("aria-invalid", "true");
      field.focus();
    }
    function submit() {
      if (done) { B.hideDialog(dlg); return; }
      clearErrors();
      if (!fields.name.value.trim()) return fail(fields.name, "Please enter your name.");
      if (!fields.bank.value.trim()) return fail(fields.bank, "Please enter your bank.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim())) return fail(fields.email, "Please enter a valid e-mail address.");
      var url = (window.BOSCO_CONFIG || {}).BANK_CONTACT_URL;
      if (url && url !== "#") window.open(url, "_blank", "noopener");
      $("#pilot-thanks").textContent = "Thank you, " + fields.name.value.trim().split(/\s+/)[0] + ".";
      paneForm.hidden = true;
      paneDone.hidden = false;
      if (!B.reduce) B.replay(paneDone, "pane-in");
      send.textContent = "Done";
      done = true;
      $("#pilot-thanks").focus({ preventScroll: true });
    }

    $$(".js-open-pilot").forEach(function (b) {
      b.addEventListener("click", function () { if (B.menu && B.menu.open) B.closeMenu(open); else open(); });
    });
    form.addEventListener("submit", function (e) { e.preventDefault(); submit(); });
    $("#pilot-close").addEventListener("click", function () { B.hideDialog(dlg); });
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); B.hideDialog(dlg); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) B.hideDialog(dlg); });   // click on the backdrop
  })();
})();
