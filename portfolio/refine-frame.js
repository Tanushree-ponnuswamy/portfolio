/* ============================================
   REFINE FRAME ENGINE (HERO PROGRESSIVE REVEAL)
   - 9-level block mosaic [48, 32, 20, 12, 8, 5, 3, 2, 1]
   - 14-strip feathered scanline wipe + specular glint sweep
   - Auto-stages: queued -> generating -> refining -> complete (Ready)
   - Hands off seamlessly to 60 FPS cursor-tracking #heroCanvas
   ============================================ */

(() => {
  const frameEl = document.getElementById('heroRefineFrame');
  const mosaicCanvas = document.getElementById('heroRefineMosaic');
  const chipEl = document.getElementById('heroRefineChip');
  const markEl = document.getElementById('heroRefineMark');
  const labelEl = document.getElementById('heroRefineLabel');
  const srEl = document.getElementById('heroRefineSr');
  if (!frameEl || !mosaicCanvas) return;

  const STAGES = {
    queued: { blur: 4, sat: 0.6, scale: 1.04, opacity: 0.55 },
    generating: { blur: 1.5, sat: 0.8, scale: 1.02, opacity: 0.85 },
    refining: { blur: 0.5, sat: 0.95, scale: 1.005, opacity: 1 },
    complete: { blur: 0, sat: 1, scale: 1, opacity: 1 }
  };
  const TARGET = { queued: 0, generating: 0.5, refining: 0.875, complete: 1 };
  const LABELS = {
    queued: 'Queued',
    generating: 'Generating',
    refining: 'Refining',
    complete: 'Ready'
  };
  const LEVELS = [48, 32, 20, 12, 8, 5, 3, 2, 1];
  const EDGE = 28;
  const STRIPS = 14;
  const STAGE_DURATION = 400;
  const HIDE_AFTER = 1200;

  const ICON_SPIN = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3a9 9 0 1 0 9 9"/></svg>`;
  const ICON_TICK = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>`;

  const sim = { p: 0, raf: 0, last: 0, key: '', w: 0, h: 0, levels: [], glint: null, sent: false };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentStatus = 'queued';
  let hideTimer = null;

  const sourceImg = new Image();
  sourceImg.src = 'frames/center.webp';

  function setStatus(status) {
    currentStatus = status;
    const st = STAGES[status] || STAGES.generating;
    const active = status !== 'complete';

    frameEl.dataset.status = status;
    if (active) {
      frameEl.setAttribute('data-active', '');
      frameEl.setAttribute('data-sweep', '');
    } else {
      frameEl.removeAttribute('data-active');
      frameEl.removeAttribute('data-sweep');
    }

    frameEl.style.setProperty('--rf-blur', `${frameEl.hasAttribute('data-mosaic') ? 0 : st.blur}px`);
    frameEl.style.setProperty('--rf-sat', String(st.sat));
    frameEl.style.setProperty('--rf-scale', `${frameEl.hasAttribute('data-mosaic') ? 1 : st.scale}`);
    frameEl.style.setProperty('--rf-opacity', String(st.opacity));

    if (markEl) {
      markEl.dataset.kind = active ? 'spin' : 'complete';
      markEl.innerHTML = active ? ICON_SPIN : ICON_TICK;
    }
    if (labelEl) labelEl.textContent = LABELS[status] || status;
    if (srEl) srEl.textContent = LABELS[status] || status;

    clearTimeout(hideTimer);
    if (chipEl) {
      chipEl.classList.remove('is-hidden');
      if (status === 'complete') {
        hideTimer = setTimeout(() => {
          chipEl.classList.add('is-hidden');
        }, HIDE_AFTER);
      }
    }
    wake();
  }

  function buildLevels(dpr) {
    const rect = mosaicCanvas.getBoundingClientRect();
    const W = Math.max(1, Math.round(rect.width * dpr));
    const H = Math.max(1, Math.round(rect.height * dpr));
    const key = `${sourceImg.currentSrc}|${W}x${H}`;
    if (sim.key === key) return;
    sim.key = key;
    sim.w = W;
    sim.h = H;
    mosaicCanvas.width = W;
    mosaicCanvas.height = H;

    const iw = sourceImg.naturalWidth;
    const ih = sourceImg.naturalHeight;
    const cover = Math.max(W / iw, H / ih);
    const sw = W / cover;
    const sh = H / cover;
    const sx = (iw - sw) / 2;
    const sy = (ih - sh) / 2;

    const ctx = mosaicCanvas.getContext('2d');
    const glint = ctx ? ctx.createLinearGradient(0, 0, W, 0) : null;
    if (glint) {
      for (const [at, a] of [
        [0, 0], [0.08, 0.1], [0.2, 0.7], [0.32, 1],
        [0.68, 1], [0.8, 0.7], [0.92, 0.1], [1, 0]
      ]) {
        glint.addColorStop(at, `rgba(255, 255, 255, ${a})`);
      }
    }
    sim.glint = glint;

    sim.levels = LEVELS.map((block) => {
      const b = block === 1 ? 1 : Math.max(2, Math.round(block * dpr));
      const full = document.createElement('canvas');
      full.width = W;
      full.height = H;
      const fc = full.getContext('2d');
      if (!fc) return full;

      if (b === 1) {
        fc.imageSmoothingEnabled = true;
        fc.imageSmoothingQuality = 'high';
        fc.drawImage(sourceImg, sx, sy, sw, sh, 0, 0, W, H);
        return full;
      }

      const small = document.createElement('canvas');
      small.width = Math.max(1, Math.round(W / b));
      small.height = Math.max(1, Math.round(H / b));
      const sc = small.getContext('2d');
      if (sc) {
        sc.imageSmoothingEnabled = true;
        sc.imageSmoothingQuality = 'high';
        sc.drawImage(sourceImg, sx, sy, sw, sh, 0, 0, small.width, small.height);
      }
      fc.imageSmoothingEnabled = false;
      fc.drawImage(small, 0, 0, W, H);
      return full;
    });
  }

  function tick(now) {
    if (!sourceImg.naturalWidth) {
      sim.raf = 0;
      return;
    }

    const dt = Math.min(0.05, sim.last ? (now - sim.last) / 1000 : 0.016);
    sim.last = now;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    buildLevels(dpr);

    const n = sim.levels.length - 1;
    const target = TARGET[currentStatus] ?? sim.p;
    const rate = reduceMotion ? 1e9 : 1 / (n * (STAGE_DURATION / 1000));
    const step = rate * dt;

    if (target < sim.p) sim.p = target;
    else if (target - sim.p <= step) sim.p = target;
    else sim.p += step;

    const ctx = mosaicCanvas.getContext('2d');
    if (ctx && sim.levels.length) {
      const L = sim.p * n;
      const i = Math.min(n, Math.floor(L + 1e-6));
      const frac = L - i;

      ctx.globalAlpha = 1;
      ctx.drawImage(sim.levels[i], 0, 0);

      if (i < n && frac > 0) {
        const edge = EDGE * dpr;
        const front = frac * (sim.h + edge) - edge / 2;
        const top = Math.max(0, Math.floor(front - edge / 2));
        if (top > 0) ctx.drawImage(sim.levels[i + 1], 0, 0, sim.w, top, 0, 0, sim.w, top);

        const sh = edge / STRIPS;
        for (let k = 0; k < STRIPS; k += 1) {
          const y = front - edge / 2 + k * sh;
          if (y + sh <= 0 || y >= sim.h) continue;
          const t = 1 - (k + 0.5) / STRIPS;
          ctx.globalAlpha = t * t * (3 - 2 * t);
          const y0 = Math.max(0, y);
          const h0 = Math.min(sim.h, y + sh) - y0;
          if (h0 > 0) ctx.drawImage(sim.levels[i + 1], 0, y0, sim.w, h0, 0, y0, sim.w, h0);
        }

        ctx.globalAlpha = 1;
        if (!reduceMotion && sim.glint && front > 0 && front < sim.h) {
          ctx.fillStyle = sim.glint;
          ctx.globalAlpha = 0.12;
          ctx.fillRect(0, front - 2 * dpr, sim.w, 4 * dpr);
          ctx.globalAlpha = 0.3;
          ctx.fillRect(0, front - dpr, sim.w, 2 * dpr);
          ctx.globalAlpha = 1;
        }
      }
    }

    const done = sim.p >= 1;
    if (done !== sim.sent) {
      sim.sent = done;
      if (done) {
        frameEl.setAttribute('data-resolved', '');
        document.getElementById('stage')?.classList.add('is-revealed');
        document.body.classList.remove('is-intro-locked');
      } else {
        frameEl.removeAttribute('data-resolved');
      }
    }

    const keep = (!reduceMotion && currentStatus !== 'complete') || Math.abs(target - sim.p) > 0.0005;
    sim.raf = keep ? requestAnimationFrame(tick) : 0;
    if (!keep) sim.last = 0;
  }

  function wake() {
    if (!sim.raf) sim.raf = requestAnimationFrame(tick);
  }

  function startSequence() {
    frameEl.setAttribute('data-mosaic', '');
    setStatus('queued');
    setTimeout(() => setStatus('generating'), 350);
    setTimeout(() => setStatus('refining'), 1150);
    setTimeout(() => setStatus('complete'), 2000);
  }

  if (sourceImg.complete && sourceImg.naturalWidth) {
    startSequence();
  } else {
    sourceImg.addEventListener('load', startSequence, { once: true });
    sourceImg.addEventListener('error', () => {
      document.getElementById('stage')?.classList.add('is-revealed');
      document.body.classList.remove('is-intro-locked');
    }, { once: true });
  }
})();
