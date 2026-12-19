document.addEventListener("DOMContentLoaded", () => {
  const depth = window.location.pathname.includes("/araclar/") ? "../../" : "./";

  let favicon = document.querySelector("link[rel~='icon']");
  if (!favicon) {
    favicon = document.createElement("link");
    favicon.rel = "icon";
    document.head.appendChild(favicon);
  }
  favicon.href = depth + "assets/img/logo.jpg";

  let manifest = document.querySelector("link[rel='manifest']");
  if (!manifest) {
    manifest = document.createElement("link");
    manifest.rel = "manifest";
    document.head.appendChild(manifest);
  }
  manifest.href = depth + "manifest.json";

  const preloader = document.createElement("div");
  preloader.className = "site-preloader";
  preloader.id = "sitePreloader";
  preloader.setAttribute("role", "status");
  preloader.setAttribute("aria-label", "Sayfa yükleniyor");
  preloader.innerHTML = `
    <div class="loader-stage">
      <div class="loader-white-orbit"></div>
      <img src="${depth}assets/img/logo.jpg" alt="ŞipşakOlsun" loading="eager" decoding="sync" />
    </div>
    <div class="loader-progress">
      <div class="loader-progress-bar" id="loaderProgressBar" style="transition: width 0.22s ease;"></div>
    </div>
  `;
  document.body.prepend(preloader);
  document.body.classList.add("is-loading");

  const startedAt = performance.now();
  let imageReady = false;
  const preloaderImage = preloader.querySelector(".loader-stage img");
  const keyImages = Array.from(document.querySelectorAll("img[src][loading='eager'], img[fetchpriority='high']")).filter(img => img !== preloaderImage);
  if (preloaderImage) {
    keyImages.unshift(preloaderImage);
  }

  const waitForImage = (img) => new Promise(resolve => {
    if (!img) {
      resolve();
      return;
    }

    img.addEventListener("error", () => {
      img.classList.add("is-broken");
      resolve();
    }, { once: true });

    if (typeof img.decode === "function") {
      img.decode().then(resolve).catch(() => {
        img.classList.add("is-broken");
        resolve();
      });
      return;
    }

    if (img.complete) {
      resolve();
      return;
    }

    img.addEventListener("load", resolve, { once: true });
    img.addEventListener("error", resolve, { once: true });
  });

  const hidePreloader = () => {
    if (preloader.classList.contains("hide")) return;
    preloader.classList.add("hide");
    document.body.classList.remove("is-loading");
    document.body.classList.add("site-ready");

    document.querySelectorAll(".apple-card").forEach((card, i) => {
      card.style.animationDelay = `${0.04 + i * 0.025}s`;
    });

    setTimeout(() => preloader.remove(), 820);
  };

  const finishPreloader = () => {
    const elapsed = performance.now() - startedAt;
    const remaining = Math.max(0, 500 - elapsed);
    setTimeout(hidePreloader, remaining);
  };

  requestAnimationFrame(() => {
    const bar = document.getElementById("loaderProgressBar");
    if (bar) bar.style.width = "100%";
  });

  Promise.all(Array.from(new Set(keyImages)).map(waitForImage)).then(() => {
    imageReady = true;
    finishPreloader();
  });

  setTimeout(() => {
    if (!imageReady) finishPreloader();
  }, 2200);

  window.addEventListener("pageshow", () => {
    if (!document.body.classList.contains("is-loading") && !document.body.classList.contains("site-ready")) {
      finishPreloader();
    }
  }, { once: true });

  const headerEl = document.getElementById("site-header");
  if (headerEl) {
    headerEl.innerHTML = `
      <div class="nav-wrap">
        <nav class="nav-group-left">
          <a href="${depth}index.html" class="nav-item">Tüm Araçlar</a>
          <a href="${depth}araclar/gorsel/kb-kucultucu.html" class="nav-item">KB Küçült</a>
          <a href="${depth}araclar/pdf/kimlik-pdf.html" class="nav-item">Kimlik PDF</a>
        </nav>

        <a href="${depth}index.html" class="center-logo-orb" aria-label="ŞipşakOlsun Ana Sayfa">
          <img src="${depth}assets/img/logo.jpg" alt="ŞipşakOlsun" loading="eager" decoding="sync" />
        </a>

        <nav class="nav-group-right">
          <a href="${depth}araclar/hizli/qr-olusturucu.html" class="nav-item">QR Üretici</a>
          <a href="${depth}hakkimizda.html" class="nav-item">Hakkımızda</a>
          <a href="${depth}iletisim.html" class="nav-pill-btn">İletişim</a>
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
      <a href="${depth}index.html" class="tab-bar-item active">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
        <span>Araçlar</span>
      </a>
      <a href="${depth}araclar/gorsel/kb-kucultucu.html" class="tab-bar-item">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>
        <span>KB Küçült</span>
      </a>
      <a href="${depth}araclar/pdf/kimlik-pdf.html" class="tab-bar-item">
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
        <a href="${depth}index.html" class="sheet-link"><span>Tüm Araçlar (19)</span><span>›</span></a>
        <a href="${depth}araclar/gorsel/format-donusturucu.html" class="sheet-link"><span>Görsel Format Dönüştürücü</span><span>›</span></a>
        <a href="${depth}araclar/hizli/qr-olusturucu.html" class="sheet-link"><span>Anında QR Kod Üretici</span><span>›</span></a>
        <a href="${depth}araclar/hizli/iban-dogrula.html" class="sheet-link"><span>IBAN Doğrulama & Banka Bulucu</span><span>›</span></a>
        <a href="${depth}hakkimizda.html" class="sheet-link"><span>Hakkımızda</span><span>›</span></a>
        <a href="${depth}gizlilik.html" class="sheet-link"><span>Gizlilik Politikası</span><span>›</span></a>
        <a href="${depth}iletisim.html" class="sheet-link"><span>İletişim</span><span>›</span></a>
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
          <img src="${depth}assets/img/logo.jpg" alt="ŞipşakOlsun" loading="lazy" />
          <span>© 2026 ŞipşakOlsun (sipsakolsun.com.tr) — İstemci taraflı güvenli dosya işleme altyapısı.</span>
        </div>
        <div class="footer-links">
          <a href="${depth}hakkimizda.html">Hakkımızda</a>
          <a href="${depth}gizlilik.html">Gizlilik Politikası</a>
          <a href="${depth}iletisim.html">İletişim</a>
        </div>
      </div>
    `;
  }
});