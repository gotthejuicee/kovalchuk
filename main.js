/* ═══════════════════════════════════════════════════════════
   PORTFOLIO JS — Богдан Ковальчук | 2026
   WOW Edition: Preloader · Particles · Scramble · Tilt · Magnetic · Trail
   ═══════════════════════════════════════════════════════════ */
'use strict';

/* ═══════════════════════════════════════════════════════════
   1. THEME
   ═══════════════════════════════════════════════════════════ */
const html        = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const THEME_KEY   = 'portfolio-theme';

function applyTheme(t) {
  html.classList.toggle('light', t === 'light');
  themeToggle.setAttribute('aria-label', t === 'light' ? 'Темна тема' : 'Світла тема');
}
const saved = localStorage.getItem(THEME_KEY);
if (saved) applyTheme(saved);
else if (window.matchMedia('(prefers-color-scheme: light)').matches) applyTheme('light');

themeToggle.addEventListener('click', () => {
  const light = html.classList.toggle('light');
  localStorage.setItem(THEME_KEY, light ? 'light' : 'dark');
  themeToggle.setAttribute('aria-label', light ? 'Темна тема' : 'Світла тема');
  // restart particles with new color
  initParticles();
});

/* ═══════════════════════════════════════════════════════════
   2. PRELOADER
   ═══════════════════════════════════════════════════════════ */
const preloader     = document.getElementById('preloader');
const preloaderFill = document.getElementById('preloaderFill');
const preloaderText = document.getElementById('preloaderText');

const loadSteps = [
  [15,  'Ініціалізація...'],
  [40,  'Завантаження шрифтів...'],
  [65,  'Збірка інтерфейсу...'],
  [88,  'Майже готово...'],
  [100, 'Готово!'],
];
let stepIdx = 0;

function runLoader() {
  if (stepIdx >= loadSteps.length) return;
  const [pct, msg] = loadSteps[stepIdx++];
  preloaderFill.style.width = pct + '%';
  preloaderText.textContent  = msg;
  const delay = stepIdx < loadSteps.length ? 300 + Math.random() * 250 : 400;
  setTimeout(stepIdx < loadSteps.length ? runLoader : finishLoader, delay);
}

function finishLoader() {
  setTimeout(() => {
    preloader.classList.add('done');
    document.body.style.overflow = '';
    // Fire scramble after loader gone
    setTimeout(() => { scrambleText('scramble1', 'Богдан'); scrambleText('scramble2', 'Ковальчук', 80); }, 200);
  }, 350);
}

document.body.style.overflow = 'hidden';
setTimeout(runLoader, 200);

/* ═══════════════════════════════════════════════════════════
   3. PARTICLE CANVAS (Hero background)
   ═══════════════════════════════════════════════════════════ */
const heroCanvas = document.getElementById('heroCanvas');
const ctx        = heroCanvas.getContext('2d');
let particles    = [];
let animFrame;
let mouseX = -999, mouseY = -999;

function goldColor() {
  return html.classList.contains('light') ? '154,110,46' : '201,169,110';
}

function initParticles() {
  cancelAnimationFrame(animFrame);
  heroCanvas.width  = heroCanvas.offsetWidth;
  heroCanvas.height = heroCanvas.offsetHeight;
  particles = [];
  const count = Math.min(Math.floor(heroCanvas.width * heroCanvas.height / 14000), 90);
  for (let i = 0; i < count; i++) particles.push(newParticle(true));
  animateParticles();
}

function newParticle(random) {
  const cx = heroCanvas.width, cy = heroCanvas.height;
  return {
    x:     random ? Math.random() * cx : cx / 2,
    y:     random ? Math.random() * cy : cy / 2,
    vx:    (Math.random() - 0.5) * 0.4,
    vy:    (Math.random() - 0.5) * 0.4,
    r:     0.5 + Math.random() * 2,
    alpha: 0.1 + Math.random() * 0.5,
    da:    (Math.random() - 0.5) * 0.003,
  };
}

function animateParticles() {
  ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
  const gc = goldColor();

  particles.forEach((p, i) => {
    // Mouse repulsion
    const dx = p.x - mouseX, dy = p.y - mouseY;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if (dist < 120) {
      const force = (120 - dist) / 120 * 0.8;
      p.vx += (dx / dist) * force;
      p.vy += (dy / dist) * force;
    }

    p.vx *= 0.98; p.vy *= 0.98;
    p.x  += p.vx; p.y  += p.vy;
    p.alpha += p.da;
    if (p.alpha < 0.05 || p.alpha > 0.6) p.da *= -1;

    // Wrap edges
    if (p.x < -5) p.x = heroCanvas.width  + 5;
    if (p.x > heroCanvas.width  + 5) p.x = -5;
    if (p.y < -5) p.y = heroCanvas.height + 5;
    if (p.y > heroCanvas.height + 5) p.y = -5;

    // Draw particle
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${gc},${p.alpha})`;
    ctx.fill();

    // Draw connection lines to nearby particles
    for (let j = i + 1; j < particles.length; j++) {
      const q  = particles[j];
      const ex = p.x - q.x, ey = p.y - q.y;
      const ed = Math.sqrt(ex*ex + ey*ey);
      if (ed < 100) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = `rgba(${gc},${(1 - ed/100) * 0.12})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  });

  animFrame = requestAnimationFrame(animateParticles);
}

// Init after first paint
window.addEventListener('load', () => {
  initParticles();
  window.addEventListener('resize', () => { initParticles(); }, { passive: true });
});

// Track mouse over hero
const heroSection = document.getElementById('home');
heroSection.addEventListener('mousemove', e => {
  const r = heroCanvas.getBoundingClientRect();
  mouseX = e.clientX - r.left;
  mouseY = e.clientY - r.top;
});
heroSection.addEventListener('mouseleave', () => { mouseX = -999; mouseY = -999; });

/* ═══════════════════════════════════════════════════════════
   4. CURSOR TRAIL CANVAS
   ═══════════════════════════════════════════════════════════ */
const trailCanvas = document.getElementById('trailCanvas');
const tctx        = trailCanvas.getContext('2d');
let trail         = [];

function resizeTrail() {
  trailCanvas.width  = window.innerWidth;
  trailCanvas.height = window.innerHeight;
}
resizeTrail();
window.addEventListener('resize', resizeTrail, { passive: true });

if (window.matchMedia('(hover: hover)').matches) {
  document.addEventListener('mousemove', e => {
    trail.push({ x: e.clientX, y: e.clientY, r: 4, alpha: 0.6 });
    if (trail.length > 22) trail.shift();
  });

  (function animTrail() {
    tctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
    const gc = goldColor();
    trail.forEach((pt, i) => {
      pt.r     *= 0.92;
      pt.alpha *= 0.88;
      tctx.beginPath();
      tctx.arc(pt.x, pt.y, Math.max(pt.r, 0.1), 0, Math.PI * 2);
      tctx.fillStyle = `rgba(${gc},${pt.alpha * (i / trail.length)})`;
      tctx.fill();
    });
    trail = trail.filter(p => p.alpha > 0.02);
    requestAnimationFrame(animTrail);
  })();
}

/* ═══════════════════════════════════════════════════════════
   5. CUSTOM CURSOR — вимкнено. Використовується звичайний
   курсор-стрілка золотого кольору (заданий у CSS на body).
   ═══════════════════════════════════════════════════════════ */

/* ═══════════════════════════════════════════════════════════
   6. TEXT SCRAMBLE
   ═══════════════════════════════════════════════════════════ */
const CHARS = 'АБВГДЄЖЗИІКЛМНОПРСТУФХЦЧШЩЮЯ0123456789@#$%&';

function scrambleText(id, target, delay = 0) {
  const el = document.getElementById(id);
  if (!el) return;
  let frame = 0;
  const totalFrames = target.length * 3 + 12;

  setTimeout(() => {
    const timer = setInterval(() => {
      let out = '';
      for (let i = 0; i < target.length; i++) {
        if (frame > i * 3 + 10) {
          out += target[i];
        } else if (frame > i * 2) {
          out += CHARS[Math.floor(Math.random() * CHARS.length)];
        } else {
          out += target[i] === ' ' ? ' ' : CHARS[Math.floor(Math.random() * CHARS.length)];
        }
      }
      el.textContent = out;
      if (++frame > totalFrames) { el.textContent = target; clearInterval(timer); }
    }, 40);
  }, delay);
}

/* ═══════════════════════════════════════════════════════════
   7. SPLIT TEXT REVEAL for section titles
   ═══════════════════════════════════════════════════════════ */
function initSplitText() {
  document.querySelectorAll('[data-split]').forEach(el => {
    // Save original HTML (may have <em> tags)
    const originalHTML = el.innerHTML;
    // Wrap each word in span.word > span.word-inner
    // Parse text nodes only, preserve tags
    const result = originalHTML.replace(/(\S+)/g, match => {
      return `<span class="word"><span class="word-inner">${match}</span></span>`;
    });
    el.innerHTML = result;
  });
}
initSplitText();

/* ═══════════════════════════════════════════════════════════
   8. SCROLL REVEAL (enhanced)
   ═══════════════════════════════════════════════════════════ */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const parent   = entry.target.parentElement;
    const siblings = Array.from(parent.querySelectorAll('.reveal:not(.visible)'));
    siblings.forEach((el, idx) => setTimeout(() => el.classList.add('visible'), idx * 100));
    entry.target.classList.add('visible');
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ═══════════════════════════════════════════════════════════
   9. COUNTER ANIMATION
   ═══════════════════════════════════════════════════════════ */
new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target, target = +el.dataset.target;
    let count = 0;
    const step = target / 60;
    const t = setInterval(() => {
      count += step;
      if (count >= target) { el.textContent = target; clearInterval(t); }
      else el.textContent = Math.floor(count);
    }, 20);
    new IntersectionObserver(()=>{}).observe(el); // detach trick
  });
}, { threshold: 0.5 }).observe
  && document.querySelectorAll('[data-target]').forEach(el => {
    new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const target = +el.dataset.target; let count = 0;
        const t = setInterval(() => {
          count += target / 60;
          if (count >= target) { el.textContent = target; clearInterval(t); }
          else el.textContent = Math.floor(count);
        }, 20);
      });
    }, { threshold: 0.5 }).observe(el);
  });

/* ═══════════════════════════════════════════════════════════
   10. 3D TILT ON CARDS
   ═══════════════════════════════════════════════════════════ */
document.querySelectorAll('[data-tilt]').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect  = card.getBoundingClientRect();
    const cx    = rect.left + rect.width  / 2;
    const cy    = rect.top  + rect.height / 2;
    const dx    = (e.clientX - cx) / (rect.width  / 2);
    const dy    = (e.clientY - cy) / (rect.height / 2);
    const rotX  = -dy * 8;
    const rotY  =  dx * 8;
    card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.02,1.02,1.02)`;
    // Update glow position
    const mx = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
    const my = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);
    card.style.setProperty('--mx', mx + '%');
    card.style.setProperty('--my', my + '%');
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
  });
});

/* ═══════════════════════════════════════════════════════════
   11. MAGNETIC BUTTONS
   ═══════════════════════════════════════════════════════════ */
document.querySelectorAll('[data-magnetic]').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    const dx   = e.clientX - (rect.left + rect.width  / 2);
    const dy   = e.clientY - (rect.top  + rect.height / 2);
    btn.style.transform = `translate(${dx * 0.32}px, ${dy * 0.32}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = 'translate(0,0)';
  });
});

/* ═══════════════════════════════════════════════════════════
   12. NAV
   ═══════════════════════════════════════════════════════════ */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 50), { passive: true });

const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
burger.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});
document.querySelectorAll('.mobile-link').forEach(l => l.addEventListener('click', () => {
  mobileMenu.classList.remove('open'); burger.classList.remove('open');
  burger.setAttribute('aria-expanded', false); document.body.style.overflow = '';
}));

/* ═══════════════════════════════════════════════════════════
   13. SCROLL PROGRESS + BACK TO TOP
   ═══════════════════════════════════════════════════════════ */
const scrollBar = document.getElementById('scrollProgress');
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  const pct = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
  scrollBar.style.width = pct + '%';
  backToTop.classList.toggle('show', window.scrollY > 500);
}, { passive: true });

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ═══════════════════════════════════════════════════════════
   14. FILTER (with count badges)
   ═══════════════════════════════════════════════════════════ */
const filterBtns = document.querySelectorAll('.filter-btn');
const allCards   = Array.from(document.querySelectorAll('.work-card'));

// Add count badges to filter buttons
const counts = { all: allCards.length, branding: 0, ui: 0, illustration: 0, print: 0 };
allCards.forEach(c => { if (counts[c.dataset.category] !== undefined) counts[c.dataset.category]++; });
filterBtns.forEach(btn => {
  const n = counts[btn.dataset.filter] ?? 0;
  btn.innerHTML += `<span class="filter-count">${btn.dataset.filter === 'all' ? allCards.length : n}</span>`;
});

// Init styles
allCards.forEach(c => { c.style.display = ''; c.style.opacity = '1'; c.style.transform = ''; c.style.transition = 'opacity 0.38s ease, transform 0.38s ease, border-color 0.35s, box-shadow 0.35s'; });

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    allCards.forEach((card, i) => {
      const match = filter === 'all' || card.dataset.category === filter;
      if (match) {
        card.style.display = '';
        card.offsetHeight;
        setTimeout(() => { card.style.opacity = '1'; card.style.transform = 'translateY(0)'; }, i * 45);
      } else {
        card.style.opacity = '0'; card.style.transform = 'translateY(8px)';
        setTimeout(() => { if (card.style.opacity === '0') card.style.display = 'none'; }, 400);
      }
    });
  });
});

/* ═══════════════════════════════════════════════════════════
   15. MODAL DATA + OPEN/CLOSE
   ═══════════════════════════════════════════════════════════ */
const modalData = [
  { cat:'Брендинг', title:'Luna Coffee Roasters', year:'2025', desc:`Повна розробка айдентики для кав'ярні-обсмажувальні Luna в Одесі.\n\nЛоготип та знак, фірмовий стиль, дизайн упаковки (крафт-пакети, наліпки, кавові капсули), мерчандайзинг.\n\nКонцепція — образ місяця, зв'язок нічного ритуалу та ранкової кави. Геометрія, золото, serif-типографіка.`, tags:['Логотип','Брендинг','Упаковка','Фірмовий стиль','Illustrator','Figma'] },
  { cat:'UI/UX Design', title:'MedApp — мобільний додаток', year:'2025', desc:`UX/UI-дизайн застосунку для запису до лікарів.\n\n10 глибинних інтерв'ю → Affinity Map → Journey Map → 24 екрани Wireframes → Hi-Fi макети → Prototype → User Testing.\n\nКроків до запису: 8→3. SUS-score: +40% (82 бали).`, tags:['UI/UX','Figma','Research','Prototyping','Design System','Mobile'] },
  { cat:'Ілюстрація', title:'«Ліс у місяці» — серія', year:'2024', desc:`12 цифрових ілюстрацій для дитячої книги видавництва «Темпора».\n\nПrocreate + Photoshop. М'який атмосферний стиль, ноктюрнова палітра.\n\nТираж 3 000 примірників, 2024.`, tags:['Ілюстрація','Procreate','Photoshop','Дитяча книга','Editorial'] },
  { cat:'Брендинг · Поліграфія', title:'ARCO Ceramics — упаковка', year:'2025', desc:`Бренд для одеської студії ручної кераміки.\n\nЛоготип, колір (крем, теракота, золото), упаковка (коробки, крафт-пакети, мішечки), брендбук, шаблони соцмереж, бирки.`, tags:['Брендинг','Упаковка','Illustrator','InDesign','Print'] },
  { cat:'Поліграфія', title:'Odesa Jazz Fest — афіша 2026', year:'2026', desc:`Вся поліграфічна комунікація фестивалю.\n\nАфіші A1/A2/A3, програмка 36 стор., квитки, банери, мерч, digital-пакет для соцмереж.\n\nКонцепція: золото + чорнота, ретро-джаз і сьогодення.`, tags:['Поліграфія','InDesign','Illustrator','Branding','Event'] },
  { cat:'UI/UX · Веб', title:'Portfolio Website — концепт', year:'2026', desc:`Dark-тема, editorial-типографіка, мікроанімації JS/CSS, particle canvas, 3D tilt, scramble-text.\n\nMobile First, перемикач тем, scroll progress.\n\nLighthouse: Performance 96 · Accessibility 100.`, tags:['Web Design','Figma','HTML/CSS','JavaScript','Responsive','Dark UI'] },
  { cat:'Брендинг', title:'VERA Organic Spa', year:'2026', desc:`Бренд для SPA-студії органічної косметики.\n\nЛоготип з мотивом листка, палітра (смарагд, білий, золото), упаковка 12 SKU, брендбук, шаблони Instagram, POS-матеріали.`, tags:['Брендинг','Упаковка','Illustrator','Figma','SPA','Premium'] },
  { cat:'Ілюстрація', title:'«Нічне місто» — серія постерів', year:'2026', desc:`6 декоративних постерів у ноктюрновому стилі. Натхнення — нічна Одеса.\n\nЦифровий живопис, обмежена палітра (індиго, золото, білий), формат A2.\n\nЛімітований тираж — 50 примірників кожного.`, tags:['Ілюстрація','Постер','Procreate','Photoshop','Print-ready','Limited'] },
  { cat:'Поліграфія', title:'«Графіка та простір» — журнал', year:'2026', desc:`Дизайн 12-го випуску студентського дизайн-журналу.\n\n64 сторінки, формат A4. Обкладинка, макет розворотів, типографічна система, верстка статей, підготовка до друку.\n\nТема: «Дизайн у публічному просторі».`, tags:['Поліграфія','InDesign','Журнал','Верстка','Типографіка','Editorial'] },
  { cat:'UI/UX · Mobile', title:'FreelanceFlow — менеджер задач', year:'2026', desc:`Мобільний застосунок для фрилансерів: трекінг проєктів, інвойси, таймер, аналітика.\n\niOS + Android. 8 інтерв'ю, 3 раунди тестування, Design System 120+ компонентів.\n\nFigma Community: 2 400+ уподобань.`, tags:['UI/UX','Mobile','Figma','Design System','iOS','Android'] },
];

const overlay      = document.getElementById('modalOverlay');
const modalClose   = document.getElementById('modalClose');
const modalContent = document.getElementById('modalContent');

function openModal(index) {
  const d   = modalData[index];
  const img = document.querySelector(`[data-index="${index}"] .work-card__img`);
  modalContent.innerHTML = `
    <div class="modal__img">${img ? img.innerHTML : ''}</div>
    <div class="modal__meta">
      <span class="modal__cat">${d.cat}</span>
      <span class="modal__year mono">${d.year}</span>
    </div>
    <h2 class="modal__title">${d.title}</h2>
    <p class="modal__desc">${d.desc.split('\n').map(l => l ? `<span style="display:block;margin-bottom:.5rem">${l}</span>` : '').join('')}</p>
    <div class="modal__tags">${d.tags.map(t => `<span class="modal__tag">${t}</span>`).join('')}</div>
    <a href="#contact" class="btn btn--primary" onclick="closeModal()">Замовити схожий проєкт</a>
  `;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() { overlay.classList.remove('open'); document.body.style.overflow = ''; }

modalClose.addEventListener('click', closeModal);
overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ═══════════════════════════════════════════════════════════
   16. SMOOTH SCROLL + ACTIVE NAV
   ═══════════════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
  });
});

const navLinks = document.querySelectorAll('.nav__link');
document.querySelectorAll('section[id]').forEach(s => {
  new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting)
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
    });
  }, { threshold: 0.35 }).observe(s);
});

/* ═══════════════════════════════════════════════════════════
   17. PARALLAX hero lines
   ═══════════════════════════════════════════════════════════ */
const heroLines = document.querySelectorAll('.hero__line');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  heroLines.forEach((l, i) => { l.style.transform = `translateY(${y * (0.04 + i * 0.015)}px)`; });
}, { passive: true });

/* ═══════════════════════════════════════════════════════════
   18. MARQUEE pause
   ═══════════════════════════════════════════════════════════ */
const mq = document.querySelector('.marquee__track');
if (mq) {
  mq.addEventListener('mouseenter', () => mq.style.animationPlayState = 'paused');
  mq.addEventListener('mouseleave', () => mq.style.animationPlayState = 'running');
}

/* ═══════════════════════════════════════════════════════════
   19. CONTACT FORM (DEMO MODE — всегда успех)
   ═══════════════════════════════════════════════════════════ */
const form = document.getElementById('contactForm');
if (form) {
  ['name','email','message'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => { 
      el.classList.remove('error'); 
      const er = document.getElementById(id+'Error'); 
      if(er) er.textContent=''; 
    });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const msg = document.getElementById('message').value.trim();

    let ok = true;
    if (name.length < 2) { showErr('name','nameError','Введіть ім\'я (мін. 2 символи)'); ok=false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showErr('email','emailError','Некоректний email'); ok=false; }
    if (msg.length < 20) { showErr('message','messageError','Опишіть детальніше (мін. 20 символів)'); ok=false; }
    if (!ok) return;

    const btn = form.querySelector('[type=submit]');
    const submitText = document.getElementById('submitText');
    const submitSpinner = document.getElementById('submitSpinner');
    const successMsg = document.getElementById('formSuccess');

    submitText.style.display = 'none';
    submitSpinner.style.display = 'inline';
    btn.disabled = true;

    // === DEMO MODE: форма всегда успешно отправляется ===
    // Работает даже без интернета и без бэкенда
    setTimeout(() => {
      submitText.style.display = 'inline';
      submitSpinner.style.display = 'none';
      btn.style.display = 'none';
      successMsg.classList.add('show');
      form.reset();

      setTimeout(() => {
        successMsg.classList.remove('show');
        btn.style.display = '';
        btn.disabled = false;
      }, 6500);
    }, 850);

    /* 
    // === РЕАЛЬНАЯ ОТПРАВКА (раскомментируй, когда будет Formspree / свой бэк) ===
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error('Network error');

      submitText.style.display = 'inline';
      submitSpinner.style.display = 'none';
      btn.style.display = 'none';
      successMsg.classList.add('show');
      form.reset();

      setTimeout(() => {
        successMsg.classList.remove('show');
        btn.style.display = '';
        btn.disabled = false;
      }, 6500);
    } catch (err) {
      submitText.style.display = 'inline';
      submitSpinner.style.display = 'none';
      btn.disabled = false;
      showErr('message', 'messageError', 'Помилка надсилання. Спробуйте ще раз або напишіть на email.');
    }
    */
  });
}

function showErr(fid, eid, msg) {
  const f = document.getElementById(fid); if(f) f.classList.add('error');
  const e = document.getElementById(eid); if(e) e.textContent = msg;
}

/* ═══════════════════════════════════════════════════════════
   INIT LOG
   ═══════════════════════════════════════════════════════════ */
console.log('%c✦ Богдан Ковальчук · Portfolio 2026 %cWOW Edition','background:#c9a96e;color:#0e0d13;padding:4px 10px;font-weight:700;border-radius:4px 0 0 4px','background:#1c1b28;color:#c9a96e;padding:4px 10px;border-radius:0 4px 4px 0;font-style:italic');

/* ═══════════════════════════════════════════════════════════
   SKILL RING (SVG drawn via JS)
   ═══════════════════════════════════════════════════════════ */
(function initSkillRing() {
  const arcsG   = document.getElementById('skillArcs');
  const labelsG = document.getElementById('skillLabels');
  const ticksG  = document.getElementById('tickMarks');
  const legend  = document.getElementById('ringLegend');
  if (!arcsG) return;

  const cx = 190, cy = 190, R = 142;
  const skills = [
    { label: 'Брендинг',    pct: 30, color: '#c9a96e' },
    { label: 'UI/UX',       pct: 25, color: '#6b9ac9' },
    { label: 'Ілюстрація',  pct: 20, color: '#8bc96b' },
    { label: 'Поліграфія',  pct: 15, color: '#c96b8b' },
    { label: 'Веб-дизайн',  pct: 10, color: '#c9956b' },
  ];

  const gap     = 0.03; // radians gap between arcs
  const total   = skills.reduce((s, x) => s + x.pct, 0);
  let   angle   = -Math.PI / 2; // start top

  const ns = 'http://www.w3.org/2000/svg';

  skills.forEach((sk, i) => {
    const span   = (sk.pct / total) * (2 * Math.PI) - gap;
    const midAng = angle + span / 2;

    // Arc path
    const x1 = cx + R * Math.cos(angle + gap / 2);
    const y1 = cy + R * Math.sin(angle + gap / 2);
    const x2 = cx + R * Math.cos(angle + span);
    const y2 = cy + R * Math.sin(angle + span);
    const large = span > Math.PI ? 1 : 0;

    const path = document.createElementNS(ns, 'path');
    const d = `M ${cx} ${cy} L ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2} Z`;
    path.setAttribute('d', d);
    path.setAttribute('fill', sk.color);
    path.setAttribute('fill-opacity', '0.18');
    path.setAttribute('stroke', sk.color);
    path.setAttribute('stroke-width', '1.5');
    path.setAttribute('stroke-opacity', '0.7');
    path.style.transition = 'fill-opacity 0.3s, stroke-opacity 0.3s';
    path.style.cursor = 'default';
    path.addEventListener('mouseenter', () => {
      path.setAttribute('fill-opacity', '0.38');
      path.setAttribute('stroke-opacity', '1');
      // highlight legend
      const li = legend.children[i];
      if (li) li.style.color = 'var(--text)';
    });
    path.addEventListener('mouseleave', () => {
      path.setAttribute('fill-opacity', '0.18');
      path.setAttribute('stroke-opacity', '0.7');
      const li = legend.children[i];
      if (li) li.style.color = '';
    });
    arcsG.appendChild(path);

    // Outer glow arc (thin)
    const arcOuter = document.createElementNS(ns, 'path');
    const Ro = R + 12;
    const ox1 = cx + Ro * Math.cos(angle + gap / 2);
    const oy1 = cy + Ro * Math.sin(angle + gap / 2);
    const ox2 = cx + Ro * Math.cos(angle + span);
    const oy2 = cy + Ro * Math.sin(angle + span);
    arcOuter.setAttribute('d', `M ${ox1} ${oy1} A ${Ro} ${Ro} 0 ${large} 1 ${ox2} ${oy2}`);
    arcOuter.setAttribute('fill', 'none');
    arcOuter.setAttribute('stroke', sk.color);
    arcOuter.setAttribute('stroke-width', '2');
    arcOuter.setAttribute('stroke-opacity', '0.5');
    arcsG.appendChild(arcOuter);

    // Label at midpoint
    const lr   = R * 0.65;
    const lx   = cx + lr * Math.cos(midAng);
    const ly   = cy + lr * Math.sin(midAng);
    const pctT = document.createElementNS(ns, 'text');
    pctT.setAttribute('x', lx);
    pctT.setAttribute('y', ly + 4);
    pctT.setAttribute('text-anchor', 'middle');
    pctT.setAttribute('font-family', 'monospace');
    pctT.setAttribute('font-size', '9');
    pctT.setAttribute('fill', sk.color);
    pctT.setAttribute('opacity', '0.85');
    pctT.textContent = sk.pct + '%';
    labelsG.appendChild(pctT);

    // Legend item
    const li = document.createElement('div');
    li.className = 'hero__ring-legend-item';
    li.innerHTML = `<span class="hero__ring-legend-dot" style="background:${sk.color}"></span>${sk.label}<span class="hero__ring-legend-pct">${sk.pct}%</span>`;
    li.addEventListener('mouseenter', () => { path.setAttribute('fill-opacity','0.38'); path.setAttribute('stroke-opacity','1'); });
    li.addEventListener('mouseleave', () => { path.setAttribute('fill-opacity','0.18'); path.setAttribute('stroke-opacity','0.7'); });
    legend.appendChild(li);

    // Tick marks
    for (let t = 0; t <= 8; t++) {
      const ta  = angle + gap / 2 + (span / 8) * t;
      const Rt1 = R - 6, Rt2 = R + 6;
      const tk  = document.createElementNS(ns, 'line');
      tk.setAttribute('x1', cx + Rt1 * Math.cos(ta));
      tk.setAttribute('y1', cy + Rt1 * Math.sin(ta));
      tk.setAttribute('x2', cx + Rt2 * Math.cos(ta));
      tk.setAttribute('y2', cy + Rt2 * Math.sin(ta));
      tk.setAttribute('stroke', sk.color);
      tk.setAttribute('stroke-width', t === 0 || t === 8 ? '1.5' : '0.5');
      tk.setAttribute('opacity', '0.3');
      ticksG.appendChild(tk);
    }

    angle += span + gap;
  });

  // Animate arcs entrance
  const allPaths = arcsG.querySelectorAll('path');
  allPaths.forEach((p, i) => {
    p.style.opacity = '0';
    p.style.transform = 'scale(0.8)';
    p.style.transformOrigin = '190px 190px';
    p.style.transition = `opacity 0.5s ${i * 0.08}s ease, transform 0.5s ${i * 0.08}s ease`;
    setTimeout(() => { p.style.opacity = '1'; p.style.transform = 'scale(1)'; }, 1500 + i * 80);
  });
})();

/* ═══════════════════════════════════════════════════════════
   TYPEWRITER (hero right)
   ═══════════════════════════════════════════════════════════ */
(function initTypewriter() {
  const el = document.getElementById('twText');
  if (!el) return;

  const words = ['Брендинг', 'UI/UX Design', 'Ілюстрація', 'Поліграфія', 'Веб-дизайн', 'Motion'];
  let wi = 0, ci = 0, deleting = false;

  function tick() {
    const word = words[wi];
    if (!deleting) {
      el.textContent = word.slice(0, ++ci);
      if (ci === word.length) { deleting = true; setTimeout(tick, 1800); return; }
    } else {
      el.textContent = word.slice(0, --ci);
      if (ci === 0) { deleting = false; wi = (wi + 1) % words.length; setTimeout(tick, 300); return; }
    }
    setTimeout(tick, deleting ? 55 : 85);
  }
  setTimeout(tick, 2200);
})();

/* ═══════════════════════════════════════════════════════════
   SERVICES ACCORDION
   ═══════════════════════════════════════════════════════════ */
(function initAccordion() {
  const rows = document.querySelectorAll('.svc-row');
  if (!rows.length) return;

  // Open first by default
  rows[0].classList.add('open');

  rows.forEach(row => {
    const head = row.querySelector('.svc-row__head');
    const body = row.querySelector('.svc-row__body');
    if (!head || !body) return;

    // Wrap body content for grid trick
    const inner = document.createElement('div');
    while (body.firstChild) inner.appendChild(body.firstChild);
    body.appendChild(inner);

    head.addEventListener('click', () => {
      const isOpen = row.classList.contains('open');
      // Close all
      rows.forEach(r => r.classList.remove('open'));
      // Toggle clicked
      if (!isOpen) row.classList.add('open');
    });
  });
})();

/* ═══════════════════════════════════════════════════════════
   PROCESS SECTION — animated line + step highlights
   ═══════════════════════════════════════════════════════════ */
(function initProcess() {
  const fill  = document.getElementById('processLineFill');
  const steps = document.querySelectorAll('.process__step');
  if (!fill || !steps.length) return;

  // Animate line when section in view
  new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        setTimeout(() => { fill.style.width = '100%'; }, 300);
        // Cascade highlight steps
        steps.forEach((s, i) => setTimeout(() => s.classList.add('active'), 400 + i * 200));
      }
    });
  }, { threshold: 0.3 }).observe(fill.closest('.process__track'));

  // Hover: fill line to step
  steps.forEach((step, i) => {
    step.addEventListener('mouseenter', () => {
      const pct = ((i) / (steps.length - 1)) * 100;
      fill.style.width = Math.max(pct, 5) + '%';
      steps.forEach((s, j) => s.classList.toggle('active', j <= i));
    });
    step.addEventListener('mouseleave', () => {
      fill.style.width = '100%';
      steps.forEach(s => s.classList.add('active'));
    });
  });
})();

/* Light theme — update particle color live */
document.addEventListener('DOMContentLoaded', () => {
  const orig = themeToggle.onclick;
  themeToggle.addEventListener('click', () => { if (typeof initParticles === 'function') initParticles(); });
});

/* ═══════════════════════════════════════════════════════════
   CUSTOM PEN CURSOR — colour states + label + ring
   ═══════════════════════════════════════════════════════════ */
(function initPenCursor() {
  if (!window.matchMedia('(hover: hover)').matches) return;

  const wrap  = document.getElementById('curWrap');
  const ring  = document.getElementById('curRing');
  const label = document.getElementById('curLabel');
  if (!wrap) return;

  // Hide default cursors (remove old divs if any)
  document.getElementById('cursor')         && (document.getElementById('cursor').style.display         = 'none');
  document.getElementById('cursorFollower') && (document.getElementById('cursorFollower').style.display = 'none');
  document.body.style.cursor = 'none';

  let wx = 0, wy = 0; // wrap position
  let rx = 0, ry = 0; // ring position (lagged)

  document.addEventListener('mousemove', e => {
    wx = e.clientX; wy = e.clientY;
    wrap.style.left = wx + 'px';
    wrap.style.top  = wy + 'px';
  });

  // Ring follows with lag
  (function followRing() {
    rx += (wx - rx) * 0.10;
    ry += (wy - ry) * 0.10;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(followRing);
  })();

  // Click effect
  document.addEventListener('mousedown', () => wrap.classList.add('clicking'));
  document.addEventListener('mouseup',   () => wrap.classList.remove('clicking'));

  // State + label map
  const stateMap = [
    { sel: 'a:not(.btn)',             state: 'state-link',  lbl: 'посилання' },
    { sel: '.btn, button',            state: 'state-btn',   lbl: 'натисни' },
    { sel: '[data-tilt], .work-card', state: 'state-card',  lbl: 'деталі' },
    { sel: 'input, textarea, select', state: 'state-input', lbl: 'ввести' },
    { sel: '.filter-btn',             state: 'state-btn',   lbl: 'фільтр' },
    { sel: '.svc-row__head',          state: 'state-link',  lbl: 'розкрити' },
    { sel: '.faq-item__q',            state: 'state-link',  lbl: 'відповідь' },
    { sel: '.tl-card',                state: 'state-card',  lbl: 'досвід' },
  ];

  function clearState() {
    wrap.className = 'cur-wrap';
    label.textContent = '';
  }

  stateMap.forEach(({ sel, state, lbl }) => {
    document.querySelectorAll(sel).forEach(el => {
      el.addEventListener('mouseenter', () => {
        clearState();
        wrap.classList.add(state, 'has-label');
        label.textContent = lbl;
      });
      el.addEventListener('mouseleave', clearState);
    });
  });

  // Re-observe dynamic elements (filter cards after filter)
  document.querySelectorAll('.nav__link').forEach(el => {
    el.addEventListener('mouseenter', () => {
      clearState();
      wrap.classList.add('state-link', 'has-label');
      label.textContent = 'перейти';
    });
    el.addEventListener('mouseleave', clearState);
  });
})();

/* ═══════════════════════════════════════════════════════════
   NAV HOVER PREVIEW (only on "Роботи" link)
   ═══════════════════════════════════════════════════════════ */
(function initNavPreview() {
  const popup  = document.getElementById('navPreview');
  const inner  = document.getElementById('navPreviewInner');
  if (!popup || !inner) return;

  // 3 preview cards data (mini SVGs inline)
  const previews = [
    {
      cat: 'Брендинг', name: 'Luna Coffee',
      bg: '#0f0e1a',
      svg: `<circle cx="80" cy="55" r="38" fill="none" stroke="#c9a96e" stroke-width="0.8" opacity="0.6"/>
            <circle cx="80" cy="38" r="12" fill="#c9a96e" opacity="0.18"/>
            <circle cx="85" cy="35" r="9" fill="#0f0e1a"/>
            <text x="80" y="73" text-anchor="middle" font-family="Georgia,serif" font-size="10" fill="#c9a96e" letter-spacing="3">LUNA</text>`,
      viewBox: '0 0 160 95', href: '#works'
    },
    {
      cat: 'UI/UX', name: 'MedApp',
      bg: '#f8f9ff',
      svg: `<rect x="10" y="8" width="140" height="78" rx="8" fill="white" stroke="#e8eaf6" stroke-width="0.8"/>
            <rect x="10" y="8" width="140" height="22" rx="8" fill="#5c6bc0"/>
            <rect x="10" y="22" width="140" height="8" fill="#5c6bc0"/>
            <rect x="18" y="36" width="58" height="36" rx="5" fill="#f3f4ff"/>
            <rect x="82" y="36" width="62" height="17" rx="5" fill="#e8f5e9"/>
            <rect x="82" y="55" width="62" height="17" rx="5" fill="#fce4ec"/>`,
      viewBox: '0 0 160 95', href: '#works'
    },
    {
      cat: 'Ілюстрація', name: 'Ліс у місяці',
      bg: '#1e3a2f',
      svg: `<rect x="72" y="48" width="8" height="44" fill="#2d5a3d"/>
            <ellipse cx="76" cy="42" rx="22" ry="30" fill="#3d7a52"/>
            <ellipse cx="76" cy="30" rx="15" ry="22" fill="#5aad74"/>
            <circle cx="28" cy="22" r="14" fill="#f4d03f" opacity="0.2"/>
            <circle cx="28" cy="22" r="8"  fill="#f4d03f" opacity="0.3"/>
            <circle cx="120" cy="18" r="2" fill="white" opacity="0.6"/>
            <circle cx="140" cy="30" r="1.5" fill="white" opacity="0.5"/>`,
      viewBox: '0 0 160 95', href: '#works'
    },
  ];

  // Build cards
  previews.forEach(p => {
    const card = document.createElement('a');
    card.href = p.href;
    card.className = 'nav-prev-card';
    card.innerHTML = `
      <svg viewBox="${p.viewBox}" xmlns="http://www.w3.org/2000/svg" style="background:${p.bg}">${p.svg}</svg>
      <div class="nav-prev-card__info">
        <span class="nav-prev-card__cat">${p.cat}</span>
        <span class="nav-prev-card__name">${p.name}</span>
      </div>`;
    inner.appendChild(card);
  });

  // Show only on "Роботи" nav link
  const worksLink = document.querySelector('.nav__link[href="#works"]');
  if (!worksLink) return;

  let hideTimer;
  const show = () => { clearTimeout(hideTimer); popup.classList.add('show'); };
  const hide = () => { hideTimer = setTimeout(() => popup.classList.remove('show'), 180); };

  worksLink.addEventListener('mouseenter', show);
  worksLink.addEventListener('mouseleave', hide);
  popup.addEventListener('mouseenter', show);
  popup.addEventListener('mouseleave', hide);
})();

/* ═══════════════════════════════════════════════════════════
   FAQ ACCORDION
   ═══════════════════════════════════════════════════════════ */
(function initFaq() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  items.forEach(item => {
    const btn = item.querySelector('.faq-item__q');
    const ans = item.querySelector('.faq-item__a');
    if (!btn || !ans) return;

    // Wrap content for grid trick
    const p = ans.querySelector('p');
    if (p && !ans.querySelector('.faq-inner')) {
      const inner = document.createElement('div');
      inner.className = 'faq-inner';
      inner.appendChild(p);
      ans.appendChild(inner);
      ans.style.cssText = '';
    }

    btn.addEventListener('click', () => {
      const open = item.classList.contains('open');
      items.forEach(i => i.classList.remove('open'));
      if (!open) item.classList.add('open');
    });
  });

  // Open first
  items[0] && items[0].classList.add('open');
})();

/* ═══════════════════════════════════════════════════════════
   AVAILABILITY AUTO MONTH
   ═══════════════════════════════════════════════════════════ */
(function setAvailability() {
  const el = document.getElementById('availMonth');
  if (!el) return;
  const months = ['січня','лютого','березня','квітня','травня','червня',
                  'липня','серпня','вересня','жовтня','листопада','грудня'];
  const now  = new Date();
  // Show next month
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  el.textContent = months[next.getMonth()];
})();

/* ═══════════════════════════════════════════════════════════
   LIGHT THEME — fix cursor colours
   ═══════════════════════════════════════════════════════════ */
// Patch FAQ item__a for grid trick (CSS needs inner wrapper)
document.querySelectorAll('.faq-item__a').forEach(a => {
  if (!a.children.length) return;
  const inner = document.createElement('div');
  while (a.firstChild) inner.appendChild(a.firstChild);
  a.appendChild(inner);
});
