/**
 * sprites.js — 程序化像素精灵绘制
 * 所有精灵在离屏 Canvas 上绘制，避免外部图片依赖
 * 全部基于 32 色调色板，保持像素复古风
 */

const Sprites = (() => {
  const P = PALETTE;
  // 离屏缓存：spriteCache[key] = OffscreenCanvas/HTMLCanvasElement
  const cache = {};

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  // 像素绘制助手：在 ctx 上以 (x,y) 为左上角画 1 像素
  function px(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
  }

  // 用像素矩阵绘制（rows 是字符串数组，每个字符对应一个调色板键；' ' 或 '.' 表透明）
  function drawMatrix(ctx, rows, x, y, palette) {
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < rows[r].length; c++) {
        const ch = rows[r][c];
        if (ch === ' ' || ch === '.') continue;
        const color = palette[ch];
        if (!color) continue;
        px(ctx, x + c, y + r, color);
      }
    }
  }

  // ─────────── 瓦片 ───────────
  // 16x16 瓦片，绘制到 32x32（2x 缩放由 caller 处理）
  function drawTileGrass(ctx, x, y, variant = 0) {
    // 草地基底
    ctx.fillStyle = P.mint;
    ctx.fillRect(x, y, 16, 16);
    // 深草点
    ctx.fillStyle = P.leaf;
    const dots = [[2, 3], [7, 1], [12, 5], [4, 9], [10, 11], [14, 13], [1, 14], [8, 7]];
    dots.forEach(([dx, dy]) => px(ctx, x + dx, y + dy, P.leaf));
    // 偶尔的小花
    if (variant % 3 === 0) {
      px(ctx, x + 5, y + 4, P.gold);
      px(ctx, x + 6, y + 4, P.gold);
      px(ctx, x + 5, y + 5, P.gold);
      px(ctx, x + 6, y + 5, P.coral);
    }
  }

  function drawTileDirt(ctx, x, y) {
    ctx.fillStyle = P.tan;
    ctx.fillRect(x, y, 16, 16);
    ctx.fillStyle = P.steel;
    const dots = [[3, 2], [8, 4], [12, 7], [5, 10], [10, 13], [1, 12], [14, 2], [7, 14]];
    dots.forEach(([dx, dy]) => px(ctx, x + dx, y + dy, P.steel));
  }

  function drawTileTilled(ctx, x, y) {
    ctx.fillStyle = P.tan;
    ctx.fillRect(x, y, 16, 16);
    // 翻土纹理：深色横纹
    ctx.fillStyle = P.steel;
    for (let r = 2; r < 16; r += 4) {
      ctx.fillRect(x, y + r, 16, 1);
    }
  }

  function drawTileWatered(ctx, x, y) {
    drawTileTilled(ctx, x, y);
    // 浇水：深色覆盖
    ctx.fillStyle = 'rgba(15, 52, 96, 0.5)';
    ctx.fillRect(x, y, 16, 16);
  }

  function drawTileStone(ctx, x, y) {
    ctx.fillStyle = P.silver;
    ctx.fillRect(x + 1, y + 1, 14, 14);
    ctx.fillStyle = P.gray;
    ctx.fillRect(x + 2, y + 2, 12, 12);
    ctx.fillStyle = P.silver;
    [[4, 4], [9, 5], [6, 9], [11, 10]].forEach(([dx, dy]) => px(ctx, x + dx, y + dy, P.silver));
    ctx.fillStyle = P.coal;
    ctx.fillRect(x + 1, y + 14, 14, 1);
    ctx.fillRect(x + 14, y + 1, 1, 14);
  }

  function drawTileWater(ctx, x, y) {
    ctx.fillStyle = P.ocean;
    ctx.fillRect(x, y, 16, 16);
    ctx.fillStyle = P.moon;
    // 波浪
    ctx.fillRect(x + 2, y + 4, 4, 1);
    ctx.fillRect(x + 9, y + 6, 4, 1);
    ctx.fillRect(x + 3, y + 10, 4, 1);
    ctx.fillRect(x + 10, y + 12, 4, 1);
  }

  function drawTileWood(ctx, x, y) {
    ctx.fillStyle = P.tan;
    ctx.fillRect(x, y, 16, 16);
    ctx.fillStyle = P.steel;
    ctx.fillRect(x, y + 5, 16, 1);
    ctx.fillRect(x, y + 11, 16, 1);
    ctx.fillStyle = P.tan;
    ctx.fillRect(x, y + 6, 16, 1);
    ctx.fillRect(x, y + 12, 16, 1);
  }

  function drawTileFlower(ctx, x, y, color) {
    drawTileGrass(ctx, x, y);
    const c = color || P.pink;
    // 中心花
    ctx.fillStyle = c;
    ctx.fillRect(x + 6, y + 5, 4, 4);
    ctx.fillStyle = P.gold;
    ctx.fillRect(x + 7, y + 6, 2, 2);
    // 茎
    ctx.fillStyle = P.leaf;
    ctx.fillRect(x + 7, y + 9, 1, 4);
    // 第二朵花
    ctx.fillStyle = P.white;
    ctx.fillRect(x + 2, y + 11, 2, 2);
    ctx.fillStyle = P.gold;
    px(ctx, x + 3, y + 12, P.gold);
  }

  function drawTileTree(ctx, x, y) {
    // 草地基底
    ctx.fillStyle = P.mint;
    ctx.fillRect(x, y, 16, 16);
    // 树干
    ctx.fillStyle = P.steel;
    ctx.fillRect(x + 7, y + 11, 2, 4);
    // 树冠
    ctx.fillStyle = P.forest;
    ctx.fillRect(x + 3, y + 2, 10, 9);
    ctx.fillStyle = P.moss;
    ctx.fillRect(x + 4, y + 3, 8, 7);
    ctx.fillStyle = P.leaf;
    ctx.fillRect(x + 5, y + 4, 3, 3);
    // 高光
    px(ctx, x + 4, y + 3, P.mint);
    px(ctx, x + 11, y + 4, P.mint);
  }

  function drawTileBush(ctx, x, y) {
    ctx.fillStyle = P.mint;
    ctx.fillRect(x, y, 16, 16);
    ctx.fillStyle = P.forest;
    ctx.fillRect(x + 3, y + 5, 10, 8);
    ctx.fillStyle = P.moss;
    ctx.fillRect(x + 4, y + 6, 8, 6);
    // 浆果
    px(ctx, x + 6, y + 8, P.rose);
    px(ctx, x + 9, y + 9, P.rose);
    px(ctx, x + 7, y + 10, P.rose);
  }

  function drawTilePath(ctx, x, y) {
    ctx.fillStyle = P.ash;
    ctx.fillRect(x, y, 16, 16);
    ctx.fillStyle = P.silver;
    [[3, 3], [8, 5], [12, 9], [4, 11], [10, 13]].forEach(([dx, dy]) => {
      ctx.fillRect(x + dx, y + dy, 2, 2);
    });
  }

  function drawTileSand(ctx, x, y) {
    ctx.fillStyle = P.cream;
    ctx.fillRect(x, y, 16, 16);
    [[2, 3], [7, 1], [12, 6], [4, 9], [11, 11], [14, 14]].forEach(([dx, dy]) =>
      px(ctx, x + dx, y + dy, P.peach));
  }

  // 统一瓦片绘制入口
  function drawTile(ctx, tileType, x, y, variant = 0) {
    switch (tileType) {
      case TILE.GRASS: drawTileGrass(ctx, x, y, variant); break;
      case TILE.DIRT: drawTileDirt(ctx, x, y); break;
      case TILE.TILLED: drawTileTilled(ctx, x, y); break;
      case TILE.WATERED: drawTileWatered(ctx, x, y); break;
      case TILE.STONE: drawTileStone(ctx, x, y); break;
      case TILE.WATER: drawTileWater(ctx, x, y); break;
      case TILE.WOOD: drawTileWood(ctx, x, y); break;
      case TILE.FLOWER: drawTileFlower(ctx, x, y); break;
      case TILE.TREE: drawTileTree(ctx, x, y); break;
      case TILE.BUSH: drawTileBush(ctx, x, y); break;
      case TILE.PATH: drawTilePath(ctx, x, y); break;
      case TILE.SAND: drawTileSand(ctx, x, y); break;
      default: drawTileGrass(ctx, x, y, variant);
    }
  }

  // ─────────── 作物（按生长阶段 0-4） ───────────
  function drawCrop(ctx, cropId, stage, x, y) {
    // 先画一小块泥土底
    ctx.fillStyle = P.tan;
    ctx.fillRect(x + 2, y + 12, 12, 4);
    const crop = CROPS[cropId];
    if (!crop) return;
    const c = crop.color;

    if (stage === 0) {
      // 种子：土里的小点
      ctx.fillStyle = P.steel;
      ctx.fillRect(x + 7, y + 13, 2, 2);
    } else if (stage === 1) {
      // 幼苗：嫩绿小芽
      ctx.fillStyle = P.leaf;
      ctx.fillRect(x + 7, y + 10, 2, 4);
      px(ctx, x + 6, y + 11, P.moss);
      px(ctx, x + 9, y + 11, P.moss);
    } else if (stage === 2) {
      // 小株
      ctx.fillStyle = P.moss;
      ctx.fillRect(x + 5, y + 8, 6, 6);
      ctx.fillStyle = P.leaf;
      ctx.fillRect(x + 6, y + 9, 4, 4);
      px(ctx, x + 7, y + 6, P.leaf);
      px(ctx, x + 8, y + 6, P.leaf);
    } else if (stage === 3) {
      // 中株
      ctx.fillStyle = P.forest;
      ctx.fillRect(x + 4, y + 6, 8, 8);
      ctx.fillStyle = P.moss;
      ctx.fillRect(x + 5, y + 7, 6, 6);
      ctx.fillStyle = P.leaf;
      ctx.fillRect(x + 6, y + 8, 4, 4);
    } else if (stage === 4) {
      // 成熟：带果实颜色
      ctx.fillStyle = P.forest;
      ctx.fillRect(x + 3, y + 4, 10, 10);
      ctx.fillStyle = P.moss;
      ctx.fillRect(x + 4, y + 5, 8, 8);
      ctx.fillStyle = P.leaf;
      ctx.fillRect(x + 5, y + 6, 6, 6);
      // 果实
      ctx.fillStyle = c;
      ctx.fillRect(x + 6, y + 7, 4, 4);
      // 高光
      px(ctx, x + 6, y + 7, P.white);
    }
    // 成熟标志：金色边
    if (stage === 4) {
      ctx.fillStyle = P.gold;
      // 闪烁效果（caller 可选）
    }
  }

  // ─────────── 玩家精灵（4 方向 × 4 帧） ───────────
  // 16×24 像素
  function drawPlayer(ctx, dir, frame, x, y) {
    // 调色板
    const SKIN = P.peach;
    const HAIR = P.gold;
    const SHIRT = P.rose;
    const PANTS = P.navy;
    const BOOTS = P.coal;

    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(x + 4, y + 22, 8, 2);

    // 帧偏移（步行动画）
    const legOff = frame === 1 ? 1 : frame === 3 ? -1 : 0;

    // 身体（上下相同）
    // 头
    ctx.fillStyle = SKIN;
    ctx.fillRect(x + 5, y + 2, 6, 6);
    // 头发
    ctx.fillStyle = HAIR;
    ctx.fillRect(x + 4, y + 1, 8, 3);
    ctx.fillRect(x + 4, y + 4, 1, 2);
    ctx.fillRect(x + 11, y + 4, 1, 2);

    if (dir === 'down') {
      // 脸朝下
      px(ctx, x + 6, y + 5, P.coal);  // 左眼
      px(ctx, x + 9, y + 5, P.coal);  // 右眼
      px(ctx, x + 7, y + 7, P.rose);  // 嘴
    } else if (dir === 'up') {
      // 头发覆盖
      ctx.fillStyle = HAIR;
      ctx.fillRect(x + 5, y + 4, 6, 2);
    } else if (dir === 'left') {
      px(ctx, x + 5, y + 5, P.coal);
      // 头发侧边
      ctx.fillStyle = HAIR;
      ctx.fillRect(x + 8, y + 4, 3, 2);
    } else if (dir === 'right') {
      px(ctx, x + 10, y + 5, P.coal);
      ctx.fillStyle = HAIR;
      ctx.fillRect(x + 5, y + 4, 3, 2);
    }

    // 上身
    ctx.fillStyle = SHIRT;
    ctx.fillRect(x + 4, y + 8, 8, 7);
    // 手臂
    ctx.fillStyle = SKIN;
    if (dir === 'down' || dir === 'up') {
      ctx.fillRect(x + 3, y + 9, 1, 5);
      ctx.fillRect(x + 12, y + 9, 1, 5);
    } else if (dir === 'left') {
      ctx.fillRect(x + 3, y + 9, 1, 5);
    } else {
      ctx.fillRect(x + 12, y + 9, 1, 5);
    }

    // 下身（带步行动画）
    ctx.fillStyle = PANTS;
    ctx.fillRect(x + 4, y + 15, 8, 5);
    // 腿（步行偏移）
    ctx.fillStyle = PANTS;
    if (legOff === 0) {
      ctx.fillRect(x + 4, y + 20, 3, 2);
      ctx.fillRect(x + 9, y + 20, 3, 2);
    } else if (legOff === 1) {
      ctx.fillRect(x + 4, y + 20, 3, 2);
      ctx.fillRect(x + 9, y + 19, 3, 2);
    } else {
      ctx.fillRect(x + 4, y + 19, 3, 2);
      ctx.fillRect(x + 9, y + 20, 3, 2);
    }

    // 靴子
    ctx.fillStyle = BOOTS;
    ctx.fillRect(x + 4, y + 22, 3, 1);
    ctx.fillRect(x + 9, y + 22, 3, 1);
  }

  // ─────────── NPC 精灵 ───────────
  function drawNpc(ctx, npcId, x, y) {
    const npc = NPCS[npcId];
    if (!npc) return;
    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(x + 4, y + 22, 8, 2);

    const c = npc.color;
    // 默认人形 + 颜色变体
    switch (npcId) {
      case 'gugu': // 鹦鹉商人
        // 身体
        ctx.fillStyle = c;
        ctx.fillRect(x + 4, y + 8, 8, 10);
        // 头
        ctx.fillRect(x + 5, y + 3, 6, 5);
        // 喙
        ctx.fillStyle = P.coral;
        ctx.fillRect(x + 7, y + 6, 3, 2);
        // 眼
        px(ctx, x + 6, y + 5, P.coal);
        px(ctx, x + 9, y + 5, P.coal);
        // 翅膀
        ctx.fillStyle = P.rose;
        ctx.fillRect(x + 3, y + 9, 1, 6);
        ctx.fillRect(x + 12, y + 9, 1, 6);
        // 腿
        ctx.fillStyle = P.tan;
        ctx.fillRect(x + 5, y + 18, 2, 3);
        ctx.fillRect(x + 9, y + 18, 2, 3);
        break;
      case 'lily': // 精灵
        // 翅膀
        ctx.fillStyle = P.pearl;
        ctx.fillRect(x + 2, y + 8, 2, 6);
        ctx.fillRect(x + 12, y + 8, 2, 6);
        // 连衣裙
        ctx.fillStyle = c;
        ctx.fillRect(x + 4, y + 10, 8, 8);
        // 头
        ctx.fillStyle = P.peach;
        ctx.fillRect(x + 5, y + 3, 6, 6);
        // 头发
        ctx.fillStyle = P.moon;
        ctx.fillRect(x + 4, y + 2, 8, 3);
        // 眼
        px(ctx, x + 6, y + 6, P.purple);
        px(ctx, x + 9, y + 6, P.purple);
        // 魔法光环
        ctx.fillStyle = P.pearl;
        px(ctx, x + 4, y + 1, P.gold);
        px(ctx, x + 11, y + 1, P.gold);
        break;
      case 'bear': // 熊大叔
        ctx.fillStyle = c;
        ctx.fillRect(x + 4, y + 8, 8, 11);
        ctx.fillRect(x + 5, y + 3, 6, 6);
        // 耳朵
        ctx.fillRect(x + 4, y + 2, 2, 2);
        ctx.fillRect(x + 10, y + 2, 2, 2);
        // 鼻吻
        ctx.fillStyle = P.cream;
        ctx.fillRect(x + 6, y + 6, 4, 2);
        px(ctx, x + 7, y + 7, P.coal);
        px(ctx, x + 8, y + 7, P.coal);
        // 眼
        px(ctx, x + 6, y + 5, P.coal);
        px(ctx, x + 9, y + 5, P.coal);
        // 围裙
        ctx.fillStyle = P.cream;
        ctx.fillRect(x + 5, y + 12, 6, 6);
        break;
      case 'mia': // 小女孩
        // 连衣裙
        ctx.fillStyle = c;
        ctx.fillRect(x + 4, y + 10, 8, 9);
        // 头
        ctx.fillStyle = P.peach;
        ctx.fillRect(x + 5, y + 3, 6, 6);
        // 双马尾
        ctx.fillStyle = P.tan;
        ctx.fillRect(x + 3, y + 4, 2, 4);
        ctx.fillRect(x + 11, y + 4, 2, 4);
        ctx.fillRect(x + 4, y + 2, 8, 3);
        // 眼
        px(ctx, x + 6, y + 6, P.purple);
        px(ctx, x + 9, y + 6, P.purple);
        px(ctx, x + 7, y + 8, P.rose);
        // 腿
        ctx.fillStyle = P.peach;
        ctx.fillRect(x + 5, y + 19, 2, 3);
        ctx.fillRect(x + 9, y + 19, 2, 3);
        break;
      case 'morgana': // 女巫
        // 帽子
        ctx.fillStyle = P.purple;
        ctx.fillRect(x + 4, y + 0, 8, 2);
        ctx.fillRect(x + 5, y + 2, 6, 2);
        ctx.fillRect(x + 6, y + 4, 4, 2);
        // 帽尖星
        px(ctx, x + 8, y + 0, P.gold);
        // 脸
        ctx.fillStyle = P.peach;
        ctx.fillRect(x + 5, y + 6, 6, 5);
        px(ctx, x + 6, y + 8, P.purple);
        px(ctx, x + 9, y + 8, P.purple);
        // 长袍
        ctx.fillStyle = P.purple;
        ctx.fillRect(x + 4, y + 11, 8, 11);
        // 长袍装饰
        ctx.fillStyle = P.gold;
        ctx.fillRect(x + 7, y + 13, 2, 2);
        ctx.fillRect(x + 7, y + 17, 2, 2);
        break;
      case 'sparrow': // 麻雀
        ctx.fillStyle = c;
        ctx.fillRect(x + 4, y + 8, 8, 8);
        ctx.fillRect(x + 5, y + 4, 6, 5);
        // 喙
        ctx.fillStyle = P.gold;
        ctx.fillRect(x + 7, y + 6, 2, 1);
        px(ctx, x + 6, y + 6, P.coal);
        px(ctx, x + 9, y + 6, P.coal);
        // 翅膀
        ctx.fillStyle = P.tan;
        ctx.fillRect(x + 3, y + 9, 2, 5);
        ctx.fillRect(x + 11, y + 9, 2, 5);
        // 腿
        ctx.fillStyle = P.tan;
        ctx.fillRect(x + 6, y + 16, 1, 3);
        ctx.fillRect(x + 9, y + 16, 1, 3);
        // 信包
        ctx.fillStyle = P.cream;
        ctx.fillRect(x + 7, y + 12, 3, 3);
        break;
      case 'owl': // 猫头鹰
        ctx.fillStyle = P.purple;
        ctx.fillRect(x + 4, y + 6, 8, 12);
        ctx.fillRect(x + 5, y + 3, 6, 4);
        // 耳簇
        ctx.fillRect(x + 4, y + 2, 2, 2);
        ctx.fillRect(x + 10, y + 2, 2, 2);
        // 大眼
        ctx.fillStyle = P.gold;
        ctx.fillRect(x + 5, y + 5, 3, 3);
        ctx.fillRect(x + 8, y + 5, 3, 3);
        px(ctx, x + 6, y + 6, P.coal);
        px(ctx, x + 9, y + 6, P.coal);
        // 喙
        ctx.fillStyle = P.gold;
        ctx.fillRect(x + 7, y + 8, 2, 1);
        // 翅膀
        ctx.fillStyle = P.steel;
        ctx.fillRect(x + 3, y + 8, 1, 6);
        ctx.fillRect(x + 12, y + 8, 1, 6);
        break;
      case 'traveler': // 旅人
        // 礼帽
        ctx.fillStyle = P.coal;
        ctx.fillRect(x + 4, y + 1, 8, 1);
        ctx.fillRect(x + 5, y + 2, 6, 3);
        // 脸（阴影遮）
        ctx.fillStyle = P.peach;
        ctx.fillRect(x + 5, y + 5, 6, 4);
        px(ctx, x + 6, y + 6, P.coal);
        px(ctx, x + 9, y + 6, P.coal);
        // 斗篷
        ctx.fillStyle = P.steel;
        ctx.fillRect(x + 3, y + 9, 10, 11);
        // 斗篷扣
        px(ctx, x + 7, y + 11, P.gold);
        px(ctx, x + 8, y + 11, P.gold);
        break;
    }
  }

  // ─────────── 动物精灵 ───────────
  function drawAnimal(ctx, animalId, x, y, frame = 0) {
    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(x + 3, y + 14, 10, 2);

    switch (animalId) {
      case 'chicken':
        // 身体
        ctx.fillStyle = P.white;
        ctx.fillRect(x + 4, y + 6, 8, 7);
        // 头
        ctx.fillRect(x + 6, y + 3, 4, 4);
        // 鸡冠
        ctx.fillStyle = P.rose;
        ctx.fillRect(x + 7, y + 2, 2, 1);
        // 喙
        ctx.fillStyle = P.gold;
        ctx.fillRect(x + 10, y + 5, 1, 1);
        // 眼
        px(ctx, x + 7, y + 4, P.coal);
        // 翅膀（动画）
        ctx.fillStyle = P.cream;
        if (frame % 2 === 0) ctx.fillRect(x + 4, y + 8, 2, 3);
        else ctx.fillRect(x + 4, y + 7, 2, 3);
        // 脚
        ctx.fillStyle = P.gold;
        ctx.fillRect(x + 6, y + 13, 1, 2);
        ctx.fillRect(x + 9, y + 13, 1, 2);
        break;
      case 'cow':
        // 身体
        ctx.fillStyle = P.white;
        ctx.fillRect(x + 2, y + 5, 12, 8);
        // 黑斑
        ctx.fillStyle = P.coal;
        ctx.fillRect(x + 4, y + 6, 3, 3);
        ctx.fillRect(x + 9, y + 8, 2, 2);
        // 头
        ctx.fillStyle = P.white;
        ctx.fillRect(x + 11, y + 3, 4, 5);
        // 角
        ctx.fillStyle = P.tan;
        px(ctx, x + 11, y + 2, P.tan);
        px(ctx, x + 14, y + 2, P.tan);
        // 耳
        ctx.fillStyle = P.rose;
        px(ctx, x + 11, y + 4, P.rose);
        px(ctx, x + 14, y + 4, P.rose);
        // 眼
        px(ctx, x + 12, y + 5, P.coal);
        // 鼻
        ctx.fillStyle = P.rose;
        ctx.fillRect(x + 13, y + 6, 2, 2);
        // 腿
        ctx.fillStyle = P.coal;
        ctx.fillRect(x + 3, y + 13, 2, 3);
        ctx.fillRect(x + 11, y + 13, 2, 3);
        // 乳房
        ctx.fillStyle = P.rose;
        ctx.fillRect(x + 7, y + 13, 2, 2);
        break;
      case 'sheep':
        // 蓬松羊毛
        ctx.fillStyle = P.cream;
        ctx.fillRect(x + 3, y + 4, 10, 9);
        // 羊毛卷
        ctx.fillStyle = P.white;
        [[4, 5], [8, 5], [11, 5], [5, 8], [9, 8], [4, 11], [10, 11]].forEach(([dx, dy]) =>
          ctx.fillRect(x + dx, y + dy, 2, 2));
        // 脸
        ctx.fillStyle = P.steel;
        ctx.fillRect(x + 11, y + 6, 3, 4);
        px(ctx, x + 12, y + 7, P.coal);
        // 腿
        ctx.fillStyle = P.steel;
        ctx.fillRect(x + 4, y + 13, 2, 3);
        ctx.fillRect(x + 10, y + 13, 2, 3);
        break;
      case 'starBunny':
        // 耳
        ctx.fillStyle = P.white;
        ctx.fillRect(x + 5, y + 1, 2, 5);
        ctx.fillRect(x + 9, y + 1, 2, 5);
        ctx.fillStyle = P.moon;
        ctx.fillRect(x + 5, y + 3, 2, 2);
        ctx.fillRect(x + 9, y + 3, 2, 2);
        // 头身
        ctx.fillStyle = P.white;
        ctx.fillRect(x + 4, y + 5, 8, 7);
        // 星光点缀
        px(ctx, x + 5, y + 6, P.gold);
        px(ctx, x + 10, y + 8, P.gold);
        px(ctx, x + 7, y + 10, P.moon);
        // 眼
        px(ctx, x + 6, y + 7, P.purple);
        px(ctx, x + 9, y + 7, P.purple);
        // 鼻
        px(ctx, x + 7, y + 9, P.rose);
        // 腿
        ctx.fillStyle = P.white;
        ctx.fillRect(x + 4, y + 12, 2, 3);
        ctx.fillRect(x + 10, y + 12, 2, 3);
        break;
    }
  }

  // ─────────── 建筑 ───────────
  function drawBuilding(ctx, type, x, y) {
    switch (type) {
      case 'farmhouse':
        // 农舍（2x2 瓦片，32x32）
        // 屋顶
        ctx.fillStyle = P.rose;
        ctx.fillRect(x + 2, y + 4, 28, 4);
        ctx.fillRect(x + 4, y + 2, 24, 2);
        ctx.fillRect(x + 6, y + 0, 20, 2);
        // 屋身
        ctx.fillStyle = P.cream;
        ctx.fillRect(x + 4, y + 8, 24, 22);
        // 门
        ctx.fillStyle = P.steel;
        ctx.fillRect(x + 13, y + 18, 6, 12);
        ctx.fillStyle = P.gold;
        px(ctx, x + 17, y + 24, P.gold);
        // 窗
        ctx.fillStyle = P.moon;
        ctx.fillRect(x + 6, y + 12, 4, 4);
        ctx.fillRect(x + 22, y + 12, 4, 4);
        ctx.fillStyle = P.coal;
        ctx.fillRect(x + 7, y + 13, 2, 2);
        ctx.fillRect(x + 23, y + 13, 2, 2);
        // 烟囱
        ctx.fillStyle = P.tan;
        ctx.fillRect(x + 22, y + 0, 4, 4);
        break;
      case 'shop':
        // 商店招牌
        ctx.fillStyle = P.gold;
        ctx.fillRect(x + 2, y + 2, 28, 6);
        ctx.fillStyle = P.coal;
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SHOP', x + 16, y + 7);
        // 屋身
        ctx.fillStyle = P.cream;
        ctx.fillRect(x + 2, y + 8, 28, 22);
        // 门
        ctx.fillStyle = P.forest;
        ctx.fillRect(x + 12, y + 16, 8, 14);
        // 窗
        ctx.fillStyle = P.moon;
        ctx.fillRect(x + 4, y + 12, 6, 4);
        ctx.fillRect(x + 22, y + 12, 6, 4);
        break;
      case 'barn':
        // 谷仓（红色大屋）
        ctx.fillStyle = P.rose;
        ctx.fillRect(x + 2, y + 8, 28, 22);
        // 屋顶
        ctx.fillStyle = P.forest;
        ctx.fillRect(x + 0, y + 4, 32, 6);
        ctx.fillRect(x + 4, y + 0, 24, 4);
        // 大门
        ctx.fillStyle = P.tan;
        ctx.fillRect(x + 10, y + 14, 12, 16);
        ctx.fillStyle = P.coal;
        ctx.fillRect(x + 15, y + 14, 2, 16);
        ctx.fillRect(x + 10, y + 21, 12, 1);
        // 窗
        ctx.fillStyle = P.moon;
        ctx.fillRect(x + 4, y + 12, 4, 4);
        ctx.fillRect(x + 24, y + 12, 4, 4);
        break;
      case 'coop':
        // 鸡舍（小屋）
        ctx.fillStyle = P.tan;
        ctx.fillRect(x + 4, y + 8, 24, 20);
        ctx.fillStyle = P.rose;
        ctx.fillRect(x + 2, y + 4, 28, 4);
        ctx.fillRect(x + 6, y + 2, 20, 2);
        // 门
        ctx.fillStyle = P.steel;
        ctx.fillRect(x + 12, y + 16, 8, 12);
        // 窗
        ctx.fillStyle = P.moon;
        ctx.fillRect(x + 6, y + 12, 4, 4);
        ctx.fillRect(x + 22, y + 12, 4, 4);
        break;
      case 'well':
        // 井
        ctx.fillStyle = P.silver;
        ctx.fillRect(x + 8, y + 12, 16, 12);
        ctx.fillStyle = P.gray;
        ctx.fillRect(x + 8, y + 22, 16, 2);
        // 顶
        ctx.fillStyle = P.forest;
        ctx.fillRect(x + 4, y + 4, 24, 2);
        ctx.fillRect(x + 6, y + 6, 4, 8);
        ctx.fillRect(x + 22, y + 6, 4, 8);
        // 水
        ctx.fillStyle = P.ocean;
        ctx.fillRect(x + 12, y + 16, 8, 4);
        break;
      case 'mailBox':
        // 邮筒
        ctx.fillStyle = P.rose;
        ctx.fillRect(x + 12, y + 8, 8, 8);
        ctx.fillStyle = P.cream;
        ctx.font = 'bold 6px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('MAIL', x + 16, y + 13);
        // 杆
        ctx.fillStyle = P.tan;
        ctx.fillRect(x + 15, y + 16, 2, 14);
        break;
      case 'bridge':
        // 桥
        ctx.fillStyle = P.tan;
        ctx.fillRect(x + 0, y + 8, 32, 16);
        ctx.fillStyle = P.steel;
        for (let i = 0; i < 32; i += 4) {
          ctx.fillRect(x + i, y + 8, 1, 16);
        }
        ctx.fillStyle = P.rose;
        ctx.fillRect(x + 0, y + 6, 32, 2);
        ctx.fillRect(x + 0, y + 24, 32, 2);
        break;
      case 'sign':
        // 指示牌
        ctx.fillStyle = P.tan;
        ctx.fillRect(x + 12, y + 10, 8, 14);
        ctx.fillStyle = P.cream;
        ctx.fillRect(x + 6, y + 4, 20, 8);
        ctx.fillStyle = P.coal;
        ctx.font = 'bold 6px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('→', x + 16, y + 10);
        break;
      case 'fence':
        // 栅栏
        ctx.fillStyle = P.tan;
        ctx.fillRect(x + 2, y + 8, 2, 16);
        ctx.fillRect(x + 14, y + 8, 2, 16);
        ctx.fillRect(x + 26, y + 8, 2, 16);
        ctx.fillRect(x + 0, y + 12, 32, 2);
        ctx.fillRect(x + 0, y + 20, 32, 2);
        break;
      case 'flowerBed':
        // 花坛
        ctx.fillStyle = P.tan;
        ctx.fillRect(x + 0, y + 8, 32, 16);
        ctx.fillStyle = P.rose;
        ctx.fillRect(x + 4, y + 12, 4, 4);
        ctx.fillStyle = P.gold;
        ctx.fillRect(x + 5, y + 13, 2, 2);
        ctx.fillStyle = P.moon;
        ctx.fillRect(x + 14, y + 12, 4, 4);
        ctx.fillStyle = P.gold;
        ctx.fillRect(x + 15, y + 13, 2, 2);
        ctx.fillStyle = P.lilac;
        ctx.fillRect(x + 24, y + 12, 4, 4);
        ctx.fillStyle = P.gold;
        ctx.fillRect(x + 25, y + 13, 2, 2);
        break;
    }
  }

  // ─────────── 天气粒子 ───────────
  function drawRain(ctx, w, h) {
    ctx.strokeStyle = 'rgba(157, 173, 240, 0.6)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 60; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y + 8);
      ctx.stroke();
    }
  }

  function drawSnow(ctx, w, h) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    for (let i = 0; i < 50; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  function drawMeteor(ctx, w, h) {
    for (let i = 0; i < 5; i++) {
      const x = Math.random() * w;
      const y = Math.random() * (h / 2);
      // 流星拖尾
      const grad = ctx.createLinearGradient(x, y, x - 30, y + 15);
      grad.addColorStop(0, P.gold);
      grad.addColorStop(1, 'rgba(255, 224, 102, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 30, y + 15);
      ctx.stroke();
      // 头部
      ctx.fillStyle = P.white;
      ctx.fillRect(x - 1, y - 1, 3, 3);
    }
  }

  // ─────────── 暴露 ───────────
  return {
    drawTile, drawCrop, drawPlayer, drawNpc, drawAnimal, drawBuilding,
    drawRain, drawSnow, drawMeteor,
  };
})();

window.Sprites = Sprites;
