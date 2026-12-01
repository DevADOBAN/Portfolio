import { initHeroField } from './hero-field';
import { initPalette } from './palette';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

// ---------- toast ----------
let toastTimer: number | undefined;
export function toast(msg: string) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('show'), 2200);
}

export async function copyText(text: string, msg = 'Copiado!') {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { toast('Não foi possível copiar. Selecione o texto manualmente.'); }
}

// ---------- navbar: fundo ao rolar, barra de progresso, link ativo ----------
function initNavbar() {
  const nav = $('#navbar')!;
  const root = document.documentElement;
  const onScroll = () => {
    nav.classList.toggle('scrolled', scrollY > 10);
    const max = root.scrollHeight - innerHeight;
    root.style.setProperty('--progress', String(max > 0 ? scrollY / max : 0));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const links = $$<HTMLAnchorElement>('.nav-link');
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => a.classList.toggle('active', a.hash === `#${e.target.id}`));
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => spy.observe(s));

  // menu mobile
  const btn = $('#menuBtn')!, menu = $('#mobileMenu')!;
  const setOpen = (open: boolean) => {
    menu.classList.toggle('hidden', !open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    $('.menu-open', btn)?.classList.toggle('hidden', open);
    $('.menu-close', btn)?.classList.toggle('hidden', !open);
  };
  btn.addEventListener('click', () => setOpen(menu.classList.contains('hidden')));
  $$('a, button', menu).forEach((el) => el.addEventListener('click', () => setOpen(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
}

// ---------- cargo que se digita sozinho ----------
function initRoleRotator() {
  const el = $('#roleRotator');
  if (!el || reduceMotion) return;
  const roles: string[] = JSON.parse(el.dataset.roles ?? '[]');
  if (roles.length < 2) return;
  let i = 0;
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  (async () => {
    for (;;) {
      await sleep(2600);
      const current = roles[i];
      for (let n = current.length; n >= 0; n--) { el.textContent = current.slice(0, n); await sleep(35); }
      i = (i + 1) % roles.length;
      for (let n = 1; n <= roles[i].length; n++) { el.textContent = roles[i].slice(0, n); await sleep(65); }
    }
  })();
}

// ---------- revelar ao rolar + contadores ----------
function initReveal() {
  const items = $$('.reveal');
  if (reduceMotion) { items.forEach((el) => el.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      $$<HTMLElement>('[data-count]', e.target).forEach(countUp);
      io.unobserve(e.target);
    }
  }, { threshold: 0.12 });
  items.forEach((el) => io.observe(el));
}

function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target) || target === 0) return;
  const start = performance.now(), dur = 1100;
  const tick = (t: number) => {
    const p = Math.min((t - start) / dur, 1);
    el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---------- filtros (stack e repositórios) ----------
function initFilters() {
  const tabs = $$<HTMLButtonElement>('#stackTabs [role="tab"]');
  const skills = $$('#skillsGrid .skill');
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    const f = tab.dataset.filter;
    skills.forEach((s) => s.classList.toggle('dimmed', f !== 'all' && s.dataset.cat !== f));
  }));

  const langBtns = $$<HTMLButtonElement>('#repoFilters button');
  const repos = $$('#repoList .repo');
  langBtns.forEach((btn) => btn.addEventListener('click', () => {
    langBtns.forEach((b) => { const on = b === btn; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-selected', String(on)); });
    const lang = btn.dataset.lang;
    repos.forEach((r) => { r.hidden = lang !== 'all' && r.dataset.lang !== lang; });
  }));
}

// ---------- efeitos de mouse: luz, botões magnéticos, card 3D ----------
function initPointerEffects() {
  if (!finePointer) return;
  document.addEventListener('pointermove', (e) => {
    const card = (e.target as Element).closest<HTMLElement>('.spotlight');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  if (reduceMotion) return;
  $$('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  const card = $('#profileCard');
  card?.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
    card.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`);
  });
  card?.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
}

// ---------- cursor personalizado (só mouse) ----------
function initCursor() {
  if (!finePointer || reduceMotion) return;
  const dot = document.createElement('div'), ring = document.createElement('div');
  dot.className = 'cursor-dot'; ring.className = 'cursor-ring';
  document.body.append(dot, ring);
  let x = -100, y = -100, rx = -100, ry = -100;
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    dot.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    document.body.classList.toggle('cursor-hover', !!(e.target as Element).closest('a, button, .skill, .project-card, .repo'));
  }, { passive: true });
  const follow = () => {
    rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(follow);
  };
  follow();
}

// ---------- copiar ----------
function initCopy() {
  $$<HTMLButtonElement>('[data-copy]').forEach((btn) =>
    btn.addEventListener('click', () => copyText(btn.dataset.copy!, 'E-mail copiado')));
}

initNavbar();
initRoleRotator();
initReveal();
initFilters();
initPointerEffects();
initCursor();
initCopy();
initPalette({ toast, copyText });
const canvas = $<HTMLCanvasElement>('#heroCanvas');
if (canvas) initHeroField(canvas);
