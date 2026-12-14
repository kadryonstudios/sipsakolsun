const IdPdfTool = (() => {
  const state = {
    front: null,
    back: null,
    layout: 'vertical'
  };

  function readImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => resolve({ img, rotation: 0 });
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderTransformedDataUrl(sideObj, grayscale) {
    const img = sideObj.img;
    const angle = ((sideObj.rotation % 360) + 360) % 360;
    const isSwapped = angle === 90 || angle === 270;

    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;

    const maxEdge = 1600;
    const scale = Math.max(srcW, srcH) > maxEdge ? maxEdge / Math.max(srcW, srcH) : 1;

    const drawW = Math.round(srcW * scale);
    const drawH = Math.round(srcH * scale);

    const canvas = document.createElement('canvas');
    canvas.width = isSwapped ? drawH : drawW;
    canvas.height = isSwapped ? drawW : drawH;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (grayscale) {
      ctx.filter = 'grayscale(100%) contrast(1.12)';
    }

    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);

    return {
      dataUrl: canvas.toDataURL('image/jpeg', 0.9),
      width: canvas.width,
      height: canvas.height
    };
  }

  function updatePreview() {
    const grayscale = document.getElementById('grayscaleCheck').checked;
    const bordered = document.getElementById('borderCheck').checked;
    const frame = document.getElementById('a4PreviewFrame');
    const frontBox = document.getElementById('previewFrontBox');
    const backBox = document.getElementById('previewBackBox');
    const generateBtn = document.getElementById('generatePdfBtn');

    frame.classList.remove('side-by-side', 'real-size');
    if (state.layout === 'horizontal') frame.classList.add('side-by-side');
    if (state.layout === 'realsize') frame.classList.add('real-size');

    frontBox.classList.toggle('bordered', bordered);
    backBox.classList.toggle('bordered', bordered);

    const frontSlot = document.getElementById('frontSlot');
    const backSlot = document.getElementById('backSlot');

    if (state.front) {
      frontSlot.classList.add('has-file');
      const rendered = renderTransformedDataUrl(state.front, false);
      const thumb = document.getElementById('frontThumb');
      thumb.src = rendered.dataUrl;
      thumb.hidden = false;
      frontBox.innerHTML = `<img src="${rendered.dataUrl}" class="${grayscale ? 'grayscale' : ''}" alt="Ön Yüz" />`;
    } else {
      frontSlot.classList.remove('has-file');
      document.getElementById('frontThumb').hidden = true;
      frontBox.textContent = 'Ön Yüz';
    }

    if (state.back) {
      backSlot.classList.add('has-file');
      const rendered = renderTransformedDataUrl(state.back, false);
      const thumb = document.getElementById('backThumb');
      thumb.src = rendered.dataUrl;
      thumb.hidden = false;
      backBox.innerHTML = `<img src="${rendered.dataUrl}" class="${grayscale ? 'grayscale' : ''}" alt="Arka Yüz" />`;
    } else {
      backSlot.classList.remove('has-file');
      document.getElementById('backThumb').hidden = true;
      backBox.textContent = 'Arka Yüz';
    }

    generateBtn.disabled = !(state.front || state.back);
  }

  async function setSideFile(side, file) {
    if (!file || !file.type.startsWith('image/')) return;
    state[side] = await readImageFile(file);
    updatePreview();
  }

  function rotateSide(side) {
    if (!state[side]) return;
    state[side].rotation = (state[side].rotation + 90) % 360;
    updatePreview();
  }

  function clearSide(side) {
    state[side] = null;
    document.getElementById(side === 'front' ? 'frontInput' : 'backInput').value = '';
    updatePreview();
  }

  function swapSides() {
    const temp = state.front;
    state.front = state.back;
    state.back = temp;
    updatePreview();
  }

  function setLayout(layout, btn) {
    state.layout = layout;
    document.querySelectorAll('.layout-pill').forEach(p => p.classList.remove('active'));
    if (btn) btn.classList.add('active');
    updatePreview();
  }

  function fitBox(imgW, imgH, boxW, boxH) {
    const ratio = Math.min(boxW / imgW, boxH / imgH);
    const w = imgW * ratio;
    const h = imgH * ratio;
    return { w, h };
  }

  async function generatePdf() {
    if (!state.front && !state.back) return;

    const btn = document.getElementById('generatePdfBtn');
    const oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'PDF Oluşturuluyor...';

    try {
      const { PDFDocument, rgb } = PDFLib;
      const pdfDoc = await PDFDocument.create();
      const pageW = 595.28;
      const pageH = 841.89;
      const page = pdfDoc.addPage([pageW, pageH]);

      const grayscale = document.getElementById('grayscaleCheck').checked;
      const bordered = document.getElementById('borderCheck').checked;

      const slots = [];
      if (state.layout === 'horizontal') {
        const boxW = 240;
        const boxH = 160;
        const gap = 24;
        const startX = (pageW - (boxW * 2 + gap)) / 2;
        const y = (pageH - boxH) / 2;
        slots.push({ x: startX, y, w: boxW, h: boxH });
        slots.push({ x: startX + boxW + gap, y, w: boxW, h: boxH });
      } else if (state.layout === 'realsize') {
        const boxW = 242.65;
        const boxH = 153.07;
        const gap = 36;
        const x = (pageW - boxW) / 2;
        const totalH = boxH * 2 + gap;
        const topY = pageH - (pageH - totalH) / 2 - boxH;
        slots.push({ x, y: topY, w: boxW, h: boxH });
        slots.push({ x, y: topY - boxH - gap, w: boxW, h: boxH });
      } else {
        const boxW = 360;
        const boxH = 228;
        const gap = 36;
        const x = (pageW - boxW) / 2;
        const totalH = boxH * 2 + gap;
        const topY = pageH - (pageH - totalH) / 2 - boxH;
        slots.push({ x, y: topY, w: boxW, h: boxH });
        slots.push({ x, y: topY - boxH - gap, w: boxW, h: boxH });
      }

      const items = [state.front, state.back];
      for (let i = 0; i < 2; i++) {
        const item = items[i];
        if (!item) continue;

        const rendered = renderTransformedDataUrl(item, grayscale);
        const jpgBytes = await fetch(rendered.dataUrl).then(r => r.arrayBuffer());
        const embeddedImg = await pdfDoc.embedJpg(jpgBytes);

        const slot = slots[i];
        const fitted = fitBox(rendered.width, rendered.height, slot.w, slot.h);
        const drawX = slot.x + (slot.w - fitted.w) / 2;
        const drawY = slot.y + (slot.h - fitted.h) / 2;

        page.drawImage(embeddedImg, {
          x: drawX,
          y: drawY,
          width: fitted.w,
          height: fitted.h
        });

        if (bordered) {
          page.drawRectangle({
            x: drawX,
            y: drawY,
            width: fitted.w,
            height: fitted.h,
            borderColor: rgb(0.25, 0.25, 0.28),
            borderWidth: 0.75
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = 'kimlik-onlu-arkali-sipsak.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } finally {
      btn.textContent = oldText;
      btn.disabled = !(state.front || state.back);
    }
  }

  function bindSlotDrop(slotEl, side) {
    slotEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      slotEl.classList.add('drag-over');
    });

    slotEl.addEventListener('dragleave', () => {
      slotEl.classList.remove('drag-over');
    });

    slotEl.addEventListener('drop', (e) => {
      e.preventDefault();
      slotEl.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        setSideFile(side, e.dataTransfer.files[0]);
      }
    });
  }

  function init() {
    document.getElementById('frontInput').addEventListener('change', (e) => {
      if (e.target.files[0]) setSideFile('front', e.target.files[0]);
    });

    document.getElementById('backInput').addEventListener('change', (e) => {
      if (e.target.files[0]) setSideFile('back', e.target.files[0]);
    });

    bindSlotDrop(document.getElementById('frontSlot'), 'front');
    bindSlotDrop(document.getElementById('backSlot'), 'back');
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    rotateSide,
    clearSide,
    swapSides,
    setLayout,
    updatePreview,
    generatePdf
  };
})();