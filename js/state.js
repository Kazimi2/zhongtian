/**
 * state.js — 全局游戏状态 + 存档系统
 */

const SAVE_KEY = 'pft_save_';
const SAVE_VERSION = '1.0.0';

// 全局状态
const GS = {
  meta: {
    version: SAVE_VERSION,
    farmName: '月光农场',
    playerName: '小农夫',
    createdAt: Date.now(),
    playTimeSec: 0,
  },
  time: {
    season: 'spring',
    dayInSeason: 1,
    totalDay: 1,
    year: 1,
    todayWeather: 'sunny',
    tomorrowWeather: 'sunny',
    clock: 6 * 60,   // 游戏内分钟（06:00 = 360）
    dayPhase: 'day', // day / evening / night
  },
  player: {
    pos: { x: 14 * 32 + 16, y: 14 * 32 + 16 }, // 像素坐标
    dir: 'down',
    moving: false,
    animFrame: 0,
    animTimer: 0,
    energy: 100,
    maxEnergy: 100,
    gold: 500,
    speed: 2,
    runSpeed: 3.5,
  },
  inventory: {},      // { itemId: count }
  hotbar: [...DEFAULT_HOTBAR],  // 8 槽位
  activeSlot: 0,
  farm: {
    // 12x8 土地网格：每格 { state, cropId?, growthDay?, quality?, wateredToday? }
    tiles: [],
    buildings: [],    // 已建造屋舍
    animals: [],      // 动物实例
  },
  npcs: {},           // { npcId: { hearts, points, talkedToday, giftedToday, events } }
  quests: {
    daily: [],
    completed: [],
  },
  achievements: [],
  settings: {
    bgm: 0.5,
    sfx: 0.8,
    autoSave: true,
    colorBlind: false,
  },
  flags: {
    bootedBootScreen: false,
    metLily: false,
    tutorialDone: false,
    starBunnyUnlocked: false,
  },
};

// ─────────── 农场网格初始化 ───────────
function initFarmTiles() {
  GS.farm.tiles = [];
  for (let y = 0; y < MAP.FARM_H; y++) {
    const row = [];
    for (let x = 0; x < MAP.FARM_W; x++) {
      row.push({
        x, y,
        state: 'wild',   // wild | tilled | planted | watered | dry | weed
        cropId: null,
        growthDay: 0,
        quality: 0,      // 0 普通 1 银 2 金
        wateredToday: false,
        plantedAt: 0,
      });
    }
    GS.farm.tiles.push(row);
  }
}

// ─────────── NPC 状态初始化 ───────────
function initNpcs() {
  GS.npcs = {};
  for (const id in NPCS) {
    GS.npcs[id] = {
      npcId: id,
      hearts: 0,
      points: 0,
      talkedToday: false,
      giftedToday: false,
      eventsTriggered: [],
    };
  }
}

// ─────────── 初始背包 ───────────
function initInventory() {
  GS.inventory = {
    hoe: 1, wateringCan: 1, sickle: 1, axe: 1, pickaxe: 1,
    turnipSeed: 15, potatoSeed: 5,
  };
}

// ─────────── 初始动物 ───────────
function initAnimals() {
  GS.farm.animals = [
    {
      uid: 'a1', animalId: 'chicken', name: '咕咕鸡',
      age: 10, mood: 80, fedToday: false, pettedToday: false,
      productCooldown: 0, growthDay: 10, // 已成年
    },
  ];
}

// ─────────── 全新游戏初始化 ───────────
function newGame() {
  initFarmTiles();
  initNpcs();
  initInventory();
  initAnimals();
  GS.player.pos = { x: 14 * 32 + 16, y: 14 * 32 + 16 };
  GS.player.energy = 100;
  GS.player.gold = 500;
  GS.time = {
    season: 'spring',
    dayInSeason: 1,
    totalDay: 1,
    year: 1,
    todayWeather: 'sunny',
    tomorrowWeather: rollWeather('spring'),
    clock: 6 * 60,
    dayPhase: 'day',
  };
  GS.hotbar = [...DEFAULT_HOTBAR];
  GS.activeSlot = 0;
  GS.quests.daily = generateDailyQuests();
  GS.quests.completed = [];
  GS.achievements = [];
  GS.flags = {
    bootedBootScreen: true,
    metLily: false,
    tutorialDone: false,
    starBunnyUnlocked: false,
  };
  saveGame('auto');
}

// ─────────── 存档 / 读档 ───────────
function saveGame(slot) {
  try {
    const data = JSON.stringify(GS);
    if (data.length > 4 * 1024 * 1024) {
      console.warn('存档体积过大:', data.length);
      return false;
    }
    localStorage.setItem(SAVE_KEY + slot, data);
    return true;
  } catch (e) {
    console.error('存档失败:', e);
    return false;
  }
}

function loadGame(slot) {
  try {
    const raw = localStorage.getItem(SAVE_KEY + slot);
    if (!raw) return null;
    const data = JSON.parse(raw);
    // 版本迁移（暂仅 1.0）
    Object.assign(GS, data);
    return true;
  } catch (e) {
    console.error('读档失败:', e);
    return false;
  }
}

function listSaves() {
  const saves = [];
  for (const slot of ['auto', '0', '1', '2']) {
    const raw = localStorage.getItem(SAVE_KEY + slot);
    if (raw) {
      try {
        const d = JSON.parse(raw);
        saves.push({
          slot,
          farmName: d.meta?.farmName || '???',
          season: d.time?.season,
          day: d.time?.dayInSeason,
          year: d.time?.year,
          gold: d.player?.gold,
          savedAt: Date.now(),
        });
      } catch {
        saves.push({ slot, error: true });
      }
    } else {
      saves.push({ slot, empty: true });
    }
  }
  return saves;
}

function deleteSave(slot) {
  localStorage.removeItem(SAVE_KEY + slot);
}

function exportSave() {
  const data = JSON.stringify(GS, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pixel-farm-save-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─────────── 天气 ───────────
function rollWeather(season) {
  const table = WEATHER_TABLE[season];
  const r = Math.random();
  let acc = 0;
  for (const w in table) {
    acc += table[w];
    if (r < acc) return w;
  }
  return 'sunny';
}

// ─────────── 任务生成 ───────────
function generateDailyQuests() {
  const quests = [];
  // 简单委托：根据季节生成
  const season = GS.time?.season || 'spring';
  const templates = {
    spring: [
      { id: 'q_turnip', title: '春日初耕', desc: '收获 3 个春萝卜', target: 'turnip', count: 3, reward: { gold: 100, npc: 'gugu', points: 50 } },
      { id: 'q_strawberry', title: '草莓爱好者', desc: '送咕咕 2 个草莓', target: 'strawberry', count: 2, reward: { gold: 150, npc: 'gugu', points: 80 } },
    ],
    summer: [
      { id: 'q_tomato', title: '番茄丰收', desc: '收获 5 个番茄', target: 'tomato', count: 5, reward: { gold: 200, npc: 'mia', points: 80 } },
    ],
    autumn: [
      { id: 'q_pumpkin', title: '南瓜王', desc: '收获 1 个南瓜', target: 'pumpkin', count: 1, reward: { gold: 300, npc: 'owl', points: 100 } },
    ],
    winter: [
      { id: 'q_crystal', title: '水晶之约', desc: '收获 1 个水晶菜', target: 'crystal', count: 1, reward: { gold: 500, npc: 'lily', points: 150 } },
    ],
  };
  const pool = templates[season] || templates.spring;
  // 随机选 2 个
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  for (const q of shuffled.slice(0, 2)) {
    quests.push({ ...q, progress: 0, done: false, delivered: false });
  }
  return quests;
}

// ─────────── 暴露 ───────────
window.GS = GS;
window.SAVE_KEY = SAVE_KEY;
window.newGame = newGame;
window.saveGame = saveGame;
window.loadGame = loadGame;
window.listSaves = listSaves;
window.deleteSave = deleteSave;
window.exportSave = exportSave;
window.rollWeather = rollWeather;
window.generateDailyQuests = generateDailyQuests;
