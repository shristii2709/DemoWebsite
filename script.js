/* ═══════════════════════════════════════════════════════
   Shristi Dimri  — DevOps Portfolio · script.js
   Sections:
   1. Canvas Nebula Background
   2. Custom Cursor Glow
   3. Navbar scroll state
   4. Mobile nav toggle
   5. Typed title animation
   6. Scroll reveal (IntersectionObserver)
   7. Skill bar fill on scroll
   8. Terminal lines stagger
   ═══════════════════════════════════════════════════════ */

'use strict';

// ───────────────────────────────────────────────────────
// 1. CANVAS — Nebula particles + constellations
// ───────────────────────────────────────────────────────
(function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles, mouse = { x: -9999, y: -9999 };

  // Particle definition
  function Particle() {
    this.reset();
  }
  Particle.prototype.reset = function () {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.r = Math.random() * 1.8 + 0.3;       // radius
    this.vx = (Math.random() - 0.5) * 0.3;
    this.vy = (Math.random() - 0.5) * 0.3;
    this.alpha = Math.random() * 0.6 + 0.1;
    this.twinkleSpeed = Math.random() * 0.01 + 0.004;
    this.twinkleDir = Math.random() > 0.5 ? 1 : -1;
    // pick purple / blue / white tone
    const hue = Math.random() > 0.6 ? 270 : Math.random() > 0.5 ? 220 : 0;
    const sat = hue === 0 ? 0 : 70;
    const lgt = Math.random() * 30 + 65;
    this.color = `hsl(${hue},${sat}%,${lgt}%)`;
  };
  Particle.prototype.update = function () {
    this.x += this.vx;
    this.y += this.vy;
    // Twinkle
    this.alpha += this.twinkleSpeed * this.twinkleDir;
    if (this.alpha > 0.9 || this.alpha < 0.05) this.twinkleDir *= -1;
    // Mouse repel (gentle)
    const dx = this.x - mouse.x;
    const dy = this.y - mouse.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 120) {
      const force = (120 - dist) / 120 * 0.4;
      this.x += (dx / dist) * force;
      this.y += (dy / dist) * force;
    }
    // Wrap
    if (this.x < -10) this.x = W + 10;
    if (this.x > W + 10) this.x = -10;
    if (this.y < -10) this.y = H + 10;
    if (this.y > H + 10) this.y = -10;
  };
  Particle.prototype.draw = function () {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  function buildParticles() {
    const count = Math.min(180, Math.floor((W * H) / 7000));
    particles = Array.from({ length: count }, () => new Particle());
  }

  function drawConnections() {
    const maxDist = 100;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.12;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = '#9F7AEA';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  // Nebula blobs (static gradient circles for atmosphere)
  function drawNebula() {
    const blobs = [
      { x: W * 0.15, y: H * 0.2,  r: 350, color: 'rgba(107,70,193,' },
      { x: W * 0.85, y: H * 0.6,  r: 280, color: 'rgba(45,27,105,' },
      { x: W * 0.5,  y: H * 0.85, r: 300, color: 'rgba(61,43,138,' },
    ];
    blobs.forEach(b => {
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      g.addColorStop(0, b.color + '0.06)');
      g.addColorStop(1, b.color + '0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Floating DevOps symbols
  const devopsSymbols = ['☁', '⚡', '⚙', '🐳', '☸', '∞', '⬡'];
  const floats = Array.from({ length: 7 }, (_, i) => ({
    symbol: devopsSymbols[i % devopsSymbols.length],
    x: Math.random() * 100,        // percent
    y: Math.random() * 100,
    vy: -0.008 - Math.random() * 0.006,
    alpha: 0.04 + Math.random() * 0.06,
    size: 14 + Math.random() * 12,
  }));

  function drawFloats() {
    floats.forEach(f => {
      f.y += f.vy;
      if (f.y < -5) f.y = 105;
      ctx.save();
      ctx.globalAlpha = f.alpha;
      ctx.font = `${f.size}px serif`;
      ctx.fillStyle = '#D6BCFA';
      ctx.fillText(f.symbol, f.x / 100 * W, f.y / 100 * H);
      ctx.restore();
    });
  }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildParticles();
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawNebula();
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    drawFloats();
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  resize();
  loop();
})();


// ───────────────────────────────────────────────────────
// 2. CUSTOM CURSOR GLOW
// ───────────────────────────────────────────────────────
(function initCursor() {
  const glow = document.getElementById('cursorGlow');
  if (!glow) return;
  let mx = -500, my = -500;
  let cx = -500, cy = -500;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  }, { passive: true });

  // Also restore system cursor on interactive elements
  document.querySelectorAll('a, button, input, textarea').forEach(el => {
    el.style.cursor = 'pointer';
  });

  function animateCursor() {
    cx += (mx - cx) * 0.08;
    cy += (my - cy) * 0.08;
    glow.style.left = cx + 'px';
    glow.style.top  = cy + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hide when leaving window
  document.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { glow.style.opacity = '1'; });
})();


// ───────────────────────────────────────────────────────
// 3. NAVBAR — scroll class + active link highlight
// ───────────────────────────────────────────────────────
(function initNav() {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 40);

    // Highlight active section link
    const sections = document.querySelectorAll('section[id]');
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();


// ───────────────────────────────────────────────────────
// 4. MOBILE NAV TOGGLE
// ───────────────────────────────────────────────────────
(function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const links  = document.getElementById('navLinks');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    // Animate hamburger to X
    const spans = toggle.querySelectorAll('span');
    if (open) {
      spans[0].style.transform = 'translateY(7px) rotate(45deg)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  // Close on link click
  links.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });
})();


// ───────────────────────────────────────────────────────
// 5. TYPED TITLE ANIMATION
// ───────────────────────────────────────────────────────
(function initTyped() {
  const el = document.getElementById('typedTitle');
  if (!el) return;

  const titles = [
    'Aspiring DevOps Engineer',
    'AWS Cloud Learner ☁️',
    'CI/CD Pipeline Builder',
    'Infrastructure as Code Fan',
    'Container Orchestrator 🐳',
  ];

  let titleIdx = 0;
  let charIdx  = 0;
  let deleting = false;
  let pause    = false;

  const TYPING_SPEED  = 65;
  const DELETE_SPEED  = 35;
  const HOLD_DURATION = 2000;
  const PAUSE_BETWEEN = 400;

  function type() {
    if (pause) return;

    const current = titles[titleIdx];

    if (!deleting) {
      el.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        // Hold, then delete
        pause = true;
        setTimeout(() => { pause = false; deleting = true; type(); }, HOLD_DURATION);
        return;
      }
      setTimeout(type, TYPING_SPEED);
    } else {
      el.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting  = false;
        titleIdx  = (titleIdx + 1) % titles.length;
        pause     = true;
        setTimeout(() => { pause = false; type(); }, PAUSE_BETWEEN);
        return;
      }
      setTimeout(type, DELETE_SPEED);
    }
  }

  // Start after hero reveal delay
  setTimeout(type, 1200);
})();


// ───────────────────────────────────────────────────────
// 6. SCROLL REVEAL — IntersectionObserver
// ───────────────────────────────────────────────────────
(function initReveal() {
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  if (!revealEls.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // animate once
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => observer.observe(el));
})();


// ───────────────────────────────────────────────────────
// 7. SKILL BARS — animate fill when card enters view
// ───────────────────────────────────────────────────────
(function initSkillBars() {
  const fills = document.querySelectorAll('.skill-fill');
  if (!fills.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Trigger CSS transition by setting actual width
        const fill = entry.target;
        // Small delay for stagger feel
        setTimeout(() => {
          fill.style.width = fill.style.getPropertyValue('--pct');
        }, 200);
        observer.unobserve(fill);
      }
    });
  }, { threshold: 0.5 });

  fills.forEach(f => observer.observe(f));
})();


// ───────────────────────────────────────────────────────
// 8. TERMINAL — stagger line reveal on scroll
// ───────────────────────────────────────────────────────
(function initTerminal() {
  const body = document.getElementById('terminalBody');
  if (!body) return;

  const lines = body.querySelectorAll('.t-line, .t-output');

  // Initially hide all lines
  lines.forEach(l => {
    l.style.opacity = '0';
    l.style.transform = 'translateX(-8px)';
    l.style.transition = 'opacity .4s ease, transform .4s ease';
  });

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      lines.forEach((line, i) => {
        setTimeout(() => {
          line.style.opacity = '1';
          line.style.transform = 'none';
        }, i * 180);
      });
      observer.unobserve(body);
    }
  }, { threshold: 0.4 });

  observer.observe(body);
})();


// ───────────────────────────────────────────────────────
// 9. SKILL CARDS — subtle mouse-tracking tilt
// ───────────────────────────────────────────────────────
(function initTilt() {
  const cards = document.querySelectorAll('.skill-card, .project-card:not(.project-ghost)');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width  / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const tiltX = dy * -6;
      const tiltY = dx *  6;
      card.style.transform = `translateY(-6px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();


// ───────────────────────────────────────────────────────
// 10. SMOOTH ANCHOR SCROLL (polyfill for older Safari)
// ───────────────────────────────────────────────────────
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-h'), 10) || 70;
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


// ───────────────────────────────────────────────────────
// 11. EASTER EGG — Konami code → deploy confetti ✨
// ───────────────────────────────────────────────────────
(function initEasterEgg() {
  const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown',
                  'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let idx = 0;

  document.addEventListener('keydown', e => {
    if (e.key === KONAMI[idx]) {
      idx++;
      if (idx === KONAMI.length) {
        idx = 0;
        spawnConfetti();
      }
    } else {
      idx = 0;
    }
  });

  function spawnConfetti() {
    const colors = ['#9F7AEA','#D6BCFA','#FF9900','#2496ED','#4ADE80','#FC8181'];
    for (let i = 0; i < 80; i++) {
      const el = document.createElement('div');
      el.style.cssText = `
        position:fixed;
        left:${Math.random()*100}vw;
        top:-10px;
        width:${6+Math.random()*8}px;
        height:${6+Math.random()*8}px;
        border-radius:${Math.random()>.5?'50%':'2px'};
        background:${colors[Math.floor(Math.random()*colors.length)]};
        pointer-events:none;
        z-index:9999;
        animation:confettiFall ${1.5+Math.random()*2}s ease-in forwards;
        animation-delay:${Math.random()*0.8}s;
        transform:rotate(${Math.random()*360}deg);
      `;
      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove());
    }

    // Inject keyframe once
    if (!document.getElementById('confetti-style')) {
      const s = document.createElement('style');
      s.id = 'confetti-style';
      s.textContent = `
        @keyframes confettiFall {
          0%   { transform: translateY(0) rotate(0deg);     opacity: 1; }
          100% { transform: translateY(105vh) rotate(720deg); opacity: 0; }
        }
      `;
      document.head.appendChild(s);
    }

    console.log('🚀 Deployment triggered! Up up down down left right left right B A — you found it!');
  }
})();


// ───────────────────────────────────────────────────────
// 12. NAV ACTIVE link style injection (tiny)
// ───────────────────────────────────────────────────────
(function injectActiveStyle() {
  const s = document.createElement('style');
  s.textContent = `.nav-link.active { color: #fff !important; }
                   .nav-link.active::after { width: 100% !important; }`;
  document.head.appendChild(s);
})();