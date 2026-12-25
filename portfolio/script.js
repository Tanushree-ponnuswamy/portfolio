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

    // Custom Magnetic Cursor + Ambient Light
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    const ambientLight = document.getElementById('ambientLight');
    let mouseX = window.innerWidth * FACE_CENTER.x;
    let mouseY = window.innerHeight * FACE_CENTER.y;
    let ringX = mouseX;
    let ringY = mouseY;
    let hasPointerMoved = false;

    window.addEventListener('pointermove', (e) => {
        hasPointerMoved = true;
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

    window.__activePortfolioPage = 0;

    // Load center.webp first, then defer 64 interactive frames until idle
    const frames = new Array(FRAME_COUNT);
    const centerImg = new Image();
    let centerReady = false;
    let framesQueued = false;
    function preloadInteractiveFrames() {
        if (framesQueued) return;
        framesQueued = true;
        for (let i = 0; i < FRAME_COUNT; i++) {
            const img = new Image();
            img.decoding = 'async';
            img.src = `frames/${String(i).padStart(2, '0')}.webp`;
            frames[i] = img;
        }
    }
    centerImg.onload = () => {
        centerReady = true;
        if ('requestIdleCallback' in window) {
            requestIdleCallback(preloadInteractiveFrames, { timeout: 1200 });
        } else {
            setTimeout(preloadInteractiveFrames, 250);
        }
    };
    centerImg.src = 'frames/center.webp';

    let smoothedAngle = 0;

    const lerpAngle = (a, b, t) => {
        let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (diff < -Math.PI) diff += Math.PI * 2;
        return a + diff * t;
    };

    const getBox = () => {
        const stage = canvas.closest('.hero-3d-stage');
        if (stage) {
            return {
                w: Math.max(240, stage.clientWidth || 340),
                h: Math.max(320, stage.clientHeight || 460),
                isCard: true
            };
        }
        const host = canvas.closest('.id-photo');
        if (host) {
            return {
                w: Math.max(180, host.clientWidth || 260),
                h: Math.max(220, host.clientHeight || 310),
                isCard: true
            };
        }
        return { w: window.innerWidth, h: window.innerHeight, isCard: false };
    };

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const { w, h } = getBox();
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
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
        if (ambientLight) {
            ambientLight.style.setProperty('--light-x', `${ringX}px`);
            ambientLight.style.setProperty('--light-y', `${ringY}px`);
        }

        if (document.hidden || window.__activePortfolioPage !== 0 || !centerReady) return;

        const { w: vw, h: vh, isCard } = getBox();

        ctx.clearRect(0, 0, vw, vh);

        // Object-fit: cover across container
        const scale = Math.max(vw / centerImg.width, vh / centerImg.height);
        const drawW = centerImg.width * scale;
        const drawH = centerImg.height * scale;
        const drawX = (vw - drawW) * 0.5;
        const drawY = (vh - drawH) * (isCard ? 0.18 : 0.5);

        const rect = isCard ? canvas.getBoundingClientRect() : { left: 0, top: 0 };
        const faceX = rect.left + drawX + drawW * FACE_CENTER.x;
        const faceY = rect.top + drawY + drawH * FACE_CENTER.y;

        const dx = mouseX - faceX;
        const dy = mouseY - faceY;
        const dist = Math.hypot(dx, dy);
        const deadzone = isCard ? 28 : Math.min(vw, vh) * 0.12;

        let activeImg = centerImg;
        if (hasPointerMoved && dist >= deadzone) {
            const targetAngle = Math.atan2(dy, dx);
            smoothedAngle = lerpAngle(smoothedAngle, targetAngle, LERP_FACTOR);
            const norm = ((smoothedAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
            const idx = Math.round((norm / (Math.PI * 2)) * FRAME_COUNT) % FRAME_COUNT;
            const candidate = frames[idx];
            if (candidate && candidate.complete && candidate.naturalWidth > 0) {
                activeImg = candidate;
            }
        }

        // Key out neutral backdrop once per frame and cache on offscreen canvas
        if (!window.__keyedHeroFrames) window.__keyedHeroFrames = new WeakMap();
        let drawSource = activeImg;
        if (activeImg && activeImg.width && activeImg.height) {
            let cached = window.__keyedHeroFrames.get(activeImg);
            if (!cached) {
                const off = document.createElement('canvas');
                off.width = activeImg.width;
                off.height = activeImg.height;
                const octx = off.getContext('2d', { willReadFrequently: true });
                octx.drawImage(activeImg, 0, 0);
                try {
                    const imgData = octx.getImageData(0, 0, off.width, off.height);
                    const d = imgData.data;
                    const bgR = d[0], bgG = d[1], bgB = d[2];
                    for (let i = 0; i < d.length; i += 4) {
                        const r = d[i], g = d[i + 1], b = d[i + 2];
                        const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
                        const sat = Math.max(r, g, b) - Math.min(r, g, b);
                        if (dist < 42 && sat < 24) {
                            d[i + 3] = 0;
                        } else if (dist < 72 && sat < 30) {
                            d[i + 3] = Math.round(((dist - 42) / 30) * 255);
                        }
                    }
                    octx.putImageData(imgData, 0, 0);
                } catch (_) {
                    // Fallback if canvas is tainted on file://
                }
                window.__keyedHeroFrames.set(activeImg, off);
                cached = off;
            }
            drawSource = cached;
        }

        // Draw EXACTLY ONE crisp transparent-background frame
        ctx.globalAlpha = 1;
        ctx.drawImage(drawSource, drawX, drawY, drawW, drawH);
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
    const navMeasureRange = document.createRange();
    navLinks.forEach((link) => {
        navMeasureRange.selectNodeContents(link);
        const textWidth = navMeasureRange.getBoundingClientRect().width;
        if (textWidth > 0) {
            link.style.setProperty('--nav-w', `${Math.ceil(textWidth + 28)}px`);
        }
    });

    function updateDots(newIdx) {
        document.body.classList.toggle('noir-active', newIdx > 0);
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
                link.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            } else {
                link.classList.remove('active');
            }
        });
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function navigateToPage(targetIdx, forceForward = false) {
        if (document.body.classList.contains('is-intro-locked')) return;
        if (targetIdx === currentIndex || isAnimating) return;
        if (targetIdx < 0 || targetIdx >= pages.length) return;

        isAnimating = true;
        window.__activePortfolioPage = targetIdx;
        const goingForward = forceForward || targetIdx > currentIndex;
        const currPage = pages[currentIndex];
        const nextPage = pages[targetIdx];

        updateDots(targetIdx);
        window.dispatchEvent(new CustomEvent('portfolio:pagechange', { detail: { index: targetIdx } }));

        // Prep next page
        nextPage.style.display = 'block';
        nextPage.scrollTop = 0;

        if (window.gsap && !prefersReducedMotion) {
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

    const projectsStackEl = document.getElementById('projectsScrollStack');
    const projectSlots = projectsStackEl
        ? Array.from(projectsStackEl.querySelectorAll('[data-stack-slot]'))
        : [];
    let projectIdx = 0;
    let lastProjectStepAt = 0;
    let projectScrollTween = null;
    let projectTargetTops = [];

    function measureProjectTargets() {
        if (!projectsStackEl || !projectSlots.length) return;
        const prevScroll = projectsStackEl.scrollTop;
        projectsStackEl.scrollTop = 0;
        const maxScroll = Math.max(0, projectsStackEl.scrollHeight - projectsStackEl.clientHeight);
        projectTargetTops = projectSlots.map((slot, idx) => {
            if (idx === 0) return 0;
            if (idx === projectSlots.length - 1) return maxScroll;
            const stackTop = projectsStackEl.clientHeight * 0.10 + idx * 22;
            return Math.max(0, Math.min(maxScroll, slot.offsetTop - stackTop));
        });
        projectsStackEl.scrollTop = prevScroll;
    }

    function getProjectTargetTop(idx) {
        if (!projectTargetTops.length) measureProjectTargets();
        const clamped = Math.max(0, Math.min(projectSlots.length - 1, idx));
        return projectTargetTops[clamped] ?? 0;
    }

    function goToProject(idx, immediate = false) {
        if (!projectsStackEl || !projectSlots.length) return;
        projectIdx = Math.max(0, Math.min(projectSlots.length - 1, idx));
        const targetTop = getProjectTargetTop(projectIdx);
        if (projectScrollTween) projectScrollTween.kill();
        if (immediate || !window.gsap || prefersReducedMotion) {
            projectsStackEl.scrollTop = targetTop;
            projectsStackEl.dispatchEvent(new Event('scroll'));
            return;
        }
        projectScrollTween = gsap.to(projectsStackEl, {
            scrollTop: targetTop,
            duration: 0.55,
            ease: 'power2.inOut',
            onUpdate: () => {
                projectsStackEl.dispatchEvent(new Event('scroll'));
            }
        });
    }

    function handleProjectsScroll(deltaY) {
        if (!projectsStackEl || currentIndex !== 2 || !projectSlots.length) return false;
        const now = performance.now();
        if (now - lastProjectStepAt < 420) return true;

        if (deltaY > 0 && projectIdx < projectSlots.length - 1) {
            lastProjectStepAt = now;
            goToProject(projectIdx + 1);
            return true;
        }
        if (deltaY < 0 && projectIdx > 0) {
            lastProjectStepAt = now;
            goToProject(projectIdx - 1);
            return true;
        }
        return false;
    }

    let lastPageBeforeProjects = 0;
    window.addEventListener('portfolio:pagechange', (e) => {
        const nextPage = e.detail?.index;
        if (nextPage === 2) {
            setTimeout(() => {
                window.__refreshProjectsStack?.();
                measureProjectTargets();
                goToProject(lastPageBeforeProjects > 2 ? projectSlots.length - 1 : 0, true);
            }, 60);
        }
        if (typeof nextPage === 'number' && nextPage !== 2) {
            lastPageBeforeProjects = nextPage;
        }
    });
    window.addEventListener('resize', () => {
        if (currentIndex === 2) {
            measureProjectTargets();
            goToProject(projectIdx, true);
        } else {
            projectTargetTops = [];
        }
    });

    // Wheel & Trackpad listener
    window.addEventListener('wheel', (e) => {
        if (document.body.classList.contains('is-intro-locked') || isAnimating) {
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

        const THRESHOLD = 15;
        if (Math.abs(wheelAccumulator) >= THRESHOLD) {
            const dir = wheelAccumulator > 0 ? 1 : -1;
            wheelAccumulator = 0;
            if (currentIndex === 2 && handleProjectsScroll(dir)) return;
            if (currentIndex === 3 && handleSkillsScroll(dir)) return;
            if (currentIndex === 4 && window.__stepCertCarousel?.(dir)) return;
            if (dir > 0) {
                const isWrap = currentIndex === pages.length - 1;
                navigateToPage(isWrap ? 0 : currentIndex + 1, isWrap);
            } else {
                navigateToPage(currentIndex - 1);
            }
        }
    }, { passive: false });

    // Touch support (mobile & tablet swipe)
    window.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length) {
            touchStartY = e.touches[0].clientY;
        }
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
        if (document.body.classList.contains('is-intro-locked') || isAnimating || !e.changedTouches || !e.changedTouches.length) return;
        const deltaY = touchStartY - e.changedTouches[0].clientY;
        const curr = pages[currentIndex];

        if (canScrollInternal(curr, deltaY)) return;

        const TOUCH_THRESHOLD = 45;
        if (Math.abs(deltaY) > TOUCH_THRESHOLD) {
            const dir = deltaY > 0 ? 1 : -1;
            if (currentIndex === 2 && handleProjectsScroll(dir)) return;
            if (currentIndex === 3 && handleSkillsScroll(dir)) return;
            if (currentIndex === 4 && window.__stepCertCarousel?.(dir)) return;
            if (dir > 0) {
                const isWrap = currentIndex === pages.length - 1;
                navigateToPage(isWrap ? 0 : currentIndex + 1, isWrap);
            } else {
                navigateToPage(currentIndex - 1);
            }
        }
    }, { passive: true });

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
        if (document.body.classList.contains('is-intro-locked') || isAnimating) return;
        if (['input', 'textarea'].includes(document.activeElement.tagName.toLowerCase())) return;

        if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
            e.preventDefault();
            if (currentIndex === 2 && handleProjectsScroll(120)) return;
            if (currentIndex === 3 && handleSkillsScroll(1)) return;
            if (currentIndex === 4 && window.__stepCertCarousel?.(1)) return;
            const isWrap = currentIndex === pages.length - 1;
            navigateToPage(isWrap ? 0 : currentIndex + 1, isWrap);
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            e.preventDefault();
            if (currentIndex === 2 && handleProjectsScroll(-120)) return;
            if (currentIndex === 3 && handleSkillsScroll(-1)) return;
            if (currentIndex === 4 && window.__stepCertCarousel?.(-1)) return;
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
    const topNavbar = document.querySelector('.navbar');
    navLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const idx = parseInt(link.getAttribute('data-page'), 10);
            if (!isNaN(idx)) navigateToPage(idx);
            if (e.detail > 0) link.blur();
        });
    });
    if (topNavbar) {
        topNavbar.addEventListener('pointerleave', () => {
            if (topNavbar.contains(document.activeElement)) {
                document.activeElement.blur();
            }
        });
    }

    // Hero buttons: "Let's Talk" -> 5
    const talkBtn = document.querySelector('.hero-actions a[href="#contact"]');
    if (talkBtn) {
        talkBtn.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToPage(5);
        });
    }

    // Cross-link from Projects to Experience
    document.querySelectorAll('a[data-page]:not(.navbar a)').forEach((el) => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            const idx = parseInt(el.getAttribute('data-page'), 10);
            if (!isNaN(idx)) navigateToPage(idx);
        });
    });

    // Scroll-down cue -> About (Page 1)
    const scrollCue = document.getElementById('scrollDownCue');
    if (scrollCue) {
        scrollCue.addEventListener('click', () => navigateToPage(1));
        scrollCue.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') navigateToPage(1);
        });
    }

    // Back-to-top button -> Home (Page 0)
    const backToTopBtn = document.getElementById('backToTopBtn');
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => navigateToPage(0));
    }

    // About Stat Count-Up Animation
    let statsAnimated = false;
    function animateAboutStats() {
        if (statsAnimated) return;
        statsAnimated = true;
        document.querySelectorAll('.stat-number[data-count]').forEach((el) => {
            const target = parseFloat(el.dataset.count);
            const decimals = parseInt(el.dataset.decimals || '0', 10);
            const suffix = el.dataset.suffix || '';
            const start = performance.now();
            const dur = 900;
            function step(now) {
                const t = Math.min(1, (now - start) / dur);
                const val = target * (1 - Math.pow(1 - t, 3));
                el.textContent = `${val.toFixed(decimals)}${suffix}`;
                if (t < 1) requestAnimationFrame(step);
                else el.textContent = `${target.toFixed(decimals)}${suffix}`;
            }
            requestAnimationFrame(step);
        });
    }

    // About Magical Letter-by-Letter Reveal
    const aboutMagicQuote = document.getElementById('aboutMagicQuote');
    if (aboutMagicQuote) {
        const rawText = aboutMagicQuote.textContent.replace(/\s+/g, ' ').trim();
        aboutMagicQuote.setAttribute('aria-label', rawText);
        aboutMagicQuote.textContent = '';
        let charIdx = 0;
        const words = rawText.split(' ');
        words.forEach((word, wIdx) => {
            const wordSpan = document.createElement('span');
            wordSpan.className = 'magic-word';
            wordSpan.setAttribute('aria-hidden', 'true');
            for (const ch of word) {
                const charSpan = document.createElement('span');
                charSpan.className = 'magic-char';
                charSpan.textContent = ch;
                charSpan.style.setProperty('--char-delay', `${charIdx * 18}ms`);
                wordSpan.appendChild(charSpan);
                charIdx++;
            }
            aboutMagicQuote.appendChild(wordSpan);
            if (wIdx < words.length - 1) {
                aboutMagicQuote.appendChild(document.createTextNode(' '));
            }
        });
    }

    let magicRevealTimer = null;
    function revealAboutMagicText() {
        if (!aboutMagicQuote) return;
        clearTimeout(magicRevealTimer);
        aboutMagicQuote.classList.add('is-magic-reset');
        aboutMagicQuote.classList.remove('is-magic-visible');
        void aboutMagicQuote.offsetWidth;
        aboutMagicQuote.classList.remove('is-magic-reset');
        void aboutMagicQuote.offsetWidth;
        requestAnimationFrame(() => {
            aboutMagicQuote.classList.add('is-magic-visible');
        });
    }

    // Staggered pill delays for Skills
    document.querySelectorAll('#skills .skill-cluster').forEach((cluster, cIdx) => {
        cluster.querySelectorAll('.cluster-pill').forEach((pill, pIdx) => {
            pill.style.setProperty('--pill-delay', `${cIdx * 90 + pIdx * 35 + 120}ms`);
        });
    });

    function replaySectionAnimation(sectionId) {
        const el = document.getElementById(sectionId);
        if (!el) return;
        el.classList.remove('is-animated');
        void el.offsetWidth;
        el.classList.add('is-animated');
    }

    const skillOrbitVideo = document.getElementById('skillOrbitVideo');
    const skillsSection = document.getElementById('skills');
    let skillsZoom = 0;
    let lastSkillsStepAt = 0;
    let lastPageBeforeSkills = 0;

    function setSkillsZoom(level) {
        skillsZoom = Math.max(0, Math.min(2, level));
        if (skillsSection) {
            skillsSection.setAttribute('data-zoom', String(skillsZoom));
        }
        window.dispatchEvent(new CustomEvent('portfolio:skillszoom', { detail: { zoom: skillsZoom } }));
    }

    function handleSkillsScroll(dir) {
        if (!skillsSection || currentIndex !== 3) return false;
        const now = performance.now();
        if (now - lastSkillsStepAt < 420) return true;
        if (dir > 0 && skillsZoom < 2) {
            lastSkillsStepAt = now;
            setSkillsZoom(skillsZoom + 1);
            return true;
        }
        if (dir < 0 && skillsZoom > 0) {
            lastSkillsStepAt = now;
            setSkillsZoom(skillsZoom - 1);
            return true;
        }
        return false;
    }

    window.addEventListener('portfolio:pagechange', (e) => {
        const targetIdx = e.detail?.index;
        if (targetIdx === 1) {
            clearTimeout(magicRevealTimer);
            magicRevealTimer = setTimeout(revealAboutMagicText, 240);
            setTimeout(animateAboutStats, 350);
        } else if (aboutMagicQuote) {
            clearTimeout(magicRevealTimer);
            aboutMagicQuote.classList.add('is-magic-reset');
            aboutMagicQuote.classList.remove('is-magic-visible');
            void aboutMagicQuote.offsetWidth;
            aboutMagicQuote.classList.remove('is-magic-reset');
        }
        if (targetIdx === 2) setTimeout(() => window.__refreshProjectsStack?.(), 120);
        if (targetIdx === 3) {
            setTimeout(() => replaySectionAnimation('skills'), 180);
            setSkillsZoom(lastPageBeforeSkills > 3 ? 2 : 0);
            if (skillOrbitVideo) {
                skillOrbitVideo.currentTime = 0;
                skillOrbitVideo.play().catch(() => { });
            }
        } else {
            if (skillOrbitVideo) skillOrbitVideo.pause();
            if (typeof targetIdx === 'number') lastPageBeforeSkills = targetIdx;
        }
        if (targetIdx === 4) setTimeout(() => replaySectionAnimation('certificates'), 180);
    });

    // Contact Copy-to-Clipboard Email + Toast
    const copyBtn = document.getElementById('copyEmailBtn');
    const copyToast = document.getElementById('copyToast');
    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText('tanushreeponnuswamy2007@gmail.com');
            } catch (_) {
                // Fallback ignored if clipboard blocked
            }
            if (copyToast) {
                copyToast.classList.add('is-shown');
                setTimeout(() => copyToast.classList.remove('is-shown'), 2000);
            }
        });
    }

    // Contact Form Direct Email Delivery via FormSubmit AJAX
    const contactForm = document.getElementById('contactForm');
    const contactSubmitBtn = document.getElementById('contactSubmitBtn');
    const contactFormStatus = document.getElementById('contactFormStatus');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = contactForm.querySelector('[name="name"]')?.value.trim() || '';
            const email = contactForm.querySelector('[name="email"]')?.value.trim() || '';
            const message = contactForm.querySelector('[name="message"]')?.value.trim() || '';
            if (!name || !email || !message) return;

            const btnText = contactSubmitBtn?.querySelector('span');
            if (contactSubmitBtn) contactSubmitBtn.disabled = true;
            if (btnText) btnText.textContent = 'Sending...';
            if (contactFormStatus) {
                contactFormStatus.style.color = '#646875';
                contactFormStatus.textContent = 'Delivering your message...';
            }

            try {
                const res = await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json'
                    },
                    body: JSON.stringify({ name, email, message })
                });
                const data = await res.json().catch(() => ({}));
                if (res.ok && data.ok) {
                    if (contactFormStatus) {
                        contactFormStatus.style.color = '#1E1D1B';
                        contactFormStatus.textContent = 'Message sent! Thank you for reaching out.';
                    }
                    contactForm.reset();
                } else {
                    throw new Error(data.error || 'Submission failed');
                }
            } catch (err) {
                if (contactFormStatus) {
                    contactFormStatus.style.color = '#B91C1C';
                    contactFormStatus.textContent = err.message && err.message.includes('SMTP_PASS')
                        ? 'SMTP_PASS is not set in .env yet. Add your Gmail App Password to send via SMTP.'
                        : 'Could not send right now. Please email tanushreeponnuswamy2007@gmail.com directly.';
                }
            } finally {
                if (contactSubmitBtn) contactSubmitBtn.disabled = false;
                if (btnText) btnText.textContent = 'Send Message';
            }
        });
    }

    // Walking Mascot Companion (Hidden on Intro, walks left-to-right on About, expressions on right)
    const mascotEl = document.getElementById('mascotWalker');
    const mascotBubble = document.getElementById('mascotBubble');
    if (mascotEl) {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const mascotImg = mascotEl.querySelector('img');
        const MASCOT_SPRITES = {
            walk: 'assets/image/mascot-walk.gif',
            think: 'assets/image/mascot-full-think.png',
            point: 'assets/image/mascot-full-point.png',
            cool: 'assets/image/mascot-full-cool.png',
            cheer: 'assets/image/mascot-full-cheer.png',
            heart: 'assets/image/mascot-full-heart.png'
        };
        const SECTION_EXPRESSIONS = [
            null,
            'think',
            'point',
            'cool',
            'cheer',
            'heart'
        ];
        const MASCOT_LINES = [
            '',
            'Always learning...',
            'Built with curiosity!',
            'My favorite tools',
            'Markers along the way',
            'Say hi anytime!'
        ];
        Object.values(MASCOT_SPRITES).forEach((src) => {
            const pre = new Image();
            pre.src = src;
        });

        let currentSpriteKey = 'walk';
        function setMascotSprite(key, pop = false) {
            if (!mascotImg || !MASCOT_SPRITES[key] || key === currentSpriteKey) return;
            currentSpriteKey = key;
            mascotImg.src = MASCOT_SPRITES[key];
            if (pop && window.gsap && !prefersReduced) {
                gsap.fromTo(mascotImg,
                    { scale: 0.92 },
                    { scale: 1, duration: 0.28, ease: 'back.out(2)' }
                );
            }
        }

        function hideMascotBubble() {
            if (mascotBubble) mascotBubble.classList.remove('is-visible');
        }

        function showMascotBubble(pageIdx) {
            if (!mascotBubble || pageIdx === 0) return;
            const line = MASCOT_LINES[pageIdx];
            if (!line) return;
            const pos = getBottomStagePos();
            const h = mascotEl.offsetHeight || 164;
            mascotBubble.textContent = line;
            mascotBubble.style.left = 'auto';
            mascotBubble.style.top = 'auto';
            mascotBubble.style.right = `${Math.max(10, Math.round(window.innerWidth - pos.x - (mascotEl.offsetWidth || 96)))}px`;
            mascotBubble.style.bottom = `${Math.round(h + 26)}px`;
            mascotBubble.classList.add('is-visible');
        }

        let mascotPage = 0;
        let activeMascotTl = null;
        let currentMascotX = -120;
        let currentMascotY = 0;
        let mascotHiddenForSkillsZoom = false;

        function getBottomStagePos() {
            const w = mascotEl.offsetWidth || 96;
            const h = mascotEl.offsetHeight || 164;
            return {
                x: Math.max(16, window.innerWidth - w - 14),
                y: window.innerHeight - h - 12,
                scale: 1
            };
        }

        function placeMascotImmediate(pos) {
            currentMascotX = pos.x;
            currentMascotY = pos.y;
            if (window.gsap) {
                gsap.set(mascotEl, {
                    x: pos.x,
                    y: pos.y,
                    scale: pos.scale,
                    scaleX: pos.scale,
                    scaleY: pos.scale,
                    rotation: 0
                });
            } else {
                mascotEl.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${pos.scale})`;
            }
        }

        function walkMascotOffRight() {
            if (mascotHiddenForSkillsZoom) return;
            mascotHiddenForSkillsZoom = true;
            hideMascotBubble();
            if (activeMascotTl) activeMascotTl.kill();

            if (!window.gsap || prefersReduced) {
                mascotEl.classList.remove('is-shown', 'is-moving');
                return;
            }

            const target = getBottomStagePos();
            const exitX = window.innerWidth + 24;
            mascotEl.classList.add('is-shown', 'is-moving');
            setMascotSprite('walk', false);

            activeMascotTl = gsap.to(mascotEl, {
                x: exitX,
                y: target.y,
                scaleX: 1,
                scaleY: 1,
                duration: 0.65,
                ease: 'power1.in',
                onComplete: () => {
                    mascotEl.classList.remove('is-shown', 'is-moving');
                    currentMascotX = exitX;
                    currentMascotY = target.y;
                }
            });
        }

        function walkMascotBackFromRight(pageIdx) {
            mascotHiddenForSkillsZoom = false;
            hideMascotBubble();
            if (activeMascotTl) activeMascotTl.kill();

            const target = getBottomStagePos();
            mascotEl.classList.add('is-shown');
            setMascotSprite('walk', false);

            if (!window.gsap || prefersReduced) {
                placeMascotImmediate(target);
                const expr = SECTION_EXPRESSIONS[pageIdx];
                if (expr) setMascotSprite(expr, false);
                showMascotBubble(pageIdx);
                return;
            }

            mascotEl.classList.add('is-moving');
            const startX = Math.max(window.innerWidth + 16, currentMascotX);
            const tl = gsap.timeline({
                onComplete: () => {
                    mascotEl.classList.remove('is-moving');
                    currentMascotX = target.x;
                    currentMascotY = target.y;
                    const expr = SECTION_EXPRESSIONS[pageIdx];
                    if (expr) setMascotSprite(expr, true);
                    showMascotBubble(pageIdx);
                }
            });

            tl.fromTo(
                mascotEl,
                { x: startX, y: target.y, scaleX: 1, scaleY: 1, rotation: 0 },
                { x: target.x, y: target.y, scaleX: 1, scaleY: 1, duration: 0.75, ease: 'power1.out' }
            );

            activeMascotTl = tl;
        }

        function moveMascotToPage(nextIdx, prevIdx) {
            hideMascotBubble();
            if (activeMascotTl) activeMascotTl.kill();

            if (nextIdx === 0) {
                mascotHiddenForSkillsZoom = false;
                mascotEl.classList.remove('is-shown', 'is-moving');
                return;
            }

            if (nextIdx === 3 && skillsZoom > 0) {
                if (prevIdx !== 0 && mascotEl.classList.contains('is-shown')) {
                    walkMascotOffRight();
                } else {
                    mascotHiddenForSkillsZoom = true;
                    mascotEl.classList.remove('is-shown', 'is-moving');
                }
                return;
            }

            const wasHiddenForSkills = mascotHiddenForSkillsZoom;
            mascotHiddenForSkillsZoom = false;

            const target = getBottomStagePos();
            const w = mascotEl.offsetWidth || 96;
            mascotEl.classList.add('is-shown');
            setMascotSprite('walk', false);

            if (!window.gsap || prefersReduced) {
                placeMascotImmediate(target);
                const expr = SECTION_EXPRESSIONS[nextIdx];
                if (expr) setMascotSprite(expr, false);
                showMascotBubble(nextIdx);
                return;
            }

            mascotEl.classList.add('is-moving');
            // From Intro (0) -> About (1): walk all the way from left edge to right side
            const startX = wasHiddenForSkills
                ? Math.max(window.innerWidth + 16, currentMascotX)
                : (prevIdx === 0 ? -w - 20 : Math.max(16, target.x - 110));
            const walkDur = prevIdx === 0 ? 1.45 : (wasHiddenForSkills ? 0.75 : 0.9);

            const tl = gsap.timeline({
                onComplete: () => {
                    mascotEl.classList.remove('is-moving');
                    currentMascotX = target.x;
                    currentMascotY = target.y;
                    const expr = SECTION_EXPRESSIONS[nextIdx];
                    if (expr) setMascotSprite(expr, true);
                    showMascotBubble(nextIdx);
                }
            });

            tl.fromTo(
                mascotEl,
                { x: startX, y: target.y, scaleX: 1, scaleY: 1, rotation: 0 },
                { x: target.x, y: target.y, scaleX: 1, scaleY: 1, duration: walkDur, ease: 'power1.out' }
            );

            activeMascotTl = tl;
        }

        window.addEventListener('portfolio:pagechange', (e) => {
            const nextIdx = e.detail?.index;
            if (typeof nextIdx !== 'number' || nextIdx === mascotPage) return;
            const prevIdx = mascotPage;
            mascotPage = nextIdx;
            moveMascotToPage(nextIdx, prevIdx);
        });

        window.addEventListener('portfolio:skillszoom', (e) => {
            if (mascotPage !== 3) return;
            const zoom = e.detail?.zoom ?? 0;
            if (zoom > 0) {
                walkMascotOffRight();
            } else if (mascotHiddenForSkillsZoom) {
                walkMascotBackFromRight(3);
            }
        });

        window.addEventListener('resize', () => {
            if (mascotPage > 0 && !mascotHiddenForSkillsZoom && !mascotEl.classList.contains('is-moving')) {
                placeMascotImmediate(getBottomStagePos());
                showMascotBubble(mascotPage);
            }
        });
    }

    // Certificates Parallax Carousel (steps through every certificate on scroll)
    const certCarousel = document.getElementById('certCarousel');
    const certStage = document.getElementById('certCarouselStage');
    const certSlides = Array.from(document.querySelectorAll('.cert-slide'));
    const certDots = Array.from(document.querySelectorAll('.cert-dot'));
    const certPrevBtn = document.getElementById('certPrevBtn');
    const certNextBtn = document.getElementById('certNextBtn');
    if (certCarousel && certSlides.length) {
        let certIdx = 0;
        let certTouchX = 0;
        let lastCertStepAt = 0;
        const prefersReducedCert = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function renderCertCarousel(next) {
            const total = certSlides.length;
            certIdx = ((next % total) + total) % total;
            const leftIdx = (certIdx - 1 + total) % total;
            const rightIdx = (certIdx + 1) % total;

            certSlides.forEach((slide, i) => {
                if (i === certIdx) slide.setAttribute('data-pos', 'center');
                else if (i === leftIdx) slide.setAttribute('data-pos', 'left');
                else if (i === rightIdx) slide.setAttribute('data-pos', 'right');
                slide.style.setProperty('--px', '0px');
                slide.style.setProperty('--py', '0px');
            });

            certDots.forEach((dot, i) => {
                dot.classList.toggle('is-active', i === certIdx);
            });
        }

        window.__stepCertCarousel = (dir) => {
            const now = performance.now();
            if (now - lastCertStepAt < 420) return true;
            if (dir > 0 && certIdx < certSlides.length - 1) {
                lastCertStepAt = now;
                renderCertCarousel(certIdx + 1);
                return true;
            }
            if (dir < 0 && certIdx > 0) {
                lastCertStepAt = now;
                renderCertCarousel(certIdx - 1);
                return true;
            }
            return false;
        };

        let lastPageBeforeCert = 0;
        window.addEventListener('portfolio:pagechange', (e) => {
            const nextPage = e.detail?.index;
            if (nextPage === 4) {
                renderCertCarousel(lastPageBeforeCert > 4 ? certSlides.length - 1 : 0);
            }
            if (typeof nextPage === 'number' && nextPage !== 4) {
                lastPageBeforeCert = nextPage;
            }
        });

        certPrevBtn?.addEventListener('click', () => renderCertCarousel(certIdx - 1));
        certNextBtn?.addEventListener('click', () => renderCertCarousel(certIdx + 1));
        certDots.forEach((dot, i) => {
            dot.addEventListener('click', () => renderCertCarousel(i));
        });

        certSlides.forEach((slide, i) => {
            slide.addEventListener('click', (e) => {
                if (slide.getAttribute('data-pos') !== 'center') {
                    e.preventDefault();
                    renderCertCarousel(i);
                }
            });
        });

        if (certStage && !prefersReducedCert) {
            certStage.addEventListener('pointermove', (e) => {
                const r = certStage.getBoundingClientRect();
                const nx = (e.clientX - r.left) / r.width - 0.5;
                const ny = (e.clientY - r.top) / r.height - 0.5;
                certSlides.forEach((slide) => {
                    const mult = slide.getAttribute('data-pos') === 'center' ? 1 : 0.45;
                    slide.style.setProperty('--px', `${(-nx * 24 * mult).toFixed(1)}px`);
                    slide.style.setProperty('--py', `${(-ny * 16 * mult).toFixed(1)}px`);
                });
            }, { passive: true });

            certStage.addEventListener('pointerleave', () => {
                certSlides.forEach((slide) => {
                    slide.style.setProperty('--px', '0px');
                    slide.style.setProperty('--py', '0px');
                });
            });

            certStage.addEventListener('touchstart', (e) => {
                if (e.touches?.[0]) certTouchX = e.touches[0].clientX;
            }, { passive: true });

            certStage.addEventListener('touchend', (e) => {
                if (!e.changedTouches?.[0]) return;
                const dx = certTouchX - e.changedTouches[0].clientX;
                if (Math.abs(dx) > 40) {
                    renderCertCarousel(certIdx + (dx > 0 ? 1 : -1));
                }
            }, { passive: true });
        }

        renderCertCarousel(0);
    }
})();
