/* LİVA Gençlik: açılıştaki nokta.
   Tek nokta (kendini keşfet) çoğalır (çevreni genişlet), hep birlikte logoyu kurar (geleceği tasarla).
   Kaydırma zaman çizgisidir; geri kaydırınca sahne de geri gider. Yalnız zemin rengi süreyle değişir. */
(function () {
  "use strict";
  const sahne = document.querySelector(".sahne"), sabit = sahne.querySelector(".sabit"), yer = sahne.querySelector(".yer");
  const tuval = sahne.querySelector("canvas"), c = tuval.getContext("2d"), ust = document.querySelector(".ust");
  const satir = [...sahne.querySelectorAll("h1 span")], adim = [...sahne.querySelectorAll(".adimlar p")];
  const uygun = matchMedia("(prefers-reduced-motion:no-preference) and (min-height:30rem)");
  if (!c || !window.Path2D) return;
  const TURUNCU = "#d24d03", KREM = "#f3ede9";

  /* ---------- Logo içinden noktalar ---------- */
  const harfler = [...document.querySelectorAll("#lv-harf path")].map((p) => new Path2D(p.getAttribute("d")));
  const top = new Path2D(); top.arc(584, 318, 70, 0, 7); harfler.push(top);
  const SON = { x: 725, y: 642, r: 55 };                       // logonun noktası: ziyaretçinin noktası
  const icinde = (x, y) => harfler.some((h) => c.isPointInPath(h, x, y));
  let tohum = 7; const rast = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
  function bosluk(x, y) {
    let r = 0;
    for (let d = 4; d <= 26; d += 2) {
      for (let a = 0; a < 6.28; a += .52) if (!icinde(x + Math.cos(a) * d, y + Math.sin(a) * d)) return r;
      r = d;
    }
    return r;
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  const nokta = [];
  for (let y = 90; y < 700; y += 37) for (let x = 90 + (y / 37 % 2 | 0) * 18; x < 660; x += 37) {
    if (!icinde(x, y)) continue;
    const r = bosluk(x, y); if (r >= 6) nokta.push({ x, y, r: Math.min(r, 15) });
  }
  const n = nokta.length, halka = [];
  for (let i = 0; i < n; i++) {                                // topluluk: ayçiçeği dizilimi
    const a = (i + 4) * 2.39996, d = Math.sqrt((i + 5) / (n + 5));
    halka.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, r: .55 + rast() * .6 });
  }
  halka.sort((a, b) => a.x - b.x); nokta.sort((a, b) => a.x - b.x);
  nokta.forEach((p, i) => { p.h = halka[i]; p.gec = rast() * .3; p.kur = p.x / 660 * .45; });

  /* ---------- Çizim ---------- */
  let G = 0, Y = 0, kutu = null, hedef = 0, p = 0, dolu = 0, doluHedef = 0, son = 0, kare = 0, acik = false;
  const sinir = (v) => Math.max(0, Math.min(1, v));
  const ara = (a, b, v) => { v = sinir((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const kar = (a, b, t) => a + (b - a) * t;

  function noktalar(renk) {
    const { x: ox, y: oy, w, h, o } = kutu, mx = ox + w / 2, my = oy + h / 2, R = Math.min(w, h * 1.1) / 2;
    const ayril = (g) => ara(.1 + g * .2, .36 + g * .2, p), kur = (g) => ara(.6 + g * .18, .74 + g * .18, p), dol = ara(.84, .95, p);
    const yeri = (q) => {
      const s = ayril(q.gec), k = kur(q.kur);
      return {
        x: kar(mx + q.h.x * R * kar(.55, 1.02, s), ox + (q.x - 80) * o, k),
        y: kar(my + q.h.y * R * kar(.55, 1.02, s), oy + (q.y - 76) * o, k),
        r: kar(q.h.r * R * .062 * s, q.r * o, k)
      };
    };
    c.fillStyle = renk;
    if (dol > 0) {                                             // inen noktalar büyür, harfin sınırında durur
      for (const harf of harfler) {
        c.save(); c.translate(ox - 80 * o, oy - 76 * o); c.scale(o, o); c.clip(harf);
        if (dol >= 1) c.fill(harf);
        else { c.beginPath(); for (const q of nokta) { const r = q.r + dol * 110; c.moveTo(q.x + r, q.y); c.arc(q.x, q.y, r, 0, 6.2832); } c.fill(); }
        c.restore();
      }
    } else {
      c.beginPath();
      for (const q of nokta) { const v = yeri(q); if (v.r > .2) { c.moveTo(v.x + v.r, v.y); c.arc(v.x, v.y, v.r, 0, 6.2832); } }
      c.fill();
    }
    const s = ayril(.2), k = kur(.5);
    c.beginPath();
    c.arc(kar(mx, ox + (SON.x - 80) * o, k), kar(my, oy + (SON.y - 76) * o, k), kar(kar(R, R * .15, s), SON.r * o, k), 0, 6.2832);
    c.fill();
  }
  function ciz() {
    c.clearRect(0, 0, G, Y);
    if (dolu <= 0) return noktalar(TURUNCU);
    const mx = kutu.x + kutu.w / 2, my = kutu.y + kutu.h / 2;
    const r = dolu * Math.hypot(Math.max(mx, G - mx), Math.max(my, Y - my));
    if (dolu < 1) noktalar(TURUNCU);
    c.save(); c.beginPath(); c.arc(mx, my, r, 0, 6.2832); c.clip();
    c.fillStyle = TURUNCU; c.fillRect(0, 0, G, Y); noktalar(KREM); c.restore();
  }
  function adimla() {
    const i = p < .3 ? 0 : p < .62 ? 1 : 2;
    satir.forEach((e, k) => e.classList.toggle("simdi", k === i));
    adim.forEach((e, k) => e.classList.toggle("simdi", k === i));
    doluHedef = i === 2 ? 1 : 0;
    sabit.classList.toggle("bitti", p > .93);
  }
  function dongu(t) {
    const dt = Math.min(50, t - (son || t)); son = t;
    p += (hedef - p) * (1 - Math.exp(-dt / 70)); if (Math.abs(hedef - p) < .0006) p = hedef;
    adimla();
    if (dolu !== doluHedef) dolu = sinir(dolu + Math.sign(doluHedef - dolu) * dt / 480);
    const koyu = dolu > .55;
    sabit.classList.toggle("dolu", koyu);
    ust.classList.toggle("dolu", koyu && sahne.getBoundingClientRect().bottom > ust.offsetHeight);
    ciz();
    if (p !== hedef || dolu !== doluHedef) kare = requestAnimationFrame(dongu); else { kare = 0; son = 0; }
  }
  const iste = () => { if (!kare) kare = requestAnimationFrame(dongu); };
  function kaydir() {
    const k = sahne.getBoundingClientRect();
    hedef = sinir(-k.top / (k.height - sabit.offsetHeight)); iste();
  }
  function olc() {
    if (!acik) return;
    const d = Math.min(devicePixelRatio || 1, 2), s = sabit.getBoundingClientRect(), y = yer.getBoundingClientRect();
    G = s.width; Y = s.height; tuval.width = G * d; tuval.height = Y * d; c.setTransform(d, 0, 0, d, 0, 0);
    kutu = { x: y.left - s.left, y: y.top - s.top, w: y.width, h: y.height, o: y.width / 780 };
    kaydir();
  }
  function kur() {
    acik = uygun.matches; sahne.classList.toggle("hareketli", acik);
    if (acik && sabit.scrollHeight > sabit.clientHeight + 1) { acik = false; sahne.classList.remove("hareketli"); }  // sığmıyorsa düz açılış
    if (acik) { olc(); p = hedef; } else { ust.classList.remove("dolu"); sabit.classList.remove("dolu", "bitti"); dolu = 0; }
  }
  addEventListener("scroll", () => { if (acik) kaydir(); }, { passive: true });
  new ResizeObserver(olc).observe(sabit);
  uygun.addEventListener("change", kur);
  addEventListener("resize", kur);
  kur();
})();
