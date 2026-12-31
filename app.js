'use strict';

(() => {
  const STORAGE_KEY = 'au-stamp-duty:state:v1';
  const LANG_KEY = 'au-stamp-duty:lang';
  const DEFAULTS = {
    state: 'NSW',
    value: 700000,
    buyerType: 'fhb',
    propertyType: 'established',
    foreignBuyer: false
  };

  let state = { ...DEFAULTS };
  let previousSnapshot = null;
  let toastTimer = null;

  const $ = id => document.getElementById(id);
  const dialog = document.querySelector('dialog');
  const languageSelect = $('language');
  const helpBtn = $('help');
  const dutyValueEl = $('dutyValue');
  const netBadgeEl = $('netBadge');
  const heroStateLabelEl = $('heroStateLabel');
  const statusPillEl = $('statusPill');
  const savingValueEl = $('savingValue');
  const fhogValueEl = $('fhogValue');
  const effRateValueEl = $('effRateValue');
  const propertyValueInput = $('propertyValue');
  const valueRange = $('valueRange');
  const stateRowsEl = $('stateRows');
  const foreignToggle = $('foreignToggle');
  const toastEl = $('toast');
  const toastTextEl = $('toastText');
  const undoBtn = $('undoBtn');

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      if (AU_STATES.some(s => s.code === parsed.state)) state.state = parsed.state;
      if (Number.isFinite(Number(parsed.value))) state.value = clampValue(parsed.value);
      if (['fhb', 'ppr', 'investor'].includes(parsed.buyerType)) state.buyerType = parsed.buyerType;
      if (['established', 'new', 'land'].includes(parsed.propertyType)) state.propertyType = parsed.propertyType;
      state.foreignBuyer = Boolean(parsed.foreignBuyer);
    } catch {
      state = { ...DEFAULTS };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* Ignore storage quota / private mode restrictions */ }
  }

  function formatAud(amount, allowNeg = false) {
    const rounded = Math.round(amount);
    const abs = Math.abs(rounded).toLocaleString('en-AU');
    if (allowNeg && rounded < 0) return '−$' + abs;
    return '$' + abs;
  }

  function getLang() {
    return document.documentElement.lang || 'en';
  }

  function t(key) {
    const dict = messages[getLang()] || messages.en;
    return dict[key] ?? messages.en[key] ?? key;
  }

  function populateLanguageMenu() {
    languageSelect.replaceChildren();
    const autoOpt = document.createElement('option');
    autoOpt.value = 'auto';
    autoOpt.textContent = t('auto');
    languageSelect.append(autoOpt);
    for (const [code, dict] of Object.entries(messages)) {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = dict.name;
      languageSelect.append(opt);
    }
    let stored = null;
    try { stored = localStorage.getItem(LANG_KEY); } catch {}
    languageSelect.value = stored && messages[stored] ? stored : 'auto';
  }

  function applyLanguage() {
    const params = new URLSearchParams(location.search);
    const urlLang = matchLanguage(params.get('lang'));
    let stored = null;
    try { stored = matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
    const lang = urlLang || stored || detectLanguage(navigator.languages || [navigator.language], 'en');
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    for (const el of document.querySelectorAll('[data-text]')) {
      el.textContent = t(el.dataset.text);
    }
    const moreApps = $('moreApps');
    if (moreApps) moreApps.setAttribute('aria-label', t('moreAppsAria'));
    const fb = $('feedback');
    if (fb) fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?app=au-stamp-duty&lang=' + encodeURIComponent(lang));
    document.title = t('appTitle');
    render();
  }

  function showToast(text, withUndo = false) {
    clearTimeout(toastTimer);
    toastTextEl.textContent = text;
    undoBtn.hidden = !withUndo;
    toastEl.classList.toggle('has-action', withUndo);
    toastEl.classList.add('show');
    if (typeof toastEl.showPopover === 'function') {
      try { toastEl.showPopover(); } catch {}
    }
    toastTimer = setTimeout(hideToast, withUndo ? 4200 : 1900);
  }

  function hideToast() {
    clearTimeout(toastTimer);
    toastEl.classList.remove('show', 'has-action');
    if (typeof toastEl.hidePopover === 'function') {
      try { toastEl.hidePopover(); } catch {}
    }
  }

  function buildSummaryText(current, comparison) {
    const buyerLabel = t(state.buyerType === 'fhb' ? 'buyerFhb' : state.buyerType === 'ppr' ? 'buyerPpr' : 'buyerInvestor');
    const propLabel = t(state.propertyType === 'new' ? 'propNew' : state.propertyType === 'land' ? 'propLand' : 'propEstablished');
    const lines = [
      `${t('appTitle')} (FY2025-26)`,
      `${current.state} · ${formatAud(current.value)} · ${buyerLabel} · ${propLabel}`,
      `Transfer Duty: ${formatAud(current.totalDuty)} | FHOG: ${formatAud(current.fhog)} | Net: ${formatAud(current.netCost, true)}`,
      `Lowest net state: ${comparison.bestCode}`
    ];
    return lines.join('\n');
  }

  function render() {
    const current = calculateState(state);
    const comparison = compareAllStates(state);

    heroStateLabelEl.textContent = `${current.state} · ${t('heroLabel')}`;
    const statusMap = {
      exempt: 'statusExempt',
      concession: 'statusConcession',
      standard: 'statusStandard',
      foreign: 'statusForeign'
    };
    statusPillEl.dataset.status = current.status;
    statusPillEl.textContent = t(statusMap[current.status] || 'statusStandard');

    dutyValueEl.textContent = formatAud(current.totalDuty);
    netBadgeEl.textContent = `${t('netUpfrontLabel')}: ${formatAud(current.netCost, true)}`;
    savingValueEl.textContent = formatAud(current.fhbSaving);
    fhogValueEl.textContent = formatAud(current.fhog);
    effRateValueEl.textContent = `${current.effectiveRatePct.toFixed(2)}%`;

    if (document.activeElement !== propertyValueInput) {
      propertyValueInput.value = String(state.value);
    }
    valueRange.value = String(Math.min(2500000, Math.max(200000, state.value)));
    foreignToggle.checked = state.foreignBuyer;

    for (const btn of document.querySelectorAll('.state-btn')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.state === state.state));
    }
    for (const btn of document.querySelectorAll('[data-buyer]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.buyer === state.buyerType));
    }
    for (const btn of document.querySelectorAll('[data-prop]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.prop === state.propertyType));
    }
    for (const btn of document.querySelectorAll('[data-price]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.price) === state.value));
    }

    // Render 8-state comparison rows
    const maxDuty = Math.max(1, ...comparison.rows.map(r => Math.max(0, r.netCost, r.totalDuty)));
    stateRowsEl.replaceChildren();
    for (const row of comparison.rows) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'state-row';
      btn.dataset.active = String(row.code === state.state);
      btn.dataset.negative = String(row.netCost <= 0);
      btn.setAttribute('aria-pressed', String(row.code === state.state));
      btn.setAttribute('aria-label', `${row.name}: Duty ${formatAud(row.totalDuty)}, Grant ${formatAud(row.fhog)}, Net ${formatAud(row.netCost, true)}`);

      const stateCell = document.createElement('span');
      stateCell.className = 'row-state';
      const codeSpan = document.createElement('span');
      codeSpan.textContent = row.code;
      stateCell.append(codeSpan);
      if (row.code === comparison.bestCode) {
        const best = document.createElement('span');
        best.className = 'best-badge';
        best.textContent = t('bestTag');
        stateCell.append(best);
      }

      const dutyCell = document.createElement('span');
      dutyCell.className = 'row-num';
      dutyCell.textContent = formatAud(row.totalDuty);

      const fhogCell = document.createElement('span');
      fhogCell.className = 'row-num row-fhog';
      fhogCell.textContent = row.fhog > 0 ? `+${formatAud(row.fhog)}` : '$0';

      const netCell = document.createElement('span');
      netCell.className = 'row-num';
      netCell.textContent = formatAud(row.netCost, true);

      const track = document.createElement('span');
      track.className = 'row-bar-track';
      const fill = document.createElement('span');
      fill.className = 'row-bar-fill';
      const pct = row.netCost <= 0 ? 4 : Math.max(4, Math.min(100, Math.round((row.netCost / maxDuty) * 100)));
      fill.style.width = `${pct}%`;
      track.append(fill);

      btn.append(stateCell, dutyCell, fhogCell, netCell, track);
      btn.addEventListener('click', () => {
        state.state = row.code;
        saveState();
        render();
      });
      stateRowsEl.append(btn);
    }
  }

  function setValue(nextVal) {
    state.value = clampValue(nextVal);
    saveState();
    render();
  }

  // Bind controls
  for (const btn of document.querySelectorAll('.state-btn')) {
    btn.addEventListener('click', () => {
      state.state = btn.dataset.state;
      saveState();
      render();
    });
  }
  for (const btn of document.querySelectorAll('[data-buyer]')) {
    btn.addEventListener('click', () => {
      state.buyerType = btn.dataset.buyer;
      saveState();
      render();
    });
  }
  for (const btn of document.querySelectorAll('[data-prop]')) {
    btn.addEventListener('click', () => {
      state.propertyType = btn.dataset.prop;
      saveState();
      render();
    });
  }
  for (const btn of document.querySelectorAll('[data-price]')) {
    btn.addEventListener('click', () => {
      setValue(Number(btn.dataset.price));
    });
  }

  $('valueDown').addEventListener('click', () => setValue(state.value - 25000));
  $('valueUp').addEventListener('click', () => setValue(state.value + 25000));
  propertyValueInput.addEventListener('input', () => setValue(propertyValueInput.value));
  valueRange.addEventListener('input', () => setValue(valueRange.value));

  foreignToggle.addEventListener('change', () => {
    state.foreignBuyer = foreignToggle.checked;
    saveState();
    render();
  });

  $('shareBtn').addEventListener('click', async () => {
    const current = calculateState(state);
    const comparison = compareAllStates(state);
    const text = buildSummaryText(current, comparison);
    if (navigator.share) {
      try {
        await navigator.share({ title: t('appTitle'), text });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast(t('shareCopied'));
    } catch {
      showToast(t('shareFailed'));
    }
  });

  $('copyBtn').addEventListener('click', async () => {
    const current = calculateState(state);
    const comparison = compareAllStates(state);
    const text = buildSummaryText(current, comparison);
    try {
      await navigator.clipboard.writeText(text);
      showToast(t('copied'));
    } catch {
      showToast(t('copyFallback'));
    }
  });

  $('resetBtn').addEventListener('click', () => {
    previousSnapshot = { ...state };
    state = { ...DEFAULTS };
    saveState();
    render();
    showToast(t('resetDone'), true);
  });

  undoBtn.addEventListener('click', () => {
    if (!previousSnapshot) return;
    state = { ...previousSnapshot };
    previousSnapshot = null;
    saveState();
    render();
    hideToast();
  });

  helpBtn.addEventListener('click', () => {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  languageSelect.addEventListener('change', () => {
    const chosen = languageSelect.value;
    try {
      if (chosen === 'auto') localStorage.removeItem(LANG_KEY);
      else localStorage.setItem(LANG_KEY, chosen);
    } catch {}
    applyLanguage();
  });

  // Init
  $('version').textContent = typeof RELEASE === 'string' ? RELEASE : 'v001';
  loadState();
  populateLanguageMenu();
  applyLanguage();
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
