// Main interactivity: theme toggle, hero animation, projects, modal, tilt, scroll reveal, background particles, contact form.

const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => Array.from(el.querySelectorAll(q));

// Theme toggle with localStorage
(function themeToggle(){
  const btn = $('#theme-toggle');
  const root = document.documentElement;
  const preferred = localStorage.getItem('theme');
  if (preferred) root.setAttribute('data-theme', preferred);
  const updateIcon = () => btn && (btn.querySelector('.icon').textContent = root.getAttribute('data-theme') === 'light' ? '🌙' : '☀️');
  updateIcon();
  btn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateIcon();
  });
})();

// Footer year
(function year(){ const y = $('#year'); if (y) y.textContent = new Date().getFullYear(); })();

// Hero staggered reveal
(function heroReveal(){
  const els = $$('[data-animate="stagger"]');
  els.forEach((el, i) => {
    el.style.opacity = 0;
    el.style.transform = 'translateY(12px)';
    setTimeout(() => {
      el.style.transition = 'opacity .6s ease, transform .6s ease';
      el.style.opacity = 1; el.style.transform = 'translateY(0)';
    }, 120 * i + 200);
  });
})();

// Background particles on canvas
(function bgParticles(){
  const canvas = $('#bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, dpr;
  const particles = Array.from({ length: 48 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random()-0.5)*0.0006, vy: (Math.random()-0.5)*0.0006 }));
  function resize(){ dpr = Math.min(window.devicePixelRatio || 1, 2); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w*dpr; canvas.height = h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
  window.addEventListener('resize', resize, { passive: true });
  resize();
  function tick(){
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
    particles.forEach(p=>{
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > 1) p.vx*=-1; if (p.y < 0 || p.y > 1) p.vy*=-1;
      const x = p.x * w, y = p.y * h;
      ctx.beginPath(); ctx.arc(x,y,1.6,0,Math.PI*2); ctx.fill();
    });
    requestAnimationFrame(tick);
  }
  tick();
})();

// Scroll reveal using IntersectionObserver (mark then observe)
(function initReveal(){
  // Mark potential reveal targets first
  $$('.section, .project-card, .page-header, .skills-grid, .timeline, .meters')
    .forEach(el=> el.setAttribute('data-reveal',''));
  // Observe
  const io = new IntersectionObserver((entries)=>{
    for (const e of entries) if (e.isIntersecting) e.target.classList.add('revealed');
  }, { threshold: .12, rootMargin: '0px 0px -10% 0px' });
  $$('[data-reveal], .section-header').forEach(el=>io.observe(el));
})();

// Build projects grid from JSON and wire modal
function svgPlaceholder(text){
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg-elev').trim().replace('#','');
  const fg = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim().replace('#','');
  const safe = encodeURIComponent(text);
  return `data:image/svg+xml;utf8,`+
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='675' viewBox='0 0 1200 675'>`+
    `<defs><linearGradient id='g' x1='0' x2='1'><stop offset='0%' stop-color='%23${bg}'/><stop offset='100%' stop-color='%23${bg}'/></linearGradient></defs>`+
    `<rect width='100%' height='100%' fill='url(%23g)'/>`+
    `<g fill='%23000' opacity='0.06'><rect x='0' y='0' width='1200' height='675'/></g>`+
    `<text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%23${fg}' font-family='Inter, Arial, sans-serif' font-size='48' font-weight='700'>${safe}</text>`+
    `</svg>`;
}

// Deterministic random image URLs based on content
function hashString(s){
  let h = 2166136261 >>> 0; for (let i=0; i<s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString();
}
function projectTopic(p){
  const text = `${p.title} ${p.subtitle} ${p.details || ''}`.toLowerCase();
  if (/unreal|blueprint/.test(text)) return 'unreal-engine,game-engine,game-dev';
  if (/unity/.test(text)) return 'unity,game-engine,game-dev';
  if (/shader|vfx|material|render|graphics/.test(text)) return 'computer-graphics,shader,rendering';
  if (/tool|toolkit|editor|pipeline/.test(text)) return 'developer,tools,ide';
  if (/portfolio|web|ui|ux/.test(text)) return 'web,frontend,ui';
  if (/sandbox|gameplay|movement|prototype/.test(text)) return 'game,prototype,controller';
  if (/hack|hackathon/.test(text)) return 'hackathon,developer,code';
  return 'developer,code,programming';
}
function themedImage(title, p = {}){
  const topic = projectTopic(p);
  const sig = hashString(title + (p.subtitle||''));
  // Unsplash Source deterministic random with signature and query
  return `https://source.unsplash.com/random/800x450/?${encodeURIComponent(topic)}&sig=${sig}`;
}

const FALLBACK_PROJECTS = [
  {
    title: 'Procedural VFX Pack',
    subtitle: 'Shader-driven effects and particles',
    description: 'A collection of real-time shader effects designed for games and web demos.',
    details: 'Optimized for performance with GPU instancing and minimal overdraw. Includes trails, glows, and noise displacements.',
    tech: ['Shader', 'WebGL', 'JavaScript'],
    thumbnail: '', image: '', demo: '#', github: 'https://github.com/Ayush-Patel-56'
  },
  {
    title: 'Level Design Toolkit',
    subtitle: 'Editor tooling for rapid layout',
    description: 'Grid-based snapping, modular prefabs, and validation tools.',
    details: 'Accelerates blockouts and iteration. Export reports and auto-fix common scene issues.',
    tech: ['C#', 'Unity'],
    thumbnail: '', image: '', demo: '#', github: 'https://github.com/Ayush-Patel-56'
  },
  {
    title: 'Gameplay Sandbox',
    subtitle: 'Movement and feel exploration',
    description: 'Prototype for traversal, juice, and responsive controls.',
    details: 'Focus on player feedback loops with camera sway, coyote time, and input buffering.',
    tech: ['Unreal', 'Blueprints'],
    thumbnail: '', image: '', demo: '#', github: 'https://github.com/Ayush-Patel-56'
  },
  {
    title: 'Web Portfolio Engine',
    subtitle: 'Motion-driven UI & a11y',
    description: 'Template featuring IntersectionObserver, CSS vars, and micro-interactions.',
    details: 'Polished animations with low JS overhead. Accessible modals and keyboard navigation.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    thumbnail: '', image: '', demo: '#', github: 'https://github.com/Ayush-Patel-56'
  },
  {
    title: '3D Asset Pipeline',
    subtitle: 'Blender → Engine automation',
    description: 'Batch export meshes, generate LODs, and pack textures.',
    details: 'CLI tools and scripts to standardize imports across projects.',
    tech: ['Blender', 'Python'],
    thumbnail: '', image: '', demo: '#', github: 'https://github.com/Ayush-Patel-56'
  }
];
function renderProjects(list){
  const grid = $('#projects-grid');
  if (!grid) return;
  grid.innerHTML = '';
  const frag = document.createDocumentFragment();
  list.forEach((p, idx)=>{
    const card = document.createElement('article');
    card.className = 'project-card card';
    card.tabIndex = 0;
    card.setAttribute('data-idx', String(idx));
    const ph = svgPlaceholder(p.title);
    const imgSrc = p.thumbnail || p.image || themedImage(p.title + (p.subtitle||''), p);
    card.innerHTML = `
      <div class="media" aria-hidden="true">
        <img src="${imgSrc}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${ph}';" />
      </div>
      <div class="content">
        <h3>${p.title}</h3>
        <p class="muted">${p.subtitle}</p>
        <div class="badges">${p.tech.map(t=>`<span class="badge">${t}</span>`).join('')}</div>
      </div>`;
    const modalImg = p.image || p.thumbnail || themedImage(p.title + 'detail', p);
    card.addEventListener('click', ()=>openModal({ ...p, image: modalImg }));
    card.addEventListener('keydown', (e)=>{ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal({ ...p, image: modalImg });} });
    attachTilt(card);
    frag.appendChild(card);
  });
  grid.appendChild(frag);
}

async function loadProjects(){
  try {
    const res = await fetch('projects/projects.json', { cache: 'no-store' });
    const data = await res.json();
    const list = Array.isArray(data.projects) && data.projects.length ? data.projects : FALLBACK_PROJECTS;
    renderProjects(list);
  } catch (e) {
    console.error('Failed to load projects, using fallback', e);
    renderProjects(FALLBACK_PROJECTS);
  }
}

// Modal controls (accessible)
const modal = $('#project-modal');
const modalDialog = modal?.querySelector('.modal-dialog');
let lastFocus = null;
function openModal(p){
  if (!modal) return;
  lastFocus = document.activeElement;
  modal.setAttribute('open', '');
  modal.removeAttribute('aria-hidden');
  $('#project-title').textContent = p.title;
  $('#project-subtitle').textContent = p.subtitle;
  $('#project-description').textContent = p.description;
  $('#project-details').textContent = p.details;
  $('#project-image').src = p.image;
  const tech = $('#project-tech'); tech.innerHTML = ''; p.tech.forEach(t=>{ const li = document.createElement('li'); li.className='chip'; li.textContent=t; tech.appendChild(li); });
  $('#project-demo').href = p.demo || '#';
  $('#project-github').href = p.github;
  modalDialog?.focus();
  trapFocus(modal);
}
function closeModal(){
  if (!modal) return;
  modal.removeAttribute('open');
  modal.setAttribute('aria-hidden', 'true');
  lastFocus?.focus();
}
modal?.addEventListener('click', (e)=>{ if (e.target.closest('[data-close]')) closeModal(); });
window.addEventListener('keydown', (e)=>{ if (e.key === 'Escape' && modal?.hasAttribute('open')) closeModal(); });

function trapFocus(container){
  const focusables = $$('a,button,input,textarea,select,[tabindex]:not([tabindex="-1"])', container).filter(el=>!el.hasAttribute('disabled'));
  if (focusables.length === 0) return;
  const first = focusables[0], last = focusables[focusables.length - 1];
  container.addEventListener('keydown', function onKey(e){
    if (e.key !== 'Tab') return;
    if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  });
}

// 3D tilt on hover
function attachTilt(card){
  const max = 10;
  function move(e){
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width; const py = (e.clientY - r.top) / r.height;
    const rx = (py - .5) * -max; const ry = (px - .5) * max;
    card.style.setProperty('--rx', rx + 'deg'); card.style.setProperty('--ry', ry + 'deg');
  }
  card.addEventListener('mousemove', move);
  card.addEventListener('mouseleave', ()=>{ card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });
}

// Contact form simulated send + toast
(function contactForm(){
  const form = $('#contact-form');
  if (!form) return;
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      await new Promise(r=>setTimeout(r, 900));
      showToast('Message sent! I will get back to you soon.');
      form.reset();
    } catch (err) {
      showToast('Something went wrong. Please try again.');
    } finally { btn.disabled = false; btn.textContent = 'Send Message'; }
  });

  // copy email to clipboard interaction
  const email = $('#email-link');
  email?.addEventListener('click', async (e)=>{
    const copy = email.getAttribute('data-copy');
    if (!copy) return;
    try { await navigator.clipboard.writeText(copy); showToast('Email copied to clipboard'); }
    catch(_){}
  });
})();

function showToast(msg){
  const t = $('#toast'); if (!t) return; t.textContent = msg; t.hidden = false; clearTimeout(t._to);
  t._to = setTimeout(()=>{ t.hidden = true; }, 2200);
}

// Prefetch project images after idle
if ('requestIdleCallback' in window){
  requestIdleCallback(async ()=>{
    try {
      const res = await fetch('projects/projects.json'); const data = await res.json();
      const list = Array.isArray(data.projects) && data.projects.length ? data.projects : FALLBACK_PROJECTS;
      list.slice(0,6).forEach(p=>{ const link = document.createElement('link'); link.rel='prefetch'; link.as='image'; link.href = p.image || p.thumbnail || themedImage(p.title, p); document.head.appendChild(link); });
    } catch(_){}
  });
}

// (done in initReveal)

// Load projects on home
if (document.getElementById('projects-grid')) loadProjects();

// Liquid cursor with background interaction
(function fancyCursor(){
  if (!matchMedia('(pointer:fine)').matches) return; // avoid on touch
  document.body.classList.add('use-fancy-cursor');
  const c = document.createElement('div'); c.className = 'cursor';
  const d = document.createElement('div'); d.className = 'cursor-dot';
  document.body.append(c, d);
  let mx = -100, my = -100, cx = mx, cy = my, dx = mx, dy = my;
  window.__cursor = { x: -9999, y: -9999 };
  window.addEventListener('mousemove', (e)=>{ mx = e.clientX; my = e.clientY; window.__cursor.x = mx; window.__cursor.y = my; }, { passive: true });
  function tick(){
    // spring interpolation for liquid feel
    cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18; c.style.transform = `translate(${cx}px, ${cy}px)`;
    dx += (mx - dx) * 0.35; dy += (my - dy) * 0.35; d.style.transform = `translate(${dx}px, ${dy}px)`;
    requestAnimationFrame(tick);
  }
  tick();
  // Grow cursor on interactive elements
  const growTargets = ['a','button','.btn','.project-card'];
  document.addEventListener('mouseover', (e)=>{ if (growTargets.some(s=> e.target.closest?.(s))) c.classList.add('grow'); });
  document.addEventListener('mouseout',  (e)=>{ if (growTargets.some(s=> e.target.closest?.(s))) c.classList.remove('grow'); });
})();
