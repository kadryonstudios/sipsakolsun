const IbanTool = (() => {
  const TR_BANKS = {
    '00001': 'T.C. Merkez Bankası',
    '00004': 'İller Bankası',
    '00010': 'T.C. Ziraat Bankası',
    '00012': 'Türkiye Halk Bankası (Halkbank)',
    '00015': 'Türkiye Vakıflar Bankası (VakıfBank)',
    '00017': 'Türkiye Kalkınma ve Yatırım Bankası',
    '00029': 'Birleşik Fon Bankası',
    '00032': 'Türk Ekonomi Bankası (TEB)',
    '00046': 'Akbank',
    '00059': 'Şekerbank',
    '00062': 'Türkiye Garanti Bankası (Garanti BBVA)',
    '00064': 'Türkiye İş Bankası',
    '00067': 'Yapı ve Kredi Bankası (Yapı Kredi)',
    '00071': 'Fortis Bank (TEB Bünyesi)',
    '00091': 'Arap Türk Bankası',
    '00092': 'Citibank',
    '00096': 'Turkish Bank',
    '00099': 'ING Bank Türkiye',
    '00103': 'Fibabanka',
    '00108': 'Turkland Bank (T-Bank)',
    '00109': 'ICBC Turkey Bank',
    '00111': 'QNB Finansbank / QNB Bank',
    '00115': 'Deutsche Bank',
    '00123': 'HSBC Bank',
    '00124': 'Alternatif Bank (ABank)',
    '00125': 'Burgan Bank',
    '00134': 'DenizBank',
    '00135': 'Anadolubank',
    '00137': 'Rabobank',
    '00138': 'Diler Yatırım Bankası',
    '00139': 'GSD Yatırım Bankası',
    '00141': 'Nurol Yatırım Bankası',
    '00142': 'BankPozitif',
    '00143': 'Aktif Yatırım Bankası (Aktif Bank / N Kolay)',
    '00146': 'Odea Bank (Odeabank)',
    '00147': 'Bank of Tokyo-Mitsubishi UFJ Turkey (MUFG)',
    '00148': 'Intesa Sanpaolo',
    '00149': 'Merrill Lynch Yatırım Bank',
    '00150': 'Bank of China Turkey',
    '00152': 'Enpara Bank A.Ş.',
    '00154': 'Hayat Finans Katılım Bankası',
    '00155': 'T.O.M. Katılım Bankası (Hadi)',
    '00156': 'Colendi Bank',
    '00157': 'Ziraat Dinamik Banka',
    '00203': 'Albaraka Türk Katılım Bankası',
    '00205': 'Kuveyt Türk Katılım Bankası',
    '00206': 'Türkiye Finans Katılım Bankası',
    '00209': 'Ziraat Katılım Bankası',
    '00210': 'Vakıf Katılım Bankası',
    '00211': 'Türkiye Emlak Katılım Bankası',
    '00212': 'Dünya Katılım Bankası',
    '00806': 'Merkezi Kayıt Kuruluşu (MKK)',
    '00807': 'Posta ve Telgraf Teşkilatı (PTTBank)',
    '00825': 'Papara Elektronik Para A.Ş.',
    '00829': 'Paycell (Turkcell Ödeme)',
    '00836': 'İyzico Ödeme Hizmetleri',
    '00846': 'Sipay Elektronik Para',
    '00851': 'Tosla (Aköde Elektronik Para)',
    '00855': 'Fups (Lydians Elektronik Para)',
    '00877': 'Uption (UPT Ödeme Hizmetleri)'
  };

  const COUNTRY_LENGTHS = {
    TR: 26,
    DE: 22,
    NL: 18,
    GB: 22,
    FR: 27,
    ES: 24,
    IT: 27,
    BE: 16,
    AT: 20,
    CH: 21,
    AZ: 28,
    CY: 28
  };

  let currentCleanIban = '';
  let currentAccountPart = '';

  function cleanIban(raw) {
    return raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  }

  function formatSpaced(iban) {
    return iban.replace(/(.{4})/g, '$1 ').trim();
  }

  function mod97Check(iban) {
    if (iban.length < 5) return false;
    const rearranged = iban.slice(4) + iban.slice(0, 4);
    let numericStr = '';

    for (let i = 0; i < rearranged.length; i++) {
      const code = rearranged.charCodeAt(i);
      if (code >= 48 && code <= 57) {
        numericStr += rearranged[i];
      } else if (code >= 65 && code <= 90) {
        numericStr += String(code - 55);
      } else {
        return false;
      }
    }

    let remainder = 0;
    for (let i = 0; i < numericStr.length; i++) {
      remainder = (remainder * 10 + parseInt(numericStr[i], 10)) % 97;
    }

    return remainder === 1;
  }

  function analyzeIban(clean) {
    if (!clean) {
      return { state: 'empty' };
    }

    const country = clean.slice(0, 2);
    if (!/^[A-Z]{2}$/.test(country)) {
      return {
        state: 'invalid',
        title: 'Geçersiz Ülke Kodu',
        desc: 'IBAN numarası mutlaka 2 harfli ülke kodu (örneğin TR) ile başlamalıdır.'
      };
    }

    const expectedLen = COUNTRY_LENGTHS[country] || (country === 'TR' ? 26 : null);

    if (country === 'TR' && clean.length !== 26) {
      return {
        state: 'invalid',
        title: `Eksik veya Fazla Karakter (${clean.length} / 26)`,
        desc: clean.length < 26
          ? `Türkiye IBAN numarası 26 hane olmalıdır. Şu an ${26 - clean.length} karakter eksik.`
          : `Türkiye IBAN numarası 26 haneyi geçemez. Şu an ${clean.length - 26} karakter fazla.`
      };
    }

    if (expectedLen && clean.length !== expectedLen) {
      return {
        state: 'invalid',
        title: `Geçersiz Uzunluk (${clean.length} / ${expectedLen})`,
        desc: `${country} ülke koduna sahip IBAN numarası tam olarak ${expectedLen} karakter olmalıdır.`
      };
    }

    if (country === 'TR' && !/^TR\d{24}$/.test(clean)) {
      return {
        state: 'invalid',
        title: 'Geçersiz Karakter Formatı',
        desc: 'TR ülke kodundan sonraki 24 hanenin tamamı rakamlardan oluşmalıdır.'
      };
    }

    if (!mod97Check(clean)) {
      return {
        state: 'invalid',
        title: 'Hatalı IBAN (Mod-97 Kontrolü Başarısız)',
        desc: 'IBAN içindeki rakamlardan en az biri yanlış yazılmış veya yer değiştirmiş. Lütfen numarayı tekrar kontrol edin.'
      };
    }

    if (country === 'TR') {
      const checkDigits = clean.slice(2, 4);
      const bankCode = clean.slice(4, 9);
      const accountNo = clean.slice(10, 26);
      const bankName = TR_BANKS[bankCode] || `Tanımlanmamış Banka / Kuruluş (Kod: ${bankCode})`;

      return {
        state: 'valid',
        isTr: true,
        title: 'Geçerli Türkiye (TR) IBAN Numarası',
        desc: 'ISO 13616 Mod-97 kontrol basamağı doğrulaması başarıyla geçti.',
        country,
        checkDigits,
        bankCode,
        accountNo,
        bankName
      };
    }

    return {
      state: 'valid',
      isTr: false,
      title: `Geçerli Uluslararası (${country}) IBAN Numarası`,
      desc: 'ISO 13616 Mod-97 uluslararası doğrulama kontrolü başarıyla geçti.',
      country,
      checkDigits: clean.slice(2, 4),
      bankCode: clean.slice(4, 9),
      accountNo: clean.slice(9),
      bankName: `Uluslararası Banka Hesabı (${country})`
    };
  }

  function onInput(rawVal) {
    const clean = cleanIban(rawVal);
    currentCleanIban = clean;

    const inputEl = document.getElementById('ibanInputField');
    const counterEl = document.getElementById('charCounterPill');
    const resultBox = document.getElementById('resultBox');
    const validSection = document.getElementById('validDetailsSection');

    inputEl.value = formatSpaced(clean);

    const targetLen = clean.startsWith('TR') || clean.length === 0 ? 26 : (COUNTRY_LENGTHS[clean.slice(0, 2)] || clean.length);
    counterEl.textContent = `${clean.length} / ${targetLen} karakter`;

    inputEl.classList.remove('is-valid', 'is-invalid');
    resultBox.classList.remove('valid-box', 'invalid-box');

    if (!clean) {
      resultBox.style.display = 'none';
      return;
    }

    const analysis = analyzeIban(clean);
    resultBox.style.display = 'block';

    if (analysis.state === 'valid') {
      inputEl.classList.add('is-valid');
      resultBox.classList.add('valid-box');
      document.getElementById('statusIcon').textContent = '✓';
      document.getElementById('statusTitle').textContent = analysis.title;
      document.getElementById('statusDesc').textContent = analysis.desc;

      validSection.style.display = 'block';
      document.getElementById('detectedBankName').textContent = analysis.bankName;
      document.getElementById('detectedEftTag').textContent = `EFT Kodu: ${analysis.bankCode}`;
      document.getElementById('partCountry').textContent = analysis.country;
      document.getElementById('partCheck').textContent = analysis.checkDigits;
      document.getElementById('partBankCode').textContent = analysis.bankCode;
      document.getElementById('partAccount').textContent = analysis.accountNo;
      currentAccountPart = analysis.accountNo;
    } else {
      inputEl.classList.add('is-invalid');
      resultBox.classList.add('invalid-box');
      document.getElementById('statusIcon').textContent = '!';
      document.getElementById('statusTitle').textContent = analysis.title;
      document.getElementById('statusDesc').textContent = analysis.desc;
      validSection.style.display = 'none';
      currentAccountPart = '';
    }
  }

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) onInput(text);
    } catch {
      document.getElementById('ibanInputField').focus();
    }
  }

  function fillSample() {
    const samples = [
      'TR330006100519786457841326',
      'TR120001000001123456785001',
      'TR560006200000100006299999'
    ];
    const base = '0006200000100006298765';
    const numeric = `${base}292700`;
    let rem = 0;
    for (let i = 0; i < numeric.length; i++) {
      rem = (rem * 10 + parseInt(numeric[i], 10)) % 97;
    }
    const check = String(98 - rem).padStart(2, '0');
    const validSample = `TR${check}${base}`;
    onInput(samples[0] && validSample);
  }

  function clearInput() {
    onInput('');
    document.getElementById('ibanInputField').focus();
  }

  function flashButtonLabel(btnId, tempText) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    const orig = btn.textContent;
    btn.textContent = tempText;
    setTimeout(() => {
      btn.textContent = orig;
    }, 1500);
  }

  function copyIban(spaced) {
    if (!currentCleanIban) return;
    const text = spaced ? formatSpaced(currentCleanIban) : currentCleanIban;
    navigator.clipboard.writeText(text);
    flashButtonLabel(spaced ? 'copySpacedBtn' : 'copyCompactBtn', 'Kopyalandı ✓');
  }

  function copyAccountOnly() {
    if (!currentAccountPart) return;
    navigator.clipboard.writeText(currentAccountPart);
    flashButtonLabel('copyAccountBtn', 'Hesap No Kopyalandı ✓');
  }

  function renderDirectory(filter = '') {
    const grid = document.getElementById('bankDirectoryGrid');
    const q = filter.trim().toLocaleLowerCase('tr-TR');

    const entries = Object.entries(TR_BANKS).filter(([code, name]) => {
      if (!q) return true;
      return code.includes(q) || name.toLocaleLowerCase('tr-TR').includes(q);
    });

    grid.innerHTML = entries.map(([code, name]) => `
      <div class="bank-code-item">
        <span>${name}</span>
        <code>${code}</code>
      </div>
    `).join('');
  }

  function filterDirectory(val) {
    renderDirectory(val);
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderDirectory();
  });

  return {
    onInput,
    pasteFromClipboard,
    fillSample,
    clearInput,
    copyIban,
    copyAccountOnly,
    filterDirectory
  };
})();