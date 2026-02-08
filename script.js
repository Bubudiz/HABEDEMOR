document.addEventListener('DOMContentLoaded', () => {
    const ageModal = document.getElementById('age-modal');
    const mainWrapper = document.getElementById('main-wrapper');
    const btnYes = document.getElementById('btn-yes');
    const btnNo = document.getElementById('btn-no');
    const bgMusic = document.getElementById('bg-music');
    const musicControl = document.getElementById('music-control');
    let isMusicPlaying = false;
    let audioCtx = null;
    let analyser = null;
    let analyserInterval = null;
    let mediaSource = null;
    let gainNode = null;

    // --- Age Verification Logic ---
    btnYes.addEventListener('click', () => {
        // Remove blur and hide modal
        mainWrapper.classList.remove('blurred');
        gsap.to(ageModal, {
            opacity: 0,
            duration: 0.8,
            onComplete: () => {
                ageModal.style.display = 'none';
                // Start animations after entering
                startHeroAnimations();
            }
        });
        
        // Try to play music (browsers require user interaction)
        playMusic();
    });

    btnNo.addEventListener('click', () => {
        alert("Sorry, this exclusive content is for ages 18 and above only.");
        // Optionally redirect or just keep it blurred
        window.location.href = "https://www.google.com";
    });

    // --- Music Controls ---

    musicControl.addEventListener('click', () => {
        if (isMusicPlaying) {
            bgMusic.pause();
            musicControl.innerHTML = '<i class="fas fa-play"></i>';
        } else {
            bgMusic.play();
            musicControl.innerHTML = '<i class="fas fa-pause"></i>';
        }
        isMusicPlaying = !isMusicPlaying;
    });

    // --- GSAP Animations ---
    function startHeroAnimations() {
        const tl = gsap.timeline();

        tl.from(".logo", {
            y: -50,
            opacity: 0,
            duration: 1,
            ease: "power3.out"
        })
        .from(".music-toggle", {
            scale: 0,
            opacity: 0,
            duration: 0.5,
            ease: "back.out(1.7)"
        }, "-=0.5")
        .from(".hero-content h2", {
            y: 30,
            opacity: 0,
            duration: 1,
            ease: "power3.out"
        }, "-=0.3")
        .from(".hero-content h1", {
            y: 50,
            opacity: 0,
            duration: 1.2,
            ease: "power4.out"
        }, "-=0.7")
        .from(".hero-content p", {
            y: 20,
            opacity: 0,
            duration: 1,
            ease: "power2.out"
        }, "-=0.8")
        .from(".scroll-indicator", {
            opacity: 0,
            duration: 1
        }, "+=0.5");
    }

    // Scroll Trigger Animations
    gsap.registerPlugin(ScrollTrigger);

    gsap.from(".wish-card", {
        scrollTrigger: {
            trigger: ".wishes",
            start: "top 80%",
        },
        y: 100,
        opacity: 0,
        duration: 1.5,
        ease: "power3.out"
    });

    gsap.from(".gallery-item", {
        scrollTrigger: {
            trigger: ".gallery",
            start: "top 70%",
        },
        y: 50,
        opacity: 0,
        stagger: 0.2,
        duration: 1,
        ease: "power2.out"
    });

    // Subtle parallax for images
    gsap.utils.toArray('.gallery-item img').forEach(img => {
        gsap.to(img, {
            scrollTrigger: {
                trigger: img,
                start: "top bottom",
                end: "bottom top",
                scrub: true
            },
            y: -20
        });
    });

    // --- Interactive surprises & bulb controls ---
    const bulbs = document.querySelectorAll('.bulb');
    const mirrorGlass = document.querySelector('.mirror-glass');
    const particlesContainer = document.querySelector('.particles');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = lightbox ? lightbox.querySelector('.lightbox-img') : null;
    const lightboxCaption = lightbox ? lightbox.querySelector('.lightbox-caption') : null;

    // Toggle single bulb
    bulbs.forEach(b => {
        b.addEventListener('click', (e) => {
            e.stopPropagation();
            b.classList.toggle('off');
        });
    });

    // Toggle all bulbs on/off
    function toggleAllBulbs(force) {
        const anyOff = Array.from(bulbs).some(b => b.classList.contains('off'));
        const shouldTurnOn = (force === undefined) ? anyOff : force;
        bulbs.forEach(b => b.classList.toggle('off', !shouldTurnOn));
    }

    // (confetti removed)

    // --- Particles inside mirror ---
    function spawnParticle() {
        if (!particlesContainer) return;
        const p = document.createElement('div');
        p.className = 'particle';
        const size = Math.random() * 6 + 3;
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = Math.random() * 100 + '%';
        p.style.top = 90 + Math.random() * 8 + '%';
        p.style.opacity = 0.6 + Math.random() * 0.6;
        p.style.background = `rgba(255,255,255,${0.03 + Math.random() * 0.08})`;
        const dur = 4000 + Math.random() * 5000;
        p.style.transition = `transform ${dur}ms linear, opacity ${dur}ms ease-in`;
        particlesContainer.appendChild(p);
        requestAnimationFrame(() => {
            p.style.transform = `translateY(-${300 + Math.random() * 400}px) translateX(${(Math.random()-0.5)*120}px) rotate(${Math.random()*360}deg)`;
            p.style.opacity = 0;
        });
        setTimeout(() => p.remove(), dur + 200);
    }

    // spawn continuous gentle particles
    setInterval(() => { if (Math.random() < 0.7) spawnParticle(); }, 400);

    // --- Lightbox for gallery images (with prev/next navigation) ---
    const galleryImages = Array.from(document.querySelectorAll('.gallery-grid .gallery-item img'));
    let currentLightboxIndex = -1;
    const lbPrev = document.querySelector('.lightbox-prev');
    const lbNext = document.querySelector('.lightbox-next');

    function openLightbox(index) {
        if (!lightbox) return;
        if (index < 0 || index >= galleryImages.length) return;
        currentLightboxIndex = index;
        const srcImg = galleryImages[index];
        lightboxImg.src = srcImg.src;
        lightboxImg.alt = srcImg.alt || '';
        lightboxCaption.textContent = srcImg.alt || '';
        lightbox.setAttribute('aria-hidden', 'false');
        // reset any gallery transforms/zIndex so items don't stay lifted
        document.querySelectorAll('.gallery-item').forEach(p => { p.style.transform = ''; p.style.zIndex = ''; });
    }
    function closeLightbox() {
        if (!lightbox) return;
        lightbox.setAttribute('aria-hidden', 'true');
        lightboxImg.src = '';
        currentLightboxIndex = -1;
    }
    if (lightbox) {
        lightbox.addEventListener('click', (e) => { if (e.target === lightbox || e.target.classList.contains('lightbox-close')) closeLightbox(); });
    }

    // helper to show index with wrap and animated transitions
    async function showLightboxAt(idx, forcedDirection) {
        if (!galleryImages.length) return;
        if (idx < 0) idx = galleryImages.length - 1;
        if (idx >= galleryImages.length) idx = 0;
        const newIdx = idx;
        // determine direction: 'right' means moving to next, 'left' means prev
        let direction = forcedDirection;
        if (!direction) {
            if (currentLightboxIndex === -1) direction = 'right';
            else direction = (newIdx > currentLightboxIndex) ? 'right' : 'left';
            // handle wrap-around heuristic
            if (currentLightboxIndex === galleryImages.length -1 && newIdx === 0) direction = 'right';
            if (currentLightboxIndex === 0 && newIdx === galleryImages.length -1) direction = 'left';
        }

        // if lightbox is closed, just open with enter animation
        if (!lightbox || lightbox.getAttribute('aria-hidden') === 'true' || currentLightboxIndex === -1) {
            currentLightboxIndex = newIdx;
            lightboxImg.classList.remove('slide-in-left','slide-in-right','slide-out-left','slide-out-right');
            lightboxImg.src = galleryImages[newIdx].src;
            lightboxImg.alt = galleryImages[newIdx].alt || '';
            lightbox.setAttribute('aria-hidden','false');
            // play enter animation
            requestAnimationFrame(() => {
                lightboxImg.classList.add(direction === 'right' ? 'slide-in-right' : 'slide-in-left');
                // remove class after transition
                setTimeout(() => { lightboxImg.classList.remove('slide-in-right','slide-in-left'); }, 420);
            });
            return;
        }

        // animate current image out
        const outClass = (direction === 'right') ? 'slide-out-left' : 'slide-out-right';
        const inClass = (direction === 'right') ? 'slide-in-right' : 'slide-in-left';
        lightboxImg.classList.remove('slide-in-left','slide-in-right');
        lightboxImg.classList.add(outClass);
        // wait for the out animation to finish
        await new Promise(res => setTimeout(res, 320));
        // swap image
        lightboxImg.classList.remove(outClass);
        lightboxImg.src = galleryImages[newIdx].src;
        lightboxImg.alt = galleryImages[newIdx].alt || '';
        // play enter animation
        requestAnimationFrame(() => {
            lightboxImg.classList.add(inClass);
            setTimeout(() => { lightboxImg.classList.remove(inClass); }, 420);
        });
        currentLightboxIndex = newIdx;
    }

    // attach gallery click + tilt with z-index reset on leave
    galleryImages.forEach((img, idx) => {
        img.style.cursor = 'zoom-in';
        img.addEventListener('click', (e) => openLightbox(idx));
        const parent = img.closest('.gallery-item');
        if (parent) {
            // use pointer events for robust enter/leave across devices
            parent.addEventListener('pointerenter', () => {
                parent.classList.add('hovered');
            });
            parent.addEventListener('pointermove', (ev) => {
                const rect = parent.getBoundingClientRect();
                const rx = (ev.clientY - rect.top) / rect.height - 0.5;
                const ry = (ev.clientX - rect.left) / rect.width - 0.5;
                parent.style.transform = `rotateX(${ -rx * 8 }deg) rotateY(${ ry * 8 }deg) translateZ(6px)`;
                parent.style.zIndex = 60;
            });
            parent.addEventListener('pointerleave', () => {
                parent.classList.remove('hovered');
                // explicitly reset transform to identity so CSS transition returns it smoothly
                parent.style.transform = 'translateZ(0) rotateX(0deg) rotateY(0deg)';
                // clear zIndex after transition to avoid stacking issues
                setTimeout(() => { parent.style.zIndex = ''; parent.style.transform = ''; }, 320);
            });
        }
    });

    // lightbox nav buttons
    if (lbPrev) lbPrev.addEventListener('click', (e) => { e.stopPropagation(); showLightboxAt(currentLightboxIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', (e) => { e.stopPropagation(); showLightboxAt(currentLightboxIndex + 1); });

    // keyboard navigation for lightbox
    document.addEventListener('keydown', (e) => {
        if (!lightbox || lightbox.getAttribute('aria-hidden') === 'true') return;
        if (e.key === 'ArrowLeft') showLightboxAt(currentLightboxIndex - 1);
        if (e.key === 'ArrowRight') showLightboxAt(currentLightboxIndex + 1);
        if (e.key === 'Escape') closeLightbox();
    });

    // --- Audio analyser to sync bulbs ---
    function setupAudioAnalyser() {
        if (!window.AudioContext && !window.webkitAudioContext) return;
        try {
            audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
            // create media source once
            if (!mediaSource) {
                try { mediaSource = audioCtx.createMediaElementSource(bgMusic); } catch(e) { mediaSource = null; }
            }
            analyser = analyser || audioCtx.createAnalyser();
            analyser.fftSize = 128;
            // ensure gainNode exists and connect graph: mediaSource -> gain -> analyser -> destination
            gainNode = gainNode || audioCtx.createGain();
            gainNode.gain.value = gainNode.gain.value || 0.0001;
            if (mediaSource) {
                try {
                    mediaSource.connect(gainNode);
                    gainNode.connect(analyser);
                    analyser.connect(audioCtx.destination);
                } catch(e) { /* ignore repeated connections */ }
            } else {
                // fallback: connect analyser directly to destination
                try { analyser.connect(audioCtx.destination); } catch(e) {}
            }
            if (analyserInterval) clearInterval(analyserInterval);
            analyserInterval = setInterval(() => {
                const data = new Uint8Array(analyser.frequencyBinCount);
                analyser.getByteFrequencyData(data);
                const avg = data.reduce((a,b)=>a+b,0) / data.length / 255; // 0..1
                bulbs.forEach(b => {
                    b.style.boxShadow = `0 0 ${12 + avg*28}px rgba(255,210,120,${0.35 + avg*0.6})`;
                    b.style.transform = `scale(${1 + avg*0.06})`;
                });
            }, 120);
        } catch (e) { console.warn('Audio analyser setup failed', e); }
    }

    // bulb click sound
    function playBulbClick() {
        try {
            const ctx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.type = 'sine';
            o.frequency.value = 600 + Math.random()*200;
            g.gain.value = 0.0015;
            o.connect(g); g.connect(ctx.destination);
            o.start();
            g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
            setTimeout(()=>{ o.stop(); }, 200);
        } catch (e) { /* ignore */ }
    }

    // attach bulb sound on click
    bulbs.forEach(b => b.addEventListener('click', () => playBulbClick()));

    // keyboard shortcuts: 'm' = toggle mirror lights
    document.addEventListener('keydown', (e) => {
        if (e.key.toLowerCase() === 'm') toggleAllBulbs();
    });

    // double-click logo toggles music
    const logo = document.querySelector('.logo');
    if (logo) {
        logo.addEventListener('dblclick', () => {
            if (bgMusic.paused) playMusic(); else { bgMusic.pause(); musicControl.innerHTML = '<i class="fas fa-play"></i>'; isMusicPlaying = false; }
        });
    }
    
    // ensure analyser is created when music starts and perform a smooth fade-in
    const originalPlayMusic = playMusic;
    async function playMusic() {
        try {
            audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') await audioCtx.resume();
        } catch (e) { /* ignore */ }

        // create/connect nodes if needed
        try {
            if (!mediaSource) {
                try { mediaSource = audioCtx.createMediaElementSource(bgMusic); } catch(e) { mediaSource = null; }
            }
            gainNode = gainNode || audioCtx.createGain();
            gainNode.gain.value = gainNode.gain.value || 0.0001;
            analyser = analyser || audioCtx.createAnalyser();
            analyser.fftSize = 128;

            if (mediaSource) {
                try {
                    mediaSource.connect(gainNode);
                    gainNode.connect(analyser);
                    analyser.connect(audioCtx.destination);
                } catch(e) { /* possible duplicate connect - ignore */ }
            } else {
                try { analyser.connect(audioCtx.destination); } catch(e) {}
            }
        } catch (e) { console.warn('Audio graph setup failed', e); }

        try {
            await bgMusic.play();
            // ramp gain smoothly to full in ~1s
            try {
                const now = audioCtx.currentTime;
                gainNode.gain.cancelScheduledValues(now);
                gainNode.gain.setValueAtTime(Math.max(gainNode.gain.value, 0.0001), now);
                gainNode.gain.exponentialRampToValueAtTime(1.0, now + 1.0);
            } catch (e) { /* ignore if gain scheduling fails */ }

            isMusicPlaying = true;
            musicControl.innerHTML = '<i class="fas fa-pause"></i>';
            setupAudioAnalyser();
        } catch (err) {
            console.log("Music play blocked by browser", err);
        }
    }

    // --- Interactive Makeup Tools ---
    const makeupTools = document.getElementById('makeup-tools');
    const colorPicker = document.getElementById('color-picker');
    let currentTool = null;
    let currentColor = colorPicker ? colorPicker.value : '#ff6b81';

    function setActiveTool(toolName) {
        currentTool = toolName;
        document.querySelectorAll('.makeup-tools .tool').forEach(btn => btn.classList.toggle('active', btn.dataset.tool === toolName));
    }

    // Sidebar toggle and tool-cursor indicator
    const sidebar = document.getElementById('makeup-sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const toolCursor = document.createElement('div');
    toolCursor.className = 'tool-cursor';
    document.body.appendChild(toolCursor);

    function updateToolCursorAppearance() {
        if (!currentTool) { toolCursor.style.display = 'none'; mirrorGlass.classList.remove('tool-active'); return; }
        mirrorGlass.classList.add('tool-active');
        toolCursor.style.display = 'block';
        // size/shape per tool
        if (currentTool === 'blush') { toolCursor.style.width = '46px'; toolCursor.style.height = '46px'; toolCursor.style.borderRadius = '50%'; }
        if (currentTool === 'lipstick') { toolCursor.style.width = '62px'; toolCursor.style.height = '30px'; toolCursor.style.borderRadius = '20%'; }
        if (currentTool === 'eye') { toolCursor.style.width = '34px'; toolCursor.style.height = '24px'; toolCursor.style.borderRadius = '8px'; }
        if (currentTool === 'eraser') { toolCursor.style.width = '28px'; toolCursor.style.height = '28px'; toolCursor.style.borderRadius = '6px'; }
        toolCursor.style.background = currentColor;
        toolCursor.style.opacity = 0.95;
    }

    // update when tool changes
    const originalSetActiveTool = setActiveTool;
    setActiveTool = function(toolName) {
        originalSetActiveTool(toolName);
        updateToolCursorAppearance();
    };

    // Pointer movement handling
    mirrorGlass.addEventListener('mousemove', (e) => {
        if (!currentTool) return;
        toolCursor.style.left = e.pageX + 'px';
        toolCursor.style.top = e.pageY + 'px';
    });
    mirrorGlass.addEventListener('mouseleave', () => { if (!('ontouchstart' in window)) { toolCursor.style.display = 'none'; mirrorGlass.classList.remove('tool-active'); } });

    // touch support: show/move indicator on touch
    mirrorGlass.addEventListener('touchstart', (e) => {
        if (!currentTool) return;
        const t = e.touches[0];
        toolCursor.style.left = t.pageX + 'px';
        toolCursor.style.top = t.pageY + 'px';
        toolCursor.style.display = 'block';
    }, {passive: true});
    mirrorGlass.addEventListener('touchmove', (e) => {
        if (!currentTool) return;
        const t = e.touches[0];
        toolCursor.style.left = t.pageX + 'px';
        toolCursor.style.top = t.pageY + 'px';
    }, {passive: true});
    mirrorGlass.addEventListener('touchend', () => { setTimeout(()=>{ if (!currentTool) { toolCursor.style.display = 'none'; mirrorGlass.classList.remove('tool-active'); } }, 200); });

    if (sidebarToggle && sidebar) {
        // initialize toggle state from class
        const initCollapsed = sidebar.classList.contains('collapsed');
        sidebarToggle.setAttribute('aria-expanded', String(!initCollapsed));
        sidebar.setAttribute('aria-hidden', String(initCollapsed));
        sidebarToggle.textContent = initCollapsed ? '›' : '‹';

        sidebarToggle.addEventListener('click', () => {
            const collapsed = sidebar.classList.toggle('collapsed');
            sidebar.setAttribute('aria-hidden', String(collapsed));
            sidebarToggle.setAttribute('aria-expanded', String(!collapsed));
            // arrow: when collapsed (hidden) show '›' to open; when open show '‹' to close
            sidebarToggle.textContent = collapsed ? '›' : '‹';
        });
    }

    if (colorPicker) colorPicker.addEventListener('input', (e) => { currentColor = e.target.value; });

    document.querySelectorAll('.makeup-tools .tool').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const t = btn.dataset.tool;
            if (t === 'clear') {
                document.querySelectorAll('.makeup-mark').forEach(m => m.remove());
                return;
            }
            setActiveTool(t);
        });
    });

    // apply or erase on click inside mirror
    mirrorGlass.addEventListener('click', (e) => {
        if (!currentTool) return;
        // ignore clicks on the UI itself
        if (e.target.closest('.makeup-tools') || e.target.closest('.tool')) return;
        const rect = mirrorGlass.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (currentTool === 'eraser') {
            // remove topmost makeup-mark under pointer
            const els = document.elementsFromPoint(e.clientX, e.clientY);
            const mark = els.find(el => el.classList && el.classList.contains('makeup-mark'));
            if (mark) mark.remove();
            return;
        }

        applyMakeupMark(currentTool, x, y, currentColor);
        playMakeupSound();
    });

    // helper to create mark
    function applyMakeupMark(tool, x, y, color) {
        const mark = document.createElement('div');
        mark.className = 'makeup-mark ' + (tool === 'lipstick' ? 'lip' : tool === 'eye' ? 'eye' : 'blush');
        // position relative to mirror
        // sizes per tool
        let w = 140, h = 140, opacity = 0.35, bg = '';
        if (tool === 'blush') {
            w = 120 + Math.random() * 120;
            h = w;
            bg = `radial-gradient(circle at 40% 40%, ${hexToRgba(color, 0.55)} 0%, ${hexToRgba(color, 0.18)} 45%, transparent 70%)`;
        } else if (tool === 'lipstick') {
            w = 160 + Math.random() * 160;
            h = 36 + Math.random() * 36;
            bg = `linear-gradient(90deg, ${hexToRgba(color,0.95)} 0%, ${hexToRgba('#000000',0.06)} 100%)`;
        } else if (tool === 'eye') {
            w = 40 + Math.random() * 60;
            h = w * 0.55;
            bg = `${hexToRgba(color,0.7)}`;
            opacity = 0.7;
        }
        mark.style.width = w + 'px';
        mark.style.height = h + 'px';
        mark.style.left = (x - w/2) + 'px';
        mark.style.top = (y - h/2) + 'px';
        mark.style.opacity = opacity;
        mark.style.background = bg;
        if (tool === 'lipstick') {
            mark.style.transform = `rotate(${ -10 + Math.random()*20 }deg)`;
        }
        mirrorGlass.appendChild(mark);
    }

    function hexToRgba(hex, a) {
        const m = hex.replace('#','');
        const r = parseInt(m.substring(0,2),16);
        const g = parseInt(m.substring(2,4),16);
        const b = parseInt(m.substring(4,6),16);
        return `rgba(${r},${g},${b},${a})`;
    }

    // small makeup sound
    function playMakeupSound() {
        try {
            const ctx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.type = 'triangle';
            o.frequency.value = 700 + Math.random()*200;
            g.gain.value = 0.0009;
            o.connect(g); g.connect(ctx.destination);
            o.start();
            g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
            setTimeout(()=>{ o.stop(); }, 150);
        } catch (e) {}
    }

    // keyboard shortcuts for tools and escape to deselect
    document.addEventListener('keydown', (e) => {
        if (e.key === 'b') setActiveTool('blush');
        if (e.key === 'l') setActiveTool('lipstick');
        if (e.key === 'e') setActiveTool('eye');
        if (e.key === 'r') setActiveTool('eraser');
        if (e.key === 'c') document.querySelectorAll('.makeup-mark').forEach(m=>m.remove());
        if (e.key === 'Escape') setActiveTool(null);
    });
});
