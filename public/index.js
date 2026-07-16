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
      
      if (targetId === 'view-scheduler') {
        loadScheduler();
      }
    });
  });

  // Suggestion Buttons
  document.querySelectorAll('.btn-suggestion').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('input-claim').value = btn.getAttribute('data-claim');
    });
  });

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
  let currentSlideIndex = 0;
  let instagramSlides = [];
  let instagramTitle = "";
  let instagramSources = "";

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
      { text: '> [Agent 2] Research & Debate Agent searching PubMed/Scopus...', class: 'agent2' },
      { text: '> [Agent 2] Extracting PRO & CONTRA arguments...', class: 'agent2' },
      { text: '> [Agent 3] Judge Agent evaluating evidence...', class: 'agent3' },
      { text: '> [Agent 4] Content Creator Agents generating scripts...', class: 'agent4' }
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

  function renderTikTokStoryboard(script) {
    const container = document.getElementById('tiktok-script-output');
    container.innerHTML = '';
    
    if (!script) {
      container.innerHTML = '<p class="text-secondary">No script data available.</p>';
      return;
    }

    let html = `
      <div class="storyboard-container">
        <!-- Hook Section -->
        <div class="storyboard-hook">
          <span class="badge-hook"><i class="fa-solid fa-fire"></i> HOOK (0-3s)</span>
          <div class="hook-text">"${script.hook}"</div>
        </div>
        
        <!-- Scenes Section -->
        <div class="storyboard-scenes">
    `;

    if (script.body && Array.isArray(script.body)) {
      script.body.forEach((scene, index) => {
        html += `
          <div class="storyboard-scene-card">
            <div class="scene-header">
              <span class="scene-number">Scene ${index + 1}</span>
              <span class="scene-duration"><i class="fa-regular fa-clock"></i> ${scene.duration || 10}s</span>
            </div>
            <div class="scene-content">
              <div class="scene-visual">
                <div class="scene-label"><i class="fa-solid fa-video"></i> VISUAL CUE</div>
                <p>${scene.visual}</p>
              </div>
              <div class="scene-dialogue">
                <div class="scene-label"><i class="fa-solid fa-volume-high"></i> VOICE / DIALOGUE</div>
                <p>"${scene.dialogue}"</p>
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
          <div class="cta-text">${script.cta}</div>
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
            <div class="ig-slide-card" id="ig-slide-card-element">
              <!-- Slide Header -->
              <div class="ig-slide-title" id="ig-slide-title-element"></div>
              <!-- Slide Body -->
              <div class="ig-slide-body" id="ig-slide-body-element"></div>
              <!-- Slide Footer branding -->
              <div class="ig-slide-footer">
                <span class="ig-watermark">checkurfacts.</span>
                <span class="ig-slide-counter" id="ig-slide-counter-element"></span>
              </div>
            </div>
            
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
            <div class="ig-grid-body">${slide}</div>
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
    const card = document.getElementById('ig-slide-card-element');
    const titleEl = document.getElementById('ig-slide-title-element');
    const bodyEl = document.getElementById('ig-slide-body-element');
    const counterEl = document.getElementById('ig-slide-counter-element');
    const dotsContainer = document.getElementById('ig-dots-container');

    if (!card || !instagramSlides.length) return;

    // Set content
    titleEl.textContent = instagramTitle;
    
    // Choose cover image based on claim topic
    let imgName = 'default.png';
    const claimLower = (lastResult?.claim || "").toLowerCase();
    if (claimLower.includes('kopi') || claimLower.includes('kafein')) {
      imgName = 'coffee.png';
    } else if (claimLower.includes('kolagen') || claimLower.includes('keriput')) {
      imgName = 'collagen.png';
    } else if (claimLower.includes('seledri') || claimLower.includes('detoks')) {
      imgName = 'detox.png';
    }

    if (currentSlideIndex === 0) {
      card.style.background = `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.85)), url('/assets/${imgName}') center/cover no-repeat`;
      bodyEl.innerHTML = `
        <div class="ig-cover-content">
          <div class="ig-cover-text-overlay">${instagramSlides[0]}</div>
        </div>
      `;
    } else {
      bodyEl.innerHTML = `<div class="ig-standard-slide-text">${instagramSlides[currentSlideIndex]}</div>`;
      // Apply standard background themes
      const themes = [
        'linear-gradient(135deg, #1e1b4b, #311042)',
        'linear-gradient(135deg, #0f172a, #1e293b)',
        'linear-gradient(135deg, #1e1b4b, #111827)',
        'linear-gradient(135deg, #311042, #111827)',
        'linear-gradient(135deg, #022c22, #064e3b)'
      ];
      card.style.background = themes[currentSlideIndex % themes.length];
    }
    
    counterEl.textContent = `${currentSlideIndex + 1} / ${instagramSlides.length}`;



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

    // Debate Panels
    const renderPoints = (ulId, points) => {
      const ul = document.getElementById(ulId);
      ul.innerHTML = '';
      if(points && Array.isArray(points)) {
        points.forEach(pt => {
          ul.innerHTML += `<li>${formatScientificText(pt)}</li>`;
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

  document.getElementById('btn-schedule-tiktok').addEventListener('click', () => {
    if(lastResult) scheduleContent('tiktok', lastResult.tiktokScript);
  });
  document.getElementById('btn-schedule-instagram').addEventListener('click', () => {
    if(lastResult) scheduleContent('instagram', lastResult.instagramCarousel);
  });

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

  // Downloads Hub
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
    txt += `=== KONTEN TIKTOK ===\n${JSON.stringify(lastResult.tiktokScript, null, 2)}\n\n`;
    txt += `=== KONTEN INSTAGRAM ===\n${JSON.stringify(lastResult.instagramCarousel, null, 2)}\n`;
    
    const dataStr = "data:text/plain;charset=utf-8," + encodeURIComponent(txt);
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "checkurfacts-script.txt");
    dlAnchorElem.click();
  });
});
