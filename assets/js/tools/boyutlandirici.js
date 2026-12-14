const ImageResizerTool = (() => {
  const state = {
    mode: 'pixel',
    lockRatio: true,
    aspectRatio: 4 / 3,
    percent: 50,
    rotation: 0,
    flipH: false,
    flipV: false,
    items: []
  };

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function canvasToBlob(canvas, mimeType, quality) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), mimeType, quality);
    });
  }

  function createOrientedCanvas(img) {
    const angle = ((state.rotation % 360) + 360) % 360;
    const swapped = angle === 90 || angle === 270;
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;

    const canvas = document.createElement('canvas');
    canvas.width = swapped ? srcH : srcW;
    canvas.height = swapped ? srcW : srcH;

    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.scale(state.flipH ? -1 : 1, state.flipV ? -1 : 1);
    ctx.drawImage(img, -srcW / 2, -srcH / 2, srcW, srcH);

    return canvas;
  }

  async function processItem(item) {
    const oriented = createOrientedCanvas(item.img);
    const origW = oriented.width;
    const origH = oriented.height;

    let outW;
    let outH;
    const fitMode = document.getElementById('fitModeSelect').value;

    if (state.mode === 'percent') {
      const factor = state.percent / 100;
      outW = Math.max(16, Math.round(origW * factor));
      outH = Math.max(16, Math.round(origH * factor));
    } else {
      outW = Math.max(16, parseInt(document.getElementById('targetWidth').value, 10) || origW);
      outH = Math.max(16, parseInt(document.getElementById('targetHeight').value, 10) || origH);
    }

    const mimeType = document.getElementById('resizerFormat').value;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;

    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (mimeType === 'image/jpeg' || fitMode === 'contain') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);
    }

    if (state.mode === 'percent' || fitMode === 'stretch') {
      ctx.drawImage(oriented, 0, 0, outW, outH);
    } else if (fitMode === 'cover') {
      const scale = Math.max(outW / origW, outH / origH);
      const drawW = origW * scale;
      const drawH = origH * scale;
      const offsetX = (outW - drawW) / 2;
      const offsetY = (outH - drawH) / 2;
      ctx.drawImage(oriented, offsetX, offsetY, drawW, drawH);
    } else if (fitMode === 'contain') {
      const scale = Math.min(outW / origW, outH / origH);
      const drawW = origW * scale;
      const drawH = origH * scale;
      const offsetX = (outW - drawW) / 2;
      const offsetY = (outH - drawH) / 2;
      ctx.drawImage(oriented, offsetX, offsetY, drawW, drawH);
    }

    const blob = await canvasToBlob(canvas, mimeType, 0.93);

    if (item.outputUrl) {
      URL.revokeObjectURL(item.outputUrl);
    }

    const extMap = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp'
    };
    const ext = extMap[mimeType] || 'jpg';
    const baseName = item.originalName.replace(/\.[^/.]+$/, '');

    item.outputBlob = blob;
    item.outputUrl = URL.createObjectURL(blob);
    item.outputSize = blob.size;
    item.origWidth = origW;
    item.origHeight = origH;
    item.outputWidth = outW;
    item.outputHeight = outH;
    item.outputName = `${baseName}-${outW}x${outH}.${ext}`;
  }

  function renderList() {
    const listEl = document.getElementById('fileList');
    const toolbarEl = document.getElementById('resultsToolbar');
    const summaryEl = document.getElementById('resultsSummary');
    const applyBtn = document.getElementById('applyResizeBtn');

    if (state.items.length === 0) {
      listEl.innerHTML = '';
      toolbarEl.style.display = 'none';
      applyBtn.disabled = true;
      return;
    }

    toolbarEl.style.display = 'flex';
    applyBtn.disabled = false;
    summaryEl.textContent = `${state.items.length} görsel boyutlandırıldı`;

    listEl.innerHTML = state.items.map((item, idx) => `
      <div class="file-item-card">
        <div class="file-item-left">
          <img src="${item.outputUrl}" alt="${item.outputName}" class="file-thumb" />
          <div class="file-meta">
            <div class="file-name">${item.outputName}</div>
            <div class="file-stats">
              <span class="dim-tag">${item.origWidth}×${item.origHeight} → ${item.outputWidth}×${item.outputHeight}px</span>
              <span>${formatBytes(item.outputSize)}</span>
            </div>
          </div>
        </div>
        <div class="file-item-actions">
          <a href="${item.outputUrl}" download="${item.outputName}" class="dl-btn">İndir</a>
          <button type="button" class="remove-btn" title="Kaldır" onclick="ImageResizerTool.removeItem(${idx})">×</button>
        </div>
      </div>
    `).join('');
  }

  async function handleFiles(fileList) {
    const files = Array.from(fileList).filter(f => f.type.startsWith('image/'));
    if (files.length === 0) return;

    const isFirstBatch = state.items.length === 0;

    for (const file of files) {
      const img = await loadImageFromFile(file);
      if (isFirstBatch && state.items.length === 0) {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        state.aspectRatio = w / h;
        document.getElementById('targetWidth').value = w;
        document.getElementById('targetHeight').value = h;
      }

      const item = {
        img,
        originalName: file.name,
        originalSize: file.size,
        outputBlob: null,
        outputUrl: null,
        outputSize: 0,
        origWidth: 0,
        origHeight: 0,
        outputWidth: 0,
        outputHeight: 0,
        outputName: ''
      };

      await processItem(item);
      state.items.push(item);
    }

    renderList();
  }

  function setMode(newMode) {
    state.mode = newMode;
    document.getElementById('modePixelBtn').classList.toggle('active', newMode === 'pixel');
    document.getElementById('modePercentBtn').classList.toggle('active', newMode === 'percent');
    document.getElementById('pixelModeControls').style.display = newMode === 'pixel' ? 'block' : 'none';
    document.getElementById('percentModeControls').style.display = newMode === 'percent' ? 'block' : 'none';
    reprocessAll();
  }

  function clearTemplateSelection() {
    document.querySelectorAll('.tpl-chip').forEach(c => c.classList.remove('active'));
  }

  function applyTemplate(w, h, fitMode, btn) {
    clearTemplateSelection();
    if (btn) btn.classList.add('active');
    state.lockRatio = false;
    document.getElementById('ratioLockBtn').classList.remove('locked');
    document.getElementById('targetWidth').value = w;
    document.getElementById('targetHeight').value = h;
    document.getElementById('fitModeSelect').value = fitMode;
    state.aspectRatio = w / h;
    reprocessAll();
  }

  function toggleRatioLock() {
    state.lockRatio = !state.lockRatio;
    const btn = document.getElementById('ratioLockBtn');
    btn.classList.toggle('locked', state.lockRatio);
    if (state.lockRatio) {
      const w = parseInt(document.getElementById('targetWidth').value, 10) || 800;
      const h = parseInt(document.getElementById('targetHeight').value, 10) || 600;
      state.aspectRatio = w / h;
    }
  }

  function onWidthInput(val) {
    clearTemplateSelection();
    const w = parseInt(val, 10);
    if (!w || w < 1) return;
    if (state.lockRatio && state.aspectRatio > 0) {
      document.getElementById('targetHeight').value = Math.max(16, Math.round(w / state.aspectRatio));
    }
  }

  function onHeightInput(val) {
    clearTemplateSelection();
    const h = parseInt(val, 10);
    if (!h || h < 1) return;
    if (state.lockRatio && state.aspectRatio > 0) {
      document.getElementById('targetWidth').value = Math.max(16, Math.round(h * state.aspectRatio));
    }
  }

  function onPercentSlider(val) {
    state.percent = parseInt(val, 10);
    document.getElementById('percentValLabel').textContent = `%${state.percent}`;
  }

  function rotateAll(deg) {
    state.rotation = (state.rotation + deg) % 360;
    const wInput = document.getElementById('targetWidth');
    const hInput = document.getElementById('targetHeight');
    const temp = wInput.value;
    wInput.value = hInput.value;
    hInput.value = temp;
    state.aspectRatio = 1 / state.aspectRatio;
    reprocessAll();
  }

  function flipAll(axis) {
    if (axis === 'h') state.flipH = !state.flipH;
    if (axis === 'v') state.flipV = !state.flipV;
    reprocessAll();
  }

  async function reprocessAll() {
    if (state.items.length === 0) return;
    for (const item of state.items) {
      await processItem(item);
    }
    renderList();
  }

  function removeItem(index) {
    const item = state.items[index];
    if (item && item.outputUrl) URL.revokeObjectURL(item.outputUrl);
    state.items.splice(index, 1);
    renderList();
  }

  function clearAll() {
    state.items.forEach(item => {
      if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
    });
    state.items = [];
    state.rotation = 0;
    state.flipH = false;
    state.flipV = false;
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
    a.download = 'sipsak-boyutlandirilan-gorseller.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  function init() {
    const fileInput = document.getElementById('fileInput');
    const dropzone = document.getElementById('dropzone');
    const percentSlider = document.getElementById('percentSlider');
    const wInput = document.getElementById('targetWidth');
    const hInput = document.getElementById('targetHeight');

    fileInput.addEventListener('change', (e) => {
      handleFiles(e.target.files);
    });

    percentSlider.addEventListener('change', () => reprocessAll());
    wInput.addEventListener('change', () => reprocessAll());
    hInput.addEventListener('change', () => reprocessAll());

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
    setMode,
    applyTemplate,
    toggleRatioLock,
    onWidthInput,
    onHeightInput,
    onPercentSlider,
    rotateAll,
    flipAll,
    reprocessAll,
    removeItem,
    clearAll,
    downloadZip
  };
})();