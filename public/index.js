document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const btnSettings = document.getElementById('btn-settings');
  const settingsPanel = document.getElementById('settings-panel');
  const inputApiKey = document.getElementById('input-api-key');
  const btnSaveKey = document.getElementById('btn-save-key');
  const keyStatus = document.getElementById('key-status');

  const inputClaim = document.getElementById('input-claim');
  const btnVerify = document.getElementById('btn-verify');
  const btnSuggestions = document.querySelectorAll('.btn-suggestion');

  const loadingCard = document.getElementById('loading-card');
  const errorCard = document.getElementById('error-card');
  const errorTitle = document.getElementById('error-title');
  const errorMessage = document.getElementById('error-message');
  
  const resultsDashboard = document.getElementById('results-dashboard');
  const verdictBanner = document.getElementById('verdict-banner');
  const verdictIcon = document.getElementById('verdict-icon');
  const verdictBadge = document.getElementById('verdict-badge');
  const verdictSummaryTitle = document.getElementById('verdict-summary-title');
  const verdictReasoning = document.getElementById('verdict-reasoning');
  const btnRegenerate = document.getElementById('btn-regenerate');

  const proPointsList = document.getElementById('pro-points');
  const proCitationsList = document.getElementById('pro-citations');
  const contraPointsList = document.getElementById('contra-points');
  const contraCitationsList = document.getElementById('contra-citations');

  const tiktokHook = document.getElementById('tiktok-hook');
  const tiktokBodyContainer = document.getElementById('tiktok-body-container');
  const tiktokCta = document.getElementById('tiktok-cta');
  const btnCopyTiktok = document.getElementById('btn-copy-tiktok');

  const instaTitle = document.getElementById('insta-title');
  const instaSlide1 = document.getElementById('insta-slide-1');
  const instaSlide2 = document.getElementById('insta-slide-2');
  const instaSlide3 = document.getElementById('insta-slide-3');
  const instaSources = document.getElementById('insta-sources');
  const btnCopyInstagram = document.getElementById('btn-copy-instagram');
  const btnRegenerateAssets = document.getElementById('btn-regenerate-assets');
  const assetsCard = document.querySelector('.assets-card');

  let lastClaim = ''; // track last searched claim for asset regeneration

  // --- API Key Initialization ---
  let apiKeyValue = localStorage.getItem('gemini_api_key') || '';
  if (apiKeyValue) {
    inputApiKey.value = apiKeyValue;
    updateKeyStatus('API Key dimuat dari penyimpanan lokal', 'success');
  }

  // --- Toggle Settings Panel ---
  btnSettings.addEventListener('click', () => {
    settingsPanel.classList.toggle('hidden');
  });

  // --- Save API Key ---
  btnSaveKey.addEventListener('click', () => {
    const key = inputApiKey.value.trim();
    if (key) {
      localStorage.setItem('gemini_api_key', key);
      apiKeyValue = key;
      updateKeyStatus('API Key berhasil disimpan!', 'success');
      setTimeout(() => {
        settingsPanel.classList.add('hidden');
      }, 1500);
    } else {
      localStorage.removeItem('gemini_api_key');
      apiKeyValue = '';
      updateKeyStatus('API Key dihapus dari penyimpanan.', 'error');
    }
  });

  function updateKeyStatus(msg, type) {
    keyStatus.textContent = msg;
    keyStatus.className = `key-status ${type}`;
  }

  // --- Suggestion Buttons ---
  btnSuggestions.forEach(btn => {
    btn.addEventListener('click', () => {
      const claimText = btn.getAttribute('data-claim');
      if (claimText) {
        inputClaim.value = claimText;
      }
    });
  });

  // --- TAB NAVIGATION (TikTok vs Instagram) ---
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      document.getElementById(tabId).classList.add('active');
    });
  });

  // --- INSTAGRAM SLIDER CONTROL ---
  let currentSlideIndex = 0;
  const slides = document.querySelectorAll('.insta-slide');
  const dots = document.querySelectorAll('.dot');
  const btnPrevSlide = document.getElementById('btn-prev-slide');
  const btnNextSlide = document.getElementById('btn-next-slide');

  function showSlide(index) {
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;
    
    currentSlideIndex = index;

    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));

    slides[currentSlideIndex].classList.add('active');
    dots[currentSlideIndex].classList.add('active');
  }

  btnPrevSlide.addEventListener('click', () => showSlide(currentSlideIndex - 1));
  btnNextSlide.addEventListener('click', () => showSlide(currentSlideIndex + 1));

  // --- VERIFY ACTION ---
  let stepTimer = null;
  btnVerify.addEventListener('click', async () => {
    const claim = inputClaim.value.trim();
    if (!claim) {
      alert('Masukkan klaim ilmiah terlebih dahulu.');
      return;
    }

    // Reset Panels State
    errorCard.classList.add('hidden');
    resultsDashboard.classList.add('hidden');
    loadingCard.classList.remove('hidden');

    // Reset Loading Step Classes
    const stepItems = document.querySelectorAll('.step-item');
    stepItems.forEach(item => {
      item.classList.remove('active', 'done');
    });

    // Start loading steps simulation
    let currentStep = 1;
    setActiveStep(1);

    stepTimer = setInterval(() => {
      if (currentStep < 4) {
        setDoneStep(currentStep);
        currentStep++;
        setActiveStep(currentStep);
      }
    }, 3000);

    try {
      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          claim: claim,
          apiKey: apiKeyValue
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Terjadi kesalahan sistem.');
      }

      // Fast forward loading animation
      clearInterval(stepTimer);
      stepItems.forEach(item => {
        item.classList.remove('active');
        item.classList.add('done');
      });

      setTimeout(() => {
        loadingCard.classList.add('hidden');
        renderResults(result);
        updateSuggestions(claim);
      }, 800);

    } catch (err) {
      clearInterval(stepTimer);
      loadingCard.classList.add('hidden');
      errorCard.classList.remove('hidden');
      errorTitle.textContent = 'Verifikasi Gagal';
      errorMessage.textContent = err.message;
    }
  });

  function setActiveStep(stepNum) {
    const el = document.getElementById(`step-${stepNum}`);
    if (el) el.classList.add('active');
  }

  function setDoneStep(stepNum) {
    const el = document.getElementById(`step-${stepNum}`);
    if (el) {
      el.classList.remove('active');
      el.classList.add('done');
    }
  }

  // --- RENDER RESULTS ---
  let lastResultData = null; // Store for copying purposes

  function renderAssets(data) {
    // 4. TikTok Script Tab
    tiktokHook.textContent = `"${data.tiktokScript.hook}"`;
    tiktokCta.textContent = `"${data.tiktokScript.cta}"`;
    tiktokBodyContainer.innerHTML = '';

    if (data.tiktokScript && data.tiktokScript.body) {
      let totalDuration = 3;

      data.tiktokScript.body.forEach((block, index) => {
        const div = document.createElement('div');
        div.className = 'script-block';

        const sceneHeader = document.createElement('div');
        sceneHeader.className = 'scene-header';

        const sceneNum = document.createElement('span');
        sceneNum.className = 'scene-num';
        sceneNum.textContent = `Scene ${index + 1}`;

        const words = block.dialogue ? block.dialogue.split(/\s+/).length : 10;
        const sceneDuration = block.duration || Math.max(5, Math.round(words / 2.5));
        totalDuration += sceneDuration;

        const sceneDur = document.createElement('span');
        sceneDur.className = 'scene-duration';
        sceneDur.innerHTML = `<i class="fa-solid fa-clock"></i> ~${sceneDuration} detik`;

        sceneHeader.appendChild(sceneNum);
        sceneHeader.appendChild(sceneDur);

        const visual = document.createElement('p');
        visual.className = 'visual-instruction';
        visual.textContent = `[Visual: ${block.visual}]`;

        const dialogue = document.createElement('p');
        dialogue.className = 'dialogue-line';
        dialogue.textContent = block.dialogue;

        div.appendChild(sceneHeader);
        div.appendChild(visual);
        div.appendChild(dialogue);
        tiktokBodyContainer.appendChild(div);
      });

      totalDuration += 5;

      const durationBadge = document.querySelector('.duration-badge');
      if (durationBadge) {
        durationBadge.innerHTML = `<i class="fa-solid fa-clock"></i> Estimasi: ~${totalDuration} Detik`;
      }
    }

    // 5. Instagram Carousel Tab
    instaTitle.textContent = data.instagramCarousel.title;

    if (data.instagramCarousel.slides && data.instagramCarousel.slides.length >= 3) {
      instaSlide1.textContent = data.instagramCarousel.slides[0];
      instaSlide2.textContent = data.instagramCarousel.slides[1];
      instaSlide3.textContent = data.instagramCarousel.slides[2];
    } else {
      instaSlide1.textContent = 'Slide 1 data bermasalah.';
      instaSlide2.textContent = 'Slide 2 data bermasalah.';
      instaSlide3.textContent = 'Slide 3 data bermasalah.';
    }

    if (Array.isArray(data.instagramCarousel.sources)) {
      instaSources.textContent = `Sumber: ${data.instagramCarousel.sources.join(', ')}`;
    } else {
      instaSources.textContent = `Sumber: ${data.instagramCarousel.sources || 'Jurnal Terakreditasi Q1'}`;
    }

    showSlide(0);
  }
  
  function renderResults(data) {
    lastResultData = data;
    lastClaim = inputClaim.value.trim();
    resultsDashboard.classList.remove('hidden');

    // 1. Verdict Banner
    const isSupported = data.verdict === 'SUPPORTED';
    verdictBanner.className = `verdict-banner ${isSupported ? 'supported' : 'refuted'}`;
    verdictBadge.textContent = data.verdict;
    verdictSummaryTitle.textContent = isSupported ? 'Klaim Terbukti Secara Ilmiah' : 'Klaim Terbantahkan / Dosis Keliru';
    verdictIcon.className = isSupported ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-xmark';
    verdictReasoning.textContent = data.verdictReasoning;

    // 2. PRO points
    proPointsList.innerHTML = '';
    if (data.pro && data.pro.points) {
      data.pro.points.forEach(point => {
        const li = document.createElement('li');
        li.textContent = point;
        proPointsList.appendChild(li);
      });
    } else {
      proPointsList.innerHTML = '<li>Tidak ada bukti pendukung yang signifikan ditemukan.</li>';
    }

    // PRO Citations
    proCitationsList.innerHTML = '';
    if (data.pro && data.pro.citations) {
      data.pro.citations.forEach(cit => {
        const li = document.createElement('li');
        li.textContent = cit;
        proCitationsList.appendChild(li);
      });
    }

    // 3. CONTRA points
    contraPointsList.innerHTML = '';
    if (data.contra && data.contra.points) {
      data.contra.points.forEach(point => {
        const li = document.createElement('li');
        li.textContent = point;
        contraPointsList.appendChild(li);
      });
    } else {
      contraPointsList.innerHTML = '<li>Tidak ada batasan atau celah kritis yang terdeteksi.</li>';
    }

    // CONTRA Citations
    contraCitationsList.innerHTML = '';
    if (data.contra && data.contra.citations) {
      data.contra.citations.forEach(cit => {
        const li = document.createElement('li');
        li.textContent = cit;
        contraCitationsList.appendChild(li);
      });
    }

    renderAssets(data);
    
    // Smooth scroll to results
    resultsDashboard.scrollIntoView({ behavior: 'smooth' });
  }

  // --- BUAT VARIASI ASET ---
  btnRegenerateAssets.addEventListener('click', async () => {
    if (!lastClaim) return;

    // UI: loading state
    btnRegenerateAssets.disabled = true;
    btnRegenerateAssets.classList.add('spinning');
    btnRegenerateAssets.querySelector('span').textContent = 'Membuat Variasi...';
    if (assetsCard) assetsCard.classList.add('regenerating');

    try {
      const response = await fetch('/api/regenerate-assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claim: lastClaim, apiKey: apiKeyValue })
      });

      if (!response.ok) throw new Error('Gagal membuat variasi aset.');

      const assets = await response.json();

      // Merge into lastResultData so copy still works
      if (lastResultData) {
        lastResultData.tiktokScript = assets.tiktokScript;
        lastResultData.instagramCarousel = assets.instagramCarousel;
      }

      renderAssets(assets);

      // Scroll asset card into view smoothly
      if (assetsCard) assetsCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    } catch (err) {
      console.error('Regenerate assets error:', err);
    } finally {
      btnRegenerateAssets.disabled = false;
      btnRegenerateAssets.classList.remove('spinning');
      btnRegenerateAssets.querySelector('span').textContent = 'Buat Variasi';
      if (assetsCard) assetsCard.classList.remove('regenerating');
    }
  });

  // --- COPY FUNCTIONS ---
  btnCopyTiktok.addEventListener('click', () => {
    if (!lastResultData) return;
    
    let fullScript = `=== SKRIP TIKTOK/REELS (ESTIMASI 60 DETIK) ===\n\n`;
    fullScript += `[HOOK]:\n"${lastResultData.tiktokScript.hook}"\n\n`;
    fullScript += `[BODY DIALOGUE & VISUAL]:\n`;
    
    lastResultData.tiktokScript.body.forEach((block, index) => {
      fullScript += `Scene ${index + 1}:\n[Visual: ${block.visual}]\nDialogue: "${block.dialogue}"\n\n`;
    });

    fullScript += `[CALL TO ACTION (CTA)]:\n"${lastResultData.tiktokScript.cta}"`;

    navigator.clipboard.writeText(fullScript).then(() => {
      showCopiedState(btnCopyTiktok, 'Skrip Disalin!');
    });
  });

  btnCopyInstagram.addEventListener('click', () => {
    if (!lastResultData) return;

    let fullCarousel = `=== POST CAROUSEL INSTAGRAM ===\n\n`;
    fullCarousel += `JUDUL POSTER:\n"${lastResultData.instagramCarousel.title}"\n\n`;
    fullCarousel += `SLIDE 1:\n"${lastResultData.instagramCarousel.slides[0]}"\n\n`;
    fullCarousel += `SLIDE 2:\n"${lastResultData.instagramCarousel.slides[1]}"\n\n`;
    fullCarousel += `SLIDE 3:\n"${lastResultData.instagramCarousel.slides[2]}"\n\n`;
    
    const srcText = Array.isArray(lastResultData.instagramCarousel.sources) 
      ? lastResultData.instagramCarousel.sources.join(', ') 
      : lastResultData.instagramCarousel.sources;
      
    fullCarousel += `SUMBER POSTER:\n"${srcText}"\n\n`;
    fullCarousel += `CAPTION REKOMENDASI:\n`;
    fullCarousel += `🚨 [VERDICT: ${lastResultData.verdict}] 🚨\n`;
    fullCarousel += `${lastResultData.verdictReasoning}\n\n`;
    fullCarousel += `#faktamedis #healthfacts #mitoskesehatan #edukasikesehatan #scientificclaims`;

    navigator.clipboard.writeText(fullCarousel).then(() => {
      showCopiedState(btnCopyInstagram, 'Carousel Disalin!');
    });
  });

  // --- REGENERATE / REFRESH JAWABAN ---
  btnRegenerate.addEventListener('click', () => {
    btnVerify.click();
  });

  function showCopiedState(btn, text) {
    const originalHtml = btn.innerHTML;
    btn.innerHTML = `<i class="fa-solid fa-check"></i> ${text}`;
    btn.classList.add('copied');
    
    setTimeout(() => {
      btn.innerHTML = originalHtml;
      btn.classList.remove('copied');
    }, 2000);
  }

  // --- DYNAMIC SUGGESTIONS POOL ---
  const suggestionData = {
    kopi: [
      { text: "Kopi & Zat Besi", claim: "Minum kopi setelah makan menghambat penyerapan zat besi hingga 80%." },
      { text: "Kopi & Osteoporosis", claim: "Kafein dalam kopi dapat meningkatkan risiko osteoporosis pada wanita menopause." },
      { text: "Kopi Hijau vs Hitam", claim: "Kopi hijau (green coffee bean) lebih cepat membakar lemak dibanding kopi hitam biasa." }
    ],
    kolagen: [
      { text: "Putih Telur vs Kolagen", claim: "Masker putih telur memiliki kandungan kolagen aktif yang setara dengan krim wajah mahal." },
      { text: "Vitamin C & Kolagen", claim: "Konsumsi Vitamin C dosis tinggi merangsang produksi kolagen alami tubuh lebih cepat." },
      { text: "Kolagen Ceker Ayam", claim: "Makan ceker ayam secara rutin adalah cara terbaik untuk memenuhi kebutuhan kolagen tubuh." }
    ],
    seledri: [
      { text: "Detoks Jus Sayur", claim: "Detoks jus sayuran hijau selama 3 hari dapat membersihkan usus dari tumpukan racun." },
      { text: "Vitamin K Seledri", claim: "Memasak seledri terlalu lama menghilangkan semua kandungan vitamin K di dalamnya." },
      { text: "Seledri & Hipertensi", claim: "Jus seledri dapat menurunkan tekanan darah tinggi (hipertensi) secara instan." }
    ],
    tempe: [
      { text: "Isoflavon & Kanker", claim: "Kandungan isoflavon pada produk kedelai seperti tempe dapat memicu sel kanker payudara." },
      { text: "Bahaya Tempe Mentah", claim: "Tempe mentah mengandung bakteri patogen dan zat anti-nutrisi yang berbahaya bagi lambung." },
      { text: "Tempe & Asam Urat", claim: "Konsumsi tempe setiap hari menyebabkan peningkatan asam urat secara drastis." }
    ],
    susu: [
      { text: "Susu & Dahak Pilek", claim: "Minum susu sapi meningkatkan produksi lendir dan memperparah gejala batuk pilek." },
      { text: "Susu Almond vs Sapi", claim: "Susu almond memiliki kandungan kalsium yang lebih tinggi dibanding susu sapi murni." },
      { text: "Susu & Pengeroposan", claim: "Konsumsi susu sapi berlebih justru memicu pengeroposan tulang atau osteoporosis." }
    ],
    lemak: [
      { text: "Diet Keto Kolesterol", claim: "Diet keto tinggi lemak jenuh aman bagi penderita kolesterol tinggi jangka panjang." },
      { text: "Air Es & Beku Lemak", claim: "Minum air es setelah makan minyak memicu pembekuan lemak di dalam lambung." },
      { text: "Cuka Apel & Lemak", claim: "Minum cuka apel sebelum makan dapat meluluhkan lemak visceral di perut secara instan." }
    ],
    generic: [
      { text: "Mitos Minyak Kelapa", claim: "Minyak kelapa murni (VCO) dapat menyembuhkan infeksi virus di dalam tubuh secara efektif." },
      { text: "Makan Buah Perut Kosong", claim: "Makan buah saat perut kosong adalah cara terbaik agar nutrisi buah terserap sempurna." },
      { text: "Air Wadah Tembaga", claim: "Menyimpan air minum di wadah tembaga semalaman dapat membunuh semua bakteri patogen." }
    ]
  };

  function updateSuggestions(searchedClaim) {
    const query = searchedClaim.toLowerCase();
    let selectedSet = suggestionData.generic;

    if (query.includes('kopi') || query.includes('kafein')) {
      selectedSet = suggestionData.kopi;
    } else if (query.includes('kolagen') || query.includes('keriput') || query.includes('kulit') || query.includes('wajah')) {
      selectedSet = suggestionData.kolagen;
    } else if (query.includes('seledri') || query.includes('detoks') || query.includes('jus')) {
      selectedSet = suggestionData.seledri;
    } else if (query.includes('tempe') || query.includes('kedelai') || query.includes('tahu') || query.includes('protein')) {
      selectedSet = suggestionData.tempe;
    } else if (query.includes('susu') || query.includes('kalsium') || query.includes('tulang')) {
      selectedSet = suggestionData.susu;
    } else if (query.includes('lemak') || query.includes('diet') || query.includes('berat badan') || query.includes('obesitas')) {
      selectedSet = suggestionData.lemak;
    }

    btnSuggestions.forEach((btn, index) => {
      if (selectedSet[index]) {
        // Efek transisi premium
        btn.style.opacity = '0';
        btn.style.transform = 'translateY(4px)';
        
        setTimeout(() => {
          btn.textContent = selectedSet[index].text;
          btn.setAttribute('data-claim', selectedSet[index].claim);
          btn.style.opacity = '1';
          btn.style.transform = 'translateY(0)';
        }, 150 + index * 100);
      }
    });
  }
});
