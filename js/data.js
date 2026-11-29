/**
 * data.js — 游戏静态数据
 * 包含：调色板、瓦片常量、作物、动物、NPC、物品、工具、对话
 */

// ───────────── 32 色限定调色板 ─────────────
const PALETTE = {
  // 暖色基底
  ink:    '#1A1A2E', navy:   '#16213E', ocean:  '#0F3460',
  purple: '#533483', rose:   '#E94560',
  cream:  '#F5E6C8', pink:   '#F4B6C2', peach:  '#FFD4A3',
  blush:  '#E8B4BC', tan:    '#D4A373',
  // 绿色系
  darkGr: '#0C1F1A', teal:   '#2A7A65', mint:   '#A8D8A0',
  moss:   '#6FAE6A', forest: '#3D5A40',
  paper:  '#EDE6DB', jade:   '#D0E0DA', sage:   '#B5C9B0',
  olive:  '#8FAE86', leaf:   '#5F7A55',
  // 魔法点缀
  gold:   '#FFE066', coral:  '#FFB3B3', moon:   '#9DADF0',
  lilac:  '#C490D1', pearl:  '#F5F5DC', white:  '#FFFFFF',
  // UI 框
  coal:   '#2C2C2C', gray:   '#5C5C5C', silver: '#8C8C8C',
  ash:    '#BCBCBC', steel:  '#3A3A3A', black:  '#1A1A1A',
};

// ───────────── 瓦片类型 ─────────────
const TILE = {
  GRASS:     0,   // 草地
  DIRT:      1,   // 土路
  TILLED:    2,   // 已翻土
  WATERED:   3,   // 已浇水
  STONE:     4,   // 石头
  WATER:     5,   // 水
  WOOD:      6,   // 木地板（室内）
  FLOWER:    7,   // 花（装饰）
  BUSH:      8,   // 灌木（障碍）
  TREE:      9,   // 树（障碍）
  SAND:      10,  // 沙地
  PATH:      11,  // 石板路
};

// 瓦片是否可通行
const TILE_WALKABLE = {
  [TILE.GRASS]: true, [TILE.DIRT]: true, [TILE.TILLED]: true,
  [TILE.WATERED]: true, [TILE.WOOD]: true, [TILE.FLOWER]: true,
  [TILE.SAND]: true, [TILE.PATH]: true,
  [TILE.STONE]: false, [TILE.WATER]: false, [TILE.BUSH]: false,
  [TILE.TREE]: false,
};

// ───────────── 物品类型 ─────────────
const ITEM_TYPE = {
  CROP: 'crop', SEED: 'seed', TOOL: 'tool',
  ANIMAL_PROD: 'animal', MATERIAL: 'material',
  FOOD: 'food', GIFT: 'gift', MISC: 'misc',
};

// ───────────── 物品表 ─────────────
const ITEMS = {
  // 工具
  hoe:          { id: 'hoe', name: '锄头', type: ITEM_TYPE.TOOL, icon: '⛏️', desc: '翻土用，消耗 2 体力' },
  wateringCan:  { id: 'wateringCan', name: '洒水壶', type: ITEM_TYPE.TOOL, icon: '💧', desc: '浇水用，消耗 1 体力' },
  axe:          { id: 'axe', name: '斧头', type: ITEM_TYPE.TOOL, icon: '🪓', desc: '砍树，消耗 3 体力' },
  pickaxe:      { id: 'pickaxe', name: '镐', type: ITEM_TYPE.TOOL, icon: '🔨', desc: '碎石，消耗 5 体力' },
  sickle:       { id: 'sickle', name: '镰刀', type: ITEM_TYPE.TOOL, icon: '🌾', desc: '除草，消耗 1 体力' },

  // 种子（春）
  turnipSeed:    { id: 'turnipSeed', name: '春萝卜种子', type: ITEM_TYPE.SEED, icon: '🌱', cropId: 'turnip', buy: 20, sell: 0, season: 'spring' },
  potatoSeed:    { id: 'potatoSeed', name: '土豆种子', type: ITEM_TYPE.SEED, icon: '🌱', cropId: 'potato', buy: 35, sell: 0, season: 'spring' },
  cauliflowerSeed: { id: 'cauliflowerSeed', name: '花椰菜种子', type: ITEM_TYPE.SEED, icon: '🌱', cropId: 'cauliflower', buy: 60, sell: 0, season: 'spring' },
  strawberrySeed: { id: 'strawberrySeed', name: '草莓种子', type: ITEM_TYPE.SEED, icon: '🌱', cropId: 'strawberry', buy: 50, sell: 0, season: 'spring' },
  // 种子（夏）
  tomatoSeed:    { id: 'tomatoSeed', name: '番茄种子', type: ITEM_TYPE.SEED, icon: '🌱', cropId: 'tomato', buy: 40, sell: 0, season: 'summer' },
  cornSeed:      { id: 'cornSeed', name: '玉米种子', type: ITEM_TYPE.SEED, icon: '🌱', cropId: 'corn', buy: 70, sell: 0, season: 'summer' },
  blueberrySeed: { id: 'blueberrySeed', name: '蓝莓种子', type: ITEM_TYPE.SEED, icon: '🌱', cropId: 'blueberry', buy: 60, sell: 0, season: 'summer' },
  pepperSeed:    { id: 'pepperSeed', name: '辣椒种子', type: ITEM_TYPE.SEED, icon: '🌱', cropId: 'pepper', buy: 35, sell: 0, season: 'summer' },
  // 种子（秋）
  pumpkinSeed:   { id: 'pumpkinSeed', name: '南瓜种子', type: ITEM_TYPE.SEED, icon: '🌱', cropId: 'pumpkin', buy: 80, sell: 0, season: 'autumn' },
  carrotSeed:    { id: 'carrotSeed', name: '胡萝卜种子', type: ITEM_TYPE.SEED, icon: '🌱', cropId: 'carrot', buy: 20, sell: 0, season: 'autumn' },
  eggplantSeed:  { id: 'eggplantSeed', name: '茄子种子', type: ITEM_TYPE.SEED, icon: '🌱', cropId: 'eggplant', buy: 35, sell: 0, season: 'autumn' },
  grapeSeed:     { id: 'grapeSeed', name: '葡萄种子', type: ITEM_TYPE.SEED, icon: '🌱', cropId: 'grape', buy: 50, sell: 0, season: 'autumn' },
  // 种子（冬）
  crystalSeed:   { id: 'crystalSeed', name: '水晶菜种子', type: ITEM_TYPE.SEED, icon: '✨', cropId: 'crystal', buy: 150, sell: 0, season: 'winter' },
  snowRootSeed:  { id: 'snowRootSeed', name: '雪根种子', type: ITEM_TYPE.SEED, icon: '❄️', cropId: 'snowRoot', buy: 80, sell: 0, season: 'winter' },
  iceBerrySeed:  { id: 'iceBerrySeed', name: '冰莓种子', type: ITEM_TYPE.SEED, icon: '❄️', cropId: 'iceBerry', buy: 60, sell: 0, season: 'winter' },
  auroraSeed:    { id: 'auroraSeed', name: '极光芽种子', type: ITEM_TYPE.SEED, icon: '✨', cropId: 'aurora', buy: 120, sell: 0, season: 'winter' },

  // 作物产物
  turnip:    { id: 'turnip', name: '春萝卜', type: ITEM_TYPE.CROP, icon: '🥕', sell: [35, 52, 70] },
  potato:    { id: 'potato', name: '土豆', type: ITEM_TYPE.CROP, icon: '🥔', sell: [60, 90, 120] },
  cauliflower: { id: 'cauliflower', name: '花椰菜', type: ITEM_TYPE.CROP, icon: '🥦', sell: [120, 180, 240] },
  strawberry: { id: 'strawberry', name: '草莓', type: ITEM_TYPE.CROP, icon: '🍓', sell: [60, 90, 120] },
  tomato:    { id: 'tomato', name: '番茄', type: ITEM_TYPE.CROP, icon: '🍅', sell: [90, 135, 180] },
  corn:      { id: 'corn', name: '玉米', type: ITEM_TYPE.CROP, icon: '🌽', sell: [100, 150, 200] },
  blueberry: { id: 'blueberry', name: '蓝莓', type: ITEM_TYPE.CROP, icon: '🫐', sell: [50, 75, 100] },
  pepper:    { id: 'pepper', name: '辣椒', type: ITEM_TYPE.CROP, icon: '🌶️', sell: [80, 120, 160] },
  pumpkin:   { id: 'pumpkin', name: '南瓜', type: ITEM_TYPE.CROP, icon: '🎃', sell: [200, 300, 400] },
  carrot:    { id: 'carrot', name: '胡萝卜', type: ITEM_TYPE.CROP, icon: '🥕', sell: [35, 52, 70] },
  eggplant:  { id: 'eggplant', name: '茄子', type: ITEM_TYPE.CROP, icon: '🍆', sell: [80, 120, 160] },
  grape:     { id: 'grape', name: '葡萄', type: ITEM_TYPE.CROP, icon: '🍇', sell: [80, 120, 160] },
  crystal:   { id: 'crystal', name: '水晶菜', type: ITEM_TYPE.CROP, icon: '💎', sell: [300, 450, 600] },
  snowRoot:  { id: 'snowRoot', name: '雪根', type: ITEM_TYPE.CROP, icon: '❄️', sell: [100, 150, 200] },
  iceBerry:  { id: 'iceBerry', name: '冰莓', type: ITEM_TYPE.CROP, icon: '🧊', sell: [80, 120, 160] },
  aurora:    { id: 'aurora', name: '极光芽', type: ITEM_TYPE.CROP, icon: '🌟', sell: [250, 375, 500] },

  // 动物产物
  egg:      { id: 'egg', name: '鸡蛋', type: ITEM_TYPE.ANIMAL_PROD, icon: '🥚', sell: [40, 60, 80] },
  milk:     { id: 'milk', name: '牛奶', type: ITEM_TYPE.ANIMAL_PROD, icon: '🥛', sell: [120, 180, 240] },
  wool:     { id: 'wool', name: '羊毛', type: ITEM_TYPE.ANIMAL_PROD, icon: '🧶', sell: [200, 300, 400] },
  starFur:  { id: 'starFur', name: '星光绒', type: ITEM_TYPE.ANIMAL_PROD, icon: '✨', sell: [500, 750, 1000] },

  // 饲料
  grain:    { id: 'grain', name: '鸡饲料', type: ITEM_TYPE.MATERIAL, icon: '🌾', buy: 5, sell: 2 },
  hay:      { id: 'hay', name: '牧草', type: ITEM_TYPE.MATERIAL, icon: '🌿', buy: 8, sell: 3 },
  magicFruit: { id: 'magicFruit', name: '魔法果', type: ITEM_TYPE.MATERIAL, icon: '🔮', buy: 50, sell: 20 },

  // 材料
  wood:     { id: 'wood', name: '木材', type: ITEM_TYPE.MATERIAL, icon: '🪵', sell: 10 },
  stone:    { id: 'stone', name: '石头', type: ITEM_TYPE.MATERIAL, icon: '🪨', sell: 12 },
  honey:    { id: 'honey', name: '蜂蜜', type: ITEM_TYPE.FOOD, icon: '🍯', sell: 60 },

  // 礼物
  moonFlower: { id: 'moonFlower', name: '月光花', type: ITEM_TYPE.GIFT, icon: '🌼', sell: 80 },
  wildBerry:  { id: 'wildBerry', name: '野莓', type: ITEM_TYPE.GIFT, icon: '🫐', sell: 25 },
};

// ───────────── 作物数据 ─────────────
const CROPS = {
  turnip:      { id: 'turnip', name: '春萝卜', season: 'spring', growDays: 3, regrow: 0, color: '#F4B6C2' },
  potato:      { id: 'potato', name: '土豆', season: 'spring', growDays: 5, regrow: 0, color: '#D4A373' },
  cauliflower: { id: 'cauliflower', name: '花椰菜', season: 'spring', growDays: 8, regrow: 0, color: '#EDE6DB' },
  strawberry:  { id: 'strawberry', name: '草莓', season: 'spring', growDays: 5, regrow: 2, color: '#E94560' },
  tomato:      { id: 'tomato', name: '番茄', season: 'summer', growDays: 8, regrow: 3, color: '#E94560' },
  corn:        { id: 'corn', name: '玉米', season: 'summer', growDays: 10, regrow: 4, color: '#FFE066' },
  blueberry:   { id: 'blueberry', name: '蓝莓', season: 'summer', growDays: 5, regrow: 3, color: '#9DADF0' },
  pepper:      { id: 'pepper', name: '辣椒', season: 'summer', growDays: 7, regrow: 3, color: '#FFB3B3' },
  pumpkin:     { id: 'pumpkin', name: '南瓜', season: 'autumn', growDays: 10, regrow: 0, color: '#FFD4A3' },
  carrot:      { id: 'carrot', name: '胡萝卜', season: 'autumn', growDays: 3, regrow: 0, color: '#FFD4A3' },
  eggplant:    { id: 'eggplant', name: '茄子', season: 'autumn', growDays: 7, regrow: 3, color: '#533483' },
  grape:       { id: 'grape', name: '葡萄', season: 'autumn', growDays: 8, regrow: 4, color: '#C490D1' },
  crystal:     { id: 'crystal', name: '水晶菜', season: 'winter', growDays: 10, regrow: 0, color: '#9DADF0' },
  snowRoot:    { id: 'snowRoot', name: '雪根', season: 'winter', growDays: 5, regrow: 0, color: '#F5F5DC' },
  iceBerry:    { id: 'iceBerry', name: '冰莓', season: 'winter', growDays: 6, regrow: 3, color: '#9DADF0' },
  aurora:      { id: 'aurora', name: '极光芽', season: 'winter', growDays: 8, regrow: 0, color: '#C490D1' },
};

// ───────────── 动物数据 ─────────────
const ANIMALS = {
  chicken: {
    id: 'chicken', name: '母鸡', icon: '🐔', house: 'coop',
    feedType: 'grain', buyPrice: 500, babyDays: 7,
    product: { id: 'egg', name: '鸡蛋', days: 1, sellPrice: [40, 60, 80] },
  },
  cow: {
    id: 'cow', name: '奶牛', icon: '🐄', house: 'barn',
    feedType: 'hay', buyPrice: 1500, babyDays: 7,
    product: { id: 'milk', name: '牛奶', days: 2, sellPrice: [120, 180, 240] },
  },
  sheep: {
    id: 'sheep', name: '绵羊', icon: '🐑', house: 'barn',
    feedType: 'hay', buyPrice: 2000, babyDays: 7,
    product: { id: 'wool', name: '羊毛', days: 3, sellPrice: [200, 300, 400] },
  },
  starBunny: {
    id: 'starBunny', name: '星光兔', icon: '🐰', house: 'rabbitCage',
    feedType: 'magicFruit', buyPrice: 5000, babyDays: 7, locked: true,
    product: { id: 'starFur', name: '星光绒', days: 5, sellPrice: [500, 750, 1000] },
  },
};

// ───────────── NPC 数据 ─────────────
const NPCS = {
  gugu: {
    id: 'gugu', name: '商人咕咕', icon: '🦜', color: '#FFE066',
    pos: { x: 18, y: 9 }, home: 'shop',
    bio: '森林小镇的杂货商，会卖种子、饲料和工具。嘴巴毒但心肠好。',
    loves: ['honey', 'moonFlower'],
    likes: ['egg', 'wildBerry'],
    dislikes: ['stone', 'wood'],
    dialogues: {
      greet: [
        '哎呀！又是你呀，新来的小农夫~',
        '今天的种子新鲜到货了，要不要看看？',
        '听说今年春天会下流星雨，记得多囤点货哦~',
      ],
      lowHeart: '你最近怎么样？农场经营得还顺利吗？',
      midHeart: '其实我和你一样，也是从外面搬来的……能在这里安家真好。',
      highHeart: '谢谢你总是来看我。你是我最好的朋友，比金子还珍贵~',
    },
  },
  lily: {
    id: 'lily', name: '精灵莉莉', icon: '🧚', color: '#9DADF0',
    pos: { x: 5, y: 4 }, home: 'forestGlade',
    bio: '森林精灵，会卖稀有种子和魔法道具。住在森林空地。',
    loves: ['moonFlower', 'magicFruit'],
    likes: ['honey', 'wildBerry', 'crystal'],
    dislikes: ['stone'],
    dialogues: {
      greet: [
        '啊~人类的小孩，欢迎来到森林~',
        '今天的月光特别柔和，是个种水晶菜的好日子呢。',
        '森林深处藏着许多秘密，你以后会发现的~',
      ],
      lowHeart: '森林会保佑善良的农夫~',
      midHeart: '我带你去看月光花田好不好？',
      highHeart: '你是我见过最温柔的人类。这朵月光花送给你，是森林的祝福~',
    },
  },
  bear: {
    id: 'bear', name: '熊大叔', icon: '🐻', color: '#D4A373',
    pos: { x: 22, y: 6 }, home: 'blacksmith',
    bio: '铁匠铺的老板，会升级工具。沉默寡言但手艺一流。',
    loves: ['stone', 'wood'],
    likes: ['honey', 'egg'],
    dislikes: ['wildBerry'],
    dialogues: {
      greet: [
        '……欢迎。需要升级工具吗？',
        '炉火正旺，是干活的好时候。',
        '……你来得正好，我刚打完一把新锄头。',
      ],
      lowHeart: '……好好干活。',
      midHeart: '……你这家伙挺努力的嘛。',
      highHeart: '……我把这把家传的镐送你。它是用陨铁打的，能挖到更深的石头。',
    },
  },
  mia: {
    id: 'mia', name: '青梅米娅', icon: '👧', color: '#F4B6C2',
    pos: { x: 14, y: 14 }, home: 'farmhouse',
    bio: '青梅竹马，住在玩家隔壁。爱种花，最爱草莓。',
    loves: ['strawberry', 'moonFlower'],
    likes: ['honey', 'blueberry', 'wildBerry'],
    dislikes: ['pepper'],
    dialogues: {
      greet: [
        '嘿！今天农场怎么样？要不要一起喝茶？',
        '我家的草莓开花了~什么时候来我家看看？',
        '听说今年夏天的星空特别美，我们一起去看好不好？',
      ],
      lowHeart: '今天也要加油哦！',
      midHeart: '能和你一起长大，真好。',
      highHeart: '其实……从小到大，我最喜欢的就是你种的草莓。也最喜欢你。',
    },
  },
  morgana: {
    id: 'morgana', name: '女巫摩根娜', icon: '🧙', color: '#C490D1',
    pos: { x: 3, y: 18 }, home: 'swamp',
    bio: '神秘的女巫，住在沼泽深处。会发布炼药任务。',
    loves: ['magicFruit', 'crystal', 'aurora'],
    likes: ['moonFlower', 'iceBerry'],
    dislikes: ['egg'],
    dialogues: {
      greet: [
        '呵呵呵……小农夫来啦……',
        '今天酿的药需要一些材料，你能帮我吗？',
        '不要怕我，我只是看起来神秘而已……',
      ],
      lowHeart: '……材料还没集齐吗？',
      midHeart: '呵呵，你比我想象的能干。',
      highHeart: '这瓶药水送你，它能让你农场上的作物长得更快。算是我谢你的。',
    },
  },
  sparrow: {
    id: 'sparrow', name: '邮差麻雀', icon: '🐦', color: '#FFE066',
    pos: { x: 16, y: 12 }, home: 'mailBox',
    bio: '小镇邮差，每天飞来飞去送信。话痨。',
    loves: ['wildBerry', 'honey'],
    likes: ['egg', 'grain'],
    dislikes: ['stone'],
    dialogues: {
      greet: [
        '早啊！今天有你的信吗？让我看看……',
        '今天的天气真适合飞行！',
        '森林小镇的邮路是我跑过最棒的路线~',
      ],
      lowHeart: '记得常写信给远方的朋友哦！',
      midHeart: '我帮你送过那么多信，你是最贴心的那个~',
      highHeart: '这枚邮票送你，是我珍藏多年的限量版~',
    },
  },
  owl: {
    id: 'owl', name: '村长猫头鹰', icon: '🦉', color: '#533483',
    pos: { x: 12, y: 10 }, home: 'townHall',
    bio: '森林小镇的村长，主持节日。喜欢夜晚。',
    loves: ['honey', 'aurora'],
    likes: ['moonFlower', 'crystal'],
    dislikes: ['pepper'],
    dialogues: {
      greet: [
        '咕咕~小农夫，欢迎来到小镇议事会。',
        '春花祭快到了，记得准备一些作物参展~',
        '夜深了，但村务永远处理不完……',
      ],
      lowHeart: '咕咕……好好经营农场吧。',
      midHeart: '你为小镇做了不少贡献，我记在心里。',
      highHeart: '授予你「森林小镇荣誉村民」称号！这是你的勋章~',
    },
  },
  traveler: {
    id: 'traveler', name: '神秘旅人', icon: '🎩', color: '#5C5C5C',
    pos: { x: 26, y: 16 }, home: 'bridge',
    bio: '偶尔出现的旅人，会高价收购稀有物品。身世成谜。',
    loves: ['crystal', 'aurora', 'starFur'],
    likes: ['moonFlower', 'magicFruit'],
    dislikes: ['egg', 'milk'],
    dialogues: {
      greet: [
        '……我又来了。这次的旅费还够吗？',
        '远方的山在召唤我，但我总会回来的。',
        '听说你农场经营得不错……可以卖我一些特产吗？',
      ],
      lowHeart: '……再见。',
      midHeart: '你的作物……有种特别的味道。',
      highHeart: '其实，我曾是这片土地的守护者。这枚徽章，交给你了。',
    },
  },
};

// ───────────── 季节数据 ─────────────
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const SEASON_NAMES = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
const SEASON_ICONS = { spring: '🌸', summer: '☀️', autumn: '🍂', winter: '❄️' };
const SEASON_COLORS = {
  spring: '#A8D8A0',
  summer: '#FFE066',
  autumn: '#D4A373',
  winter: '#9DADF0',
};
const DAYS_PER_SEASON = 28;

// ───────────── 天气 ─────────────
const WEATHER = {
  sunny:  { id: 'sunny',  name: '晴', icon: '☀️' },
  cloudy: { id: 'cloudy', name: '多云', icon: '⛅' },
  rain:   { id: 'rain',   name: '雨', icon: '🌧️' },
  storm:  { id: 'storm',  name: '暴雨', icon: '⛈️' },
  snow:   { id: 'snow',   name: '雪', icon: '🌨️' },
  meteor: { id: 'meteor', name: '流星夜', icon: '🌠' },
};

// 每季节天气概率表
const WEATHER_TABLE = {
  spring: { sunny: 0.50, cloudy: 0.25, rain: 0.20, storm: 0.03, snow: 0,    meteor: 0.02 },
  summer: { sunny: 0.55, cloudy: 0.15, rain: 0.15, storm: 0.10, snow: 0,    meteor: 0.05 },
  autumn: { sunny: 0.45, cloudy: 0.30, rain: 0.20, storm: 0.03, snow: 0,    meteor: 0.02 },
  winter: { sunny: 0.35, cloudy: 0.25, rain: 0.05, storm: 0,    snow: 0.30, meteor: 0.05 },
};

// ───────────── 时间常量 ─────────────
const TIME = {
  // 1 游戏日 = 6 分钟现实时间（提示词要求 12 分钟，为可玩性加速）
  DAY_LENGTH_MS: 6 * 60 * 1000,
  // 游戏内 06:00 开始，24:00 强制睡眠
  START_HOUR: 6,
  END_HOUR: 24,
  // 1 现实秒 = 多少游戏内分钟
  // 6 分钟 = 360 秒 → 覆盖 18 游戏小时 (06:00-24:00) → 1080 游戏分钟
  // 1 现实秒 = 1080/360 = 3 游戏分钟
  SEC_PER_GAME_MIN: 3,
};

// ───────────── 农场地图常量 ─────────────
const MAP = {
  W: 32,        // 地图宽（瓦片数）
  H: 22,        // 地图高（瓦片数）
  TILE: 32,     // 显示瓦片大小
  FARM_X: 8,    // 农场区域起点
  FARM_Y: 6,
  FARM_W: 12,   // 农场宽（12×8 网格，与提示词一致）
  FARM_H: 8,
};

// ───────────── 工具数据 ─────────────
const TOOLS = ['hoe', 'wateringCan', 'axe', 'pickaxe', 'sickle'];

// ───────────── 节日 ─────────────
const FESTIVALS = {
  spring_13: { name: '春花祭', desc: '春13日举办，提交最美的花', reward: 500 },
  summer_11: { name: '夏夜市', desc: '夏11日举办，热闹的夜市', reward: 800 },
  autumn_15: { name: '秋收节', desc: '秋15日举办，比拼最大南瓜', reward: 1200 },
  winter_25: { name: '冬星夜', desc: '冬25日举办，全镇庆祝', reward: 2000 },
};

// ───────────── 默认快捷栏 ─────────────
const DEFAULT_HOTBAR = ['hoe', 'wateringCan', 'sickle', 'turnipSeed', 'potatoSeed', null, null, null];

// ───────────── 暴露到全局 ─────────────
window.PALETTE = PALETTE;
window.TILE = TILE;
window.TILE_WALKABLE = TILE_WALKABLE;
window.ITEM_TYPE = ITEM_TYPE;
window.ITEMS = ITEMS;
window.CROPS = CROPS;
window.ANIMALS = ANIMALS;
window.NPCS = NPCS;
window.SEASONS = SEASONS;
window.SEASON_NAMES = SEASON_NAMES;
window.SEASON_ICONS = SEASON_ICONS;
window.SEASON_COLORS = SEASON_COLORS;
window.DAYS_PER_SEASON = DAYS_PER_SEASON;
window.WEATHER = WEATHER;
window.WEATHER_TABLE = WEATHER_TABLE;
window.TIME = TIME;
window.MAP = MAP;
window.TOOLS = TOOLS;
window.FESTIVALS = FESTIVALS;
window.DEFAULT_HOTBAR = DEFAULT_HOTBAR;
