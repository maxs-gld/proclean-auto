'use strict';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarsePointer      = window.matchMedia('(pointer: coarse)').matches;
const isFinePointer        = window.matchMedia('(pointer: fine)').matches;

/* ============================================================
   PAGE LOADER
============================================================ */
const pageLoader = document.getElementById('pageLoader');
if (pageLoader) {
    window.addEventListener('load', () => {
        setTimeout(() => pageLoader.classList.add('hidden'), 900);
    });
}

/* ============================================================
   SCROLL PROGRESS
============================================================ */
const scrollProgressEl = document.getElementById('scrollProgress');
if (scrollProgressEl) {
    window.addEventListener('scroll', () => {
        const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
        scrollProgressEl.style.width = pct + '%';
    }, { passive: true });
}

/* ============================================================
   HEADER SCROLL
============================================================ */
const header = document.getElementById('header');
let scrollTicking = false;
window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        requestAnimationFrame(() => {
            header.classList.toggle('scrolled', window.scrollY > 60);
            scrollTicking = false;
        });
        scrollTicking = true;
    }
}, { passive: true });

/* ============================================================
   HAMBURGER
============================================================ */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) { const fl = navLinks.querySelector('a'); if (fl) fl.focus(); }
});

navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
    });
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && hamburger.classList.contains('open')) {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.focus();
    }
});

/* ============================================================
   NAV ROLLING TEXT
============================================================ */
document.querySelectorAll('.nav-link').forEach(link => {
    const txt = link.textContent.trim();
    link.innerHTML = `<span class="nl-text">${txt}</span><span class="nl-hover" aria-hidden="true">${txt}</span>`;
});

/* ============================================================
   ACTIVE NAV
============================================================ */
const sections = document.querySelectorAll('section[id]');
const navItems  = document.querySelectorAll('.nav-link');

const ioNav = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            navItems.forEach(n => { n.classList.remove('active'); n.removeAttribute('aria-current'); });
            const link = document.querySelector(`.nav-link[href="#${e.target.id}"]`);
            if (link) { link.classList.add('active'); link.setAttribute('aria-current', 'true'); }
        }
    });
}, { threshold: 0.35 });

sections.forEach(s => ioNav.observe(s));

/* ============================================================
   REVEAL ON SCROLL
============================================================ */
if (!prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.style.transitionDelay = e.target.style.getPropertyValue('--d') || '0s';
                e.target.classList.add('visible');
                revealObserver.unobserve(e.target);
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    const surfObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('visible'); surfObs.unobserve(e.target); }
        });
    }, { threshold: 0.15 });
    document.querySelectorAll('.surf-card').forEach(c => surfObs.observe(c));
} else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    document.querySelectorAll('.surf-card').forEach(c => c.classList.add('visible'));
}

/* ============================================================
   PARALLAX — hero bg + section dividers
============================================================ */
if (!prefersReducedMotion) {
    const heroBg       = document.getElementById('heroBg');
    const parallaxBgs  = document.querySelectorAll('[data-parallax] .pd-bg, .cta-bg');

    let rafP = null;
    function updateParallax() {
        const sy = window.scrollY;

        // Hero
        if (heroBg) {
            heroBg.style.transform = `translate3d(0, ${sy * 0.35}px, 0)`;
        }

        // Dividers
        parallaxBgs.forEach(bg => {
            const el    = bg.closest('[data-parallax]') || bg.closest('.parallax-divider--cta');
            if (!el) return;
            const rect  = el.getBoundingClientRect();
            const mid   = rect.top + rect.height / 2 - window.innerHeight / 2;
            bg.style.transform = `translate3d(0, ${mid * 0.22}px, 0)`;
        });

        rafP = null;
    }

    window.addEventListener('scroll', () => {
        if (!rafP) rafP = requestAnimationFrame(updateParallax);
    }, { passive: true });
    updateParallax();
}

/* ============================================================
   HERO CANVAS — Gold Particle Network
============================================================ */
(function initCanvas() {
    if (prefersReducedMotion) return;
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, rafId;
    const COUNT   = 55;
    const MAXDIST = 140;
    const GOLD    = [201, 168, 76];

    function resize() {
        W = canvas.width  = canvas.offsetWidth;
        H = canvas.height = canvas.offsetHeight;
    }
    resize();
    new ResizeObserver(resize).observe(canvas);

    const pts = Array.from({ length: COUNT }, () => ({
        x:  Math.random(),
        y:  Math.random(),
        vx: (Math.random() - 0.5) * 0.00035,
        vy: (Math.random() - 0.5) * 0.00035,
        r:  1.2 + Math.random() * 1.4,
        a:  0.3 + Math.random() * 0.45,
    }));

    function draw() {
        ctx.clearRect(0, 0, W, H);
        const mapped = pts.map(p => {
            p.x = (p.x + p.vx + 1) % 1;
            p.y = (p.y + p.vy + 1) % 1;
            return { x: p.x * W, y: p.y * H, r: p.r, a: p.a };
        });

        for (let i = 0; i < mapped.length; i++) {
            for (let j = i + 1; j < mapped.length; j++) {
                const dx = mapped[i].x - mapped[j].x;
                const dy = mapped[i].y - mapped[j].y;
                const d  = Math.sqrt(dx * dx + dy * dy);
                if (d < MAXDIST) {
                    ctx.beginPath();
                    ctx.moveTo(mapped[i].x, mapped[i].y);
                    ctx.lineTo(mapped[j].x, mapped[j].y);
                    ctx.strokeStyle = `rgba(${GOLD},${(1 - d / MAXDIST) * 0.15})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }
        mapped.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${GOLD},${p.a})`;
            ctx.fill();
        });

        rafId = requestAnimationFrame(draw);
    }
    draw();

    const heroSection = document.getElementById('accueil');
    if (heroSection) {
        new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) { if (!rafId) draw(); }
            else { cancelAnimationFrame(rafId); rafId = null; }
        }).observe(heroSection);
    }
})();

/* ============================================================
   HERO H1 SPLIT TEXT
============================================================ */
if (!prefersReducedMotion) {
    document.querySelectorAll('.hero-h1 .line').forEach(line => {
        const baseDelay = parseFloat(line.style.getPropertyValue('--d')) || 0.2;
        const words = line.textContent.trim().split(' ');
        line.style.cssText += 'opacity:1;transform:none;animation:none;';
        line.innerHTML = '';
        words.forEach((word, i) => {
            const span = document.createElement('span');
            span.className = 'word-split';
            span.style.setProperty('--d', `${(baseDelay + i * 0.1).toFixed(2)}s`);
            span.textContent = word;
            line.appendChild(span);
            if (i < words.length - 1) line.appendChild(document.createTextNode(' '));
        });
    });
}

/* ============================================================
   TYPING EFFECT — hero badge
============================================================ */
(function() {
    if (prefersReducedMotion) return;
    const badgeSpan = document.querySelector('.hero-badge span:last-child');
    if (!badgeSpan) return;
    const originalText = badgeSpan.textContent;
    badgeSpan.textContent = '';
    let i = 0;
    setTimeout(() => {
        const timer = setInterval(() => {
            if (i < originalText.length) { badgeSpan.textContent += originalText[i++]; }
            else clearInterval(timer);
        }, 36);
    }, 1250);
})();

/* ============================================================
   HERO WATERMARK SCROLL
============================================================ */
const watermark = document.querySelector('.hero-watermark');
if (watermark && !prefersReducedMotion) {
    watermark.style.willChange = 'transform';
    let wmTicking = false;
    window.addEventListener('scroll', () => {
        if (!wmTicking) {
            requestAnimationFrame(() => {
                watermark.style.transform = `translateY(calc(-50% + ${window.scrollY * 0.18}px))`;
                wmTicking = false;
            });
            wmTicking = true;
        }
    }, { passive: true });
}

/* ============================================================
   HERO MOUSE PARALLAX
============================================================ */
if (!prefersReducedMotion && isFinePointer) {
    const heroMain = document.getElementById('accueil');
    const heroContentEl = heroMain?.querySelector('.hero-content');
    if (heroMain && heroContentEl) {
        let mpX = 0, mpY = 0, tX = 0, tY = 0, mpRaf = null;
        function mpTick() {
            mpX += (tX - mpX) * 0.06;
            mpY += (tY - mpY) * 0.06;
            heroContentEl.style.transform = `translate3d(${mpX * 10}px,${mpY * 7}px,0)`;
            if (Math.abs(tX - mpX) > 0.05 || Math.abs(tY - mpY) > 0.05) mpRaf = requestAnimationFrame(mpTick);
            else mpRaf = null;
        }
        heroMain.addEventListener('mousemove', e => {
            const rect = heroMain.getBoundingClientRect();
            tX = (e.clientX - rect.left) / rect.width  - 0.5;
            tY = (e.clientY - rect.top)  / rect.height - 0.5;
            if (!mpRaf) mpRaf = requestAnimationFrame(mpTick);
        });
        heroMain.addEventListener('mouseleave', () => {
            tX = 0; tY = 0;
            if (!mpRaf) mpRaf = requestAnimationFrame(mpTick);
        });
    }
}

/* ============================================================
   STATS COUNTERS
============================================================ */
function animCount(el) {
    const target   = parseFloat(el.dataset.target);
    const finalVal = Math.floor(target);
    if (prefersReducedMotion) { el.textContent = finalVal; return; }
    const duration = 2000, start = performance.now();
    function step(now) {
        const t    = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.floor(ease * target);
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = finalVal;
    }
    requestAnimationFrame(step);
}

const statsBand = document.querySelector('.stats-band');
if (statsBand) {
    const statsObs = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) {
            document.querySelectorAll('.count').forEach(animCount);
            statsObs.disconnect();
        }
    }, { threshold: 0.5 });
    statsObs.observe(statsBand);
}

/* ============================================================
   BEFORE/AFTER SLIDERS
============================================================ */
function initSlider(sliderId, handleId) {
    const slider = document.getElementById(sliderId);
    const handle = document.getElementById(handleId);
    if (!slider || !handle) return;

    const before = slider.querySelector('.ba-before');
    let dragging  = false;

    function setPos(pct) {
        pct = Math.max(5, Math.min(95, pct));
        before.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
        handle.style.left     = pct + '%';
        handle.setAttribute('aria-valuenow', Math.round(pct));
    }

    function getPctFromX(clientX) {
        const rect = slider.getBoundingClientRect();
        return ((clientX - rect.left) / rect.width) * 100;
    }

    requestAnimationFrame(() => setPos(50));

    handle.setAttribute('role', 'slider');
    handle.setAttribute('aria-valuemin', '5');
    handle.setAttribute('aria-valuemax', '95');
    handle.setAttribute('aria-valuenow', '50');
    handle.setAttribute('aria-label', 'Comparaison avant/après');
    handle.setAttribute('tabindex', '0');

    if (!isCoarsePointer) {
        handle.addEventListener('mousedown', e => { dragging = true; e.preventDefault(); });
        document.addEventListener('mousemove', e => { if (dragging) setPos(getPctFromX(e.clientX)); });
        document.addEventListener('mouseup',   () => { dragging = false; });
        slider.addEventListener('click', e => { if (!dragging) setPos(getPctFromX(e.clientX)); });
    } else {
        handle.addEventListener('touchstart',  () => { dragging = true; }, { passive: true });
        document.addEventListener('touchmove', e => { if (!dragging) return; setPos(getPctFromX(e.touches[0].clientX)); }, { passive: true });
        document.addEventListener('touchend',  () => { dragging = false; });
        slider.addEventListener('click', e => setPos(getPctFromX(e.clientX)));
    }

    handle.addEventListener('keydown', e => {
        const cur = parseFloat(handle.style.left) || 50;
        if      (e.key === 'ArrowLeft')  { setPos(cur - 5); e.preventDefault(); }
        else if (e.key === 'ArrowRight') { setPos(cur + 5); e.preventDefault(); }
        else if (e.key === 'Home')       { setPos(5);       e.preventDefault(); }
        else if (e.key === 'End')        { setPos(95);      e.preventDefault(); }
    });
}

initSlider('slider1', 'handle1');
initSlider('slider2', 'handle2');
initSlider('slider3', 'handle3');

/* ============================================================
   BEFORE/AFTER AUTO-ANIMATE ON ENTRY
============================================================ */
if (!prefersReducedMotion) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
        document.querySelectorAll('.ba-slider').forEach(slider => {
            const before = slider.querySelector('.ba-before');
            const handle = slider.querySelector('.ba-handle');
            if (before) before.style.clipPath = 'inset(0 95% 0 0)';
            if (handle) { handle.style.left = '5%'; handle.setAttribute('aria-valuenow', '5'); }
        });
    }));

    const baObs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const slider = entry.target;
            if (slider.dataset.autoPlayed) return;
            slider.dataset.autoPlayed = 'true';
            const before = slider.querySelector('.ba-before');
            const handle = slider.querySelector('.ba-handle');
            const startPos = 5, endPos = 50, duration = 2000;
            let t0 = null;
            function ease(t) { return t < 0.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2; }
            function step(ts) {
                if (!t0) t0 = ts;
                const p   = Math.min((ts - t0) / duration, 1);
                const pos = startPos + (endPos - startPos) * ease(p);
                if (before) before.style.clipPath = `inset(0 ${100 - pos}% 0 0)`;
                if (handle) { handle.style.left = pos + '%'; handle.setAttribute('aria-valuenow', Math.round(pos)); }
                if (p < 1) requestAnimationFrame(step);
            }
            setTimeout(() => requestAnimationFrame(step), 500);
            baObs.unobserve(slider);
        });
    }, { threshold: 0.4 });
    document.querySelectorAll('.ba-slider').forEach(s => baObs.observe(s));
}

/* ============================================================
   MODALS
============================================================ */
let lastFocused = null;

function getFocusable(el) {
    return [...el.querySelectorAll('a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])')];
}

function trapFocus(box) {
    box.addEventListener('keydown', e => {
        if (e.key !== 'Tab') return;
        const focusable = getFocusable(box);
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey) { if (document.activeElement === first) { last.focus(); e.preventDefault(); } }
        else            { if (document.activeElement === last)  { first.focus(); e.preventDefault(); } }
    });
}

function openModal(name) {
    const id    = 'modal' + name.charAt(0).toUpperCase() + name.slice(1);
    const modal = document.getElementById(id);
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const box = modal.querySelector('.modal-box');
    const closeBtn = modal.querySelector('.modal-x');
    if (box) trapFocus(box);
    requestAnimationFrame(() => { if (closeBtn) closeBtn.focus(); });
}

function closeModal(name) {
    const id    = 'modal' + name.charAt(0).toUpperCase() + name.slice(1);
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused) { lastFocused.focus(); lastFocused = null; }
}

document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const openModalEl = document.querySelector('.modal.open');
    if (openModalEl) {
        const name = openModalEl.id.replace('modal', '').toLowerCase();
        closeModal(name);
    }
    if (hamburger.classList.contains('open')) {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.focus();
    }
});

window.openModal  = openModal;
window.closeModal = closeModal;

document.querySelectorAll('.modal:not(.open)').forEach(m => m.setAttribute('aria-hidden', 'true'));
document.querySelectorAll('.fc[role="button"]').forEach(card => {
    card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
    });
});
document.querySelectorAll('.bai-tag[role="button"]').forEach(tag => {
    tag.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tag.click(); }
    });
});

/* ============================================================
   MULTI-STEP FORM
============================================================ */
const DRAFT_KEY = 'proclean_form_draft';

function saveDraft() {
    try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({
            formule: (document.querySelector('input[name="formule"]:checked') || {}).value || '',
            nom:  document.getElementById('nom')?.value  || '',
            tel:  document.getElementById('tel')?.value  || '',
            mail: document.getElementById('mail')?.value || '',
            veh:  document.getElementById('veh')?.value  || '',
            msg:  document.getElementById('msg')?.value  || '',
        }));
    } catch(e) {}
}

function restoreDraft() {
    try {
        const d = JSON.parse(localStorage.getItem(DRAFT_KEY));
        if (!d) return;
        if (d.formule) {
            const r = document.querySelector(`input[name="formule"][value="${d.formule}"]`);
            if (r) r.checked = true;
        }
        ['nom','tel','mail','veh','msg'].forEach(id => {
            const el = document.getElementById(id);
            if (el && d[id]) el.value = d[id];
        });
    } catch(e) {}
}

function setFieldError(fieldId, msg) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    field.classList.toggle('field-error', !!msg);
    field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    let errEl = field.parentElement.querySelector('.field-err-msg');
    if (!errEl) {
        errEl = document.createElement('span');
        errEl.className = 'field-err-msg';
        errEl.setAttribute('aria-live', 'polite');
        field.parentElement.appendChild(errEl);
    }
    errEl.textContent  = msg || '';
    errEl.style.display = msg ? 'block' : 'none';
}

function validateEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
function validatePhone(v) { return /^(\+33|0)[1-9]\d{8}$/.test(v.replace(/[\s.]/g, '')); }

document.querySelectorAll('#bookingForm input, #bookingForm textarea').forEach(el => {
    el.addEventListener('input', saveDraft);
});
restoreDraft();

function nextStep() {
    const checked = document.querySelector('input[name="formule"]:checked');
    const errEl   = document.getElementById('error1');
    if (!checked) { errEl.textContent = 'Veuillez sélectionner une formule pour continuer.'; return; }
    errEl.textContent = '';
    saveDraft();
    document.getElementById('step1').classList.remove('active');
    document.getElementById('step2').classList.add('active');
    document.querySelector('[data-step="2"]').classList.add('active');
    document.getElementById('stepTrackFill').style.width = '100%';
    requestAnimationFrame(() => document.getElementById('nom')?.focus());
}

function prevStep() {
    document.getElementById('step2').classList.remove('active');
    document.getElementById('step1').classList.add('active');
    document.querySelector('[data-step="2"]').classList.remove('active');
    document.getElementById('stepTrackFill').style.width = '0%';
}

function selectFormule(val) {
    const r = document.querySelector(`input[name="formule"][value="${val}"]`);
    if (r) r.checked = true;
    saveDraft();
    document.getElementById('contact').scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start'
    });
}

window.nextStep     = nextStep;
window.prevStep     = prevStep;
window.selectFormule = selectFormule;

const bookingForm = document.getElementById('bookingForm');
if (bookingForm) {
    bookingForm.addEventListener('submit', e => {
        e.preventDefault();
        let valid = true;
        const nom  = document.getElementById('nom');
        const tel  = document.getElementById('tel');
        const mail = document.getElementById('mail');
        const veh  = document.getElementById('veh');

        if (!nom.value.trim())       { setFieldError('nom',  'Le nom est requis.'); valid = false; }
        else                          setFieldError('nom',  '');
        if (!validatePhone(tel.value)) { setFieldError('tel', 'Numéro invalide (ex : 06 12 34 56 78).'); valid = false; }
        else                           setFieldError('tel', '');
        if (!validateEmail(mail.value)) { setFieldError('mail', 'Email invalide.'); valid = false; }
        else                            setFieldError('mail', '');
        if (!veh.value.trim())       { setFieldError('veh',  'Le véhicule est requis.'); valid = false; }
        else                          setFieldError('veh',  '');

        if (!valid) { const firstErr = bookingForm.querySelector('.field-error'); if (firstErr) firstErr.focus(); return; }

        const btn  = bookingForm.querySelector('[type="submit"]');
        const orig = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span> Envoi en cours…';

        setTimeout(() => {
            btn.disabled  = false;
            btn.innerHTML = orig;
            document.getElementById('step2').classList.remove('active');
            const confirm = document.getElementById('stepConfirm');
            confirm.classList.add('active');
            try { localStorage.removeItem(DRAFT_KEY); } catch(err) {}
            requestAnimationFrame(() => confirm.focus());
        }, 1200);
    });
}

/* ============================================================
   CONFETTI — gold
============================================================ */
const stepConfirmEl = document.getElementById('stepConfirm');
if (stepConfirmEl) {
    new MutationObserver(() => {
        if (stepConfirmEl.classList.contains('active') && typeof confetti === 'function') {
            confetti({
                particleCount: 100, spread: 70,
                colors: ['#C9A84C', '#E4C76B', '#8B6914', '#F5F0E8', '#D4AF37'],
                origin: { y: 0.55 }, scalar: 1.1,
            });
        }
    }).observe(stepConfirmEl, { attributes: true, attributeFilter: ['class'] });
}

/* ============================================================
   SMOOTH SCROLL
============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const id = a.getAttribute('href');
        if (id === '#') return;
        const target = document.querySelector(id);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
    });
});

/* ============================================================
   MAGNETIC BUTTONS
============================================================ */
if (!prefersReducedMotion && isFinePointer) {
    document.querySelectorAll('.magnetic').forEach(btn => {
        btn.addEventListener('mousemove', e => {
            const r = btn.getBoundingClientRect();
            const x = e.clientX - r.left - r.width  / 2;
            const y = e.clientY - r.top  - r.height / 2;
            btn.style.transform = `translate(${x * 0.26}px, ${y * 0.26}px)`;
        });
        btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
}

/* ============================================================
   RIPPLE EFFECT
============================================================ */
document.querySelectorAll('.btn-primary, .btn-reserve').forEach(btn => {
    btn.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        const r = this.getBoundingClientRect();
        ripple.style.left = (e.clientX - r.left) + 'px';
        ripple.style.top  = (e.clientY - r.top)  + 'px';
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);
    });
});

/* ============================================================
   CARD 3D TILT
============================================================ */
if (!prefersReducedMotion && isFinePointer) {
    document.querySelectorAll('.fc, .why-card, .eng-card, .surf-card').forEach(card => {
        let tiltRaf = null;
        let curX = 0, curY = 0, tgtX = 0, tgtY = 0;
        card.style.willChange = 'transform';

        function animTilt() {
            curX += (tgtX - curX) * 0.1;
            curY += (tgtY - curY) * 0.1;
            card.style.transform = `perspective(900px) rotateX(${curX}deg) rotateY(${curY}deg) translate3d(0,-3px,0)`;
            if (Math.abs(tgtX - curX) > 0.01 || Math.abs(tgtY - curY) > 0.01) tiltRaf = requestAnimationFrame(animTilt);
            else tiltRaf = null;
        }

        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            tgtX = -((e.clientY - rect.top)  / rect.height - 0.5) * 6;
            tgtY =  ((e.clientX - rect.left) / rect.width  - 0.5) * 6;
            if (!tiltRaf) tiltRaf = requestAnimationFrame(animTilt);
        });
        card.addEventListener('mouseleave', () => {
            tgtX = 0; tgtY = 0;
            if (!tiltRaf) tiltRaf = requestAnimationFrame(animTilt);
            setTimeout(() => { card.style.willChange = 'auto'; }, 400);
        });
        card.addEventListener('mouseenter', () => { card.style.willChange = 'transform'; });
    });
}

/* ============================================================
   PROCESS ICON ANIMATION
============================================================ */
{
    const psObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('visible');
                psObs.unobserve(e.target);
            }
        });
    }, { threshold: 0.35 });
    document.querySelectorAll('.ps-item, .ps-conn').forEach(el => psObs.observe(el));
}

/* ============================================================
   STICKY CTA
============================================================ */
(function() {
    const stickyCta   = document.getElementById('stickyCta');
    const heroSection = document.getElementById('accueil');
    if (!stickyCta || !heroSection) return;

    const stickyObs = new IntersectionObserver(([entry]) => {
        const show = !entry.isIntersecting;
        stickyCta.classList.toggle('visible', show);
        stickyCta.setAttribute('aria-hidden', show ? 'false' : 'true');
    }, { threshold: 0.15 });
    stickyObs.observe(heroSection);

    const contactSection = document.getElementById('contact');
    if (contactSection) {
        new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                stickyCta.classList.remove('visible');
                stickyCta.setAttribute('aria-hidden', 'true');
            }
        }, { threshold: 0.4 }).observe(contactSection);
    }
})();

/* ============================================================
   FAQ ACCORDION
============================================================ */
document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
        const isOpen = btn.getAttribute('aria-expanded') === 'true';
        document.querySelectorAll('.faq-q[aria-expanded="true"]').forEach(b => {
            b.setAttribute('aria-expanded', 'false');
            const a = b.nextElementSibling;
            if (a) a.setAttribute('hidden', '');
        });
        if (!isOpen) {
            btn.setAttribute('aria-expanded', 'true');
            btn.nextElementSibling.removeAttribute('hidden');
        }
    });
});

/* ============================================================
   PARALLAX DIVIDERS — fade in content on scroll
============================================================ */
if (!prefersReducedMotion) {
    const pdObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            e.target.style.opacity = e.isIntersecting ? '1' : '0';
            e.target.style.transform = e.isIntersecting ? 'translateY(0)' : 'translateY(20px)';
        });
    }, { threshold: 0.3 });

    document.querySelectorAll('.pd-content').forEach(el => {
        el.style.transition = 'opacity .8s ease, transform .8s ease';
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        pdObs.observe(el);
    });

    const ctaTextObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('visible'); ctaTextObs.unobserve(e.target); }
        });
    }, { threshold: 0.3 });
    document.querySelectorAll('.cta-text').forEach(el => ctaTextObs.observe(el));
}
