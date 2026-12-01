//! Rede de pontos do hero.
//!
//! Os pontos flutuam devagar, são empurrados pelo cursor e se ligam por linhas
//! quando estão perto. O Rust calcula tudo; o TypeScript só desenha o que está
//! nos buffers `points` e `links`, lidos direto da memória do WebAssembly.

use wasm_bindgen::prelude::*;

/// Gerador pseudoaleatório xorshift32: pequeno e sem dependências.
struct Rng(u32);

impl Rng {
    fn next(&mut self) -> f32 {
        let mut x = self.0;
        x ^= x << 13;
        x ^= x >> 17;
        x ^= x << 5;
        self.0 = x;
        (x as f32) / (u32::MAX as f32)
    }
}

const LINK_DIST: f32 = 130.0;
const MOUSE_RADIUS: f32 = 150.0;
const MAX_SPEED: f32 = 0.6;

#[wasm_bindgen]
pub struct Field {
    width: f32,
    height: f32,
    /// [x, y, vx, vy] por ponto
    state: Vec<f32>,
    /// [x, y, brilho] por ponto, para desenhar
    points: Vec<f32>,
    /// [x1, y1, x2, y2, alpha] por linha
    links: Vec<f32>,
}

#[wasm_bindgen]
impl Field {
    #[wasm_bindgen(constructor)]
    pub fn new(count: u32, width: f32, height: f32, seed: u32) -> Field {
        let mut rng = Rng(seed.max(1));
        let mut state = Vec::with_capacity(count as usize * 4);
        for _ in 0..count {
            state.push(rng.next() * width);
            state.push(rng.next() * height);
            state.push((rng.next() - 0.5) * MAX_SPEED);
            state.push((rng.next() - 0.5) * MAX_SPEED);
        }
        Field {
            width,
            height,
            state,
            points: vec![0.0; count as usize * 3],
            links: Vec::new(),
        }
    }

    pub fn resize(&mut self, width: f32, height: f32) {
        let (sx, sy) = (width / self.width.max(1.0), height / self.height.max(1.0));
        for p in self.state.chunks_exact_mut(4) {
            p[0] *= sx;
            p[1] *= sy;
        }
        self.width = width;
        self.height = height;
    }

    /// Avança a simulação. `dt` em quadros de 60 fps (1.0 = 16,7 ms).
    pub fn step(&mut self, dt: f32, mouse_x: f32, mouse_y: f32, mouse_active: bool) {
        let dt = dt.clamp(0.0, 3.0);
        let (w, h) = (self.width, self.height);

        for (i, p) in self.state.chunks_exact_mut(4).enumerate() {
            let mut glow = 0.0;

            if mouse_active {
                let (dx, dy) = (p[0] - mouse_x, p[1] - mouse_y);
                let d2 = dx * dx + dy * dy;
                if d2 < MOUSE_RADIUS * MOUSE_RADIUS && d2 > 0.01 {
                    let d = d2.sqrt();
                    let force = (1.0 - d / MOUSE_RADIUS) * 0.35;
                    p[2] += dx / d * force * dt;
                    p[3] += dy / d * force * dt;
                    glow = 1.0 - d / MOUSE_RADIUS;
                }
            }

            // atrito leve para voltar à deriva calma
            let speed = (p[2] * p[2] + p[3] * p[3]).sqrt();
            if speed > MAX_SPEED {
                let k = 1.0 - 0.04 * dt;
                p[2] *= k;
                p[3] *= k;
            }

            p[0] += p[2] * dt;
            p[1] += p[3] * dt;

            // quica nas bordas
            if p[0] < 0.0 { p[0] = 0.0; p[2] = p[2].abs(); }
            if p[0] > w { p[0] = w; p[2] = -p[2].abs(); }
            if p[1] < 0.0 { p[1] = 0.0; p[3] = p[3].abs(); }
            if p[1] > h { p[1] = h; p[3] = -p[3].abs(); }

            self.points[i * 3] = p[0];
            self.points[i * 3 + 1] = p[1];
            self.points[i * 3 + 2] = glow;
        }

        self.links.clear();
        let n = self.state.len() / 4;
        for a in 0..n {
            let (ax, ay) = (self.state[a * 4], self.state[a * 4 + 1]);
            for b in (a + 1)..n {
                let (bx, by) = (self.state[b * 4], self.state[b * 4 + 1]);
                let (dx, dy) = (ax - bx, ay - by);
                let d2 = dx * dx + dy * dy;
                if d2 < LINK_DIST * LINK_DIST {
                    let alpha = 1.0 - d2.sqrt() / LINK_DIST;
                    self.links.extend_from_slice(&[ax, ay, bx, by, alpha]);
                }
            }
        }
    }

    pub fn points_ptr(&self) -> *const f32 { self.points.as_ptr() }
    pub fn points_len(&self) -> usize { self.points.len() }
    pub fn links_ptr(&self) -> *const f32 { self.links.as_ptr() }
    pub fn links_len(&self) -> usize { self.links.len() }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pontos_ficam_dentro_da_area() {
        let mut f = Field::new(50, 300.0, 200.0, 7);
        for _ in 0..500 {
            f.step(1.0, 150.0, 100.0, true);
        }
        for p in f.points.chunks_exact(3) {
            assert!(p[0] >= 0.0 && p[0] <= 300.0);
            assert!(p[1] >= 0.0 && p[1] <= 200.0);
        }
    }

    #[test]
    fn linhas_so_entre_pontos_proximos() {
        let mut f = Field::new(40, 400.0, 400.0, 3);
        f.step(1.0, 0.0, 0.0, false);
        for l in f.links.chunks_exact(5) {
            let d = ((l[0] - l[2]).powi(2) + (l[1] - l[3]).powi(2)).sqrt();
            assert!(d < LINK_DIST);
            assert!(l[4] > 0.0 && l[4] <= 1.0);
        }
    }
}
