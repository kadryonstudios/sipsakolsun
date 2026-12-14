const PasswordGenTool = (() => {
  const CHARSETS = {
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?/~'
  };

  const AMBIGUOUS_REGEX = /[0Oo1lI]/g;

  const WORD_BANK = [
    'bulut', 'deniz', 'kaya', 'orman', 'nehir', 'kartal', 'yildiz', 'gunes',
    'ruzgar', 'toprak', 'demir', 'celik', 'zumrut', 'yakut', 'kehribar', 'mercan',
    'firtina', 'simsek', 'dalga', 'liman', 'pusula', 'yelken', 'kuzey', 'guney',
    'atlas', 'gezegen', 'yoringe', 'kuvars', 'kristal', 'sancak', 'kale', 'kopru',
    'vadi', 'yayla', 'zirve', 'selale', 'pinar', 'cinar', 'sedir', 'ardic',
    'zeytin', 'defne', 'kekik', 'safran', 'tarcin', 'kahve', 'mavi', 'kizil',
    'gumus', 'altin', 'bakir', 'titanyum', 'karbon', 'kuantum', 'foton', 'prizma',
    'lazer', 'radar', 'uydu', 'roket', 'kapsul', 'motor', 'turbin', 'dinamo',
    'kalkan', 'migfer', 'okyanus', 'meridyen', 'ekvator', 'kutup', 'buzul', 'volkan'
  ];

  const state = {
    mode: 'random',
    currentPassword: '',
    bulkList: []
  };

  function cryptoRandomInt(maxExclusive) {
    if (maxExclusive <= 1) return 0;
    const array = new Uint32Array(1);
    const limit = Math.floor(0xffffffff / maxExclusive) * maxExclusive;
    let rand;
    do {
      window.crypto.getRandomValues(array);
      rand = array[0];
    } while (rand >= limit);
    return rand % maxExclusive;
  }

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = cryptoRandomInt(i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function generateRandomPassword() {
    const length = parseInt(document.getElementById('passLengthSlider').value, 10) || 18;
    const noAmbiguous = document.getElementById('chkNoAmbiguous').checked;

    const activePools = [];
    if (document.getElementById('chkUpper').checked) activePools.push(CHARSETS.upper);
    if (document.getElementById('chkLower').checked) activePools.push(CHARSETS.lower);
    if (document.getElementById('chkNumbers').checked) activePools.push(CHARSETS.numbers);
    if (document.getElementById('chkSymbols').checked) activePools.push(CHARSETS.symbols);

    const filteredPools = activePools.map(pool => {
      const cleaned = noAmbiguous ? pool.replace(AMBIGUOUS_REGEX, '') : pool;
      return cleaned.length > 0 ? cleaned : pool;
    });

    const combinedPool = filteredPools.join('');
    const chars = [];

    for (let i = 0; i < filteredPools.length && i < length; i++) {
      const pool = filteredPools[i];
      chars.push(pool[cryptoRandomInt(pool.length)]);
    }

    while (chars.length < length) {
      chars.push(combinedPool[cryptoRandomInt(combinedPool.length)]);
    }

    return {
      value: shuffleArray(chars).join(''),
      poolSize: combinedPool.length
    };
  }

  function generatePassphrase() {
    const count = parseInt(document.getElementById('wordCountSlider').value, 10) || 4;
    const sep = document.getElementById('wordSeparator').value;
    const capitalize = document.getElementById('chkCapitalizeWords').checked;
    const addNum = document.getElementById('chkIncludeWordNum').checked;

    const chosen = [];
    for (let i = 0; i < count; i++) {
      let word = WORD_BANK[cryptoRandomInt(WORD_BANK.length)];
      if (capitalize) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
      }
      chosen.push(word);
    }

    let phrase = chosen.join(sep);
    if (addNum) {
      const num = 10 + cryptoRandomInt(90);
      phrase += `${sep}${num}`;
    }

    const entropyBits = Math.round(count * Math.log2(WORD_BANK.length) + (addNum ? 6.5 : 0));
    return {
      value: phrase,
      customEntropy: entropyBits
    };
  }

  function generatePinOrHex() {
    const subType = document.getElementById('tokenSubType').value;
    const len = parseInt(document.getElementById('pinLenSlider').value, 10) || 6;
    const pool = subType === 'hex' ? '0123456789abcdef' : '0123456789';

    let out = '';
    for (let i = 0; i < len; i++) {
      out += pool[cryptoRandomInt(pool.length)];
    }

    return {
      value: out,
      poolSize: pool.length
    };
  }

  function createSingleEntry() {
    if (state.mode === 'passphrase') return generatePassphrase();
    if (state.mode === 'pin') return generatePinOrHex();
    return generateRandomPassword();
  }

  function formatCrackDuration(entropyBits) {
    const guessesPerSecond = 1e11;
    const seconds = Math.pow(2, entropyBits) / guessesPerSecond;

    if (seconds < 1) return 'Anında (< 1 sn)';
    if (seconds < 60) return `${Math.round(seconds)} saniye`;
    const minutes = seconds / 60;
    if (minutes < 60) return `${Math.round(minutes)} dakika`;
    const hours = minutes / 60;
    if (hours < 24) return `${Math.round(hours)} saat`;
    const days = hours / 24;
    if (days < 365) return `${Math.round(days)} gün`;
    const years = days / 365.25;
    if (years < 1000) return `${Math.round(years)} yıl`;
    if (years < 1e6) return `${Math.round(years / 1000)} bin yıl`;
    if (years < 1e9) return `${Math.round(years / 1e6)} milyon yıl`;
    return 'Milyarlarca yıl';
  }

  function highlightPasswordHtml(pass) {
    return pass.split('').map((ch) => {
      if (/\d/.test(ch)) return `<span class="tok-num">${ch}</span>`;
      if (/[^a-zA-Z0-9\s]/.test(ch)) return `<span class="tok-sym">${ch}</span>`;
      return ch;
    }).join('');
  }

  function updateStrengthUi(entry) {
    const entropy = entry.customEntropy
      ? entry.customEntropy
      : Math.round(entry.value.length * Math.log2(Math.max(2, entry.poolSize)));

    const fillEl = document.getElementById('strengthBarFill');
    const labelEl = document.getElementById('strengthLabelText');
    const bitsEl = document.getElementById('entropyBitsChip');
    const crackEl = document.getElementById('crackTimeChip');

    bitsEl.textContent = `Entropi: ${entropy} bit`;
    crackEl.textContent = `Tahmini Kırılma: ${formatCrackDuration(entropy)}`;

    if (entropy < 40) {
      fillEl.style.width = '25%';
      fillEl.style.background = '#d91a2a';
      labelEl.style.color = '#d91a2a';
      labelEl.textContent = 'Zayıf (Daha uzun tercih edin)';
    } else if (entropy < 65) {
      fillEl.style.width = '55%';
      fillEl.style.background = '#f59e0b';
      labelEl.style.color = '#d97706';
      labelEl.textContent = 'Orta Seviye';
    } else if (entropy < 95) {
      fillEl.style.width = '82%';
      fillEl.style.background = '#10b981';
      labelEl.style.color = '#059669';
      labelEl.textContent = 'Güçlü';
    } else {
      fillEl.style.width = '100%';
      fillEl.style.background = '#16a34a';
      labelEl.style.color = '#15803d';
      labelEl.textContent = 'Çok Güçlü (Kırılması İmkansız)';
    }
  }

  function renderBulkList() {
    const container = document.getElementById('bulkPasswordList');
    container.innerHTML = state.bulkList.map((pwd, idx) => `
      <div class="bulk-item">
        <span class="bulk-pass-code">${pwd}</span>
        <button type="button" class="bulk-copy-btn" onclick="PasswordGenTool.copyBulkItem(${idx}, this)">Kopyala</button>
      </div>
    `).join('');
  }

  function generate() {
    const mainEntry = createSingleEntry();
    state.currentPassword = mainEntry.value;

    document.getElementById('mainPasswordDisplay').innerHTML = highlightPasswordHtml(mainEntry.value);
    updateStrengthUi(mainEntry);

    state.bulkList = [];
    for (let i = 0; i < 8; i++) {
      state.bulkList.push(createSingleEntry().value);
    }
    renderBulkList();
  }

  function setMode(newMode, btn) {
    state.mode = newMode;
    document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');

    document.querySelectorAll('.mode-panel').forEach(p => {
      p.style.display = 'none';
    });
    const target = document.getElementById(`panel-${newMode}`);
    if (target) target.style.display = 'block';

    generate();
  }

  function onLengthChange(val) {
    document.getElementById('lenValLabel').textContent = `${val} karakter`;
    generate();
  }

  function setPresetLength(len) {
    const slider = document.getElementById('passLengthSlider');
    slider.value = len;
    onLengthChange(len);
  }

  function ensureOneChecked(checkbox) {
    const ids = ['chkUpper', 'chkLower', 'chkNumbers', 'chkSymbols'];
    const anyChecked = ids.some(id => document.getElementById(id).checked);
    if (!anyChecked) {
      checkbox.checked = true;
    }
    generate();
  }

  function onWordCountChange(val) {
    document.getElementById('wordCountLabel').textContent = `${val} kelime`;
    generate();
  }

  function onTokenTypeChange() {
    const subType = document.getElementById('tokenSubType').value;
    const slider = document.getElementById('pinLenSlider');
    if (subType === 'hex') {
      slider.value = 32;
      document.getElementById('pinLenLabel').textContent = '32 karakter';
    } else {
      slider.value = 6;
      document.getElementById('pinLenLabel').textContent = '6 hane';
    }
    generate();
  }

  function onPinLenChange(val) {
    const subType = document.getElementById('tokenSubType').value;
    document.getElementById('pinLenLabel').textContent = subType === 'hex' ? `${val} karakter` : `${val} hane`;
    generate();
  }

  function copyMain() {
    if (!state.currentPassword) return;
    navigator.clipboard.writeText(state.currentPassword);
    const btn = document.getElementById('mainCopyBtn');
    btn.textContent = 'Kopyalandı ✓';
    setTimeout(() => {
      btn.textContent = 'Kopyala';
    }, 1500);
  }

  function copyBulkItem(idx, btn) {
    const pwd = state.bulkList[idx];
    if (!pwd) return;
    navigator.clipboard.writeText(pwd);
    btn.textContent = 'Kopyalandı';
    setTimeout(() => {
      btn.textContent = 'Kopyala';
    }, 1300);
  }

  function copyAllBulk() {
    if (state.bulkList.length === 0) return;
    navigator.clipboard.writeText(state.bulkList.join('\n'));
    const btn = document.getElementById('copyAllBulkBtn');
    const orig = btn.textContent;
    btn.textContent = 'Tümü Kopyalandı ✓';
    setTimeout(() => {
      btn.textContent = orig;
    }, 1500);
  }

  document.addEventListener('DOMContentLoaded', generate);

  return {
    generate,
    setMode,
    onLengthChange,
    setPresetLength,
    ensureOneChecked,
    onWordCountChange,
    onTokenTypeChange,
    onPinLenChange,
    copyMain,
    copyBulkItem,
    copyAllBulk
  };
})();