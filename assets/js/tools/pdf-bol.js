const PdfSplitTool = (() => {
  const state = {
    mode: 'extract',
    fileName: '',
    pdfBuffer: null,
    totalPages: 0,
    selectedPages: new Set()
  };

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

  function formatRangeString(pageSet) {
    const sorted = Array.from(pageSet).sort((a, b) => a - b);
    if (sorted.length === 0) return '';

    const parts = [];
    let start = sorted[0];
    let end = sorted[0];

    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] === end + 1) {
        end = sorted[i];
      } else {
        parts.push(start === end ? `${start}` : `${start}-${end}`);
        start = sorted[i];
        end = sorted[i];
      }
    }
    parts.push(start === end ? `${start}` : `${start}-${end}`);
    return parts.join(', ');
  }

  function parseRangeString(text, maxPage) {
    const result = new Set();
    const tokens = text.split(',');

    for (const raw of tokens) {
      const token = raw.trim();
      if (!token) continue;

      if (token.includes('-')) {
        const bounds = token.split('-').map(s => parseInt(s.trim(), 10));
        if (bounds.length === 2 && !isNaN(bounds[0]) && !isNaN(bounds[1])) {
          const from = Math.max(1, Math.min(bounds[0], bounds[1]));
          const to = Math.min(maxPage, Math.max(bounds[0], bounds[1]));
          for (let p = from; p <= to; p++) {
            result.add(p);
          }
        }
      } else {
        const num = parseInt(token, 10);
        if (!isNaN(num) && num >= 1 && num <= maxPage) {
          result.add(num);
        }
      }
    }

    return result;
  }

  function syncUiState(updateInputText = true) {
    const metaEl = document.getElementById('loadedDocMeta');
    const actionBtn = document.getElementById('splitActionBtn');
    const rangeInput = document.getElementById('pageRangeInput');

    metaEl.textContent = `${state.totalPages} sayfa • ${state.selectedPages.size} sayfa seçili`;

    if (updateInputText) {
      rangeInput.value = formatRangeString(state.selectedPages);
    }

    document.querySelectorAll('.page-tile').forEach((tile) => {
      const pageNum = parseInt(tile.dataset.page, 10);
      tile.classList.toggle('selected', state.selectedPages.has(pageNum));
    });

    if (state.totalPages === 0) {
      actionBtn.disabled = true;
    } else if (state.mode === 'chunk') {
      actionBtn.disabled = false;
    } else {
      actionBtn.disabled = state.selectedPages.size === 0;
    }
  }

  function renderPagesGrid() {
    const grid = document.getElementById('pagesGrid');
    const tiles = [];

    for (let p = 1; p <= state.totalPages; p++) {
      const isSelected = state.selectedPages.has(p);
      tiles.push(`
        <div class="page-tile ${isSelected ? 'selected' : ''}" data-page="${p}" onclick="PdfSplitTool.togglePage(${p})">
          <div class="page-sheet-mock">${p}</div>
          <span class="page-tile-label">Sayfa ${p}</span>
        </div>
      `);
    }

    grid.innerHTML = tiles.join('');
    syncUiState(true);
  }

  async function loadPdfFile(file) {
    if (!file || (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf'))) {
      showStatus('Lütfen geçerli bir PDF dosyası seçin.');
      return;
    }

    try {
      showStatus('PDF sayfaları analiz ediliyor...');
      const buffer = await file.arrayBuffer();
      const { PDFDocument } = PDFLib;
      const doc = await PDFDocument.load(buffer);

      state.fileName = file.name.replace(/\.pdf$/i, '');
      state.pdfBuffer = buffer;
      state.totalPages = doc.getPageCount();
      state.selectedPages = new Set([1]);

      document.getElementById('loadedDocName').textContent = file.name;
      document.getElementById('dropzone').style.display = 'none';
      document.getElementById('docWorkspace').style.display = 'block';

      showStatus('');
      renderPagesGrid();
    } catch {
      showStatus('PDF dosyası okunamadı. Şifreli veya hasarlı olabilir.');
    }
  }

  function togglePage(pageNum) {
    if (state.selectedPages.has(pageNum)) {
      state.selectedPages.delete(pageNum);
    } else {
      state.selectedPages.add(pageNum);
    }
    syncUiState(true);
  }

  function onRangeTextInput(text) {
    if (state.totalPages === 0) return;
    state.selectedPages = parseRangeString(text, state.totalPages);
    syncUiState(false);
  }

  function selectAll() {
    state.selectedPages.clear();
    for (let p = 1; p <= state.totalPages; p++) state.selectedPages.add(p);
    syncUiState(true);
  }

  function selectOdd() {
    state.selectedPages.clear();
    for (let p = 1; p <= state.totalPages; p += 2) state.selectedPages.add(p);
    syncUiState(true);
  }

  function selectEven() {
    state.selectedPages.clear();
    for (let p = 2; p <= state.totalPages; p += 2) state.selectedPages.add(p);
    syncUiState(true);
  }

  function deselectAll() {
    state.selectedPages.clear();
    syncUiState(true);
  }

  function setMode(newMode, btn) {
    state.mode = newMode;
    document.querySelectorAll('.split-mode-card').forEach(c => c.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const isChunk = newMode === 'chunk';
    document.getElementById('rangeInputGroup').style.display = isChunk ? 'none' : 'block';
    document.getElementById('quickSelectBar').style.display = isChunk ? 'none' : 'flex';
    document.getElementById('chunkInputGroup').style.display = isChunk ? 'block' : 'none';

    if (newMode === 'burst' && state.selectedPages.size <= 1 && state.totalPages > 1) {
      selectAll();
    } else {
      syncUiState(false);
    }
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  async function executeSplit() {
    if (!state.pdfBuffer || state.totalPages === 0) return;

    const btn = document.getElementById('splitActionBtn');
    const oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'İşleniyor...';

    try {
      const { PDFDocument } = PDFLib;
      const srcDoc = await PDFDocument.load(state.pdfBuffer);

      if (state.mode === 'extract') {
        const sortedPages = Array.from(state.selectedPages).sort((a, b) => a - b);
        if (sortedPages.length === 0) return;

        const outDoc = await PDFDocument.create();
        const indices = sortedPages.map(p => p - 1);
        const copied = await outDoc.copyPages(srcDoc, indices);
        copied.forEach(page => outDoc.addPage(page));

        const pdfBytes = await outDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        triggerDownload(blob, `${state.fileName}-ayrilmis.pdf`);
      } else if (state.mode === 'burst') {
        const targetPages = state.selectedPages.size > 0
          ? Array.from(state.selectedPages).sort((a, b) => a - b)
          : Array.from({ length: state.totalPages }, (_, i) => i + 1);

        const zip = new JSZip();
        for (const p of targetPages) {
          const singleDoc = await PDFDocument.create();
          const [copiedPage] = await singleDoc.copyPages(srcDoc, [p - 1]);
          singleDoc.addPage(copiedPage);
          const bytes = await singleDoc.save();
          zip.file(`${state.fileName}-sayfa-${String(p).padStart(2, '0')}.pdf`, bytes);
        }

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        triggerDownload(zipBlob, `${state.fileName}-sayfalar.zip`);
      } else if (state.mode === 'chunk') {
        const chunkSize = Math.max(1, parseInt(document.getElementById('chunkSizeInput').value, 10) || 2);
        const zip = new JSZip();
        let partNum = 1;

        for (let start = 0; start < state.totalPages; start += chunkSize) {
          const end = Math.min(start + chunkSize, state.totalPages);
          const indices = [];
          for (let i = start; i < end; i++) indices.push(i);

          const chunkDoc = await PDFDocument.create();
          const copied = await chunkDoc.copyPages(srcDoc, indices);
          copied.forEach(page => chunkDoc.addPage(page));

          const bytes = await chunkDoc.save();
          zip.file(`${state.fileName}-bolum-${partNum}.pdf`, bytes);
          partNum++;
        }

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        triggerDownload(zipBlob, `${state.fileName}-bolumler.zip`);
      }
    } finally {
      btn.textContent = oldText;
      syncUiState(false);
    }
  }

  function resetDoc() {
    state.fileName = '';
    state.pdfBuffer = null;
    state.totalPages = 0;
    state.selectedPages.clear();
    document.getElementById('pdfInput').value = '';
    document.getElementById('pagesGrid').innerHTML = '';
    document.getElementById('docWorkspace').style.display = 'none';
    document.getElementById('dropzone').style.display = 'block';
    document.getElementById('splitActionBtn').disabled = true;
  }

  function init() {
    const fileInput = document.getElementById('pdfInput');
    const dropzone = document.getElementById('dropzone');

    fileInput.addEventListener('change', (e) => {
      if (e.target.files[0]) loadPdfFile(e.target.files[0]);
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
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        loadPdfFile(e.dataTransfer.files[0]);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    setMode,
    togglePage,
    onRangeTextInput,
    selectAll,
    selectOdd,
    selectEven,
    deselectAll,
    executeSplit,
    resetDoc
  };
})();