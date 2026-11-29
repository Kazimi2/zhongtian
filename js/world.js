/**
 * world.js — 地图、相机、玩家移动、碰撞
 */

// 全局地图：32x22 瓦片
let MAP_DATA = [];

// 建筑列表（瓦片坐标 + 类型）
const BUILDINGS = [
  { type: 'farmhouse', tx: 13, ty: 13, w: 2, h: 2 },  // 玩家农舍
  { type: 'shop',      tx: 17, ty: 8,  w: 2, h: 2 },  // 咕咕杂货店
  { type: 'barn',      tx: 22, ty: 13, w: 2, h: 2 },  // 谷仓
  { type: 'coop',      tx: 25, ty: 16, w: 2, h: 2 },  // 鸡舍
  { type: 'well',      tx: 16, ty: 9,  w: 1, h: 1 },  // 井
  { type: 'mailBox',   tx: 14, ty: 12, w: 1, h: 1 },  // 邮筒
  { type: 'flowerBed', tx: 12, ty: 16, w: 1, h: 1 },  // 花坛
  { type: 'flowerBed', tx: 18, ty: 16, w: 1, h: 1 },
  { type: 'flowerBed', tx: 24, ty: 9,  w: 1, h: 1 },
  { type: 'fence',     tx: 7,  ty: 5,  w: 1, h: 1 },  // 农场围栏（顶）
  { type: 'fence',     tx: 7,  ty: 14, w: 1, h: 1 },  // 农场围栏（底）
  { type: 'fence',     tx: 20, ty: 5,  w: 1, h: 1 },
  { type: 'fence',     tx: 20, ty: 14, w: 1, h: 1 },
  { type: 'sign',      tx: 28, ty: 18, w: 1, h: 1 },  // 桥头牌
  { type: 'bridge',    tx: 29, ty: 16, w: 1, h: 1 },  // 桥
];

// 简易 2D 值噪声（带平滑插值，模拟 Perlin）
const _noiseCache = {};
function smoothNoise(x, y) {
  const key = `${x},${y}`;
  if (_noiseCache[key] !== undefined) return _noiseCache[key];
  // 整数格点随机值
  function rand(ix, iy) {
    const h = ((ix * 374761393) ^ (iy * 668265263)) >>> 0;
    return h / 4294967295;
  }
  // 双线性插值
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const x1 = x0 + 1, y1 = y0 + 1;
  const fx = x - x0, fy = y - y0;
  // 平滑函数（缓动）
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const v00 = rand(x0, y0), v10 = rand(x1, y0);
  const v01 = rand(x0, y1), v11 = rand(x1, y1);
  const top = v00 + (v10 - v00) * sx;
  const bot = v01 + (v11 - v01) * sx;
  const v = top + (bot - top) * sy;
  _noiseCache[key] = v;
  return v;
}
// 分形噪声（多频率叠加）
function fbm(x, y) {
  let v = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < 3; i++) {
    v += smoothNoise(x * freq, y * freq) * amp;
    amp *= 0.5;
    freq *= 2;
  }
  return v;
}

// 生成地图
function generateMap() {
  MAP_DATA = [];
  // 让噪声采样的"种子"随每次新游戏变化，地图布局不一样
  const seedOffX = (Math.random() * 100) | 0;
  const seedOffY = (Math.random() * 100) | 0;

  for (let y = 0; y < MAP.H; y++) {
    const row = [];
    for (let x = 0; x < MAP.W; x++) {
      let tile = TILE.GRASS;
      // 边界：水
      if (x === 0 || y === 0 || x === MAP.W - 1 || y === MAP.H - 1) {
        tile = TILE.WATER;
      }
      // 右下角：桥+沙地（河岸）
      else if (x >= 28 && y >= 15 && x <= 30 && y <= 19) {
        tile = (x === 29 && y === 16) ? TILE.PATH : TILE.SAND;
      }
      // 农场区域外的小径
      else if ((y === 12 && x >= 8 && x <= 24) ||
               (x === 12 && y >= 5 && y <= 14) ||
               (x === 21 && y >= 6 && y <= 18)) {
        tile = TILE.PATH;
      }
      // 左侧森林区（聚簇树）
      else if (x <= 6 && y <= 8) {
        tile = TILE.GRASS;
        // 用低频噪声形成大片树林
        const density = fbm((x + seedOffX) * 0.25, (y + seedOffY) * 0.25);
        if (density > 0.42 && !(x === 5 && y === 4)) tile = TILE.TREE;
        else if (density > 0.35) tile = TILE.BUSH;
        else if (density > 0.3) tile = TILE.FLOWER;
      }
      // 左下沼泽（水洼聚簇）
      else if (x <= 5 && y >= 16) {
        tile = TILE.GRASS;
        const density = fbm((x + seedOffX) * 0.3, (y + seedOffY) * 0.3);
        if (density > 0.45) tile = TILE.WATER;
        else if (density > 0.38) tile = TILE.BUSH;
      }
      // 右上山地区（石头聚簇）
      else if (x >= 22 && y <= 5) {
        tile = TILE.GRASS;
        const density = fbm((x + seedOffX) * 0.3, (y + seedOffY) * 0.3);
        if (density > 0.45) tile = TILE.STONE;
        else if (density > 0.4) tile = TILE.TREE;
      }
      // 中央农场周边：用噪声撒花、灌木、树（聚簇+留白）
      else {
        const density = fbm((x + seedOffX) * 0.18, (y + seedOffY) * 0.18);
        const detail = fbm((x + seedOffX) * 0.5, (y + seedOffY) * 0.5);
        if (density > 0.55) tile = TILE.TREE;        // 高密度聚簇：树
        else if (density > 0.48) tile = TILE.BUSH;   // 灌木边缘
        else if (density > 0.42 || detail > 0.6) tile = TILE.FLOWER;  // 花的边缘+细节点缀
        // density < 0.42 → 纯草地（大片留白）
      }
      row.push(tile);
    }
    MAP_DATA.push(row);
  }

  // 在 NPC 家位置放特殊瓦片
  // Lily 森林空地 (5,4) 附近留空 + 撒花
  MAP_DATA[4][5] = TILE.FLOWER;
  MAP_DATA[3][5] = TILE.FLOWER;
  MAP_DATA[4][4] = TILE.FLOWER;
  MAP_DATA[3][4] = TILE.FLOWER;
  // 摩根娜沼泽 (3,18) 附近
  MAP_DATA[18][3] = TILE.WATER;
  MAP_DATA[19][3] = TILE.WATER;
  MAP_DATA[17][3] = TILE.BUSH;
  // 农场下方花坛边撒花
  MAP_DATA[17][12] = TILE.FLOWER;
  MAP_DATA[17][13] = TILE.FLOWER;
  MAP_DATA[16][17] = TILE.FLOWER;
  MAP_DATA[17][17] = TILE.FLOWER;
}

// 检查瓦片是否可通行
function isWalkable(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= MAP.W || ty >= MAP.H) return false;
  const t = MAP_DATA[ty] && MAP_DATA[ty][tx];
  if (t === undefined) return false;
  if (!TILE_WALKABLE[t]) return false;
  // 检查建筑碰撞
  for (const b of BUILDINGS) {
    if (tx >= b.tx && tx < b.tx + b.w && ty >= b.ty && ty < b.ty + b.h) {
      // 农舍的门：底部中间一格可通行
      if (b.type === 'farmhouse' && tx === b.tx + 1 && ty === b.ty + 1) {
        // 门在底部，先视为可通行（实际上玩家可在门口交互）
        return true;
      }
      // 商店门
      if (b.type === 'shop' && tx === b.tx && ty === b.ty + 1) {
        return true;
      }
      return false;
    }
  }
  return true;
}

// 像素坐标 → 瓦片坐标
function pixelToTile(px, py) {
  return { tx: Math.floor(px / MAP.TILE), ty: Math.floor(py / MAP.TILE) };
}

// 瓦片坐标 → 像素中心
function tileCenter(tx, ty) {
  return { x: tx * MAP.TILE + MAP.TILE / 2, y: ty * MAP.TILE + MAP.TILE / 2 };
}

// ─────────── 相机 ───────────
const Camera = {
  x: 0,
  y: 0,
  w: 960,
  h: 540,

  // 跟随玩家，限制在地图边界内
  follow(player) {
    // 目标：玩家居中
    let targetX = player.pos.x - this.w / 2;
    let targetY = player.pos.y - this.h / 2;
    // 限制
    targetX = Math.max(0, Math.min(MAP.W * MAP.TILE - this.w, targetX));
    targetY = Math.max(0, Math.min(MAP.H * MAP.TILE - this.h, targetY));
    // 平滑插值
    this.x += (targetX - this.x) * 0.15;
    this.y += (targetY - this.y) * 0.15;
  },

  // 把屏幕坐标转换为地图坐标
  screenToMap(sx, sy) {
    return { x: sx + this.x, y: sy + this.y };
  },
};

// ─────────── 玩家移动 ───────────
function updatePlayer(input, dt) {
  const p = GS.player;
  let dx = 0, dy = 0;
  if (input.up) dy -= 1;
  if (input.down) dy += 1;
  if (input.left) dx -= 1;
  if (input.right) dx += 1;

  p.moving = (dx !== 0 || dy !== 0);

  if (p.moving) {
    // 归一化对角线
    if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }
    const speed = input.run ? p.runSpeed : p.speed;
    const newX = p.pos.x + dx * speed;
    const newY = p.pos.y + dy * speed;

    // 碰撞检测（中心点 + 半径）
    const r = 10; // 碰撞半径
    // 分轴检测
    if (canMoveTo(newX, p.pos.y, r)) p.pos.x = newX;
    if (canMoveTo(p.pos.x, newY, r)) p.pos.y = newY;

    // 方向（以水平优先）
    if (Math.abs(dx) > Math.abs(dy)) {
      p.dir = dx > 0 ? 'right' : 'left';
    } else {
      p.dir = dy > 0 ? 'down' : 'up';
    }

    // 动画帧
    p.animTimer += dt;
    if (p.animTimer > 150) {
      p.animTimer = 0;
      p.animFrame = (p.animFrame + 1) % 4;
    }
  } else {
    p.animFrame = 0;
    p.animTimer = 0;
  }
}

function canMoveTo(px, py, r) {
  // 检查玩家身体四个角
  const corners = [
    { x: px - r, y: py - r + 4 },
    { x: px + r, y: py - r + 4 },
    { x: px - r, y: py + r },
    { x: px + r, y: py + r },
  ];
  for (const c of corners) {
    const { tx, ty } = pixelToTile(c.x, c.y);
    if (!isWalkable(tx, ty)) return false;
  }
  return true;
}

// ─────────── 渲染世界 ───────────
// 工具：圆角矩形
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
// 工具：hex (#FFE066) 转 "255, 224, 102"
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const r = parseInt(h.substr(0, 2), 16);
  const g = parseInt(h.substr(2, 2), 16);
  const b = parseInt(h.substr(4, 2), 16);
  return `${r}, ${g}, ${b}`;
}

function renderWorld(ctx) {
  // 1. 计算可见瓦片范围
  const startTx = Math.max(0, Math.floor(Camera.x / MAP.TILE));
  const endTx = Math.min(MAP.W - 1, Math.ceil((Camera.x + Camera.w) / MAP.TILE));
  const startTy = Math.max(0, Math.floor(Camera.y / MAP.TILE));
  const endTy = Math.min(MAP.H - 1, Math.ceil((Camera.y + Camera.h) / MAP.TILE));

  // 2. 绘制瓦片
  for (let ty = startTy; ty <= endTy; ty++) {
    for (let tx = startTx; tx <= endTx; tx++) {
      const px = tx * MAP.TILE - Camera.x;
      const py = ty * MAP.TILE - Camera.y;
      // 用更散乱的哈希让变体分布更自然
      const hash = ((tx * 374761393) ^ (ty * 668265263)) >>> 0;
      const variant = hash % 4;
      Sprites.drawTile(ctx, MAP_DATA[ty][tx], px, py, variant);
    }
  }

  // 3. 绘制农场土地上的作物
  for (let fy = 0; fy < MAP.FARM_H; fy++) {
    for (let fx = 0; fx < MAP.FARM_W; fx++) {
      const tile = GS.farm.tiles[fy] && GS.farm.tiles[fy][fx];
      if (!tile || !tile.cropId) continue;
      const crop = CROPS[tile.cropId];
      if (!crop) continue;
      const stage = Math.min(4, Math.floor(tile.growthDay / crop.growDays * 5));
      const px = (MAP.FARM_X + fx) * MAP.TILE - Camera.x + 8;
      const py = (MAP.FARM_Y + fy) * MAP.TILE - Camera.y + 8;
      Sprites.drawCrop(ctx, tile.cropId, stage, px, py);
    }
  }

  // 4. 绘制建筑
  for (const b of BUILDINGS) {
    const px = b.tx * MAP.TILE - Camera.x;
    const py = b.ty * MAP.TILE - Camera.y;
    Sprites.drawBuilding(ctx, b.type, px, py);
  }

  // 5. 绘制 NPC（按 y 排序与玩家一起）
  const drawList = [];
  for (const id in NPCS) {
    const npc = NPCS[id];
    drawList.push({
      type: 'npc',
      id,
      y: npc.pos.y * MAP.TILE,
      drawY: npc.pos.y * MAP.TILE - Camera.y,
      drawX: npc.pos.x * MAP.TILE - Camera.x,
    });
  }
  // 动物
  for (const a of GS.farm.animals) {
    const ax = (MAP.FARM_X + 4 + (GS.farm.animals.indexOf(a) % 4));
    const ay = (MAP.FARM_Y + 1 + Math.floor(GS.farm.animals.indexOf(a) / 4));
    drawList.push({
      type: 'animal',
      id: a.animalId,
      y: ay * MAP.TILE,
      drawY: ay * MAP.TILE - Camera.y,
      drawX: ax * MAP.TILE - Camera.x,
    });
  }
  // 玩家
  drawList.push({
    type: 'player',
    y: GS.player.pos.y,
    drawY: GS.player.pos.y - Camera.y - 12, // 玩家精灵 16x24，绘制时减 12 让脚在格内
    drawX: GS.player.pos.x - Camera.x - 8,
  });

  // 按 y 排序（小的先画，远的在后面）
  drawList.sort((a, b) => a.y - b.y);

  for (const item of drawList) {
    if (item.type === 'npc') {
      Sprites.drawNpc(ctx, item.id, item.drawX, item.drawY);
      // 名字标签：只在玩家靠近时显示，半透明圆角底
      const npc = NPCS[item.id];
      const ncx = npc.pos.x * MAP.TILE + 16;
      const ncy = npc.pos.y * MAP.TILE + 16;
      const dist = Math.hypot(GS.player.pos.x - ncx, GS.player.pos.y - ncy);
      if (dist < MAP.TILE * 3.5) {
        // 距离越近越不透明
        const alpha = Math.max(0.3, Math.min(1, 1 - (dist - MAP.TILE * 2) / (MAP.TILE * 1.5)));
        const name = npc.name;
        ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(name).width;
        const bx = item.drawX + 8 - tw / 2 - 4;
        const by = item.drawY - 16;
        const bw = tw + 8;
        const bh = 14;
        // 圆角矩形底
        ctx.fillStyle = `rgba(12, 31, 26, ${0.85 * alpha})`;
        roundRect(ctx, bx, by, bw, bh, 3);
        ctx.fill();
        // 描边
        ctx.strokeStyle = `rgba(${hexToRgb(npc.color)}, ${alpha})`;
        ctx.lineWidth = 1;
        roundRect(ctx, bx, by, bw, bh, 3);
        ctx.stroke();
        // 文字
        ctx.fillStyle = `rgba(255, 230, 200, ${alpha})`;
        ctx.fillText(name, item.drawX + 8, by + 11);
      }
    } else if (item.type === 'animal') {
      Sprites.drawAnimal(ctx, item.id, item.drawX, item.drawY,
        Math.floor(Date.now() / 500) % 2);
    } else if (item.type === 'player') {
      Sprites.drawPlayer(ctx, GS.player.dir, GS.player.animFrame, item.drawX, item.drawY);
    }
  }

  // 6. 高亮当前面对的瓦片（呼吸动画）
  const facing = getFacingTile();
  if (facing) {
    const px = facing.tx * MAP.TILE - Camera.x;
    const py = facing.ty * MAP.TILE - Camera.y;
    const pulse = (Math.sin(Date.now() / 200) + 1) / 2; // 0~1
    ctx.strokeStyle = `rgba(255, 224, 102, ${0.5 + pulse * 0.4})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 1.5, py + 1.5, MAP.TILE - 3, MAP.TILE - 3);
    // 内框
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 + pulse * 0.3})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 3, py + 3, MAP.TILE - 6, MAP.TILE - 6);
  }
}

// 获取玩家面对的瓦片
function getFacingTile() {
  const p = GS.player;
  const { tx, ty } = pixelToTile(p.pos.x, p.pos.y);
  let fx = tx, fy = ty;
  switch (p.dir) {
    case 'up': fy -= 1; break;
    case 'down': fy += 1; break;
    case 'left': fx -= 1; break;
    case 'right': fx += 1; break;
  }
  return { tx: fx, ty: fy };
}

// 获取玩家当前所在瓦片
function getPlayerTile() {
  return pixelToTile(GS.player.pos.x, GS.player.pos.y);
}

// 判断玩家是否在某建筑附近（用于交互）
function isNearBuilding(buildingType, range = 1.5) {
  const p = GS.player;
  for (const b of BUILDINGS) {
    if (b.type !== buildingType) continue;
    const bcx = (b.tx + b.w / 2) * MAP.TILE;
    const bcy = (b.ty + b.h / 2) * MAP.TILE;
    const d = Math.hypot(p.pos.x - bcx, p.pos.y - bcy);
    if (d < range * MAP.TILE) return true;
  }
  return false;
}

// 判断玩家是否在某 NPC 附近
function getNearbyNpc(range = 1.5) {
  const p = GS.player;
  for (const id in NPCS) {
    const npc = NPCS[id];
    const ncx = npc.pos.x * MAP.TILE + 16;
    const ncy = npc.pos.y * MAP.TILE + 16;
    const d = Math.hypot(p.pos.x - ncx, p.pos.y - ncy);
    if (d < range * MAP.TILE) return id;
  }
  return null;
}

// ─────────── 暴露 ───────────
window.MAP_DATA = MAP_DATA;
window.BUILDINGS = BUILDINGS;
window.generateMap = generateMap;
window.isWalkable = isWalkable;
window.pixelToTile = pixelToTile;
window.tileCenter = tileCenter;
window.Camera = Camera;
window.updatePlayer = updatePlayer;
window.renderWorld = renderWorld;
window.getFacingTile = getFacingTile;
window.getPlayerTile = getPlayerTile;
window.isNearBuilding = isNearBuilding;
window.getNearbyNpc = getNearbyNpc;
