// ==================== DOM Refs ====================
const $canvas       = document.getElementById('rouletteCanvas');
const $btnSpin      = document.getElementById('btnSpin');
const $categoryTabs = document.getElementById('categoryTabs');
const $placeList    = document.getElementById('placeList');
const $placeCount   = document.getElementById('placeCount');
const $historyList  = document.getElementById('historyList');
const $chkNoRepeat  = document.getElementById('chkNoRepeat');
const $inputName    = document.getElementById('inputPlaceName');
const $selectCat    = document.getElementById('selectCategory');
const $btnAdd       = document.getElementById('btnAdd');
const $modalOverlay = document.getElementById('modalOverlay');
const $modalIcon    = document.getElementById('modalIcon');
const $modalName    = document.getElementById('modalName');
const $modalCat     = document.getElementById('modalCategory');
const $btnModalClose    = document.getElementById('btnModalClose');
const $btnModalSpinAgain = document.getElementById('btnModalSpinAgain');

// ==================== State ====================
let currentCategory = 'all';
let wheel;
let lastResult = null;

// ==================== Init ====================
function init() {
  initData();

  // Init wheel
  wheel = new Roulette.RouletteWheel($canvas);
  updateWheelPlaces();

  // Render UI
  renderCategoryTabs();
  renderPlaceList();
  renderHistory();
  updatePlaceCount();

  // Settings
  $chkNoRepeat.checked = settings.noRepeat;

  // Events
  bindEvents();
}

// ==================== Wheel ====================
function updateWheelPlaces() {
  const enabled = getEnabledPlaces(currentCategory);

  // Apply no-repeat filter
  let filtered = enabled;
  if (settings.noRepeat && history.length > 0) {
    const recentIds = new Set(history.slice(-settings.noRepeatCount).map(h => h.placeId));
    filtered = enabled.filter(p => !recentIds.has(p.id));
    // If filtering removes all, fall back to all enabled
    if (filtered.length === 0) {
      filtered = enabled;
    }
  }

  wheel.setPlaces(filtered);
}

// ==================== Category Tabs ====================
function renderCategoryTabs() {
  $categoryTabs.innerHTML = '';
  for (const [key, cat] of Object.entries(CATEGORIES)) {
    const tab = document.createElement('button');
    tab.className = 'cat-tab' + (key === currentCategory ? ' active' : '');
    tab.dataset.cat = key;
    tab.textContent = `${cat.icon} ${cat.label}`;
    $categoryTabs.appendChild(tab);
  }
}

// ==================== Place List ====================
function renderPlaceList() {
  $placeList.innerHTML = '';

  const displayPlaces = currentCategory === 'all'
    ? [...places]
    : places.filter(p => p.category === currentCategory);

  if (displayPlaces.length === 0) {
    $placeList.innerHTML = '<div style="padding:16px;text-align:center;color:var(--text2);font-size:0.85rem;">暂无地点</div>';
    return;
  }

  for (const place of displayPlaces) {
    const cat = CATEGORIES[place.category] || { icon: '📍', label: '' };
    const div = document.createElement('div');
    div.className = 'place-item' + (place.enabled ? '' : ' disabled');
    div.innerHTML = `
      <span class="place-cat-icon">${cat.icon}</span>
      <span class="place-name" title="${escHtml(place.name)}">${escHtml(place.name)}</span>
      <button class="place-btn toggle-btn" data-action="toggle" data-id="${place.id}" title="${place.enabled ? '禁用' : '启用'}">
        ${place.enabled ? '☑' : '☐'}
      </button>
      <button class="place-btn del-btn" data-action="delete" data-id="${place.id}" title="删除">
        ✕
      </button>
    `;
    $placeList.appendChild(div);
  }
}

function updatePlaceCount() {
  const total = getEnabledPlaces(currentCategory).length;
  $placeCount.textContent = `${total} 个可选`;
}

function escHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ==================== History ====================
function renderHistory() {
  $historyList.innerHTML = '';

  if (history.length === 0) {
    $historyList.innerHTML = '<div class="history-empty">还没有记录，转起来吧~</div>';
    return;
  }

  // Show last 10, most recent first
  const recent = history.slice(-10).reverse();
  for (const h of recent) {
    const cat = CATEGORIES[h.category] || { icon: '📍' };
    const date = new Date(h.time);
    const dateStr = `${String(date.getMonth()+1).padStart(2,'0')}/${String(date.getDate()).padStart(2,'0')}`;
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
      <span class="history-date">${dateStr}</span>
      <span class="history-cat">${cat.icon}</span>
      <span class="history-name">${escHtml(h.placeName)}</span>
    `;
    $historyList.appendChild(div);
  }
}

// ==================== Modal ====================
function showResult(index) {
  const places = wheel.places;
  if (index < 0 || index >= places.length) return;

  const place = places[index];
  const cat = CATEGORIES[place.category] || { icon: '📍', label: '' };

  lastResult = place;

  $modalIcon.textContent = cat.icon;
  $modalName.textContent = place.name;
  $modalCat.textContent = cat.label;

  $modalOverlay.classList.add('show');
  spawnConfetti();
}

function hideModal() {
  $modalOverlay.classList.remove('show');
}

// ==================== Confetti ====================
function spawnConfetti() {
  const container = document.createElement('div');
  container.className = 'confetti';
  document.body.appendChild(container);

  const colors = ['#FFD700','#FF6B6B','#2ECC71','#3498DB','#E67E22','#9B59B6','#FF85A2','#00D2FF'];
  const rect = $modalOverlay.getBoundingClientRect();

  for (let i = 0; i < 40; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = (rect.left + Math.random() * rect.width) + 'px';
    piece.style.top = (rect.top - 50 + Math.random() * 50) + 'px';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = Math.random() * 0.5 + 's';
    piece.style.width = (6 + Math.random() * 10) + 'px';
    piece.style.height = (6 + Math.random() * 10) + 'px';
    container.appendChild(piece);
  }

  setTimeout(() => container.remove(), 2000);
}

// ==================== Events ====================
function resetSpinButton() {
  $btnSpin.disabled = false;
  $btnSpin.textContent = '🎲 开始转动';
  $btnSpin.style.background = 'linear-gradient(135deg, var(--accent), var(--accent2))';
  $btnSpin.style.boxShadow = '0 6px 24px rgba(255, 215, 0, 0.35)';
  $btnSpin.classList.remove('spinning');
}

function bindEvents() {
  // Spin / Stop toggle
  $btnSpin.addEventListener('click', () => {
    if (!wheel.spinning) {
      // Start spinning
      updateWheelPlaces();
      if (wheel.places.length === 0) return;
      wheel.spin();
      $btnSpin.textContent = '🛑 停！';
      $btnSpin.style.background = 'linear-gradient(135deg, #E74C3C, #C0392B)';
      $btnSpin.style.boxShadow = '0 6px 24px rgba(231, 76, 60, 0.4)';
      $btnSpin.classList.add('spinning');
    } else {
      // Stop spinning — trigger deceleration
      $btnSpin.disabled = true;
      $btnSpin.textContent = '🎰 减速中...';

      // Safety timeout: if callback doesn't fire within 5s, force reset
      const safetyTimer = setTimeout(() => {
        if (wheel.spinning || wheel._stopping) {
          wheel.abort();
          resetSpinButton();
        }
      }, 5000);

      wheel.stop((index) => {
        clearTimeout(safetyTimer);
        resetSpinButton();

        if (index >= 0) {
          const place = wheel.places[index];
          addHistory(place.id);
          renderHistory();
          showResult(index);
        }
      });
    }
  });

  // Category tabs
  $categoryTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.cat-tab');
    if (!tab) return;
    currentCategory = tab.dataset.cat;
    renderCategoryTabs();
    renderPlaceList();
    updatePlaceCount();
    updateWheelPlaces();
  });

  // Place list actions
  $placeList.addEventListener('click', (e) => {
    const btn = e.target.closest('.place-btn');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;

    if (action === 'toggle') {
      togglePlace(id);
    } else if (action === 'delete') {
      removePlace(id);
    }

    renderPlaceList();
    updatePlaceCount();
    updateWheelPlaces();
  });

  // Add place
  $btnAdd.addEventListener('click', () => {
    const name = $inputName.value.trim();
    if (!name) return;
    const category = $selectCat.value;
    addPlace(name, category);
    $inputName.value = '';
    renderPlaceList();
    updatePlaceCount();
    updateWheelPlaces();
  });

  $inputName.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      $btnAdd.click();
    }
  });

  // Modal
  $btnModalClose.addEventListener('click', hideModal);
  $btnModalSpinAgain.addEventListener('click', () => {
    hideModal();
    // Small delay so modal closes before spin starts
    setTimeout(() => $btnSpin.click(), 150);
  });

  $modalOverlay.addEventListener('click', (e) => {
    if (e.target === $modalOverlay) {
      hideModal();
    }
  });

  // No-repeat toggle
  $chkNoRepeat.addEventListener('change', () => {
    settings.noRepeat = $chkNoRepeat.checked;
    saveSettings();
    updateWheelPlaces();
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    switch (e.code) {
      case 'Space':
        e.preventDefault();
        $btnSpin.click();
        break;
      case 'Escape':
        hideModal();
        break;
    }
  });
}

// ==================== Start ====================
init();
