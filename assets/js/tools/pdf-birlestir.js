const PdfMergeTool = (() => {
  const state = {
    items: [],
    dragIndex: null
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

  function imageToPngBytes(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          canvas.toBlob(async (blob) => {
            if (!blob) return reject(new Error('Canvas error'));
            const buf = await blob.arrayBuffer();
            resolve({ bytes: buf, width: canvas.width, height: canvas.height });
          }, 'image/png');
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handleFiles(fileList) {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    showStatus('Dosyalar okunuyor...');
    const { PDFDocument } = PDFLib;

    for (const file of files) {
      try {
        if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
          const arrayBuffer = await file.arrayBuffer();
          const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: false });
          const pageCount = pdfDoc.getPageCount();

          state.items.push({
            kind: 'pdf',
            name: file.name,
            size: file.size,
            pageCount,
            buffer: arrayBuffer
          });
        } else if (file.type.startsWith('image/')) {
          const imgData = await imageToPngBytes(file);
          state.items.push({
            kind: 'image',
            name: file.name,
            size: file.size,
            pageCount: 1,
            pngBytes: imgData.bytes,
            width: imgData.width,
            height: imgData.height
          });
        }
      } catch {
        showStatus(`"${file.name}" okunamadı (şifreli veya bozuk PDF olabilir).`);
      }
    }

    setTimeout(() => showStatus(''), 2000);
    renderList();
  }

  function renderList() {
    const listEl = document.getElementById('pdfQueueList');
    const toolbarEl = document.getElementById('listToolbar');
    const filesCountEl = document.getElementById('totalFilesCount');
    const pagesCountEl = document.getElementById('totalPagesCount');
    const mergeBtn = document.getElementById('mergeBtn');

    const totalFiles = state.items.length;
    const totalPages = state.items.reduce((acc, item) => acc + item.pageCount, 0);

    filesCountEl.textContent = totalFiles;
    pagesCountEl.textContent = totalPages;
    mergeBtn.disabled = totalFiles < 1;
    toolbarEl.style.display = totalFiles > 0 ? 'flex' : 'none';

    if (totalFiles === 0) {
      listEl.innerHTML = '';
      return;
    }

    listEl.innerHTML = state.items.map((item, idx) => `
      <div class="pdf-row-card" draggable="true" data-index="${idx}">
        <div class="pdf-row-left">
          <span class="order-badge">${idx + 1}</span>
          <span class="doc-type-icon">${item.kind === 'pdf' ? 'PDF' : 'IMG'}</span>
          <div class="doc-meta">
            <div class="doc-title">${item.name}</div>
            <div class="doc-sub">${item.pageCount} sayfa • ${formatBytes(item.size)}</div>
          </div>
        </div>
        <div class="pdf-row-actions">
          <button type="button" class="step-move-btn" title="Yukarı Taşı" ${idx === 0 ? 'disabled' : ''} onclick="PdfMergeTool.moveItem(${idx}, -1)">↑</button>
          <button type="button" class="step-move-btn" title="Aşağı Taşı" ${idx === totalFiles - 1 ? 'disabled' : ''} onclick="PdfMergeTool.moveItem(${idx}, 1)">↓</button>
          <button type="button" class="remove-btn" title="Kaldır" onclick="PdfMergeTool.removeItem(${idx})">×</button>
        </div>
      </div>
    `).join('');

    bindDragReorder();
  }

  function bindDragReorder() {
    const rows = document.querySelectorAll('.pdf-row-card');
    rows.forEach((row) => {
      row.addEventListener('dragstart', (e) => {
        state.dragIndex = parseInt(row.dataset.index, 10);
        row.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
      });

      row.addEventListener('dragend', () => {
        row.classList.remove('dragging');
        state.dragIndex = null;
      });

      row.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      });

      row.addEventListener('drop', (e) => {
        e.preventDefault();
        const targetIndex = parseInt(row.dataset.index, 10);
        if (state.dragIndex === null || state.dragIndex === targetIndex) return;
        const moved = state.items.splice(state.dragIndex, 1)[0];
        state.items.splice(targetIndex, 0, moved);
        renderList();
      });
    });
  }

  function moveItem(index, delta) {
    const newIndex = index + delta;
    if (newIndex < 0 || newIndex >= state.items.length) return;
    const temp = state.items[index];
    state.items[index] = state.items[newIndex];
    state.items[newIndex] = temp;
    renderList();
  }

  function sortAlphabetically() {
    state.items.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
    renderList();
  }

  function removeItem(index) {
    state.items.splice(index, 1);
    renderList();
  }

  function clearAll() {
    state.items = [];
    document.getElementById('pdfInput').value = '';
    renderList();
  }

  async function mergeAndDownload() {
    if (state.items.length === 0) return;

    const btn = document.getElementById('mergeBtn');
    const oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'PDF Birleştiriliyor...';

    try {
      const { PDFDocument, StandardFonts, rgb } = PDFLib;
      const mergedPdf = await PDFDocument.create();

      for (const item of state.items) {
        if (item.kind === 'pdf') {
          const srcDoc = await PDFDocument.load(item.buffer);
          const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
          copiedPages.forEach((p) => mergedPdf.addPage(p));
        } else if (item.kind === 'image') {
          const embeddedImg = await mergedPdf.embedPng(item.pngBytes);
          const pageW = 595.28;
          const pageH = 841.89;
          const margin = 36;
          const maxW = pageW - margin * 2;
          const maxH = pageH - margin * 2;
          const ratio = Math.min(maxW / item.width, maxH / item.height);
          const drawW = item.width * ratio;
          const drawH = item.height * ratio;

          const page = mergedPdf.addPage([pageW, pageH]);
          page.drawImage(embeddedImg, {
            x: (pageW - drawW) / 2,
            y: (pageH - drawH) / 2,
            width: drawW,
            height: drawH
          });
        }
      }

      if (document.getElementById('addPageNumbers').checked) {
        const font = await mergedPdf.embedFont(StandardFonts.Helvetica);
        const pages = mergedPdf.getPages();
        const total = pages.length;
        pages.forEach((p, idx) => {
          const { width } = p.getSize();
          const label = `${idx + 1} / ${total}`;
          p.drawText(label, {
            x: width - 58,
            y: 22,
            size: 9.5,
            font,
            color: rgb(0.35, 0.35, 0.38)
          });
        });
      }

      const rawName = document.getElementById('mergedFileName').value.trim() || 'birlestirilmis-belge';
      const safeName = rawName.toLowerCase().endsWith('.pdf') ? rawName : `${rawName}.pdf`;

      const mergedBytes = await mergedPdf.save();
      const blob = new Blob([mergedBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = safeName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } finally {
      btn.textContent = oldText;
      btn.disabled = state.items.length === 0;
    }
  }

  function init() {
    const fileInput = document.getElementById('pdfInput');
    const dropzone = document.getElementById('dropzone');

    fileInput.addEventListener('change', (e) => {
      handleFiles(e.target.files);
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
    moveItem,
    sortAlphabetically,
    removeItem,
    clearAll,
    mergeAndDownload
  };
})();