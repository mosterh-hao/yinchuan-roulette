// ==================== 银川预设数据 ====================
const DEFAULT_PLACES = [
  // ---- 美食 ----
  { id: 'f1',  name: '怀远夜市',       category: 'food',    enabled: true },
  { id: 'f2',  name: '老毛手抓',       category: 'food',    enabled: true },
  { id: 'f3',  name: '国强手抓',       category: 'food',    enabled: true },
  { id: 'f4',  name: '迎宾楼',         category: 'food',    enabled: true },
  { id: 'f5',  name: '德隆楼涮羊肉',    category: 'food',    enabled: true },
  { id: 'f6',  name: '小叶凉皮',       category: 'food',    enabled: true },
  { id: 'f7',  name: '孟记小吃',       category: 'food',    enabled: true },
  { id: 'f8',  name: '纳家楼',         category: 'food',    enabled: true },
  { id: 'f9',  name: '仙鹤楼',         category: 'food',    enabled: true },
  { id: 'f10', name: '阿叶羊杂碎',     category: 'food',    enabled: true },

  // ---- 公园 ----
  { id: 'p1',  name: '中山公园',       category: 'park',    enabled: true },
  { id: 'p2',  name: '阅海公园',       category: 'park',    enabled: true },
  { id: 'p3',  name: '西夏公园',       category: 'park',    enabled: true },
  { id: 'p4',  name: '宝湖公园',       category: 'park',    enabled: true },
  { id: 'p5',  name: '森林公园',       category: 'park',    enabled: true },
  { id: 'p6',  name: '海宝公园',       category: 'park',    enabled: true },
  { id: 'p7',  name: '花博园',         category: 'park',    enabled: true },

  // ---- 购物 ----
  { id: 's1',  name: '新华百货',       category: 'shopping', enabled: true },
  { id: 's2',  name: '金凤万达广场',    category: 'shopping', enabled: true },
  { id: 's3',  name: '建发大阅城',     category: 'shopping', enabled: true },
  { id: 's4',  name: '鼓楼步行街',     category: 'shopping', enabled: true },
  { id: 's5',  name: '新华联购物中心',  category: 'shopping', enabled: true },
  { id: 's6',  name: 'CCmall',        category: 'shopping', enabled: true },

  // ---- 娱乐 ----
  { id: 'e1',  name: '镇北堡西部影城',  category: 'fun',     enabled: true },
  { id: 'e2',  name: '西夏王陵',       category: 'fun',     enabled: true },
  { id: 'e3',  name: '贺兰山岩画',     category: 'fun',     enabled: true },
  { id: 'e4',  name: '漫葡小镇',       category: 'fun',     enabled: true },
  { id: 'e5',  name: '水洞沟',         category: 'fun',     enabled: true },
  { id: 'e6',  name: '黄沙古渡',       category: 'fun',     enabled: true },
  { id: 'e7',  name: '天山海世界',     category: 'fun',     enabled: true },
  { id: 'e8',  name: '银川欢乐世界',    category: 'fun',     enabled: true },

  // ---- 景点 ----
  { id: 't1',  name: '南关清真大寺',   category: 'sight',   enabled: true },
  { id: 't2',  name: '承天寺塔',       category: 'sight',   enabled: true },
  { id: 't3',  name: '玉皇阁',         category: 'sight',   enabled: true },
  { id: 't4',  name: '鼓楼',           category: 'sight',   enabled: true },
  { id: 't5',  name: '宁夏博物馆',     category: 'sight',   enabled: true },
  { id: 't6',  name: '中阿之轴',       category: 'sight',   enabled: true },
  { id: 't7',  name: '览山公园',       category: 'sight',   enabled: true },
];

// ==================== 类别定义 ====================
const CATEGORIES = {
  all:      { label: '全部',  icon: '🎯', color: '#888888' },
  food:     { label: '美食',  icon: '🍜', color: '#E74C3C' },
  park:     { label: '公园',  icon: '🌳', color: '#2ECC71' },
  shopping: { label: '购物',  icon: '🛍️', color: '#3498DB' },
  fun:      { label: '娱乐',  icon: '🎮', color: '#E67E22' },
  sight:    { label: '景点',  icon: '🏛️', color: '#9B59B6' },
};

// ==================== 数据管理 ====================
const STORAGE_KEY_PLACES  = 'yc-roulette-places';
const STORAGE_KEY_HISTORY = 'yc-roulette-history';
const STORAGE_KEY_SETTINGS = 'yc-roulette-settings';

let places = [];
let history = [];
let settings = {
  noRepeat: false,      // 不重复模式
  noRepeatCount: 5,     // 排除最近 N 次
};

function loadPlaces() {
  const saved = localStorage.getItem(STORAGE_KEY_PLACES);
  if (saved) {
    try {
      places = JSON.parse(saved);
      // Merge with defaults: any new default places get added
      mergeDefaults();
      return;
    } catch (e) { /* corrupted, use defaults */ }
  }
  places = DEFAULT_PLACES.map(p => ({ ...p }));
}

function mergeDefaults() {
  // Add any default places that don't exist in saved data
  for (const dp of DEFAULT_PLACES) {
    if (!places.find(p => p.id === dp.id)) {
      places.push({ ...dp });
    }
  }
}

function savePlaces() {
  localStorage.setItem(STORAGE_KEY_PLACES, JSON.stringify(places));
}

function loadHistory() {
  const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
  if (saved) {
    try {
      history = JSON.parse(saved);
      return;
    } catch (e) { /* corrupted */ }
  }
  history = [];
}

function saveHistory() {
  // Keep only last 50 entries
  if (history.length > 50) {
    history = history.slice(-50);
  }
  localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
}

function loadSettings() {
  const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
  if (saved) {
    try {
      settings = { ...settings, ...JSON.parse(saved) };
      return;
    } catch (e) { /* use defaults */ }
  }
}

function saveSettings() {
  localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
}

function addPlace(name, category) {
  const id = 'custom_' + Date.now();
  places.push({ id, name, category, enabled: true });
  savePlaces();
  return id;
}

function removePlace(id) {
  places = places.filter(p => p.id !== id);
  savePlaces();
}

function togglePlace(id) {
  const place = places.find(p => p.id === id);
  if (place) {
    place.enabled = !place.enabled;
    savePlaces();
  }
}

function addHistory(placeId) {
  const place = places.find(p => p.id === placeId);
  if (!place) return;
  history.push({
    placeId: place.id,
    placeName: place.name,
    category: place.category,
    time: Date.now(),
  });
  saveHistory();
}

function getEnabledPlaces(category) {
  let filtered = places.filter(p => p.enabled);
  if (category && category !== 'all') {
    filtered = filtered.filter(p => p.category === category);
  }
  return filtered;
}

// ==================== 初始化 ====================
function initData() {
  loadSettings();
  loadPlaces();
  loadHistory();
}
