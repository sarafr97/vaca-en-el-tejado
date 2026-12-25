// Los pasos de cocina. Cada uno es un pequeño gesto con el ratón (o con E y las flechas).
// Ninguno se puede fallar: hacerlo con mimo da más estrellas.
// Un paso tiene: texto, dibujar(c, t) y, si los usa, mover/pulsar/soltar/tecla/paso(dt).
// Al acabar pone hecho = true y nota entre 0 y 1. Los utensilios están en arte/cocinaCerca.js.
import { elipse, caja, forma, trazo, vol, bola, banda, lienzoNuevo, TAU } from '../arte/lienzo.js';
import { sprite } from '../arte/alimentos.js';
import * as U from '../arte/cocinaCerca.js';
import { ficha, nombreDeCosa } from '../nucleo/inventario.js';
import { personaje } from '../nucleo/estado.js';
import { suena } from '../nucleo/sonido.js';
import { oscurecer, aclarar, mezclar, limitar, azarCon } from '../nucleo/util.js';

export const { W, H, fondoCocina } = U;
const CX = U.CX, { cosa, sombra, barra, rotulo } = U, nombre = id => nombreDeCosa(id).toLowerCase(), yo = () => personaje().apariencia;

/** Chispitas, gotas o migas que saltan. */
export function particulas() {
  const l = [];
  return {
    salta(x, y, k, n = 8, v = 140) { for (let i = 0; i < n; i++) { const g = Math.random() * TAU; l.push({ x, y, vx: Math.cos(g) * v * Math.random(), vy: -Math.random() * v * 1.3, r: 2 + Math.random() * 4, v: 1, k }); } },
    paso(dt) { for (const q of l) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 420 * dt; q.v -= dt * 1.5; } while (l[0]?.v <= 0) l.shift(); },
    dibujar(c) { for (const q of l) if (q.v > 0) { c.globalAlpha = Math.min(1, q.v * 1.6); elipse(c, q.x, q.y, q.r, q.r, q.k); } c.globalAlpha = 1; },
  };
}
// Cómo es cada alimento por dentro: carne, corazón y piel
const DENTRO = {
  zanahoria: ['#ffb765', '#ffd98f', '#e8823a'], patata: ['#fdf0c0', '#f7e3a4', '#cfa468'], calabacin: ['#f2f6cf', '#dfeab0', '#5d9f63', 'pepitas'], puerro: ['#f8fbe6', '#dcebb9', '#b5d194', 'anillos'], cebolla: ['#fffaf0', '#f0e2cb', '#dfa361', 'anillos'],
  rabano: ['#fffafa', '#f8e3e8', '#e8607c'], calabaza: ['#ffb95e', '#f79a3e', '#d97a30', 'pepitas'], seta: ['#fff3df', '#f3dcbd', '#c47a4f'], tomate: ['#ff8a70', '#ffc1a0', '#e0523f', 'pepitas'],
};
/** Rodajas ya cortadas de un alimento. */
function rodaja(c, id, x, y, r, g = 0) { const [carne, corazon, piel, dib] = DENTRO[id]; c.save(); c.translate(x, y); c.rotate(g); elipse(c, 0, r * 0.18, r, r * 0.68, oscurecer(piel, 0.25)); elipse(c, 0, 0, r, r * 0.66, piel); banda(c, [aclarar(carne, 0.35), carne], -r, -r, r, r, c => c.ellipse(0, 0, r * 0.86, r * 0.55, 0, 0, TAU)); elipse(c, 0, 0, r * 0.42, r * 0.26, corazon); if (dib === 'anillos') [0.68, 0.24].forEach(e => trazo(c, corazon, 1.4, c => c.ellipse(0, 0, r * e, r * e * 0.64, 0, 0, TAU))); if (dib === 'pepitas') for (let i = 0; i < 7; i++) elipse(c, Math.cos(i * 0.9) * r * 0.5, Math.sin(i * 0.9) * r * 0.32, r * 0.1, r * 0.06, '#fff6d8', i); elipse(c, -r * 0.35, -r * 0.3, r * 0.2, r * 0.07, 'rgba(255,255,255,.7)', -0.4); c.restore(); }
const monton = (c, id, x, y, e) => [[-22, 8], [20, 10], [-4, 14], [-14, -6], [14, -5], [0, -16]].forEach(([a, b], i) => rodaja(c, id, x + a * e, y + b * e, 17 * e, i * 0.5));
const cortado = (r, id) => id in DENTRO && r?.pasos.some(q => q[0] === 'cortar' && q[1] === id), SIN_HOJAS = { zanahoria: 0.27 };
const LARGO = { zanahoria: -Math.PI / 2, calabacin: -Math.PI / 2 - 0.5, puerro: -Math.PI / 2 - 0.3, maiz: -Math.PI / 2 };
/** Imagen del alimento tumbado y, por columnas, dónde empieza y acaba. */
function tumbado(id) {
  const l = lienzoNuevo(480, 260), c = l.getContext('2d'); c.translate(240, 130); const largo = id in LARGO; if (largo) c.scale(1.02, 0.94); c.rotate(LARGO[id] || 0); const t = largo ? 440 : 262; c.drawImage(sprite(id, 360), -t / 2, -t / 2, t, t);
  const d = l.getContext('2d').getImageData(0, 0, 480, 260).data, col = Array.from({ length: 480 }, (_, x) => { let a = -1, b = -1; for (let y = 0; y < 260; y++) if (d[(y * 480 + x) * 4 + 3] > 120) { if (a < 0) a = y; b = y; } return a < 0 ? null : [a, b]; });
  const llenas = col.map((q, x) => (q && q[1] - q[0] > 34 ? x : -1)).filter(x => x >= 0); const a = llenas[0], b = llenas.at(-1); return { l, col, x0: Math.round(a + (b - a) * (SIN_HOJAS[id] || 0)), x1: b };
}
function corte(c, x, a, b, [carne, corazon, piel, dibujo]) { // la cara recién cortada
  const y = (a + b) / 2, r = (b - a) / 2, q = Math.max(6, r * 0.3); elipse(c, x, y, q, r, oscurecer(piel, 0.15)); banda(c, [aclarar(carne, 0.3), carne], x - q, y - r, x + q, y + r, c => c.ellipse(x, y, q * 0.86, r * 0.9, 0, 0, TAU)); elipse(c, x, y, q * 0.42, r * 0.45, corazon);
  if (dibujo === 'anillos') [0.7, 0.45, 0.2].forEach(e => trazo(c, corazon, 1.6, c => c.ellipse(x, y, q * e, r * e, 0, 0, TAU))); if (dibujo === 'pepitas') for (let i = 0; i < 7; i++) elipse(c, x + Math.cos(i * 0.9) * q * 0.5, y + Math.sin(i * 0.9) * r * 0.5, 1.7, 3.2, '#fff6d8', i);
}

const PASOS = {
  // Frotar hasta que desaparezcan las manchas
  lavar(id) {
    const a = azarCon(id.length * 9), sucias = Array.from({ length: 9 }, () => ({ x: CX + (a() - 0.5) * 130, y: 286 + (a() - 0.5) * 110, v: 1, r: 13 + a() * 9, g: a() * 3 })), pompas = [], gotas = particulas(); let mx = CX + 170, my = 250;
    const frota = (x, y, f) => { let toca = false; for (const s of sucias) if (s.v > 0 && Math.hypot(s.x - x, s.y - y) < 50) { s.v -= f; toca = true; } if (toca && Math.random() < 0.3) { suena('frotar'); gotas.salta(x, y, '#dff5fa', 2, 120); } if (pompas.length < 46) pompas.push({ x: x + (Math.random() - 0.5) * 60, y, v: 1, r: 6 + Math.random() * 15 }); if (sucias.every(s => s.v <= 0)) { p.hecho = true; p.nota = 1; } };
    const p = { texto: `Frota: ${nombre(id)} bajo el agua hasta que no queden manchas`, sucias,
      mover(x, y) { frota(x, y, Math.min(0.3, Math.hypot(x - mx, y - my) / 130)); mx = x; my = y; }, tecla() { const s = sucias.find(s => s.v > 0); if (s) { mx = s.x; my = s.y; frota(s.x, s.y, 1); } },
      paso(dt) { gotas.paso(dt); pompas.forEach(b => { b.y -= 40 * dt; b.x += Math.sin(b.y * 0.05) * 20 * dt; b.v -= dt * 0.8; }); while (pompas[0]?.v < 0) pompas.shift(); },
      dibujar(c, t) {
        U.fregadero(c, t); const bal = Math.sin(t * 1.4) * 0.05; sombra(c, CX, 346, 130, 30, 0.22); cosa(c, id, CX, 286 + Math.sin(t * 2) * 3, 3.5, bal);
        sucias.forEach(s => { if (s.v > 0) { c.globalAlpha = 0.8 * s.v; [[0, 0, 1], [0.7, 0.3, 0.5], [-0.6, 0.45, 0.45], [0.2, -0.7, 0.4]].forEach(([x, y, e]) => elipse(c, s.x + x * s.r, s.y + y * s.r, s.r * e, s.r * e * 0.8, e === 1 ? '#8a6248' : '#75503a', s.g)); c.globalAlpha = 1; } });
        for (let i = 0; i < 7; i++) { const v = (t * 1.7 + i / 7) % 1; c.globalAlpha = 1 - v; elipse(c, CX + (i - 3) * 13 * (1 + v), 222 + v * 50 - Math.sin(v * 3) * 26, 3.4, 4.4, '#e9fafd'); } c.globalAlpha = 1;
        pompas.forEach(b => { c.globalAlpha = Math.max(0, b.v); U.pompa(c, b.x, b.y, b.r); }); c.globalAlpha = 1; gotas.dibujar(c); U.esponja(c, mx, my); U.mano(c, mx + 6, my + 8, yo()); barra(c, 1 - sucias.reduce((s, q) => s + Math.max(0, q.v), 0) / sucias.length);
        if (p.hecho) destellos(c, CX, 286, t);
      } };
    return p;
  },
  // Pasar el pelador de arriba abajo por cada tira
  pelar(id) {
    const T = tumbado(id), n = 5, y0 = 150, an = T.x1 - T.x0, tiras = Array.from({ length: n }, (_, i) => ({ v: 0, x: CX - 240 + T.x0 + an * (i + 0.5) / n })), mondas = [], [carne, , piel] = DENTRO[id]; let mx = CX - 240, my = 200, antes = null;
    const pela = (x, d) => { const q = tiras.filter(q => q.v < 1).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (!q || Math.abs(q.x - x) > an / n) return; q.v = Math.min(1, q.v + d); if (Math.random() < 0.3) suena('pelar'); if (q.v === 1) { mondas.push({ x: q.x, y: 330, g: Math.random() * 2 - 1, vx: (Math.random() - 0.5) * 90, vy: -120, l: 1 }); if (tiras.every(q => q.v === 1)) { p.hecho = true; p.nota = 1; } } };
    const p = { texto: `Pela: ${nombre(id)}. Pasa el pelador arriba y abajo por toda la piel`, tiras,
      mover(x, y) { if (antes != null && y > 160 && y < 400) pela(x, Math.abs(y - antes) / 260); antes = y; mx = x; my = y; }, tecla() { const q = tiras.find(q => q.v < 1); if (q) { mx = q.x; my = 280; pela(q.x, 0.5); } },
      paso(dt) { mondas.forEach(m => { if (m.y < 372) { m.x += m.vx * dt; m.y += m.vy * dt; m.vy += 420 * dt; m.g += dt * 2; } }); },
      dibujar(c) {
        U.tabla(c); mondas.forEach(m => { c.save(); c.translate(m.x, m.y); c.rotate(m.g); trazo(c, oscurecer(piel, 0.2), 15, c => { c.moveTo(-30, 0); c.bezierCurveTo(-10, -20, 8, 18, 30, -4); }); trazo(c, piel, 11, c => { c.moveTo(-30, -1); c.bezierCurveTo(-10, -21, 8, 17, 30, -5); }); trazo(c, aclarar(piel, 0.5), 3, c => { c.moveTo(-28, -4); c.bezierCurveTo(-10, -23, 8, 14, 28, -8); }); c.restore(); });
        sombra(c, CX, 356, 220, 26, 0.34); c.save(); c.translate(CX - 240, y0); c.drawImage(T.l, 0, 0);
        tiras.forEach((q, i) => { if (!q.v) return; const x = T.x0 + an * i / n; c.save(); c.beginPath(); for (let k = 0; k <= 8; k++) { const X = Math.round(x + an / n * k / 8 + (k === 8 ? 1 : 0)), e = T.col[Math.min(479, X)] || [130, 130]; c.lineTo(X, e[0] + 5); } for (let k = 8; k >= 0; k--) { const X = Math.round(x + an / n * k / 8), e = T.col[Math.min(479, X)] || [130, 130]; c.lineTo(X, e[0] + 5 + (e[1] - e[0] - 10) * q.v); } c.closePath(); const g = c.createLinearGradient(0, 40, 0, 220); g.addColorStop(0, aclarar(carne, 0.5)); g.addColorStop(0.5, carne); g.addColorStop(1, oscurecer(carne, 0.2)); c.fillStyle = g; c.fill(); c.globalAlpha = 0.35; trazo(c, '#fff', 2, c => { c.moveTo(x + an / n / 2, 70); c.lineTo(x + an / n / 2, 60 + 110 * q.v); }); c.restore(); }); c.restore();
        // Pelador
        c.save(); c.translate(mx, my); c.rotate(0.12); trazo(c, '#8f9db1', 9, c => { c.moveTo(-26, 4); c.lineTo(-22, -28); c.lineTo(22, -28); c.lineTo(26, 4); }); trazo(c, '#dfe7ee', 5, c => { c.moveTo(-26, 3); c.lineTo(-22, -29); c.lineTo(22, -29); c.lineTo(26, 3); }); banda(c, ['#ffffff', '#a9b6c6'], 0, 0, 0, 12, c => c.roundRect(-27, 0, 54, 11, 4)); banda(c, ['#f7b7a3', '#d9705f', '#a94a44'], -13, 0, 13, 0, c => c.roundRect(-13, -128, 26, 102, 12)); c.restore(); U.mano(c, mx - 12, my - 70, yo(), 1, 0.12); barra(c, tiras.reduce((s, q) => s + q.v, 0) / n);
      } };
    return p;
  },
  // Cortar por las líneas: cuanto más cerca, mejor
  cortar(id) {
    const T = tumbado(id), n = 6, ox = CX - 240, x0 = ox + T.x0, an = T.x1 - T.x0, marcas = Array.from({ length: n }, (_, i) => ({ x: x0 + an * (i + 1) / (n + 1), dada: false, abre: 0 })), migas = particulas(); let kx = x0 - 30, baja = 0, suma = 0, dicho = null;
    const corta = x => { if (baja > 0) return; const m = marcas.filter(m => !m.dada).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (!m) return; baja = 1; suena('cortar'); const d = Math.abs(m.x - x); if (d > 26) { dicho = ['Más cerca de una línea', x, 1]; return; } m.dada = true; m.c = x; migas.salta(x, 330, DENTRO[id]?.[0] || '#fff3df', 8, 130); const q = d < 6 ? 1 : d < 13 ? 0.8 : 0.55; suma += q; dicho = [q === 1 ? '¡Perfecto!' : q > 0.7 ? '¡Bien!' : 'Vale', x, 1]; if (marcas.every(m => m.dada)) { p.hecho = true; p.nota = suma / n; } };
    const p = { texto: `Corta por las líneas: ${nombre(id)}. Haz clic encima de cada una`, marcas,
      mover(x) { kx = limitar(x, 60, W - 60); }, pulsar(x) { corta(x); },
      tecla(k) { if (k === 'usar') corta(kx); else { const l = marcas.filter(m => !m.dada).map(m => m.x), s = l.filter(x => (k === 'der' ? x > kx + 1 : x < kx - 1)).sort((a, b) => (k === 'der' ? a - b : b - a))[0]; if (s != null) kx = s; } },
      paso(dt) { baja = Math.max(0, baja - dt * 5); migas.paso(dt); marcas.forEach(m => { if (m.dada) m.abre = Math.min(1, m.abre + dt * 5); }); if (dicho && (dicho[2] -= dt * 1.3) < 0) dicho = null; },
      dibujar(c) {
        U.tabla(c); sombra(c, CX, 358, an * 0.62, 24, 0.34); const cort = marcas.filter(m => m.dada).sort((a, b) => a.c - b.c), lim = [0, ...cort.map(m => Math.round(m.c - ox)), 480], total = cort.reduce((s, m) => s + m.abre, 0); let sep = -total * 7;
        for (let i = 0; i < lim.length - 1; i++) { const a = lim[i], w = lim[i + 1] - a; if (i) sep += cort[i - 1].abre * 14; c.drawImage(T.l, a, 0, w, 260, ox + a + sep, 152, w, 260); if (i < lim.length - 2) { const e = T.col[Math.min(479, lim[i + 1])]; if (e) corte(c, ox + lim[i + 1] + sep, 152 + e[0], 152 + e[1], DENTRO[id] || DENTRO.patata); } }
        c.setLineDash([10, 9]); marcas.forEach(m => { if (!m.dada) { const X = m.x + cort.reduce((s, q) => s + (q.c < m.x ? 7 : -7) * q.abre, 0) * 0; trazo(c, 'rgba(255,250,242,.9)', 6, c => { c.moveTo(X, 196); c.lineTo(X, 372); }); trazo(c, '#a83f34', 3, c => { c.moveTo(X, 196); c.lineTo(X, 372); }); } }); c.setLineDash([]);
        migas.dibujar(c); const y = 92 + (baja > 0 ? Math.sin(baja * Math.PI) * 130 : 0); U.cuchillo(c, kx, y); U.mano(c, kx + 18, y - 36, yo(), -1); if (dicho) rotulo(c, dicho[0], limitar(dicho[1], 170, W - 170), 160 + dicho[2] * 18, dicho[2] * 2); barra(c, cort.length / n);
      } };
    return p;
  },
  // Romper los huevos en el borde del cuenco: tres toques cada uno
  cascar(cuantos) {
    let roto = 0, golpes = 0, golpe = 0, cae = null, yemas = [], suma = 0; const gotas = particulas();
    const da = () => { if (cae || golpe > 0.3) return; golpe = 1; golpes++; suena(golpes < 3 ? 'toque' : 'cascar'); if (golpes >= 3) { cae = { v: 0 }; gotas.salta(CX, 196, '#fff4e4', 7, 110); } };
    const p = { texto: cuantos > 1 ? 'Casca los huevos: tres toques en el borde del cuenco con cada uno' : 'Casca el huevo: tres toques en el borde del cuenco', pulsar: da, tecla(k) { if (k === 'usar') da(); },
      paso(dt) { golpe = Math.max(0, golpe - dt * 5); gotas.paso(dt); if (cae && (cae.v += dt * 1.7) >= 1) { yemas.push([CX + (roto ? 52 : -44), 250 + roto * 12]); gotas.salta(yemas.at(-1)[0], 240, '#fff8e2', 6, 90); suena('chof'); cae = null; golpes = 0; if (++roto >= cuantos) { p.hecho = true; p.nota = 1; } } },
      dibujar(c, t) {
        U.bol(c, () => { banda(c, ['#fffdf4', '#f2e4c8'], 0, 200, 0, 340, c => c.ellipse(CX, 276, 160, 62, 0, 0, TAU)); yemas.forEach(([x, y]) => { c.globalAlpha = 0.75; elipse(c, x, y + 6, 74, 32, '#fffbe6'); c.globalAlpha = 1; bola(c, x, y, 34, 22, '#ffb52e'); elipse(c, x - 11, y - 8, 9, 4, '#fff3c4', -0.3); }); });
        if (cae) { const v = cae.v, y = 170 + v * v * 80; banda(c, ['rgba(255,253,240,.9)', 'rgba(255,253,240,.4)'], 0, 130, 0, y, c => { c.moveTo(CX - 20, 130); c.lineTo(CX + 20, 130); c.lineTo(CX + 13, y); c.lineTo(CX - 13, y); }); bola(c, CX, y, 24, 24, '#ffb52e'); }
        if (roto < cuantos) { const y = 128 + Math.sin(golpe * Math.PI) * 46; [-1, 1].forEach(s => { c.save(); c.translate(CX + (cae ? s * (10 + cae.v * 52) : 0), cae ? 116 : y); c.rotate(cae ? s * cae.v * 1.1 : 0.12); c.beginPath(); if (cae) { c.moveTo(0, -80); for (let i = 0; i <= 6; i++) c.lineTo(i % 2 ? 7 : -7, -58 + i * 19); c.lineTo(s * 90, 80); c.lineTo(s * 90, -80); } else c.rect(s < 0 ? -90 : 0, -90, 90, 180); c.clip(); bola(c, 0, 0, 44, 58, '#f3cda8'); elipse(c, -15, -22, 9, 17, 'rgba(255,255,255,.65)', 0.3); const a = azarCon(3); for (let i = 0; i < 16; i++) elipse(c, (a() - 0.5) * 70, (a() - 0.5) * 90, 1.4, 1.2, '#d9a47c'); c.restore(); }); if (!cae && golpes) trazo(c, '#8f5a3c', 2.4, c => { c.moveTo(CX - 8 * golpes, y + 20); [[-6, 30], [2, 22], [8, 34], [14, 26], [22, 36]].slice(0, 2 + golpes).forEach(([a, b]) => c.lineTo(CX + a, y + b)); }); if (!cae) { U.mano(c, CX - 6, y - 6, yo(), -1, 0.1); } else [-1, 1].forEach(s => U.mano(c, CX + s * (44 + cae.v * 50), 104, yo(), s)); }
        gotas.dibujar(c); barra(c, (roto + golpes / 3.2) / cuantos);
      } };
    return p;
  },
  // Llevar cada ingrediente a la cazuela
  echar(lista, r) {
    const cosas = lista.map((id, i) => { const l = i % 2 ? 1 : -1, f = Math.floor(i / 2), x = CX + l * (302 + (f % 2) * 34), y = 206 + f * 116; return { id, x, y, ox: x, oy: y }; }), gotas = particulas(); let cogida = null, ondas = 0, mx = CX, my = 90;
    const mete = q => { q.vuelo = 0.001; q.vx = q.x; q.vy = q.y; };
    const p = { texto: 'Arrastra los ingredientes a la cazuela, o haz clic en ellos',
      pulsar(x, y) { cogida = cosas.filter(q => !q.vuelo).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (cogida && Math.hypot(cogida.x - x, cogida.y - y) > 76) cogida = null; if (cogida) cogida.mov = 0; },
      mover(x, y, pulsado) { mx = x; my = y; if (cogida && pulsado) { cogida.mov += Math.hypot(cogida.x - x, cogida.y - y); cogida.x = x; cogida.y = y; } },
      soltar() { if (!cogida) return; if (cogida.mov < 12 || Math.hypot((cogida.x - CX) / 1.5, cogida.y - 230) < 120) mete(cogida); else { cogida.x = cogida.ox; cogida.y = cogida.oy; } cogida = null; },
      tecla(k) { const q = cosas.find(q => !q.vuelo); if (k === 'usar' && q) mete(q); },
      paso(dt) { gotas.paso(dt); ondas = Math.max(0, ondas - dt * 1.6); for (const q of cosas) if (q.vuelo && q.vuelo < 1) { q.vuelo = Math.min(1, q.vuelo + dt * 2.1); if (q.vuelo === 1) { ondas = 1.3; suena('chof'); gotas.salta(CX, 206, '#fff0cc', 14, 190); if (cosas.every(k => k.vuelo === 1)) { p.hecho = true; p.nota = 1; } } } },
      dibujar(c, t) {
        const dentro = cosas.filter(q => q.vuelo === 1), pintaCosa = q => { const v = q.vuelo || 0; if (!v) { sombra(c, q.x, q.y + 46, 56, 12, 0.34); if (q !== cogida) { banda(c, ['#fff6e6', '#e3cdb0'], 0, q.y + 34, 0, q.y + 52, c => c.ellipse(q.x, q.y + 42, 52, 12, 0, 0, TAU)); } } const X = v ? q.vx + (CX - q.vx) * v : q.x, Y = v ? q.vy + (205 - q.vy) * v - Math.sin(v * Math.PI) * 130 : q.y - (q === cogida ? 8 : 0); if (cortado(r, q.id)) monton(c, q.id, X, Y + 6, 1.15 - v * 0.2); else cosa(c, q.id, X, Y, 1.85 - v * 0.45, v * 4); };
        cosas.filter(q => !q.vuelo).forEach(pintaCosa); U.olla(c, '#f6dcae', ondas, () => dentro.forEach((q, i) => { const X = CX + (i - (dentro.length - 1) / 2) * 62, Y = 218 + (i % 2) * 8 + Math.sin(t * 2 + i * 2) * 3, d = ['despensa', 'granja'].includes(ficha(q.id)?.tipo); if (d) { c.globalAlpha = 0.75; elipse(c, X, Y, 46, 17, { leche: '#ffffff', harina: '#fff8ea', azucar: '#ffffff', aceite: '#f3d24f', huevos: '#ffc24a' }[q.id]); c.globalAlpha = 1; } else if (cortado(r, q.id)) monton(c, q.id, X, Y, 0.85); else cosa(c, q.id, X, Y, 1.25, i * 1.3 + 0.4); })); U.vapor(c, t, CX, 176, 4, 0.7);
        cosas.filter(q => q.vuelo && q.vuelo < 1).forEach(pintaCosa); gotas.dibujar(c); U.mano(c, mx, my, yo()); barra(c, dentro.length / cosas.length);
      } };
    return p;
  },
  // Remover en círculos, sin prisa
  mezclar(colores, r) {
    const a = azarCon(3), trozos = Array.from({ length: 30 }, (_, i) => ({ r: 18 + a() * 118, g: a() * TAU, k: colores[i % colores.length], t: 14 + a() * 13 })), cy = 246, gotas = particulas(); let ang = null, giros = 0, gx = CX + 80, gy = cy, rapido = 0, giro = 0, son = 0; const meta = 5.5;
    const gira = d => { giros += Math.abs(d) / TAU; giro += d; if ((son += Math.abs(d)) > 2.4) { son = 0; suena('remover'); } if (giros >= meta) { p.hecho = true; p.nota = limitar(1 - rapido / 14, 0.55, 1); } };
    const p = { texto: 'Remueve en círculos, con calma, hasta que quede bien mezclado',
      mover(x, y) { const dx = x - CX, dy = (y - cy) / 0.55, r = Math.hypot(dx, dy); const n = Math.atan2(dy, dx), l = Math.min(r, 124); gx = CX + Math.cos(n) * l; gy = cy + Math.sin(n) * l * 0.52; if (r < 20 || r > 330) { ang = null; return; } if (ang != null) { let d = n - ang; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > 1.1) rapido++; gira(limitar(d, -0.8, 0.8)); } ang = n; },
      tecla(k) { const d = k === 'izq' ? -0.5 : 0.5; ang = (ang ?? 0) + d; gx = CX + Math.cos(ang) * 100; gy = cy + Math.sin(ang) * 52; gira(d); }, paso(dt) { gotas.paso(dt); },
      dibujar(c) {
        const v = Math.min(1, giros / meta), mezcla = colores.reduce((m, k, i) => mezclar(m, k, 1 / (i + 1)));
        if (r?.plato === 'ensalada') U.bol(c, () => { elipse(c, CX, cy + 12, 168, 82, '#5f9a64'); trozos.forEach((q, i) => { const g = q.g + giro * (0.45 + (140 - q.r) / 240), x = CX + Math.cos(g) * q.r, y = cy + 10 + Math.sin(g) * q.r * 0.52; if (i % 3 === 0) rodaja(c, 'zanahoria', x, y, 24, g); else if (i % 3 === 1) rodaja(c, 'rabano', x, y, 23, g); else { c.save(); c.translate(x, y); c.scale(1.9, 1.3); c.rotate(g); hojita(c, ['#8fc97a', '#6fb068', '#b4dc93'][i % 9 % 3 === 2 ? (i / 3 | 0) % 3 : 0]); c.restore(); } }); });
        else U.bol(c, () => {
          const base = mezclar('#fff4dd', mezcla, 0.35 + v * 0.65); banda(c, [oscurecer(base, 0.16), base, aclarar(base, 0.25)], 0, 176, 0, 336, c => c.ellipse(CX, cy + 12, 168, 82, 0, 0, TAU));
          trozos.forEach(q => { const g = q.g + giro * (0.45 + (140 - q.r) / 240), x = CX + Math.cos(g) * q.r, y = cy + 10 + Math.sin(g) * q.r * 0.52, k = mezclar(q.k, mezcla, v * 0.94), r = q.t * (1 + v * 0.7); c.globalAlpha = 1 - v * 0.75; elipse(c, x, y + 4, r, r * 0.5, oscurecer(k, 0.22), g); bola(c, x, y, r, r * (0.62 - v * 0.2), k, g, 0.7); }); c.globalAlpha = 1;
          [150, 112, 74, 36].forEach((r, i) => { c.globalAlpha = 0.2 + 0.5 * v; trazo(c, aclarar(mezcla, 0.55), 7 - i, c => c.ellipse(CX, cy + 10, r, r * 0.5, 0, giro + i * 1.3, giro + i * 1.3 + 2.3)); c.globalAlpha = 0.16 + 0.24 * v; trazo(c, oscurecer(mezcla, 0.35), 5, c => c.ellipse(CX, cy + 15, r, r * 0.5, 0, giro + i * 1.3, giro + i * 1.3 + 2.3)); }); c.globalAlpha = 1; elipse(c, gx, gy + 12, 40, 16, oscurecer(mezcla, 0.28));
        });
        U.cuchara(c, gx, gy + 4, 0.36); U.mano(c, gx + 74, gy - 136, yo(), 1, 0.3); barra(c, v);
      } };
    return p;
  },
  // Pulsar el lado que brilla
  amasar(color) {
    let n = 0, lado = -1, apl = 0, dado = 0, suma = 0; const meta = 8, polvo = particulas();
    const da = s => { if (apl > 0.35) return; suma += s !== lado ? 0.3 : 1; dado = s; apl = 1; n++; lado = -lado; suena('masa'); polvo.salta(CX + s * 120, 330, '#fffaf0', 9, 110); if (n >= meta) { p.hecho = true; p.nota = limitar(suma / meta, 0, 1); } };
    const p = { texto: 'Amasa: pulsa el lado de la masa que se ilumina', pulsar(x) { da(x < CX ? -1 : 1); }, tecla(k) { da(k === 'izq' ? -1 : k === 'der' ? 1 : lado); }, paso(dt) { apl = Math.max(0, apl - dt * 3.2); polvo.paso(dt); },
      dibujar(c, t) {
        harinaEn(c); sombra(c, CX, 372, 290, 42, 0.36); const q = Math.sin(apl * Math.PI) * 0.5, liso = n / meta; c.save(); c.translate(CX + dado * q * -26, 372); c.scale(1 + q * 0.2, 1 - q * 0.32);
        vol(c, color, c => { c.moveTo(-212, -50); c.bezierCurveTo(-220, -170 - liso * 14, -90, -196 + dado * q * 60, 0, -190); c.bezierCurveTo(96, -196 - dado * q * 60, 220, -170 - liso * 14, 212, -50); c.bezierCurveTo(200, 6, -200, 6, -212, -50); }, 200, 0, -90, 0.8);
        [[-120, -100, 40], [36, -70, 60], [110, -128, 34], [-30, -150, 46], [-60, -40, 50]].forEach(([x, y, w]) => { c.globalAlpha = (1 - liso) * 0.55; trazo(c, oscurecer(color, 0.3), 6, c => { c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y + 20, x + w / 2, y - 3); }); trazo(c, aclarar(color, 0.6), 4, c => { c.moveTo(x - w / 2, y + 8); c.quadraticCurveTo(x, y + 28, x + w / 2, y + 5); }); }); c.globalAlpha = 0.5; elipse(c, -70, -158, 76, 14, '#fff', -0.13); c.globalAlpha = 1; if (apl > 0.1) { c.globalAlpha = apl * 0.35; elipse(c, dado * 108, -112, 62, 32, oscurecer(color, 0.4)); c.globalAlpha = 1; } c.restore();
        polvo.dibujar(c); [-1, 1].forEach(s => { const mio = !p.hecho && s === lado; if (mio) { c.globalAlpha = 0.5 + Math.sin(t * 6) * 0.2; trazo(c, '#ffd34d', 7, c => c.ellipse(CX + s * 108, 248, 72, 44, 0, 0, TAU)); c.globalAlpha = 1; } U.mano(c, CX + s * 108, 226 + (dado === s ? q * 60 : 0) + (mio ? Math.sin(t * 5) * 7 : -8), yo(), s); }); barra(c, liso);
      } };
    return p;
  },
  // Pasar el rodillo arriba y abajo
  estirar(color) {
    let v = 0, y = 230, ry = 0, son = 0; const avanza = d => { v = Math.min(1, v + d / 1500); ry += d / 60; if ((son += d) > 160) { son = 0; suena('masa'); } if (v >= 1) { p.hecho = true; p.nota = 1; } };
    const p = { texto: 'Estira la masa: pasa el rodillo arriba y abajo', mover(_, b) { const n = limitar(b, 190, 380); avanza(Math.abs(n - y)); y = n; }, tecla() { y = y > 280 ? 210 : 350; avanza(150); },
      dibujar(c) { harinaEn(c); const rx = 130 + v * 170, r2 = 74 + v * 42, alto = 40 - v * 30; sombra(c, CX, 300 + alto, rx * 1.12, r2 * 1.1, 0.3); U.torta(c, CX, 288, rx, r2, color, 0, alto); c.save(); c.beginPath(); c.ellipse(CX, 288, rx, r2, 0, 0, TAU); c.clip(); c.globalAlpha = 0.3; for (let i = 0; i < 8; i++) trazo(c, '#fff', 3, c => { c.moveTo(CX - rx, 210 + i * 24); c.quadraticCurveTo(CX, 218 + i * 24, CX + rx, 210 + i * 24); }); c.restore(); U.rodillo(c, CX, y, ry); [-1, 1].forEach(s => U.mano(c, CX + s * 226, y - 4, yo(), s)); barra(c, v); } };
    return p;
  },
  // Retirar del fuego en la zona verde; si se pasa, la aguja vuelve
  fuego(donde, r) {
    let f = 0, sube = 1, crudo = 0, son = 0; const A = 0.6, B = 0.82, k1 = r.color || '#f0c27a', trozos = Object.keys(r.usa).filter(k => ['cosecha', 'pez', 'silvestre'].includes(ficha(k)?.tipo));
    const saca = () => { if (f < 0.2 && crudo < 0.4) return; p.hecho = true; suena('listo'); p.nota = f >= A && f <= B ? 1 : Math.max(0.35, 1 - Math.min(Math.abs(f - A), Math.abs(f - B)) * 2.4); };
    const p = { texto: `${{ olla: 'Deja que hierva', sarten: 'Deja que se dore', horno: 'Deja que se hornee' }[donde]} y haz clic cuando la aguja esté en la zona verde`, pulsar: saca, tecla(k) { if (k === 'usar') saca(); },
      paso(dt) { if (p.hecho) return; if ((son -= dt) < 0) { son = 0.5; suena(donde === 'horno' ? 'tic' : 'hervir'); } f += sube * dt / 5.5; crudo = Math.min(1, crudo + dt / 4.5); if (f >= 1) { f = 1; sube = -1; } if (f < 0.35 && sube < 0) sube = 1; },
      dibujar(c, t) {
        const col = mezclar(mezclar(k1, '#fff4dd', 0.55), k1, crudo), a = azarCon(8);
        if (donde === 'horno') U.horno(c, t, () => {
          const h = crudo; if (r.plato === 'galletas') [-104, -52, 0, 52, 104].forEach(x => U.torta(c, CX + x, 314 - h * 5, 25, 10 + h * 2, mezclar('#f3dcae', '#d99a4e', h * 0.7), 0, 5 + h * 4));
          else if (['tarta', 'tartaqueso', 'bizcocho'].includes(r.plato)) { banda(c, ['#a9b6c6', '#7d8a9e'], 0, 280, 0, 326, c => { c.moveTo(CX - 112, 284); c.lineTo(CX + 112, 284); c.lineTo(CX + 98, 326); c.lineTo(CX - 98, 326); }); vol(c, mezclar('#f7e6bd', '#dd9f57', h * 0.75), c => { c.moveTo(CX - 110, 290); c.bezierCurveTo(CX - 100, 268 - h * 66, CX + 100, 268 - h * 66, CX + 110, 290); }, 100, CX, 268); }
          else { vol(c, mezclar('#f7e6bd', '#cf8f45', h * 0.8), c => { c.moveTo(CX - 118, 320); c.bezierCurveTo(CX - 146, 290 - h * 90, CX + 146, 290 - h * 90, CX + 118, 320); c.quadraticCurveTo(CX, 332, CX - 118, 320); }, 120, CX, 280); [-52, 0, 52].forEach(x => forma(c, mezclar('#fff6dd', '#f7e2b4', h), c => { c.moveTo(CX + x - 18, 274 - h * 20); c.quadraticCurveTo(CX + x + 14, 278 - h * 18, CX + x + 18, 308); c.quadraticCurveTo(CX + x - 8, 300, CX + x - 18, 274 - h * 20); })); }
        });
        else if (donde === 'sarten') {
          U.fuegoVivo(c, t, -30); U.sarten(c, () => { c.save(); c.beginPath(); c.ellipse(CX, 257, 192, 72, 0, 0, TAU); c.clip(); if (r.plato !== 'setas') banda(c, [oscurecer(col, 0.18), col, aclarar(col, 0.2)], 0, 190, 0, 330, c => c.ellipse(CX, 262, 178, 62, 0, 0, TAU)); else { c.globalAlpha = 0.4; elipse(c, CX, 262, 170, 56, '#f3d27a'); c.globalAlpha = 1; } for (let i = 0; i < 17; i++) { const g = a() * TAU, q = Math.sqrt(a()) * 140, x = CX + Math.cos(g) * q, y = 256 + Math.sin(g) * q * 0.34 + Math.sin(t * 9 + i) * 1.4; const id = trozos[i % trozos.length], q2 = a() * 6; if (id in DENTRO && id !== 'seta') rodaja(c, id, x, y, 23, q2); else cosa(c, id, x, y, id === 'romero' ? 0.6 : 1.1, q2); } c.globalAlpha = crudo * 0.25; elipse(c, CX, 257, 190, 72, '#b5651f'); c.globalAlpha = 1; for (let i = 0; i < 16; i++) { const v = (t * 1.6 + i * 0.37) % 1; c.globalAlpha = 1 - v; elipse(c, CX + Math.cos(i * 2.2) * 164, 262 + Math.sin(i * 2.2) * 56 - v * 20, 4, 4, '#fff3cf'); } c.restore(); c.globalAlpha = 1; });
        } else { U.fuegoVivo(c, t); U.olla(c, col, 0, () => { trozos.forEach((id, i) => { const X = CX + (i - (trozos.length - 1) / 2) * 110 + Math.sin(t + i) * 8, Y = 222 + Math.sin(t * 2 + i * 2) * 4; if (id in DENTRO) monton(c, id, X, Y, 1.1); else cosa(c, id, X, Y, 1.2, Math.sin(t * 0.7 + i) + i); }); c.globalAlpha = 0.45; elipse(c, CX, 222, 152, 43, col); c.globalAlpha = 1; for (let i = 0; i < 22; i++) { const v = (t * (0.7 + a() * 0.7) + a()) % 1, x = CX + (a() - 0.5) * 260, y = 220 + (a() - 0.5) * 60, q = 5 + v * 11; c.globalAlpha = (1 - v) * crudo; elipse(c, x, y, q, q * 0.62, aclarar(col, 0.45)); elipse(c, x - q * 0.3, y - q * 0.25, q * 0.35, q * 0.2, '#fff'); } c.globalAlpha = 1; }); }
        U.vapor(c, t, CX, donde === 'horno' ? 90 : 196, 6, 0.4 + crudo * 0.7);
        // Termómetro
        const x = 52, y = 84, h = 290; sombra(c, x + 24, y + h + 8, 50, 10); caja(c, x - 12, y - 14, 72, h + 28, 24, '#b98a69'); caja(c, x - 8, y - 11, 64, h + 21, 21, '#fff8ec'); caja(c, x + 3, y, 26, h, 10, '#a9cfe3'); caja(c, x + 3, y, 26, h * (1 - B), 10, '#f08f7c'); caja(c, x + 3, y + h * (1 - B), 26, h * (B - A), 0, '#7fc76f'); c.globalAlpha = 0.45; caja(c, x + 7, y + 6, 5, h - 12, 2.5, '#fff'); c.globalAlpha = 1; for (let i = 1; i < 12; i++) caja(c, x + 34, y + h * i / 12, i % 3 ? 8 : 14, 2, 1, '#c9a98f'); const q = y + h * (1 - f); forma(c, '#4b3a4a', c => { c.moveTo(x + 30, q); c.lineTo(x + 58, q - 12); c.lineTo(x + 58, q + 12); }); caja(c, x - 2, q - 2.6, 36, 5.2, 2.6, '#4b3a4a'); if (!p.hecho && f >= A && f <= B) rotulo(c, '¡Ahora!', x + 128, q + 10, 1, 30);
      } };
    return p;
  },
  // Dorar por un lado y darle la vuelta en el aire
  voltear(color) {
    let v = 0, vuelta = 0, aire = 0, nota = 0, dicho = null, son = 0; const meta = 2, aceite = particulas();
    const da = () => { if (aire || v < 0.25) return; const q = v >= 0.6 && v <= 0.86 ? 1 : 0.6; nota += q / meta; dicho = [q === 1 ? '¡En su punto!' : v < 0.6 ? 'Un poco pronto' : 'Bien tostada', 1]; aire = 0.001; suena('salto'); };
    const p = { texto: 'Cuando el borde se ponga dorado, haz clic para darle la vuelta. Dos veces', pulsar: da, tecla(k) { if (k === 'usar') da(); },
      paso(dt) { aceite.paso(dt); if (dicho && (dicho[1] -= dt * 0.8) < 0) dicho = null; if (aire) { if ((aire += dt * 1.5) >= 1) { aire = 0; v = 0.1; vuelta++; suena('chof'); aceite.salta(CX, 250, '#ffe9a6', 12, 130); if (vuelta >= meta) { p.hecho = true; p.nota = nota; } } } else if (!p.hecho) { v = Math.min(0.95, v + dt / 4.4); if ((son -= dt) < 0) { son = 0.5; suena('hervir'); } } },
      dibujar(c, t) {
        U.fuegoVivo(c, t, -30); const alto = Math.sin(aire * Math.PI), cara = Math.cos(aire * Math.PI * 2 * 0.5), y = 254 - alto * 170, dora = vuelta ? 0.8 : v; U.sarten(c, null, aire && aire < 0.25 ? -18 * Math.sin(aire * 4 * Math.PI) : 0); if (aire) sombra(c, CX, 258, 120 * (1 - alto * 0.4), 40, 0.35);
        const borde = v >= 0.6 && !aire; U.torta(c, CX, y, 158 - alto * 12, Math.max(8, Math.abs(aire ? cara : 1) * 58), color, aire ? 0.8 : dora, 13); if (!aire) { c.globalAlpha = Math.min(1, v * 1.2); trazo(c, borde ? '#c9762f' : '#f3cf8a', 5, c => c.ellipse(CX, y, 156, 57, 0, 0, TAU)); c.globalAlpha = 1; for (let i = 0; i < 20; i++) { const q = (t * 1.8 + i * 0.31) % 1; c.globalAlpha = 1 - q; elipse(c, CX + Math.cos(i * 1.9) * 170, 262 + Math.sin(i * 1.9) * 62 - q * 14, 4.4, 3.6, '#fff6d8'); } c.globalAlpha = 1; }
        aceite.dibujar(c); U.vapor(c, t, CX, 200, 5, v); if (borde && !p.hecho) rotulo(c, '¡Dale la vuelta!', CX, 146 + Math.sin(t * 6) * 4); else if (dicho) rotulo(c, dicho[0], CX, 120, dicho[1] * 2); barra(c, (vuelta + (aire ? 1 : v * 0.9)) / meta);
      } };
    return p;
  },
  // Poner los adornos donde se quiera
  emplatar(adornos, r) {
    const puestos = [], meta = 7, id = r.id; let mx = CX, my = 80;
    const pon = (x, y) => { const d = Math.hypot((x - CX) / 150, (y - 240) / 66); if (d > 1) { x = CX + (x - CX) / d; y = 240 + (y - 240) / d; } puestos.push([x, y, adornos[puestos.length % adornos.length], Math.random() * 3, puestos.length]); suena('poner'); if (puestos.length >= meta) { p.hecho = true; p.nota = 1; } };
    const p = { texto: 'Decora el plato como más te guste', mover(x, y) { mx = x; my = y; }, pulsar: pon, tecla(k) { if (k === 'usar') { const i = puestos.length; pon(CX + Math.cos(i * 0.9) * 100, 240 + Math.sin(i * 0.9) * 40); } },
      dibujar(c, t) {
        sombra(c, CX, 372, 240, 46, 0.4); cosa(c, `plato:${id}`, CX, 262, 6.1); U.vapor(c, t, CX, 170, 3, 0.4); puestos.forEach(q => adorno(c, ...q)); if (!p.hecho) { adorno(c, mx, my - 6, adornos[puestos.length % adornos.length], 0.3, puestos.length); U.mano(c, mx + 4, my - 12, yo()); } else destellos(c, CX, 240, t); barra(c, puestos.length / meta);
      } };
    return p;
  },
};
const esVerde = k => { const n = parseInt(k.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return g > r && g > b; };
const hojita = (c, k) => { banda(c, [aclarar(k, 0.35), oscurecer(k, 0.2)], -9, -12, 9, 8, c => { c.moveTo(0, 14); c.bezierCurveTo(-15, 4, -11, -16, 0, -22); c.bezierCurveTo(11, -16, 15, 4, 0, 14); }); trazo(c, aclarar(k, 0.6), 1.3, c => { c.moveTo(0, 10); c.lineTo(0, -16); }); };
function adorno(c, x, y, k, g) { // hojas para los verdes y bolitas brillantes para lo demás
  c.globalAlpha = 0.25; elipse(c, x + 2, y + 7, 15, 6, '#5a3350'); c.globalAlpha = 1; c.save(); c.translate(x, y); c.rotate(g);
  if (esVerde(k)) [-0.8, 0, 0.8].forEach(q => { c.save(); c.rotate(q); banda(c, [aclarar(k, 0.35), oscurecer(k, 0.2)], -6, -12, 6, -12, c => { c.moveTo(0, 4); c.bezierCurveTo(-11, -6, -8, -20, 0, -25); c.bezierCurveTo(8, -20, 11, -6, 0, 4); }); trazo(c, aclarar(k, 0.6), 1.2, c => { c.moveTo(0, 0); c.lineTo(0, -20); }); c.restore(); });
  else { bola(c, 0, 0, 12, 11, k); elipse(c, -4, -4.6, 3.6, 2.3, 'rgba(255,255,255,.85)', -0.5); } c.restore();
}
function harinaEn(c) { const a = azarCon(6); sombra(c, CX, 330, 420, 90, 0); c.globalAlpha = 0.5; for (let i = 0; i < 9; i++) elipse(c, CX + (a() - 0.5) * 560, 300 + (a() - 0.5) * 130, 50 + a() * 70, 14 + a() * 16, '#fffaf0'); c.globalAlpha = 0.8; for (let i = 0; i < 90; i++) elipse(c, CX + (a() - 0.5) * 760, 290 + (a() - 0.5) * 220, 1 + a() * 2.2, 0.8 + a() * 1.4, '#fffdf8'); c.globalAlpha = 1; }
export function destellos(c, x, y, t, n = 8, r = 170) { for (let i = 0; i < n; i++) { const g = i * TAU / n + t * 0.5, q = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7), X = x + Math.cos(g) * r, Y = y + Math.sin(g) * r * 0.55, s = 5 + q * 11; c.globalAlpha = 0.35 + q * 0.65; forma(c, '#fff3b8', c => { c.moveTo(X, Y - s); c.quadraticCurveTo(X, Y, X + s, Y); c.quadraticCurveTo(X, Y, X, Y + s); c.quadraticCurveTo(X, Y, X - s, Y); c.quadraticCurveTo(X, Y, X, Y - s); }); } c.globalAlpha = 1; }

export const crearPaso = (tipo, dato, receta) => Object.assign(PASOS[tipo](dato, receta), { hecho: false, nota: 0, tipo });
