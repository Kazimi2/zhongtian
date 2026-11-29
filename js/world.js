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

// 生成地图
function generateMap() {
  MAP_DATA = [];
  for (let y = 0; y < MAP.H; y++) {
    const row = [];
    for (let x = 0; x < MAP.W; x++) {
      let tile = TILE.GRASS;
      // 边界：水
      if (x === 0 || y === 0 || x === MAP.W - 1 || y === MAP.H - 1) {
        tile = TILE.WATER;
      }
      // 右下角：桥+沙地
      else if (x >= 28 && y >= 15 && x <= 30 && y <= 19) {
        tile = (x === 29 && y === 16) ? TILE.PATH : TILE.SAND;
      }
      // 农场区域外的小径
      else if ((y === 12 && x >= 8 && x <= 24) ||
               (x === 12 && y >= 5 && y <= 14) ||
               (x === 21 && y >= 6 && y <= 18)) {
        tile = TILE.PATH;
      }
      // 左侧森林区
      else if (x <= 6 && y <= 8) {
        tile = TILE.GRASS;
        // 撒树
        if ((x + y * 3) % 5 === 0 && !(x === 5 && y === 4)) tile = TILE.TREE;
      }
      // 左下沼泽
      else if (x <= 5 && y >= 16) {
        tile = TILE.GRASS;
        if ((x * 2 + y) % 4 === 0) tile = TILE.WATER;
      }
      // 右上山地区
      else if (x >= 22 && y <= 5) {
        tile = TILE.GRASS;
        if ((x + y * 7) % 4 === 0) tile = TILE.STONE;
      }
      // 撒花和灌木
      else {
        const r = (x * 7 + y * 13) % 17;
        if (r === 0) tile = TILE.FLOWER;
        else if (r === 1) tile = TILE.BUSH;
        else if (r === 2) tile = TILE.TREE;
      }
      row.push(tile);
    }
    MAP_DATA.push(row);
  }

  // 在 NPC 家位置放特殊瓦片
  // Lily 森林空地 (5,4) 附近留空
  MAP_DATA[4][5] = TILE.FLOWER;
  MAP_DATA[3][5] = TILE.FLOWER;
  // 摩根娜沼泽 (3,18) 附近
  MAP_DATA[18][3] = TILE.WATER;
  MAP_DATA[19][3] = TILE.WATER;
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
      const variant = (tx * 7 + ty * 13) % 4;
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
      // 名字标签
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      const name = NPCS[item.id].name;
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(name).width;
      ctx.fillRect(item.drawX + 8 - tw / 2 - 2, item.drawY - 14, tw + 4, 12);
      ctx.fillStyle = NPCS[item.id].color;
      ctx.fillText(name, item.drawX + 8, item.drawY - 4);
    } else if (item.type === 'animal') {
      Sprites.drawAnimal(ctx, item.id, item.drawX, item.drawY,
        Math.floor(Date.now() / 500) % 2);
    } else if (item.type === 'player') {
      Sprites.drawPlayer(ctx, GS.player.dir, GS.player.animFrame, item.drawX, item.drawY);
    }
  }

  // 6. 高亮当前面对的瓦片
  const facing = getFacingTile();
  if (facing) {
    const px = facing.tx * MAP.TILE - Camera.x;
    const py = facing.ty * MAP.TILE - Camera.y;
    ctx.strokeStyle = 'rgba(255, 224, 102, 0.8)';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 1, py + 1, MAP.TILE - 2, MAP.TILE - 2);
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
