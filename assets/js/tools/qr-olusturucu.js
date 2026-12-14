const QrGeneratorTool = (() => {
  const state = {
    type: 'url',
    logoImg: null,
    logoDataUrl: null,
    logoScale: 0.22,
    logoShape: 'rounded'
  };

  function buildPayload() {
    if (state.type === 'url') {
      const val = document.getElementById('qrUrlInput').value.trim();
      return val || 'https://sipsakolsun.com.tr';
    }

    if (state.type === 'wifi') {
      const ssid = document.getElementById('wifiSsid').value.trim() || 'SipsakWiFi';
      const enc = document.getElementById('wifiEncryption').value;
      const pass = document.getElementById('wifiPassword').value;
      const escapeWifi = (str) => str.replace(/([\\;,:"])/g, '\\$1');
      if (enc === 'nopass') {
        return `WIFI:T:nopass;S:${escapeWifi(ssid)};;`;
      }
      return `WIFI:T:${enc};S:${escapeWifi(ssid)};P:${escapeWifi(pass)};;`;
    }

    if (state.type === 'whatsapp') {
      const rawPhone = document.getElementById('waPhone').value.replace(/\D/g, '') || '905550000000';
      const msg = document.getElementById('waMessage').value.trim();
      return msg
        ? `https://wa.me/${rawPhone}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/${rawPhone}`;
    }

    if (state.type === 'text') {
      const txt = document.getElementById('qrTextInput').value.trim();
      return txt || 'ŞipşakOlsun QR Kod';
    }

    if (state.type === 'email') {
      const to = document.getElementById('mailTo').value.trim() || 'iletisim@ornek.com';
      const sub = document.getElementById('mailSubject').value.trim();
      return sub ? `mailto:${to}?subject=${encodeURIComponent(sub)}` : `mailto:${to}`;
    }

    if (state.type === 'phone') {
      const phone = document.getElementById('phoneNumberInput').value.trim() || '+905550000000';
      return `tel:${phone.replace(/\s+/g, '')}`;
    }

    return 'https://sipsakolsun.com.tr';
  }

  function createQrMatrix(text, hasLogo) {
    const eccLevel = hasLogo ? 'H' : 'M';
    const qr = qrcode(0, eccLevel);
    qr.addData(text);
    qr.make();
    return qr;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderQrToCanvas(canvas, sizePx) {
    const payload = buildPayload();
    const hasLogo = Boolean(state.logoImg);
    const qr = createQrMatrix(payload, hasLogo);

    const fgColor = document.getElementById('qrFgColor').value;
    const bgColor = document.getElementById('qrBgColor').value;

    canvas.width = sizePx;
    canvas.height = sizePx;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, sizePx, sizePx);

    const moduleCount = qr.getModuleCount();
    const quietZone = 3;
    const totalCells = moduleCount + quietZone * 2;
    const cellSize = sizePx / totalCells;

    ctx.fillStyle = fgColor;
    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        if (qr.isDark(row, col)) {
          const x = Math.floor((col + quietZone) * cellSize);
          const y = Math.floor((row + quietZone) * cellSize);
          const w = Math.ceil(cellSize);
          const h = Math.ceil(cellSize);
          ctx.fillRect(x, y, w, h);
        }
      }
    }

    if (hasLogo && state.logoImg) {
      const boxSize = Math.round(sizePx * state.logoScale);
      const pad = Math.round(boxSize * 0.12);
      const totalBox = boxSize + pad * 2;
      const boxX = Math.round((sizePx - totalBox) / 2);
      const boxY = Math.round((sizePx - totalBox) / 2);

      ctx.save();
      ctx.fillStyle = bgColor;

      if (state.logoShape === 'circle') {
        ctx.beginPath();
        ctx.arc(sizePx / 2, sizePx / 2, totalBox / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.clip();
      } else if (state.logoShape === 'rounded') {
        drawRoundedRect(ctx, boxX, boxY, totalBox, totalBox, Math.round(totalBox * 0.22));
        ctx.fill();
        ctx.clip();
      } else {
        ctx.fillRect(boxX, boxY, totalBox, totalBox);
      }

      const img = state.logoImg;
      const ratio = Math.min(boxSize / img.naturalWidth, boxSize / img.naturalHeight);
      const drawW = img.naturalWidth * ratio;
      const drawH = img.naturalHeight * ratio;
      const drawX = (sizePx - drawW) / 2;
      const drawY = (sizePx - drawH) / 2;

      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      ctx.restore();
    }
  }

  function render() {
    const previewCanvas = document.getElementById('qrPreviewCanvas');
    const eccBadge = document.getElementById('eccBadge');
    eccBadge.textContent = state.logoImg ? 'ECC: Level H (%30 Logo Koruması)' : 'ECC: Level M (Standart)';
    renderQrToCanvas(previewCanvas, 600);
  }

  function setType(newType, btn) {
    state.type = newType;
    document.querySelectorAll('.type-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');

    document.querySelectorAll('.type-fields').forEach(div => {
      div.style.display = 'none';
    });
    const targetDiv = document.getElementById(`fields-${newType}`);
    if (targetDiv) targetDiv.style.display = 'block';

    render();
  }

  function handleLogoUpload(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        state.logoImg = img;
        state.logoDataUrl = reader.result;
        document.getElementById('logoThumbPreview').src = reader.result;
        document.getElementById('logoStatusTitle').textContent = file.name;
        document.getElementById('logoStatusSub').textContent = 'Logo merkeze yerleştirildi';
        document.getElementById('removeLogoBtn').style.display = 'inline-block';
        document.getElementById('logoOptionsDrawer').style.display = 'flex';
        render();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function removeLogo() {
    state.logoImg = null;
    state.logoDataUrl = null;
    document.getElementById('logoFileInput').value = '';
    document.getElementById('logoThumbPreview').src = '../../assets/img/logo.jpg';
    document.getElementById('logoStatusTitle').textContent = 'Henüz logo eklenmedi';
    document.getElementById('logoStatusSub').textContent = 'PNG, JPG veya SVG marka logonuzu merkeze koyun';
    document.getElementById('removeLogoBtn').style.display = 'none';
    document.getElementById('logoOptionsDrawer').style.display = 'none';
    render();
  }

  function onLogoScaleChange(val) {
    const num = parseInt(val, 10);
    state.logoScale = num / 100;
    document.getElementById('logoScaleLabel').textContent = `%${num}`;
    render();
  }

  function setLogoShape(shape, btn) {
    state.logoShape = shape;
    document.querySelectorAll('.shape-pill').forEach(p => p.classList.remove('active'));
    if (btn) btn.classList.add('active');
    render();
  }

  function downloadRaster(ext) {
    const size = parseInt(document.getElementById('qrExportSize').value, 10) || 1024;
    const exportCanvas = document.createElement('canvas');
    renderQrToCanvas(exportCanvas, size);

    const mime = ext === 'jpg' ? 'image/jpeg' : 'image/png';
    const dataUrl = exportCanvas.toDataURL(mime, 0.96);

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `sipsak-qr-kod.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function downloadSvg() {
    const payload = buildPayload();
    const hasLogo = Boolean(state.logoImg);
    const qr = createQrMatrix(payload, hasLogo);

    const fgColor = document.getElementById('qrFgColor').value;
    const bgColor = document.getElementById('qrBgColor').value;
    const moduleCount = qr.getModuleCount();
    const quietZone = 3;
    const total = moduleCount + quietZone * 2;
    const viewSize = 1000;
    const cell = viewSize / total;

    const rects = [];
    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        if (qr.isDark(r, c)) {
          const x = ((c + quietZone) * cell).toFixed(2);
          const y = ((r + quietZone) * cell).toFixed(2);
          const s = (cell + 0.05).toFixed(2);
          rects.push(`<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${fgColor}"/>`);
        }
      }
    }

    let logoSvgPart = '';
    if (hasLogo && state.logoDataUrl) {
      const boxSize = viewSize * state.logoScale;
      const pad = boxSize * 0.12;
      const totalBox = boxSize + pad * 2;
      const boxPos = (viewSize - totalBox) / 2;
      const imgPos = (viewSize - boxSize) / 2;

      let bgShapeTag = `<rect x="${boxPos}" y="${boxPos}" width="${totalBox}" height="${totalBox}" rx="${totalBox * 0.22}" fill="${bgColor}"/>`;
      if (state.logoShape === 'circle') {
        bgShapeTag = `<circle cx="${viewSize / 2}" cy="${viewSize / 2}" r="${totalBox / 2}" fill="${bgColor}"/>`;
      } else if (state.logoShape === 'square') {
        bgShapeTag = `<rect x="${boxPos}" y="${boxPos}" width="${totalBox}" height="${totalBox}" fill="${bgColor}"/>`;
      }

      logoSvgPart = `${bgShapeTag}<image href="${state.logoDataUrl}" x="${imgPos}" y="${imgPos}" width="${boxSize}" height="${boxSize}" preserveAspectRatio="xMidYMid meet"/>`;
    }

    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewSize} ${viewSize}" width="${viewSize}" height="${viewSize}"><rect width="100%" height="100%" fill="${bgColor}"/>${rects.join('')}${logoSvgPart}</svg>`;
    const blob = new Blob([svgText], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'sipsak-qr-kod.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  function init() {
    document.getElementById('logoFileInput').addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handleLogoUpload(e.target.files[0]);
      }
    });
    render();
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    setType,
    render,
    removeLogo,
    onLogoScaleChange,
    setLogoShape,
    downloadRaster,
    downloadSvg
  };
})();