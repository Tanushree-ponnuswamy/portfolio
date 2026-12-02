/* ============================================
   SCROLL STACK ENGINE — PROJECTS SECTION
   Implements React Bits ScrollStack physics:
   - Sticky slots with itemStackDistance & itemDistance
   - Perspective scale, dimAmount, blur & tilt
   - Smooth wheel glide + filter tab re-layout
   ============================================ */

(() => {
  const root = document.getElementById('projectsScrollStack');
  const inner = root?.querySelector('.scroll-stack__inner');
  const end = root?.querySelector('.scroll-stack__end');
  if (!root || !inner || !end) return;

  const settings = {
    itemDistance: 80,
    itemStackDistance: 22,
    stackPosition: '10%',
    itemScale: 0.045,
    baseScale: 0.82,
    dimAmount: 0.22,
    blurAmount: 0,
    tiltAmount: 0,
    rotationAmount: 0,
    holdDistance: 160,
    smoothScroll: true
  };

  const resolveOffset = (value, size) => {
    if (typeof value === 'number') return value;
    const text = String(value).trim();
    if (text.endsWith('%')) return (parseFloat(text) / 100) * size;
    return parseFloat(text) || 0;
  };

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cache = new Map();
  let frame = 0;
  let glide = 0;
  let gliding = false;
  let current = 0;
  let goal = 0;
  let written = 0;
  let last = 0;

  const readScroll = () => root.scrollTop;
  const maxScroll = () => Math.max(0, root.scrollHeight - root.clientHeight);
  const writeScroll = (value) => {
    written = value;
    root.scrollTo({ top: value, behavior: 'instant' });
  };

  const write = (key, value, apply) => {
    if (cache.get(key) === value) return false;
    cache.set(key, value);
    apply(value);
    return true;
  };

  function layoutSlots() {
    // Remove old spacers
    inner.querySelectorAll('.scroll-stack__spacer').forEach((el) => el.remove());

    const visibleSlots = Array.from(inner.querySelectorAll('[data-stack-slot]')).filter(
      (slot) => slot.style.display !== 'none'
    );

    visibleSlots.forEach((slot, index) => {
      if (index > 0) {
        const gap = settings.itemDistance - (visibleSlots.length - index) * settings.itemStackDistance;
        const spacer = document.createElement('div');
        spacer.className = 'scroll-stack__spacer';
        spacer.setAttribute('aria-hidden', 'true');
        spacer.style.height = `${Math.max(0, gap)}px`;
        spacer.style.marginTop = `${Math.min(0, gap)}px`;
        inner.insertBefore(spacer, slot);
      }
      slot.style.top = `calc(${settings.stackPosition} + ${index * settings.itemStackDistance}px)`;
      slot.style.marginBottom = `${(visibleSlots.length - 1 - index) * settings.itemStackDistance}px`;
      slot.style.zIndex = String(index + 1);
    });
  }

  function update() {
    frame = 0;
    const slots = Array.from(inner.querySelectorAll('[data-stack-slot]')).filter(
      (slot) => slot.style.display !== 'none'
    );
    if (!slots.length) return;

    const viewHeight = root.clientHeight || 500;
    const viewTop = root.getBoundingClientRect().top + root.clientTop;
    const stackTop = resolveOffset(settings.stackPosition, viewHeight);
    const offset = settings.itemStackDistance;
    const heights = slots.map((slot) => slot.offsetHeight || 240);
    const tops = slots.map((slot) => slot.getBoundingClientRect().top);
    const lastPin = stackTop + (slots.length - 1) * offset;
    const padTop = stackTop;
    const endHeight = settings.holdDistance + Math.max(0, viewHeight - lastPin - heights[heights.length - 1]);

    let moved = write('padTop', padTop, (v) => {
      inner.style.paddingTop = `${v}px`;
    });
    moved = write('endHeight', endHeight, (v) => {
      end.style.height = `${v}px`;
    }) || moved;

    const depths = slots.map(() => 0);
    for (let j = 1; j < slots.length; j++) {
      const pinBefore = viewTop + stackTop + (j - 1) * offset;
      const start = pinBefore + heights[j - 1];
      const span = Math.max(1, start - pinBefore - offset);
      const cover = Math.min(1, Math.max(0, (start - tops[j]) / span));
      for (let i = 0; i < j; i++) depths[i] += cover;
    }

    const dimStep = Math.min(Math.max(settings.dimAmount, 0), 1);
    slots.forEach((slot, i) => {
      const card = slot.firstElementChild;
      if (!card) return;
      const depth = depths[i];
      const lean = Math.min(depth, 1);
      const scale = Math.max(Math.min(settings.baseScale, 1), 1 - depth * settings.itemScale);
      const tilt = -lean * settings.tiltAmount;
      const turn = lean * settings.rotationAmount * (i % 2 ? -1 : 1);
      const blur = depth * settings.blurAmount;
      const dim = 1 - Math.pow(1 - dimStep, depth);

      const transform =
        depth < 0.0005
          ? ''
          : `perspective(1200px) rotateX(${tilt.toFixed(2)}deg) rotate(${turn.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

      write(`transform${i}`, transform, (v) => {
        card.style.transform = v;
      });
      write(`filter${i}`, blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : '', (v) => {
        card.style.filter = v;
      });
      write(`dim${i}`, dim.toFixed(3), (v) => {
        card.style.setProperty('--scroll-stack-dim', v);
      });
    });

    if (moved) schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function step(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (Math.abs(readScroll() - written) > 2) {
      gliding = false;
      glide = 0;
      return;
    }
    current += (goal - current) * (1 - Math.pow(0.9, dt * 60));
    if (Math.abs(goal - current) < 0.5) current = goal;
    writeScroll(current);
    if (current === goal) {
      gliding = false;
      glide = 0;
      return;
    }
    glide = requestAnimationFrame(step);
  }

  function glideTo(value) {
    goal = Math.min(Math.max(value, 0), maxScroll());
    if (motion.matches) {
      writeScroll(goal);
      return;
    }
    if (gliding) return;
    gliding = true;
    current = readScroll();
    written = current;
    last = performance.now();
    glide = requestAnimationFrame(step);
  }

  root.addEventListener('scroll', schedule, { passive: true });

  // Wire up filter tabs to re-layout ScrollStack
  const filterTabs = document.querySelectorAll('.filter-tab');
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      const filter = tab.dataset.filter;
      inner.querySelectorAll('[data-stack-slot]').forEach((slot) => {
        const cats = (slot.dataset.category || '').split(' ');
        const show = filter === 'all' || cats.includes(filter);
        slot.style.display = show ? 'block' : 'none';
      });
      cache.clear();
      root.scrollTop = 0;
      layoutSlots();
      schedule();
    });
  });

  const observer = new ResizeObserver(schedule);
  observer.observe(root);
  observer.observe(inner);
  window.addEventListener('resize', schedule);
  window.__refreshProjectsStack = () => {
    cache.clear();
    layoutSlots();
    schedule();
  };

  layoutSlots();
  update();
})();
