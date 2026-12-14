const KbReducerTool = (() => {
  const state = {
    mode: 'target',
    targetKb: 100,
    quality: 0.75,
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
        img.onload = () => resolve({ img, dataUrl: reader.result });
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

  function drawScaledCanvas(img, scale, maxDim, mimeType) {
    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (maxDim > 0 && Math.max(width, height) > maxDim) {
      const ratio = maxDim / Math.max(width, height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (mimeType === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    return { canvas, width, height };
  }

  async function compressByTargetKb(img, targetBytes, mimeType, maxDim) {
    let scale = 1.0;
    let bestBlob = null;
    let bestWidth = img.naturalWidth;
    let bestHeight = img.naturalHeight;

    for (let step = 0; step < 6; step++) {
      const { canvas, width, height } = drawScaledCanvas(img, scale, maxDim, mimeType);
      const minProbe = await canvasToBlob(canvas, mimeType, 0.08);

      if (minProbe && minProbe.size > targetBytes && step < 5) {
        scale *= 0.72;
        bestBlob = minProbe;
        bestWidth = width;
        bestHeight = height;
        continue;
      }

      let low = 0.08;
      let high = 0.96;
      let candidateBlob = minProbe;

      for (let i = 0; i < 8; i++) {
        const mid = (low + high) / 2;
        const probe = await canvasToBlob(canvas, mimeType, mid);
        if (!probe) break;

        if (probe.size <= targetBytes) {
          candidateBlob = probe;
          low = mid;
        } else {
          high = mid;
        }
      }

      bestBlob = candidateBlob;
      bestWidth = width;
      bestHeight = height;
      break;
    }

    return {
      blob: bestBlob,
      width: bestWidth,
      height: bestHeight
    };
  }

  async function compressByQuality(img, quality, mimeType, maxDim) {
    const { canvas, width, height } = drawScaledCanvas(img, 1.0, maxDim, mimeType);
    const blob = await canvasToBlob(canvas, mimeType, quality);
    return { blob, width, height };
  }

  async function processSingleItem(item) {
    const mimeType = document.getElementById('outputFormat').value;
    const maxDim = parseInt(document.getElementById('maxDimension').value, 10) || 0;

    let result;
    if (state.mode === 'target') {
      const targetBytes = Math.max(5, state.targetKb) * 1024;
      result = await compressByTargetKb(item.img, targetBytes, mimeType, maxDim);
    } else {
      result = await compressByQuality(item.img, state.quality, mimeType, maxDim);
    }

    if (item.outputUrl) {
      URL.revokeObjectURL(item.outputUrl);
    }

    const ext = mimeType === 'image/webp' ? 'webp' : 'jpg';
    const baseName = item.originalName.replace(/\.[^/.]+$/, '');

    item.outputBlob = result.blob;
    item.outputUrl = URL.createObjectURL(result.blob);
    item.outputSize = result.blob.size;
    item.outputWidth = result.width;
    item.outputHeight = result.height;
    item.outputName = `${baseName}-sipsak.${ext}`;
  }

  function renderList() {
    const listEl = document.getElementById('fileList');
    const toolbarEl = document.getElementById('resultsToolbar');
    const summaryEl = document.getElementById('resultsSummary');
    const reprocessBtn = document.getElementById('reprocessBtn');

    if (state.items.length === 0) {
      listEl.innerHTML = '';
      toolbarEl.style.display = 'none';
      reprocessBtn.disabled = true;
      return;
    }

    toolbarEl.style.display = 'flex';
    reprocessBtn.disabled = false;

    const totalOriginal = state.items.reduce((acc, i) => acc + i.originalSize, 0);
    const totalOutput = state.items.reduce((acc, i) => acc + i.outputSize, 0);
    const totalSavedPercent = totalOriginal > 0
      ? Math.max(0, Math.round(((totalOriginal - totalOutput) / totalOriginal) * 100))
      : 0;

    summaryEl.textContent = `${state.items.length} görsel • ${formatBytes(totalOriginal)} → ${formatBytes(totalOutput)} (%${totalSavedPercent} tasarruf)`;

    listEl.innerHTML = state.items.map((item, idx) => {
      const diffPercent = Math.round(((item.originalSize - item.outputSize) / item.originalSize) * 100);
      const badgeText = diffPercent >= 0 ? `-%${diffPercent}` : `+%${Math.abs(diffPercent)}`;

      return `
        <div class="file-item-card">
          <div class="file-item-left">
            <img src="${item.outputUrl}" alt="${item.outputName}" class="file-thumb" />
            <div class="file-meta">
              <div class="file-name">${item.outputName}</div>
              <div class="file-stats">
                <span>${formatBytes(item.originalSize)} → <strong>${formatBytes(item.outputSize)}</strong></span>
                <span class="saving-tag">${badgeText}</span>
                <span>${item.outputWidth}×${item.outputHeight}px</span>
              </div>
            </div>
          </div>
          <div class="file-item-actions">
            <a href="${item.outputUrl}" download="${item.outputName}" class="dl-btn">İndir</a>
            <button type="button" class="remove-btn" title="Kaldır" onclick="KbReducerTool.removeItem(${idx})">×</button>
          </div>
        </div>
      `;
    }).join('');
  }

  async function handleFiles(fileList) {
    const files = Array.from(fileList).filter(f => f.type.startsWith('image/'));
    if (files.length === 0) return;

    for (const file of files) {
      const { img } = await loadImageFromFile(file);
      const item = {
        img,
        originalName: file.name,
        originalSize: file.size,
        outputBlob: null,
        outputUrl: null,
        outputSize: 0,
        outputWidth: 0,
        outputHeight: 0,
        outputName: ''
      };
      await processSingleItem(item);
      state.items.push(item);
    }

    renderList();
  }

  function setMode(newMode) {
    state.mode = newMode;
    document.getElementById('modeTargetBtn').classList.toggle('active', newMode === 'target');
    document.getElementById('modeQualityBtn').classList.toggle('active', newMode === 'quality');
    document.getElementById('targetModeControls').style.display = newMode === 'target' ? 'block' : 'none';
    document.getElementById('qualityModeControls').style.display = newMode === 'quality' ? 'block' : 'none';
    reprocessAll();
  }

  function setPresetKb(kb, btn) {
    state.targetKb = kb;
    document.getElementById('customTargetKb').value = kb;
    document.getElementById('targetKbBadge').textContent = kb >= 1024 ? `${(kb / 1024).toFixed(0)} MB` : `${kb} KB`;
    document.querySelectorAll('.preset-chip').forEach(c => c.classList.remove('active'));
    if (btn) btn.classList.add('active');
    reprocessAll();
  }

  function onCustomKbInput(val) {
    const parsed = parseInt(val, 10);
    if (!parsed || parsed < 5) return;
    state.targetKb = parsed;
    document.getElementById('targetKbBadge').textContent = parsed >= 1024 ? `${(parsed / 1024).toFixed(1)} MB` : `${parsed} KB`;
    document.querySelectorAll('.preset-chip').forEach(c => {
      c.classList.toggle('active', parseInt(c.dataset.kb, 10) === parsed);
    });
  }

  function onQualitySlider(val) {
    const num = parseInt(val, 10);
    state.quality = num / 100;
    document.getElementById('qualityValueLabel').textContent = `%${num}`;
  }

  async function reprocessAll() {
    if (state.items.length === 0) return;
    for (const item of state.items) {
      await processSingleItem(item);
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

  function downloadAll() {
    state.items.forEach((item, index) => {
      setTimeout(() => {
        const a = document.createElement('a');
        a.href = item.outputUrl;
        a.download = item.outputName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }, index * 180);
    });
  }

  function init() {
    const fileInput = document.getElementById('fileInput');
    const dropzone = document.getElementById('dropzone');
    const qualitySlider = document.getElementById('qualitySlider');
    const customTargetKb = document.getElementById('customTargetKb');

    fileInput.addEventListener('change', (e) => {
      handleFiles(e.target.files);
    });

    qualitySlider.addEventListener('change', () => {
      reprocessAll();
    });

    customTargetKb.addEventListener('change', () => {
      reprocessAll();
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
    setMode,
    setPresetKb,
    onCustomKbInput,
    onQualitySlider,
    reprocessAll,
    removeItem,
    clearAll,
    downloadAll
  };
})();