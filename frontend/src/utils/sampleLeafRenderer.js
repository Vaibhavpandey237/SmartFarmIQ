/**
 * Renders a realistic botanical leaf preview for demo leaf samples
 * with crop-accurate blade geometry, veins, and pathology lesions.
 */
export function drawRealisticSampleLeaf(canvas, sample) {
  const w = 400;
  const h = 300;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // 1. Soft natural outdoor daylight backdrop with subtle bokeh
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#D7E7CF');
  bg.addColorStop(0.55, '#C4D9BA');
  bg.addColorStop(1, '#A9C29B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle out-of-focus background foliage blobs
  const bokeh = [
    { x: 60, y: 55, r: 58, c: 'rgba(134, 179, 114, 0.25)' },
    { x: 345, y: 65, r: 65, c: 'rgba(101, 150, 86, 0.22)' },
    { x: 330, y: 245, r: 70, c: 'rgba(120, 165, 98, 0.25)' },
    { x: 55, y: 240, r: 50, c: 'rgba(148, 185, 120, 0.2)' }
  ];
  for (const b of bokeh) {
    ctx.fillStyle = b.c;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const isHealthy = sample.condition === 'healthy';
  const isRust = sample.condition.includes('rust');
  const isElongated = ['wheat', 'rice', 'sugarcane', 'onion'].includes(sample.crop);
  const isPaddle = sample.crop === 'banana';

  ctx.save();

  // 2. Draw Leaf Blade Shape & Chlorophyll Shading
  const leafGrad = ctx.createLinearGradient(70, 55, 330, 245);
  if (isHealthy) {
    leafGrad.addColorStop(0, '#4CA64C');
    leafGrad.addColorStop(0.5, '#2E8B3C');
    leafGrad.addColorStop(1, '#1E6B2B');
  } else {
    leafGrad.addColorStop(0, '#5A9E48');
    leafGrad.addColorStop(0.55, '#438436');
    leafGrad.addColorStop(1, '#2D6626');
  }

  ctx.shadowColor = 'rgba(15, 35, 18, 0.28)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 8;

  ctx.beginPath();
  if (isElongated) {
    // Cluster of 2 natural cereal / grass leaf blades (Wheat, Rice, Sugarcane, Onion)
    ctx.moveTo(28, 255);
    ctx.bezierCurveTo(105, 130, 225, 68, 372, 65);
    ctx.bezierCurveTo(285, 165, 185, 228, 52, 272);
    ctx.closePath();

    ctx.moveTo(75, 275);
    ctx.bezierCurveTo(155, 175, 260, 128, 378, 135);
    ctx.bezierCurveTo(295, 212, 200, 258, 95, 285);
    ctx.closePath();
  } else if (isPaddle) {
    // Broad Banana paddle leaf
    ctx.moveTo(42, 172);
    ctx.bezierCurveTo(95, 42, 305, 38, 362, 146);
    ctx.bezierCurveTo(305, 260, 98, 262, 42, 172);
    ctx.closePath();
  } else {
    // Classic ovate / broad dicot leaf (Tomato, Potato, Mango, Citrus, Rose, Chilli, Neem)
    ctx.strokeStyle = '#3B7A34';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(42, 224);
    ctx.quadraticCurveTo(74, 202, 98, 184);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(86, 188);
    ctx.bezierCurveTo(112, 54, 268, 32, 352, 108);
    ctx.bezierCurveTo(308, 234, 174, 264, 86, 188);
    ctx.closePath();
  }

  ctx.fillStyle = leafGrad;
  ctx.fill();

  // Subtle leaf margin edge
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#255B24';
  ctx.stroke();

  // Clip interior for veins & realistic pathology lesions
  ctx.clip();

  // Organic chlorophyll cellular micro-texture speckles
  for (let i = 0; i < 1800; i++) {
    const px = 25 + ((i * 73) % 355);
    const py = 35 + ((i * 47) % 240);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.08)' : 'rgba(10, 45, 15, 0.1)';
    ctx.fillRect(px, py, 2, 2);
  }

  // Midrib & Lateral Veins
  ctx.strokeStyle = 'rgba(182, 232, 156, 0.58)';
  ctx.lineCap = 'round';
  if (isElongated) {
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(50, 222);
    ctx.quadraticCurveTo(200, 145, 352, 90);
    ctx.stroke();

    ctx.lineWidth = 1.1;
    for (let offset = -14; offset <= 14; offset += 7) {
      if (offset === 0) continue;
      ctx.beginPath();
      ctx.moveTo(65, 220 + offset * 0.5);
      ctx.quadraticCurveTo(200, 148 + offset, 340, 92 + offset * 0.35);
      ctx.stroke();
    }
  } else {
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(95, 182);
    ctx.quadraticCurveTo(210, 142, 332, 114);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    const veinStops = [0.22, 0.38, 0.54, 0.7, 0.84];
    for (const t of veinStops) {
      const vx = 95 + (332 - 95) * t;
      const vy = 182 + (114 - 182) * t - Math.sin(t * Math.PI) * 14;
      // Upper vein
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.quadraticCurveTo(vx + 16, vy - 28, vx + 38, vy - 54);
      ctx.stroke();
      // Lower vein
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.quadraticCurveTo(vx + 22, vy + 24, vx + 46, vy + 46);
      ctx.stroke();
    }
  }

  // 3. Draw Realistic Pathology Symptoms inside the clipped leaf blade
  if (!isHealthy) {
    if (isRust) {
      // Yellow-orange stripe/pustule rust streaks along veins
      const rustZones = [
        { x: 135, y: 150, len: 55, angle: -0.35 },
        { x: 185, y: 128, len: 68, angle: -0.32 },
        { x: 240, y: 112, len: 52, angle: -0.25 },
        { x: 165, y: 168, len: 48, angle: -0.3 }
      ];
      for (const rz of rustZones) {
        ctx.save();
        ctx.translate(rz.x, rz.y);
        ctx.rotate(rz.angle);
        // Chlorosis halo
        ctx.fillStyle = 'rgba(234, 179, 8, 0.62)';
        ctx.beginPath();
        ctx.ellipse(0, 0, rz.len * 0.62, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        // Rust pustules
        ctx.fillStyle = '#D97706';
        for (let p = -rz.len * 0.45; p <= rz.len * 0.45; p += 7) {
          ctx.beginPath();
          ctx.ellipse(p, (p % 2) * 2 - 1, 3.2, 1.8, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    } else {
      // Chlorosis halos & necrotic foliar lesions aligned with YOLO detection regions
      const lesions = [
        { x: 168, y: 132, rx: 30, ry: 22 },
        { x: 256, y: 168, rx: 24, ry: 18 },
        { x: 215, y: 108, rx: 18, ry: 14 }
      ];
      for (const ls of lesions) {
        // Outer chlorotic yellow halo
        const halo = ctx.createRadialGradient(ls.x, ls.y, ls.rx * 0.3, ls.x, ls.y, ls.rx * 1.35);
        halo.addColorStop(0, 'rgba(234, 179, 8, 0.85)');
        halo.addColorStop(0.65, 'rgba(234, 179, 8, 0.45)');
        halo.addColorStop(1, 'rgba(234, 179, 8, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.ellipse(ls.x, ls.y, ls.rx * 1.35, ls.ry * 1.35, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Dark necrotic blight / spot core
        ctx.fillStyle = '#5C3A21';
        ctx.beginPath();
        ctx.ellipse(ls.x, ls.y, ls.rx * 0.68, ls.ry * 0.68, 0.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#3B2314';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(ls.x, ls.y, ls.rx * 0.42, ls.ry * 0.42, 0.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  ctx.restore();
}
