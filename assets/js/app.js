document.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname;
  const fileDepth = path.includes("/araclar/") ? "../../" : path.includes("/rehber/") ? "../" : "./";
  const siteRoot = window.location.protocol === "file:" ? fileDepth : "/";
  const logoUrl = siteRoot + "assets/img/logo-fast.jpg";

  let favicon = document.querySelector("link[rel~='icon']");
  if (!favicon) {
    favicon = document.createElement("link");
    favicon.rel = "icon";
    document.head.appendChild(favicon);
  }
  favicon.type = "image/svg+xml";
  favicon.href = siteRoot + "assets/img/favicon.svg";

  let manifest = document.querySelector("link[rel='manifest']");
  if (!manifest) {
    manifest = document.createElement("link");
    manifest.rel = "manifest";
    document.head.appendChild(manifest);
  }
  manifest.href = siteRoot + "manifest.json";

  const headerEl = document.getElementById("site-header");
  if (headerEl) {
    headerEl.innerHTML = `
      <div class="nav-wrap">
        <nav class="nav-group-left">
          <a href="${siteRoot}index.html" class="nav-item">Tüm Araçlar</a>
          <a href="${siteRoot}araclar/gorsel/kb-kucultucu.html" class="nav-item">KB Küçült</a>
          <a href="${siteRoot}araclar/pdf/kimlik-pdf.html" class="nav-item">Kimlik PDF</a>
        </nav>

        <a href="${siteRoot}index.html" class="center-logo-orb" aria-label="ŞipşakOlsun Ana Sayfa">
          <img src="${logoUrl}" alt="ŞipşakOlsun" width="56" height="56" loading="eager" decoding="async" fetchpriority="high" />
        </a>

        <nav class="nav-group-right">
          <a href="${siteRoot}araclar/hizli/qr-olusturucu.html" class="nav-item">QR Üretici</a>
          <a href="${siteRoot}rehber/" class="nav-item">Rehber</a>
          <a href="${siteRoot}hakkimizda.html" class="nav-item">Hakkımızda</a>
          <a href="${siteRoot}iletisim.html" class="nav-pill-btn">İletişim</a>
        </nav>

        <button class="mobile-menu-btn" id="openSheetBtn" aria-label="Menü">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    `;

    window.addEventListener("scroll", () => {
      headerEl.classList.toggle("scrolled", window.scrollY > 10);
    }, { passive: true });
  }

  const mobileUI = document.createElement("div");
  mobileUI.innerHTML = `
    <nav class="ios-tab-bar" aria-label="Mobil Alt Menü">
      <a href="${siteRoot}index.html" class="tab-bar-item active">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
        <span>Araçlar</span>
      </a>
      <a href="${siteRoot}araclar/gorsel/kb-kucultucu.html" class="tab-bar-item">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>
        <span>KB Küçült</span>
      </a>
      <a href="${siteRoot}araclar/pdf/kimlik-pdf.html" class="tab-bar-item">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M15 8h2M15 12h2M7 16h10"/></svg>
        <span>Kimlik PDF</span>
      </a>
      <button type="button" class="tab-bar-item" id="tabSheetBtn">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
        <span>Daha Fazla</span>
      </button>
    </nav>

    <div class="sheet-backdrop" id="sheetBackdrop"></div>
    <aside class="ios-bottom-sheet" id="iosBottomSheet" aria-label="Hızlı Erişim Çekmecesi">
      <div class="sheet-handle"></div>
      <div class="sheet-title">Hızlı Geçiş & Kurumsal</div>
      <div class="sheet-list">
        <a href="${siteRoot}index.html" class="sheet-link"><span>Tüm Araçlar (19)</span><span>›</span></a>
        <a href="${siteRoot}araclar/gorsel/format-donusturucu.html" class="sheet-link"><span>Görsel Format Dönüştürücü</span><span>›</span></a>
        <a href="${siteRoot}araclar/hizli/qr-olusturucu.html" class="sheet-link"><span>Anında QR Kod Üretici</span><span>›</span></a>
        <a href="${siteRoot}araclar/hizli/iban-dogrula.html" class="sheet-link"><span>IBAN Doğrulama & Banka Bulucu</span><span>›</span></a>
        <a href="${siteRoot}rehber/" class="sheet-link"><span>Rehber</span><span>›</span></a>
        <a href="${siteRoot}hakkimizda.html" class="sheet-link"><span>Hakkımızda</span><span>›</span></a>
        <a href="${siteRoot}gizlilik.html" class="sheet-link"><span>Gizlilik Politikası</span><span>›</span></a>
        <a href="${siteRoot}kullanim-sartlari.html" class="sheet-link"><span>Kullanım Şartları</span><span>›</span></a>
        <a href="${siteRoot}iletisim.html" class="sheet-link"><span>İletişim</span><span>›</span></a>
      </div>
    </aside>
  `;
  document.body.appendChild(mobileUI);

  const backdrop = document.getElementById("sheetBackdrop");
  const sheet = document.getElementById("iosBottomSheet");
  const openBtns = [document.getElementById("openSheetBtn"), document.getElementById("tabSheetBtn")];

  function openSheet() {
    backdrop.classList.add("open");
    sheet.classList.add("open");
    document.body.classList.add("sheet-open");
  }

  function closeSheet() {
    backdrop.classList.remove("open");
    sheet.classList.remove("open");
    document.body.classList.remove("sheet-open");
  }

  openBtns.forEach(btn => {
    if (btn) btn.addEventListener("click", openSheet);
  });
  backdrop.addEventListener("click", closeSheet);

  const footerEl = document.getElementById("site-footer");
  if (footerEl) {
    footerEl.innerHTML = `
      <div class="footer-wrap">
        <div class="footer-brand">
          <img src="${logoUrl}" alt="ŞipşakOlsun" width="34" height="34" loading="eager" decoding="async" />
          <span>© 2026 ŞipşakOlsun (sipsakolsun.com.tr) — İstemci taraflı güvenli dosya işleme altyapısı.</span>
        </div>
        <div class="footer-links">
          <a href="${siteRoot}hakkimizda.html">Hakkımızda</a>
          <a href="${siteRoot}gizlilik.html">Gizlilik Politikası</a>
          <a href="${siteRoot}kullanim-sartlari.html">Kullanım Şartları</a>
          <a href="${siteRoot}rehber/">Rehber</a>
          <a href="${siteRoot}iletisim.html">İletişim</a>
        </div>
      </div>
    `;
  }

});