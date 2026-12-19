(() => {
  const root = document.getElementById("newToolApp");
  if (!root) return;

  const page = document.body.dataset.tool;
  const panel = document.createElement("section");
  panel.className = "new-tool-panel";
  panel.setAttribute("aria-label", "Araç çalışma alanı");
  root.appendChild(panel);

  const field = (label, control) => `<label class="new-tool-field">${label}${control}</label>`;
  const input = (id, type = "text", extra = "") => `<input id="${id}" type="${type}" ${extra}>`;
  const select = (id, options) => `<select id="${id}">${options.map(([value, name]) => `<option value="${value}">${name}</option>`).join("")}</select>`;
  const button = (label, id, secondary = false) => `<button type="button" class="new-tool-btn${secondary ? " secondary" : ""}" id="${id}">${label}</button>`;
  const status = '<p class="new-tool-status" id="toolStatus" role="status" aria-live="polite"></p>';
  const filePicker = (accept, multiple = false, label = "Dosya seçin veya buraya bırakın") =>
    `<label class="new-tool-drop" id="dropZone">${label}<input id="toolFile" type="file" accept="${accept}"${multiple ? " multiple" : ""} hidden></label>`;
  const setStatus = (message, error = false) => {
    const el = document.getElementById("toolStatus");
    if (el) {
      el.textContent = message;
      el.classList.toggle("new-tool-error", error);
    }
  };
  const downloadBlob = (blob, name) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    anchor.hidden = true;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Panoya kopyalandı.");
    } catch (error) {
      setStatus(`Kopyalama başarısız: ${error.message}`, true);
    }
  };
  const loadImage = (file) => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => resolve({ image, url });
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Görsel açılamadı."));
    };
    image.src = url;
  });
  const bindFile = (accept, callback, multiple = false) => {
    const picker = document.getElementById("toolFile");
    const zone = document.getElementById("dropZone");
    picker.addEventListener("change", () => {
      const selected = multiple ? Array.from(picker.files) : picker.files[0];
      picker.value = "";
      callback(selected);
    });
    zone.addEventListener("dragover", (event) => {
      event.preventDefault();
      zone.classList.add("drag-over");
    });
    zone.addEventListener("dragleave", () => zone.classList.remove("drag-over"));
    zone.addEventListener("drop", (event) => {
      event.preventDefault();
      zone.classList.remove("drag-over");
      const files = Array.from(event.dataTransfer.files).filter(file => accept.split(",").some(type =>
        type.startsWith(".") ? file.name.toLowerCase().endsWith(type) : file.type.startsWith(type.replace("/*", "/"))
      ));
      if (files.length) callback(multiple ? files : files[0]);
    });
  };

  const definitions = {
    "exif-temizleyici": {
      markup: `${filePicker("image/jpeg,image/png,image/webp")}<div id="imageResult" class="new-tool-result"></div>${button("Temizlenmiş Görseli İndir", "downloadImage")}${status}`,
      init() {
        let output = null;
        bindFile("image/", async (file) => {
          if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setStatus("JPG, PNG veya WebP dosyası seçin.", true);
            return;
          }
          try {
            const { image, url } = await loadImage(file);
            const canvas = document.createElement("canvas");
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            canvas.getContext("2d").drawImage(image, 0, 0);
            URL.revokeObjectURL(url);
            const type = file.type === "image/webp" ? "image/webp" : file.type;
            output = await new Promise(resolve => canvas.toBlob(resolve, type, 0.94));
            if (!output) throw new Error("Tarayıcı görsel çıktısını oluşturamadı.");
            document.getElementById("imageResult").textContent =
              `Önce: ${(file.size / 1024).toFixed(1)} KB · Sonra: ${(output.size / 1024).toFixed(1)} KB`;
            document.getElementById("downloadImage").disabled = false;
            setStatus("Görsel yeniden çizildi; desteklenen EXIF/GPS metaverileri çıktıdan kaldırıldı.");
          } catch (error) { setStatus(error.message, true); }
        });
        document.getElementById("downloadImage").disabled = true;
        document.getElementById("downloadImage").addEventListener("click", () => {
          if (output) downloadBlob(output, "temizlenmis-gorsel." + (output.type.split("/")[1] || "jpg"));
        });
      }
    },
    "renk-paleti-cikarici": {
      markup: `${filePicker("image/*")}<div id="palette" class="palette-grid"></div>${status}`,
      init() {
        bindFile("image/", async file => {
          if (!file) return;
          try {
            const { image, url } = await loadImage(file);
            const canvas = document.createElement("canvas");
            const scale = Math.min(1, 120 / Math.max(image.naturalWidth, image.naturalHeight));
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
            const context = canvas.getContext("2d", { willReadFrequently: true });
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
            const counts = new Map();
            for (let i = 0; i < pixels.length; i += 16) {
              if (pixels[i + 3] < 128) continue;
              const key = [pixels[i], pixels[i + 1], pixels[i + 2]]
                .map(channel => Math.round(channel / 16) * 16).map(channel => Math.min(255, channel));
              const hex = `#${key.map(channel => channel.toString(16).padStart(2, "0")).join("")}`;
              counts.set(hex, (counts.get(hex) || 0) + 1);
            }
            const colors = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(item => item[0]);
            document.getElementById("palette").innerHTML = colors.map(color =>
              `<button type="button" class="palette-swatch" style="background:${color};color:${parseInt(color.slice(1),16)>0xaaaaaa ? "#111" : "#fff"}" data-color="${color}" aria-label="${color} rengini kopyala">${color}</button>`
            ).join("");
            document.getElementById("palette").querySelectorAll("[data-color]").forEach(swatch =>
              swatch.addEventListener("click", () => {
                const color = swatch.dataset.color;
                const channels = color.slice(1).match(/.{2}/g).map(channel => parseInt(channel, 16));
                const index = Array.from(swatch.parentNode.children).indexOf(swatch) + 1;
                copyText(`HEX: ${color}\nRGB: rgb(${channels.join(", ")})\nCSS: --color-${index}: ${color};`);
              }));
            if (colors.length) setStatus(`6'ya kadar baskın renk bulundu. Renk örneğine dokunarak HEX ve CSS değişkenini kopyalayın.`);
          } catch (error) { setStatus(error.message, true); }
        });
      }
    },
    "json-csv-araci": {
      markup: `${field("JSON veya XML metni", '<textarea id="sourceText" class="new-tool-textarea" spellcheck="false" aria-label="JSON veya XML giriş metni" placeholder="{ &quot;ornek&quot;: true }"></textarea>')}<div class="new-tool-actions">${button("JSON Güzelleştir", "beautify")}${button("JSON Küçült", "minify", true)}${button("Diziyi CSV'ye Çevir", "toCsv", true)}${button("XML Doğrula / Güzelleştir", "formatXml", true)}${button("Kopyala", "copyResult", true)}${button("CSV İndir", "downloadCsv", true)}</div><pre id="textResult" class="new-tool-result"></pre>${status}`,
      init() {
        let result = "";
        document.getElementById("beautify").addEventListener("click", () => {
          try { result = JSON.stringify(JSON.parse(document.getElementById("sourceText").value), null, 2); document.getElementById("textResult").textContent = result; setStatus("Geçerli JSON biçimlendirildi."); }
          catch (error) {
            const position = error.message.match(/position\s+(\d+)/i);
            const prefix = position ? document.getElementById("sourceText").value.slice(0, Number(position[1])) : "";
            const line = prefix ? prefix.split("\n").length : null;
            setStatus(`${error.message}${line ? ` (satır ${line})` : ""}`, true);
          }
        });
        document.getElementById("minify").addEventListener("click", () => {
          try { result = JSON.stringify(JSON.parse(document.getElementById("sourceText").value)); document.getElementById("textResult").textContent = result; setStatus("JSON küçültüldü."); }
          catch (error) {
            const position = error.message.match(/position\s+(\d+)/i);
            const prefix = position ? document.getElementById("sourceText").value.slice(0, Number(position[1])) : "";
            const line = prefix ? prefix.split("\n").length : null;
            setStatus(`${error.message}${line ? ` (satır ${line})` : ""}`, true);
          }
        });
        document.getElementById("formatXml").addEventListener("click", () => {
          const text = document.getElementById("sourceText").value;
          const parsed = new DOMParser().parseFromString(text, "application/xml");
          const issue = parsed.querySelector("parsererror");
          if (issue) { setStatus(issue.textContent.trim(), true); return; }
          result = new XMLSerializer().serializeToString(parsed).replace(/>\s*</g, "><");
          let depth = 0;
          result = result.replace(/>\s*</g, ">\n<").split("\n").map((line, index) => {
            if (/^<\//.test(line)) depth = Math.max(0, depth - 1);
            const indented = `${"  ".repeat(depth)}${line}`;
            if (/^<(?![!?/])[^>]*>/.test(line) && !/<\/[^>]+>\s*$/.test(line) && !/\/>$/.test(line)) depth++;
            return indented;
          }).join("\n");
          document.getElementById("textResult").textContent = result;
          setStatus("XML geçerli; satır sonları eklendi.");
        });
        document.getElementById("toCsv").addEventListener("click", () => {
          try {
            const records = JSON.parse(document.getElementById("sourceText").value);
            if (!Array.isArray(records) || !records.length || records.some(row => !row || Array.isArray(row) || typeof row !== "object")) {
              throw new Error("CSV için nesnelerden oluşan dolu bir JSON dizisi gerekli.");
            }
            const keys = [...new Set(records.flatMap(Object.keys))];
            const quote = value => `"${String(value == null ? "" : typeof value === "object" ? JSON.stringify(value) : value).replace(/"/g, '""')}"`;
            result = [keys.map(quote).join(","), ...records.map(row => keys.map(key => quote(row[key])).join(","))].join("\r\n");
            document.getElementById("textResult").textContent = result;
            setStatus("JSON dizisi CSV olarak hazırlandı.");
          } catch (error) { setStatus(error.message, true); }
        });
        document.getElementById("copyResult").addEventListener("click", () => result && copyText(result));
        document.getElementById("downloadCsv").addEventListener("click", () => result && downloadBlob(new Blob(["\ufeff", result], { type: "text/csv;charset=utf-8" }), "veri.csv"));
      }
    },
    "kodlama-cozucu": {
      markup: `<div class="new-tool-actions" role="tablist" aria-label="Kod çözücü sekmeleri">${["base64", "url", "jwt"].map((tab, i) => `<button type="button" class="new-tool-btn${i ? " secondary" : ""}" data-tab="${tab}" role="tab">${tab.toUpperCase()}</button>`).join("")}</div><label class="new-tool-field">Girdi<textarea id="encodingInput" class="new-tool-textarea" aria-label="Kodlama veya token girdisi"></textarea></label><div id="encodingActions" class="new-tool-actions"></div><pre id="encodingOutput" class="new-tool-result"></pre><p>JWT header ve payload yalnızca çözümlenir; imza doğrulaması yapılmaz.</p>${status}`,
      init() {
        const inputEl = document.getElementById("encodingInput");
        const outputEl = document.getElementById("encodingOutput");
        const actions = document.getElementById("encodingActions");
        let active = "base64";
        const run = mode => {
          try {
            const text = inputEl.value;
            if (active === "base64") {
              const encoded = mode === "encode";
              const value = encoded ? btoa(unescape(encodeURIComponent(text))) : decodeURIComponent(escape(atob(text.trim())));
              outputEl.textContent = value;
            } else if (active === "url") {
              outputEl.textContent = mode === "encode" ? encodeURIComponent(text) : decodeURIComponent(text);
            } else {
              const parts = text.trim().split(".");
              if (parts.length !== 3) throw new Error("JWT üç noktayla ayrılmış bölüm içermelidir.");
              const decodePart = part => JSON.stringify(JSON.parse(decodeURIComponent(escape(atob(part.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - part.length % 4) % 4))))), null, 2);
              outputEl.textContent = `Header\n${decodePart(parts[0])}\n\nPayload\n${decodePart(parts[1])}\n\nİmza doğrulanmadı.`;
            }
            setStatus("İşlem tamamlandı.");
          } catch (error) { outputEl.textContent = ""; setStatus(`Girdi çözümlenemedi: ${error.message}`, true); }
        };
        const renderActions = () => {
          actions.innerHTML = active === "jwt" ? button("JWT Çöz", "decodeJwt") : `${button(`${active === "base64" ? "Base64" : "URL"} Encode`, "encode")}${button(`${active === "base64" ? "Base64" : "URL"} Decode`, "decode", true)}`;
          actions.querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => run(active === "jwt" ? "decode" : btn.id)));
        };
        document.querySelectorAll("[data-tab]").forEach(tab => tab.addEventListener("click", () => {
          active = tab.dataset.tab;
          document.querySelectorAll("[data-tab]").forEach(item => item.classList.toggle("secondary", item !== tab));
          outputEl.textContent = "";
          renderActions();
        }));
        renderActions();
      }
    },
    "safe-zone-onizleyici": {
      markup: `${filePicker("image/*,video/*")}<div class="new-tool-fields">${field("Önizleme maskesi", select("maskType", [["tiktok", "TikTok"], ["reels", "Instagram Reels"]]))}${field("Maske opaklığı", '<input id="maskOpacity" type="range" min="10" max="90" value="65" aria-label="Maske opaklığı">')}</div><label><input id="maskToggle" type="checkbox" checked> UI maskesini göster</label><div class="safe-preview" id="safePreview"></div>${status}`,
      init() {
        let mediaUrl = null;
        let currentMask = null;
        document.getElementById("maskOpacity").addEventListener("input", event => {
          if (currentMask) currentMask.style.opacity = String(event.target.value / 100);
        });
        document.getElementById("maskToggle").addEventListener("change", event => {
          if (currentMask) currentMask.hidden = !event.target.checked;
        });
        document.getElementById("maskType").addEventListener("change", event => {
          if (!currentMask) return;
          currentMask.dataset.platform = event.target.value;
          currentMask.querySelector(".safe-bottom").textContent = event.target.value === "reels"
            ? "Hesap adı\nAçıklama ve ses bilgisi"
            : "Kullanıcı adı\nAçıklama metni ve müzik bilgisi";
        });
        bindFile("image/,video/", file => {
          if (!file) return;
          if (mediaUrl) URL.revokeObjectURL(mediaUrl);
          mediaUrl = URL.createObjectURL(file);
          const preview = document.getElementById("safePreview");
          preview.replaceChildren();
          const media = document.createElement(file.type.startsWith("video/") ? "video" : "img");
          media.src = mediaUrl;
          if (media.tagName === "VIDEO") { media.controls = true; media.playsInline = true; }
          else media.alt = "9:16 güvenli alan önizleme görseli";
          preview.appendChild(media);
          const mask = document.createElement("div");
          mask.className = "safe-mask";
          mask.innerHTML = '<div class="safe-top">09:41　●　●　●</div><div class="safe-side"><span>♡</span><span>◉</span><span>➤</span></div><div class="safe-bottom">Kullanıcı adı<br>Açıklama metni ve müzik bilgisi</div>';
          preview.appendChild(mask);
          currentMask = mask;
          mask.dataset.platform = document.getElementById("maskType").value;
          if (mask.dataset.platform === "reels") {
            mask.querySelector(".safe-bottom").textContent = "Hesap adı\nAçıklama ve ses bilgisi";
          }
          mask.style.opacity = String(document.getElementById("maskOpacity").value / 100);
          mask.hidden = !document.getElementById("maskToggle").checked;
          setStatus("Önizleme cihazınızda görüntüleniyor; medya dosyası yüklenmez.");
        });
      }
    },
    "yas-hesaplayici": {
      markup: `${field("Doğum tarihi", input("birthDate", "date"))}${button("Hesapla", "calculateAge") }<div id="ageResult" class="new-tool-result" aria-live="polite"></div>${status}`,
      init() {
        document.getElementById("calculateAge").addEventListener("click", () => {
          const date = new Date(`${document.getElementById("birthDate").value}T00:00:00`);
          const now = new Date();
          if (Number.isNaN(date.getTime()) || date > now) { setStatus("Geçerli ve bugünden eski bir tarih girin.", true); return; }
          const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          const birthdayDay = date.getDate();
          const atBirthday = (year, month) => new Date(year, month,
            Math.min(birthdayDay, new Date(year, month + 1, 0).getDate()));
          const dayNumber = value => Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()) / 86400000;
          let years = now.getFullYear() - date.getFullYear();
          let anchor = atBirthday(date.getFullYear() + years, date.getMonth());
          if (anchor > today) {
            years--;
            anchor = atBirthday(date.getFullYear() + years, date.getMonth());
          }
          let months = 0;
          while (months < 11) {
            const nextMonth = atBirthday(anchor.getFullYear(), anchor.getMonth() + 1);
            if (nextMonth > today) break;
            anchor = nextMonth;
            months++;
          }
          const days = dayNumber(today) - dayNumber(anchor);
          const totalDays = dayNumber(today) - dayNumber(date);
          let next = atBirthday(now.getFullYear(), date.getMonth());
          if (next <= today) next = atBirthday(now.getFullYear() + 1, date.getMonth());
          const daysUntil = dayNumber(next) - dayNumber(today);
          const zodiacBoundaries = [
            [20, "Oğlak", "Kova"], [19, "Kova", "Balık"], [21, "Balık", "Koç"],
            [20, "Koç", "Boğa"], [21, "Boğa", "İkizler"], [21, "İkizler", "Yengeç"],
            [23, "Yengeç", "Aslan"], [23, "Aslan", "Başak"], [23, "Başak", "Terazi"],
            [23, "Terazi", "Akrep"], [22, "Akrep", "Yay"], [22, "Yay", "Oğlak"]
          ];
          const [boundary, before, after] = zodiacBoundaries[date.getMonth()];
          const zodiac = date.getDate() < boundary ? before : after;
          document.getElementById("ageResult").textContent = `Yaş: ${years} yıl, ${months} ay, ${days} gün\nToplam yaşanılan gün: ${totalDays.toLocaleString("tr-TR")}\nBurç: ${zodiac}\nSonraki doğum gününe: ${daysUntil} gün`;
          setStatus("Yaş bilgileri hesaplandı.");
        });
      }
    },
    "birim-donusturucu": {
      markup: `${field("Dönüşüm türü", select("unitType", [["data", "Veri boyutu"], ["speed", "Hız"], ["design", "Ekran / tasarım"]]))}${field("Değer", input("unitValue", "number", 'min="0" step="any" value="1"'))}${field("Başlangıç birimi", '<select id="unitFrom"></select>')}${field("Hedef birim", '<select id="unitTo"></select>')}${field("Veri tabanı", select("unitBase", [["1000", "1000 tabanı (SI)"], ["1024", "1024 tabanı (IEC)"]]))}<output id="unitResult" class="new-tool-result"></output>${status}`,
      init() {
        const sets = {
          data: ["B", "KB", "MB", "GB", "TB"],
          speed: ["km/h", "m/s", "mph"],
          design: ["px", "rem", "em", "cm"]
        };
        const factors = {
          speed: { "km/h": 1 / 3.6, "m/s": 1, mph: 0.44704 },
          design: { px: 1, rem: 16, em: 16, cm: 96 / 2.54 }
        };
        const type = document.getElementById("unitType");
        const updateUnits = () => {
          [document.getElementById("unitFrom"), document.getElementById("unitTo")].forEach(selectEl => {
            selectEl.innerHTML = sets[type.value].map(unit => `<option>${unit}</option>`).join("");
          });
          document.getElementById("unitTo").selectedIndex = Math.min(1, sets[type.value].length - 1);
          convert();
        };
        const convert = () => {
          const from = document.getElementById("unitFrom").value;
          const to = document.getElementById("unitTo").value;
          const value = Number(document.getElementById("unitValue").value);
          let converted;
          if (type.value === "data") {
            const base = Number(document.getElementById("unitBase").value);
            converted = value * Math.pow(base, sets.data.indexOf(from) - sets.data.indexOf(to));
          } else {
            converted = value * factors[type.value][from] / factors[type.value][to];
          }
          document.getElementById("unitResult").textContent = Number.isFinite(converted) ? `${converted.toPrecision(8)} ${to}` : "Geçerli bir sayı girin.";
        };
        type.addEventListener("change", updateUnits);
        ["unitValue", "unitFrom", "unitTo", "unitBase"].forEach(id => document.getElementById(id).addEventListener("input", convert));
        updateUnits();
      }
    },
    "test-verisi-uretici": {
      markup: `${field("Kayıt adedi (1–50)", input("recordCount", "number", 'min="1" max="50" value="5"'))}${button("Test verisi üret", "generateData")}${button("JSON Kopyala", "copyData", true)}${button("JSON İndir", "downloadData", true)}<pre id="mockOutput" class="new-tool-result"></pre>${status}`,
      init() {
        let data = [];
        const names = ["Ayşe", "Mehmet", "Zeynep", "Emre", "Elif", "Can", "Deniz", "Ece", "Mert", "Selin"];
        const surnames = ["Yılmaz", "Kaya", "Demir", "Şahin", "Çelik", "Yıldız", "Aydın", "Öztürk"];
        const pick = list => list[Math.floor(Math.random() * list.length)];
        const makeUuid = () => window.crypto.randomUUID ? window.crypto.randomUUID() :
          ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
        document.getElementById("generateData").addEventListener("click", () => {
          const count = Number(document.getElementById("recordCount").value);
          if (!Number.isInteger(count) || count < 1 || count > 50) { setStatus("Adet 1 ile 50 arasında olmalıdır.", true); return; }
          data = Array.from({ length: count }, () => {
            const first = pick(names);
            const last = pick(surnames);
            const suffix = Math.floor(100 + Math.random() * 900);
            return {
              adSoyad: `${first} ${last}`,
              eposta: `${first}.${last}.${suffix}@example.com`.toLowerCase().replaceAll("ı", "i").replaceAll("ş", "s").replaceAll("ü", "u").replaceAll("ö", "o").replaceAll("ç", "c").replaceAll("ğ", "g"),
              telefon: `05${Math.floor(10 + Math.random() * 90)} ${Math.floor(100 + Math.random() * 900)} ${Math.floor(10 + Math.random() * 90)} ${Math.floor(10 + Math.random() * 90)}`,
              tarih: new Date(Date.now() - Math.floor(Math.random() * 3650) * 86400000).toISOString().slice(0, 10),
              uuid: makeUuid()
            };
          });
          document.getElementById("mockOutput").textContent = JSON.stringify(data, null, 2);
          setStatus(`${count} örnek kayıt üretildi; gerçek kişi bilgisi kullanılmadı.`);
        });
        document.getElementById("copyData").addEventListener("click", () => data.length && copyText(JSON.stringify(data, null, 2)));
        document.getElementById("downloadData").addEventListener("click", () => data.length && downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), "ornek-test-verisi.json"));
      }
    },
    "svg-temizleyici": {
      markup: `${field("SVG kodu", '<textarea id="svgInput" class="new-tool-textarea" spellcheck="false" aria-label="SVG kaynak kodu"></textarea>')}${filePicker(".svg", false, "SVG dosyası seçin veya buraya bırakın")}<div class="new-tool-actions">${button("SVG'yi Temizle", "cleanSvg")}${button("Kopyala", "copySvg", true)}${button("SVG İndir", "downloadSvg", true)}</div><p id="svgSize" class="new-tool-result"></p><div id="svgPreview" class="new-tool-result" aria-label="SVG önizleme"></div>${status}`,
      init() {
        let cleaned = "";
        const source = document.getElementById("svgInput");
        bindFile(".svg", async file => {
          if (file) source.value = await file.text();
        });
        document.getElementById("cleanSvg").addEventListener("click", () => {
          try {
            const original = source.value;
            const doc = new DOMParser().parseFromString(original, "image/svg+xml");
            if (doc.querySelector("parsererror") || doc.documentElement.localName !== "svg") throw new Error("Geçerli bir SVG belgesi girin.");
            doc.querySelectorAll("metadata, script, foreignObject").forEach(node => node.remove());
            doc.querySelectorAll("style").forEach(node => {
              if (/@import|url\s*\(\s*(?!#)/i.test(node.textContent)) node.remove();
            });
            const walker = doc.createTreeWalker(doc, NodeFilter.SHOW_COMMENT);
            const comments = [];
            while (walker.nextNode()) comments.push(walker.currentNode);
            comments.forEach(node => node.remove());
            doc.querySelectorAll("*").forEach(node => {
              Array.from(node.attributes).forEach(attr => {
                if (/^on/i.test(attr.name) || /^(?:editor|inkscape|sodipodi):/i.test(attr.name) ||
                    /^xmlns:(?:editor|inkscape|sodipodi)$/i.test(attr.name) ||
                    (["href", "xlink:href"].includes(attr.name.toLowerCase()) && !/^\s*#/.test(attr.value)) ||
                    (/^(?:style|src)$/i.test(attr.name) && /url\s*\(/i.test(attr.value) && !/url\s*\(\s*#/.test(attr.value))) {
                  node.removeAttribute(attr.name);
                }
              });
            });
            cleaned = new XMLSerializer().serializeToString(doc).replace(/>\s+</g, "><").trim();
            source.value = cleaned;
            document.getElementById("svgSize").textContent = `Önce: ${(new Blob([original]).size / 1024).toFixed(2)} KB · Sonra: ${(new Blob([cleaned]).size / 1024).toFixed(2)} KB`;
            const imageUrl = URL.createObjectURL(new Blob([cleaned], { type: "image/svg+xml" }));
            const image = document.createElement("img");
            image.alt = "Temizlenmiş SVG önizlemesi";
            image.src = imageUrl;
            image.style.maxWidth = "100%";
            image.onload = () => URL.revokeObjectURL(imageUrl);
            const preview = document.getElementById("svgPreview");
            preview.replaceChildren(image);
            setStatus("SVG temizlendi. Betik ve olay işleyicileri de kaldırıldı.");
          } catch (error) { setStatus(error.message, true); }
        });
        document.getElementById("copySvg").addEventListener("click", () => cleaned && copyText(cleaned));
        document.getElementById("downloadSvg").addEventListener("click", () => cleaned && downloadBlob(new Blob([cleaned], { type: "image/svg+xml" }), "temizlenmis.svg"));
      }
    },
    "kar-zarar-hesaplayici": {
      markup: `<div class="new-tool-fields">${field("Alış fiyatı (₺)", input("purchase", "number", 'min="0" step="any" value="0"'))}${field("Satış fiyatı (₺)", input("sale", "number", 'min="0" step="any" value="0"'))}${field("Kargo / ek masraf (₺)", input("cost", "number", 'min="0" step="any" value="0"'))}${field("Komisyon oranı (%)", input("commission", "number", 'min="0" max="99.99" step="any" value="0"'))}</div><div id="profitResult" class="new-tool-result" aria-live="polite"></div>${status}`,
      init() {
        const calculate = () => {
          const purchase = Number(document.getElementById("purchase").value);
          const sale = Number(document.getElementById("sale").value);
          const cost = Number(document.getElementById("cost").value);
          const rate = Number(document.getElementById("commission").value) / 100;
          if ([purchase, sale, cost, rate].some(value => !Number.isFinite(value) || value < 0) || rate >= 1) {
            setStatus("Geçerli, negatif olmayan değerler girin; komisyon %100'den az olmalıdır.", true);
            return;
          }
          const fee = sale * rate;
          const profit = sale - fee - purchase - cost;
          const margin = sale > 0 ? profit / sale * 100 : 0;
          const breakEven = (purchase + cost) / (1 - rate);
          document.getElementById("profitResult").textContent =
            `Net kâr / zarar: ${profit.toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}\nKâr marjı (satış fiyatına göre): %${margin.toFixed(2)}\nKesilen komisyon: ${fee.toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}\nBaşa baş satış fiyatı: ${breakEven.toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}`;
          setStatus("Hesaplama güncellendi.");
        };
        ["purchase", "sale", "cost", "commission"].forEach(id => document.getElementById(id).addEventListener("input", calculate));
        calculate();
      }
    }
  };

  const definition = definitions[page];
  if (!definition) return;
  panel.innerHTML = definition.markup;
  definition.init();
})();
