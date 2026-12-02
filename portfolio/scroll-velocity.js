/* ============================================
   SCROLL VELOCITY ENGINE — ICON-ONLY SKILLS
   Implements React Bits ScrollVelocity physics:
   - Infinite wrap(-copyWidth, 0, v) across 6 copies
   - Alternating row velocities (+100 / -100)
   - Draggable grab + exponential fling decay
   - Smooth hover pause & scroll velocity surge
   ============================================ */

(() => {
  const wrapEl = document.getElementById('skillsScrollVelocity');
  if (!wrapEl) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wrap = (min, max, v) => {
    const range = max - min;
    if (range <= 0) return 0;
    return ((((v - min) % range) + range) % range) + min;
  };

  let scrollSurge = 0;
  window.addEventListener('wheel', (e) => {
    scrollSurge = Math.max(-4, Math.min(4, e.deltaY * 0.015));
  }, { passive: true });

  const tracks = Array.from(wrapEl.querySelectorAll('.parallax')).map((parallax, index) => {
    const scroller = parallax.querySelector('.scroller');
    const firstCopy = scroller?.querySelector('.scroller-copy');
    if (!scroller || !firstCopy) return null;

    // Duplicate 5 more copies (total 6 copies) for seamless infinite wrap
    for (let i = 1; i < 6; i++) {
      const clone = firstCopy.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      scroller.appendChild(clone);
    }

    const baseVelocity = index % 2 !== 0 ? -90 : 90;
    let baseX = 0;
    let copyWidth = firstCopy.getBoundingClientRect().width || 600;
    let pace = 1;
    let fling = 0;
    let hovered = false;
    const drag = { active: false, pointerId: -1, lastX: 0, lastTime: 0, velocity: 0 };

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => {
        const w = firstCopy.getBoundingClientRect().width;
        if (w > 0) copyWidth = w;
      }).observe(firstCopy);
    }

    parallax.addEventListener('pointerenter', () => { hovered = true; });
    parallax.addEventListener('pointerleave', () => { hovered = false; });

    parallax.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag.active = true;
      drag.pointerId = e.pointerId;
      drag.lastX = e.clientX;
      drag.lastTime = e.timeStamp;
      drag.velocity = 0;
      fling = 0;
      parallax.setPointerCapture?.(e.pointerId);
    });

    parallax.addEventListener('pointermove', (e) => {
      if (!drag.active || e.pointerId !== drag.pointerId) return;
      const dx = e.clientX - drag.lastX;
      const dt = Math.max(e.timeStamp - drag.lastTime, 1);
      drag.lastX = e.clientX;
      drag.lastTime = e.timeStamp;
      baseX += dx;
      drag.velocity += ((dx / dt) * 1000 - drag.velocity) * (1 - Math.exp(-dt / 50));
    });

    const endDrag = (e) => {
      if (!drag.active || e.pointerId !== drag.pointerId) return;
      drag.active = false;
      const resting = e.timeStamp - drag.lastTime > 90;
      fling = resting ? 0 : Math.max(-4000, Math.min(4000, drag.velocity));
      drag.velocity = 0;
      if (parallax.hasPointerCapture?.(e.pointerId)) {
        parallax.releasePointerCapture(e.pointerId);
      }
    };

    parallax.addEventListener('pointerup', endDrag);
    parallax.addEventListener('pointercancel', endDrag);

    return (dtMs) => {
      if (reduceMotion.matches) return;
      const dt = Math.min(dtMs, 64) / 1000;
      const targetPace = drag.active || hovered ? 0.25 : 1;
      pace += (targetPace - pace) * (1 - Math.exp(-dtMs / 150));

      let moveBy = baseVelocity * dt * (1 + Math.abs(scrollSurge) * 0.65);
      let travel = moveBy * pace;

      if (!drag.active && fling !== 0) {
        travel += fling * dt;
        fling *= Math.exp(-dtMs / 420);
        if (Math.abs(fling) < 4) fling = 0;
      }

      baseX += travel;
      const w = firstCopy.getBoundingClientRect().width;
      if (w > 0) copyWidth = w;
      const x = copyWidth > 0 ? wrap(-copyWidth, 0, baseX) : 0;
      scroller.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    };
  }).filter(Boolean);

  let last = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dtMs = now - last;
    last = now;
    scrollSurge *= Math.exp(-dtMs / 180);
    if (Math.abs(scrollSurge) < 0.01) scrollSurge = 0;
    for (let i = 0; i < tracks.length; i++) {
      tracks[i](dtMs);
    }
  }
  requestAnimationFrame(tick);
})();
