import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const CARD_SIZE = [1.6, 2.25];
const THICKNESS = 0.018;
const BEVEL = 0.007;
const JOINTS = 4;
const NODE_WEIGHT = 1 / 0.05;
const MAX_STEP = 1 / 960;
const ITERATIONS = 2;
const SAMPLES = 72;
const FOV = 24;
const STRAP_WIDTH = 0.36;
const RING_RADIUS = 0.095;
const RING_TUBE = 0.0135;
const EYELET_RADIUS = 0.036;
const CLAMP_BODY = 0.15;
const FACE_WIDTH = 768;
const BAND_COLUMNS = [0, 0.07, 0.93, 1];
const BAND_BEND = [-0.95, -0.28, 0.28, 0.95];
const FLIP_SPIN = 9;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const mix = (a, b, t) => a + (b - a) * t;

const traceRoundedRect = (path, x, y, w, h, r) => {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  const k = rad * 0.4477;
  path.moveTo(x + rad, y);
  path.lineTo(x + w - rad, y);
  path.bezierCurveTo(x + w - k, y, x + w, y + k, x + w, y + rad);
  path.lineTo(x + w, y + h - rad);
  path.bezierCurveTo(x + w, y + h - k, x + w - k, y + h, x + w - rad, y + h);
  path.lineTo(x + rad, y + h);
  path.bezierCurveTo(x + k, y + h, x, y + h - k, x, y + h - rad);
  path.lineTo(x, y + rad);
  path.bezierCurveTo(x, y + k, x + k, y, x + rad, y);
};

const cardLayout = () => {
  const [width, height] = CARD_SIZE;
  const radius = mix(0.03, Math.min(width, height) * 0.2, 0.28);
  const slot = { width: 0.34, height: 0.07, y: height / 2 - 0.13 };
  const ringY = height / 2 - 0.055;
  return { width, height, radius, slot, ringY, hangY: ringY + RING_RADIUS };
};

const buildCardGeometry = layout => {
  const { width, height, radius, slot } = layout;
  const outline = new THREE.Shape();
  traceRoundedRect(
    outline,
    -width / 2 + BEVEL,
    -height / 2 + BEVEL,
    width - BEVEL * 2,
    height - BEVEL * 2,
    Math.max(radius - BEVEL, 0.005)
  );
  const hole = new THREE.Path();
  traceRoundedRect(
    hole,
    -slot.width / 2 - BEVEL,
    slot.y - slot.height / 2 - BEVEL,
    slot.width + BEVEL * 2,
    slot.height + BEVEL * 2,
    slot.height / 2 + BEVEL
  );
  outline.holes.push(hole);
  const body = new THREE.ExtrudeGeometry(outline, {
    depth: THICKNESS,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 5,
    curveSegments: 24
  });
  body.translate(0, 0, -THICKNESS / 2);
  const face = new THREE.ShapeGeometry(outline, 24);
  const pos = face.getAttribute('position');
  const uv = face.getAttribute('uv');
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + width / 2) / width, (pos.getY(i) + height / 2) / height);
  }
  uv.needsUpdate = true;
  return { body, face };
};

const buildClampGeometry = width => {
  const shape = new THREE.Shape();
  const w = width * 1.16;
  traceRoundedRect(shape, -w / 2 + 0.014, -CLAMP_BODY / 2 + 0.014, w - 0.028, CLAMP_BODY - 0.028, 0.024);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 6,
    curveSegments: 10
  });
  g.translate(0, 0, -0.01);
  return g;
};

const buildBandGeometry = count => {
  const cols = BAND_COLUMNS.length;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * cols * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * cols * 3), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * cols * 2), 2));
  const index = [];
  for (let i = 0; i < count - 1; i++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = i * cols + c;
      index.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1);
    }
  }
  g.setIndex(index);
  return g;
};

const buildEnvironment = renderer => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0.06, 0.045, 0.03);
  const geometry = new THREE.PlaneGeometry(1, 1);
  const mats = [];
  const panel = (intensity, position, scale, rot = 0) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(intensity, intensity * 0.96, intensity * 0.88),
      side: THREE.DoubleSide
    });
    mats.push(mat);
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(...position);
    mesh.scale.set(scale[0], scale[1], 1);
    mesh.lookAt(0, 0, 0);
    mesh.rotateZ(rot);
    scene.add(mesh);
  };
  panel(2.6, [0, 4.5, 8], [9, 4]);
  panel(5.5, [-5.5, 0.5, 7], [0.9, 14]);
  panel(3.8, [5, -0.5, 8], [0.6, 14]);
  panel(3.2, [0, -1, 9], [24, 0.35], Math.PI / 3);
  panel(1.4, [0, 6, -6], [12, 4]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.035);
  pmrem.dispose();
  geometry.dispose();
  mats.forEach(m => m.dispose());
  return target;
};

const paintScrapbookFront = (canvas, portraitImg) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  // Parchment card base
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#f8efdb');
  bg.addColorStop(1, '#ebd8b3');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Inner antique gold frame
  ctx.strokeStyle = '#d9b25f';
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, w - 48, h - 48);
  ctx.strokeStyle = 'rgba(122, 59, 63, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Top badge strip
  ctx.fillStyle = '#7a3b3f';
  ctx.font = '700 28px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PORTFOLIO PASS • 2026', w / 2, 132);

  // Portrait window
  const px = 76;
  const py = 165;
  const pw = w - 152;
  const ph = Math.round(h * 0.54);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 18);
  ctx.clip();
  const pbg = ctx.createLinearGradient(0, py, 0, py + ph);
  pbg.addColorStop(0, '#efe2c6');
  pbg.addColorStop(1, '#dfc89e');
  ctx.fillStyle = pbg;
  ctx.fillRect(px, py, pw, ph);
  if (portraitImg && portraitImg.width) {
    const scale = Math.max(pw / portraitImg.width, ph / portraitImg.height);
    const dw = portraitImg.width * scale;
    const dh = portraitImg.height * scale;
    ctx.drawImage(portraitImg, px + (pw - dw) * 0.5, py + (ph - dh) * 0.14, dw, dh);
  }
  ctx.restore();
  ctx.strokeStyle = '#b9772a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 18);
  ctx.stroke();

  // Name & role
  ctx.fillStyle = '#4a3118';
  ctx.font = '700 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('TANUSHREE P', w / 2, py + ph + 84);

  ctx.fillStyle = '#7a3b3f';
  ctx.font = '600 32px "Caveat", cursive, Georgia, serif';
  ctx.fillText('Software Developer & AI Engineer', w / 2, py + ph + 132);

  ctx.strokeStyle = 'rgba(122, 100, 70, 0.45)';
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(86, py + ph + 160);
  ctx.lineTo(w - 86, py + ph + 160);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#5f6b3a';
  ctx.font = '600 24px "Lora", Georgia, serif';
  ctx.fillText('ERODE, TAMIL NADU • INDIA', w / 2, py + ph + 204);
};

const paintScrapbookBack = canvas => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#4a3118';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#d9b25f';
  ctx.lineWidth = 8;
  ctx.strokeRect(28, 28, w - 56, h - 56);

  ctx.fillStyle = '#d9b25f';
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.34, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = '700 96px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('T', w / 2, h * 0.34 + 32);

  ctx.fillStyle = '#f8efdb';
  ctx.font = '700 38px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('AI & RAG SYSTEMS', w / 2, h * 0.56);
  ctx.font = '500 26px "Lora", Georgia, serif';
  ctx.fillStyle = '#e3d1aa';
  ctx.fillText('Llama 3 • FastAPI • React 19', w / 2, h * 0.63);
  ctx.fillText('ChromaDB • PostgreSQL', w / 2, h * 0.68);
  ctx.fillStyle = '#d9b25f';
  ctx.font = '600 28px "Caveat", cursive';
  ctx.fillText('Click to flip • Drag to swing', w / 2, h * 0.84);
};

const paintStrap = canvas => {
  const across = 192;
  const along = 384;
  canvas.width = across;
  canvas.height = along;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 2;
  ctx.fillStyle = '#4a3118';
  ctx.fillRect(0, 0, across, along);
  ctx.fillStyle = 'rgba(217, 178, 95, 0.14)';
  for (let y = 0; y < along; y += 6) ctx.fillRect(0, y, across, 1.5);
  ctx.fillStyle = 'rgba(217, 178, 95, 0.45)';
  for (let y = 0; y < along; y += 16) {
    ctx.fillRect(across * 0.08, y, 3, 9);
    ctx.fillRect(across * 0.92 - 3, y, 3, 9);
  }
  return along / across;
};

const createSimulation = () => {
  const vecs = () => Array.from({ length: JOINTS + 1 }, () => new THREE.Vector3());
  return {
    nodes: vecs(),
    previous: vecs(),
    velocities: vecs(),
    lengths: new Float64Array(JOINTS),
    impulses: new Float64Array(JOINTS),
    rest: 1,
    anchor: new THREE.Vector3(),
    body: {
      position: new THREE.Vector3(),
      previous: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      quaternion: new THREE.Quaternion(),
      previousQuaternion: new THREE.Quaternion(),
      angular: new THREE.Vector3(),
      mass: 1,
      inverseInertia: new THREE.Vector3(1, 1, 1),
      hang: new THREE.Vector3()
    },
    grab: null,
    turn: 0,
    twist: 0,
    twistRaw: 0,
    calm: 0
  };
};

const scratch = {
  a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(),
  d: new THREE.Vector3(), e: new THREE.Vector3(), f: new THREE.Vector3(),
  g: new THREE.Vector3(), pin: new THREE.Vector3(),
  q: new THREE.Quaternion(), r: new THREE.Quaternion()
};

const applyInverseInertia = (body, vector, out) => {
  scratch.r.copy(body.quaternion).invert();
  out.copy(vector).applyQuaternion(scratch.r);
  out.set(out.x * body.inverseInertia.x, out.y * body.inverseInertia.y, out.z * body.inverseInertia.z);
  return out.applyQuaternion(body.quaternion);
};

const rotateBody = (q, w) => {
  const { x: qx, y: qy, z: qz, w: qw } = q;
  q.x += 0.5 * (w.x * qw + w.y * qz - w.z * qy);
  q.y += 0.5 * (w.y * qw + w.z * qx - w.x * qz);
  q.z += 0.5 * (w.z * qw + w.x * qy - w.y * qx);
  q.w += 0.5 * (-w.x * qx - w.y * qy - w.z * qz);
  q.normalize();
};

const bodyWeight = (body, r, normal) => {
  const rn = scratch.c.crossVectors(r, normal);
  return 1 / body.mass + rn.dot(applyInverseInertia(body, rn, scratch.d));
};

const pushBody = (body, r, impulse) => {
  body.position.addScaledVector(impulse, 1 / body.mass);
  rotateBody(body.quaternion, applyInverseInertia(body, scratch.e.crossVectors(r, impulse), scratch.f));
};

const solveSegment = (sim, i, h, physics) => {
  const { nodes, body } = sim;
  const a = nodes[i];
  const wa = i === 0 ? 0 : NODE_WEIGHT;
  const last = i === JOINTS - 1;
  const r = scratch.g;
  let b = nodes[i + 1];
  if (last) {
    r.copy(body.hang).applyQuaternion(body.quaternion);
    b = scratch.b.copy(body.position).add(r);
  }
  const delta = scratch.a.subVectors(b, a);
  const length = delta.length();
  const stretch = length - sim.rest;
  if (stretch <= 0 || length < 1e-9) return;
  const normal = delta.divideScalar(length);
  const wb = last ? bodyWeight(body, r, normal) : NODE_WEIGHT;
  const rate = (length - sim.lengths[i]) / h;
  const tension = physics.hold * Math.tanh((physics.stiffness * stretch) / physics.hold) + physics.spring * stretch + physics.bandDamping * Math.max(0, rate);
  const room = tension * h * h - sim.impulses[i];
  if (room <= 0) return;
  const lambda = Math.min(stretch / (wa + wb), room);
  sim.impulses[i] += lambda;
  if (wa) a.addScaledVector(normal, lambda * wa);
  if (last) pushBody(body, r, normal.multiplyScalar(-lambda));
  else b.addScaledVector(normal, -lambda * wb);
};

const solvePin = (body, grab, target) => {
  const r = scratch.g.copy(grab.local).applyQuaternion(body.quaternion);
  const delta = scratch.a.copy(target).sub(body.position).sub(r);
  const distance = delta.length();
  if (distance < 1e-9) return;
  const normal = delta.divideScalar(distance);
  const lambda = distance / bodyWeight(body, r, normal);
  pushBody(body, r, normal.multiplyScalar(lambda));
};

const placeHanging = (sim, layout, intro) => {
  const { nodes, previous, velocities, body, anchor } = sim;
  nodes[0].copy(anchor);
  for (let i = 1; i <= JOINTS; i++) {
    nodes[i].copy(nodes[i - 1]);
    if (intro) nodes[i].x += sim.rest;
    else nodes[i].y -= sim.rest;
  }
  body.quaternion.identity();
  if (intro) body.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
  body.hang.set(0, layout.hangY, 0);
  const offset = scratch.a.copy(body.hang).applyQuaternion(body.quaternion);
  body.position.copy(nodes[JOINTS]).sub(offset);
  body.previous.copy(body.position);
  body.previousQuaternion.copy(body.quaternion);
  body.velocity.set(0, 0, 0);
  body.angular.set(0, 0, 0);
  for (let i = 0; i <= JOINTS; i++) {
    previous[i].copy(nodes[i]);
    velocities[i].set(0, 0, 0);
  }
  sim.lengths.fill(sim.rest);
  sim.turn = 0; sim.twist = 0; sim.twistRaw = 0; sim.calm = 0;
};

const configureSimulation = (sim, layout, length) => {
  sim.rest = length / JOINTS;
  const { width, height } = layout;
  const body = sim.body;
  const t = THICKNESS + BEVEL * 2;
  body.mass = 1;
  body.inverseInertia.set(12 / (height * height + t * t), 12 / (width * width + t * t), 12 / (width * width + height * height));
  body.hang.set(0, layout.hangY, 0);
};

const stepSimulation = (sim, dt, physics, time) => {
  const steps = Math.max(1, Math.ceil(dt / MAX_STEP - 1e-6));
  const h = dt / steps;
  const { nodes, previous, velocities, body } = sim;
  const windX = physics.breeze * (Math.sin(time * 0.53) * 0.7 + Math.sin(time * 1.31 + 1.7) * 0.3) * 3;
  const windZ = physics.breeze * Math.sin(time * 0.37 + 0.6) * 2;
  const grab = sim.grab;
  const pin = scratch.pin;
  const nodeDrag = Math.exp(-physics.nodeDrag * h);
  const linearDrag = Math.exp(-physics.linearDrag * h);
  const angularDrag = Math.exp(-physics.angularDrag * h);

  for (let s = 0; s < steps; s++) {
    for (let i = 1; i < JOINTS; i++) {
      const v = velocities[i];
      v.y -= physics.gravity * h;
      v.x += windX * h;
      v.z += windZ * h;
      previous[i].copy(nodes[i]);
      nodes[i].addScaledVector(v, h);
    }
    body.previous.copy(body.position);
    body.previousQuaternion.copy(body.quaternion);
    const q = body.quaternion;
    if (grab) {
      const turn = scratch.q.copy(grab.rotation).multiply(scratch.r.copy(q).invert());
      if (turn.w < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w);
      const torque = scratch.a.set(turn.x, turn.y, turn.z).multiplyScalar(2 * physics.grip);
      torque.addScaledVector(body.angular, -physics.gripDamping);
      body.angular.addScaledVector(applyInverseInertia(body, torque, scratch.b), h);
    }
    const up = scratch.a.set(0, 1, 0).applyQuaternion(q);
    const front = scratch.b.set(-up.x * up.z, -up.y * up.z, 1 - up.z * up.z);
    if (front.lengthSq() > 1e-3) {
      const facing = scratch.d.set(0, 0, 1).applyQuaternion(q);
      const raw = Math.atan2(scratch.e.crossVectors(front, facing).dot(up), front.dot(facing));
      let turned = raw - sim.twistRaw;
      if (turned > Math.PI) turned -= Math.PI * 2;
      else if (turned < -Math.PI) turned += Math.PI * 2;
      sim.twist += turned;
      sim.twistRaw = raw;
    }
    if (!grab) {
      const spin = body.angular.dot(up);
      body.angular.addScaledVector(up, (physics.twist * (sim.turn - sim.twist) - physics.twistDamping * spin) * h);
    }
    body.velocity.y -= physics.gravity * h;
    body.velocity.x += windX * 0.35 * h;
    body.velocity.z += windZ * 0.35 * h;
    body.position.addScaledVector(body.velocity, h);
    rotateBody(body.quaternion, scratch.f.copy(body.angular).multiplyScalar(h));

    sim.impulses.fill(0);
    if (grab) pin.lerpVectors(grab.from, grab.target, (s + 1) / steps);
    for (let it = 0; it < ITERATIONS; it++) {
      for (let i = 0; i < JOINTS; i++) solveSegment(sim, i, h, physics);
      if (grab) solvePin(body, grab, pin);
    }
    for (let i = 1; i < JOINTS; i++) {
      const v = velocities[i].subVectors(nodes[i], previous[i]).divideScalar(h).multiplyScalar(nodeDrag);
      v.multiplyScalar(1 / (1 + physics.nodeAir * v.length() * h));
    }
    body.velocity.subVectors(body.position, body.previous).divideScalar(h);
    const dq = scratch.q.copy(body.previousQuaternion).invert().premultiply(body.quaternion);
    body.angular.set(dq.x, dq.y, dq.z).multiplyScalar((2 / h) * (dq.w < 0 ? -1 : 1));
    const normal = scratch.a.set(0, 0, 1).applyQuaternion(body.quaternion);
    const across = body.velocity.dot(normal);
    const along = scratch.b.copy(body.velocity).addScaledVector(normal, -across);
    along.multiplyScalar(1 / (1 + physics.air * along.length() * h));
    body.velocity.copy(along).addScaledVector(normal, across / (1 + physics.broadside * Math.abs(across) * h)).multiplyScalar(linearDrag);
    body.angular.multiplyScalar(angularDrag / (1 + physics.spinAir * body.angular.length() * h));
    if (body.velocity.lengthSq() > 3600) body.velocity.setLength(60);
    if (body.angular.lengthSq() > 1600) body.angular.setLength(40);
    nodes[JOINTS].copy(body.hang).applyQuaternion(body.quaternion).add(body.position);
    for (let i = 0; i < JOINTS; i++) sim.lengths[i] = nodes[i].distanceTo(nodes[i + 1]);
  }
  if (grab) grab.from.copy(grab.target);
  let energy = body.velocity.lengthSq() + body.angular.lengthSq() * 0.3;
  for (let i = 1; i < JOINTS; i++) energy += velocities[i].lengthSq() * 0.05;
  sim.calm = energy < 2e-4 ? sim.calm + dt : 0;
};

function initLanyard() {
  const container = document.getElementById('lanyardHost');
  if (!container) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;
  const canvas = renderer.domElement;
  canvas.className = 'lanyard-canvas';
  canvas.style.touchAction = 'pan-y';
  container.appendChild(canvas);
  container.classList.add('is-webgl-ready');

  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const scene = new THREE.Scene();
  const environment = buildEnvironment(renderer);
  scene.environment = environment.texture;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  const ambientLight = new THREE.AmbientLight(0xfff8eb, 0.65);
  const keyLight = new THREE.DirectionalLight(0xfff5df, 2.15);
  keyLight.position.set(-2.5, 4, 6);
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.95);
  fillLight.position.set(3, -1, 4);
  scene.add(ambientLight, keyLight, fillLight);

  const layout = cardLayout();
  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = FACE_WIDTH;
  frontCanvas.height = Math.round((FACE_WIDTH * layout.height) / layout.width);
  const backCanvas = document.createElement('canvas');
  backCanvas.width = frontCanvas.width;
  backCanvas.height = frontCanvas.height;
  const strapCanvas = document.createElement('canvas');

  const frontTexture = new THREE.CanvasTexture(frontCanvas);
  frontTexture.colorSpace = THREE.SRGBColorSpace;
  frontTexture.anisotropy = anisotropy;
  const backTexture = new THREE.CanvasTexture(backCanvas);
  backTexture.colorSpace = THREE.SRGBColorSpace;
  backTexture.anisotropy = anisotropy;
  const strapTexture = new THREE.CanvasTexture(strapCanvas);
  strapTexture.colorSpace = THREE.SRGBColorSpace;
  strapTexture.anisotropy = anisotropy;
  strapTexture.wrapS = THREE.ClampToEdgeWrapping;
  strapTexture.wrapT = THREE.RepeatWrapping;

  const frontMat = new THREE.MeshPhysicalMaterial({ map: frontTexture, roughness: 0.42, clearcoat: 0.9, clearcoatRoughness: 0.08 });
  const backMat = new THREE.MeshPhysicalMaterial({ map: backTexture, roughness: 0.42, clearcoat: 0.9, clearcoatRoughness: 0.08 });
  const edgeMat = new THREE.MeshPhysicalMaterial({ color: 0xd9b25f, roughness: 0.28, metalness: 0.55, clearcoat: 0.8 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xe4b965, roughness: 0.2, metalness: 1 });
  const bandMat = new THREE.MeshPhysicalMaterial({ map: strapTexture, roughness: 0.7, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(0.35, 0.24, 0.14), side: THREE.DoubleSide });

  const geom = buildCardGeometry(layout);
  const cardGroup = new THREE.Group();
  const bodyMesh = new THREE.Mesh(geom.body, edgeMat);
  const frontMesh = new THREE.Mesh(geom.face, frontMat);
  const backMesh = new THREE.Mesh(geom.face.clone(), backMat);
  frontMesh.position.z = THICKNESS / 2 + BEVEL + 0.0006;
  backMesh.rotation.y = Math.PI;
  backMesh.position.z = -(THICKNESS / 2 + BEVEL + 0.0006);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(RING_RADIUS, RING_TUBE, 18, 72), metalMat);
  ring.rotation.y = Math.PI / 2 - 0.7;
  ring.position.set(0, layout.ringY, 0);
  cardGroup.add(bodyMesh, frontMesh, backMesh, ring);
  scene.add(cardGroup);

  const strapScale = STRAP_WIDTH * 0.65;
  const bandGeom = buildBandGeometry(SAMPLES);
  const band = new THREE.Mesh(bandGeom, bandMat);
  band.frustumCulled = false;
  scene.add(band);

  const clampGroup = new THREE.Group();
  const clampMesh = new THREE.Mesh(buildClampGeometry(strapScale), metalMat);
  clampMesh.position.y = EYELET_RADIUS + CLAMP_BODY / 2 - 0.004;
  const eyelet = new THREE.Mesh(new THREE.TorusGeometry(EYELET_RADIUS, 0.0105, 14, 40), metalMat);
  clampGroup.add(clampMesh, eyelet);
  scene.add(clampGroup);

  const tileRatio = paintStrap(strapCanvas);
  strapTexture.needsUpdate = true;
  paintScrapbookBack(backCanvas);
  backTexture.needsUpdate = true;

  const portraitImg = new Image();
  portraitImg.onload = () => {
    paintScrapbookFront(frontCanvas, portraitImg);
    frontTexture.needsUpdate = true;
  };
  portraitImg.src = 'frames/center.webp';
  paintScrapbookFront(frontCanvas, null);
  frontTexture.needsUpdate = true;

  const sim = createSimulation();
  const controls = [];
  const mouth = new THREE.Vector3();
  const tuck = new THREE.Vector3();
  const curve = new THREE.CatmullRomCurve3(controls, false, 'centripetal');
  const view = { width: 1, height: 1 };
  let raf = 0, last = performance.now(), time = 0, visible = true, placed = false, hovering = false, press = null;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const frameView = () => {
    const aspect = view.width / view.height;
    let viewHeight = layout.height / 0.56;
    const minW = layout.width / 0.42;
    if (viewHeight * aspect < minW) viewHeight = minW / aspect;
    camera.aspect = aspect;
    camera.position.set(0, 0, viewHeight / 2 / Math.tan((FOV * Math.PI) / 360));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    const anchorY = viewHeight / 2 + 0.35;
    const cardTop = viewHeight / 2 - viewHeight * 0.34;
    const hangTop = cardTop + (layout.hangY - layout.height / 2);
    sim.anchor.set(0, anchorY, 0);
    configureSimulation(sim, layout, anchorY - hangTop);
    sim.nodes[0].copy(sim.anchor);
    sim.previous[0].copy(sim.anchor);
  };

  const points = Array.from({ length: SAMPLES }, () => new THREE.Vector3());
  const sides = Array.from({ length: SAMPLES }, () => new THREE.Vector3());
  const bends = BAND_BEND.map(a => [Math.cos(a), Math.sin(a)]);
  const work = { tangent: new THREE.Vector3(), toCamera: new THREE.Vector3(), basis: new THREE.Matrix4(), up: new THREE.Vector3(), across: new THREE.Vector3(), facing: new THREE.Vector3(), end: new THREE.Vector3() };

  const updateBand = () => {
    const hang = sim.nodes[JOINTS];
    const reach = EYELET_RADIUS + CLAMP_BODY + 0.05;
    let guide = JOINTS - 1;
    while (guide > 0 && sim.nodes[guide].distanceTo(hang) < reach * 1.1) guide--;
    const axis = work.up.subVectors(sim.nodes[guide], hang);
    if (axis.lengthSq() < 1e-8) axis.set(0, 1, 0).applyQuaternion(sim.body.quaternion);
    axis.normalize();
    mouth.copy(hang).addScaledVector(axis, reach);
    tuck.copy(hang).addScaledVector(axis, EYELET_RADIUS + CLAMP_BODY * 0.35);
    controls.length = 0;
    for (let i = 0; i <= guide; i++) controls.push(sim.nodes[i]);
    controls.push(mouth, tuck);
    curve.updateArcLengths();
    for (let i = 0; i < SAMPLES; i++) curve.getPointAt(i / (SAMPLES - 1), points[i]);
    const length = curve.getLength();
    const held = 1 - mouth.distanceTo(tuck) / Math.max(length, 0.001);
    const pos = bandGeom.getAttribute('position');
    const norm = bandGeom.getAttribute('normal');
    const uv = bandGeom.getAttribute('uv');
    const cols = BAND_COLUMNS.length;
    const restLength = sim.rest * JOINTS;
    const repeats = restLength / (strapScale * tileRatio);
    const width = strapScale / Math.pow(Math.max(1, length / Math.max(restLength, 0.001)), 0.35);
    const { tangent, toCamera, across, facing } = work;
    for (let i = 0; i < SAMPLES; i++) {
      tangent.subVectors(points[Math.min(SAMPLES - 1, i + 1)], points[Math.max(0, i - 1)]);
      if (tangent.lengthSq() < 1e-12) tangent.set(0, -1, 0);
      tangent.normalize();
      toCamera.subVectors(camera.position, points[i]).normalize();
      const side = sides[i].crossVectors(toCamera, tangent);
      if (side.lengthSq() < 1e-10) side.copy(i > 0 ? sides[i - 1] : scratch.a.set(1, 0, 0));
      side.normalize();
      if (i > 0 && side.dot(sides[i - 1]) < 0) side.negate();
      const angle = -sim.twist * Math.pow(Math.min(1, i / (SAMPLES - 1) / held), 1.3);
      facing.crossVectors(tangent, side);
      across.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(facing, Math.sin(angle));
      facing.crossVectors(tangent, across);
      const pt = points[i];
      const v = (1 - i / (SAMPLES - 1)) * repeats;
      for (let c = 0; c < cols; c++) {
        const k = i * cols + c;
        const offset = (BAND_COLUMNS[c] - 0.5) * width;
        const [bc, bs] = bends[c];
        pos.setXYZ(k, pt.x + across.x * offset, pt.y + across.y * offset, pt.z + across.z * offset);
        norm.setXYZ(k, facing.x * bc + across.x * bs, facing.y * bc + across.y * bs, facing.z * bc + across.z * bs);
        uv.setXY(k, BAND_COLUMNS[c], v);
      }
    }
    work.end.copy(across);
    pos.needsUpdate = true; norm.needsUpdate = true; uv.needsUpdate = true;
    across.copy(work.end).addScaledVector(axis, -work.end.dot(axis)).normalize();
    facing.crossVectors(across, axis).normalize();
    work.basis.makeBasis(across, axis, facing);
    clampGroup.quaternion.setFromRotationMatrix(work.basis);
    clampGroup.position.copy(hang);
  };

  const render = () => {
    cardGroup.position.copy(sim.body.position);
    cardGroup.quaternion.copy(sim.body.quaternion);
    updateBand();
    renderer.render(scene, camera);
  };

  const physics = {
    gravity: 40, hold: 40 * 3.85, stiffness: 400 * JOINTS, spring: 40 * 0.25 * JOINTS,
    bandDamping: 40 * 0.19 * JOINTS, linearDrag: 0.25 * 4, angularDrag: 0.5 * Math.sqrt(12),
    air: 0.15, broadside: 0.5, spinAir: 0.03, nodeDrag: 2, nodeAir: 0.2,
    twist: 30, twistDamping: 3, grip: 40, gripDamping: 6, breeze: reducedMotion ? 0 : 0.45
  };

  const tick = now => {
    raf = 0;
    const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000));
    last = now; time += dt;
    stepSimulation(sim, dt, physics, time);
    if (!Number.isFinite(sim.body.position.x + sim.body.position.y + sim.body.quaternion.w)) {
      sim.grab = null; placeHanging(sim, layout, false);
    }
    render();
    if (visible && !(sim.calm > 1.2 && !sim.grab && physics.breeze === 0)) raf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (raf || !visible) return;
    sim.calm = 0; last = performance.now(); raf = requestAnimationFrame(tick);
  };

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const toPointer = e => {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
  };
  const pickCard = () => {
    cardGroup.updateMatrixWorld();
    return raycaster.intersectObjects([bodyMesh, frontMesh, backMesh], false)[0] || null;
  };
  const flip = pt => {
    const body = sim.body;
    const up = scratch.a.set(0, 1, 0).applyQuaternion(body.quaternion);
    let dir = sim.turn > 0 ? -1 : 1;
    if (sim.turn === 0) {
      const away = scratch.c.subVectors(pt, camera.position).normalize();
      dir = scratch.b.subVectors(pt, body.position).cross(away).dot(up) < 0 ? -1 : 1;
    }
    sim.turn = sim.turn === 0 ? Math.PI * dir : 0;
    body.angular.addScaledVector(up, FLIP_SPIN * dir);
  };

  canvas.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    toPointer(e);
    const hit = pickCard();
    if (!hit) return;
    sim.grab = {
      local: hit.point.clone().sub(sim.body.position).applyQuaternion(sim.body.quaternion.clone().invert()),
      rotation: sim.body.quaternion.clone(), reach: hit.distance,
      from: hit.point.clone(), target: hit.point.clone()
    };
    press = { x: e.clientX, y: e.clientY, time: performance.now(), point: hit.point.clone() };
    canvas.setPointerCapture?.(e.pointerId);
    canvas.style.cursor = 'grabbing';
    e.preventDefault();
    start();
  });
  canvas.addEventListener('pointermove', e => {
    toPointer(e);
    if (sim.grab) {
      if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6) press = null;
      raycaster.ray.at(sim.grab.reach, sim.grab.target);
      start(); return;
    }
    if (e.pointerType === 'touch') return;
    hovering = !!pickCard();
    canvas.style.cursor = hovering ? 'grab' : '';
  });
  const endGrab = e => {
    if (!sim.grab) return;
    sim.grab = null;
    if (press && e.type === 'pointerup' && performance.now() - press.time < 450) flip(press.point);
    press = null;
    canvas.releasePointerCapture?.(e.pointerId);
    canvas.style.cursor = hovering ? 'grab' : '';
    start();
  };
  canvas.addEventListener('pointerup', endGrab);
  canvas.addEventListener('pointercancel', endGrab);
  canvas.addEventListener('lostpointercapture', endGrab);

  const resize = () => {
    view.width = Math.max(1, container.clientWidth);
    view.height = Math.max(1, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(view.width, view.height, false);
    frameView();
    if (!placed) { placeHanging(sim, layout, !reducedMotion); placed = true; }
    render();
    start();
  };

  new ResizeObserver(resize).observe(container);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  }).observe(container);
  resize();
}

initLanyard();
