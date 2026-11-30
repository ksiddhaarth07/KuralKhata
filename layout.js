const KuralApp = (() => {
  const NAV_ITEMS = [
    { id: 'counter', label: 'Dashboard', tab: 'Counter', href: 'index.html', icon: 'home' },
    { id: 'customers', label: 'Customer Khata', tab: 'Khata', href: 'customers.html', icon: 'users' },
    { id: 'receipts', label: 'Bills & UPI QR', tab: 'Bills', href: 'receipts.html', icon: 'qr' },
    { id: 'analytics', label: 'Daily Hisab', tab: 'Hisab', href: 'analytics.html', icon: 'chart' }
  ];

  const ICONS = {
    home: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>',
    mic: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"></rect><path d="M5 10v2a7 7 0 0 0 14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>',
    users: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path></svg>',
    qr: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><path d="M14 14h3v3h-3zM18 18h3v3h-3z"></path></svg>',
    receipt: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2H4z"></path><line x1="8" y1="8" x2="16" y2="8"></line><line x1="8" y1="12" x2="14" y2="12"></line></svg>',
    chart: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>',
    settings: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
    shop: '<svg viewBox="0 0 48 48" width="44" height="44" fill="none"><rect x="6" y="20" width="36" height="22" rx="3" fill="#FFFDF5" stroke="#111" stroke-width="3"/><path d="M4 20l4-12h32l4 12H4z" fill="#FF6B8B" stroke="#111" stroke-width="3"/><rect x="19" y="28" width="10" height="14" fill="#FFE66D" stroke="#111" stroke-width="2.5"/><path d="M16 8v12M32 8v12" stroke="#111" stroke-width="2.5"/></svg>',
    megaphone: '<svg viewBox="0 0 72 56" width="66" height="52" fill="none"><rect x="16" y="6" width="40" height="44" rx="4" transform="rotate(8 36 28)" fill="#FFFDF5" stroke="#111" stroke-width="3"/><rect x="28" y="2" width="16" height="8" rx="2" fill="#C49BFF" stroke="#111" stroke-width="2.5"/><path d="M24 22l4 4 8-8M24 34l4 4 8-8" stroke="#00E676" stroke-width="2.5" stroke-linecap="round"/><line x1="40" y1="22" x2="48" y2="22" stroke="#111" stroke-width="2.5"/><line x1="40" y1="34" x2="48" y2="34" stroke="#111" stroke-width="2.5"/></svg>',
    storefront: '<svg viewBox="0 0 110 86" width="104" height="80" fill="none"><rect x="14" y="34" width="82" height="46" rx="4" fill="#FFFDF5" stroke="#111" stroke-width="3"/><path d="M8 34l8-20h78l8 20H8z" fill="#FF6B8B" stroke="#111" stroke-width="3"/><rect x="44" y="48" width="22" height="32" fill="#FFE66D" stroke="#111" stroke-width="2.5"/><rect x="22" y="46" width="14" height="14" fill="#7CE8C8" stroke="#111" stroke-width="2.5"/><rect x="74" y="46" width="14" height="14" fill="#7CE8C8" stroke="#111" stroke-width="2.5"/></svg>',
    printer: '<svg viewBox="0 0 96 76" width="88" height="70" fill="none"><rect x="26" y="4" width="44" height="28" rx="3" fill="#FFFDF5" stroke="#111" stroke-width="3"/><line x1="34" y1="13" x2="62" y2="13" stroke="#111" stroke-width="2.5"/><line x1="34" y1="20" x2="56" y2="20" stroke="#111" stroke-width="2.5"/><rect x="10" y="28" width="76" height="40" rx="8" fill="#C49BFF" stroke="#111" stroke-width="3"/><rect x="22" y="46" width="52" height="10" rx="4" fill="#FFFDF5" stroke="#111" stroke-width="2.5"/><circle cx="72" cy="37" r="4" fill="#7CE8C8" stroke="#111" stroke-width="2"/></svg>'
  };

  let currentPage = 'counter';
  let currentLang = 'en-IN';
  let continuousMode = false;
  let rearmTimer = null;
  let spaceHeld = false;
  let pendingCandidate = null;
  let optimisticLockTimer = null;
  let highlightedCustomer = '';
  let globalSearchQuery = '';
  let onDataChanged = () => {};

  function escapeHTML(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatINR(value) {
    return `₹${Number(value || 0).toLocaleString('en-IN')}`;
  }

  function buildAvatarStackHTML(limit = 4) {
    const names = StorageEngine.getCustomerNames();
    const shown = names.slice(0, limit).map((n) => `<span class="avatar-circle" title="${escapeHTML(n)}">${escapeHTML(n.slice(0, 2).toUpperCase())}</span>`).join('');
    const extra = names.length > limit ? `<span class="avatar-circle">+${names.length - limit}</span>` : '';
    return `<div class="avatar-stack">${shown}${extra}</div>`;
  }

  function buildReminderHref(customerName, balance) {
    const profile = StorageEngine.getProfile();
    const phone = StorageEngine.getCustomerPhone(customerName);
    const recent = StorageEngine.getCustomerHistory(customerName).slice(0, 3).map((h) => `• ${h.dateKey || ''} ${h.items}: ₹${h.amount}`).join('\n');
    const upiUri = `upi://pay?pa=${encodeURIComponent(profile.upiId)}&pn=${encodeURIComponent(profile.shopName)}&am=${balance}&cu=INR`;
    const msg = [
      `Vanakkam *${customerName}*,`,
      `Friendly reminder from *${profile.shopName}*.`,
      `Pending Khata Balance: *${formatINR(balance)}*`,
      recent ? `Recent items:\n${recent}` : '',
      `Pay via UPI: ${upiUri}`,
      `Nandri / Thank you!`
    ].filter(Boolean).join('\n');
    return `${phone ? `https://wa.me/91${phone}` : 'https://wa.me/'}?text=${encodeURIComponent(msg)}`;
  }

  function buildStatementHref(customerName, balance) {
    const profile = StorageEngine.getProfile();
    const phone = StorageEngine.getCustomerPhone(customerName);
    const items = StorageEngine.getCustomerHistory(customerName);
    const lines = items.slice(0, 12).map((h) => `• [${h.dateKey || ''} ${h.time}] ${h.intent === 'CREDIT' ? '+' : '-'}₹${h.amount} (${h.items})`);
    const upiUri = `upi://pay?pa=${encodeURIComponent(profile.upiId)}&pn=${encodeURIComponent(profile.shopName)}&am=${Math.max(0, balance)}&cu=INR`;
    const msg = [
      `*${profile.shopName} — Mini Statement*`,
      `Customer: *${customerName}*`,
      lines.length ? lines.join('\n') : '• Opening Balance / No recent voice logs',
      `*Total Pending Balance: ${formatINR(balance)}*`,
      balance > 0 ? `Pay via UPI: ${upiUri}` : 'Account Settled!'
    ].join('\n');
    return `${phone ? `https://wa.me/91${phone}` : 'https://wa.me/'}?text=${encodeURIComponent(msg)}`;
  }

  function renderShell(pageId) {
    currentPage = pageId;
    const frame = document.getElementById('appFrame');
    const tpl = document.getElementById('pageContent');
    const pageHTML = tpl ? tpl.innerHTML : '';
    const profile = StorageEngine.getProfile();

    const sideNavHTML = NAV_ITEMS.map((item) => `
      <a href="${item.href}" class="nav-pill${item.id === pageId ? ' is-active' : ''}">
        ${ICONS[item.icon]}
        <span>${escapeHTML(item.label)}</span>
      </a>
    `).join('');

    const tabsHTML = NAV_ITEMS.map((item) => `
      <a href="${item.href}" class="folder-tab${item.id === pageId ? ' is-active' : ''}">
        ${ICONS[item.icon]}
        <span>${escapeHTML(item.tab)}</span>
      </a>
    `).join('');

    const activeItem = NAV_ITEMS.find((i) => i.id === pageId) || NAV_ITEMS[0];

    frame.innerHTML = `
      <aside class="left-sidebar" aria-label="Main Navigation">
        <div>
          <div class="brand-box">
            <div class="brand-logo-svg">${ICONS.shop}</div>
            <h2 class="brand-title">KuralKhata</h2>
            <span class="brand-pill">Voice • Bills • Khata</span>
          </div>
          <nav class="side-nav">${sideNavHTML}</nav>
        </div>
        <div class="sidebar-footer">
          <a href="analytics.html" class="nav-pill">${ICONS.settings}<span>Settings</span></a>
          <div style="display:flex;justify-content:center;margin-top:6px;">${ICONS.storefront}</div>
        </div>
      </aside>

      <main class="center-pane">
        <header class="top-header">
          <div class="hero-brand">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <h1>Kural<span>Khata</span></h1>
              <span class="page-title-pill">${escapeHTML(activeItem.label)}</span>
            </div>
            <button id="shopLocBtn" class="shop-loc-btn" type="button" title="Click to edit shop profile & UPI ID">
              <span>📍 ${escapeHTML(profile.shopName)}</span>
            </button>
          </div>
          <div class="search-bar-wrap">
            <span>🔍</span>
            <input id="globalSearchInput" type="search" placeholder="Search customer, bill, or item..." aria-label="Search customer, bill, or item" />
            <span class="kbd-badge">Ctrl + K</span>
          </div>
          <div class="header-actions">
            <a href="customers.html" class="icon-btn" title="Overdue alerts">
              🔔<span class="notif-dot"></span>
            </a>
            <button id="headerShopBtn" class="shop-pill-btn" type="button" title="Shop & UPI Payment Settings">
              <span>🏪</span><span>▾</span>
            </button>
          </div>
        </header>

        <section id="shopProfileEditor" class="card" style="background:var(--mustard);" hidden>
          <div class="card-header" style="margin-bottom:8px;">
            <h2>SHOP &amp; UPI PAYMENT SETTINGS</h2>
          </div>
          <div class="form-grid">
            <label style="font-size:0.72rem;font-weight:800;">Shop Name
              <input id="shopNameInput" class="form-input" style="width:100%;margin-top:4px;" type="text" maxlength="60" placeholder="Shop Name" />
            </label>
            <label style="font-size:0.72rem;font-weight:800;">UPI Payment ID
              <input id="shopUpiInput" class="form-input mono" style="width:100%;margin-top:4px;" type="text" maxlength="60" placeholder="shopkeeper@upi" />
            </label>
          </div>
          <div class="btn-group">
            <button id="saveProfileBtn" class="btn btn-mint" type="button">SAVE SETTINGS</button>
            <button id="cancelProfileBtn" class="btn" type="button">CANCEL</button>
          </div>
        </section>

        <div id="centerCol" style="display:flex;flex-direction:column;gap:14px;">${pageHTML}</div>
      </main>

      <aside class="voice-sidebar" id="voiceConsole" aria-label="Live Voice Terminal">
        <div class="sidebar-top">
          <span class="console-tag">${ICONS.mic} Live Voice Terminal</span>
          <span id="micStateBadge" class="badge badge-idle">• READY</span>
        </div>

        <div class="voice-meta-row">
          <span id="micPermPill" class="voice-meta-pill">Mic: Checking</span>
          <span id="detectedLangPill" class="voice-meta-pill">Detected: EN</span>
        </div>

        <div class="sidebar-controls">
          <button id="langToggleBtn" class="pill-switch" type="button">Lang: EN / தமிழ் ▾</button>
          <button id="continuousBtn" class="pill-switch" type="button" aria-pressed="false">Counter: OFF</button>
        </div>

        <button id="micBtn" type="button" aria-label="Tap and speak transaction">
          ${ICONS.mic}
          <span id="micBtnLabel" class="mic-label">Tap to Speak</span>
        </button>

        <div class="spacebar-pill">or hold <strong>Spacebar</strong></div>
        <div id="status" class="status-line">Ready for Tamil or English voice</div>

        <div id="waveformBars" class="waveform-bars" aria-hidden="true">
          <span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span>
          <span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span>
          <span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span>
          <span class="wave-bar"></span><span class="wave-bar"></span>
        </div>

        <div class="mic-meter-wrap" aria-label="Microphone Volume Level">
          <span class="mic-meter-label">MIC</span>
          <div class="mic-meter-track"><div id="micMeterFill" class="mic-meter-fill"></div></div>
        </div>

        <div id="alertBanner" class="alert-banner" role="alert" hidden>
          <span id="alertText"></span>
          <button id="alertCloseBtn" class="alert-close" type="button" aria-label="Dismiss alert">✕</button>
        </div>

        <div class="transcript-card">
          <div class="transcript-head">📄 Transcript</div>
          <div id="transcriptBox" class="transcript-box" aria-live="polite">Waiting for voice input...</div>
          <div id="recentCmdLine" class="mono" style="font-size:0.7rem;color:#555;margin-top:4px;" hidden></div>
          <div id="correctionPill" class="correction-pill" hidden></div>
        </div>

        <details class="voice-examples">
          <summary>Try: <code>"Murugan 2 kg arisi 250 credit"</code> ▾</summary>
          <ul>
            <li><code>"Senthil gave 500 rupees cash"</code></li>
            <li><code>"Murugan 340 bill 200 cash paid balance credit"</code></li>
            <li><code>"Expense 300 rupees milk delivery"</code></li>
            <li><code>"What is Murugan's balance?"</code></li>
          </ul>
        </details>

        <section id="latestCard" class="card receipt-card" aria-label="Latest Receipt" hidden></section>

        <div class="pos-printer-art" aria-hidden="true">${ICONS.printer}</div>
      </aside>
    `;

    // Wire shared top header profile editor & Ctrl+K search
    const toggleEditor = () => {
      const ed = document.getElementById('shopProfileEditor');
      const p = StorageEngine.getProfile();
      document.getElementById('shopNameInput').value = p.shopName;
      document.getElementById('shopUpiInput').value = p.upiId;
      ed.hidden = !ed.hidden;
    };
    document.getElementById('shopLocBtn').addEventListener('click', toggleEditor);
    document.getElementById('headerShopBtn').addEventListener('click', toggleEditor);
    document.getElementById('saveProfileBtn').addEventListener('click', () => {
      const p = StorageEngine.saveProfile(document.getElementById('shopNameInput').value, document.getElementById('shopUpiInput').value);
      document.getElementById('shopProfileEditor').hidden = true;
      document.getElementById('shopLocBtn').innerHTML = `<span>📍 ${escapeHTML(p.shopName)}</span>`;
      onDataChanged();
    });
    document.getElementById('cancelProfileBtn').addEventListener('click', () => {
      document.getElementById('shopProfileEditor').hidden = true;
    });

    const gSearch = document.getElementById('globalSearchInput');
    gSearch.addEventListener('input', () => {
      globalSearchQuery = gSearch.value.trim().toLowerCase();
      onDataChanged();
    });
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        gSearch.focus();
      }
    });
  }

  function clearOptimisticTimer() {
    if (optimisticLockTimer) {
      clearTimeout(optimisticLockTimer);
      optimisticLockTimer = null;
    }
  }

  function initVoiceSidebar() {
    const micBtn = document.getElementById('micBtn');
    const micBtnLabel = document.getElementById('micBtnLabel');
    const micStateBadge = document.getElementById('micStateBadge');
    const voiceConsole = document.getElementById('voiceConsole');
    const statusEl = document.getElementById('status');
    const transcriptBox = document.getElementById('transcriptBox');
    const correctionPill = document.getElementById('correctionPill');
    const micMeterFill = document.getElementById('micMeterFill');
    const langToggleBtn = document.getElementById('langToggleBtn');
    const continuousBtn = document.getElementById('continuousBtn');
    const alertBanner = document.getElementById('alertBanner');
    const alertText = document.getElementById('alertText');
    const alertCloseBtn = document.getElementById('alertCloseBtn');
    const latestCard = document.getElementById('latestCard');
    const micPermPill = document.getElementById('micPermPill');
    const detectedLangPill = document.getElementById('detectedLangPill');
    const recentCmdLine = document.getElementById('recentCmdLine');

    const setTerminalState = (state, msg) => {
      const map = {
        READY: { label: '• READY', cls: 'badge-idle' },
        LISTENING: { label: '• LISTENING', cls: 'badge-live' },
        PROCESSING: { label: '• PROCESSING', cls: 'badge-processing' },
        CONFIRMATION: { label: '• CONFIRM', cls: 'badge-confirm' },
        SUCCESS: { label: '• SUCCESS', cls: 'badge-success' },
        ERROR: { label: '• ERROR', cls: 'badge-error' }
      };
      const cfg = map[state] || map.READY;
      micStateBadge.textContent = cfg.label;
      micStateBadge.className = `badge ${cfg.cls}`;
      if (msg) statusEl.textContent = msg;
    };

    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'microphone' }).then((res) => {
        const updatePerm = () => { micPermPill.textContent = `Mic: ${res.state.toUpperCase()}`; };
        updatePerm();
        res.onchange = updatePerm;
      }).catch(() => { micPermPill.textContent = 'Mic: Browser Prompt'; });
    } else {
      micPermPill.textContent = 'Mic: Browser Prompt';
    }

    const showAlert = (msg, type = 'error') => {
      alertText.textContent = msg;
      alertBanner.className = `alert-banner alert-${type}`;
      alertBanner.hidden = false;
    };
    const hideAlert = () => { alertBanner.hidden = true; };

    const scheduleRearm = () => {
      if (rearmTimer) clearTimeout(rearmTimer);
      if (!continuousMode) return;
      rearmTimer = setTimeout(() => {
        if (continuousMode && !VoiceEngine.isActive()) VoiceEngine.start(currentLang);
      }, 1500);
    };
    const speakAndRearm = (msg) => VoiceEngine.speak(msg, currentLang, scheduleRearm);

    const renderReceiptCard = (tx, showOptimisticBar = false) => {
      latestCard.hidden = false;
      latestCard.className = 'card receipt-card';
      clearOptimisticTimer();
      const isCredit = tx.intent === 'CREDIT';
      const sign = isCredit ? '+' : '-';
      const profile = StorageEngine.getProfile();
      const phone = StorageEngine.getCustomerPhone(tx.customer);
      const upiUri = `upi://pay?pa=${encodeURIComponent(profile.upiId)}&pn=${encodeURIComponent(profile.shopName)}&am=${tx.newBalance}&cu=INR`;
      const waMsg = [
        `*${profile.shopName}*`,
        '_KuralKhata Digital Receipt_',
        `Customer: ${tx.customer}`,
        `Items: ${tx.items}`,
        `Entry: ${sign}₹${tx.amount} (${tx.intent})`,
        `*Pending Balance: ${formatINR(tx.newBalance)}*`,
        `Pay via UPI: ${upiUri}`
      ].join('\n');
      const waHref = `${phone ? `https://wa.me/91${phone}` : 'https://wa.me/'}?text=${encodeURIComponent(waMsg)}`;

      latestCard.innerHTML = `
        <div class="card-header" style="margin-bottom:6px;">
          <button id="editCustBtn" class="token-pill" type="button">${escapeHTML(tx.customer)} ✎</button>
          <button id="flipIntentBtn" class="badge token-pill ${isCredit ? 'badge-credit' : 'badge-paid'}" type="button">${tx.intent} ⇄</button>
        </div>
        <div id="editCustRow" class="edit-row" hidden>
          <input id="editCustInput" class="edit-input" type="text" value="${escapeHTML(tx.customer)}" />
          <button id="saveCustBtn" class="btn btn-secondary" type="button">SAVE</button>
        </div>
        <div class="receipt-row"><span>ITEMS</span><strong class="mono">${escapeHTML(tx.items)}</strong></div>
        <div class="receipt-row"><span>AMOUNT</span><button id="editAmtBtn" class="token-pill mono" type="button">${sign}${formatINR(tx.amount)} ✎</button></div>
        <div id="editAmtRow" class="edit-row" hidden>
          <button class="btn-nudge" data-delta="-10" type="button">-10</button>
          <button class="btn-nudge" data-delta="10" type="button">+10</button>
          <button class="btn-nudge" data-delta="50" type="button">+50</button>
          <input id="editAmtInput" class="edit-input mono" type="number" min="1" value="${tx.amount}" />
          <button id="saveAmtBtn" class="btn btn-secondary" type="button">SET</button>
        </div>
        <div class="receipt-row receipt-total"><span>BALANCE</span><strong class="mono">${formatINR(tx.newBalance)}</strong></div>
        ${showOptimisticBar ? `<div id="optimisticWrap" class="optimistic-wrap"><div class="optimistic-top"><span>LOCKING IN 3.5s...</span><button id="holdEditBtn" class="btn-nudge" type="button">✋ EDIT</button></div><div class="optimistic-track"><div class="optimistic-fill"></div></div></div>` : ''}
        ${tx.newBalance > 0 ? `<div class="qr-wrap"><canvas id="upiQrCanvas"></canvas><span class="qr-caption">SCAN TO PAY ${formatINR(tx.newBalance)}</span></div>` : ''}
        <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-wa" style="margin-top:8px;">WHATSAPP RECEIPT + UPI</a>
      `;

      if (tx.newBalance > 0 && typeof QRGenerator !== 'undefined') {
        QRGenerator.drawToCanvas(document.getElementById('upiQrCanvas'), upiUri, 128);
      }

      if (showOptimisticBar) {
        const wrap = document.getElementById('optimisticWrap');
        optimisticLockTimer = setTimeout(() => { if (wrap) wrap.hidden = true; }, 3500);
        document.getElementById('holdEditBtn').addEventListener('click', () => {
          clearOptimisticTimer();
          if (wrap) wrap.hidden = true;
          document.getElementById('editAmtRow').hidden = false;
        });
      }

      document.getElementById('editCustBtn').addEventListener('click', () => { clearOptimisticTimer(); const r = document.getElementById('editCustRow'); r.hidden = !r.hidden; });
      document.getElementById('saveCustBtn').addEventListener('click', () => {
        const next = document.getElementById('editCustInput').value.trim();
        if (!next) return;
        const upd = StorageEngine.updateTransaction(tx.id, { customer: next });
        if (upd) { highlightedCustomer = upd.customer; renderReceiptCard(upd, false); onDataChanged(); }
      });
      document.getElementById('flipIntentBtn').addEventListener('click', () => {
        clearOptimisticTimer();
        const upd = StorageEngine.updateTransaction(tx.id, { intent: tx.intent === 'CREDIT' ? 'PAID' : 'CREDIT' });
        if (upd) { renderReceiptCard(upd, false); onDataChanged(); }
      });
      document.getElementById('editAmtBtn').addEventListener('click', () => { clearOptimisticTimer(); const r = document.getElementById('editAmtRow'); r.hidden = !r.hidden; });
      latestCard.querySelectorAll('.btn-nudge').forEach((b) => {
        if (!b.dataset.delta) return;
        b.addEventListener('click', () => {
          const inp = document.getElementById('editAmtInput');
          inp.value = String(Math.max(1, Number(inp.value || 0) + Number(b.dataset.delta)));
        });
      });
      document.getElementById('saveAmtBtn').addEventListener('click', () => {
        const val = Number(document.getElementById('editAmtInput').value);
        if (!Number.isFinite(val) || val <= 0) return;
        const upd = StorageEngine.updateTransaction(tx.id, { amount: val });
        if (upd) { renderReceiptCard(upd, false); onDataChanged(); }
      });
    };

    const renderPendingCard = (candidate) => {
      latestCard.hidden = false;
      latestCard.className = 'card receipt-card receipt-pending';
      const isCredit = candidate.intent === 'CREDIT';
      latestCard.innerHTML = `
        <div class="card-header">
          <strong>CONFIRMATION PREVIEW</strong>
          <span class="badge badge-confirm">${candidate.confidence}% CONF</span>
        </div>
        <div class="receipt-row"><span>CUSTOMER</span><strong>${escapeHTML(candidate.customer)}</strong></div>
        <div class="receipt-row"><span>AMOUNT</span><strong class="mono">${formatINR(candidate.amount)}</strong></div>
        <div class="receipt-row"><span>TYPE</span><span class="badge ${isCredit ? 'badge-credit' : 'badge-paid'}">${isCredit ? 'Credit (Kadan)' : 'Cash (Paid)'}</span></div>
        <div class="receipt-row"><span>DESCRIPTION</span><strong class="mono">${escapeHTML(candidate.items)}</strong></div>
        <div id="pEditBox" class="edit-row" hidden>
          <input id="pCustInput" class="edit-input" type="text" value="${escapeHTML(candidate.customer)}" placeholder="Customer" />
          <input id="pAmtInput" class="edit-input mono" type="number" min="1" value="${candidate.amount}" placeholder="Amount" />
          <button id="pFlipTypeBtn" class="btn btn-secondary" type="button">${isCredit ? 'Credit ⇄ Cash' : 'Cash ⇄ Credit'}</button>
          <input id="pItemsInput" class="edit-input" style="flex-basis:100%;" type="text" value="${escapeHTML(candidate.items)}" placeholder="Description" />
          <button id="pApplyEditBtn" class="btn btn-mint" type="button">APPLY EDIT</button>
        </div>
        <div class="btn-group" style="margin-top:10px;">
          <button id="confirmPendingBtn" class="btn btn-mint" type="button">✓ Confirm</button>
          <button id="editPendingBtn" class="btn btn-secondary" type="button">✎ Edit</button>
          <button id="discardPendingBtn" class="btn btn-danger" type="button">✕ Cancel</button>
        </div>
      `;
      document.getElementById('editPendingBtn').addEventListener('click', () => {
        document.getElementById('pEditBox').hidden = !document.getElementById('pEditBox').hidden;
      });
      document.getElementById('pFlipTypeBtn').addEventListener('click', () => {
        candidate.intent = candidate.intent === 'CREDIT' ? 'PAID' : 'CREDIT';
        renderPendingCard(candidate);
      });
      document.getElementById('pApplyEditBtn').addEventListener('click', () => {
        const nextCust = document.getElementById('pCustInput').value.trim();
        const nextAmt = Number(document.getElementById('pAmtInput').value);
        const nextItems = document.getElementById('pItemsInput').value.trim();
        if (nextCust && nextCust !== candidate.customer) {
          StorageEngine.saveLearnedAlias(candidate.customer, nextCust);
          candidate.customer = nextCust;
        }
        if (Number.isFinite(nextAmt) && nextAmt > 0) candidate.amount = nextAmt;
        if (nextItems) candidate.items = nextItems;
        renderPendingCard(candidate);
      });
      document.getElementById('confirmPendingBtn').addEventListener('click', commitPending);
      document.getElementById('discardPendingBtn').addEventListener('click', () => {
        pendingCandidate = null;
        latestCard.hidden = true;
        setTerminalState('READY', 'Transaction cancelled');
      });
    };

    const commitPending = () => {
      if (!pendingCandidate) return;
      const toSave = pendingCandidate;
      pendingCandidate = null;
      const entry = StorageEngine.recordTransaction(toSave);
      if (entry.intent === 'CREDIT') StorageEngine.learnRatesFromTx(entry.items, entry.amount);
      statusEl.textContent = `Confirmed ${entry.customer}`;
      renderReceiptCard(entry, false);
      onDataChanged();
      speakAndRearm(`Confirmed ${entry.amount} rupees for ${entry.customer}.`);
    };

    const handleAlternatives = (alternatives) => {
      hideAlert();
      setTerminalState('PROCESSING', 'Analyzing voice command...');
      const parsed = VoiceParser.parseBest(alternatives, StorageEngine.getCustomerNames());
      if (parsed.rawText) {
        transcriptBox.textContent = parsed.rawText;
        recentCmdLine.textContent = `Last: "${parsed.rawText}"`;
        recentCmdLine.hidden = false;
        const isTamil = /[\u0B80-\u0BFF]/.test(parsed.rawText) || /\b(kadan|arisi|ennai|ruba|selavu|evlo|kuduthutaru)\b/i.test(parsed.rawText);
        detectedLangPill.textContent = isTamil ? 'Detected: தமிழ் / Tanglish' : 'Detected: EN-IN';
      }

      if (parsed.wasCorrected && (parsed.intent === 'CREDIT' || parsed.intent === 'PAID')) {
        correctionPill.textContent = `Heard: "${parsed.rawText}" → ${parsed.customer} • ₹${parsed.amount}`;
        correctionPill.hidden = false;
      } else {
        correctionPill.hidden = true;
      }

      if (parsed.intent === 'CONFIRM' && pendingCandidate) { commitPending(); return; }
      if (parsed.intent === 'UNDO') {
        const undone = StorageEngine.undoLast();
        if (undone) { latestCard.hidden = true; statusEl.textContent = `Undid ${undone.customer}`; speakAndRearm(`Cancelled last entry for ${undone.customer}.`); onDataChanged(); }
        return;
      }
      if (parsed.intent === 'SUMMARY') {
        const s = StorageEngine.getDailySummary();
        const msg = `Today you gave ${s.creditToday} rupees in credit, collected ${s.paidToday} rupees in cash, spent ${s.expensesToday} rupees on expenses, net cash in gala is ${s.netGalaCash} rupees, and total market udhaar is ${s.totalUdhaar} rupees.`;
        statusEl.textContent = `Gala Net: ${formatINR(s.netGalaCash)}`;
        showAlert(msg, 'info'); speakAndRearm(msg); return;
      }
      if (parsed.intent === 'EXPENSE') {
        if (!parsed.amount || parsed.amount <= 0) { showAlert('Say expense amount clearly.', 'warning'); return; }
        const exp = StorageEngine.recordExpense(parsed.items, parsed.amount);
        statusEl.textContent = `Selavu: -${formatINR(exp.amount)}`;
        showAlert(`Expense: ₹${exp.amount} (${exp.note})`, 'info');
        speakAndRearm(`Logged ${exp.amount} rupees expense for ${exp.note}.`);
        onDataChanged(); return;
      }
      if (parsed.intent === 'STATEMENT') {
        const ledger = StorageEngine.getLedger();
        if (parsed.customer && Object.prototype.hasOwnProperty.call(ledger, parsed.customer)) {
          highlightedCustomer = parsed.customer;
          window.open(buildStatementHref(parsed.customer, ledger[parsed.customer]), '_blank', 'noopener,noreferrer');
          speakAndRearm(`Opened mini statement for ${parsed.customer}.`);
          onDataChanged();
        }
        return;
      }
      if (parsed.intent === 'CHANGE') {
        const msg = `Give back ${parsed.changeDue} rupees change.`;
        statusEl.textContent = `Change: ${formatINR(parsed.changeDue)}`;
        showAlert(msg, 'info'); speakAndRearm(msg); return;
      }
      if (parsed.intent === 'SPLIT') {
        StorageEngine.recordTransaction({ customer: parsed.customer, items: `${parsed.items} (Cash)`, amount: parsed.cashPaid, intent: 'PAID', isSplit: true });
        const credTx = StorageEngine.recordTransaction({ customer: parsed.customer, items: `${parsed.items} (Balance)`, amount: parsed.creditBalance, intent: 'CREDIT', isSplit: true });
        highlightedCustomer = parsed.customer;
        statusEl.textContent = `Split: +₹${parsed.cashPaid} Cash, +₹${parsed.creditBalance} Credit`;
        renderReceiptCard(credTx, true); onDataChanged();
        speakAndRearm(`Logged ${parsed.cashPaid} cash and ${parsed.creditBalance} credit for ${parsed.customer}.`);
        return;
      }
      if (parsed.intent === 'SET_RATE') {
        const r = StorageEngine.setItemRate(parsed.items, parsed.amount);
        if (r) { statusEl.textContent = `${r.item} = ${formatINR(r.rate)}`; speakAndRearm(`Saved ${r.item} rate at ${r.rate} rupees.`); onDataChanged(); }
        return;
      }
      if (parsed.intent === 'SEND_REMINDER') {
        const bal = StorageEngine.getLedger()[parsed.customer] || 0;
        if (bal > 0) {
          highlightedCustomer = parsed.customer;
          window.open(buildReminderHref(parsed.customer, bal), '_blank', 'noopener,noreferrer');
          speakAndRearm(`Prepared payment reminder for ${parsed.customer}, ${bal} rupees.`);
          onDataChanged();
        }
        return;
      }
      if (parsed.intent === 'ADD_CUSTOMER') {
        if (parsed.customer) {
          const added = StorageEngine.addCustomer(parsed.customer, parsed.phone);
          highlightedCustomer = added.customer;
          statusEl.textContent = `Added ${added.customer}`;
          speakAndRearm(`Added customer ${added.customer}.`);
          onDataChanged();
        }
        return;
      }
      if (parsed.intent === 'QUERY_BALANCE') {
        const bal = StorageEngine.getLedger()[parsed.customer];
        if (bal !== undefined) {
          highlightedCustomer = parsed.customer;
          statusEl.textContent = `${parsed.customer}: ${formatINR(bal)}`;
          speakAndRearm(`${parsed.customer}'s pending balance is ${bal} rupees.`);
          onDataChanged();
        }
        return;
      }

      if ((!parsed.amount || parsed.amount <= 0) && parsed.intent === 'CREDIT') {
        const est = StorageEngine.estimateAmountFromItems(parsed.items);
        if (est.amount > 0) parsed.amount = est.amount;
      }
      if (!parsed.amount || parsed.amount <= 0) {
        setTerminalState('ERROR', 'Missing rupee amount');
        showAlert('Rupee amount not detected. Say amount clearly.', 'warning');
        speakAndRearm('Amount not detected. Please mention rupees clearly.');
        return;
      }

      highlightedCustomer = parsed.customer;
      if ((parsed.confidence ?? 100) < 75) {
        pendingCandidate = parsed;
        setTerminalState('CONFIRMATION', `Confirm ${parsed.customer} • ${formatINR(parsed.amount)}?`);
        renderPendingCard(parsed);
        speakAndRearm(`Confirm ${parsed.amount} rupees ${parsed.intent.toLowerCase()} for ${parsed.customer}?`);
        return;
      }

      const entry = StorageEngine.recordTransaction(parsed);
      if (entry.intent === 'CREDIT') StorageEngine.learnRatesFromTx(entry.items, entry.amount);
      const limit = StorageEngine.getCustomerLimit(entry.customer);
      const overLimit = entry.intent === 'CREDIT' && entry.newBalance > limit;
      setTerminalState('SUCCESS', `Saved ${entry.customer}: ${formatINR(entry.newBalance)}`);
      renderReceiptCard(entry, true);
      onDataChanged();

      const reply = overLimit
        ? `Added ${entry.amount} rupees for ${entry.customer}. Alert: Total balance is ${entry.newBalance} rupees, crossing the ${limit} rupee limit.`
        : entry.intent === 'CREDIT'
          ? `Added ${entry.amount} rupees credit for ${entry.customer}. Total balance is ${entry.newBalance} rupees.`
          : `Received ${entry.amount} rupees from ${entry.customer}. Balance is ${entry.newBalance} rupees.`;
      speakAndRearm(reply);
    };

    const setListeningUI = (listening) => {
      micBtn.classList.toggle('listening', listening);
      voiceConsole.classList.toggle('is-active', listening);
      micBtnLabel.textContent = listening ? 'Listening...' : 'Tap to Speak';
      const waveContainer = document.getElementById('waveformBars');
      if (waveContainer) waveContainer.classList.toggle('is-listening', listening);
      if (!listening) {
        micMeterFill.style.width = '0%';
        document.querySelectorAll('#waveformBars .wave-bar').forEach((b) => { b.style.height = '6px'; });
      }
      if (listening) {
        setTerminalState('LISTENING', 'Listening... Speak now');
      } else if (micStateBadge.textContent === '• LISTENING') {
        setTerminalState('READY', 'Ready for Tamil or English voice');
      }
    };

    VoiceEngine.init({
      onStart: () => { hideAlert(); setListeningUI(true); transcriptBox.textContent = '...'; },
      onVolume: (lvl) => {
        micMeterFill.style.width = `${lvl}%`;
        const bars = document.querySelectorAll('#waveformBars .wave-bar');
        bars.forEach((b, idx) => {
          const factor = 0.4 + ((idx % 4) * 0.2);
          b.style.height = `${Math.max(8, Math.min(34, 8 + Math.round(lvl * 0.28 * factor)))}px`;
        });
      },
      onInterim: (txt) => { transcriptBox.textContent = txt; },
      onFinal: (alts) => handleAlternatives(alts),
      onEnd: () => setListeningUI(false),
      onError: (err) => { setListeningUI(false); setTerminalState('ERROR', `Mic error: ${err}`); showAlert(`Voice error: ${err}`, 'error'); }
    });

    micBtn.addEventListener('click', () => { if (rearmTimer) clearTimeout(rearmTimer); VoiceEngine.toggle(currentLang); });
    langToggleBtn.addEventListener('click', () => {
      currentLang = currentLang === 'en-IN' ? 'ta-IN' : 'en-IN';
      langToggleBtn.textContent = currentLang === 'en-IN' ? 'Lang: EN / தமிழ் ▾' : 'Lang: தமிழ் / EN ▾';
      langToggleBtn.classList.toggle('is-on', currentLang === 'ta-IN');
    });
    continuousBtn.addEventListener('click', () => {
      continuousMode = !continuousMode;
      continuousBtn.textContent = `Counter: ${continuousMode ? 'ON' : 'OFF'}`;
      continuousBtn.classList.toggle('is-on', continuousMode);
    });
    alertCloseBtn.addEventListener('click', hideAlert);

    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !e.repeat && !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        spaceHeld = true;
        if (!VoiceEngine.isActive()) VoiceEngine.start(currentLang);
      }
    });
    document.addEventListener('keyup', (e) => {
      if (e.code === 'Space' && spaceHeld) {
        e.preventDefault();
        spaceHeld = false;
        if (VoiceEngine.isActive()) VoiceEngine.stop();
      }
    });

    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function drawStampedBillCanvas(canvas, tx) {
    if (!canvas || !tx) return;
    const ctx = canvas.getContext('2d');
    const profile = StorageEngine.getProfile();
    const w = 420;
    const h = 470;
    canvas.width = w;
    canvas.height = h;
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#FFE66D';
    ctx.fillRect(6, 6, w - 12, 74);
    ctx.strokeRect(6, 6, w - 12, 74);
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(profile.shopName.slice(0, 30), 20, 38);
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`UPI: ${profile.upiId} | ${tx.dateKey || StorageEngine.getTodayKey()} ${tx.time}`, 20, 62);
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`CUSTOMER: ${tx.customer}`, 20, 114);
    ctx.font = '14px monospace';
    ctx.fillText(`ITEMS: ${String(tx.items).slice(0, 38)}`, 20, 144);
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`ENTRY: ${tx.intent === 'CREDIT' ? '+' : '-'}₹${tx.amount}`, 20, 178);
    ctx.fillText(`PENDING BALANCE: ₹${tx.newBalance}`, 20, 210);
    ctx.save();
    ctx.translate(310, 145);
    ctx.rotate(-0.18);
    ctx.fillStyle = tx.intent === 'PAID' ? '#00E676' : '#FF6B8B';
    ctx.fillRect(-58, -22, 116, 44);
    ctx.strokeRect(-58, -22, 116, 44);
    ctx.fillStyle = '#111111';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tx.intent === 'PAID' ? 'PAID' : 'KADAN', 0, 7);
    ctx.restore();
    if (typeof QRGenerator !== 'undefined') {
      const upiUri = `upi://pay?pa=${encodeURIComponent(profile.upiId)}&pn=${encodeURIComponent(profile.shopName)}&am=${Math.max(1, tx.newBalance)}&cu=INR`;
      const tmp = document.createElement('canvas');
      if (QRGenerator.drawToCanvas(tmp, upiUri, 180)) ctx.drawImage(tmp, (w - tmp.width) / 2, 240);
    }
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('KURALKHATA DIGITAL RECEIPT', w / 2, 448);
    ctx.textAlign = 'left';
  }

  function renderActivityChart(range = 'TODAY') {
    const chartEl = document.getElementById('activityChart');
    if (!chartEl) return;
    const buckets = StorageEngine.getActivityBuckets(range);
    const maxVal = Math.max(0, ...buckets.map((b) => Math.max(b.credit, b.cash)));
    const peak = maxVal > 0 ? Math.ceil(maxVal / 500) * 500 : 1500;

    const yMax = document.getElementById('yMax');
    const yMid2 = document.getElementById('yMid2');
    const yMid1 = document.getElementById('yMid1');
    if (yMax) yMax.textContent = formatINR(peak);
    if (yMid2) yMid2.textContent = formatINR(Math.round((peak * 2) / 3));
    if (yMid1) yMid1.textContent = formatINR(Math.round(peak / 3));

    if (maxVal === 0) {
      chartEl.innerHTML = `<div class="chart-empty">No activity recorded for this period yet. Speak a sale or payment to see live bars.</div>`;
      return;
    }

    chartEl.innerHTML = buckets.map((b) => {
      const crPct = b.credit > 0 ? Math.max(6, Math.round((b.credit / peak) * 100)) : 0;
      const caPct = b.cash > 0 ? Math.max(6, Math.round((b.cash / peak) * 100)) : 0;
      return `
        <div class="bar-group" title="${b.lbl} — Credit: ${formatINR(b.credit)} | Cash: ${formatINR(b.cash)}">
          <div class="bar-pair">
            <div class="bar-col bar-credit" style="height:${crPct}%;${crPct === 0 ? 'border:none;' : ''}" title="Credit (${b.lbl}): ${formatINR(b.credit)}"></div>
            <div class="bar-col bar-cash" style="height:${caPct}%;${caPct === 0 ? 'border:none;' : ''}" title="Cash (${b.lbl}): ${formatINR(b.cash)}"></div>
          </div>
          <span class="bar-lbl">${b.lbl}</span>
        </div>
      `;
    }).join('');
  }

  function initPage(pageId) {
    renderShell(pageId);
    initVoiceSidebar();

    if (pageId === 'counter') {
      const renderCounter = () => {
        const hr = new Date().getHours();
        const greet = hr < 12 ? 'Good Morning! 👋' : hr < 17 ? 'Good Afternoon! 👋' : 'Good Evening! 👋';
        const gEl = document.getElementById('greetingText');
        if (gEl) gEl.textContent = greet;
        const mEl = document.getElementById('megaphoneSlot');
        if (mEl) mEl.innerHTML = ICONS.megaphone;

        const ins = StorageEngine.getDailyInsights();
        document.getElementById('creditTodayVal').textContent = formatINR(ins.newCreditGiven);
        document.getElementById('paidTodayVal').textContent = formatINR(ins.cashReceived);
        document.getElementById('totalUdhaarVal').textContent = formatINR(ins.totalOutstanding);

        const snapSales = document.getElementById('snapTotalSales');
        const snapTx = document.getElementById('snapTxCount');
        const snapExp = document.getElementById('snapExpenses');
        const snapNet = document.getElementById('snapNetGala');
        if (snapSales) snapSales.textContent = formatINR(ins.totalSales);
        if (snapTx) snapTx.textContent = String(ins.txCount);
        if (snapExp) snapExp.textContent = formatINR(ins.expensesToday);
        if (snapNet) snapNet.textContent = formatINR(ins.netGalaCash);

        const rangeEl = document.getElementById('activityRangeSelect');
        renderActivityChart(rangeEl ? rangeEl.value : 'TODAY');

        const dateFilterEl = document.getElementById('txDateFilter');
        const onlyToday = dateFilterEl && dateFilterEl.value === 'TODAY';
        const todayKey = StorageEngine.getTodayKey();
        const hist = StorageEngine.getHistory().filter((h) => {
          if (onlyToday && (h.dateKey || todayKey) !== todayKey) return false;
          if (!globalSearchQuery) return true;
          return h.customer.toLowerCase().includes(globalSearchQuery) || h.items.toLowerCase().includes(globalSearchQuery);
        });

        document.getElementById('liveFeedList').innerHTML = hist.length
          ? hist.slice(0, 8).map((h, i) => `
              <div class="tx-table-row" tabindex="0" role="button" data-tx-id="${h.id}" title="Click to view receipt">
                <span class="mono">#B${1040 + hist.length - i}</span>
                <span><span class="badge ${h.intent === 'PAID' ? 'badge-paid' : 'badge-credit'}">${h.intent === 'PAID' ? 'Cash Sale' : 'Credit Sale'}</span></span>
                <span>${escapeHTML(h.customer)}</span>
                <strong class="mono">${formatINR(h.amount)}</strong>
                <span class="mono" style="color:#555;">${escapeHTML(h.time)}</span>
                <span><span class="badge ${h.intent === 'PAID' ? 'badge-ok' : 'badge-idle'}">${h.isSplit ? 'Split' : h.intent === 'PAID' ? 'Settled' : 'Pending'}</span></span>
              </div>
            `).join('')
          : `
              <div class="empty-tx-box">
                ${ICONS.receipt}
                <p>No transactions recorded for this view yet.</p>
                <button id="emptyStartVoiceBtn" class="btn btn-secondary" type="button">🎙️ Start Voice Entry</button>
              </div>
            `;

        const emptyBtn = document.getElementById('emptyStartVoiceBtn');
        if (emptyBtn) {
          emptyBtn.addEventListener('click', () => {
            if (!VoiceEngine.isActive()) VoiceEngine.start(currentLang);
          });
        }

        document.querySelectorAll('#liveFeedList .tx-table-row[data-tx-id]').forEach((row) => {
          const openReceipt = () => { window.location.href = `receipts.html?tx=${encodeURIComponent(row.dataset.txId)}`; };
          row.addEventListener('click', openReceipt);
          row.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openReceipt();
            }
          });
        });
      };
      onDataChanged = renderCounter;
      const rangeEl = document.getElementById('activityRangeSelect');
      if (rangeEl) rangeEl.addEventListener('change', renderCounter);
      const dateFilterEl = document.getElementById('txDateFilter');
      if (dateFilterEl) dateFilterEl.addEventListener('change', renderCounter);
      document.querySelectorAll('.quick-tile').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.getElementById('transcriptBox').textContent = btn.dataset.hint;
          document.getElementById('status').textContent = `Try saying: "${btn.dataset.hint}"`;
        });
      });
      renderCounter();
    }

    if (pageId === 'customers') {
      const renderCustomers = () => {
        const q = (document.getElementById('custSearchInput').value || globalSearchQuery || '').toLowerCase();
        const ledger = StorageEngine.getLedger();
        const phones = StorageEngine.getAllPhones();
        document.getElementById('custAvatarHeader').innerHTML = buildAvatarStackHTML(5);
        const rows = Object.entries(ledger).filter(([name]) => name.toLowerCase().includes(q));
        document.getElementById('customerDirectoryList').innerHTML = rows.length
          ? rows.map(([name, bal]) => {
              const st = StorageEngine.getCustomerStats(name);
              const statusClass = st.status === 'PAID' ? 'badge-ok' : st.status === 'OVERDUE' ? 'badge-alert' : 'badge-idle';
              const phone = phones[name] ? `+91 ${phones[name]}` : 'No phone';
              const remHref = bal > 0 ? buildReminderHref(name, bal) : '';
              const stmtHref = buildStatementHref(name, bal);
              const recentHTML = st.transactions.slice(0, 3).map((t) => `
                <div class="mono" style="font-size:0.72rem;color:#444;">• [${escapeHTML(t.dateKey || '')} ${escapeHTML(t.time)}] ${t.intent === 'CREDIT' ? '+' : '-'}${formatINR(t.amount)} (${escapeHTML(t.items)})</div>
              `).join('');
              return `
                <div class="ledger-item${highlightedCustomer.toLowerCase() === name.toLowerCase() ? ' is-highlighted' : ''}" style="flex-direction:column;align-items:stretch;">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                    <div>
                      <strong>${escapeHTML(name)}</strong>
                      <span class="badge ${statusClass}">${st.status}</span>
                      <div class="mono" style="font-size:0.74rem;color:#444;">${escapeHTML(phone)} • Limit: ${formatINR(st.limit)}</div>
                    </div>
                    <div class="btn-group">
                      <a href="${stmtHref}" target="_blank" rel="noopener noreferrer" class="btn">STATEMENT</a>
                      ${bal > 0 ? `<a href="${remHref}" target="_blank" rel="noopener noreferrer" class="btn btn-mint">REMIND</a>` : ''}
                      ${bal > 0 ? `<button class="btn btn-secondary settle-btn" data-name="${escapeHTML(name)}" type="button">SETTLE</button>` : ''}
                      <strong class="mono" style="font-size:1.05rem;">${formatINR(bal)}</strong>
                    </div>
                  </div>
                  <div class="cust-intel-grid">
                    <div class="cust-stat-box"><div>Total Credit</div><strong class="mono">${formatINR(st.totalCreditGiven)}</strong></div>
                    <div class="cust-stat-box"><div>Total Paid</div><strong class="mono">${formatINR(st.totalPaid)}</strong></div>
                    <div class="cust-stat-box"><div>Last Payment</div><strong class="mono">${escapeHTML(st.lastPaymentDate)}</strong></div>
                    <div class="cust-stat-box"><div>Transactions</div><strong class="mono">${st.txCount}</strong></div>
                  </div>
                  ${recentHTML ? `<div style="margin-top:6px;">${recentHTML}</div>` : ''}
                </div>
              `;
            }).join('')
          : '<div class="empty-state">No matching customers.</div>';
        document.querySelectorAll('.settle-btn').forEach((b) => {
          b.addEventListener('click', () => { StorageEngine.settleCustomer(b.dataset.name); renderCustomers(); });
        });
      };
      onDataChanged = renderCustomers;
      document.getElementById('custSearchInput').addEventListener('input', renderCustomers);
      document.getElementById('addCustFormBtn').addEventListener('click', () => {
        const name = document.getElementById('newCustName').value.trim();
        if (!name) return;
        StorageEngine.addCustomer(name, document.getElementById('newCustPhone').value.trim());
        const lim = document.getElementById('newCustLimit').value.trim();
        if (lim) StorageEngine.setCustomerLimit(name, lim);
        document.getElementById('newCustName').value = '';
        document.getElementById('newCustPhone').value = '';
        renderCustomers();
      });
      renderCustomers();
    }

    if (pageId === 'receipts') {
      let activeFilter = 'ALL';
      const urlTx = new URLSearchParams(window.location.search).get('tx');
      let selectedId = urlTx ? Number(urlTx) : null;
      const renderReceipts = () => {
        const hist = StorageEngine.getHistory().filter((h) => !globalSearchQuery || h.customer.toLowerCase().includes(globalSearchQuery));
        const filtered = hist.filter((h) => activeFilter === 'CREDIT' ? h.intent === 'CREDIT' : activeFilter === 'PAID' ? h.intent === 'PAID' : activeFilter === 'SPLIT' ? h.isSplit : true);
        if (!selectedId && filtered.length > 0) selectedId = filtered[0].id;
        const selectedTx = filtered.find((h) => h.id === selectedId) || filtered[0] || { customer: 'Murugan', items: 'Sample Demo Bill', amount: 450, intent: 'CREDIT', newBalance: 450, time: '12:00' };
        document.getElementById('receiptHistoryList').innerHTML = filtered.length
          ? filtered.map((h) => `<div class="history-row${h.id === selectedTx.id ? ' is-highlighted' : ''}" style="cursor:pointer;" data-id="${h.id}"><div><strong>${escapeHTML(h.customer)}</strong> — ${escapeHTML(h.items)}</div><strong class="mono">${h.intent === 'CREDIT' ? '+' : '-'}${formatINR(h.amount)}</strong></div>`).join('')
          : '<div class="empty-state">No receipts match this filter.</div>';
        document.querySelectorAll('#receiptHistoryList .history-row').forEach((r) => r.addEventListener('click', () => { selectedId = Number(r.dataset.id); renderReceipts(); }));
        drawStampedBillCanvas(document.getElementById('stampedBillCanvas'), selectedTx);
      };
      onDataChanged = renderReceipts;
      document.querySelectorAll('.filter-pill').forEach((p) => p.addEventListener('click', () => {
        activeFilter = p.dataset.filter;
        document.querySelectorAll('.filter-pill').forEach((x) => x.classList.remove('btn-secondary'));
        p.classList.add('btn-secondary');
        renderReceipts();
      }));
      document.getElementById('downloadPngBtn').addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = `kural-khata-bill-${StorageEngine.getTodayKey()}.png`;
        link.href = document.getElementById('stampedBillCanvas').toDataURL('image/png');
        link.click();
      });
      document.getElementById('sharePngBtn').addEventListener('click', () => {
        document.getElementById('stampedBillCanvas').toBlob(async (blob) => {
          if (!blob) return;
          const file = new File([blob], 'kural-khata-bill.png', { type: 'image/png' });
          if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            try { await navigator.share({ files: [file], title: 'KuralKhata Receipt' }); } catch {}
          }
        });
      });
      renderReceipts();
    }

    if (pageId === 'analytics') {
      const renderAnalytics = () => {
        const ins = StorageEngine.getDailyInsights();
        document.getElementById('galaCredit').textContent = formatINR(ins.newCreditGiven);
        document.getElementById('galaPaid').textContent = formatINR(ins.cashReceived);
        document.getElementById('galaUdhaar').textContent = formatINR(ins.totalOutstanding);
        document.getElementById('galaTotalSales').textContent = formatINR(ins.totalSales);
        document.getElementById('galaExpenses').textContent = formatINR(ins.expensesToday);
        document.getElementById('galaNetCash').textContent = formatINR(ins.netGalaCash);
        document.getElementById('galaTxCount').textContent = String(ins.txCount);

        document.getElementById('topCustomersList').innerHTML = ins.topCustomers.length
          ? ins.topCustomers.map((c, idx) => `
              <div class="ledger-item">
                <span><strong>#${idx + 1} ${escapeHTML(c.name)}</strong></span>
                <strong class="mono">${formatINR(c.balance)}</strong>
              </div>
            `).join('')
          : '<div class="empty-state">No customer balances yet.</div>';
        const exps = StorageEngine.getExpenses();
        document.getElementById('expenseList').innerHTML = exps.length
          ? exps.slice(0, 8).map((e) => `<div class="history-row"><div><span class="mono">[${escapeHTML(e.time)}]</span> <strong>${escapeHTML(e.note)}</strong></div><strong class="mono text-credit">-${formatINR(e.amount)}</strong></div>`).join('')
          : '<div class="empty-state">No shop expenses logged today.</div>';
        const rates = StorageEngine.getItemRates();
        document.getElementById('priceBookList').innerHTML = Object.entries(rates).map(([item, r]) => `<div class="ledger-item"><strong class="mono">${escapeHTML(item)}</strong><div class="btn-group"><input class="edit-input mono rate-edit-inp" data-item="${escapeHTML(item)}" type="number" min="1" value="${r}" style="max-width:90px;" /><button class="btn btn-secondary save-rate-btn" data-item="${escapeHTML(item)}" type="button">SAVE ₹</button></div></div>`).join('');
        document.querySelectorAll('.save-rate-btn').forEach((b) => b.addEventListener('click', () => {
          const inp = document.querySelector(`.rate-edit-inp[data-item="${b.dataset.item}"]`);
          if (inp) StorageEngine.setItemRate(b.dataset.item, inp.value);
          renderAnalytics();
        }));
        const aliasEntries = Object.entries(StorageEngine.getLearnedAliases());
        document.getElementById('aliasList').innerHTML = aliasEntries.length
          ? aliasEntries.map(([k, v]) => `<div class="ledger-item"><span class="mono">"${escapeHTML(k)}" → <strong>${escapeHTML(v)}</strong></span><button class="btn btn-danger del-alias-btn" data-alias="${escapeHTML(k)}" type="button">DELETE</button></div>`).join('')
          : '<div class="empty-state">No learned aliases yet.</div>';
        document.querySelectorAll('.del-alias-btn').forEach((b) => b.addEventListener('click', () => { StorageEngine.deleteLearnedAlias(b.dataset.alias); renderAnalytics(); }));
      };
      onDataChanged = renderAnalytics;
      document.getElementById('speakHisabBtn').addEventListener('click', () => {
        const s = StorageEngine.getDailySummary();
        VoiceEngine.speak(`Today you gave ${s.creditToday} rupees in credit, collected ${s.paidToday} rupees in cash, spent ${s.expensesToday} rupees on shop expenses, net cash in gala is ${s.netGalaCash} rupees, and total market udhaar stands at ${s.totalUdhaar} rupees.`, currentLang);
      });
      document.getElementById('exportCsvBtn').addEventListener('click', () => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([StorageEngine.exportCsv()], { type: 'text/csv;charset=utf-8;' }));
        link.download = `kural-khata-ledger-${StorageEngine.getTodayKey()}.csv`;
        link.click();
      });
      document.getElementById('exportJsonBtn').addEventListener('click', () => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([StorageEngine.exportJson()], { type: 'application/json' }));
        link.download = `kural-khata-backup-${StorageEngine.getTodayKey()}.json`;
        link.click();
      });
      document.getElementById('resetDemoBtn').addEventListener('click', () => { StorageEngine.reset(); renderAnalytics(); });
      renderAnalytics();
    }
  }

  function initParallax() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;
      document.body.style.backgroundPosition = `0px ${Math.round(-y * 0.18)}px`;

      const printer = document.querySelector('.pos-printer-art');
      const logo = document.querySelector('.brand-logo-svg');
      const mega = document.getElementById('megaphoneSlot');
      if (printer) printer.style.transform = `translate3d(0, ${Math.round(y * -0.06)}px, 0)`;
      if (logo) logo.style.transform = `translate3d(0, ${Math.round(y * 0.04)}px, 0)`;
      if (mega) mega.style.transform = `translate3d(0, ${Math.round(y * -0.05)}px, 0)`;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPage(document.body.dataset.page || 'counter');
    initParallax();
  });
  return { escapeHTML, formatINR, initPage };
})();
