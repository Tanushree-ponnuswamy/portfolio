/* ============================================
   TANUSHREE P — ZERO-GHOSTING 60 FPS CANVAS RENDERER
   - Preloads 64 WebP frames (frames/00.webp..63.webp) + center.webp
   - Shortest-path circular angular lerp (lerpAngle, factor 0.26)
   - 12% center deadzone for direct eye contact (center.webp)
   - Draws EXACTLY ONE crisp frame at 100% opacity (zero ghosting)
   - Custom magnetic cursor dot + trailing aura ring
   ============================================ */

(() => {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const BG_HEX = '#E2DED8'; // matches original video background exactly
    const FRAME_COUNT = 64;
    const LERP_FACTOR = 0.26;
    const FACE_CENTER = { x: 0.50, y: 0.34 };

    // Custom Magnetic Cursor
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    let mouseX = window.innerWidth * 0.5;
    let mouseY = window.innerHeight * 0.5;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener('pointermove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (dot) {
            dot.style.left = `${mouseX}px`;
            dot.style.top = `${mouseY}px`;
        }
    }, { passive: true });

    document.querySelectorAll('a, button, .link-card').forEach((el) => {
        el.addEventListener('pointerenter', () => ring && ring.classList.add('is-hover'));
        el.addEventListener('pointerleave', () => ring && ring.classList.remove('is-hover'));
    });

    // Preload 64 WebP frames + center.webp
    const frames = new Array(FRAME_COUNT);
    const centerImg = new Image();
    let centerReady = false;
    centerImg.onload = () => { centerReady = true; };
    centerImg.src = 'frames/center.webp';
    if (centerImg.complete && centerImg.naturalWidth > 0) centerReady = true;

    for (let i = 0; i < FRAME_COUNT; i++) {
        const img = new Image();
        img.src = `frames/${String(i).padStart(2, '0')}.webp`;
        frames[i] = img;
    }

    let smoothedAngle = 0;

    const lerpAngle = (a, b, t) => {
        let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (diff < -Math.PI) diff += Math.PI * 2;
        return a + diff * t;
    };

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    function render() {
        requestAnimationFrame(render);

        ringX += (mouseX - ringX) * 0.18;
        ringY += (mouseY - ringY) * 0.18;
        if (ring) {
            ring.style.left = `${ringX}px`;
            ring.style.top = `${ringY}px`;
        }

        const vw = window.innerWidth;
        const vh = window.innerHeight;

        ctx.fillStyle = BG_HEX;
        ctx.fillRect(0, 0, vw, vh);

        if (!centerReady) return;

        // Object-fit: cover across full viewport
        const scale = Math.max(vw / centerImg.width, vh / centerImg.height);
        const drawW = centerImg.width * scale;
        const drawH = centerImg.height * scale;
        const drawX = (vw - drawW) * 0.5;
        const drawY = (vh - drawH) * 0.5;

        const faceX = drawX + drawW * FACE_CENTER.x;
        const faceY = drawY + drawH * FACE_CENTER.y;

        const dx = mouseX - faceX;
        const dy = mouseY - faceY;
        const dist = Math.hypot(dx, dy);
        const deadzone = Math.min(vw, vh) * 0.12;

        let activeImg = centerImg;
        if (dist >= deadzone) {
            const targetAngle = Math.atan2(dy, dx);
            smoothedAngle = lerpAngle(smoothedAngle, targetAngle, LERP_FACTOR);
            const norm = ((smoothedAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
            const idx = Math.round((norm / (Math.PI * 2)) * FRAME_COUNT) % FRAME_COUNT;
            const candidate = frames[idx];
            if (candidate && candidate.complete && candidate.naturalWidth > 0) {
                activeImg = candidate;
            }
        }

        // Draw EXACTLY ONE crisp frame at 100% opacity (zero ghosting)
        ctx.globalAlpha = 1;
        ctx.drawImage(activeImg, drawX, drawY, drawW, drawH);
    }

    requestAnimationFrame(render);
})();

/* ============================================
   3D BACK-TO-FRONT ZOOM TUNNEL SCROLL ENGINE
   - Full-page presentation with zero default scrollbar
   - Smooth 3D scale/depth transition between sections (~1.1s GSAP)
   - Wheel, trackpad, touch swipe, keyboard & dot indicators
   - Respects internal page scrolling before triggering transition
   ============================================ */
(() => {
    const pages = document.querySelectorAll('.scroll-page');
    const dots = document.querySelectorAll('.page-dot');
    if (!pages.length) return;

    let currentIndex = 0;
    let isAnimating = false;
    let wheelAccumulator = 0;
    let wheelTimer = null;
    let touchStartY = 0;

    // Ensure initial state
    pages.forEach((p, idx) => {
        if (idx === 0) {
            p.style.display = 'block';
            p.style.opacity = '1';
            p.style.transform = 'scale(1)';
        } else {
            p.style.display = 'none';
            p.style.opacity = '0';
        }
    });

    const navLinks = document.querySelectorAll('.navbar a');

    function updateDots(newIdx) {
        dots.forEach((dot, idx) => {
            if (idx === newIdx) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
        navLinks.forEach((link, idx) => {
            if (idx === newIdx) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    function navigateToPage(targetIdx) {
        if (targetIdx === currentIndex || isAnimating) return;
        if (targetIdx < 0 || targetIdx >= pages.length) return;

        isAnimating = true;
        const goingForward = targetIdx > currentIndex;
        const currPage = pages[currentIndex];
        const nextPage = pages[targetIdx];

        updateDots(targetIdx);

        // Prep next page
        nextPage.style.display = 'block';
        nextPage.scrollTop = 0;

        if (window.gsap) {
            if (goingForward) {
                // Outgoing page zooms forward towards viewer & fades out
                gsap.to(currPage, {
                    scale: 1.18,
                    opacity: 0,
                    filter: 'blur(6px)',
                    duration: 1.05,
                    ease: 'power2.inOut',
                    onComplete: () => {
                        currPage.style.display = 'none';
                        gsap.set(currPage, { scale: 1, filter: 'blur(0px)' });
                    }
                });

                // Incoming page arrives from deep back (starts smaller & blurred)
                gsap.fromTo(nextPage,
                    { scale: 0.82, opacity: 0, filter: 'blur(10px)' },
                    {
                        scale: 1,
                        opacity: 1,
                        filter: 'blur(0px)',
                        duration: 1.1,
                        ease: 'power2.out',
                        onComplete: () => {
                            isAnimating = false;
                            currentIndex = targetIdx;
                        }
                    }
                );
            } else {
                // Outgoing page shrinks back into the distance & fades out
                gsap.to(currPage, {
                    scale: 0.82,
                    opacity: 0,
                    filter: 'blur(8px)',
                    duration: 1.05,
                    ease: 'power2.inOut',
                    onComplete: () => {
                        currPage.style.display = 'none';
                        gsap.set(currPage, { scale: 1, filter: 'blur(0px)' });
                    }
                });

                // Incoming page zooms in from front
                gsap.fromTo(nextPage,
                    { scale: 1.18, opacity: 0, filter: 'blur(6px)' },
                    {
                        scale: 1,
                        opacity: 1,
                        filter: 'blur(0px)',
                        duration: 1.1,
                        ease: 'power2.out',
                        onComplete: () => {
                            isAnimating = false;
                            currentIndex = targetIdx;
                        }
                    }
                );
            }
        } else {
            // Fallback if GSAP is not yet loaded
            currPage.style.display = 'none';
            currPage.style.opacity = '0';
            nextPage.style.display = 'block';
            nextPage.style.opacity = '1';
            currentIndex = targetIdx;
            isAnimating = false;
        }
    }

    // Expose globally for nav buttons, pills and links
    window.navigateToPage = navigateToPage;

    // Check if current page can scroll internally
    function canScrollInternal(curr, deltaY) {
        const atBottom = curr.scrollTop + curr.clientHeight >= curr.scrollHeight - 10;
        const atTop = curr.scrollTop <= 5;
        const hasOverflow = curr.scrollHeight > curr.clientHeight + 10;

        if (!hasOverflow) return false;

        // Scrolling down but not yet at bottom -> let it scroll internally
        if (deltaY > 0 && !atBottom) return true;
        // Scrolling up but not yet at top -> let it scroll internally
        if (deltaY < 0 && !atTop) return true;

        return false;
    }

    // Wheel & Trackpad listener
    window.addEventListener('wheel', (e) => {
        if (isAnimating) {
            e.preventDefault();
            return;
        }

        const curr = pages[currentIndex];
        if (canScrollInternal(curr, e.deltaY)) {
            // Allow natural scroll inside the page
            return;
        }

        e.preventDefault();
        wheelAccumulator += e.deltaY;
        clearTimeout(wheelTimer);

        wheelTimer = setTimeout(() => {
            wheelAccumulator = 0;
        }, 150);

        const THRESHOLD = 35;
        if (Math.abs(wheelAccumulator) >= THRESHOLD) {
            if (wheelAccumulator > 0) {
                navigateToPage(currentIndex + 1);
            } else {
                navigateToPage(currentIndex - 1);
            }
            wheelAccumulator = 0;
        }
    }, { passive: false });

    // Touch support (mobile & tablet swipe)
    window.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length) {
            touchStartY = e.touches[0].clientY;
        }
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
        if (isAnimating || !e.changedTouches || !e.changedTouches.length) return;
        const deltaY = touchStartY - e.changedTouches[0].clientY;
        const curr = pages[currentIndex];

        if (canScrollInternal(curr, deltaY)) return;

        const TOUCH_THRESHOLD = 45;
        if (Math.abs(deltaY) > TOUCH_THRESHOLD) {
            if (deltaY > 0) {
                navigateToPage(currentIndex + 1);
            } else {
                navigateToPage(currentIndex - 1);
            }
        }
    }, { passive: true });

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
        if (isAnimating) return;
        if (['input', 'textarea'].includes(document.activeElement.tagName.toLowerCase())) return;

        if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
            e.preventDefault();
            navigateToPage(currentIndex + 1);
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            e.preventDefault();
            navigateToPage(currentIndex - 1);
        } else if (e.key === 'Home') {
            e.preventDefault();
            navigateToPage(0);
        } else if (e.key === 'End') {
            e.preventDefault();
            navigateToPage(pages.length - 1);
        }
    });

    // Page indicator dots click
    dots.forEach((dot) => {
        dot.addEventListener('click', () => {
            const idx = parseInt(dot.getAttribute('data-page'), 10);
            if (!isNaN(idx)) navigateToPage(idx);
        });
    });

    // Hook top navigation pill links: direct page navigation
    navLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const idx = parseInt(link.getAttribute('data-page'), 10);
            if (!isNaN(idx)) navigateToPage(idx);
        });
    });

    // Hero buttons: "Let's Talk" -> 7
    const talkBtn = document.querySelector('.hero-actions a[href="#contact"]');
    if (talkBtn) {
        talkBtn.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToPage(7);
        });
    }
})();
