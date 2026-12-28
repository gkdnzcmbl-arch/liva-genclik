/* LİVA Gençlik: menü ve katılım formu (sade sürüm). */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);

  /* ---------- Üst çubuk ---------- */
  const ust = $(".ust"), menuDugme = $(".menu-ac");
  function menu(ac) {
    ust.classList.toggle("acik", ac);
    menuDugme.setAttribute("aria-expanded", ac);
    document.body.style.overflow = ac ? "hidden" : "";
  }
  menuDugme.addEventListener("click", () => menu(!ust.classList.contains("acik")));
  ust.addEventListener("click", (e) => { if (e.target.closest("a")) menu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && ust.classList.contains("acik")) { menu(false); menuDugme.focus(); } });

  /* ---------- Katılım formu ---------- */
  const form = $("#form"), sonuc = $("#sonuc"), hatalar = $(".hatalar"), durum = $("#kopya-durum");
  const ad = $("#ad"), okul = $("#okul"), not = $("#not");
  form.addEventListener("input", (e) => {
    if (e.target === ad && ad.value.trim()) { ad.removeAttribute("aria-invalid"); hatalar.hidden = true; }
  });
  function metin() {
    const p = [`Merhaba LİVA, ben ${ad.value.trim()}${okul.value.trim() ? ` (${okul.value.trim()})` : ""}.`, form.neden.value];
    if (not.value.trim()) p.push(not.value.trim());
    return p.join(" ");
  }
  async function kopyala() {
    try {
      await navigator.clipboard.writeText($("#mesaj").textContent);
      durum.textContent = "Panoya kopyalandı. Instagram’ı açıp mesaj kutusuna yapıştır.";
    } catch (e) {
      durum.textContent = "Aşağıdaki metni seçip kopyala, sonra Instagram’da mesaj kutusuna yapıştır.";
    }
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!ad.value.trim()) {
      ad.setAttribute("aria-invalid", "true");
      hatalar.textContent = "Ad soyad boş kaldı. Mesajını hazırlamak için adını ekle.";
      hatalar.hidden = false; ad.focus();
      return;
    }
    $("#mesaj").textContent = metin();
    form.hidden = true; sonuc.hidden = false; sonuc.focus({ preventScroll: true });
    kopyala();
  });
  $("#kopyala").addEventListener("click", kopyala);
  $("#duzenle").addEventListener("click", () => { sonuc.hidden = true; form.hidden = false; ad.focus(); });

  /* Yayın ortamı sayfayı yenilerse yazılan korunur; başka yerde etkisizdir. */
  const canli = window.claude && window.claude.hot;
  if (canli && canli.snapshot) {
    canli.snapshot(() => ({ ad: ad.value, okul: okul.value, not: not.value, neden: form.neden.value }));
    const geri = (d) => {
      if (!d) return;
      ad.value = d.ad || ""; okul.value = d.okul || ""; not.value = d.not || "";
      [...form.neden].forEach((r) => { if (r.value === d.neden) r.checked = true; });
    };
    canli.ready ? canli.ready(geri) : geri(canli.data);
  }
})();
