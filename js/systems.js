/**
 * systems.js — 种植/养殖/时间/库存/商店/任务系统
 */

// ─────────── 工具使用 ───────────
function useTool(toolId) {
  const p = GS.player;
  const facing = getFacingTile();
  if (!facing) return;
  const { tx, ty } = facing;

  // 检查是否在农场区域
  const fx = tx - MAP.FARM_X;
  const fy = ty - MAP.FARM_Y;
  if (fx < 0 || fy < 0 || fx >= MAP.FARM_W || fy >= MAP.FARM_H) {
    // 非农场区域：检查是否是树/石
    return useToolOnWild(toolId, tx, ty);
  }

  const tile = GS.farm.tiles[fy] && GS.farm.tiles[fy][fx];
  if (!tile) return;

  switch (toolId) {
    case 'hoe': {
      if (p.energy < 2) { toast('体力不足！'); return; }
      if (tile.state === 'wild' || tile.state === 'weed') {
        tile.state = 'tilled';
        p.energy -= 2;
        toast('翻土完成 -2 体力');
      } else if (tile.state === 'dry') {
        tile.state = 'tilled';
        p.energy -= 2;
        toast('重新翻土');
      } else {
        toast('这里不能翻土');
      }
      break;
    }
    case 'wateringCan': {
      if (p.energy < 1) { toast('体力不足！'); return; }
      if (tile.state === 'tilled' || tile.state === 'planted' || tile.state === 'dry') {
        tile.wateredToday = true;
        if (tile.state === 'tilled') tile.state = 'watered';
        else if (tile.state === 'dry') tile.state = 'planted';
        p.energy -= 1;
        toast('浇水完成');
      } else if (tile.state === 'watered') {
        toast('已经浇过水了');
      } else {
        toast('这里不能浇水');
      }
      break;
    }
    case 'sickle': {
      if (p.energy < 1) { toast('体力不足！'); return; }
      if (tile.state === 'weed') {
        tile.state = 'wild';
        p.energy -= 1;
        toast('除草完成');
      } else if (tile.cropId && getStage(tile) >= 4) {
        // 收获
        harvestCrop(fx, fy);
        p.energy -= 1;
      } else {
        toast('镰刀无事可做');
      }
      break;
    }
    case 'axe': {
      if (p.energy < 3) { toast('体力不足！'); return; }
      // 砍树（外场）
      if (MAP_DATA[ty] && MAP_DATA[ty][tx] === TILE.TREE) {
        MAP_DATA[ty][tx] = TILE.GRASS;
        addItem('wood', 2 + Math.floor(Math.random() * 3));
        p.energy -= 3;
        toast('砍倒一棵树 +木材');
      } else {
        toast('这里没有树');
      }
      break;
    }
    case 'pickaxe': {
      if (p.energy < 5) { toast('体力不足！'); return; }
      if (MAP_DATA[ty] && MAP_DATA[ty][tx] === TILE.STONE) {
        MAP_DATA[ty][tx] = TILE.GRASS;
        addItem('stone', 1 + Math.floor(Math.random() * 2));
        p.energy -= 5;
        toast('敲碎石头 +石头');
      } else {
        toast('这里没有石头');
      }
      break;
    }
  }
  updateHud();
}

function useToolOnWild(toolId, tx, ty) {
  const p = GS.player;
  if (toolId === 'axe' && MAP_DATA[ty] && MAP_DATA[ty][tx] === TILE.TREE) {
    if (p.energy < 3) { toast('体力不足！'); return; }
    MAP_DATA[ty][tx] = TILE.GRASS;
    addItem('wood', 2 + Math.floor(Math.random() * 3));
    p.energy -= 3;
    toast('砍倒一棵树 +木材');
    updateHud();
  } else if (toolId === 'pickaxe' && MAP_DATA[ty] && MAP_DATA[ty][tx] === TILE.STONE) {
    if (p.energy < 5) { toast('体力不足！'); return; }
    MAP_DATA[ty][tx] = TILE.GRASS;
    addItem('stone', 1 + Math.floor(Math.random() * 2));
    p.energy -= 5;
    toast('敲碎石头 +石头');
    updateHud();
  } else if (toolId === 'sickle' && MAP_DATA[ty] && MAP_DATA[ty][tx] === TILE.BUSH) {
    if (p.energy < 1) { toast('体力不足！'); return; }
    MAP_DATA[ty][tx] = TILE.GRASS;
    if (Math.random() < 0.4) addItem('wildBerry', 1);
    p.energy -= 1;
    toast('清除灌木');
    updateHud();
  }
}

// ─────────── 种子使用 ───────────
function useSeed(seedId) {
  const p = GS.player;
  const seed = ITEMS[seedId];
  if (!seed || seed.type !== ITEM_TYPE.SEED) return;
  const crop = CROPS[seed.cropId];
  if (!crop) return;

  // 检查季节
  if (crop.season !== GS.time.season) {
    toast(`${crop.name} 只能在${SEASON_NAMES[crop.season]}季种植`);
    return;
  }

  const facing = getFacingTile();
  if (!facing) return;
  const fx = facing.tx - MAP.FARM_X;
  const fy = facing.ty - MAP.FARM_Y;
  if (fx < 0 || fy < 0 || fx >= MAP.FARM_W || fy >= MAP.FARM_H) {
    toast('只能在农场区域种植');
    return;
  }
  const tile = GS.farm.tiles[fy] && GS.farm.tiles[fy][fx];
  if (!tile) return;
  if (tile.state !== 'tilled' && tile.state !== 'watered' && tile.state !== 'planted' && tile.state !== 'dry') {
    toast('请先翻土');
    return;
  }
  if (tile.cropId) {
    toast('这里已经种了作物');
    return;
  }
  if (!hasItem(seedId, 1)) {
    toast('种子不够了');
    return;
  }

  tile.cropId = crop.id;
  tile.growthDay = 0;
  tile.quality = 0;
  tile.plantedAt = GS.time.totalDay;
  tile.state = (tile.state === 'watered') ? 'watered' : 'tilled';
  removeItem(seedId, 1);
  toast(`种下了 ${crop.name}`);
  updateHud();
}

// ─────────── 收获 ───────────
function harvestCrop(fx, fy) {
  const tile = GS.farm.tiles[fy][fx];
  if (!tile.cropId) return;
  const crop = CROPS[tile.cropId];
  const stage = getStage(tile);
  if (stage < 4) {
    toast('还没成熟');
    return;
  }
  // 产出 1-3 个，品质随机
  const count = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < count; i++) {
    const r = Math.random();
    const q = r < 0.1 ? 2 : r < 0.35 ? 1 : 0;
    // 简化：先按 0 品质加，UI 显示总数
    addItem(tile.cropId, 1);
  }
  toast(`收获 ${crop.name} ×${count}！`);

  // 更新任务进度
  for (const q of GS.quests.daily) {
    if (!q.done && q.target === tile.cropId) {
      q.progress = Math.min(q.count, q.progress + count);
      if (q.progress >= q.count) q.done = true;
    }
  }

  // 是否再生
  if (crop.regrow > 0) {
    tile.growthDay = crop.growDays - crop.regrow;
    tile.state = 'tilled';
  } else {
    tile.cropId = null;
    tile.growthDay = 0;
    tile.quality = 0;
    tile.state = 'tilled';
  }
  updateHud();
}

function getStage(tile) {
  if (!tile.cropId) return 0;
  const crop = CROPS[tile.cropId];
  return Math.min(4, Math.floor((tile.growthDay / crop.growDays) * 5));
}

// ─────────── 库存 ───────────
function hasItem(itemId, count = 1) {
  return (GS.inventory[itemId] || 0) >= count;
}

function addItem(itemId, count = 1) {
  GS.inventory[itemId] = (GS.inventory[itemId] || 0) + count;
  updateHotbar();
}

function removeItem(itemId, count = 1) {
  if (!hasItem(itemId, count)) return false;
  GS.inventory[itemId] -= count;
  if (GS.inventory[itemId] <= 0) delete GS.inventory[itemId];
  updateHotbar();
  return true;
}

// 把物品放到快捷栏（如果可放）
function isHotbarable(itemId) {
  const item = ITEMS[itemId];
  if (!item) return false;
  return item.type === ITEM_TYPE.TOOL || item.type === ITEM_TYPE.SEED ||
         item.type === ITEM_TYPE.MATERIAL;
}

// ─────────── 商店 ───────────
function getShopStock() {
  // 按季节选种子
  const season = GS.time.season;
  const stock = [];
  for (const id in ITEMS) {
    const item = ITEMS[id];
    if (item.type === ITEM_TYPE.SEED && item.season === season) {
      stock.push({ id, buy: item.buy });
    }
  }
  // 饲料
  stock.push({ id: 'grain', buy: ITEMS.grain.buy });
  stock.push({ id: 'hay', buy: ITEMS.hay.buy });
  if (GS.flags.metLily) stock.push({ id: 'magicFruit', buy: ITEMS.magicFruit.buy });
  return stock;
}

function buyItem(itemId) {
  const item = ITEMS[itemId];
  if (!item || !item.buy) return;
  if (GS.player.gold < item.buy) { toast('金币不足'); return; }
  GS.player.gold -= item.buy;
  addItem(itemId, 1);
  toast(`购买 ${item.name} -${item.buy}金`);
  updateHud();
}

function sellItem(itemId) {
  const item = ITEMS[itemId];
  if (!item || !item.sell) return;
  if (!hasItem(itemId, 1)) { toast('没有此物品'); return; }
  const sellPrice = Array.isArray(item.sell) ? item.sell[0] : item.sell;
  GS.player.gold += sellPrice;
  removeItem(itemId, 1);
  toast(`卖出 ${item.name} +${sellPrice}金`);
  updateHud();
}

// 一键卖出全部作物
function sellAllCrops() {
  let total = 0;
  let count = 0;
  for (const id in GS.inventory) {
    const item = ITEMS[id];
    if (!item) continue;
    if (item.type === ITEM_TYPE.CROP || item.type === ITEM_TYPE.ANIMAL_PROD) {
      const n = GS.inventory[id];
      const sellPrice = Array.isArray(item.sell) ? item.sell[0] : item.sell;
      total += n * sellPrice;
      count += n;
      delete GS.inventory[id];
    }
  }
  if (count > 0) {
    GS.player.gold += total;
    toast(`卖出 ${count} 件物品 +${total}金`);
    updateHotbar();
    updateHud();
  } else {
    toast('没有可卖出的物品');
  }
}

// ─────────── 时间系统 ───────────
function updateClock(dt) {
  // dt: 毫秒
  // 1 现实秒 = 3 游戏内分钟
  const gameMinAdded = dt / 1000 * TIME.SEC_PER_GAME_MIN;
  GS.time.clock += gameMinAdded;
  // 一天结束
  if (GS.time.clock >= TIME.END_HOUR * 60) {
    GS.time.clock = TIME.END_HOUR * 60;
    // 提示睡眠
    if (!window._sleepPrompted) {
      window._sleepPrompted = true;
      showEvent('夜深了，该睡觉了…', () => {
        sleep();
        window._sleepPrompted = false;
      });
    }
  }
  // 时段
  const hour = Math.floor(GS.time.clock / 60);
  if (hour < 18) GS.time.dayPhase = 'day';
  else if (hour < 21) GS.time.dayPhase = 'evening';
  else GS.time.dayPhase = 'night';
}

function sleep() {
  // 推进到次日 06:00
  nextDay();
  GS.time.clock = TIME.START_HOUR * 60;
}

function nextDay() {
  // 结算当天：作物生长、动物产出、天气切换
  processDailyGrowth();
  processDailyAnimals();
  applyWeatherEffects();

  GS.time.totalDay += 1;
  GS.time.dayInSeason += 1;
  if (GS.time.dayInSeason > DAYS_PER_SEASON) {
    GS.time.dayInSeason = 1;
    const sIdx = SEASONS.indexOf(GS.time.season);
    GS.time.season = SEASONS[(sIdx + 1) % 4];
    if (GS.time.season === 'spring') {
      GS.time.year += 1;
      showEvent(`第 ${GS.time.year} 年来到了！`, null);
    }
    onSeasonChange();
  }

  // 切换天气
  GS.time.todayWeather = GS.time.tomorrowWeather;
  GS.time.tomorrowWeather = rollWeather(GS.time.season);

  // 重置 NPC 当日状态
  for (const id in GS.npcs) {
    GS.npcs[id].talkedToday = false;
    GS.npcs[id].giftedToday = false;
  }

  // 重置玩家
  GS.player.energy = GS.player.maxEnergy;

  // 节日检查
  const festKey = `${GS.time.season}_${GS.time.dayInSeason}`;
  if (FESTIVALS[festKey]) {
    const f = FESTIVALS[festKey];
    showEvent(`今天是${f.name}！\n${f.desc}\n奖励 ${f.reward} 金币`, () => {
      GS.player.gold += f.reward;
      updateHud();
    });
  }

  // 任务过期 + 新任务
  GS.quests.daily = generateDailyQuests();

  saveGame('auto');
  updateHud();
}

function processDailyGrowth() {
  for (let fy = 0; fy < MAP.FARM_H; fy++) {
    for (let fx = 0; fx < MAP.FARM_W; fx++) {
      const tile = GS.farm.tiles[fy][fx];
      if (!tile.cropId) continue;
      const crop = CROPS[tile.cropId];
      // 仅当浇水或雨天时生长
      if (tile.wateredToday || GS.time.todayWeather === 'rain' || GS.time.todayWeather === 'storm') {
        if (tile.growthDay < crop.growDays) {
          tile.growthDay += 1;
        }
      } else if (tile.growthDay > 0) {
        // 干旱：作物状态变 dry
        tile.state = 'dry';
      }
      // 重置浇水状态
      tile.wateredToday = false;
      if (tile.state === 'watered' && tile.cropId) tile.state = 'planted';
      else if (tile.state === 'watered') tile.state = 'tilled';
    }
  }
}

function processDailyAnimals() {
  for (const a of GS.farm.animals) {
    const def = ANIMALS[a.animalId];
    // 成长
    if (a.growthDay < def.babyDays) a.growthDay += 1;
    // 心情衰减
    if (!a.fedToday) a.mood = Math.max(0, a.mood - 20);
    else a.mood = Math.min(100, a.mood + 5);
    if (a.pettedToday) a.mood = Math.min(100, a.mood + 5);
    // 产出
    if (a.growthDay >= def.babyDays && a.mood >= 30) {
      a.productCooldown -= 1;
      if (a.productCooldown <= 0) {
        // 产出
        const q = a.mood >= 80 ? 2 : a.mood >= 50 ? 1 : 0;
        addItem(def.product.id, 1);
        toast(`${a.name} 产出了 ${def.product.name}！`);
        a.productCooldown = def.product.days;
      }
    }
    // 重置
    a.fedToday = false;
    a.pettedToday = false;
  }
}

function applyWeatherEffects() {
  if (GS.time.todayWeather === 'storm') {
    // 10% 概率损坏成熟作物
    for (let fy = 0; fy < MAP.FARM_H; fy++) {
      for (let fx = 0; fx < MAP.FARM_W; fx++) {
        const tile = GS.farm.tiles[fy][fx];
        if (tile.cropId && getStage(tile) >= 4 && Math.random() < 0.1) {
          tile.cropId = null;
          tile.growthDay = 0;
          tile.state = 'tilled';
          toast(`暴雨损坏了 (${fx},${fy}) 的作物！`);
        }
      }
    }
  } else if (GS.time.todayWeather === 'meteor') {
    // 流星夜：随机奖励
    const r = Math.random();
    if (r < 0.5) {
      addItem('moonFlower', 1);
      toast('流星划过！获得月光花');
    } else {
      GS.player.gold += 200;
      toast('流星划过！获得 200 金币');
    }
  }
}

function onSeasonChange() {
  // 非当季作物枯萎
  for (let fy = 0; fy < MAP.FARM_H; fy++) {
    for (let fx = 0; fx < MAP.FARM_W; fx++) {
      const tile = GS.farm.tiles[fy][fx];
      if (tile.cropId && CROPS[tile.cropId].season !== GS.time.season) {
        tile.cropId = null;
        tile.growthDay = 0;
        tile.state = 'wild';
      }
    }
  }
  showEvent(`${SEASON_NAMES[GS.time.season]}季来了！\n注意：非当季作物已枯萎`, null);
}

// ─────────── NPC 交互 ───────────
function talkToNpc(npcId) {
  const npc = NPCS[npcId];
  const st = GS.npcs[npcId];
  if (!npc || !st) return;
  if (st.talkedToday) {
    toast(`${npc.name}：今天我们已经聊过了~`);
    return;
  }
  st.talkedToday = true;
  st.points += 5;
  recalcHearts(npcId);

  // 选择对话
  let dialogue;
  if (st.hearts >= 8) dialogue = npc.dialogues.highHeart;
  else if (st.hearts >= 4) dialogue = npc.dialogues.midHeart;
  else if (st.hearts >= 1) dialogue = npc.dialogues.lowHeart;
  else dialogue = npc.dialogues.greet[Math.floor(Math.random() * npc.dialogues.greet.length)];

  // 触发剧情事件
  checkHeartEvents(npcId);

  UI.showDialogue(npc, dialogue, () => {
    // 特殊 NPC 触发商店
    if (npcId === 'gugu') UI.openShop();
    else if (npcId === 'lily') {
      if (!GS.flags.metLily) {
        GS.flags.metLily = true;
        addItem('moonFlower', 1);
        toast('精灵莉莉送了你一朵月光花！');
      }
      UI.openShop();
    } else if (npcId === 'bear') {
      UI.openBlacksmith();
    }
  });
}

function giftNpc(npcId) {
  const slotId = GS.hotbar[GS.activeSlot];
  if (!slotId) { toast('请选择要送的礼物'); return; }
  const item = ITEMS[slotId];
  if (!item || item.type === ITEM_TYPE.TOOL) { toast('工具不能送人'); return; }
  if (GS.inventory[slotId] < 1) { toast('物品不足'); return; }

  const npc = NPCS[npcId];
  const st = GS.npcs[npcId];
  if (st.giftedToday) { toast(`${npc.name}：今天已经收过你的礼物了`); return; }
  st.giftedToday = true;

  let points = 10;
  if (npc.loves.includes(slotId)) points = 50;
  else if (npc.likes.includes(slotId)) points = 30;
  else if (npc.dislikes.includes(slotId)) points = -10;

  st.points = Math.max(0, st.points + points);
  recalcHearts(npcId);
  removeItem(slotId, 1);

  const reaction = points >= 50 ? `太喜欢了！谢谢！` :
                   points >= 30 ? `谢谢，我喜欢这个。` :
                   points >= 10 ? `谢谢。` : `呃…谢谢。`;
  toast(`${npc.name}：${reaction} (+${points} 好感)`);
  checkHeartEvents(npcId);
}

function recalcHearts(npcId) {
  const st = GS.npcs[npcId];
  st.hearts = Math.min(10, Math.floor(st.points / 250));
}

function checkHeartEvents(npcId) {
  const st = GS.npcs[npcId];
  const events = [2, 4, 6, 8, 10];
  for (const h of events) {
    const evId = `ev_${npcId}_${h}`;
    if (st.hearts >= h && !st.eventsTriggered.includes(evId)) {
      st.eventsTriggered.push(evId);
      const npc = NPCS[npcId];
      toast(`【心跳事件】${npc.name} 对你的好感达到 ${h} 心！`);
      // 给奖励
      if (h === 2) GS.player.gold += 100;
      else if (h === 4) addItem('honey', 1);
      else if (h === 6) addItem('moonFlower', 1);
      else if (h === 8) GS.player.gold += 500;
      else if (h === 10) addItem('auroraSeed', 1);
    }
  }
}

// ─────────── 动物交互 ───────────
function interactWithAnimal() {
  // 简化：附近最近的动物
  const p = GS.player;
  let nearest = null, nd = Infinity;
  for (const a of GS.farm.animals) {
    const idx = GS.farm.animals.indexOf(a);
    const ax = (MAP.FARM_X + 4 + (idx % 4)) * MAP.TILE + 16;
    const ay = (MAP.FARM_Y + 1 + Math.floor(idx / 4)) * MAP.TILE + 16;
    const d = Math.hypot(p.pos.x - ax, p.pos.y - ay);
    if (d < nd && d < MAP.TILE * 1.5) { nd = d; nearest = a; }
  }
  if (!nearest) return false;
  // 抚摸
  if (!nearest.pettedToday) {
    nearest.pettedToday = true;
    nearest.mood = Math.min(100, nearest.mood + 5);
    toast(`抚摸了 ${nearest.name} (+5 心情)`);
  }
  // 检查手上是否是对应饲料
  const slotId = GS.hotbar[GS.activeSlot];
  const def = ANIMALS[nearest.animalId];
  if (slotId === def.feedType && hasItem(slotId, 1)) {
    if (!nearest.fedToday) {
      removeItem(slotId, 1);
      nearest.fedToday = true;
      nearest.mood = Math.min(100, nearest.mood + 10);
      toast(`喂食了 ${nearest.name} (+10 心情)`);
    }
  }
  return true;
}

// ─────────── 暴露 ───────────
window.useTool = useTool;
window.useSeed = useSeed;
window.harvestCrop = harvestCrop;
window.getStage = getStage;
window.hasItem = hasItem;
window.addItem = addItem;
window.removeItem = removeItem;
window.isHotbarable = isHotbarable;
window.getShopStock = getShopStock;
window.buyItem = buyItem;
window.sellItem = sellItem;
window.sellAllCrops = sellAllCrops;
window.updateClock = updateClock;
window.sleep = sleep;
window.nextDay = nextDay;
window.talkToNpc = talkToNpc;
window.giftNpc = giftNpc;
window.interactWithAnimal = interactWithAnimal;
