/**
 * ui.js — HUD 更新、面板系统、对话、Toast、事件过场
 */

const UI = (() => {

// ─────────── HUD 更新 ───────────
function updateHud() {
  const t = GS.time;
  document.getElementById('date-text').textContent =
    `${SEASON_NAMES[t.season]} ${t.dayInSeason}日 · 第${t.year}年`;
  document.getElementById('season-icon').textContent = SEASON_ICONS[t.season];
  const eb = document.getElementById('energy-bar');
  eb.style.width = Math.max(0, GS.player.energy) + '%';
  document.getElementById('energy-text').textContent = Math.max(0, Math.floor(GS.player.energy));
  document.getElementById('gold-text').textContent = GS.player.gold;
  document.getElementById('weather-icon').textContent = WEATHER[t.todayWeather].icon;
  const h = Math.floor(t.clock / 60);
  const m = Math.floor(t.clock % 60);
  document.getElementById('time-text').textContent =
    `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function updateHotbar() {
  for (let i = 0; i < 8; i++) {
    const id = GS.hotbar[i];
    const slotEl = document.querySelector(`.slot[data-slot="${i}"]`);
    const iconEl = document.getElementById(`slot-${i}`);
    const countEl = document.getElementById(`count-${i}`);
    if (id && ITEMS[id]) {
      iconEl.textContent = ITEMS[id].icon;
      const cnt = GS.inventory[id] || 0;
      // 工具显示 1，种子/材料显示数量
      countEl.textContent = ITEMS[id].type === ITEM_TYPE.TOOL ? '' : (cnt > 0 ? cnt : '');
    } else {
      iconEl.textContent = '';
      countEl.textContent = '';
    }
    slotEl.classList.toggle('active', i === GS.activeSlot);
  }
}

// ─────────── Toast ───────────
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

// ─────────── 事件过场 ───────────
function showEvent(text, callback) {
  const overlay = document.getElementById('event-overlay');
  const t = document.getElementById('event-text');
  t.textContent = text;
  overlay.hidden = false;
  // 等用户点击或 3 秒后自动关闭
  const close = () => {
    overlay.hidden = true;
    overlay.onclick = null;
    clearTimeout(autoTimer);
    if (callback) callback();
  };
  overlay.onclick = close;
  const autoTimer = setTimeout(close, 3500);
}

// ─────────── 面板系统 ───────────
function openPanel(title, bodyHtml) {
  document.getElementById('panel-title').textContent = title;
  document.getElementById('panel-body').innerHTML = bodyHtml;
  document.getElementById('panel-overlay').hidden = false;
}

function closePanel() {
  document.getElementById('panel-overlay').hidden = true;
}

// ─────────── 背包面板 ───────────
function openInventory() {
  let html = '<h3>背包</h3>';
  // 按类型分组
  const groups = {
    [ITEM_TYPE.TOOL]: '工具',
    [ITEM_TYPE.SEED]: '种子',
    [ITEM_TYPE.CROP]: '作物',
    [ITEM_TYPE.ANIMAL_PROD]: '动物产物',
    [ITEM_TYPE.MATERIAL]: '材料',
    [ITEM_TYPE.FOOD]: '食物',
    [ITEM_TYPE.GIFT]: '礼物',
  };
  let empty = true;
  for (const type in groups) {
    const items = [];
    for (const id in GS.inventory) {
      if (ITEMS[id] && ITEMS[id].type === type && GS.inventory[id] > 0) {
        items.push(id);
      }
    }
    if (items.length === 0) continue;
    empty = false;
    html += `<h3>${groups[type]}</h3>`;
    items.forEach(id => {
      const item = ITEMS[id];
      const cnt = GS.inventory[id];
      const sellInfo = item.sell
        ? (Array.isArray(item.sell) ? `${item.sell[0]}金` : `${item.sell}金`)
        : '';
      html += `<div class="row">
        <span class="item-icon">${item.icon}</span>
        <span class="item-name">${item.name} ×${cnt}</span>
        <span class="item-price">${sellInfo}</span>
        ${item.sell ? `<button class="btn" onclick="UI.sellOne('${id}')">卖出1</button>` : ''}
        ${isHotbarable(id) ? `<button class="btn" onclick="UI.assignToHotbar('${id}')">装备</button>` : ''}
      </div>`;
    });
  }
  if (empty) html += '<p>背包空空如也…</p>';
  html += '<h3>操作</h3>';
  html += `<button class="btn" onclick="sellAllCrops()" style="width:100%;padding:8px;">一键卖出所有作物/产物</button>`;
  openPanel('背包', html);
}

function sellOne(itemId) {
  sellItem(itemId);
  openInventory();
}

function assignToHotbar(itemId) {
  // 找空槽或替换当前激活槽
  GS.hotbar[GS.activeSlot] = itemId;
  updateHotbar();
  toast(`已装备 ${ITEMS[itemId].name} 到快捷栏 ${GS.activeSlot + 1}`);
  openInventory();
}

// ─────────── 商店面板 ───────────
function openShop() {
  const stock = getShopStock();
  let html = '<h3>今日商品</h3>';
  stock.forEach(s => {
    const item = ITEMS[s.id];
    html += `<div class="row">
      <span class="item-icon">${item.icon}</span>
      <span class="item-name">${item.name}</span>
      <span class="item-price">${s.buy}金</span>
      <button class="btn" onclick="UI.buy('${s.id}')">购买</button>
    </div>`;
  });
  html += '<h3>卖出物品</h3>';
  html += `<button class="btn" onclick="sellAllCrops()" style="width:100%;padding:8px;">一键卖出所有作物/产物</button>`;
  html += '<h3>我的可卖物品</h3>';
  for (const id in GS.inventory) {
    const item = ITEMS[id];
    if (!item || !item.sell || GS.inventory[id] <= 0) continue;
    if (item.type !== ITEM_TYPE.CROP && item.type !== ITEM_TYPE.ANIMAL_PROD) continue;
    const sp = Array.isArray(item.sell) ? item.sell[0] : item.sell;
    html += `<div class="row">
      <span class="item-icon">${item.icon}</span>
      <span class="item-name">${item.name} ×${GS.inventory[id]}</span>
      <span class="item-price">${sp}金/个</span>
      <button class="btn" onclick="UI.sell('${id}')">卖出1</button>
    </div>`;
  }
  openPanel('咕咕杂货店', html);
}

function buy(itemId) { buyItem(itemId); openShop(); }
function sell(itemId) { sellItem(itemId); openShop(); }

// ─────────── 铁匠铺（升级工具占位）───────────
function openBlacksmith() {
  let html = '<h3>熊大叔铁匠铺</h3>';
  html += '<p>工具升级功能开发中…</p>';
  html += '<h3>购买动物</h3>';
  for (const id in ANIMALS) {
    const a = ANIMALS[id];
    if (a.locked && !GS.flags.starBunnyUnlocked) continue;
    html += `<div class="row">
      <span class="item-icon">${a.icon}</span>
      <span class="item-name">${a.name}（${a.product.name}/${a.product.days}天）</span>
      <span class="item-price">${a.buyPrice}金</span>
      <button class="btn" onclick="UI.buyAnimal('${id}')" ${GS.player.gold < a.buyPrice ? 'disabled' : ''}>购买</button>
    </div>`;
  }
  html += '<h3>建筑建造</h3>';
  html += `<div class="row">
    <span class="item-icon">🏚️</span>
    <span class="item-name">谷仓（牛/羊）</span>
    <span class="item-price">3000金 + 50木 + 30石</span>
    <button class="btn" onclick="UI.build('barn')">建造</button>
  </div>`;
  html += `<div class="row">
    <span class="item-icon">🏠</span>
    <span class="item-name">鸡舍扩建</span>
    <span class="item-price">800金 + 20木</span>
    <button class="btn" onclick="UI.build('coop')">扩建</button>
  </div>`;
  openPanel('熊大叔铁匠铺', html);
}

function buyAnimal(animalId) {
  const def = ANIMALS[animalId];
  if (GS.player.gold < def.buyPrice) { toast('金币不足'); return; }
  GS.player.gold -= def.buyPrice;
  GS.farm.animals.push({
    uid: 'a' + Date.now(),
    animalId, name: def.name + (GS.farm.animals.length + 1),
    age: 0, mood: 60, fedToday: false, pettedToday: false,
    productCooldown: def.product.days, growthDay: 0,
  });
  toast(`购买了 ${def.name}！`);
  updateHud();
  openBlacksmith();
}

function build(type) {
  if (type === 'barn') {
    if (GS.player.gold < 3000 || !hasItem('wood', 50) || !hasItem('stone', 30)) {
      toast('资源不足'); return;
    }
    GS.player.gold -= 3000;
    removeItem('wood', 50); removeItem('stone', 30);
    GS.flags.hasBarn = true;
    toast('谷仓建成了！');
  } else if (type === 'coop') {
    if (GS.player.gold < 800 || !hasItem('wood', 20)) {
      toast('资源不足'); return;
    }
    GS.player.gold -= 800;
    removeItem('wood', 20);
    toast('鸡舍扩建完成！');
  }
  updateHud();
  openBlacksmith();
}

// ─────────── 任务面板 ───────────
function openQuests() {
  let html = '<h3>每日委托</h3>';
  if (GS.quests.daily.length === 0) {
    html += '<p>今天没有委托，睡一觉看看吧~</p>';
  }
  GS.quests.daily.forEach(q => {
    const cls = q.done ? 'quest-item done' : 'quest-item';
    html += `<div class="${cls}">
      <div class="quest-title">${q.title} ${q.done ? '✓' : `(${q.progress}/${q.count})`}</div>
      <div class="quest-desc">${q.desc}</div>
      <div class="quest-reward">奖励：${q.reward.gold} 金 + 好感度</div>
      ${q.done && !q.delivered ? `<button class="btn" onclick="UI.deliverQuest('${q.id}')">交付</button>` : ''}
    </div>`;
  });
  html += '<h3>已完成</h3>';
  if (GS.quests.completed.length === 0) html += '<p>还没有完成的委托…</p>';
  GS.quests.completed.slice(-5).forEach(q => {
    html += `<div class="quest-item done">
      <div class="quest-title">${q.title} ✓</div>
      <div class="quest-desc">${q.desc}</div>
    </div>`;
  });
  openPanel('任务面板', html);
}

function deliverQuest(qId) {
  const q = GS.quests.daily.find(x => x.id === qId);
  if (!q || !q.done || q.delivered) return;
  q.delivered = true;
  GS.player.gold += q.reward.gold;
  // 好感度
  if (GS.npcs[q.reward.npc]) {
    GS.npcs[q.reward.npc].points += q.reward.points;
    recalcHearts(q.reward.npc);
  }
  GS.quests.completed.push({ ...q });
  toast(`交付 ${q.title}！+${q.reward.gold}金`);
  updateHud();
  openQuests();
}

// ─────────── 存档面板 ───────────
function openSave() {
  const saves = listSaves();
  let html = '<h3>存档槽</h3>';
  saves.forEach(s => {
    if (s.empty) {
      html += `<div class="row">
        <span class="item-name">槽位 ${s.slot}（空）</span>
        <button class="btn" onclick="UI.saveTo('${s.slot}')">保存到此</button>
      </div>`;
    } else if (s.error) {
      html += `<div class="row"><span class="item-name">槽位 ${s.slot}（损坏）</span>
        <button class="btn" onclick="UI.deleteSave('${s.slot}')">删除</button></div>`;
    } else {
      html += `<div class="row">
        <span class="item-name">${s.farmName} · ${SEASON_NAMES[s.season]}${s.day}日 第${s.year}年 · ${s.gold}金</span>
        <button class="btn" onclick="UI.loadFrom('${s.slot}')">读取</button>
        <button class="btn" onclick="UI.saveTo('${s.slot}')">覆盖</button>
        <button class="btn" onclick="UI.deleteSave('${s.slot}')">删除</button>
      </div>`;
    }
  });
  html += '<h3>备份</h3>';
  html += `<button class="btn" onclick="exportSave()" style="width:100%;padding:8px;">导出 JSON 备份</button>`;
  html += '<p style="margin-top:8px;font-size:0.85rem;color:#B5C9B0;">游戏每次过夜会自动保存到 auto 槽位。</p>';
  openPanel('存档管理', html);
}

function saveTo(slot) {
  if (saveGame(slot)) {
    toast(`已保存到槽位 ${slot}`);
    openSave();
  } else {
    toast('保存失败');
  }
}

function loadFrom(slot) {
  if (loadGame(slot)) {
    toast(`已读取槽位 ${slot}`);
    closePanel();
    updateHud();
    updateHotbar();
  } else {
    toast('读取失败');
  }
}

function deleteSaveSlot(slot) {
  deleteSave(slot);
  toast(`已删除槽位 ${slot}`);
  openSave();
}

// ─────────── 设置面板 ───────────
function openSettings() {
  let html = '<h3>设置</h3>';
  html += `<div class="row">
    <span class="item-name">BGM 音量</span>
    <input type="range" min="0" max="1" step="0.1" value="${GS.settings.bgm}"
      oninput="GS.settings.bgm=this.value" />
  </div>`;
  html += `<div class="row">
    <span class="item-name">SFX 音量</span>
    <input type="range" min="0" max="1" step="0.1" value="${GS.settings.sfx}"
      oninput="GS.settings.sfx=this.value" />
  </div>`;
  html += `<div class="row">
    <span class="item-name">自动存档</span>
    <input type="checkbox" ${GS.settings.autoSave ? 'checked' : ''}
      onchange="GS.settings.autoSave=this.checked" />
  </div>`;
  html += `<div class="row">
    <span class="item-name">色弱模式</span>
    <input type="checkbox" ${GS.settings.colorBlind ? 'checked' : ''}
      onchange="GS.settings.colorBlind=this.checked" />
  </div>`;
  html += '<h3>操作</h3>';
  html += '<p style="font-size:0.85rem;line-height:1.7;">';
  html += 'WASD/方向键：移动<br>空格：交互<br>1-8：切换工具<br>左键：使用工具<br>E：背包<br>Q：任务<br>Esc：菜单<br>Shift：加速跑';
  html += '</p>';
  html += '<h3>重新开始</h3>';
  html += `<button class="btn" onclick="UI.confirmReset()" style="width:100%;padding:8px;background:#E94560;color:#FFF;">删除存档重新开始</button>`;
  openPanel('设置', html);
}

function confirmReset() {
  if (confirm('确定要删除所有存档并重新开始吗？此操作不可恢复！')) {
    for (const s of ['auto', '0', '1', '2']) deleteSave(s);
    location.reload();
  }
}

// ─────────── 对话框 ───────────
let dialogueCallback = null;
function showDialogue(npc, text, callback) {
  // text 可能是字符串或数组
  const lines = Array.isArray(text) ? text : [text];
  let html = `<div class="dialogue-box">
    <div class="dialogue-name">${npc.icon} ${npc.name}</div>
    <div class="dialogue-text" id="dlg-text"></div>
  </div>`;
  // 多行：依次显示
  openPanel('对话', html);
  let idx = 0;
  function showLine() {
    if (idx >= lines.length) {
      // 显示选项
      showOptions(npc, callback);
      return;
    }
    const el = document.getElementById('dlg-text');
    el.textContent = '';
    // 打字机效果
    const text = lines[idx];
    let i = 0;
    const timer = setInterval(() => {
      el.textContent = text.slice(0, i + 1);
      i++;
      if (i >= text.length) {
        clearInterval(timer);
        // 显示"点击继续"
        const cont = document.createElement('div');
        cont.style.cssText = 'text-align:right;color:#FFE066;font-size:0.8rem;margin-top:6px;';
        cont.textContent = '▼ 点击继续';
        cont.id = 'dlg-cont';
        el.appendChild(cont);
        document.getElementById('panel-body').onclick = () => {
          idx++;
          showLine();
          document.getElementById('panel-body').onclick = null;
        };
      }
    }, 30);
  }
  showLine();
}

function showOptions(npc, callback) {
  const body = document.getElementById('panel-body');
  let html = `<div class="dialogue-box">
    <div class="dialogue-name">${npc.icon} ${npc.name}</div>
    <div class="dialogue-text">${getDialogueReaction(npc)}</div>
    <div class="dialogue-options">
      <button class="dialogue-opt" onclick="UI.closePanel();UI._dialogueCb && UI._dialogueCb();">再见</button>
    </div>
  </div>`;
  body.innerHTML = html;
  UI._dialogueCb = callback;
}

function getDialogueReaction(npc) {
  const reactions = [
    '保重啊~',
    '下次再来玩！',
    '森林会保佑你。',
    '有事记得找我。',
  ];
  return reactions[Math.floor(Math.random() * reactions.length)];
}

// ─────────── 暴露 ───────────
return {
  updateHud, updateHotbar, toast, showEvent,
  openPanel, closePanel,
  openInventory, sellOne, assignToHotbar,
  openShop, buy, sell,
  openBlacksmith, buyAnimal, build,
  openQuests, deliverQuest,
  openSave, saveTo, loadFrom, deleteSaveSlot,
  openSettings, confirmReset,
  showDialogue,
};
})();

window.UI = UI;
window.toast = UI.toast;
window.updateHud = UI.updateHud;
window.updateHotbar = UI.updateHotbar;
