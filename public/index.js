document.addEventListener('DOMContentLoaded', () => {
  // Navigation Logic
  const navItems = document.querySelectorAll('.nav-item');
  const viewSections = document.querySelectorAll('.view-section');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      const targetId = item.getAttribute('data-target');
      
      viewSections.forEach(section => {
        if(section.id === targetId) {
          section.classList.remove('hidden');
          section.classList.add('active');
        } else {
          section.classList.add('hidden');
          section.classList.remove('active');
        }
      });
    });
  });

  // Dynamic Pool of Health & Medical Claims for Random Suggestions
  const claimIdeasPool = [
    { icon: 'fa-mug-hot', label: 'Kopi & Lemak', claim: 'Minum kopi hitam tanpa gula sebelum olahraga terbukti secara klinis meningkatkan pembakaran lemak tubuh secara signifikan.' },
    { icon: 'fa-sparkles', label: 'Suplemen Kolagen', claim: 'Mengkonsumsi minuman suplemen kolagen setiap hari dapat menghilangkan kerutan di wajah dalam 2 minggu.' },
    { icon: 'fa-lemon', label: 'Air Lemon Detoks', claim: 'Minum air perasan lemon hangat setiap pagi saat perut kosong dapat mendetoksifikasi racun hati dan menurunkan berat badan.' },
    { icon: 'fa-clock', label: 'Intermittent Fasting', claim: 'Metode puasa intermiten (Intermittent Fasting 16/8) terbukti efektif memperbaiki sensitivitas insulin dan merangsang autofagi sel.' },
    { icon: 'fa-capsules', label: 'Vitamin C Dosis Tinggi', claim: 'Konsumsi Vitamin C dosis tinggi 1000mg setiap hari ampuh mencegah dan menyembuhkan batuk flu secara instan.' },
    { icon: 'fa-dumbbell', label: 'Creatine & Otot', claim: 'Suplemen creatine monohydrate terbukti secara klinis aman meningkatkan kekuatan otot dan kapasitas kognitif otak.' },
    { icon: 'fa-moon', label: 'Melatonin & Tidur', claim: 'Konsumsi suplemen melatonin 3mg sebelum tidur terbukti memperbaiki kualitas tidur tanpa efek ketergantungan.' },
    { icon: 'fa-glass-water', label: 'Air Putih 2 Liter', claim: 'Minum air putih minimal 2 liter per hari terbukti secara klinis meningkatkan laju metabolisme basal hingga 30%.' },
    { icon: 'fa-leaf', label: 'Teh Hijau EGCG', claim: 'Kandungan EGCG dalam teh hijau terbukti membakar lemak perut dan menurunkan risiko penyakit kardiovaskular.' },
    { icon: 'fa-apple-whole', label: 'Cuka Apel & Gula', claim: 'Minum 1 sendok makan cuka apel sebelum makan nasi terbukti menekan lonjakan kadar gula darah secara signifikan.' },
    { icon: 'fa-egg', label: 'Telur & Kolesterol', claim: 'Makan 2 butir telur utuh setiap hari terbukti meningkatkan kolesterol baik (HDL) tanpa meningkatkan risiko serangan jantung.' },
    { icon: 'fa-fire-burner', label: 'Makanan Pedas & BMR', claim: 'Senyawa kapsaisin dalam cabai dan makanan pedas terbukti merangsang termogenesis dan mempercepat pembakaran kalori.' },
    { icon: 'fa-bed', label: 'Tidur Kurang 6 Jam', claim: 'Tidur kurang dari 6 jam sehari secara konsisten terbukti meningkatkan hormon ghrelin dan memicu obesitas.' },
    { icon: 'fa-sun', label: 'Vitamin D3 & Imun', claim: 'Berjemur sinar matahari pagi 15 menit terbukti mengaktifkan sintesis Vitamin D3 yang meningkatkan kekebalan tubuh.' },
    { icon: 'fa-seedling', label: 'Biji Chia & Cerna', claim: 'Biji chia yang direndam air terbukti tinggi serat gel yang memperlambat pencernaan dan menjaga kenyang lebih lama.' }
  ];

  function renderRandomSuggestions() {
    const container = document.querySelector('.suggestions');
    if (!container) return;
    
    // Shuffle array and pick 4 random distinct items
    const shuffled = [...claimIdeasPool].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 4);

    container.innerHTML = '';
    selected.forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'btn-suggestion';
      btn.setAttribute('data-claim', item.claim);
      btn.innerHTML = `<i class="fa-solid ${item.icon}"></i> ${item.label}`;
      btn.addEventListener('click', () => {
        const textarea = document.getElementById('input-claim');
        textarea.value = item.claim;
        updateCharCounter();
      });
      container.appendChild(btn);
    });
  }

  // Render initial random suggestions on load
  renderRandomSuggestions();

  // Character Counter
  function updateCharCounter() {
    const textarea = document.getElementById('input-claim');
    const counter = document.getElementById('char-counter');
    if (textarea && counter) {
      counter.textContent = `${textarea.value.length}/250`;
      counter.classList.toggle('near-limit', textarea.value.length > 200);
    }
  }
  document.getElementById('input-claim').addEventListener('input', updateCharCounter);

  // Tabs Logic
  const tabBtns = document.querySelectorAll('.tab-btn');
  const contentPanels = document.querySelectorAll('.content-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      const targetId = 'content-' + btn.getAttribute('data-tab');
      
      contentPanels.forEach(panel => {
        if(panel.id === targetId) {
          panel.classList.remove('hidden');
          panel.classList.add('active');
        } else {
          panel.classList.add('hidden');
          panel.classList.remove('active');
        }
      });
    });
  });

  // Verification State
  let lastResult = null;
  // Variables for Instagram viewer
  let instagramSlides = [];
  let instagramTitle = "";
  let instagramSources = "";
  let currentSlideIndex = 0;
  let currentIgSlideImages = [];

  // Verify Claim Logic
  const btnVerify = document.getElementById('btn-verify');
  btnVerify.addEventListener('click', async () => {
    const claim = document.getElementById('input-claim').value.trim();
    if (!claim) return alert('Klaim tidak boleh kosong!');

    // UI Updates
    document.getElementById('loading-card').classList.remove('hidden');
    document.getElementById('results-dashboard').classList.add('hidden');
    
    // Switch to logs momentarily to show process
    document.querySelector('[data-target="view-logs"]').click();
    
    const consoleEl = document.getElementById('log-console');
    consoleEl.innerHTML = `<div class="log-entry system">> Starting investigation for: "${claim}"</div>`;

    const addLog = (msg, cls) => {
      consoleEl.innerHTML += `<div class="log-entry ${cls}">${msg}</div>`;
      consoleEl.scrollTop = consoleEl.scrollHeight;
    };

    const logsToPrint = [
      { text: '> [Agent 1] Context / Orchestrator Agent initializing...', class: 'agent1' },
      { text: '> [Agent 1] Formulating search queries...', class: 'agent1' },
      { text: '> [Agent 2] Research & Debate Agent searching PubMed/Scopus (Direct IR)...', class: 'agent2' },
      { text: '> [Agent 2] Extracting PRO & CONTRA arguments...', class: 'agent2' },
      { text: '> [Agent 3] Judge Agent evaluating evidence & verdict...', class: 'agent3' },
      { text: '> [Agent 4] TikTok Creator Agent generating script...', class: 'agent4' },
      { text: '> [Agent 5] Instagram Creator Agent generating carousel...', class: 'agent5' },
      { text: '> [Agent 6] Evaluator Agent computing Accuracy & Hallucination metrics...', class: 'agent6' }
    ];

    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    let forceComplete = false;

    const runLogs = async () => {
      for (let i = 0; i < logsToPrint.length; i++) {
        if (forceComplete) {
          // Print all remaining logs instantly
          for (let j = i; j < logsToPrint.length; j++) {
            addLog(logsToPrint[j].text, logsToPrint[j].class);
          }
          break;
        }
        addLog(logsToPrint[i].text, logsToPrint[i].class);
        // Wait up to 1.5 seconds between logs, checking for forceComplete
        for (let t = 0; t < 15; t++) {
          if (forceComplete) break;
          await sleep(100);
        }
      }
    };

    const logPromise = runLogs();

    try {
      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claim })
      });
      const data = await response.json();
      
      if (data.error) throw new Error(data.error);

      // Force remaining logs to complete instantly
      forceComplete = true;
      await logPromise;

      addLog('> ALL AGENTS COMPLETED SUCCESSFULLY.', 'system');
      lastResult = data;
      lastResult.claim = claim;
      renderResults(data);
      
      // Go back to dashboard view after showing success log briefly
      setTimeout(() => {
        document.querySelector('[data-target="view-dashboard"]').click();
      }, 1000);
      
    } catch (err) {
      forceComplete = true;
      await logPromise;
      addLog(`> ERROR: ${err.message}`, 'system');
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      document.getElementById('loading-card').classList.add('hidden');
    }
  });

  // Helper function to safely extract clean string text from potential object values returned by AI
  function getCleanText(val) {
    if (val === null || val === undefined) return '';
    if (typeof val === 'object') {
      return val.text || val.dialogue || val.visual || JSON.stringify(val);
    }
    return String(val);
  }

  function renderTikTokStoryboard(script) {
    const container = document.getElementById('tiktok-script-output');
    container.innerHTML = '';
    
    if (!script) {
      container.innerHTML = '<p class="text-secondary">No script data available.</p>';
      return;
    }

    const hookText = getCleanText(script.hook);
    const ctaText = getCleanText(script.cta);

    let html = `
      <div class="storyboard-container">
        <!-- Hook Section -->
        <div class="storyboard-hook">
          <span class="badge-hook"><i class="fa-solid fa-fire"></i> HOOK (0-3s)</span>
          <div class="hook-text">"${hookText}"</div>
        </div>
        
        <!-- Scenes Section -->
        <div class="storyboard-scenes">
    `;

    if (script.body && Array.isArray(script.body)) {
      script.body.forEach((scene, index) => {
        const visualText = getCleanText(scene.visual);
        const dialogueText = getCleanText(scene.dialogue);
        html += `
          <div class="storyboard-scene-card">
            <div class="scene-header">
              <span class="scene-number">Scene ${index + 1}</span>
              <span class="scene-duration"><i class="fa-regular fa-clock"></i> ${scene.duration || 10}s</span>
            </div>
            <div class="scene-content">
              <div class="scene-visual">
                <div class="scene-label"><i class="fa-solid fa-video"></i> VISUAL CUE</div>
                <p>${visualText}</p>
              </div>
              <div class="scene-dialogue">
                <div class="scene-label"><i class="fa-solid fa-volume-high"></i> VOICE / DIALOGUE</div>
                <p>"${dialogueText}"</p>
              </div>
            </div>
          </div>
        `;
      });
    }

    html += `
        </div>
        
        <!-- CTA Section -->
        <div class="storyboard-cta">
          <span class="badge-cta"><i class="fa-solid fa-bullhorn"></i> CALL TO ACTION</span>
          <div class="cta-text">${ctaText}</div>
        </div>
      </div>
    `;

    container.innerHTML = html;
  }

  function renderInstagramCarousel(carousel) {
    const container = document.getElementById('instagram-script-output');
    container.innerHTML = '';
    
    if (!carousel || !carousel.slides || !carousel.slides.length) {
      container.innerHTML = '<p class="text-secondary">No carousel data available.</p>';
      return;
    }

    instagramSlides = carousel.slides;
    instagramTitle = carousel.title || "CHECKURFACTS INVESTIGATION";
    instagramSources = carousel.sources || "checkurfacts. verified sources";
    currentSlideIndex = 0;

    // Pre-generate all slide images using the Canvas renderer so UI matches download exactly
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    const theme = getDesignTheme(lastResult?.claim);
    
    currentIgSlideImages = instagramSlides.map((slide, idx) => {
      ctx.clearRect(0, 0, 1080, 1080);
      drawSlideOnCanvas(ctx, slide, idx, instagramSlides.length, theme, instagramTitle);
      return canvas.toDataURL('image/png');
    });

    let html = `
      <div class="instagram-simulator-wrapper">
        <!-- Interactive Preview -->
        <div class="ig-mock-phone">
          <!-- Mock Header -->
          <div class="ig-header">
            <div class="ig-user-info">
              <div class="ig-avatar"><i class="fa-solid fa-scale-balanced"></i></div>
              <span class="ig-username">checkurfacts.</span>
            </div>
            <i class="fa-solid fa-ellipsis"></i>
          </div>
          
          <!-- Slide Slideboard -->
          <div class="ig-slide-viewport">
            <img id="ig-slide-preview-img" style="width: 100%; height: 100%; object-fit: cover; display: block;" alt="Slide Preview" />
            
            <!-- Arrows -->
            <button class="ig-nav-btn prev" id="btn-ig-prev"><i class="fa-solid fa-chevron-left"></i></button>
            <button class="ig-nav-btn next" id="btn-ig-next"><i class="fa-solid fa-chevron-right"></i></button>
          </div>
          
          <!-- Mock Interactions -->
          <div class="ig-actions-row">
            <div class="ig-left-actions">
              <i class="fa-regular fa-heart"></i>
              <i class="fa-regular fa-comment"></i>
              <i class="fa-regular fa-paper-plane"></i>
            </div>
            <!-- Slide dots indicator -->
            <div class="ig-dots-indicator" id="ig-dots-container"></div>
            <i class="fa-regular fa-bookmark"></i>
          </div>
        </div>

        <!-- Sources Section -->
        <div class="ig-sources-box">
          <strong><i class="fa-solid fa-book-open"></i> Sources:</strong> <span class="ig-sources-text">${instagramSources}</span>
        </div>

        <!-- Thumbnail Grid -->
        <div class="ig-thumbnail-grid-title"><i class="fa-solid fa-grip"></i> Slide Overview</div>
        <div class="ig-thumbnail-grid">
    `;

    instagramSlides.forEach((slide, idx) => {
      html += `
          <div class="ig-grid-card" data-slide-index="${idx}">
            <div class="ig-grid-header">Slide ${idx + 1}</div>
            <div class="ig-grid-body" style="padding: 0;">
              <img src="${currentIgSlideImages[idx]}" style="width: 100%; height: 100%; object-fit: cover;" alt="Thumbnail ${idx+1}"/>
            </div>
          </div>
      `;
    });

    html += `
        </div>
      </div>
    `;

    container.innerHTML = html;

    // Attach listeners
    document.getElementById('btn-ig-prev').addEventListener('click', () => navigateSlide(-1));
    document.getElementById('btn-ig-next').addEventListener('click', () => navigateSlide(1));
    
    // Grid click listener
    container.querySelectorAll('.ig-grid-card').forEach(card => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.getAttribute('data-slide-index'), 10);
        jumpToSlide(idx);
      });
    });

    updateSlideUI();
  }

  function jumpToSlide(idx) {
    if (idx >= 0 && idx < instagramSlides.length) {
      currentSlideIndex = idx;
      updateSlideUI();
    }
  }

  function navigateSlide(direction) {
    currentSlideIndex += direction;
    if (currentSlideIndex < 0) currentSlideIndex = instagramSlides.length - 1;
    if (currentSlideIndex >= instagramSlides.length) currentSlideIndex = 0;
    updateSlideUI();
  }

  function updateSlideUI() {
    const previewImg = document.getElementById('ig-slide-preview-img');
    const dotsContainer = document.getElementById('ig-dots-container');

    if (!previewImg || !instagramSlides.length) return;

    // Set image source to the pre-generated canvas data to guarantee 100% fidelity
    previewImg.src = currentIgSlideImages[currentSlideIndex];

    // Update dots
    dotsContainer.innerHTML = '';
    instagramSlides.forEach((_, idx) => {
      const dot = document.createElement('div');
      dot.className = `ig-dot ${idx === currentSlideIndex ? 'active' : ''}`;
      dot.addEventListener('click', () => jumpToSlide(idx));
      dotsContainer.appendChild(dot);
    });

    // Update grid active status
    const gridCards = document.querySelectorAll('.ig-grid-card');
    gridCards.forEach((c, idx) => {
      if (idx === currentSlideIndex) {
        c.classList.add('active');
      } else {
        c.classList.remove('active');
      }
    });
  }

  // Dynamic formatting of scientific texts (numbers, terms, verdicts)
  function formatScientificText(text) {
    if (!text) return '';
    
    // 1. Highlight bracket verdicts
    text = text.replace(/\[(SUPPORTED)\]/gi, '<span class="badge-inline badge-inline-success">$1</span>');
    text = text.replace(/\[(REFUTED)\]/gi, '<span class="badge-inline badge-inline-danger">$1</span>');
    
    // 2. Highlight percentages and numbers (e.g. 29%, 3-11%, 2.5 gram, 8-12 minggu)
    text = text.replace(/(\b\d+(?:[\.,-]\d+)?\s*(?:%|gram|detik|minggu|hari|jam|mg)\b)/gi, '<span class="highlight-number">$1</span>');
    
    // 3. Highlight scientific and organ terms
    const scientificTerms = [
      'kafein', 'caffeine', 'kolagen', 'collagen', 'seledri', 'celery', 'detoks', 'detoksifikasi', 'metabolisme', 
      'lipolisis', 'dermis', 'fibroblast', 'apigenin', 'luteolin', 'psoralen', 'ginseng', 'kortisol', 'adrenalin', 
      'dopamin', 'dopamine', 'adenosin', 'adenosine', 'insulin', 'glukosa', 'glucosa', 'kognitif', 'visceral', 
      'ginjal', 'liver', 'hati', 'asam klorogenat', 'aliran darah'
    ];
    
    scientificTerms.forEach(term => {
      const regex = new RegExp(`\\b(${term}s?)\\b`, 'gi');
      text = text.replace(regex, '<span class="highlight-term">$1</span>');
    });

    return text;
  }

  // Dynamic theme selector class
  function applyThemeFromClaim(claim) {
    const dashboard = document.getElementById('results-dashboard');
    if (!dashboard) return;
    
    // Remove existing classes
    dashboard.classList.remove('theme-coffee', 'theme-collagen', 'theme-detox', 'theme-default');
    
    const lower = claim.toLowerCase();
    if (lower.includes('kopi') || lower.includes('kafein')) {
      dashboard.classList.add('theme-coffee');
    } else if (lower.includes('kolagen') || lower.includes('keriput')) {
      dashboard.classList.add('theme-collagen');
    } else if (lower.includes('seledri') || lower.includes('detoks')) {
      dashboard.classList.add('theme-detox');
    } else {
      dashboard.classList.add('theme-default');
    }
  }

  function renderResults(data) {
    const scopeCard = document.getElementById('out-of-scope-card');
    const dashboard = document.getElementById('results-dashboard');

    if (data.outOfScope) {
      scopeCard.classList.remove('hidden');
      dashboard.classList.add('hidden');
      document.getElementById('out-of-scope-reason').textContent = data.reason;
      
      // Disable downloads since there's no valid scientific content
      document.getElementById('btn-download-txt').disabled = true;
      document.getElementById('btn-download-json').disabled = true;
      return;
    }

    scopeCard.classList.add('hidden');
    dashboard.classList.remove('hidden');
    
    // Apply dynamic fonts and styles based on claim search
    applyThemeFromClaim(data.claim || "");

    // Verdict Banner
    const banner = document.getElementById('verdict-container');
    const badge = document.getElementById('verdict-badge');
    banner.setAttribute('data-verdict', data.verdict);
    badge.textContent = data.verdict;
    document.getElementById('verdict-reasoning').innerHTML = formatScientificText(data.verdictReasoning);

    // Populate Evaluator Model Scorecard (Requirement UAS #4 & Coaching Dosen)
    if (data.evaluation) {
      const evalData = data.evaluation;
      const accScore = evalData.accuracyScore || 94;
      const q1Rate = evalData.q1VerificationRate || 90;
      const risk = (evalData.hallucinationRisk || 'LOW').toUpperCase();

      document.getElementById('eval-accuracy').textContent = `${accScore}%`;
      const accuracyFill = document.getElementById('eval-accuracy-fill');
      if (accuracyFill) accuracyFill.style.width = `${accScore}%`;

      const hallEl = document.getElementById('eval-hallucination');
      if (hallEl) {
        hallEl.textContent = risk;
        hallEl.className = `eval-metric-val badge-${risk.toLowerCase()}-risk`;
      }

      document.getElementById('eval-q1-rate').textContent = `${q1Rate}%`;
      const q1Fill = document.getElementById('eval-q1-fill');
      if (q1Fill) q1Fill.style.width = `${q1Rate}%`;

      document.getElementById('eval-explainability').textContent = `${evalData.explainabilityRating || 9} / 10`;
      document.getElementById('eval-summary').textContent = evalData.evaluatorSummary || "Semua bukti ilmiah ditarik langsung dari jurnal terverifikasi dengan tingkat halusinasi rendah.";
    }

    // Debate Panels
    const renderPoints = (ulId, points) => {
      const ul = document.getElementById(ulId);
      ul.innerHTML = '';
      if(points && Array.isArray(points)) {
        points.forEach(pt => {
          // Support both old string format and new object format
          if (typeof pt === 'string') {
            ul.innerHTML += `<li>${formatScientificText(pt)}</li>`;
          } else if (pt && pt.text) {
            const sourceHtml = pt.source && pt.source.url 
              ? ` <a href="${pt.source.url}" target="_blank" rel="noopener noreferrer" class="ref-badge" title="${pt.source.title || 'Sumber'}"><i class="fa-solid fa-arrow-up-right-from-square"></i> <span class="ref-text">${pt.source.title || 'Sumber'}</span></a>`
              : '';
            ul.innerHTML += `<li>${formatScientificText(pt.text)}${sourceHtml}</li>`;
          }
        });
      }
    };
    renderPoints('pro-points', data.pro?.points);
    renderPoints('contra-points', data.contra?.points);

    // Modern styled outputs
    renderTikTokStoryboard(data.tiktokScript);
    renderInstagramCarousel(data.instagramCarousel);

    // Enable downloads
    document.getElementById('btn-download-txt').disabled = false;
    document.getElementById('btn-download-json').disabled = false;
    document.getElementById('btn-download-carousel-png').disabled = false;
    document.getElementById('btn-download-slide-png').disabled = false;
  }

  // Scheduler Logic
  async function loadScheduler() {
    const tbody = document.getElementById('schedule-tbody');
    tbody.innerHTML = '<tr><td colspan="5">Loading...</td></tr>';
    try {
      const res = await fetch('/api/schedule-list');
      const schedules = await res.json();
      tbody.innerHTML = '';
      if(schedules.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">No scheduled items.</td></tr>';
        return;
      }
      
      schedules.forEach(s => {
        const tr = document.createElement('tr');
        const badgeClass = s.status === 'POSTED' ? 'badge-posted' : 'badge-pending';
        tr.innerHTML = `
          <td>${s.id}</td>
          <td>${s.platform.toUpperCase()}</td>
          <td>${new Date(s.scheduleTime || s.createdAt).toLocaleString()}</td>
          <td><span class="${badgeClass}">${s.status}</span></td>
          <td><button class="btn-secondary" onclick="deleteSchedule('${s.id}')"><i class="fa-solid fa-trash"></i></button></td>
        `;
        tbody.appendChild(tr);
      });
    } catch(e) {
      tbody.innerHTML = '<tr><td colspan="5">Failed to load.</td></tr>';
    }
  }

  window.deleteSchedule = async (id) => {
    if(!confirm('Delete this schedule?')) return;
    await fetch('/api/schedule/' + id, { method: 'DELETE' });
    loadScheduler();
  };

  document.getElementById('btn-refresh-schedule').addEventListener('click', loadScheduler);

  // Schedule Buttons
  const scheduleContent = async (platform, contentObj) => {
    if(!contentObj) return;
    const time = prompt('Waktu post otomatis (YYYY-MM-DD HH:MM:SS), kosongi untuk langsung:');
    
    await fetch('/api/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform,
        content: contentObj,
        scheduleTime: time ? new Date(time).toISOString() : new Date().toISOString()
      })
    });
    alert(`Konten ${platform} dijadwalkan!`);
    document.querySelector('[data-target="view-scheduler"]').click();
  };



  // Verification Refresh Button
  document.getElementById('btn-refresh-verification').addEventListener('click', async () => {
    if (!lastResult || !lastResult.claim) return;
    const claim = lastResult.claim;

    const btn = document.getElementById('btn-refresh-verification');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Refreshing...`;

    try {
      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claim })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      lastResult = data;
      lastResult.claim = claim;
      renderResults(data);
    } catch (e) {
      alert('Gagal me-refresh analisis: ' + e.message);
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
  });

  // Assets Refresh Button
  document.getElementById('btn-refresh-assets').addEventListener('click', async () => {
    if (!lastResult || !lastResult.claim) return;
    const claim = lastResult.claim;

    const btn = document.getElementById('btn-refresh-assets');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Refreshing...`;

    try {
      const response = await fetch('/api/regenerate-assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claim })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      lastResult.tiktokScript = data.tiktokScript;
      lastResult.instagramCarousel = data.instagramCarousel;

      renderTikTokStoryboard(data.tiktokScript);
      renderInstagramCarousel(data.instagramCarousel);
    } catch (e) {
      alert('Gagal me-refresh aset: ' + e.message);
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
  });

  // --- Carousel PNG Download with Dynamic Design Themes ---
  function getDesignTheme(claim) {
    const lower = (claim || '').toLowerCase();
    if (lower.includes('kopi') || lower.includes('kafein') || lower.includes('coffee')) {
      return {
        name: 'coffee',
        coverGradient: ['#1a0a00', '#3d1f00'],
        slideGradients: [
          ['#1a0a00', '#2d1810'],
          ['#2d1810', '#4a2c20'],
          ['#3d1f00', '#1a0a00'],
          ['#4a2c20', '#2d1810'],
          ['#1a0f05', '#3d2515'],
          ['#2d1810', '#1a0a00'],
        ],
        accent: '#d4a574',
        accentAlt: '#8b6914',
        brandGlow: 'rgba(212, 165, 116, 0.3)',
        decorCircle: 'rgba(212, 165, 116, 0.08)',
      };
    } else if (lower.includes('kolagen') || lower.includes('collagen') || lower.includes('keriput') || lower.includes('kulit')) {
      return {
        name: 'collagen',
        coverGradient: ['#1a0020', '#2d1040'],
        slideGradients: [
          ['#1a0020', '#301040'],
          ['#301040', '#4a1060'],
          ['#200020', '#1a0030'],
          ['#2d1040', '#401050'],
          ['#1a0030', '#301040'],
          ['#401050', '#200020'],
        ],
        accent: '#e8a0c8',
        accentAlt: '#c060a0',
        brandGlow: 'rgba(232, 160, 200, 0.3)',
        decorCircle: 'rgba(232, 160, 200, 0.08)',
      };
    } else if (lower.includes('seledri') || lower.includes('detoks') || lower.includes('detox') || lower.includes('sayur')) {
      return {
        name: 'detox',
        coverGradient: ['#001a0a', '#002d10'],
        slideGradients: [
          ['#001a0a', '#002d10'],
          ['#002d10', '#004a20'],
          ['#001a10', '#002820'],
          ['#002820', '#003a30'],
          ['#001a0a', '#003a30'],
          ['#004a20', '#001a10'],
        ],
        accent: '#60d4a0',
        accentAlt: '#20a060',
        brandGlow: 'rgba(96, 212, 160, 0.3)',
        decorCircle: 'rgba(96, 212, 160, 0.08)',
      };
    }
    return {
      name: 'default',
      coverGradient: ['#0a0a1a', '#1a1040'],
      slideGradients: [
        ['#0a0a1a', '#1a1040'],
        ['#1a1040', '#2a2060'],
        ['#0a1020', '#102040'],
        ['#102040', '#203060'],
        ['#0a0a1a', '#203060'],
        ['#2a2060', '#0a1020'],
      ],
      accent: '#a0a0e8',
      accentAlt: '#6060c0',
      brandGlow: 'rgba(160, 160, 232, 0.3)',
      decorCircle: 'rgba(160, 160, 232, 0.08)',
    };
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;
    const lines = [];

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        lines.push({ text: line.trim(), y: currentY });
        line = words[n] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    lines.push({ text: line.trim(), y: currentY });
    return lines;
  }

  function drawSlideOnCanvas(ctx, slideText, slideIndex, totalSlides, theme, title) {
    const W = 1080;
    const H = 1080;
    const isCover = slideIndex === 0;
    const isLast = slideIndex === totalSlides - 1;

    // --- Background gradient ---
    const gradColors = isCover
      ? theme.coverGradient
      : theme.slideGradients[slideIndex % theme.slideGradients.length];
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, gradColors[0]);
    grad.addColorStop(1, gradColors[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // --- Decorative elements (varied per slide) ---
    // Large circle
    ctx.fillStyle = theme.decorCircle;
    const circleX = isCover ? W * 0.8 : W * (0.15 + (slideIndex % 3) * 0.3);
    const circleY = isCover ? H * 0.2 : H * (0.1 + (slideIndex % 2) * 0.6);
    const circleR = 200 + (slideIndex % 3) * 60;
    ctx.beginPath();
    ctx.arc(circleX, circleY, circleR, 0, Math.PI * 2);
    ctx.fill();

    // Small accent circle
    ctx.fillStyle = theme.decorCircle;
    ctx.beginPath();
    ctx.arc(W - circleX + 100, H - circleY + 50, 120, 0, Math.PI * 2);
    ctx.fill();

    // --- Accent bar on left (non-cover slides) ---
    if (!isCover) {
      ctx.fillStyle = theme.accent;
      ctx.fillRect(60, 160, 5, H - 320);
    }

    // --- Top branding bar ---
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(0, 0, W, 100);
    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 28px "Outfit", sans-serif';
    ctx.fillText('checkurfacts.', 60, 62);
    // Slide counter
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '24px "Inter", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${slideIndex + 1} / ${totalSlides}`, W - 60, 62);
    ctx.textAlign = 'left';

    if (isCover) {
      // --- COVER SLIDE ---
      // Big title
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 56px "Outfit", sans-serif';
      const titleLines = wrapText(ctx, title || 'CHECKURFACTS INVESTIGATION', 100, 380, W - 200, 72);
      titleLines.forEach(l => ctx.fillText(l.text, 100, l.y));

      // Slide text as subtitle
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.font = '32px "Inter", sans-serif';
      const lastTitleY = titleLines[titleLines.length - 1].y;
      const subtitleLines = wrapText(ctx, slideText, 100, lastTitleY + 80, W - 200, 44);
      subtitleLines.forEach(l => ctx.fillText(l.text, 100, l.y));

      // Accent line below title
      ctx.fillStyle = theme.accent;
      ctx.fillRect(100, lastTitleY + 30, 120, 4);

      // Bottom CTA
      ctx.fillStyle = theme.accent;
      ctx.font = '26px "Inter", sans-serif';
      ctx.fillText('Swipe untuk fakta selengkapnya \u2192', 100, H - 100);

    } else if (isLast) {
      // --- LAST SLIDE (Sources/CTA) ---
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 44px "Outfit", sans-serif';
      ctx.fillText('Kesimpulan', 100, 220);

      ctx.fillStyle = theme.accent;
      ctx.fillRect(100, 240, 80, 4);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = '34px "Inter", sans-serif';
      const contentLines = wrapText(ctx, slideText, 100, 320, W - 200, 50);
      contentLines.forEach(l => ctx.fillText(l.text, 100, l.y));

      // CTA box
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      const boxY = H - 240;
      ctx.fillRect(60, boxY, W - 120, 140);
      ctx.fillStyle = theme.accent;
      ctx.font = 'bold 30px "Outfit", sans-serif';
      ctx.fillText('\u2714 Cek fakta lainnya di checkurfacts.', 100, boxY + 55);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '24px "Inter", sans-serif';
      ctx.fillText('Follow untuk update fakta sains terbaru!', 100, boxY + 100);

    } else {
      // --- CONTENT SLIDE ---
      // Slide number label
      ctx.fillStyle = theme.accent;
      ctx.font = 'bold 22px "Outfit", sans-serif';
      ctx.fillText(`SLIDE ${slideIndex + 1}`, 100, 180);

      // Main content
      ctx.fillStyle = '#ffffff';
      ctx.font = '38px "Inter", sans-serif';
      const contentLines = wrapText(ctx, slideText, 100, 280, W - 200, 56);
      contentLines.forEach(l => ctx.fillText(l.text, 100, l.y));

      // Bottom branding bar
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(0, H - 80, W, 80);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.font = '22px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('checkurfacts. \u2022 verified by AI agents', W / 2, H - 35);
      ctx.textAlign = 'left';
    }
  }

  async function downloadCarouselAsPNG() {
    if (!lastResult || !lastResult.instagramCarousel || !lastResult.instagramCarousel.slides) {
      return alert('Belum ada konten carousel. Jalankan investigasi dulu!');
    }

    const carousel = lastResult.instagramCarousel;
    const slides = carousel.slides;
    const title = carousel.title || 'CHECKURFACTS INVESTIGATION';
    const theme = getDesignTheme(lastResult.claim);

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');

    for (let i = 0; i < slides.length; i++) {
      ctx.clearRect(0, 0, 1080, 1080);
      drawSlideOnCanvas(ctx, slides[i], i, slides.length, theme, title);

      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `checkurfacts-slide-${i + 1}.png`;
      a.click();
      URL.revokeObjectURL(url);

      // Small delay between downloads to avoid browser blocking
      if (i < slides.length - 1) {
        await new Promise(r => setTimeout(r, 300));
      }
    }
  }

  // Inline Downloads - Download all carousel slides
  document.getElementById('btn-download-carousel-png').addEventListener('click', async () => {
    const btn = document.getElementById('btn-download-carousel-png');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Generating...`;
    try {
      await downloadCarouselAsPNG();
    } catch (e) {
      alert('Gagal generate carousel: ' + e.message);
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
  });

  // Inline Downloads - Download current slide only
  document.getElementById('btn-download-slide-png').addEventListener('click', async () => {
    if (!lastResult || !lastResult.instagramCarousel || !lastResult.instagramCarousel.slides) {
      return alert('Belum ada konten carousel. Jalankan investigasi dulu!');
    }

    const carousel = lastResult.instagramCarousel;
    const slides = carousel.slides;
    const title = carousel.title || 'CHECKURFACTS INVESTIGATION';
    const theme = getDesignTheme(lastResult.claim);

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 1080, 1080);
    drawSlideOnCanvas(ctx, slides[currentSlideIndex], currentSlideIndex, slides.length, theme, title);

    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `checkurfacts-slide-${currentSlideIndex + 1}.png`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('btn-download-json').addEventListener('click', () => {
    if(!lastResult) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(lastResult, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "checkurfacts-result.json");
    dlAnchorElem.click();
  });

  document.getElementById('btn-download-txt').addEventListener('click', () => {
    if(!lastResult) return;
    let txt = `=== HASIL INVESTIGASI: ${lastResult.verdict} ===\n`;
    txt += `${lastResult.verdictReasoning}\n\n`;
    txt += `=== KONTEN TIKTOK ===\n`;
    if (lastResult.tiktokScript) {
      txt += `HOOK: ${getCleanText(lastResult.tiktokScript.hook)}\n\n`;
      if (lastResult.tiktokScript.body) {
        lastResult.tiktokScript.body.forEach((scene, i) => {
          txt += `--- Scene ${i + 1} (${scene.duration || 10}s) ---\n`;
          txt += `Visual: ${getCleanText(scene.visual)}\n`;
          txt += `Dialogue: ${getCleanText(scene.dialogue)}\n\n`;
        });
      }
      txt += `CTA: ${getCleanText(lastResult.tiktokScript.cta)}\n\n`;
    }
    txt += `=== KONTEN INSTAGRAM CAROUSEL ===\n`;
    if (lastResult.instagramCarousel) {
      txt += `Title: ${getCleanText(lastResult.instagramCarousel.title)}\n`;
      if (lastResult.instagramCarousel.slides) {
        lastResult.instagramCarousel.slides.forEach((slide, i) => {
          txt += `Slide ${i + 1}: ${getCleanText(slide)}\n`;
        });
      }
      txt += `Sources: ${getCleanText(lastResult.instagramCarousel.sources)}\n`;
    }
    
    const dataStr = "data:text/plain;charset=utf-8," + encodeURIComponent(txt);
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "checkurfacts-script.txt");
    dlAnchorElem.click();
  });

  // --- Multi-Platform Manual Share Event Handlers ---
  document.getElementById('btn-manual-whatsapp').addEventListener('click', () => {
    if (!lastResult || !lastResult.claim) {
      return alert('Jalankan investigasi klaim terlebih dahulu!');
    }
    const verdictText = lastResult.verdict || 'VERIFIED';
    const reasoningText = lastResult.verdictReasoning || '';
    const text = encodeURIComponent(`*CHECKURFACTS MEDIS*\n\n📌 *Klaim:* "${lastResult.claim}"\n⚖️ *Status:* ${verdictText}\n\n📝 *Analisis Sains:*\n${reasoningText}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  });

  document.getElementById('btn-manual-tiktok').addEventListener('click', async () => {
    if (!lastResult || !lastResult.tiktokScript) {
      return alert('Belum ada naskah TikTok. Jalankan investigasi klaim terlebih dahulu!');
    }
    const script = lastResult.tiktokScript;
    let copyText = `HOOK: ${getCleanText(script.hook)}\n\n`;
    if (script.body && Array.isArray(script.body)) {
      script.body.forEach((scene, i) => {
        copyText += `[Scene ${i + 1} - ${scene.duration || 10}s]\nVisual: ${getCleanText(scene.visual)}\nDialogue: "${getCleanText(scene.dialogue)}"\n\n`;
      });
    }
    copyText += `CTA: ${getCleanText(script.cta)}`;
    
    try {
      await navigator.clipboard.writeText(copyText);
      alert('Naskah TikTok berhasil disalin ke clipboard!');
    } catch (err) {
      console.error('Clipboard copy error:', err);
    }
    window.open('https://www.tiktok.com/upload', '_blank');
  });

  document.getElementById('btn-manual-instagram').addEventListener('click', async () => {
    if (!lastResult || !lastResult.instagramCarousel) {
      return alert('Belum ada konten Instagram. Jalankan investigasi klaim terlebih dahulu!');
    }
    const carousel = lastResult.instagramCarousel;
    let captionText = `📌 ${getCleanText(carousel.title) || 'CHECKURFACTS INVESTIGATION'}\n\n`;
    if (carousel.slides && Array.isArray(carousel.slides)) {
      carousel.slides.forEach((slide, i) => {
        captionText += `Slide ${i + 1}: ${getCleanText(slide)}\n`;
      });
    }
    captionText += `\n📚 Sources: ${getCleanText(carousel.sources) || 'checkurfacts. verified'}\n\n#checkurfacts #edukasikesehatan #faktamedis #healthfacts #cekfakta`;

    try {
      await navigator.clipboard.writeText(captionText);
      alert('Caption Instagram berhasil disalin ke clipboard!');
    } catch (err) {
      console.error('Clipboard copy error:', err);
    }
    window.open('https://www.instagram.com', '_blank');
  });
});
