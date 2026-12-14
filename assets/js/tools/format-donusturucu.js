const FormatConverterTool = (() => {
  const state = {
    targetFormat: 'jpg',
    quality: 0.92,
    bgColor: '#ffffff',
    items: []
  };

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
  }

  function showStatus(msg) {
    const banner = document.getElementById('statusBanner');
    if (!msg) {
      banner.style.display = 'none';
      banner.textContent = '';
      return;
    }
    banner.textContent = msg;
    banner.style.display = 'block';
  }

  function getFileExtension(filename) {
    const parts = filename.split('.');
    return parts.length > 1 ? parts.pop().toUpperCase() : 'IMG';
  }

  async function normalizeInputFile(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'heic' || ext === 'heif' || file.type === 'image/heic' || file.type === 'image/heif') {
      if (typeof heic2any !== 'undefined') {
        const converted = await heic2any({ blob: file, toType: 'image/png', quality: 0.95 });
        return Array.isArray(converted) ? converted[0] : converted;
      }
    }
    return file;
  }

  function loadImageElement(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  function canvasToBlob(canvas, mimeType, quality) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), mimeType, quality);
    });
  }

  function encodeBmpBlob(canvas) {
    const width = canvas.width;
    const height = canvas.height;
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, width, height).data;

    const rowSize = Math.floor((24 * width + 31) / 32) * 4;
    const pixelArraySize = rowSize * height;
    const fileSize = 54 + pixelArraySize;
    const buffer = new ArrayBuffer(fileSize);
    const view = new DataView(buffer);

    view.setUint8(0, 0x42);
    view.setUint8(1, 0x4d);
    view.setUint32(2, fileSize, true);
    view.setUint32(10, 54, true);
    view.setUint32(14, 40, true);
    view.setInt32(18, width, true);
    view.setInt32(22, height, true);
    view.setUint16(26, 1, true);
    view.setUint16(28, 24, true);
    view.setUint32(34, pixelArraySize, true);

    let offset = 54;
    for (let y = height - 1; y >= 0; y--) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        view.setUint8(offset++, imageData[idx + 2]);
        view.setUint8(offset++, imageData[idx + 1]);
        view.setUint8(offset++, imageData[idx]);
      }
      while ((offset - 54) % rowSize !== 0) {
        view.setUint8(offset++, 0);
      }
    }

    return new Blob([buffer], { type: 'image/bmp' });
  }

  async function encodeIcoBlob(img) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const ratio = Math.min(size / img.naturalWidth, size / img.naturalHeight);
    const w = Math.round(img.naturalWidth * ratio);
    const h = Math.round(img.naturalHeight * ratio);
    const x = Math.round((size - w) / 2);
    const y = Math.round((size - h) / 2);
    ctx.drawImage(img, x, y, w, h);

    const pngBlob = await canvasToBlob(canvas, 'image/png', 1);
    const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());

    const header = new ArrayBuffer(22);
    const view = new DataView(header);
    view.setUint16(0, 0, true);
    view.setUint16(2, 1, true);
    view.setUint16(4, 1, true);
    view.setUint8(6, 0);
    view.setUint8(7, 0);
    view.setUint8(8, 0);
    view.setUint8(9, 0);
    view.setUint16(10, 1, true);
    view.setUint16(12, 32, true);
    view.setUint32(14, pngBytes.length, true);
    view.setUint32(18, 22, true);

    return new Blob([header, pngBytes], { type: 'image/x-icon' });
  }

  async function encodePdfBlob(canvas) {
    const { PDFDocument } = PDFLib;
    const pdfDoc = await PDFDocument.create();
    const pngDataUrl = canvas.toDataURL('image/png');
    const pngBytes = await fetch(pngDataUrl).then(r => r.arrayBuffer());
    const embedded = await pdfDoc.embedPng(pngBytes);
    const page = pdfDoc.addPage([canvas.width, canvas.height]);
    page.drawImage(embedded, {
      x: 0,
      y: 0,
      width: canvas.width,
      height: canvas.height
    });
    const pdfBytes = await pdfDoc.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
  }

  function encodeSvgBlob(canvas) {
    const dataUrl = canvas.toDataURL('image/png');
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}"><image href="${dataUrl}" width="${canvas.width}" height="${canvas.height}"/></svg>`;
    return new Blob([svgContent], { type: 'image/svg+xml' });
  }

  async function convertItem(item) {
    const fmt = state.targetFormat;
    const opaqueFormats = ['jpg', 'bmp'];
    const width = item.img.naturalWidth || item.img.width;
    const height = item.img.naturalHeight || item.img.height;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (opaqueFormats.includes(fmt)) {
      ctx.fillStyle = state.bgColor;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(item.img, 0, 0, width, height);

    const previewUrl = canvas.toDataURL('image/png', 0.8);
    let outputBlob;

    if (fmt === 'jpg') {
      outputBlob = await canvasToBlob(canvas, 'image/jpeg', state.quality);
    } else if (fmt === 'png') {
      outputBlob = await canvasToBlob(canvas, 'image/png', 1);
    } else if (fmt === 'webp') {
      outputBlob = await canvasToBlob(canvas, 'image/webp', state.quality);
    } else if (fmt === 'bmp') {
      outputBlob = encodeBmpBlob(canvas);
    } else if (fmt === 'ico') {
      outputBlob = await encodeIcoBlob(item.img);
    } else if (fmt === 'svg') {
      outputBlob = encodeSvgBlob(canvas);
    } else if (fmt === 'pdf') {
      outputBlob = await encodePdfBlob(canvas);
    }

    if (item.outputUrl) {
      URL.revokeObjectURL(item.outputUrl);
    }

    const baseName = item.originalName.replace(/\.[^/.]+$/, '');
    item.outputBlob = outputBlob;
    item.outputUrl = URL.createObjectURL(outputBlob);
    item.previewUrl = previewUrl;
    item.outputSize = outputBlob.size;
    item.outputName = `${baseName}.${fmt}`;
    item.targetExt = fmt.toUpperCase();
  }

  function renderList() {
    const listEl = document.getElementById('fileList');
    const toolbarEl = document.getElementById('resultsToolbar');
    const summaryEl = document.getElementById('resultsSummary');
    const reconvertBtn = document.getElementById('reconvertBtn');

    if (state.items.length === 0) {
      listEl.innerHTML = '';
      toolbarEl.style.display = 'none';
      reconvertBtn.disabled = true;
      return;
    }

    toolbarEl.style.display = 'flex';
    reconvertBtn.disabled = false;
    summaryEl.textContent = `${state.items.length} dosya ${state.targetFormat.toUpperCase()} formatına dönüştürüldü`;

    listEl.innerHTML = state.items.map((item, idx) => `
      <div class="file-item-card">
        <div class="file-item-left">
          <img src="${item.previewUrl}" alt="${item.outputName}" class="file-thumb" />
          <div class="file-meta">
            <div class="file-name">${item.outputName}</div>
            <div class="file-stats">
              <span class="fmt-arrow-tag">${item.sourceExt} → ${item.targetExt}</span>
              <span>${formatBytes(item.originalSize)} → <strong>${formatBytes(item.outputSize)}</strong></span>
              <span>${item.img.naturalWidth}×${item.img.naturalHeight}px</span>
            </div>
          </div>
        </div>
        <div class="file-item-actions">
          <a href="${item.outputUrl}" download="${item.outputName}" class="dl-btn">İndir</a>
          <button type="button" class="remove-btn" title="Kaldır" onclick="FormatConverterTool.removeItem(${idx})">×</button>
        </div>
      </div>
    `).join('');
  }

  async function handleFiles(fileList) {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    showStatus('Görseller hazırlanıyor ve dönüştürülüyor...');

    for (const file of files) {
      try {
        const sourceExt = getFileExtension(file.name);
        const normalizedBlob = await normalizeInputFile(file);
        const img = await loadImageElement(normalizedBlob);

        const item = {
          img,
          originalName: file.name,
          originalSize: file.size,
          sourceExt,
          targetExt: '',
          outputBlob: null,
          outputUrl: null,
          previewUrl: '',
          outputSize: 0,
          outputName: ''
        };

        await convertItem(item);
        state.items.push(item);
      } catch {
        showStatus(`"${file.name}" dosyası tarayıcı tarafından çözümlenemedi.`);
      }
    }

    setTimeout(() => showStatus(''), 1800);
    renderList();
  }

  function updateControlVisibility() {
    const lossyFormats = ['jpg', 'webp'];
    const opaqueFormats = ['jpg', 'bmp'];
    document.getElementById('qualityGroup').style.display = lossyFormats.includes(state.targetFormat) ? 'block' : 'none';
    document.getElementById('bgFillGroup').style.display = opaqueFormats.includes(state.targetFormat) ? 'block' : 'none';
  }

  function setTargetFormat(fmt, btn) {
    state.targetFormat = fmt;
    document.querySelectorAll('.fmt-chip').forEach(c => c.classList.remove('active'));
    if (btn) btn.classList.add('active');
    updateControlVisibility();
    reconvertAll();
  }

  function onQualityChange(val) {
    const num = parseInt(val, 10);
    state.quality = num / 100;
    document.getElementById('qualityValLabel').textContent = `%${num}`;
  }

  function setBgColor(hex, btn) {
    state.bgColor = hex;
    document.getElementById('customBgColor').value = hex;
    document.querySelectorAll('.bg-swatch-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    reconvertAll();
  }

  function setCustomBg(hex) {
    state.bgColor = hex;
    document.querySelectorAll('.bg-swatch-btn').forEach(b => b.classList.remove('active'));
    reconvertAll();
  }

  async function reconvertAll() {
    if (state.items.length === 0) return;
    for (const item of state.items) {
      await convertItem(item);
    }
    renderList();
  }

  function removeItem(index) {
    const item = state.items[index];
    if (item && item.outputUrl) {
      URL.revokeObjectURL(item.outputUrl);
    }
    state.items.splice(index, 1);
    renderList();
  }

  function clearAll() {
    state.items.forEach(item => {
      if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
    });
    state.items = [];
    document.getElementById('fileInput').value = '';
    renderList();
  }

  async function downloadZip() {
    if (state.items.length === 0) return;
    if (state.items.length === 1) {
      const a = document.createElement('a');
      a.href = state.items[0].outputUrl;
      a.download = state.items[0].outputName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    const zip = new JSZip();
    const usedNames = {};

    state.items.forEach(item => {
      let name = item.outputName;
      if (usedNames[name]) {
        usedNames[name]++;
        const dotIdx = name.lastIndexOf('.');
        name = `${name.slice(0, dotIdx)}-(${usedNames[name]})${name.slice(dotIdx)}`;
      } else {
        usedNames[name] = 1;
      }
      zip.file(name, item.outputBlob);
    });

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sipsak-donusturulen-${state.targetFormat}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  function init() {
    const fileInput = document.getElementById('fileInput');
    const dropzone = document.getElementById('dropzone');
    const slider = document.getElementById('fmtQualitySlider');

    updateControlVisibility();

    fileInput.addEventListener('change', (e) => {
      handleFiles(e.target.files);
    });

    slider.addEventListener('change', () => {
      reconvertAll();
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('drag-over');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('drag-over');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    setTargetFormat,
    onQualityChange,
    setBgColor,
    setCustomBg,
    reconvertAll,
    removeItem,
    clearAll,
    downloadZip
  };
})();