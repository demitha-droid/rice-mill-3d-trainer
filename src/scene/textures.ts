import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/**
 * Generates a white-label brass industrial nameplate matching the layout & style
 * of the 1000 kg/h combined rice mill plate without any distributor branding.
 */
export function createNameplateTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 300);

  // Brushed brass plate background
  const grad = ctx.createLinearGradient(0, 0, 512, 300);
  grad.addColorStop(0, '#d8c594');
  grad.addColorStop(0.45, '#e8d8ad');
  grad.addColorStop(1, '#c3ac74');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 300);

  // Fine horizontal brush lines
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let y = 0; y < 300; y += 3) {
    ctx.fillRect(0, y, 512, 1);
  }

  // Border frame & rivets
  ctx.strokeStyle = '#3b3322';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 280);

  const rivets = [
    [22, 22],
    [490, 22],
    [22, 278],
    [490, 278],
  ];
  for (const [rx, ry] of rivets) {
    ctx.fillStyle = '#aeb6ba';
    ctx.beginPath();
    ctx.arc(rx, ry, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#535b5f';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Top dark pill banner
  ctx.fillStyle = '#181c1d';
  ctx.beginPath();
  ctx.roundRect(42, 26, 428, 44, 22);
  ctx.fill();

  ctx.fillStyle = '#f2e8cc';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AUTOMATIC RICE MILL', 256, 49);

  // Technical spec rows
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1e2224';
  ctx.font = 'bold 19px ui-monospace, monospace';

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
    const y = 102 + i * 32;
    ctx.fillStyle = '#3b3322';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(k, 32, y);
    ctx.fillStyle = '#15191a';
    ctx.font = 'bold 17px ui-monospace, monospace';
    ctx.fillText(v, 114, y);
  });

  rightRows.forEach(([k, v], i) => {
    const y = 102 + i * 32;
    ctx.fillStyle = '#3b3322';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(k, 276, y);
    ctx.fillStyle = '#15191a';
    ctx.font = 'bold 16px ui-monospace, monospace';
    ctx.fillText(v, 368, y);
  });

  // Divider bar
  ctx.fillStyle = '#181c1d';
  ctx.beginPath();
  ctx.roundRect(42, 224, 428, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#e9dcba';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OPERATOR TRAINING DIGITAL TWIN', 256, 239);

  ctx.fillStyle = '#332d1f';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('CLEANER · DESTONER · HUSKER · SEPARATOR · WHITENER', 256, 272);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Yellow Low Flow upward arrow sticker */
export function createLowFlowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(160, 160);
  ctx.fillStyle = '#f8e678';
  ctx.fillRect(0, 0, 160, 160);
  ctx.strokeStyle = '#332a10';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 152, 152);

  ctx.fillStyle = '#1f1c12';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOW FLOW', 80, 42);

  // Red upward arrow
  ctx.fillStyle = '#d43225';
  ctx.beginPath();
  ctx.moveTo(80, 58);
  ctx.lineTo(116, 102);
  ctx.lineTo(94, 102);
  ctx.lineTo(94, 142);
  ctx.lineTo(66, 142);
  ctx.lineTo(66, 102);
  ctx.lineTo(44, 102);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Black stamped number decal (1–6) */
export function createNumberDecalTexture(num: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(96, 96);
  ctx.clearRect(0, 0, 96, 96);
  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.beginPath();
  ctx.roundRect(12, 12, 72, 72, 14);
  ctx.fill();
  ctx.strokeStyle = '#182124';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#182124';
  ctx.font = '800 54px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), 48, 52);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Subtle concrete floor grid texture for industrial workshop grounding */
export function createWorkshopFloorTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#d5dcdf';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle speckle noise
  for (let i = 0; i < 3500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 200 + Math.floor(Math.random() * 30);
    ctx.fillStyle = `rgba(${v},${v + 4},${v + 6},0.22)`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Concrete slab expansion joints
  ctx.strokeStyle = 'rgba(90, 108, 118, 0.22)';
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
  tex.repeat.set(8, 8);
  return tex;
}

/** Slotted perforated steel screen texture for the whitener chamber */
export function createScreenTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#9aa5aa';
  ctx.fillRect(0, 0, 256, 128);

  ctx.fillStyle = '#252e31';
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

/** Abrasive emery roller grit texture */
export function createEmeryTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#53585c';
  ctx.fillRect(0, 0, 256, 256);

  // Diagonal spiral ribs
  ctx.strokeStyle = '#383d40';
  ctx.lineWidth = 10;
  for (let x = -256; x < 512; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 128, 256);
    ctx.stroke();
  }

  // Grit sparkles
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const shade = 70 + Math.floor(Math.random() * 110);
    ctx.fillStyle = `rgb(${shade},${shade},${shade + 4})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}
