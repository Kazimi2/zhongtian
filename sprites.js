/**
 * sprites.js — 程序化像素精灵绘制（星露谷风 v2）
 * 关键改进：
 *  - 更明亮的暖色调，告别发灰
 *  - 草地多种变体（草丛/小花/光斑），不再是单色方块
 *  - 建筑带屋顶纹理、门窗细节、落地阴影
 *  - 角色精灵 16×24，清晰轮廓+服饰+面部
 *  - 树木有立体感（树冠层次+高光+阴影）
 *  - 水域有波纹动画
 */

const Sprites = (() => {
  const P = PALETTE;

  // ─────────── 像素绘制助手 ───────────
  function px(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  // ─────────── 草地（4 种变体） ───────────
  function drawTileGrass(ctx, x, y, variant = 0) {
    // 基底：明亮的春绿，带细微噪点
    rect(ctx, x, y, 16, 16, '#7BAE3D');
    // 顶部稍亮（模拟阳光从上方）
    rect(ctx, x, y, 16, 1, '#8BC95A');
    // 底部稍暗（模拟阴影）
    rect(ctx, x, y + 15, 16, 1, '#5A8B2A');
    // 草地噪点：用稍深的绿色画散落草丛
    const dark = '#5A8B2A';
    const light = '#9BC95A';
    const veryLight = '#B8DD6E';
    const veryDark = '#3D7A1F';
    const dot = (dx, dy, c) => px(ctx, x + dx, y + dy, c);

    if (variant === 0) {
      // 标准：稀疏草丛
      dot(2, 3, dark); dot(3, 3, dark);
      dot(8, 2, light); dot(9, 2, light);
      dot(13, 5, dark); dot(14, 5, dark);
      dot(5, 8, light); dot(6, 8, light);
      dot(11, 10, dark);
      dot(3, 12, veryLight);
      dot(9, 13, light);
      dot(14, 14, dark);
      // 加几根草叶
      dot(1, 6, veryDark);
      dot(7, 11, veryDark);
      dot(12, 9, veryDark);
    } else if (variant === 1) {
      // 草丛密集
      dot(1, 2, dark); dot(2, 2, dark); dot(3, 2, light);
      dot(7, 4, dark); dot(8, 4, dark);
      dot(12, 3, light); dot(13, 3, light); dot(14, 3, veryLight);
      dot(4, 7, dark);
      dot(10, 8, light); dot(11, 8, dark);
      dot(2, 11, veryLight); dot(3, 11, light);
      dot(8, 12, dark);
      dot(13, 13, light);
      // 草叶
      dot(5, 5, veryDark); dot(6, 5, veryDark);
      dot(11, 11, veryDark); dot(12, 11, veryDark);
      dot(1, 9, veryDark);
    } else if (variant === 2) {
      // 小花点缀
      dot(2, 4, dark); dot(3, 4, dark);
      // 一朵小白花
      dot(7, 6, P.white); dot(8, 6, P.white);
      dot(7, 7, P.white); dot(8, 7, P.gold);
      // 茎
      dot(7, 8, veryDark); dot(7, 9, veryDark);
      // 草丛
      dot(12, 5, light); dot(13, 5, light);
      dot(4, 9, dark); dot(5, 9, dark);
      dot(11, 11, light);
      dot(2, 13, veryLight);
      dot(14, 2, dark);
      // 第二朵小花（黄）
      dot(10, 12, P.gold); dot(11, 12, P.gold);
      dot(10, 13, P.rose);
    } else {
      // 光斑（阳光透过树叶）+ 草丛
      rect(ctx, x + 2, y + 2, 4, 2, veryLight);
      rect(ctx, x + 3, y + 3, 2, 1, P.pearl);
      dot(9, 5, veryLight);
      dot(13, 8, light); dot(14, 8, veryLight);
      dot(6, 11, dark);
      dot(2, 13, light);
      dot(10, 14, dark);
      // 草叶
      dot(4, 7, veryDark);
      dot(8, 9, veryDark);
      dot(12, 11, veryDark);
      // 落叶（小棕点）
      dot(5, 6, '#A8814E');
      dot(11, 4, '#8B6840');
    }
  }

  function drawTileDirt(ctx, x, y) {
    // 泥土路：暖棕色
    rect(ctx, x, y, 16, 16, '#8B6840');
    const dark = '#6B4A28';
    const light = '#A8814E';
    const dots = [[3, 2, dark], [8, 4, light], [12, 7, dark], [5, 10, light], [10, 13, dark], [1, 12, dark], [14, 2, light], [7, 14, light], [4, 6, dark], [11, 9, light]];
    dots.forEach(([dx, dy, c]) => px(ctx, x + dx, y + dy, c));
  }

  function drawTileTilled(ctx, x, y) {
    // 翻土：深棕色，明显沟垄
    rect(ctx, x, y, 16, 16, '#6B4A28');
    rect(ctx, x, y + 1, 16, 2, '#8B6840');
    rect(ctx, x, y + 5, 16, 2, '#8B6840');
    rect(ctx, x, y + 9, 16, 2, '#8B6840');
    rect(ctx, x, y + 13, 16, 2, '#8B6840');
    // 沟里的暗影
    rect(ctx, x, y + 3, 16, 1, '#4A3018');
    rect(ctx, x, y + 7, 16, 1, '#4A3018');
    rect(ctx, x, y + 11, 16, 1, '#4A3018');
  }

  function drawTileWatered(ctx, x, y) {
    drawTileTilled(ctx, x, y);
    // 浇水：明显的深色湿润
    rect(ctx, x, y, 16, 16, 'rgba(20, 50, 100, 0.45)');
    // 水光
    px(ctx, x + 3, y + 4, P.white);
    px(ctx, x + 10, y + 8, P.white);
    px(ctx, x + 6, y + 12, 'rgba(255,255,255,0.6)');
  }

  function drawTileStone(ctx, x, y) {
    // 石头：灰色，带高光阴影
    rect(ctx, x + 1, y + 1, 14, 14, '#8C8C8C');
    rect(ctx, x + 2, y + 2, 12, 12, '#6E6E6E');
    // 顶部高光
    rect(ctx, x + 3, y + 3, 4, 1, '#B0B0B0');
    rect(ctx, x + 4, y + 4, 3, 1, '#A8A8A8');
    // 裂纹
    px(ctx, x + 8, y + 6, '#4A4A4A');
    px(ctx, x + 9, y + 7, '#4A4A4A');
    px(ctx, x + 10, y + 8, '#4A4A4A');
    px(ctx, x + 6, y + 11, '#5A5A5A');
    px(ctx, x + 7, y + 12, '#5A5A5A');
    // 底部阴影
    rect(ctx, x + 2, y + 14, 12, 1, '#3A3A3A');
  }

  function drawTileWater(ctx, x, y) {
    // 水：蓝色，带波纹
    rect(ctx, x, y, 16, 16, '#3D7CB8');
    rect(ctx, x, y, 16, 8, '#4A8FCC');
    // 波纹（白色横线）
    rect(ctx, x + 2, y + 4, 4, 1, 'rgba(255,255,255,0.7)');
    rect(ctx, x + 10, y + 6, 3, 1, 'rgba(255,255,255,0.5)');
    rect(ctx, x + 4, y + 10, 5, 1, 'rgba(255,255,255,0.6)');
    rect(ctx, x + 11, y + 12, 3, 1, 'rgba(255,255,255,0.5)');
    // 深水底部
    rect(ctx, x, y + 14, 16, 2, '#2B5A8C');
  }

  function drawTileWood(ctx, x, y) {
    // 木地板：暖棕色，板缝
    rect(ctx, x, y, 16, 16, '#A8814E');
    rect(ctx, x, y, 16, 1, '#8B6840');
    rect(ctx, x, y + 7, 16, 1, '#8B6840');
    rect(ctx, x, y + 15, 16, 1, '#8B6840');
    // 木纹
    rect(ctx, x + 3, y + 3, 5, 1, '#B8915E');
    rect(ctx, x + 9, y + 5, 4, 1, '#B8915E');
    rect(ctx, x + 2, y + 10, 6, 1, '#B8915E');
    rect(ctx, x + 10, y + 12, 4, 1, '#B8915E');
  }

  function drawTileFlower(ctx, x, y, color) {
    // 草地基底
    drawTileGrass(ctx, x, y, 0);
    const c = color || P.rose;
    // 中心花（4瓣 + 黄心）
    // 花瓣
    px(ctx, x + 7, y + 5, c); px(ctx, x + 8, y + 5, c);
    px(ctx, x + 6, y + 6, c); px(ctx, x + 9, y + 6, c);
    px(ctx, x + 7, y + 7, c); px(ctx, x + 8, y + 7, c);
    // 花心
    px(ctx, x + 7, y + 6, P.gold); px(ctx, x + 8, y + 6, P.gold);
    // 茎
    px(ctx, x + 7, y + 8, '#3D5A20');
    px(ctx, x + 7, y + 9, '#3D5A20');
    px(ctx, x + 8, y + 10, '#3D5A20');
    // 叶子
    px(ctx, x + 6, y + 9, '#5A8B2A');
    px(ctx, x + 9, y + 9, '#5A8B2A');
  }

  function drawTileTree(ctx, x, y) {
    // 草地基底
    drawTileGrass(ctx, x, y, 0);
    // 树干（更粗、更立体）
    rect(ctx, x + 5, y + 10, 6, 6, '#5A3A1F');
    rect(ctx, x + 6, y + 10, 1, 6, '#7A4F2A');
    rect(ctx, x + 9, y + 10, 1, 6, '#3A2410');
    // 树干底部阴影
    rect(ctx, x + 5, y + 15, 6, 1, '#3A2410');
    // 树冠（更大、多层、立体感）
    // 外层（深绿底色）
    rect(ctx, x + 1, y + 2, 14, 9, '#1F4515');
    rect(ctx, x + 2, y + 1, 12, 1, '#1F4515');
    rect(ctx, x + 2, y + 11, 12, 1, '#1F4515');
    rect(ctx, x + 1, y + 3, 1, 7, '#1F4515');
    rect(ctx, x + 14, y + 3, 1, 7, '#1F4515');
    // 中层（主绿）
    rect(ctx, x + 2, y + 3, 12, 8, '#3D7A1F');
    rect(ctx, x + 3, y + 2, 10, 1, '#3D7A1F');
    rect(ctx, x + 3, y + 11, 10, 1, '#3D7A1F');
    // 内层（亮绿）
    rect(ctx, x + 4, y + 4, 8, 6, '#5FA830');
    // 高光斑
    rect(ctx, x + 4, y + 4, 3, 1, '#8BC95A');
    rect(ctx, x + 5, y + 5, 2, 1, '#A8DD6E');
    rect(ctx, x + 10, y + 7, 2, 1, '#8BC95A');
    px(ctx, x + 11, y + 5, '#A8DD6E');
    // 阴影底
    rect(ctx, x + 3, y + 12, 10, 1, '#1F4515');
    // 落地阴影
    rect(ctx, x + 3, y + 15, 10, 1, 'rgba(0,0,0,0.3)');
  }

  function drawTileBush(ctx, x, y) {
    drawTileGrass(ctx, x, y, 0);
    // 灌木：圆球状
    rect(ctx, x + 3, y + 5, 10, 8, '#2D5A1A');
    rect(ctx, x + 4, y + 4, 8, 1, '#2D5A1A');
    rect(ctx, x + 4, y + 13, 8, 1, '#2D5A1A');
    rect(ctx, x + 4, y + 5, 8, 8, '#4A8B2A');
    rect(ctx, x + 5, y + 6, 6, 6, '#6BAE3D');
    // 高光
    rect(ctx, x + 5, y + 6, 2, 1, '#8BC95A');
    // 浆果（红色小点）
    px(ctx, x + 6, y + 8, P.rose);
    px(ctx, x + 9, y + 9, P.rose);
    px(ctx, x + 7, y + 10, P.rose);
    // 阴影
    rect(ctx, x + 4, y + 14, 8, 1, 'rgba(0,0,0,0.25)');
  }

  function drawTilePath(ctx, x, y) {
    // 石板路
    rect(ctx, x, y, 16, 16, '#C4B091');
    rect(ctx, x, y, 16, 8, '#D4C4A8');
    // 石板缝
    rect(ctx, x, y + 7, 16, 1, '#9A8669');
    rect(ctx, x, y + 15, 16, 1, '#9A8669');
    rect(ctx, x + 7, y, 1, 8, '#9A8669');
    rect(ctx, x + 7, y + 8, 1, 8, '#9A8669');
    // 小石子
    px(ctx, x + 3, y + 3, '#A8916E');
    px(ctx, x + 11, y + 4, '#A8916E');
    px(ctx, x + 4, y + 11, '#A8916E');
    px(ctx, x + 12, y + 12, '#A8916E');
  }

  function drawTileSand(ctx, x, y) {
    rect(ctx, x, y, 16, 16, '#E8D5A8');
    [[2, 3, '#D4BE8A'], [7, 1, '#D4BE8A'], [12, 6, '#D4BE8A'],
     [4, 9, '#C0A878'], [11, 11, '#D4BE8A'], [14, 14, '#C0A878'],
     [1, 12, '#D4BE8A'], [8, 8, '#C0A878']].forEach(([dx, dy, c]) =>
      px(ctx, x + dx, y + dy, c));
  }

  // 统一瓦片入口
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

  // ─────────── 作物（5 阶段，更精致） ───────────
  function drawCrop(ctx, cropId, stage, x, y) {
    // 泥土底
    rect(ctx, x + 1, y + 10, 14, 6, '#6B4A28');
    rect(ctx, x + 1, y + 10, 14, 1, '#8B6840');
    const crop = CROPS[cropId];
    if (!crop) return;
    const c = crop.color;

    if (stage === 0) {
      // 种子：土里小芽点
      px(ctx, x + 7, y + 13, '#3D5A20');
      px(ctx, x + 8, y + 13, '#3D5A20');
      px(ctx, x + 7, y + 14, '#5A8B2A');
    } else if (stage === 1) {
      // 幼苗：两片小叶
      rect(ctx, x + 7, y + 9, 2, 4, '#5A8B2A');
      px(ctx, x + 5, y + 10, '#7BAE3D');
      px(ctx, x + 6, y + 11, '#7BAE3D');
      px(ctx, x + 9, y + 10, '#7BAE3D');
      px(ctx, x + 10, y + 11, '#7BAE3D');
    } else if (stage === 2) {
      // 小株
      rect(ctx, x + 5, y + 6, 6, 7, '#5A8B2A');
      rect(ctx, x + 6, y + 5, 4, 1, '#5A8B2A');
      rect(ctx, x + 6, y + 7, 4, 5, '#7BAE3D');
      // 叶子
      px(ctx, x + 4, y + 8, '#7BAE3D');
      px(ctx, x + 11, y + 8, '#7BAE3D');
      px(ctx, x + 7, y + 4, '#9BC95A');
      px(ctx, x + 8, y + 4, '#9BC95A');
    } else if (stage === 3) {
      // 中株：茂盛
      rect(ctx, x + 4, y + 4, 8, 9, '#3D5A20');
      rect(ctx, x + 5, y + 3, 6, 1, '#3D5A20');
      rect(ctx, x + 5, y + 5, 6, 7, '#5A8B2A');
      rect(ctx, x + 6, y + 6, 4, 5, '#7BAE3D');
      // 高光叶
      px(ctx, x + 5, y + 5, '#9BC95A');
      px(ctx, x + 10, y + 5, '#9BC95A');
      // 小花苞
      px(ctx, x + 7, y + 4, c);
      px(ctx, x + 8, y + 4, c);
    } else if (stage === 4) {
      // 成熟：饱满果实
      rect(ctx, x + 3, y + 3, 10, 10, '#3D5A20');
      rect(ctx, x + 4, y + 2, 8, 1, '#3D5A20');
      rect(ctx, x + 4, y + 4, 8, 8, '#5A8B2A');
      rect(ctx, x + 5, y + 5, 6, 6, '#7BAE3D');
      // 果实
      rect(ctx, x + 6, y + 6, 4, 4, c);
      // 果实高光
      px(ctx, x + 6, y + 6, P.white);
      px(ctx, x + 7, y + 6, P.white);
      // 闪光（成熟标志）
      const t = Date.now() / 300;
      if (Math.sin(t) > 0.5) {
        px(ctx, x + 9, y + 5, P.gold);
        px(ctx, x + 5, y + 9, P.gold);
      }
    }
  }

  // ─────────── 玩家精灵（16×24，星露谷风） ───────────
  function drawPlayer(ctx, dir, frame, x, y) {
    const SKIN = '#FFD4A3';
    const SKIN_SHADOW = '#D4A373';
    const HAIR = '#5A3A1F';
    const HAIR_HL = '#7A4F2A';
    const SHIRT = '#3D7CB8';
    const SHIRT_HL = '#5A9BCC';
    const SHIRT_SHADOW = '#2B5A8C';
    const PANTS = '#5A3A1F';
    const PANTS_HL = '#7A4F2A';
    const BOOTS = '#3A2410';

    // 落地阴影
    rect(ctx, x + 4, y + 22, 8, 2, 'rgba(0,0,0,0.35)');

    // 帧偏移
    const legOff = frame === 1 ? 1 : frame === 3 ? -1 : 0;

    // 头（圆形，带阴影）
    rect(ctx, x + 5, y + 3, 6, 5, SKIN);
    rect(ctx, x + 4, y + 4, 1, 3, SKIN_SHADOW);
    rect(ctx, x + 11, y + 4, 1, 3, SKIN_SHADOW);
    rect(ctx, x + 5, y + 2, 6, 1, SKIN);

    // 头发（盖住头顶+后脑）
    rect(ctx, x + 4, y + 1, 8, 2, HAIR);
    rect(ctx, x + 4, y + 3, 1, 2, HAIR);
    rect(ctx, x + 11, y + 3, 1, 2, HAIR);
    // 头发高光
    rect(ctx, x + 6, y + 1, 3, 1, HAIR_HL);

    if (dir === 'down') {
      // 眼睛
      px(ctx, x + 6, y + 5, '#1A1A2E');
      px(ctx, x + 9, y + 5, '#1A1A2E');
      // 嘴
      px(ctx, x + 7, y + 7, '#A8814E');
      px(ctx, x + 8, y + 7, '#A8814E');
    } else if (dir === 'up') {
      // 后脑勺
      rect(ctx, x + 5, y + 3, 6, 3, HAIR);
      rect(ctx, x + 6, y + 4, 4, 1, HAIR_HL);
    } else if (dir === 'left') {
      // 侧脸：一只眼
      rect(ctx, x + 8, y + 4, 3, 2, HAIR);
      px(ctx, x + 6, y + 5, '#1A1A2E');
      px(ctx, x + 5, y + 7, '#A8814E');
    } else if (dir === 'right') {
      rect(ctx, x + 5, y + 4, 3, 2, HAIR);
      px(ctx, x + 9, y + 5, '#1A1A2E');
      px(ctx, x + 10, y + 7, '#A8814E');
    }

    // 上身（带立体感）
    // 主体
    rect(ctx, x + 4, y + 8, 8, 7, SHIRT);
    // 左侧高光
    rect(ctx, x + 4, y + 8, 1, 7, SHIRT_HL);
    // 右侧阴影
    rect(ctx, x + 11, y + 8, 1, 7, SHIRT_SHADOW);
    // 衣领
    rect(ctx, x + 7, y + 8, 2, 1, SHIRT_HL);

    // 手臂
    rect(ctx, x + 3, y + 9, 1, 5, SKIN);
    rect(ctx, x + 12, y + 9, 1, 5, SKIN);
    // 手
    px(ctx, x + 3, y + 14, SKIN_SHADOW);
    px(ctx, x + 12, y + 14, SKIN_SHADOW);

    // 腰带
    rect(ctx, x + 4, y + 14, 8, 1, '#3A2410');
    px(ctx, x + 7, y + 14, P.gold);
    px(ctx, x + 8, y + 14, P.gold);

    // 腿（带步行动画）
    if (legOff === 0) {
      rect(ctx, x + 4, y + 15, 3, 6, PANTS);
      rect(ctx, x + 9, y + 15, 3, 6, PANTS);
    } else if (legOff === 1) {
      rect(ctx, x + 4, y + 15, 3, 6, PANTS);
      rect(ctx, x + 9, y + 14, 3, 6, PANTS);
    } else {
      rect(ctx, x + 4, y + 14, 3, 6, PANTS);
      rect(ctx, x + 9, y + 15, 3, 6, PANTS);
    }
    // 腿高光
    rect(ctx, x + 4, y + 15, 1, 5, PANTS_HL);
    rect(ctx, x + 9, y + 15, 1, 5, PANTS_HL);

    // 靴子
    rect(ctx, x + 4, y + 20, 3, 2, BOOTS);
    rect(ctx, x + 9, y + 20, 3, 2, BOOTS);
  }

  // ─────────── NPC 精灵（16×24，更精致） ───────────
  function drawNpc(ctx, npcId, x, y) {
    const npc = NPCS[npcId];
    if (!npc) return;
    // 落地阴影
    rect(ctx, x + 4, y + 22, 8, 2, 'rgba(0,0,0,0.35)');

    const c = npc.color;
    // 公用：人头底
    function baseHead(skin) {
      rect(ctx, x + 5, y + 3, 6, 5, skin);
      rect(ctx, x + 4, y + 4, 1, 3, '#D4A373');
      rect(ctx, x + 11, y + 4, 1, 3, '#D4A373');
      rect(ctx, x + 5, y + 2, 6, 1, skin);
    }

    switch (npcId) {
      case 'gugu': // 鹦鹉商人
        // 身体
        rect(ctx, x + 4, y + 8, 8, 10, c);
        rect(ctx, x + 4, y + 8, 1, 10, '#E8B820');
        rect(ctx, x + 11, y + 8, 1, 10, '#C49A10');
        // 头
        rect(ctx, x + 5, y + 3, 6, 5, c);
        rect(ctx, x + 6, y + 2, 4, 1, c);
        // 喙
        rect(ctx, x + 7, y + 6, 3, 2, '#E8923A');
        // 眼
        px(ctx, x + 6, y + 5, '#1A1A2E');
        px(ctx, x + 9, y + 5, '#1A1A2E');
        px(ctx, x + 6, y + 4, P.white);
        // 翅膀
        rect(ctx, x + 3, y + 9, 1, 6, '#3D7CB8');
        rect(ctx, x + 12, y + 9, 1, 6, '#3D7CB8');
        // 围裙
        rect(ctx, x + 5, y + 13, 6, 4, '#F5E6C8');
        rect(ctx, x + 7, y + 14, 2, 1, '#5A3A1F');
        // 腿
        rect(ctx, x + 5, y + 18, 2, 3, '#E8923A');
        rect(ctx, x + 9, y + 18, 2, 3, '#E8923A');
        break;

      case 'lily': // 精灵
        // 翅膀（透明感）
        rect(ctx, x + 1, y + 8, 2, 5, 'rgba(255,255,255,0.7)');
        rect(ctx, x + 13, y + 8, 2, 5, 'rgba(255,255,255,0.7)');
        // 翅膀光晕
        px(ctx, x + 1, y + 8, P.pearl);
        px(ctx, x + 14, y + 8, P.pearl);
        // 连衣裙
        rect(ctx, x + 4, y + 9, 8, 10, c);
        rect(ctx, x + 4, y + 9, 1, 10, '#B8C8E8');
        rect(ctx, x + 11, y + 9, 1, 10, '#7B8FCC');
        // 裙摆
        rect(ctx, x + 3, y + 17, 10, 2, c);
        // 头
        baseHead('#FFD4A3');
        // 头发（蓝紫）
        rect(ctx, x + 4, y + 1, 8, 3, '#9DADF0');
        rect(ctx, x + 4, y + 4, 1, 2, '#9DADF0');
        rect(ctx, x + 11, y + 4, 1, 2, '#9DADF0');
        // 头发高光
        rect(ctx, x + 6, y + 1, 3, 1, P.pearl);
        // 眼
        px(ctx, x + 6, y + 5, '#533483');
        px(ctx, x + 9, y + 5, '#533483');
        // 嘴
        px(ctx, x + 7, y + 7, P.rose);
        px(ctx, x + 8, y + 7, P.rose);
        // 魔法光环
        const t = Date.now() / 500;
        const glowY = y + Math.sin(t) * 2;
        px(ctx, x + 4, glowY | 0, P.gold);
        px(ctx, x + 11, glowY | 0, P.gold);
        break;

      case 'bear': // 熊大叔
        // 身体（棕色）
        rect(ctx, x + 4, y + 8, 8, 11, c);
        rect(ctx, x + 4, y + 8, 1, 11, '#A8814E');
        rect(ctx, x + 11, y + 8, 1, 11, '#5A3A1F');
        // 头
        rect(ctx, x + 5, y + 3, 6, 5, c);
        rect(ctx, x + 4, y + 4, 1, 3, '#A8814E');
        rect(ctx, x + 11, y + 4, 1, 3, '#A8814E');
        // 耳朵
        rect(ctx, x + 4, y + 2, 2, 2, c);
        rect(ctx, x + 10, y + 2, 2, 2, c);
        px(ctx, x + 5, y + 3, '#5A3A1F');
        px(ctx, x + 10, y + 3, '#5A3A1F');
        // 鼻吻
        rect(ctx, x + 6, y + 6, 4, 2, '#FFD4A3');
        px(ctx, x + 7, y + 7, '#1A1A2E');
        px(ctx, x + 8, y + 7, '#1A1A2E');
        // 眼
        px(ctx, x + 6, y + 5, '#1A1A2E');
        px(ctx, x + 9, y + 5, '#1A1A2E');
        // 围裙
        rect(ctx, x + 5, y + 12, 6, 6, '#8B6840');
        rect(ctx, x + 5, y + 12, 6, 1, '#A8814E');
        // 围裙带
        rect(ctx, x + 7, y + 11, 2, 1, '#5A3A1F');
        break;

      case 'mia': // 小女孩
        // 连衣裙
        rect(ctx, x + 4, y + 9, 8, 9, c);
        rect(ctx, x + 4, y + 9, 1, 9, '#FFB3C8');
        rect(ctx, x + 11, y + 9, 1, 9, '#D48090');
        // 裙摆
        rect(ctx, x + 3, y + 16, 10, 2, c);
        rect(ctx, x + 3, y + 16, 10, 1, '#FFB3C8');
        // 头
        baseHead('#FFD4A3');
        // 双马尾
        rect(ctx, x + 2, y + 4, 2, 5, '#D4A373');
        rect(ctx, x + 12, y + 4, 2, 5, '#D4A373');
        // 头发顶
        rect(ctx, x + 4, y + 2, 8, 3, '#D4A373');
        rect(ctx, x + 5, y + 1, 6, 1, '#D4A373');
        // 头发高光
        rect(ctx, x + 6, y + 2, 3, 1, '#E8B489');
        // 蝴蝶结
        rect(ctx, x + 7, y + 1, 2, 1, P.rose);
        // 眼
        px(ctx, x + 6, y + 5, '#533483');
        px(ctx, x + 9, y + 5, '#533483');
        // 腮红
        px(ctx, x + 5, y + 6, P.rose);
        px(ctx, x + 10, y + 6, P.rose);
        // 嘴
        px(ctx, x + 7, y + 7, P.rose);
        px(ctx, x + 8, y + 7, P.rose);
        // 腿
        rect(ctx, x + 5, y + 18, 2, 3, '#FFD4A3');
        rect(ctx, x + 9, y + 18, 2, 3, '#FFD4A3');
        // 鞋
        rect(ctx, x + 5, y + 20, 2, 2, '#5A3A1F');
        rect(ctx, x + 9, y + 20, 2, 2, '#5A3A1F');
        break;

      case 'morgana': // 女巫
        // 帽子（高尖）
        rect(ctx, x + 4, y + 0, 8, 1, '#533483');
        rect(ctx, x + 5, y + 1, 6, 1, '#533483');
        rect(ctx, x + 6, y + 2, 4, 1, '#533483');
        rect(ctx, x + 7, y + 3, 2, 1, '#533483');
        // 帽檐
        rect(ctx, x + 3, y + 4, 10, 1, '#3A2462');
        // 帽尖星
        px(ctx, x + 8, y + 0, P.gold);
        px(ctx, x + 7, y + 1, P.gold);
        px(ctx, x + 9, y + 1, P.gold);
        // 脸
        rect(ctx, x + 5, y + 5, 6, 5, '#A8C9A0');
        rect(ctx, x + 4, y + 6, 1, 3, '#8BAE85');
        rect(ctx, x + 11, y + 6, 1, 3, '#8BAE85');
        // 眼
        px(ctx, x + 6, y + 7, '#1A1A2E');
        px(ctx, x + 9, y + 7, '#1A1A2E');
        // 嘴
        px(ctx, x + 7, y + 9, '#533483');
        // 长袍
        rect(ctx, x + 3, y + 10, 10, 12, '#533483');
        rect(ctx, x + 3, y + 10, 1, 12, '#7A5A9A');
        rect(ctx, x + 12, y + 10, 1, 12, '#3A2462');
        // 长袍金线装饰
        rect(ctx, x + 7, y + 13, 2, 1, P.gold);
        rect(ctx, x + 7, y + 17, 2, 1, P.gold);
        rect(ctx, x + 6, y + 15, 4, 1, P.gold);
        break;

      case 'sparrow': // 麻雀邮差
        // 身体（黄色小鸟）
        rect(ctx, x + 4, y + 8, 8, 8, c);
        rect(ctx, x + 4, y + 8, 1, 8, '#E8B820');
        rect(ctx, x + 11, y + 8, 1, 8, '#C49A10');
        // 头
        rect(ctx, x + 5, y + 4, 6, 5, c);
        rect(ctx, x + 6, y + 3, 4, 1, c);
        // 喙
        rect(ctx, x + 7, y + 6, 2, 1, '#E8923A');
        // 眼
        px(ctx, x + 6, y + 5, '#1A1A2E');
        px(ctx, x + 9, y + 5, '#1A1A2E');
        // 翅膀
        rect(ctx, x + 3, y + 9, 1, 5, '#A8814E');
        rect(ctx, x + 12, y + 9, 1, 5, '#A8814E');
        // 邮差帽
        rect(ctx, x + 5, y + 2, 6, 1, '#3D7CB8');
        rect(ctx, x + 6, y + 1, 4, 1, '#3D7CB8');
        // 信包
        rect(ctx, x + 6, y + 11, 4, 4, '#F5E6C8');
        rect(ctx, x + 6, y + 11, 4, 1, '#8B6840');
        px(ctx, x + 7, y + 13, '#5A3A1F');
        px(ctx, x + 8, y + 13, '#5A3A1F');
        // 腿
        rect(ctx, x + 6, y + 16, 1, 4, '#E8923A');
        rect(ctx, x + 9, y + 16, 1, 4, '#E8923A');
        break;

      case 'owl': // 猫头鹰村长
        // 身体
        rect(ctx, x + 4, y + 6, 8, 12, '#5A3A1F');
        rect(ctx, x + 4, y + 6, 1, 12, '#7A4F2A');
        rect(ctx, x + 11, y + 6, 1, 12, '#3A2410');
        // 头
        rect(ctx, x + 5, y + 3, 6, 4, '#5A3A1F');
        rect(ctx, x + 4, y + 4, 1, 2, '#7A4F2A');
        rect(ctx, x + 11, y + 4, 1, 2, '#7A4F2A');
        // 耳簇
        rect(ctx, x + 4, y + 2, 2, 2, '#5A3A1F');
        rect(ctx, x + 10, y + 2, 2, 2, '#5A3A1F');
        // 大眼睛（金圈）
        rect(ctx, x + 5, y + 5, 3, 3, P.gold);
        rect(ctx, x + 8, y + 5, 3, 3, P.gold);
        px(ctx, x + 6, y + 6, '#1A1A2E');
        px(ctx, x + 9, y + 6, '#1A1A2E');
        // 喙
        rect(ctx, x + 7, y + 8, 2, 1, '#E8923A');
        // 胸前羽毛
        rect(ctx, x + 6, y + 10, 4, 6, '#A8814E');
        rect(ctx, x + 7, y + 11, 2, 4, '#D4A373');
        // 礼服领结
        rect(ctx, x + 6, y + 9, 4, 1, '#533483');
        px(ctx, x + 7, y + 9, P.gold);
        // 翅膀
        rect(ctx, x + 3, y + 8, 1, 6, '#3A2410');
        rect(ctx, x + 12, y + 8, 1, 6, '#3A2410');
        break;

      case 'traveler': // 神秘旅人
        // 礼帽
        rect(ctx, x + 3, y + 1, 10, 1, '#2C2C2C');
        rect(ctx, x + 4, y + 2, 8, 3, '#2C2C2C');
        rect(ctx, x + 5, y + 2, 6, 1, '#3A3A3A');
        // 帽带
        rect(ctx, x + 4, y + 4, 8, 1, '#5A3A1F');
        px(ctx, x + 7, y + 4, P.gold);
        px(ctx, x + 8, y + 4, P.gold);
        // 脸（阴影遮）
        rect(ctx, x + 5, y + 5, 6, 4, '#FFD4A3');
        rect(ctx, x + 4, y + 6, 1, 2, '#D4A373');
        rect(ctx, x + 11, y + 6, 1, 2, '#D4A373');
        // 眼（只露两只）
        px(ctx, x + 6, y + 6, '#1A1A2E');
        px(ctx, x + 9, y + 6, '#1A1A2E');
        // 斗篷
        rect(ctx, x + 2, y + 9, 12, 11, '#3A3A3A');
        rect(ctx, x + 2, y + 9, 1, 11, '#5A5A5A');
        rect(ctx, x + 13, y + 9, 1, 11, '#1A1A1A');
        // 斗篷扣
        rect(ctx, x + 7, y + 10, 2, 2, P.gold);
        px(ctx, x + 7, y + 10, '#FFE066');
        // 斗篷下摆
        rect(ctx, x + 2, y + 19, 12, 1, '#1A1A1A');
        break;
    }
  }

  // ─────────── 动物精灵（更精致） ───────────
  function drawAnimal(ctx, animalId, x, y, frame = 0) {
    // 落地阴影
    rect(ctx, x + 3, y + 14, 10, 2, 'rgba(0,0,0,0.3)');

    switch (animalId) {
      case 'chicken':
        // 身体（白色椭圆）
        rect(ctx, x + 4, y + 6, 8, 7, P.white);
        rect(ctx, x + 4, y + 6, 1, 7, '#E8E0D8');
        rect(ctx, x + 11, y + 6, 1, 7, '#C8C0B8');
        // 头
        rect(ctx, x + 6, y + 3, 4, 4, P.white);
        rect(ctx, x + 6, y + 3, 1, 4, '#E8E0D8');
        // 鸡冠
        rect(ctx, x + 7, y + 2, 2, 1, P.rose);
        px(ctx, x + 7, y + 1, P.rose);
        px(ctx, x + 8, y + 1, P.rose);
        // 喙
        rect(ctx, x + 10, y + 5, 1, 1, '#E8923A');
        // 眼
        px(ctx, x + 7, y + 4, '#1A1A2E');
        // 翅膀（动画）
        const wf = frame % 2;
        rect(ctx, x + 4, y + 7 + wf, 2, 4, '#E8E0D8');
        // 脚
        rect(ctx, x + 6, y + 13, 1, 2, '#E8923A');
        rect(ctx, x + 9, y + 13, 1, 2, '#E8923A');
        break;

      case 'cow':
        // 身体
        rect(ctx, x + 2, y + 5, 12, 8, P.white);
        rect(ctx, x + 2, y + 5, 1, 8, '#E8E0D8');
        rect(ctx, x + 13, y + 5, 1, 8, '#C8C0B8');
        // 黑斑
        rect(ctx, x + 4, y + 6, 3, 3, '#2C2C2C');
        rect(ctx, x + 9, y + 8, 2, 2, '#2C2C2C');
        px(ctx, x + 6, y + 7, '#5A5A5A');
        // 头
        rect(ctx, x + 11, y + 3, 4, 5, P.white);
        rect(ctx, x + 11, y + 3, 1, 5, '#E8E0D8');
        // 角
        px(ctx, x + 11, y + 2, '#E8D5A8');
        px(ctx, x + 14, y + 2, '#E8D5A8');
        // 耳
        px(ctx, x + 11, y + 4, P.rose);
        px(ctx, x + 14, y + 4, P.rose);
        // 眼
        px(ctx, x + 12, y + 5, '#1A1A2E');
        // 鼻
        rect(ctx, x + 13, y + 6, 2, 2, P.rose);
        // 腿
        rect(ctx, x + 3, y + 13, 2, 3, '#2C2C2C');
        rect(ctx, x + 11, y + 13, 2, 3, '#2C2C2C');
        // 乳房
        rect(ctx, x + 7, y + 13, 2, 2, P.rose);
        px(ctx, x + 7, y + 14, '#D48090');
        break;

      case 'sheep':
        // 蓬松羊毛（云朵感）
        rect(ctx, x + 3, y + 4, 10, 9, '#F5F0E8');
        rect(ctx, x + 4, y + 3, 8, 1, '#F5F0E8');
        rect(ctx, x + 4, y + 13, 8, 1, '#F5F0E8');
        // 羊毛卷纹理
        [[5, 5, '#E8E0D8'], [9, 5, '#E8E0D8'], [4, 8, '#E8E0D8'], [10, 8, '#E8E0D8'],
         [6, 11, '#E8E0D8'], [9, 11, '#E8E0D8'], [7, 7, '#FFFFFF'], [8, 9, '#FFFFFF']]
          .forEach(([dx, dy, c]) => { rect(ctx, x + dx, y + dy, 2, 2, c); });
        // 脸
        rect(ctx, x + 11, y + 6, 3, 4, '#5A3A1F');
        // 眼
        px(ctx, x + 12, y + 7, P.white);
        // 耳
        px(ctx, x + 11, y + 5, '#5A3A1F');
        // 腿
        rect(ctx, x + 4, y + 13, 2, 3, '#5A3A1F');
        rect(ctx, x + 10, y + 13, 2, 3, '#5A3A1F');
        break;

      case 'starBunny':
        // 耳（白+紫光）
        rect(ctx, x + 5, y + 1, 2, 5, P.white);
        rect(ctx, x + 9, y + 1, 2, 5, P.white);
        rect(ctx, x + 5, y + 3, 2, 2, '#9DADF0');
        rect(ctx, x + 9, y + 3, 2, 2, '#9DADF0');
        // 头身
        rect(ctx, x + 4, y + 5, 8, 7, P.white);
        rect(ctx, x + 4, y + 5, 1, 7, '#E8E0D8');
        rect(ctx, x + 11, y + 5, 1, 7, '#C8C0B8');
        // 星光点缀
        px(ctx, x + 5, y + 6, P.gold);
        px(ctx, x + 10, y + 8, P.gold);
        px(ctx, x + 7, y + 10, '#9DADF0');
        // 眼
        px(ctx, x + 6, y + 7, '#533483');
        px(ctx, x + 9, y + 7, '#533483');
        // 鼻
        px(ctx, x + 7, y + 9, P.rose);
        px(ctx, x + 8, y + 9, P.rose);
        // 腿
        rect(ctx, x + 4, y + 12, 2, 3, P.white);
        rect(ctx, x + 10, y + 12, 2, 3, P.white);
        // 闪光
        const tg = Date.now() / 400;
        if (Math.sin(tg) > 0.3) {
          px(ctx, x + 7, y + 4, P.gold);
          px(ctx, x + 8, y + 4, P.gold);
        }
        break;
    }
  }

  // ─────────── 建筑（带细节、阴影、立面） ───────────
  function drawBuilding(ctx, type, x, y) {
    switch (type) {
      case 'farmhouse': // 农舍 2x2 = 32x32
        // 落地阴影
        rect(ctx, x + 2, y + 28, 28, 2, 'rgba(0,0,0,0.3)');
        // 屋身（米色）
        rect(ctx, x + 4, y + 10, 24, 18, '#E8D5A8');
        rect(ctx, x + 4, y + 10, 1, 18, '#D4BE8A');
        rect(ctx, x + 27, y + 10, 1, 18, '#B8A072');
        // 砖纹
        rect(ctx, x + 4, y + 16, 24, 1, '#D4BE8A');
        rect(ctx, x + 4, y + 22, 24, 1, '#D4BE8A');
        // 屋顶（红色三角）
        rect(ctx, x + 2, y + 6, 28, 4, '#C44545');
        rect(ctx, x + 4, y + 4, 24, 2, '#C44545');
        rect(ctx, x + 6, y + 2, 20, 2, '#C44545');
        rect(ctx, x + 8, y + 0, 16, 2, '#C44545');
        // 屋顶高光
        rect(ctx, x + 2, y + 6, 28, 1, '#E87070');
        rect(ctx, x + 4, y + 4, 24, 1, '#E87070');
        // 屋顶阴影
        rect(ctx, x + 2, y + 9, 28, 1, '#8B3030');
        // 烟囱
        rect(ctx, x + 22, y + 0, 4, 6, '#8B6840');
        rect(ctx, x + 22, y + 0, 4, 1, '#6B4A28');
        // 烟
        rect(ctx, x + 23, y - 3, 2, 2, 'rgba(200,200,200,0.6)');
        // 门
        rect(ctx, x + 13, y + 18, 6, 10, '#5A3A1F');
        rect(ctx, x + 13, y + 18, 1, 10, '#3A2410');
        rect(ctx, x + 18, y + 18, 1, 10, '#3A2410');
        rect(ctx, x + 13, y + 18, 6, 1, '#3A2410');
        // 门把手
        px(ctx, x + 17, y + 24, P.gold);
        // 窗
        rect(ctx, x + 6, y + 13, 5, 4, '#3D7CB8');
        rect(ctx, x + 21, y + 13, 5, 4, '#3D7CB8');
        rect(ctx, x + 6, y + 13, 5, 1, '#5A9BCC');
        rect(ctx, x + 21, y + 13, 5, 1, '#5A9BCC');
        // 窗框
        rect(ctx, x + 8, y + 13, 1, 4, '#5A3A1F');
        rect(ctx, x + 6, y + 15, 5, 1, '#5A3A1F');
        rect(ctx, x + 23, y + 13, 1, 4, '#5A3A1F');
        rect(ctx, x + 21, y + 15, 5, 1, '#5A3A1F');
        break;

      case 'shop': // 商店
        rect(ctx, x + 2, y + 28, 28, 2, 'rgba(0,0,0,0.3)');
        // 屋身
        rect(ctx, x + 2, y + 10, 28, 18, '#E8D5A8');
        rect(ctx, x + 2, y + 10, 1, 18, '#D4BE8A');
        rect(ctx, x + 29, y + 10, 1, 18, '#B8A072');
        // 屋顶（蓝色）
        rect(ctx, x + 0, y + 6, 32, 4, '#3D7CB8');
        rect(ctx, x + 2, y + 4, 28, 2, '#3D7CB8');
        rect(ctx, x + 2, y + 6, 32, 1, '#5A9BCC');
        rect(ctx, x + 0, y + 9, 32, 1, '#2B5A8C');
        // 招牌（金色）
        rect(ctx, x + 4, y + 11, 24, 5, '#FFE066');
        rect(ctx, x + 4, y + 11, 24, 1, '#FFF0A0');
        rect(ctx, x + 4, y + 15, 24, 1, '#C49A10');
        ctx.fillStyle = '#5A3A1F';
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SHOP', x + 16, y + 16);
        // 门
        rect(ctx, x + 12, y + 18, 8, 10, '#5A3A1F');
        rect(ctx, x + 12, y + 18, 1, 10, '#3A2410');
        rect(ctx, x + 19, y + 18, 1, 10, '#3A2410');
        // 门把
        px(ctx, x + 18, y + 24, P.gold);
        // 窗
        rect(ctx, x + 4, y + 18, 6, 5, '#3D7CB8');
        rect(ctx, x + 22, y + 18, 6, 5, '#3D7CB8');
        rect(ctx, x + 4, y + 18, 6, 1, '#5A9BCC');
        rect(ctx, x + 22, y + 18, 6, 1, '#5A9BCC');
        // 窗框
        rect(ctx, x + 6, y + 18, 1, 5, '#5A3A1F');
        rect(ctx, x + 24, y + 18, 1, 5, '#5A3A1F');
        // 花篮装饰
        px(ctx, x + 3, y + 17, P.rose);
        px(ctx, x + 28, y + 17, P.rose);
        break;

      case 'barn': // 谷仓
        rect(ctx, x + 2, y + 28, 28, 2, 'rgba(0,0,0,0.3)');
        // 屋身（红色）
        rect(ctx, x + 2, y + 10, 28, 18, '#C44545');
        rect(ctx, x + 2, y + 10, 1, 18, '#A83030');
        rect(ctx, x + 29, y + 10, 1, 18, '#8B2020');
        // 木板纹理
        for (let i = 6; i < 30; i += 4) {
          rect(ctx, x + i, y + 10, 1, 18, '#A83030');
        }
        // 屋顶
        rect(ctx, x + 0, y + 6, 32, 4, '#5A3A1F');
        rect(ctx, x + 2, y + 4, 28, 2, '#5A3A1F');
        rect(ctx, x + 4, y + 2, 24, 2, '#5A3A1F');
        rect(ctx, x + 0, y + 6, 32, 1, '#7A4F2A');
        rect(ctx, x + 0, y + 9, 32, 1, '#3A2410');
        // 大门（双开）
        rect(ctx, x + 10, y + 14, 12, 14, '#5A3A1F');
        rect(ctx, x + 10, y + 14, 12, 1, '#3A2410');
        rect(ctx, x + 10, y + 27, 12, 1, '#3A2410');
        // 门缝
        rect(ctx, x + 15, y + 14, 2, 14, '#3A2410');
        // 门X装饰
        rect(ctx, x + 11, y + 15, 2, 1, '#FFE066');
        rect(ctx, x + 19, y + 15, 2, 1, '#FFE066');
        rect(ctx, x + 11, y + 25, 2, 1, '#FFE066');
        rect(ctx, x + 19, y + 25, 2, 1, '#FFE066');
        // 阁楼窗
        rect(ctx, x + 14, y + 7, 4, 3, '#FFE066');
        rect(ctx, x + 14, y + 7, 1, 3, '#5A3A1F');
        break;

      case 'coop': // 鸡舍
        rect(ctx, x + 4, y + 26, 24, 2, 'rgba(0,0,0,0.3)');
        // 屋身
        rect(ctx, x + 4, y + 10, 24, 16, '#E8D5A8');
        rect(ctx, x + 4, y + 10, 1, 16, '#D4BE8A');
        rect(ctx, x + 27, y + 10, 1, 16, '#B8A072');
        // 屋顶
        rect(ctx, x + 2, y + 6, 28, 4, '#C44545');
        rect(ctx, x + 4, y + 4, 24, 2, '#C44545');
        rect(ctx, x + 2, y + 6, 28, 1, '#E87070');
        rect(ctx, x + 2, y + 9, 28, 1, '#8B3030');
        // 门
        rect(ctx, x + 12, y + 16, 8, 10, '#5A3A1F');
        rect(ctx, x + 12, y + 16, 1, 10, '#3A2410');
        rect(ctx, x + 19, y + 16, 1, 10, '#3A2410');
        // 小窗
        rect(ctx, x + 6, y + 13, 4, 3, '#3D7CB8');
        rect(ctx, x + 22, y + 13, 4, 3, '#3D7CB8');
        // 鸡图标
        rect(ctx, x + 14, y + 7, 2, 2, P.white);
        rect(ctx, x + 15, y + 6, 1, 1, P.rose);
        break;

      case 'well': // 井
        rect(ctx, x + 8, y + 22, 16, 2, 'rgba(0,0,0,0.3)');
        // 井圈
        rect(ctx, x + 8, y + 12, 16, 12, '#8C8C8C');
        rect(ctx, x + 8, y + 12, 16, 1, '#A8A8A8');
        rect(ctx, x + 8, y + 23, 16, 1, '#5A5A5A');
        // 砖纹
        for (let i = 0; i < 4; i++) {
          rect(ctx, x + 8, y + 14 + i * 2, 16, 1, '#6E6E6E');
        }
        // 顶（红色）
        rect(ctx, x + 4, y + 4, 24, 2, '#C44545');
        rect(ctx, x + 4, y + 4, 24, 1, '#E87070');
        // 柱
        rect(ctx, x + 6, y + 6, 2, 6, '#5A3A1F');
        rect(ctx, x + 24, y + 6, 2, 6, '#5A3A1F');
        // 水
        rect(ctx, x + 12, y + 16, 8, 4, '#3D7CB8');
        rect(ctx, x + 12, y + 16, 8, 1, '#5A9BCC');
        // 水波
        const tw = Date.now() / 400;
        if (Math.sin(tw) > 0) {
          rect(ctx, x + 13, y + 18, 3, 1, 'rgba(255,255,255,0.7)');
        } else {
          rect(ctx, x + 16, y + 18, 3, 1, 'rgba(255,255,255,0.7)');
        }
        break;

      case 'mailBox': // 邮筒
        rect(ctx, x + 12, y + 22, 8, 2, 'rgba(0,0,0,0.3)');
        // 邮筒身（红色）
        rect(ctx, x + 11, y + 8, 10, 8, '#C44545');
        rect(ctx, x + 11, y + 8, 1, 8, '#A83030');
        rect(ctx, x + 20, y + 8, 1, 8, '#8B2020');
        rect(ctx, x + 11, y + 8, 10, 1, '#E87070');
        // 信封口
        rect(ctx, x + 13, y + 10, 6, 4, '#F5E6C8');
        rect(ctx, x + 13, y + 10, 6, 1, '#FFE066');
        rect(ctx, x + 13, y + 10, 1, 4, '#8B6840');
        rect(ctx, x + 18, y + 10, 1, 4, '#8B6840');
        // 杆
        rect(ctx, x + 15, y + 16, 2, 8, '#5A3A1F');
        rect(ctx, x + 15, y + 16, 1, 8, '#7A4F2A');
        break;

      case 'bridge': // 桥
        // 桥面
        rect(ctx, x + 0, y + 8, 32, 16, '#A8814E');
        rect(ctx, x + 0, y + 8, 32, 1, '#C49A6A');
        rect(ctx, x + 0, y + 23, 32, 1, '#5A3A1F');
        // 木板
        for (let i = 0; i < 32; i += 4) {
          rect(ctx, x + i, y + 8, 1, 16, '#8B6840');
        }
        // 栏杆
        rect(ctx, x + 0, y + 4, 32, 2, '#5A3A1F');
        rect(ctx, x + 0, y + 26, 32, 2, '#5A3A1F');
        rect(ctx, x + 0, y + 4, 32, 1, '#7A4F2A');
        // 栏杆柱
        rect(ctx, x + 2, y + 4, 2, 24, '#5A3A1F');
        rect(ctx, x + 28, y + 4, 2, 24, '#5A3A1F');
        rect(ctx, x + 14, y + 4, 2, 24, '#5A3A1F');
        break;

      case 'sign': // 指示牌
        rect(ctx, x + 12, y + 22, 8, 2, 'rgba(0,0,0,0.3)');
        // 牌子
        rect(ctx, x + 6, y + 4, 20, 8, '#A8814E');
        rect(ctx, x + 6, y + 4, 20, 1, '#C49A6A');
        rect(ctx, x + 6, y + 11, 20, 1, '#5A3A1F');
        rect(ctx, x + 6, y + 4, 1, 8, '#8B6840');
        rect(ctx, x + 25, y + 4, 1, 8, '#8B6840');
        // 杆
        rect(ctx, x + 12, y + 12, 2, 10, '#5A3A1F');
        rect(ctx, x + 12, y + 12, 1, 10, '#7A4F2A');
        // 箭头
        rect(ctx, x + 9, y + 7, 8, 2, '#5A3A1F');
        rect(ctx, x + 15, y + 6, 2, 4, '#5A3A1F');
        break;

      case 'fence': // 栅栏
        // 落地阴影
        rect(ctx, x + 2, y + 22, 28, 1, 'rgba(0,0,0,0.2)');
        // 横杆
        rect(ctx, x + 0, y + 12, 32, 2, '#A8814E');
        rect(ctx, x + 0, y + 12, 32, 1, '#C49A6A');
        rect(ctx, x + 0, y + 14, 32, 1, '#5A3A1F');
        // 立柱
        rect(ctx, x + 2, y + 8, 3, 16, '#A8814E');
        rect(ctx, x + 2, y + 8, 1, 16, '#8B6840');
        rect(ctx, x + 4, y + 8, 1, 16, '#C49A6A');
        rect(ctx, x + 14, y + 8, 3, 16, '#A8814E');
        rect(ctx, x + 14, y + 8, 1, 16, '#8B6840');
        rect(ctx, x + 16, y + 8, 1, 16, '#C49A6A');
        rect(ctx, x + 26, y + 8, 3, 16, '#A8814E');
        rect(ctx, x + 26, y + 8, 1, 16, '#8B6840');
        rect(ctx, x + 28, y + 8, 1, 16, '#C49A6A');
        // 立柱尖顶
        px(ctx, x + 3, y + 7, '#5A3A1F');
        px(ctx, x + 15, y + 7, '#5A3A1F');
        px(ctx, x + 27, y + 7, '#5A3A1F');
        break;

      case 'flowerBed': // 花坛
        rect(ctx, x + 0, y + 22, 32, 2, 'rgba(0,0,0,0.2)');
        // 花坛边框
        rect(ctx, x + 0, y + 8, 32, 16, '#8B6840');
        rect(ctx, x + 0, y + 8, 32, 1, '#A8814E');
        rect(ctx, x + 0, y + 23, 32, 1, '#5A3A1F');
        // 土
        rect(ctx, x + 2, y + 10, 28, 12, '#6B4A28');
        // 花 1（粉）
        rect(ctx, x + 4, y + 12, 4, 4, P.rose);
        rect(ctx, x + 5, y + 13, 2, 2, P.rose);
        px(ctx, x + 5, y + 13, P.gold);
        // 茎
        rect(ctx, x + 5, y + 16, 1, 4, '#5A8B2A');
        // 花 2（蓝）
        rect(ctx, x + 14, y + 12, 4, 4, '#9DADF0');
        px(ctx, x + 15, y + 13, P.gold);
        rect(ctx, x + 15, y + 16, 1, 4, '#5A8B2A');
        // 花 3（紫）
        rect(ctx, x + 24, y + 12, 4, 4, '#C490D1');
        px(ctx, x + 25, y + 13, P.gold);
        rect(ctx, x + 25, y + 16, 1, 4, '#5A8B2A');
        // 草
        px(ctx, x + 9, y + 18, '#7BAE3D');
        px(ctx, x + 20, y + 19, '#7BAE3D');
        break;
    }
  }

  // ─────────── 天气粒子（更精致） ───────────
  function drawRain(ctx, w, h) {
    ctx.strokeStyle = 'rgba(157, 200, 240, 0.7)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 80; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 10);
      ctx.stroke();
    }
  }

  function drawSnow(ctx, w, h) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    for (let i = 0; i < 60; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.fillRect(x, y, 2, 2);
      // 雪花十字
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fillRect(x - 1, y, 4, 1);
      ctx.fillRect(x, y - 1, 1, 4);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    }
  }

  function drawMeteor(ctx, w, h) {
    for (let i = 0; i < 6; i++) {
      const x = Math.random() * w;
      const y = Math.random() * (h / 2);
      const grad = ctx.createLinearGradient(x, y, x - 35, y + 18);
      grad.addColorStop(0, '#FFE066');
      grad.addColorStop(0.5, 'rgba(255, 224, 102, 0.5)');
      grad.addColorStop(1, 'rgba(255, 224, 102, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 35, y + 18);
      ctx.stroke();
      // 头部光点
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.fillStyle = '#FFE066';
      ctx.fillRect(x - 2, y - 2, 5, 5);
      ctx.fillStyle = '#FFFFFF';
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
