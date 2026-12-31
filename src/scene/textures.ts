import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/** Subtle orange-peel powder-coat bump/roughness texture for teal & white sheet metal */
export function createPowderCoatBump(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 108 + Math.floor(Math.random() * 40);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** Fine directional brushed stainless steel texture */
export function createBrushedMetalTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#c8d0d4';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const delta = Math.floor((Math.random() - 0.5) * 28);
    const v = Math.max(150, Math.min(235, 200 + delta));
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/** Ribbed black rubber husker roller bump map */
export function createRubberBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#606060';
  ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 6) {
    ctx.fillStyle = '#9a9a9a';
    ctx.fillRect(x, 0, 3, 128);
  }
  for (let i = 0; i < 1200; i++) {
    const v = 60 + Math.floor(Math.random() * 60);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

/** Corrugated metal mill shed wall texture (matches real workshop backdrop in Photo 2) */
export function createCorrugatedWallTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  for (let x = 0; x < 512; x++) {
    const wave = Math.sin((x / 512) * Math.PI * 2 * 16);
    const v = Math.floor(224 + wave * 18);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    ctx.fillRect(x, 0, 1, 256);
  }
  // Subtle vertical grime variation near floor
  const grime = ctx.createLinearGradient(0, 0, 0, 256);
  grime.addColorStop(0, 'rgba(255,255,255,0.06)');
  grime.addColorStop(0.75, 'rgba(180,188,192,0.08)');
  grime.addColorStop(1, 'rgba(120,130,135,0.22)');
  ctx.fillStyle = grime;
  ctx.fillRect(0, 0, 512, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(6, 1);
  return tex;
}

/** Woven polypropylene grain sack texture */
export function createSackTexture(stripeColor?: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#e7e2d3';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(160,150,125,0.16)' : 'rgba(255,255,255,0.18)';
    ctx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 6) {
    ctx.fillStyle = 'rgba(150,140,115,0.1)';
    ctx.fillRect(x, 0, 2, 256);
  }
  if (stripeColor) {
    ctx.fillStyle = stripeColor;
    ctx.fillRect(0, 110, 256, 22);
    ctx.fillStyle = '#1b5f9c';
    ctx.fillRect(0, 136, 256, 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a high-resolution white-label brushed brass nameplate
 * with stamped specifications, rivets, and authentic industrial framing.
 */
export function createNameplateTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(640, 360);

  // Anodized brass linear gradient
  const grad = ctx.createLinearGradient(0, 0, 640, 360);
  grad.addColorStop(0, '#c7b07a');
  grad.addColorStop(0.32, '#ebdbad');
  grad.addColorStop(0.55, '#d8c28a');
  grad.addColorStop(0.82, '#e8d7a6');
  grad.addColorStop(1, '#b69c64');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 360);

  // Fine brushed brass lines
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  for (let y = 0; y < 360; y += 2) {
    if (Math.random() > 0.45) ctx.fillRect(0, y, 640, 1);
  }

  // Outer etched border
  ctx.strokeStyle = '#2d2618';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 616, 336);
  ctx.strokeStyle = 'rgba(255,250,235,0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, 16, 608, 328);

  // Corner rivets
  const rivets = [
    [28, 28],
    [612, 28],
    [28, 332],
    [612, 332],
  ];
  for (const [rx, ry] of rivets) {
    const rg = ctx.createRadialGradient(rx - 2, ry - 2, 1, rx, ry, 9);
    rg.addColorStop(0, '#e9edf0');
    rg.addColorStop(0.7, '#8d969c');
    rg.addColorStop(1, '#3b4246');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(rx, ry, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top dark pill banner
  ctx.fillStyle = '#15191a';
  ctx.beginPath();
  ctx.roundRect(52, 28, 536, 54, 27);
  ctx.fill();

  ctx.fillStyle = '#f4ebd0';
  ctx.font = '800 32px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AUTOMATIC RICE MILL', 320, 56);

  // Two-column spec grid
  ctx.textAlign = 'left';
  const leftRows = [
    ['MODEL', ': SUPER 1000'],
    ['POWER', ': 24 kW / 33 hp'],
    ['WEIGHT', ': 1350 kg'],
    ['VOLTAGE', ': 380V / 50Hz'],
  ];
  const rightRows = [
    ['CLASS', ': COMBINED'],
    ['CAPACITY', ': 1000 kg/h'],
    ['SHAFT RPM', ': 1360 rpm'],
    ['PHASE', ': 3-PHASE AC'],
  ];

  leftRows.forEach(([k, v], i) => {
    const y = 122 + i * 38;
    ctx.fillStyle = '#2d2618';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText(k, 38, y);
    ctx.fillStyle = '#121516';
    ctx.font = '800 20px ui-monospace, monospace';
    ctx.fillText(v, 134, y);
  });

  rightRows.forEach(([k, v], i) => {
    const y = 122 + i * 38;
    ctx.fillStyle = '#2d2618';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText(k, 344, y);
    ctx.fillStyle = '#121516';
    ctx.font = '800 19px ui-monospace, monospace';
    ctx.fillText(v, 456, y);
  });

  // Lower banner
  ctx.fillStyle = '#15191a';
  ctx.beginPath();
  ctx.roundRect(52, 268, 536, 36, 18);
  ctx.fill();
  ctx.fillStyle = '#ebe0be';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OPERATOR TRAINING DIGITAL TWIN', 320, 287);

  ctx.fillStyle = '#2d2618';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('CLEANER  ·  DESTONER  ·  HUSKER  ·  SEPARATOR  ·  WHITENER', 320, 326);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Yellow Low Flow upward arrow sticker */
export function createLowFlowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(160, 160);
  ctx.fillStyle = '#f6e26d';
  ctx.fillRect(0, 0, 160, 160);
  ctx.strokeStyle = '#332a10';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 152, 152);

  ctx.fillStyle = '#1f1c12';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOW FLOW', 80, 38);

  ctx.fillStyle = '#cf2d20';
  ctx.beginPath();
  ctx.moveTo(80, 52);
  ctx.lineTo(118, 98);
  ctx.lineTo(95, 98);
  ctx.lineTo(95, 144);
  ctx.lineTo(65, 144);
  ctx.lineTo(65, 98);
  ctx.lineTo(42, 98);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Yellow triangular pinch-hazard safety sticker (matches Photo 2 separator & guards!) */
export function createWarningDecalTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(160, 190);
  ctx.fillStyle = '#f9fafb';
  ctx.fillRect(0, 0, 160, 190);
  ctx.strokeStyle = '#d1d5db';
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, 154, 184);

  // Yellow hazard bar
  ctx.fillStyle = '#f5c41f';
  ctx.fillRect(10, 10, 140, 88);

  // Black warning triangle
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.moveTo(80, 20);
  ctx.lineTo(126, 90);
  ctx.lineTo(34, 90);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f5c41f';
  ctx.beginPath();
  ctx.moveTo(80, 31);
  ctx.lineTo(116, 84);
  ctx.lineTo(44, 84);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#18181b';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 80, 77);

  ctx.font = '800 18px system-ui, sans-serif';
  ctx.fillText('CAUTION', 80, 122);
  ctx.fillStyle = '#3f3f46';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('MOVING PARTS', 80, 146);
  ctx.fillText('KEEP CLEAR', 80, 164);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Separator directional red-arrow decal */
export function createDirectionScaleTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 64);
  ctx.fillStyle = '#f3f5f5';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#9eaab0';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 252, 60);

  // Scale ticks
  ctx.fillStyle = '#2d373b';
  for (let x = 28; x < 230; x += 16) {
    ctx.fillRect(x, 42, 2, x % 32 === 0 ? 16 : 9);
  }
  // Red double arrow
  ctx.fillStyle = '#cc2e24';
  ctx.beginPath();
  ctx.moveTo(36, 22);
  ctx.lineTo(56, 12);
  ctx.lineTo(56, 18);
  ctx.lineTo(200, 18);
  ctx.lineTo(200, 12);
  ctx.lineTo(220, 22);
  ctx.lineTo(200, 32);
  ctx.lineTo(200, 26);
  ctx.lineTo(56, 26);
  ctx.lineTo(56, 32);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Clean stamped industrial number decal (1–6) */
export function createNumberDecalTexture(num: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(96, 96);
  ctx.clearRect(0, 0, 96, 96);
  ctx.fillStyle = 'rgba(248,250,250,0.92)';
  ctx.beginPath();
  ctx.roundRect(10, 10, 76, 76, 12);
  ctx.fill();
  ctx.strokeStyle = '#1c2428';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#1c2428';
  ctx.font = '800 54px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), 48, 52);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Realistic concrete workshop slab with expansion lines, fine aggregate & subtle paddy dust */
export function createWorkshopFloorTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#cfd6d9';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 185 + Math.floor(Math.random() * 44);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 3},0.22)`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Subtle slab joints
  ctx.strokeStyle = 'rgba(72, 86, 94, 0.24)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(512, 0);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 512);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  return tex;
}

/** Slotted perforated steel screen texture for whitener chamber */
export function createScreenTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#a8b3b8';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#202628';
  for (let y = 8; y < 128; y += 16) {
    for (let x = 6; x < 256; x += 18) {
      ctx.beginPath();
      ctx.roundRect(x, y, 11, 5, 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

/** Abrasive emery roller grit texture with spiral feed grooves */
export function createEmeryTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#4e5459';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#32373b';
  ctx.lineWidth = 10;
  for (let x = -256; x < 512; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 128, 256);
    ctx.stroke();
  }
  for (let i = 0; i < 4000; i++) {
    const shade = 65 + Math.floor(Math.random() * 120);
    ctx.fillStyle = `rgb(${shade},${shade},${shade + 4})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

/** Paddy grain window view texture for the gravity separator glass windows */
export function createGrainWindowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#9b814e';
  ctx.fillRect(0, 0, 256, 128);
  const colors = ['#d4b264', '#be984c', '#e6cb86', '#9b7438', '#f0e2be'];
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
    const x = Math.random() * 256;
    const y = Math.random() * 128;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((Math.random() - 0.5) * 0.7);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp 7-segment style red LED ammeter canvas texture updater */
export function drawLedMeter(
  canvas: HTMLCanvasElement,
  value: number,
  unit: string,
  color = '#ff3b30'
) {
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#111517';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle glossy bezel frame
  ctx.strokeStyle = '#2d373b';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);

  // Faint unlit ghost digits
  ctx.fillStyle = 'rgba(255,60,50,0.08)';
  ctx.font = 'bold 54px ui-monospace, monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText('88.8', canvas.width - 36, canvas.height / 2 + 2);

  // Glowing live digits
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.fillText(value.toFixed(1), canvas.width - 36, canvas.height / 2 + 2);
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#a0b0b8';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(unit, canvas.width - 30, canvas.height / 2 + 8);
}
