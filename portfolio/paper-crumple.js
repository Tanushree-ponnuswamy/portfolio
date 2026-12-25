import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const spring = (value = 0) => ({ value, target: value, velocity: 0 });

function advance(s, dt, duration, instant) {
  if (instant || duration <= 0) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  const omega = 8 / Math.max(0.06, duration);
  const offset = s.value - s.target;
  const term = s.velocity + omega * offset;
  const decay = Math.exp(-omega * dt);
  s.value = s.target + (offset + term * dt) * decay;
  s.velocity = (s.velocity - omega * term * dt) * decay;
  if (Math.abs(s.value - s.target) < 0.0001 && Math.abs(s.velocity) < 0.001) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  return true;
}

function randomSource(seed) {
  let value = seed | 0;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let n = Math.imul(value ^ (value >>> 15), 1 | value);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

function createPaperPath(rest, triangles, shortSide, density, sharpness, depth, seed) {
  const count = rest.length / 3;
  const points = Float64Array.from(rest);
  const previous = Float64Array.from(rest);
  const before = Float64Array.from(rest);
  const edges = [];
  const hinges = [];
  const adjacency = new Map();
  const random = randomSource(seed);
  const guides = Array.from({ length: density }, () => {
    const angle = random() * Math.PI * 2;
    return { x: Math.cos(angle), y: Math.sin(angle), phase: random() * Math.PI * 2, weight: random() * 0.6 + 0.4 };
  });
  for (let t = 0; t < triangles.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const a = triangles[t + k], b = triangles[t + ((k + 1) % 3)], opposite = triangles[t + ((k + 2) % 3)];
      const key = Math.min(a, b) * count + Math.max(a, b);
      const other = adjacency.get(key);
      if (!other) {
        adjacency.set(key, { a, b, opposite });
        const len = Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1]);
        edges.push(a * 3, b * 3, len);
      } else {
        const c = other.opposite * 3, d = opposite * 3;
        const len = Math.hypot(rest[c] - rest[d], rest[c + 1] - rest[d + 1]);
        const mx = (rest[c] + rest[d]) * 0.5, my = (rest[c + 1] + rest[d + 1]) * 0.5;
        let weakness = 0;
        for (const guide of guides) {
          const dist = Math.abs(Math.sin(((mx * guide.x + my * guide.y) / shortSide) * 4 + guide.phase));
          weakness = Math.max(weakness, Math.exp(-dist * dist * 80) * guide.weight);
        }
        hinges.push(c, d, len, 0.12 + (1 - weakness) * 0.75);
      }
    }
  }
  const spacing = Math.sqrt((shortSide * shortSide) / count);
  const thickness = shortSide * 0.008;
  const samples = [rest.slice()];
  const frameCount = 48;
  const stepsPerFrame = 3;
  const totalSteps = frameCount * stepsPerFrame;
  let initialRadius = 0;
  for (let i = 0; i < rest.length; i += 3) {
    initialRadius = Math.max(initialRadius, Math.hypot(rest[i] / 0.94, rest[i + 1] / 1.02));
  }
  initialRadius *= 1.02;

  function constrain(list, stride, stiffness, reverse) {
    for (let n = 0; n < list.length; n += stride) {
      const edge = reverse ? list.length - stride - n : n;
      const a = list[edge], b = list[edge + 1];
      const dx = points[b] - points[a], dy = points[b + 1] - points[a + 1], dz = points[b + 2] - points[a + 2];
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (len < 1e-6) continue;
      const weight = stride === 4 ? list[edge + 3] : 1;
      const amount = (1 - list[edge + 2] / len) * 0.5 * stiffness * weight;
      points[a] += dx * amount; points[b] -= dx * amount;
      points[a + 1] += dy * amount; points[b + 1] -= dy * amount;
      points[a + 2] += dz * amount; points[b + 2] -= dz * amount;
    }
  }

  for (let step = 1; step <= totalSteps; step++) {
    const progress = step / totalSteps;
    const compression = progress * progress * (3 - 2 * progress);
    const radius = initialRadius * (1 - compression) + shortSide * (0.2 - depth * 0.025) * compression;
    before.set(points);
    for (let i = 0; i < points.length; i += 3) {
      const x = rest[i] / shortSide, y = rest[i + 1] / shortSide;
      let buckle = 0;
      for (const guide of guides) buckle += Math.sin((x * guide.x + y * guide.y) * 5 + guide.phase) * guide.weight;
      for (let axis = 0; axis < 3; axis++) {
        const vel = (points[i + axis] - previous[i + axis]) * 0.55;
        previous[i + axis] = points[i + axis];
        points[i + axis] += clamp(vel, -spacing * 0.15, spacing * 0.15);
      }
      points[i + 2] += (buckle / density) * shortSide * 0.0007 * Math.sin(progress * Math.PI);
    }
    for (let pass = 0; pass < 14; pass++) {
      constrain(hinges, 4, 0.45 * (1 - sharpness * 0.4), pass % 2 === 0);
      for (let i = 0; i < points.length; i += 3) {
        const x = points[i] / 0.94, y = points[i + 1] / 1.02, z = points[i + 2] / 0.86;
        const dist = Math.hypot(x, y, z);
        if (dist > radius) {
          const push = (1 - radius / dist) * 0.55;
          points[i] -= points[i] * push; points[i + 1] -= points[i + 1] * push; points[i + 2] -= points[i + 2] * push;
        }
      }
      constrain(edges, 3, 1, pass % 2 !== 0);
    }
    for (let h = 0; h < hinges.length; h += 4) {
      const a = hinges[h], b = hinges[h + 1];
      const len = Math.hypot(points[a] - points[b], points[a + 1] - points[b + 1], points[a + 2] - points[b + 2]);
      if (len < hinges[h + 2] * 0.86) hinges[h + 2] += (len - hinges[h + 2]) * 0.12;
    }
    if (step % stepsPerFrame === 0) samples.push(Float32Array.from(points));
  }

  const folded = Float64Array.from(points);
  for (let step = 1; step <= 60; step++) {
    const t = step / 60;
    const unfold = t * t * (3 - 2 * t);
    for (let pass = 0; pass < 10; pass++) {
      for (let i = 0; i < points.length; i++) {
        const target = folded[i] + (rest[i] - folded[i]) * unfold;
        points[i] += (target - points[i]) * (i % 3 === 2 ? 0.04 : 0.22);
      }
      constrain(hinges, 4, 0.7, pass % 2 === 0);
      constrain(edges, 3, 1, pass % 2 !== 0);
    }
  }
  return { samples, creased: Float32Array.from(points) };
}

function paintScrapbookPrint(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width, h = canvas.height;
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#f8efdb');
  bg.addColorStop(0.5, '#efe2c6');
  bg.addColorStop(1, '#e3d1aa');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle ruled lines
  ctx.strokeStyle = 'rgba(95, 107, 58, 0.22)';
  ctx.lineWidth = 2;
  for (let y = 96; y < h - 50; y += 38) {
    ctx.beginPath();
    ctx.moveTo(42, y);
    ctx.lineTo(w - 42, y);
    ctx.stroke();
  }
  // Left margin rule
  ctx.strokeStyle = 'rgba(122, 59, 63, 0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(74, 36);
  ctx.lineTo(74, h - 36);
  ctx.stroke();

  // Outer dashed vintage border
  ctx.strokeStyle = 'rgba(185, 119, 42, 0.55)';
  ctx.setLineDash([10, 6]);
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, w - 44, h - 44);
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a3b3f';
  ctx.font = '600 32px "Caveat", cursive, Georgia, serif';
  ctx.fillText('scrapbook note • chapter transition', w / 2, 128);

  ctx.fillStyle = '#4a3118';
  ctx.font = '700 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('A Portfolio,', w / 2, 210);
  ctx.font = 'italic 700 50px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Put Together by Hand', w / 2, 268);

  ctx.fillStyle = '#5f6b3a';
  ctx.font = '500 24px "Lora", Georgia, serif';
  ctx.fillText('Scroll to unfold • Hold & drag to crumple', w / 2, 344);

  // Wax seal mark
  ctx.fillStyle = '#7a3b3f';
  ctx.beginPath();
  ctx.arc(w / 2, 420, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9b25f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f8efdb';
  ctx.font = '700 28px Georgia, serif';
  ctx.fillText('T', w / 2, 430);
}

function initPaperCrumple() {
  const root = document.getElementById('paperCrumpleHost');
  if (!root) return;
  const canvas = root.querySelector('.paper-crumple-canvas');
  const hit = root.querySelector('.paper-crumple-hit');
  if (!canvas || !hit) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return;
  }

  const paperWidth = 520;
  const paperHeight = 320;
  const aspect = paperHeight / paperWidth;
  const shortSide = Math.min(1, aspect);
  const resolution = 12;
  const columns = Math.max(8, Math.round(resolution / Math.max(1, aspect)));
  const rows = Math.max(8, Math.round(resolution * Math.min(1, aspect)));
  const rng = randomSource(7);
  const sharpness = 0.6;
  const count = (columns + 1) * (rows + 1);
  const original = new Float32Array(count * 3);
  const positions = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const indices = [];

  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= columns; col++) {
      const idx = row * (columns + 1) + col;
      const u = (col + (col > 0 && col < columns ? (rng() - 0.5) * 0.5 : 0)) / columns;
      const v = (row + (row > 0 && row < rows ? (rng() - 0.5) * 0.5 : 0)) / rows;
      original[idx * 3] = u - 0.5;
      original[idx * 3 + 1] = (v - 0.5) * aspect;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
      if (col < columns && row < rows) {
        const a = idx, b = idx + 1, c = idx + columns + 1, d = c + 1;
        if (rng() > 0.5) indices.push(a, b, d, a, d, c);
        else indices.push(a, b, c, b, d, c);
      }
    }
  }

  const paperPath = createPaperPath(original, indices, shortSide, 6, sharpness, 0.65, 7);
  const renderPositions = new Float32Array(indices.length * 3);
  const renderNormals = new Float32Array(indices.length * 3);
  const renderUvs = new Float32Array(indices.length * 2);
  const faceNormals = new Float32Array(indices.length);
  const incidentFaces = Array.from({ length: count }, () => []);
  for (let i = 0; i < indices.length; i++) {
    renderUvs[i * 2] = uvs[indices[i] * 2];
    renderUvs[i * 2 + 1] = uvs[indices[i] * 2 + 1];
    incidentFaces[indices[i]].push(Math.floor(i / 3) * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(renderPositions, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('normal', new THREE.BufferAttribute(renderNormals, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('uv', new THREE.BufferAttribute(renderUvs, 2));

  const texCanvas = document.createElement('canvas');
  texCanvas.width = 780;
  texCanvas.height = 480;
  paintScrapbookPrint(texCanvas);
  const printTexture = new THREE.CanvasTexture(texCanvas);
  printTexture.colorSpace = THREE.SRGBColorSpace;
  printTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const frontMat = new THREE.MeshStandardMaterial({ map: printTexture, roughness: 0.9, metalness: 0, side: THREE.FrontSide });
  const backMat = new THREE.MeshStandardMaterial({ color: 0xe3d1aa, roughness: 0.94, metalness: 0, side: THREE.BackSide });
  const sheet = new THREE.Group();
  sheet.add(new THREE.Mesh(geometry, frontMat), new THREE.Mesh(geometry, backMat));
  const scene = new THREE.Scene();
  scene.add(sheet);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 10000);
  scene.add(new THREE.HemisphereLight(0xfffaf0, 0x8f7450, 1.45));
  const light = new THREE.DirectionalLight(0xfff5df, 1.5);
  scene.add(light);

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const amount = spring(0.65), memory = spring(0.14), posX = spring(0), posY = spring(0), tiltX = spring(0), tiltY = spring(0);
  const springs = [amount, memory, posX, posY, tiltX, tiltY];
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const anchor = new THREE.Vector3(), world = new THREE.Vector3(), corner = new THREE.Vector3();
  let vw = 1, vh = 1, scale = paperWidth, held = false, pointerId = null, pointerX = 0, pointerY = 0, lastX = 0, lastY = 0, lastMove = 0, speedX = 0, speedY = 0;
  let frame = 0, lastTime = 0, prevAmt = -1, prevMem = -1, inView = true;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  function deform() {
    if (amount.value === prevAmt && memory.value === prevMem) return;
    prevAmt = amount.value; prevMem = memory.value;
    const fold = clamp(amount.value, 0, 1);
    const f = fold * (paperPath.samples.length - 1);
    const lo = Math.floor(f), hi = Math.min(lo + 1, paperPath.samples.length - 1), mix = f - lo;
    const from = paperPath.samples[lo], to = paperPath.samples[hi];
    for (let i = 0; i < positions.length; i++) {
      positions[i] = from[i] + (to[i] - from[i]) * mix + (paperPath.creased[i] - original[i]) * memory.value * (1 - fold);
    }
    for (let face = 0; face < indices.length; face += 3) {
      const a = indices[face] * 3, b = indices[face + 1] * 3, c = indices[face + 2] * 3;
      const bx = positions[b] - positions[a], by = positions[b + 1] - positions[a + 1], bz = positions[b + 2] - positions[a + 2];
      const cx = positions[c] - positions[a], cy = positions[c + 1] - positions[a + 1], cz = positions[c + 2] - positions[a + 2];
      const nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx;
      const len = Math.hypot(nx, ny, nz) || 1;
      faceNormals[face] = nx / len; faceNormals[face + 1] = ny / len; faceNormals[face + 2] = nz / len;
    }
    for (let i = 0; i < indices.length; i++) {
      const src = indices[i] * 3, face = Math.floor(i / 3) * 3;
      let nx = 0, ny = 0, nz = 0;
      for (const nb of incidentFaces[indices[i]]) {
        const dot = faceNormals[face] * faceNormals[nb] + faceNormals[face + 1] * faceNormals[nb + 1] + faceNormals[face + 2] * faceNormals[nb + 2];
        const w = THREE.MathUtils.smoothstep(dot, 0.88 - (1 - sharpness) * 0.18, 0.98);
        nx += faceNormals[nb] * w; ny += faceNormals[nb + 1] * w; nz += faceNormals[nb + 2] * w;
      }
      const len = Math.hypot(nx, ny, nz) || 1;
      renderPositions[i * 3] = positions[src]; renderPositions[i * 3 + 1] = positions[src + 1]; renderPositions[i * 3 + 2] = positions[src + 2];
      renderNormals[i * 3] = nx / len; renderNormals[i * 3 + 1] = ny / len; renderNormals[i * 3 + 2] = nz / len;
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.normal.needsUpdate = true;
    geometry.computeBoundingBox();
  }

  function placeHit() {
    const bounds = geometry.boundingBox;
    if (!bounds) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? bounds.max.x : bounds.min.x, i & 2 ? bounds.max.y : bounds.min.y, i & 4 ? bounds.max.z : bounds.min.z);
      corner.applyMatrix4(sheet.matrixWorld).project(camera);
      const x = ((corner.x + 1) * vw) / 2, y = ((1 - corner.y) * vh) / 2;
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    hit.style.transform = `translate3d(${minX}px, ${minY}px, 0)`;
    hit.style.width = `${Math.max(40, maxX - minX)}px`;
    hit.style.height = `${Math.max(40, maxY - minY)}px`;
  }

  function render(time) {
    frame = 0;
    if (!inView || document.hidden) return;
    const dt = lastTime ? Math.min(0.04, (time - lastTime) / 1000) : 1 / 60;
    lastTime = time;
    let moving = false;
    const dur = held ? 0.55 : 0.48;
    for (const s of springs) moving = advance(s, dt, s === amount || s === memory ? dur : 0.42, reducedMotion) || moving;
    deform();
    sheet.rotation.set(tiltX.value, tiltY.value, 0);
    if (held) {
      pointer.set((pointerX / vw) * 2 - 1, 1 - (pointerY / vh) * 2);
      raycaster.setFromCamera(pointer, camera);
      plane.constant = 0;
      if (raycaster.ray.intersectPlane(plane, world)) {
        posX.value = posX.target = clamp(world.x, -vw * 0.2, vw * 0.2);
        posY.value = posY.target = clamp(world.y, -vh * 0.2, vh * 0.2);
      }
    }
    sheet.position.set(posX.value, posY.value, 0);
    sheet.updateMatrixWorld(true);
    renderer.render(scene, camera);
    placeHit();
    if (moving) wake();
  }

  function wake() {
    if (!frame && inView && !document.hidden) frame = requestAnimationFrame(render);
  }

  function resize() {
    const r = root.getBoundingClientRect();
    vw = Math.max(1, r.width); vh = Math.max(1, r.height);
    scale = paperWidth * Math.min(1, Math.max(1, vw - 32) / paperWidth, Math.max(1, vh - 24) / paperHeight);
    sheet.scale.setScalar(scale);
    camera.aspect = vw / vh;
    camera.position.z = vh / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(vw, vh, false);
    const reach = Math.max(vw, vh);
    light.position.set(-reach * 0.6, reach * 0.8, reach * 3.5);
    deform();
    renderer.render(scene, camera);
    placeHit();
  }

  // Scroll-driven crumple/unfold transition (unfolds flat as it enters center, re-crumples when scrolling away/back)
  function updateScrollCrumple() {
    if (held || reducedMotion) return;
    const r = root.getBoundingClientRect();
    const center = r.top + r.height * 0.5;
    const distFromCenter = Math.abs(center - window.innerHeight * 0.52);
    const norm = clamp(distFromCenter / (window.innerHeight * 0.55), 0, 1);
    const targetCrumple = Math.pow(norm, 1.35) * 0.72;
    if (Math.abs(amount.target - targetCrumple) > 0.01) {
      amount.target = targetCrumple;
      memory.target = 0.08 + norm * 0.14;
      wake();
    }
  }

  hit.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const r = root.getBoundingClientRect();
    pointerX = lastX = e.clientX - r.left;
    pointerY = lastY = e.clientY - r.top;
    held = true;
    pointerId = e.pointerId;
    hit.dataset.held = 'true';
    amount.target = 0.86;
    lastMove = performance.now();
    hit.setPointerCapture(e.pointerId);
    wake();
  });
  hit.addEventListener('pointermove', e => {
    if (!held || e.pointerId !== pointerId) return;
    const r = root.getBoundingClientRect();
    const now = performance.now();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const dt = Math.max(0.008, (now - lastMove) / 1000);
    speedX = (x - lastX) / dt; speedY = (y - lastY) / dt;
    lastX = x; lastY = y; lastMove = now;
    pointerX = clamp(x, 12, vw - 12); pointerY = clamp(y, 12, vh - 12);
    tiltX.target = clamp(speedY / 1800, -1, 1) * 0.18;
    tiltY.target = clamp(speedX / 1800, -1, 1) * 0.18;
    wake();
  });
  const endHold = e => {
    if (!held) return;
    held = false;
    hit.dataset.held = 'false';
    if (pointerId !== null && hit.hasPointerCapture?.(pointerId)) hit.releasePointerCapture(pointerId);
    pointerId = null;
    posX.target = 0; posY.target = 0; tiltX.target = 0; tiltY.target = 0;
    updateScrollCrumple();
    wake();
  };
  hit.addEventListener('pointerup', endHold);
  hit.addEventListener('pointercancel', endHold);
  hit.addEventListener('lostpointercapture', endHold);

  window.addEventListener('scroll', updateScrollCrumple, { passive: true });
  new ResizeObserver(resize).observe(root);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) { updateScrollCrumple(); wake(); }
  }).observe(root);

  root.dataset.status = 'ready';
  resize();
  updateScrollCrumple();
  wake();
}

initPaperCrumple();
