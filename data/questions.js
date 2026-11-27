/* =====================================================================
   Sample questions for the "Teach your child" section of the landing page.
   Source: 02-research/age-calibration.md §4 ("Example questions (answers checked)").
   Amounts are illustrative [A]. Format follows age-calibration.md §5, so the app's
   quiz (prompt P2.4) can move these into data/questions.json later.
   Loaded as a script (not JSON) so the page also works when opened by double-click.
   ===================================================================== */
window.BOSCO_QUESTIONS = [
  /* ---- 10–11 ---- */
  { id: "b1-site-01", band: "10-11", topic: "change",
    question: "You have CHF 20. A comic costs CHF 7.50. How much is left?",
    options: ["CHF 12.50", "CHF 13.50", "CHF 27.50"], answer: 0,
    explain: "CHF 20.00 − CHF 7.50 = CHF 12.50." },
  { id: "b1-site-02", band: "10-11", topic: "saving",
    question: "You save CHF 5 every week. A football costs CHF 32. After how many weeks can you buy it?",
    options: ["6 weeks", "7 weeks", "8 weeks"], answer: 1,
    explain: "After 6 weeks you have CHF 30, not enough yet. After 7 weeks you have CHF 35." },
  { id: "b1-site-03", band: "10-11", topic: "prices",
    question: "Three cinema tickets cost CHF 11 each. How much do you pay?",
    options: ["CHF 14", "CHF 33", "CHF 31"], answer: 1,
    explain: "3 × CHF 11 = CHF 33." },
  { id: "b1-site-04", band: "10-11", topic: "needs-wants",
    question: "Your football boots are too small to wear. New boots are a…",
    options: ["Need", "Want"], answer: 0,
    explain: "You can't play without boots that fit, so it's a need. A third pair of sneakers would be a want. Talk about it at home!" },

  /* ---- 12–13 ---- */
  { id: "b2-site-01", band: "12-13", topic: "percent",
    question: "Sneakers cost CHF 80, now 25% off. What is the new price?",
    options: ["CHF 55", "CHF 60", "CHF 20"], answer: 1,
    explain: "25% of CHF 80 is CHF 20, so you pay CHF 80 − CHF 20 = CHF 60." },
  { id: "b2-site-02", band: "12-13", topic: "unit-price",
    question: "Pack A: 6 drinks for CHF 4.80. Pack B: 4 drinks for CHF 3.60. Which is cheaper per drink?",
    options: ["Pack A", "Pack B", "They cost the same"], answer: 0,
    explain: "Pack A is CHF 0.80 per drink, Pack B is CHF 0.90 per drink." },
  { id: "b2-site-03", band: "12-13", topic: "subscriptions",
    question: "Your phone plan costs CHF 15 a month. How much is that per year?",
    options: ["CHF 150", "CHF 180", "CHF 165"], answer: 1,
    explain: "12 months × CHF 15 = CHF 180 a year." },

  /* ---- 14–15 ---- */
  { id: "b3-site-01", band: "14-15", topic: "budget",
    question: "Your apprenticeship wage is CHF 800 a month. Phone CHF 30, transport CHF 50, and you want to save 20% of your wage. How much is left to spend?",
    options: ["CHF 640", "CHF 560", "CHF 720"], answer: 1,
    explain: "20% of CHF 800 is CHF 160. CHF 800 − 30 − 50 − 160 = CHF 560." },
  { id: "b3-site-02", band: "14-15", topic: "credit",
    question: "\"Buy now, pay later\": a CHF 120 jacket in 4 instalments. You miss one and pay a CHF 20 fee. What did the jacket really cost?",
    options: ["CHF 120", "CHF 140", "CHF 100"], answer: 1,
    explain: "CHF 120 + CHF 20 fee = CHF 140, about 17% more than the price tag." },
  { id: "b3-site-03", band: "14-15", topic: "scams",
    question: "A text message from \"your bank\" asks you to click a link to unlock your card. What do you do?",
    options: ["Click the link quickly", "Reply with my PIN", "Don't click. Call the bank on the number on my card"], answer: 2,
    explain: "Banks never ask you to unlock a card through a link. Call the number printed on your card." },

  /* ---- 16–17 ---- */
  { id: "b4-site-01", band: "16-17", topic: "interest",
    question: "You put CHF 1'000 on a credit card at 12% interest a year and pay nothing back for a year. With simple interest, what do you owe?",
    options: ["CHF 1'012", "CHF 1'120", "CHF 1'200"], answer: 1,
    explain: "12% of CHF 1'000 is CHF 120, so you owe CHF 1'120. With monthly compounding it is even a little more: CHF 1'126.83." },
  { id: "b4-site-02", band: "16-17", topic: "saving",
    question: "You save CHF 100 a month for 10 years. How much have you paid in?",
    options: ["CHF 1'000", "CHF 10'000", "CHF 12'000"], answer: 2,
    explain: "120 months × CHF 100 = CHF 12'000. If it grows 4% a year (monthly compounding), it becomes about CHF 14'725." },
  { id: "b4-site-03", band: "16-17", topic: "payslip",
    question: "Your payslip shows a gross amount and a lower net amount. Why is the net amount lower?",
    options: ["The bank keeps a fee", "Social insurance deductions", "It's a mistake"], answer: 1,
    explain: "Social insurance contributions are deducted from the gross wage. Look at a real payslip together!" }
];
