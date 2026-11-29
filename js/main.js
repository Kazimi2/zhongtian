/**
 * main.js — 主循环、输入、初始化
 */

(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // 输入状态
  const input = {
    up: false, down: false, left: false, right: false,
    run: false,
  };

  let lastTime = 0;
  let running = false;

  // ─────────── 初始化 ───────────
  function init() {
    // 启动屏幕
    document.getElementById('boot-btn').addEventListener('click', () => {
      document.getElementById('boot-screen').style.display = 'none';
      document.getElementById('game-wrap').hidden = false;
      startGame();
    });

    // 键盘
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // 鼠标点击 canvas：使用工具
    canvas.addEventListener('click', onCanvasClick);

    // 快捷栏点击
    document.querySelectorAll('.slot').forEach(el => {
      el.addEventListener('click', () => {
        GS.activeSlot = parseInt(el.dataset.slot);
        UI.updateHotbar();
      });
    });

    // 菜单按钮
    document.querySelectorAll('.menu-btn').forEach(el => {
      el.addEventListener('click', () => {
        const menu = el.dataset.menu;
        if (menu === 'inventory') UI.openInventory();
        else if (menu === 'quests') UI.openQuests();
        else if (menu === 'shop') UI.openShop();
        else if (menu === 'save') UI.openSave();
        else if (menu === 'settings') UI.openSettings();
      });
    });

    // 面板关闭
    document.getElementById('panel-close').addEventListener('click', () => UI.closePanel());
    document.getElementById('panel-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'panel-overlay') UI.closePanel();
    });
  }

  function startGame() {
    // 尝试读取 auto 存档
    const hasSave = localStorage.getItem(SAVE_KEY + 'auto');
    if (hasSave) {
      loadGame('auto');
      toast('已读取自动存档');
    } else {
      newGame();
      toast('欢迎来到月光农场！');
    }
    generateMap();
    UI.updateHud();
    UI.updateHotbar();
    running = true;
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  // ─────────── 主循环 ───────────
  function loop(now) {
    if (!running) return;
    const dt = Math.min(50, now - lastTime);
    lastTime = now;

    // 时间推进（仅在面板关闭时）
    if (document.getElementById('panel-overlay').hidden) {
      updateClock(dt);
      updatePlayer(input, dt);
      Camera.follow(GS.player);
    }

    // 渲染
    render();

    // HUD 时钟更新（每帧）
    UI.updateHud();

    requestAnimationFrame(loop);
  }

  // ─────────── 渲染 ───────────
  function render() {
    // 1. 天空背景（按时段与天气）
    renderSky();

    // 2. 世界（瓦片、建筑、玩家、NPC）
    renderWorld(ctx);

    // 3. 天气粒子
    renderWeather();

    // 4. 夜晚遮罩
    renderNightOverlay();
  }

  function renderSky() {
    // 根据时段画天空渐变作为画面背景（在地图下方能看到）
    // 这里直接用 canvas 背景
    const phase = GS.time.dayPhase;
    let topColor, bottomColor;
    if (phase === 'day') {
      topColor = '#9DADF0';
      bottomColor = '#A8D8A0';
    } else if (phase === 'evening') {
      topColor = '#C490D1';
      bottomColor = '#FFB3B3';
    } else {
      topColor = '#0F3460';
      bottomColor = '#16213E';
    }
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, topColor);
    grad.addColorStop(1, bottomColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function renderWeather() {
    const w = GS.time.todayWeather;
    if (w === 'rain' || w === 'storm') {
      Sprites.drawRain(ctx, canvas.width, canvas.height);
      if (w === 'storm' && Math.random() < 0.005) {
        // 闪电
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    } else if (w === 'snow') {
      Sprites.drawSnow(ctx, canvas.width, canvas.height);
    } else if (w === 'meteor') {
      Sprites.drawMeteor(ctx, canvas.width, canvas.height);
    }
  }

  function renderNightOverlay() {
    const phase = GS.time.dayPhase;
    if (phase === 'evening') {
      ctx.fillStyle = 'rgba(196, 144, 209, 0.2)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (phase === 'night') {
      ctx.fillStyle = 'rgba(15, 52, 96, 0.45)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  // ─────────── 输入处理 ───────────
  function onKeyDown(e) {
    // 阻止默认行为
    if (['w', 'a', 's', 'd', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) {
      e.preventDefault();
    }

    // 面板打开时：仅响应 Esc 关闭
    if (!document.getElementById('panel-overlay').hidden) {
      if (e.key === 'Escape') UI.closePanel();
      return;
    }

    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') input.up = true;
    else if (k === 's' || k === 'arrowdown') input.down = true;
    else if (k === 'a' || k === 'arrowleft') input.left = true;
    else if (k === 'd' || k === 'arrowright') input.right = true;
    else if (e.key === 'Shift') input.run = true;
    else if (k === 'e') { e.preventDefault(); UI.openInventory(); }
    else if (k === 'q') { e.preventDefault(); UI.openQuests(); }
    else if (e.key === 'Escape') UI.openSettings();
    else if (k === ' ') { e.preventDefault(); onInteract(); }
    else if (k >= '1' && k <= '8') {
      GS.activeSlot = parseInt(k) - 1;
      UI.updateHotbar();
    }
  }

  function onKeyUp(e) {
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') input.up = false;
    else if (k === 's' || k === 'arrowdown') input.down = false;
    else if (k === 'a' || k === 'arrowleft') input.left = false;
    else if (k === 'd' || k === 'arrowright') input.right = false;
    else if (e.key === 'Shift') input.run = false;
  }

  function onCanvasClick(e) {
    if (!document.getElementById('panel-overlay').hidden) return;
    // 使用当前快捷栏物品
    const slotId = GS.hotbar[GS.activeSlot];
    if (!slotId) { toast('请选择工具或种子'); return; }
    const item = ITEMS[slotId];
    if (!item) return;
    if (item.type === ITEM_TYPE.TOOL) {
      useTool(slotId);
    } else if (item.type === ITEM_TYPE.SEED) {
      useSeed(slotId);
    } else {
      // 其他物品：尝试送礼物给附近 NPC
      const npcId = getNearbyNpc();
      if (npcId) {
        giftNpc(npcId);
      } else {
        // 尝试喂动物
        if (!interactWithAnimal()) {
          toast('这个物品不能这样使用');
        }
      }
    }
  }

  function onInteract() {
    // 空格：交互
    // 1. 检查附近 NPC
    const npcId = getNearbyNpc();
    if (npcId) { talkToNpc(npcId); return; }
    // 2. 检查附近建筑
    if (isNearBuilding('farmhouse')) {
      // 睡觉
      showEvent('要睡到明天吗？\n（点击屏幕确认）', () => sleep());
      return;
    }
    if (isNearBuilding('shop')) {
      UI.openShop();
      return;
    }
    if (isNearBuilding('coop') || isNearBuilding('barn')) {
      // 抚摸/喂食动物
      interactWithAnimal();
      return;
    }
    if (isNearBuilding('well')) {
      // 加水（自动）
      toast('井水甘甜，体力恢复了~');
      GS.player.energy = Math.min(GS.player.maxEnergy, GS.player.energy + 20);
      UI.updateHud();
      return;
    }
    if (isNearBuilding('mailBox')) {
      UI.toast('邮箱空空如也…');
      return;
    }
    // 3. 检查动物
    if (interactWithAnimal()) return;
    // 4. 检查面前瓦片
    const facing = getFacingTile();
    if (facing) {
      const t = MAP_DATA[facing.ty] && MAP_DATA[facing.ty][facing.tx];
      if (t === TILE.TREE) toast('一棵古老的树…');
      else if (t === TILE.BUSH) toast('浆果灌木，用镰刀清除');
      else if (t === TILE.STONE) toast('石头，用镐敲碎');
      else if (t === TILE.WATER) toast('清澈的水…');
      else if (t === TILE.FLOWER) toast('一朵野花');
    }
  }

  // 启动
  init();
})();
