import * as THREE from 'three';

export function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

export function finalizeTex(
  canvas: HTMLCanvasElement,
  maxAniso: number,
  isColor = true,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export interface WoodTextures {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export function createOakWoodTextures(
  maxAniso: number,
  repeatX = 1,
  repeatY = 1
): WoodTextures {
  const size = 512;
  const [colC, colCtx] = makeCanvas(size, size);
  const [bmpC, bmpCtx] = makeCanvas(size, size);
  const rng = createRng(1042);

  colCtx.fillStyle = '#3a2516';
  colCtx.fillRect(0, 0, size, size);
  bmpCtx.fillStyle = '#808080';
  bmpCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const y = rng() * size;
    const h = 1 + rng() * 4.5;
    const shade = rng();
    colCtx.fillStyle =
      shade > 0.55
        ? `rgba(76, 49, 30, ${0.14 + rng() * 0.22})`
        : `rgba(22, 13, 7, ${0.18 + rng() * 0.28})`;
    colCtx.beginPath();
    colCtx.moveTo(0, y);
    const wave = (rng() - 0.5) * 18;
    colCtx.bezierCurveTo(size * 0.33, y + wave, size * 0.66, y - wave, size, y);
    colCtx.lineTo(size, y + h);
    colCtx.bezierCurveTo(size * 0.66, y - wave + h, size * 0.33, y + wave + h, 0, y + h);
    colCtx.closePath();
    colCtx.fill();

    const bv = Math.floor(95 + shade * 65);
    bmpCtx.fillStyle = `rgba(${bv},${bv},${bv},0.32)`;
    bmpCtx.fillRect(0, y, size, h * 0.8);
  }

  for (let k = 0; k < 5; k++) {
    const kx = rng() * size;
    const ky = rng() * size;
    const kr = 14 + rng() * 24;
    const grad = colCtx.createRadialGradient(kx, ky, 2, kx, ky, kr);
    grad.addColorStop(0, 'rgba(18, 10, 6, 0.55)');
    grad.addColorStop(1, 'rgba(18, 10, 6, 0)');
    colCtx.fillStyle = grad;
    colCtx.fillRect(kx - kr, ky - kr, kr * 2, kr * 2);
  }

  for (let p = 0; p < 1800; p++) {
    const px = rng() * size;
    const py = rng() * size;
    colCtx.fillStyle = 'rgba(15, 8, 4, 0.22)';
    colCtx.fillRect(px, py, 3 + rng() * 6, 1);
    bmpCtx.fillStyle = 'rgba(40, 40, 40, 0.35)';
    bmpCtx.fillRect(px, py, 3 + rng() * 6, 1);
  }

  return {
    map: finalizeTex(colC, maxAniso, true, repeatX, repeatY),
    bumpMap: finalizeTex(bmpC, maxAniso, false, repeatX, repeatY),
  };
}

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  metalnessMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export function createHeaderFriezeTextures(maxAniso: number): PbrTextureSet {
  const w = 2048;
  const h = 256;
  const [colC, colCtx] = makeCanvas(w, h);
  const [bmpC, bmpCtx] = makeCanvas(w, h);
  const [metC, metCtx] = makeCanvas(w, h);
  const [rghC, rghCtx] = makeCanvas(w, h);
  const rng = createRng(7711);

  colCtx.fillStyle = '#322013';
  colCtx.fillRect(0, 0, w, h);
  for (let i = 0; i < 180; i++) {
    const y = rng() * h;
    colCtx.fillStyle =
      rng() > 0.5 ? 'rgba(68, 44, 26, 0.22)' : 'rgba(18, 11, 6, 0.25)';
    colCtx.fillRect(0, y, w, 1.5 + rng() * 3);
  }

  const inset = 22;
  const plaqueGrad = colCtx.createLinearGradient(0, inset, 0, h - inset);
  plaqueGrad.addColorStop(0, 'rgba(14, 9, 5, 0.72)');
  plaqueGrad.addColorStop(0.15, 'rgba(42, 27, 16, 0.2)');
  plaqueGrad.addColorStop(0.85, 'rgba(42, 27, 16, 0.15)');
  plaqueGrad.addColorStop(1, 'rgba(18, 11, 6, 0.65)');
  colCtx.fillStyle = plaqueGrad;
  colCtx.fillRect(inset, inset, w - inset * 2, h - inset * 2);

  colCtx.strokeStyle = '#5c3d25';
  colCtx.lineWidth = 4;
  colCtx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
  colCtx.strokeStyle = 'rgba(15, 9, 5, 0.85)';
  colCtx.lineWidth = 3;
  colCtx.strokeRect(inset + 6, inset + 6, w - (inset + 6) * 2, h - (inset + 6) * 2);

  bmpCtx.fillStyle = '#808080';
  bmpCtx.fillRect(0, 0, w, h);
  bmpCtx.strokeStyle = '#353535';
  bmpCtx.lineWidth = 8;
  bmpCtx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);

  metCtx.fillStyle = '#000000';
  metCtx.fillRect(0, 0, w, h);
  rghCtx.fillStyle = '#b8b8b8';
  rghCtx.fillRect(0, 0, w, h);

  const text = 'HISTORY OF THE IEEE EDUCATION SOCIETY';
  const fontStr = '600 84px "Cinzel", Georgia, "Times New Roman", serif';

  colCtx.font = fontStr;
  colCtx.textAlign = 'center';
  colCtx.textBaseline = 'middle';
  colCtx.fillStyle = 'rgba(12, 7, 3, 0.9)';
  colCtx.fillText(text, w / 2, h / 2 + 5);

  const goldGrad = colCtx.createLinearGradient(0, h / 2 - 44, 0, h / 2 + 44);
  goldGrad.addColorStop(0, '#fae19a');
  goldGrad.addColorStop(0.42, '#d8a846');
  goldGrad.addColorStop(0.7, '#b38025');
  goldGrad.addColorStop(1, '#e8bf68');
  colCtx.fillStyle = goldGrad;
  colCtx.fillText(text, w / 2, h / 2 + 1);

  bmpCtx.font = fontStr;
  bmpCtx.textAlign = 'center';
  bmpCtx.textBaseline = 'middle';
  bmpCtx.fillStyle = '#ececec';
  bmpCtx.fillText(text, w / 2, h / 2 + 1);

  metCtx.font = fontStr;
  metCtx.textAlign = 'center';
  metCtx.textBaseline = 'middle';
  metCtx.fillStyle = '#e8e8e8';
  metCtx.fillText(text, w / 2, h / 2 + 1);

  rghCtx.font = fontStr;
  rghCtx.textAlign = 'center';
  rghCtx.textBaseline = 'middle';
  rghCtx.fillStyle = '#484848';
  rghCtx.fillText(text, w / 2, h / 2 + 1);

  return {
    map: finalizeTex(colC, maxAniso, true),
    bumpMap: finalizeTex(bmpC, maxAniso, false),
    metalnessMap: finalizeTex(metC, maxAniso, false),
    roughnessMap: finalizeTex(rghC, maxAniso, false),
  };
}

export function createStoneTextures(
  maxAniso: number,
  repeatX = 2,
  repeatY = 2,
  isFloor = false
): WoodTextures {
  const size = 512;
  const [colC, colCtx] = makeCanvas(size, size);
  const [bmpC, bmpCtx] = makeCanvas(size, size);
  const rng = createRng(isFloor ? 8821 : 4419);

  colCtx.fillStyle = isFloor ? '#1b1917' : '#222423';
  colCtx.fillRect(0, 0, size, size);
  bmpCtx.fillStyle = '#303030';
  bmpCtx.fillRect(0, 0, size, size);

  const rows = isFloor ? 6 : 8;
  const rowH = size / rows;

  for (let r = 0; r < rows; r++) {
    const cols = isFloor ? 4 : 5;
    const offset = (r % 2) * (size / cols / 2);
    for (let c = -1; c <= cols; c++) {
      const x = c * (size / cols) + offset + (rng() - 0.5) * 8;
      const y = r * rowH;
      const bw = size / cols - 5;
      const bh = rowH - 5;

      const baseV = isFloor ? 34 + rng() * 24 : 36 + rng() * 26;
      const warm = isFloor ? 5 : 2;
      colCtx.fillStyle = `rgb(${Math.floor(baseV + warm)}, ${Math.floor(baseV)}, ${Math.floor(baseV - 2)})`;
      colCtx.fillRect(x + 2, y + 2, bw, bh);

      const bShade = Math.floor(125 + rng() * 75);
      bmpCtx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
      bmpCtx.fillRect(x + 2, y + 2, bw, bh);

      if (rng() > 0.55) {
        const mx = x + rng() * bw;
        const my = y + rng() * bh;
        const mr = 12 + rng() * 26;
        const mg = colCtx.createRadialGradient(mx, my, 1, mx, my, mr);
        mg.addColorStop(0, 'rgba(38, 52, 30, 0.34)');
        mg.addColorStop(1, 'rgba(38, 52, 30, 0)');
        colCtx.fillStyle = mg;
        colCtx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
      }
    }
  }

  for (let i = 0; i < 3200; i++) {
    const nx = rng() * size;
    const ny = rng() * size;
    const dark = rng() > 0.5;
    colCtx.fillStyle = dark ? 'rgba(0,0,0,0.2)' : 'rgba(255,245,230,0.06)';
    colCtx.fillRect(nx, ny, 2 + rng() * 3, 2 + rng() * 3);
    bmpCtx.fillStyle = dark ? 'rgba(40,40,40,0.35)' : 'rgba(215,215,215,0.22)';
    bmpCtx.fillRect(nx, ny, 2, 2);
  }

  return {
    map: finalizeTex(colC, maxAniso, true, repeatX, repeatY),
    bumpMap: finalizeTex(bmpC, maxAniso, false, repeatX, repeatY),
  };
}

export function createPagesTextures(maxAniso: number): WoodTextures {
  const w = 256;
  const h = 512;
  const [colC, colCtx] = makeCanvas(w, h);
  const [bmpC, bmpCtx] = makeCanvas(w, h);
  const rng = createRng(5192);

  const grad = colCtx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#b9a786');
  grad.addColorStop(0.18, '#ded1b4');
  grad.addColorStop(0.85, '#d8c9a8');
  grad.addColorStop(1, '#a99776');
  colCtx.fillStyle = grad;
  colCtx.fillRect(0, 0, w, h);

  bmpCtx.fillStyle = '#888888';
  bmpCtx.fillRect(0, 0, w, h);

  for (let x = 2; x < w; x += 2) {
    const v = rng();
    colCtx.fillStyle =
      v > 0.5 ? `rgba(110, 92, 66, ${0.12 + rng() * 0.16})` : 'rgba(252, 245, 228, 0.16)';
    colCtx.fillRect(x, 0, 1, h);

    const b = v > 0.5 ? 65 : 185;
    bmpCtx.fillStyle = `rgb(${b},${b},${b})`;
    bmpCtx.fillRect(x, 0, 1, h);
  }

  return {
    map: finalizeTex(colC, maxAniso, true),
    bumpMap: finalizeTex(bmpC, maxAniso, false),
  };
}

function paintLeatherBase(
  colCtx: CanvasRenderingContext2D,
  bmpCtx: CanvasRenderingContext2D,
  rghCtx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseHex: string,
  seed: number
) {
  const rng = createRng(seed);
  colCtx.fillStyle = baseHex;
  colCtx.fillRect(0, 0, w, h);

  const vig = colCtx.createRadialGradient(
    w * 0.5,
    h * 0.5,
    w * 0.15,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.72
  );
  vig.addColorStop(0, 'rgba(255, 235, 210, 0.08)');
  vig.addColorStop(0.65, 'rgba(0, 0, 0, 0.05)');
  vig.addColorStop(1, 'rgba(0, 0, 0, 0.48)');
  colCtx.fillStyle = vig;
  colCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 65; i++) {
    const mx = rng() * w;
    const my = rng() * h;
    const mr = 30 + rng() * 90;
    const g = colCtx.createRadialGradient(mx, my, 2, mx, my, mr);
    g.addColorStop(0, rng() > 0.5 ? 'rgba(255,240,220,0.06)' : 'rgba(0,0,0,0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    colCtx.fillStyle = g;
    colCtx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
  }

  bmpCtx.fillStyle = '#808080';
  bmpCtx.fillRect(0, 0, w, h);
  rghCtx.fillStyle = '#989898';
  rghCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 9500; i++) {
    const gx = rng() * w;
    const gy = rng() * h;
    const r = 1.1 + rng() * 2.1;
    const bright = rng() > 0.45;
    colCtx.fillStyle = bright ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
    colCtx.beginPath();
    colCtx.arc(gx, gy, r, 0, Math.PI * 2);
    colCtx.fill();

    const bv = bright ? 165 : 85;
    bmpCtx.fillStyle = `rgba(${bv},${bv},${bv},0.45)`;
    bmpCtx.beginPath();
    bmpCtx.arc(gx, gy, r, 0, Math.PI * 2);
    bmpCtx.fill();
  }
}

function drawCornerFiligree(
  ctx: CanvasRenderingContext2D,
  size: number,
  isMask = false,
  maskColor = '#ffffff'
) {
  const drawSingleCorner = () => {
    ctx.save();
    ctx.translate(34, 34);
    if (isMask) {
      ctx.strokeStyle = maskColor;
      ctx.fillStyle = maskColor;
    } else {
      const g = ctx.createLinearGradient(0, 0, 140, 140);
      g.addColorStop(0, '#fae095');
      g.addColorStop(0.5, '#d19e3c');
      g.addColorStop(1, '#9a6c1d');
      ctx.strokeStyle = g;
      ctx.fillStyle = g;
    }

    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 132);
    ctx.lineTo(0, 0);
    ctx.lineTo(132, 0);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, 108);
    ctx.lineTo(14, 14);
    ctx.lineTo(108, 14);
    ctx.stroke();

    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.quadraticCurveTo(48, 42, 74, 74);
    ctx.stroke();

    const drawCurl = (sx: number, sy: number, rot: number, scale: number) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(22, -18, 42, 8, 28, 26);
      ctx.bezierCurveTo(18, 36, 4, 24, 14, 14);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(14, 15, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawCurl(22, 18, 0.15, 1.0);
    drawCurl(18, 22, Math.PI / 2 - 0.15, -1.0);
    drawCurl(52, 22, 0.35, 0.78);
    drawCurl(22, 52, Math.PI / 2 - 0.35, -0.78);

    for (const [dx, dy, rad] of [
      [28, 28, 5],
      [46, 46, 4],
      [74, 74, 4.5],
      [92, 16, 3],
      [16, 92, 3],
    ]) {
      ctx.beginPath();
      ctx.arc(dx, dy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  drawSingleCorner();
  ctx.save();
  ctx.translate(size, 0);
  ctx.scale(-1, 1);
  drawSingleCorner();
  ctx.restore();
  ctx.save();
  ctx.translate(0, size);
  ctx.scale(1, -1);
  drawSingleCorner();
  ctx.restore();
  ctx.save();
  ctx.translate(size, size);
  ctx.scale(-1, -1);
  drawSingleCorner();
  ctx.restore();
}

function drawCoverCenterEmboss(
  colCtx: CanvasRenderingContext2D,
  bmpCtx: CanvasRenderingContext2D,
  metCtx: CanvasRenderingContext2D,
  rghCtx: CanvasRenderingContext2D,
  w: number,
  h: number,
  yearText: string
) {
  const cx = w * 0.5;
  const cy = h * 0.49;

  const goldGrad = colCtx.createLinearGradient(0, cy - 115, 0, cy + 115);
  goldGrad.addColorStop(0, '#ffe985');
  goldGrad.addColorStop(0.28, '#ffd700');
  goldGrad.addColorStop(0.55, '#f5c84c');
  goldGrad.addColorStop(0.82, '#ffdf66');
  goldGrad.addColorStop(1, '#c89220');

  // Ornamental central diamond & hairline framing around the year
  const drawFraming = (
    ctx: CanvasRenderingContext2D,
    strokeStyle: string | CanvasGradient,
    fillStyle: string | CanvasGradient,
    lineWidth = 3.5,
    withShadow = false
  ) => {
    ctx.save();
    ctx.strokeStyle = strokeStyle;
    ctx.fillStyle = fillStyle;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    if (withShadow) {
      ctx.shadowBlur = 8;
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowOffsetY = 3;
    }

    for (const dy of [-122, 122]) {
      const ly = cy + dy;
      ctx.beginPath();
      ctx.moveTo(cx - 178, ly);
      ctx.lineTo(cx - 28, ly);
      ctx.moveTo(cx + 28, ly);
      ctx.lineTo(cx + 178, ly);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, ly - 14);
      ctx.lineTo(cx + 16, ly);
      ctx.lineTo(cx, ly + 14);
      ctx.lineTo(cx - 16, ly);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, ly, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  drawFraming(colCtx, '#0B0908', '#0B0908', 6.5, true);
  drawFraming(colCtx, goldGrad, goldGrad, 3.5, false);
  drawFraming(bmpCtx, '#424242', '#424242', 6.5, false);
  drawFraming(bmpCtx, '#efefef', '#efefef', 3.5, false);
  drawFraming(metCtx, '#000000', '#000000', 6.5, false);
  drawFraming(metCtx, '#e2e2e2', '#e2e2e2', 3.5, false);
  drawFraming(rghCtx, '#d4d4d4', '#d4d4d4', 6.5, false);
  drawFraming(rghCtx, '#5e5e5e', '#5e5e5e', 3.5, false);

  // High-Contrast Outlined Embossed Metallic Gold Year
  const yearFont = '800 156px "Cinzel", Georgia, "Times New Roman", serif';
  const drawYearOutlined = (
    ctx: CanvasRenderingContext2D,
    strokeColor: string,
    fillStyle: string | CanvasGradient,
    strokeWidth: number,
    withShadow: boolean
  ) => {
    ctx.save();
    ctx.font = yearFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    if (withShadow) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 4;
    }
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.strokeText(yearText, cx, cy);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = fillStyle;
    ctx.fillText(yearText, cx, cy);
    ctx.restore();
  };

  drawYearOutlined(colCtx, '#0B0908', goldGrad, 8.5, true);
  drawYearOutlined(bmpCtx, '#343434', '#f8f8f8', 8.5, false);
  drawYearOutlined(metCtx, '#000000', '#e8e8e8', 8.5, false);
  drawYearOutlined(rghCtx, '#d6d6d6', '#5e5e5e', 8.5, false);

  // Crisp outlined subtitle beneath lower flourish
  const subFont = '700 24px "Cinzel", Georgia, "Times New Roman", serif';
  const drawSubOutlined = (
    ctx: CanvasRenderingContext2D,
    strokeColor: string,
    fillStyle: string | CanvasGradient,
    strokeWidth: number,
    withShadow: boolean
  ) => {
    ctx.save();
    ctx.font = subFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    if (withShadow) {
      ctx.shadowBlur = 8;
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowOffsetY = 2;
    }
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.strokeText('IEEE EDUCATION SOCIETY', cx, cy + 166);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = fillStyle;
    ctx.fillText('IEEE EDUCATION SOCIETY', cx, cy + 166);
    ctx.restore();
  };

  drawSubOutlined(colCtx, '#0B0908', goldGrad, 4.5, true);
  drawSubOutlined(bmpCtx, '#3c3c3c', '#e8e8e8', 4.5, false);
  drawSubOutlined(metCtx, '#000000', '#dcdcdc', 4.5, false);
  drawSubOutlined(rghCtx, '#d4d4d4', '#626262', 4.5, false);
}

export function createBookCoverTextures(
  maxAniso: number,
  colorHex: string,
  seed: number,
  yearText?: string
): PbrTextureSet {
  const w = 768;
  const h = 1024;
  const [colC, colCtx] = makeCanvas(w, h);
  const [bmpC, bmpCtx] = makeCanvas(w, h);
  const [metC, metCtx] = makeCanvas(w, h);
  const [rghC, rghCtx] = makeCanvas(w, h);

  paintLeatherBase(colCtx, bmpCtx, rghCtx, w, h, colorHex, seed);
  metCtx.fillStyle = '#000000';
  metCtx.fillRect(0, 0, w, h);

  const pad = 74;
  colCtx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
  colCtx.lineWidth = 10;
  colCtx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  colCtx.strokeStyle = 'rgba(255, 240, 210, 0.08)';
  colCtx.lineWidth = 3;
  colCtx.strokeRect(pad + 10, pad + 10, w - (pad + 10) * 2, h - (pad + 10) * 2);

  bmpCtx.strokeStyle = '#353535';
  bmpCtx.lineWidth = 10;
  bmpCtx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  const gPad = 42;
  const goldLineGrad = colCtx.createLinearGradient(0, 0, w, h);
  goldLineGrad.addColorStop(0, '#f5d787');
  goldLineGrad.addColorStop(0.5, '#c59233');
  goldLineGrad.addColorStop(1, '#e7be63');
  colCtx.strokeStyle = goldLineGrad;
  colCtx.lineWidth = 2.5;
  colCtx.strokeRect(gPad, gPad, w - gPad * 2, h - gPad * 2);

  metCtx.strokeStyle = '#d8d8d8';
  metCtx.lineWidth = 2.5;
  metCtx.strokeRect(gPad, gPad, w - gPad * 2, h - gPad * 2);

  const drawScaledFiligree = (
    ctx: CanvasRenderingContext2D,
    isMask: boolean,
    maskColor?: string
  ) => {
    ctx.save();
    ctx.scale(w / 768, h / 768);
    drawCornerFiligree(ctx, 768, isMask, maskColor);
    ctx.restore();
  };

  drawScaledFiligree(colCtx, false);
  drawScaledFiligree(bmpCtx, true, '#efefef');
  drawScaledFiligree(metCtx, true, '#ececec');
  drawScaledFiligree(rghCtx, true, '#3c3c3c');

  if (yearText) {
    drawCoverCenterEmboss(colCtx, bmpCtx, metCtx, rghCtx, w, h, yearText);
  }

  return {
    map: finalizeTex(colC, maxAniso, true),
    bumpMap: finalizeTex(bmpC, maxAniso, false),
    metalnessMap: finalizeTex(metC, maxAniso, false),
    roughnessMap: finalizeTex(rghC, maxAniso, false),
  };
}

export function createBookSpineTextures(
  maxAniso: number,
  yearText: string,
  colorHex: string,
  seed: number
): PbrTextureSet {
  const w = 512;
  const h = 1024;
  const [colC, colCtx] = makeCanvas(w, h);
  const [bmpC, bmpCtx] = makeCanvas(w, h);
  const [metC, metCtx] = makeCanvas(w, h);
  const [rghC, rghCtx] = makeCanvas(w, h);

  paintLeatherBase(colCtx, bmpCtx, rghCtx, w, h, colorHex, seed + 55);
  metCtx.fillStyle = '#000000';
  metCtx.fillRect(0, 0, w, h);

  const sideShade = colCtx.createLinearGradient(0, 0, w, 0);
  sideShade.addColorStop(0, 'rgba(0,0,0,0.42)');
  sideShade.addColorStop(0.18, 'rgba(0,0,0,0)');
  sideShade.addColorStop(0.5, 'rgba(255,245,220,0.06)');
  sideShade.addColorStop(0.82, 'rgba(0,0,0,0)');
  sideShade.addColorStop(1, 'rgba(0,0,0,0.42)');
  colCtx.fillStyle = sideShade;
  colCtx.fillRect(0, 0, w, h);

  const goldGrad = colCtx.createLinearGradient(0, 0, w, 0);
  goldGrad.addColorStop(0, '#c89220');
  goldGrad.addColorStop(0.28, '#ffe77a');
  goldGrad.addColorStop(0.5, '#f5c84c');
  goldGrad.addColorStop(0.72, '#ffd700');
  goldGrad.addColorStop(1, '#c89220');

  const drawSpineBand = (yPos: number, thickness = 6) => {
    colCtx.fillStyle = '#0B0908';
    colCtx.fillRect(26, yPos - 2, w - 52, thickness + 4);
    colCtx.fillStyle = goldGrad;
    colCtx.fillRect(28, yPos, w - 56, thickness);
    bmpCtx.fillStyle = '#e8e8e8';
    bmpCtx.fillRect(28, yPos, w - 56, thickness);
    metCtx.fillStyle = '#e0e0e0';
    metCtx.fillRect(28, yPos, w - 56, thickness);
    rghCtx.fillStyle = '#5e5e5e';
    rghCtx.fillRect(28, yPos, w - 56, thickness);
  };

  for (const y of [44, 62, 168, 184, 290, 304, 770, 784, 946, 964]) {
    drawSpineBand(y, 5);
  }

  const drawCompartmentOrnament = (cy: number) => {
    const targets: Array<{
      ctx: CanvasRenderingContext2D;
      stroke: string | CanvasGradient;
      fill: string | CanvasGradient;
      outline?: string;
    }> = [
      { ctx: colCtx, stroke: goldGrad, fill: goldGrad, outline: '#0B0908' },
      { ctx: bmpCtx, stroke: '#ececec', fill: '#ececec', outline: '#363636' },
      { ctx: metCtx, stroke: '#e2e2e2', fill: '#e2e2e2', outline: '#000000' },
      { ctx: rghCtx, stroke: '#5e5e5e', fill: '#5e5e5e', outline: '#d4d4d4' },
    ];
    for (const { ctx, stroke, fill, outline } of targets) {
      ctx.save();
      ctx.translate(w / 2, cy);
      ctx.lineJoin = 'round';
      if (outline) {
        ctx.strokeStyle = outline;
        ctx.fillStyle = outline;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.lineTo(18, 0);
        ctx.lineTo(0, 24);
        ctx.lineTo(-18, 0);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(18, 0);
      ctx.lineTo(0, 24);
      ctx.lineTo(-18, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };
  drawCompartmentOrnament(236);
  drawCompartmentOrnament(865);

  const spineFont = '800 132px "Cinzel", Georgia, "Times New Roman", serif';
  const drawYear = (
    ctx: CanvasRenderingContext2D,
    strokeColor: string,
    fillStyle: string | CanvasGradient,
    strokeWidth: number,
    withShadow: boolean
  ) => {
    ctx.save();
    ctx.translate(w / 2, h * 0.525);
    ctx.rotate(Math.PI / 2);
    ctx.font = spineFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    if (withShadow) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 4;
    }
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.strokeText(yearText, 0, 0);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = fillStyle;
    ctx.fillText(yearText, 0, 0);
    ctx.restore();
  };

  drawYear(colCtx, '#0B0908', goldGrad, 8, true);
  drawYear(bmpCtx, '#343434', '#f6f6f6', 8, false);
  drawYear(metCtx, '#000000', '#e6e6e6', 8, false);
  drawYear(rghCtx, '#d6d6d6', '#5e5e5e', 8, false);

  return {
    map: finalizeTex(colC, maxAniso, true),
    bumpMap: finalizeTex(bmpC, maxAniso, false),
    metalnessMap: finalizeTex(metC, maxAniso, false),
    roughnessMap: finalizeTex(rghC, maxAniso, false),
  };
}

export function createEndpaperTexture(maxAniso: number): THREE.CanvasTexture {
  const w = 512;
  const h = 768;
  const [c, ctx] = makeCanvas(w, h);
  const rng = createRng(6201);

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, h * 0.65);
  bg.addColorStop(0, '#f3e5c3');
  bg.addColorStop(0.7, '#d9c293');
  bg.addColorStop(1, '#ab8f5d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle classic marbled swirls
  for (let i = 0; i < 45; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 30 + rng() * 90;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(130, 92, 42, 0.14)');
    g.addColorStop(1, 'rgba(130, 92, 42, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  ctx.strokeStyle = '#9b742c';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  return finalizeTex(c, maxAniso, true);
}

export function createInnerGlowingPageTexture(
  maxAniso: number,
  yearText: string,
  title: string
): THREE.CanvasTexture {
  const w = 512;
  const h = 768;
  const [c, ctx] = makeCanvas(w, h);

  // Warm parchment illuminated from within
  const bg = ctx.createRadialGradient(w * 0.45, h * 0.48, 25, w * 0.5, h * 0.5, h * 0.65);
  bg.addColorStop(0, '#fff9e6');
  bg.addColorStop(0.5, '#fae6b0');
  bg.addColorStop(1, '#d8b66f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Spine crease shadow on left edge
  const crease = ctx.createLinearGradient(0, 0, 56, 0);
  crease.addColorStop(0, 'rgba(72, 44, 14, 0.48)');
  crease.addColorStop(1, 'rgba(72, 44, 14, 0)');
  ctx.fillStyle = crease;
  ctx.fillRect(0, 0, 56, h);

  // Ornamental gold page border
  ctx.strokeStyle = '#b4822c';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h - 72);
  ctx.strokeStyle = 'rgba(180, 130, 44, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  // Centered classical chapter title
  ctx.fillStyle = '#5a3a14';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 20px "Cinzel", Georgia, serif';
  ctx.fillText('IEEE EDUCATION SOCIETY', w * 0.52, h * 0.34);

  ctx.font = '700 72px "Cinzel", Georgia, serif';
  ctx.fillStyle = '#8b5e18';
  ctx.fillText(yearText, w * 0.52, h * 0.46);

  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#6c481c';
  ctx.fillText(title, w * 0.52, h * 0.56);

  // Decorative manuscript lines below
  ctx.strokeStyle = 'rgba(139, 94, 24, 0.32)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const ly = h * 0.65 + i * 24;
    ctx.beginPath();
    ctx.moveTo(96, ly);
    ctx.lineTo(w - 76, ly);
    ctx.stroke();
  }

  return finalizeTex(c, maxAniso, true);
}

export function createDustSpriteTexture(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 64);
  const dg = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  dg.addColorStop(0, 'rgba(255, 240, 200, 1)');
  dg.addColorStop(0.35, 'rgba(255, 224, 160, 0.55)');
  dg.addColorStop(1, 'rgba(255, 224, 160, 0)');
  ctx.fillStyle = dg;
  ctx.fillRect(0, 0, 64, 64);
  return finalizeTex(c, maxAniso, true);
}

export function createSparkleSpriteTexture(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const cx = 64;
  const cy = 64;

  // Soft radial golden core
  const rad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60);
  rad.addColorStop(0, 'rgba(255, 252, 230, 1)');
  rad.addColorStop(0.22, 'rgba(255, 223, 130, 0.9)');
  rad.addColorStop(0.55, 'rgba(245, 178, 56, 0.35)');
  rad.addColorStop(1, 'rgba(245, 178, 56, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 128, 128);

  // Subtle 4-point star glint
  ctx.fillStyle = 'rgba(255, 250, 225, 0.88)';
  ctx.beginPath();
  ctx.moveTo(cx, 12);
  ctx.quadraticCurveTo(cx + 5, cy - 5, 116, cy);
  ctx.quadraticCurveTo(cx + 5, cy + 5, cx, 116);
  ctx.quadraticCurveTo(cx - 5, cy + 5, 12, cy);
  ctx.quadraticCurveTo(cx - 5, cy - 5, cx, 12);
  ctx.closePath();
  ctx.fill();

  return finalizeTex(c, maxAniso, true);
}

export interface BotanicalTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export function createIvyLeafTextures(maxAniso: number): BotanicalTextureSet {
  const size = 512;
  const [colC, colCtx] = makeCanvas(size, size);
  const [bmpC, bmpCtx] = makeCanvas(size, size);
  const [rghC, rghCtx] = makeCanvas(size, size);
  const rng = createRng(6021);

  colCtx.clearRect(0, 0, size, size);
  bmpCtx.fillStyle = '#7c7c7c';
  bmpCtx.fillRect(0, 0, size, size);
  rghCtx.fillStyle = '#707070';
  rghCtx.fillRect(0, 0, size, size);

  // UV y=0 is bottom (petiole base at y=476), y=1 is top (apex at y=28)
  const traceIvySilhouette = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    ctx.moveTo(256, 476); // stem base
    ctx.lineTo(246, 440);
    // Left cordate base & lower lobe
    ctx.bezierCurveTo(186, 456, 98, 424, 92, 344);
    ctx.bezierCurveTo(88, 300, 120, 276, 86, 252);
    // Left major lateral lobe
    ctx.bezierCurveTo(50, 224, 52, 184, 114, 174);
    ctx.bezierCurveTo(148, 168, 176, 152, 188, 126);
    // Upper left shoulder & central apex
    ctx.bezierCurveTo(198, 86, 232, 46, 256, 24);
    // Mirror to right side
    ctx.bezierCurveTo(280, 46, 314, 86, 324, 126);
    ctx.bezierCurveTo(336, 152, 364, 168, 398, 174);
    ctx.bezierCurveTo(460, 184, 462, 224, 426, 252);
    ctx.bezierCurveTo(392, 276, 424, 300, 420, 344);
    ctx.bezierCurveTo(414, 424, 326, 456, 266, 440);
    ctx.lineTo(256, 476);
    ctx.closePath();
  };

  // Color pass (clipped to silhouette)
  colCtx.save();
  traceIvySilhouette(colCtx);
  colCtx.clip();

  const leafGrad = colCtx.createRadialGradient(256, 275, 24, 256, 245, 250);
  leafGrad.addColorStop(0, '#5a7e46');
  leafGrad.addColorStop(0.45, '#426634');
  leafGrad.addColorStop(0.85, '#2b4a22');
  leafGrad.addColorStop(1, '#1d3616');
  colCtx.fillStyle = leafGrad;
  colCtx.fillRect(0, 0, size, size);

  // Subtle organic chlorophyll mottling
  for (let i = 0; i < 42; i++) {
    const mx = 75 + rng() * 362;
    const my = 45 + rng() * 400;
    const mr = 16 + rng() * 52;
    const mg = colCtx.createRadialGradient(mx, my, 2, mx, my, mr);
    mg.addColorStop(
      0,
      rng() > 0.5 ? 'rgba(130, 165, 92, 0.16)' : 'rgba(16, 34, 14, 0.24)'
    );
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    colCtx.fillStyle = mg;
    colCtx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
  }

  // Palmate veins (5 primary + branching lateral veins)
  const veinPaths: Array<[number, number, number, number, number, number, number]> = [
    [256, 448, 256, 240, 256, 36, 5.5], // central midrib
    [256, 412, 178, 286, 86, 200, 4.2], // left upper lobe vein
    [256, 412, 334, 286, 426, 200, 4.2], // right upper lobe vein
    [256, 426, 174, 400, 112, 348, 3.6], // left lower lobe vein
    [256, 426, 338, 400, 400, 348, 3.6], // right lower lobe vein
  ];

  const drawVeins = (
    ctx: CanvasRenderingContext2D,
    primaryColor: string,
    secondaryColor: string
  ) => {
    ctx.lineCap = 'round';
    for (const [x0, y0, cx, cy, x1, y1, lw] of veinPaths) {
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();
    }
    // Fine secondary lateral branches along midrib
    ctx.strokeStyle = secondaryColor;
    ctx.lineWidth = 2.1;
    for (let s = 0; s < 5; s++) {
      const t = 0.28 + s * 0.13;
      const py = 430 - t * 360;
      const reach = (1 - t * 0.72) * 86;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(256, py);
        ctx.quadraticCurveTo(256 + dir * reach * 0.55, py - 18, 256 + dir * reach, py - 38);
        ctx.stroke();
      }
    }
  };

  drawVeins(colCtx, 'rgba(182, 208, 134, 0.72)', 'rgba(164, 192, 120, 0.45)');
  colCtx.restore();

  // Crisp botanical border edge
  colCtx.save();
  traceIvySilhouette(colCtx);
  colCtx.strokeStyle = 'rgba(20, 38, 14, 0.85)';
  colCtx.lineWidth = 4;
  colCtx.stroke();
  colCtx.restore();

  // Bump & waxy cuticle roughness maps
  drawVeins(bmpCtx, '#d6d6d6', '#b0b0b0');
  drawVeins(rghCtx, '#989898', '#8c8c8c');

  return {
    map: finalizeTex(colC, maxAniso, true),
    bumpMap: finalizeTex(bmpC, maxAniso, false),
    roughnessMap: finalizeTex(rghC, maxAniso, false),
  };
}

export function createFernFrondTextures(maxAniso: number): BotanicalTextureSet {
  const size = 512;
  const [colC, colCtx] = makeCanvas(size, size);
  const [bmpC, bmpCtx] = makeCanvas(size, size);
  const [rghC, rghCtx] = makeCanvas(size, size);

  colCtx.clearRect(0, 0, size, size);
  bmpCtx.fillStyle = '#747474';
  bmpCtx.fillRect(0, 0, size, size);
  rghCtx.fillStyle = '#7a7a7a';
  rghCtx.fillRect(0, 0, size, size);

  const cx = 256;
  const baseY = 492;
  const tipY = 20;

  // Draw central rachis stem
  const drawRachis = (ctx: CanvasRenderingContext2D, color: string, width: number) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + 4, 260, cx, tipY + 12);
    ctx.stroke();
    ctx.restore();
  };

  // Paint 15 pairs of serrated fern pinnae tapering cleanly from lower-mid to tip
  const pinnaPairs = 15;
  for (let i = 0; i < pinnaPairs; i++) {
    const t = i / (pinnaPairs - 1); // 0 = base, 1 = apex
    const py = 445 - t * 404;
    const envelope = Math.sin(Math.pow(t, 0.65) * Math.PI * 0.92) * (1 - t * 0.42);
    const pinnaLen = 36 + envelope * 168;
    const pinnaW = 14 + (1 - t) * 14;

    for (const dir of [-1, 1]) {
      const tipX = cx + dir * pinnaLen;
      const tipPY = py - 24 - (1 - t) * 14;

      const tracePinna = (ctx: CanvasRenderingContext2D) => {
        ctx.beginPath();
        ctx.moveTo(cx + dir * 3, py + pinnaW * 0.34);
        // Serrated lower margin with gentle scalloped teeth
        const lobes = 5;
        for (let l = 1; l <= lobes; l++) {
          const lt = l / lobes;
          const lx = cx + dir * pinnaLen * lt;
          const ly = py + (tipPY - py) * lt + pinnaW * 0.38 * (1 - lt * 0.85);
          ctx.lineTo(lx - dir * 4, ly + 3.2);
          ctx.lineTo(lx, ly);
        }
        ctx.lineTo(tipX, tipPY);
        // Serrated upper margin returning to rachis
        for (let l = lobes; l >= 1; l--) {
          const lt = l / lobes;
          const lx = cx + dir * pinnaLen * lt;
          const ly = py + (tipPY - py) * lt - pinnaW * 0.42 * (1 - lt * 0.82);
          ctx.lineTo(lx, ly);
          ctx.lineTo(lx - dir * 4, ly - 3.0);
        }
        ctx.lineTo(cx + dir * 3, py - pinnaW * 0.34);
        ctx.closePath();
      };

      colCtx.save();
      tracePinna(colCtx);
      const pg = colCtx.createLinearGradient(cx, py, tipX, tipPY);
      pg.addColorStop(0, '#2a4a21');
      pg.addColorStop(0.55, '#3b642c');
      pg.addColorStop(1, '#4c7938');
      colCtx.fillStyle = pg;
      colCtx.fill();
      colCtx.strokeStyle = 'rgba(18, 36, 14, 0.72)';
      colCtx.lineWidth = 2;
      colCtx.stroke();

      // Fine central pinna vein
      colCtx.strokeStyle = 'rgba(150, 185, 110, 0.48)';
      colCtx.lineWidth = 1.6;
      colCtx.beginPath();
      colCtx.moveTo(cx + dir * 3, py);
      colCtx.lineTo(tipX - dir * 6, tipPY + 2);
      colCtx.stroke();
      colCtx.restore();

      bmpCtx.save();
      tracePinna(bmpCtx);
      bmpCtx.fillStyle = '#b4b4b4';
      bmpCtx.fill();
      bmpCtx.strokeStyle = '#dcdcdc';
      bmpCtx.lineWidth = 1.8;
      bmpCtx.beginPath();
      bmpCtx.moveTo(cx + dir * 3, py);
      bmpCtx.lineTo(tipX - dir * 6, tipPY + 2);
      bmpCtx.stroke();
      bmpCtx.restore();

      rghCtx.save();
      tracePinna(rghCtx);
      rghCtx.fillStyle = '#6c6c6c';
      rghCtx.fill();
      rghCtx.restore();
    }
  }

  // Terminal apex leaflet
  colCtx.save();
  colCtx.beginPath();
  colCtx.moveTo(cx - 12, 46);
  colCtx.quadraticCurveTo(cx, 10, cx + 12, 46);
  colCtx.closePath();
  colCtx.fillStyle = '#4c7938';
  colCtx.fill();
  colCtx.restore();

  drawRachis(colCtx, '#354f23', 6);
  drawRachis(bmpCtx, '#e8e8e8', 6);
  drawRachis(rghCtx, '#989898', 6);

  return {
    map: finalizeTex(colC, maxAniso, true),
    bumpMap: finalizeTex(bmpC, maxAniso, false),
    roughnessMap: finalizeTex(rghC, maxAniso, false),
  };
}

export function createWoodlandPetalTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const [c, ctx] = makeCanvas(size, size);

  ctx.clearRect(0, 0, size, size);

  // Obovate rounded woodland petal silhouette (base at y=246, apex at y=16)
  const tracePetal = () => {
    ctx.beginPath();
    ctx.moveTo(128, 248);
    ctx.bezierCurveTo(90, 224, 34, 148, 38, 86);
    ctx.bezierCurveTo(42, 30, 86, 14, 128, 14);
    ctx.bezierCurveTo(170, 14, 214, 30, 218, 86);
    ctx.bezierCurveTo(222, 148, 166, 224, 128, 248);
    ctx.closePath();
  };

  ctx.save();
  tracePetal();
  ctx.clip();

  // Warm soft-cream base transitioning to luminous ivory-white tip
  const grad = ctx.createLinearGradient(0, 246, 0, 16);
  grad.addColorStop(0, '#e3d1a2');
  grad.addColorStop(0.24, '#f5ecd3');
  grad.addColorStop(0.62, '#fdfaf0');
  grad.addColorStop(1, '#fffef9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Delicate petal veining radiating from base
  ctx.strokeStyle = 'rgba(184, 162, 118, 0.34)';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  for (const dx of [-52, -26, 0, 26, 52]) {
    ctx.beginPath();
    ctx.moveTo(128 + dx * 0.14, 240);
    ctx.quadraticCurveTo(128 + dx * 0.68, 132, 128 + dx, 42 + Math.abs(dx) * 0.35);
    ctx.stroke();
  }

  // Subtle shaded petal rim
  tracePetal();
  ctx.strokeStyle = 'rgba(196, 182, 148, 0.52)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  return finalizeTex(c, maxAniso, true);
}
