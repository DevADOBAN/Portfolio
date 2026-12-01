/**
 * Fundo interativo do hero.
 * A simulação roda em Rust compilado para WebAssembly (pasta /wasm).
 * Se o .wasm não estiver disponível (ex.: build local sem Rust), usa a
 * implementação equivalente em TypeScript abaixo.
 */

interface FieldEngine {
  step(dt: number, mx: number, my: number, active: boolean): void;
  resize(w: number, h: number): void;
  points(): Float32Array; // [x, y, brilho]
  links(): Float32Array; // [x1, y1, x2, y2, alpha]
  readonly engine: 'wasm' | 'ts';
}

const LINK_DIST = 130;
const MOUSE_RADIUS = 150;
const MAX_SPEED = 0.6;

class TsField implements FieldEngine {
  readonly engine = 'ts' as const;
  private state: Float32Array;
  private pts: Float32Array;
  private lks: number[] = [];

  constructor(count: number, private w: number, private h: number) {
    this.state = new Float32Array(count * 4);
    this.pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      this.state.set([Math.random() * w, Math.random() * h, (Math.random() - 0.5) * MAX_SPEED, (Math.random() - 0.5) * MAX_SPEED], i * 4);
    }
  }

  resize(w: number, h: number) {
    const sx = w / (this.w || 1), sy = h / (this.h || 1);
    for (let i = 0; i < this.state.length; i += 4) { this.state[i] *= sx; this.state[i + 1] *= sy; }
    this.w = w; this.h = h;
  }

  step(dt: number, mx: number, my: number, active: boolean) {
    dt = Math.min(Math.max(dt, 0), 3);
    const s = this.state, n = s.length / 4;
    for (let i = 0; i < n; i++) {
      const o = i * 4;
      let glow = 0;
      if (active) {
        const dx = s[o] - mx, dy = s[o + 1] - my, d2 = dx * dx + dy * dy;
        if (d2 < MOUSE_RADIUS * MOUSE_RADIUS && d2 > 0.01) {
          const d = Math.sqrt(d2), f = (1 - d / MOUSE_RADIUS) * 0.35;
          s[o + 2] += (dx / d) * f * dt; s[o + 3] += (dy / d) * f * dt;
          glow = 1 - d / MOUSE_RADIUS;
        }
      }
      if (Math.hypot(s[o + 2], s[o + 3]) > MAX_SPEED) { const k = 1 - 0.04 * dt; s[o + 2] *= k; s[o + 3] *= k; }
      s[o] += s[o + 2] * dt; s[o + 1] += s[o + 3] * dt;
      if (s[o] < 0) { s[o] = 0; s[o + 2] = Math.abs(s[o + 2]); }
      if (s[o] > this.w) { s[o] = this.w; s[o + 2] = -Math.abs(s[o + 2]); }
      if (s[o + 1] < 0) { s[o + 1] = 0; s[o + 3] = Math.abs(s[o + 3]); }
      if (s[o + 1] > this.h) { s[o + 1] = this.h; s[o + 3] = -Math.abs(s[o + 3]); }
      this.pts[i * 3] = s[o]; this.pts[i * 3 + 1] = s[o + 1]; this.pts[i * 3 + 2] = glow;
    }
    this.lks.length = 0;
    for (let a = 0; a < n; a++) {
      for (let b = a + 1; b < n; b++) {
        const dx = s[a * 4] - s[b * 4], dy = s[a * 4 + 1] - s[b * 4 + 1], d2 = dx * dx + dy * dy;
        if (d2 < LINK_DIST * LINK_DIST) this.lks.push(s[a * 4], s[a * 4 + 1], s[b * 4], s[b * 4 + 1], 1 - Math.sqrt(d2) / LINK_DIST);
      }
    }
  }

  points() { return this.pts; }
  links() { return Float32Array.from(this.lks); }
}

// O pacote só existe depois de `npm run wasm`; o glob devolve {} se não existir.
const wasmLoaders = import.meta.glob('../wasm/pkg/hero_field.js');

async function createEngine(count: number, w: number, h: number): Promise<FieldEngine> {
  const load = Object.values(wasmLoaders)[0];
  if (load) {
    try {
      const mod = (await load()) as {
        default: () => Promise<{ memory: WebAssembly.Memory }>;
        Field: new (count: number, w: number, h: number, seed: number) => {
          step(dt: number, mx: number, my: number, active: boolean): void;
          resize(w: number, h: number): void;
          points_ptr(): number; points_len(): number; links_ptr(): number; links_len(): number;
        };
      };
      const { memory } = await mod.default();
      const field = new mod.Field(count, w, h, (Math.random() * 2 ** 31) | 0);
      return {
        engine: 'wasm',
        step: (dt, mx, my, a) => field.step(dt, mx, my, a),
        resize: (nw, nh) => field.resize(nw, nh),
        points: () => new Float32Array(memory.buffer, field.points_ptr(), field.points_len()),
        links: () => new Float32Array(memory.buffer, field.links_ptr(), field.links_len()),
      };
    } catch (err) {
      console.warn('[hero] WebAssembly indisponível, usando TypeScript', err);
    }
  }
  return new TsField(count, w, h);
}

export async function initHeroField(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let w = 0, h = 0;

  const measure = () => {
    const r = canvas.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  measure();

  const count = Math.round(Math.min(110, Math.max(40, (w * h) / 11000)));
  const field = await createEngine(count, w, h);
  canvas.dataset.engine = field.engine;

  const mouse = { x: -9999, y: -9999, active: false };
  const hero = canvas.parentElement!;
  hero.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.active = true;
  });
  hero.addEventListener('pointerleave', () => { mouse.active = false; });

  new ResizeObserver(() => { measure(); field.resize(w, h); }).observe(canvas);

  function draw() {
    ctx!.clearRect(0, 0, w, h);
    const links = field.links();
    for (let i = 0; i < links.length; i += 5) {
      ctx!.strokeStyle = `rgba(255, 43, 43, ${links[i + 4] * 0.22})`;
      ctx!.lineWidth = 1;
      ctx!.beginPath(); ctx!.moveTo(links[i], links[i + 1]); ctx!.lineTo(links[i + 2], links[i + 3]); ctx!.stroke();
    }
    const pts = field.points();
    for (let i = 0; i < pts.length; i += 3) {
      const g = pts[i + 2];
      ctx!.fillStyle = g > 0 ? `rgba(255, ${Math.round(80 - g * 60)}, ${Math.round(80 - g * 60)}, ${0.5 + g * 0.5})` : 'rgba(255, 255, 255, 0.35)';
      ctx!.beginPath(); ctx!.arc(pts[i], pts[i + 1], 1.4 + g * 1.6, 0, Math.PI * 2); ctx!.fill();
    }
  }

  // O fundo sempre se move; com "reduzir movimento" ligado ele só anda mais devagar.
  const speed = reduce ? 0.35 : 1;
  let visible = true, last = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const loop = (t: number) => {
    const dt = ((t - last) / 16.67) * speed; last = t;
    if (visible && !document.hidden) { field.step(dt, mouse.x, mouse.y, mouse.active); draw(); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
