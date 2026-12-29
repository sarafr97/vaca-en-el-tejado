// Sonidos hechos por código, suaves y cortos. No hay archivos de audio.
// Para usar grabaciones propias, cambia suena() por la reproducción de un archivo.
import { juego } from './estado.js';
let ctx, salida, ruido, ultimo = {};
const activo = () => juego.partida?.ajustes.sonido !== false;
function preparar() {
  if (ctx) return true; const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
  try { ctx = new A(); } catch { return false; }
  salida = ctx.createGain(); salida.gain.value = 0.32; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 5200; salida.connect(f); f.connect(ctx.destination);
  ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return true;
}
// Los navegadores solo dejan sonar tras un gesto de la persona
for (const e of ['pointerdown', 'keydown']) window.addEventListener(e, () => { if (preparar() && ctx.state === 'suspended') ctx.resume(); }, { capture: true });

function nota(f, cuando = 0, dura = 0.16, vol = 0.3, tipo = 'sine', hasta = f) {
  const t = ctx.currentTime + cuando, o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(hasta, t + dura);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dura); o.connect(g); g.connect(salida); o.start(t); o.stop(t + dura + 0.03);
}
function soplo(f, dura = 0.12, vol = 0.2, q = 1, cuando = 0) {
  const t = ctx.currentTime + cuando, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dura); s.connect(b); b.connect(g); g.connect(salida); s.start(t, Math.random() * 0.7); s.stop(t + dura);
}
const SONIDOS = {
  campana: () => { nota(392, 0, 1.6, 0.26, 'triangle'); nota(787, 0, 1.1, 0.1); nota(1180, 0.01, 0.6, 0.05); },
  labrar: () => soplo(420, 0.16, 0.5), plantar: () => { soplo(600, 0.08, 0.3); nota(330, 0.05, 0.12, 0.16, 'sine', 440); }, regar: () => { for (let i = 0; i < 4; i++) soplo(1500 + i * 260, 0.14, 0.14, 2, i * 0.06); },
  recoger: () => { nota(523, 0, 0.12, 0.2, 'triangle'); nota(784, 0.08, 0.2, 0.2, 'triangle'); }, moneda: () => { nota(988, 0, 0.09, 0.14, 'triangle'); nota(1319, 0.07, 0.28, 0.14, 'triangle'); },
  boton: () => nota(620, 0, 0.06, 0.09, 'sine', 700), poner: () => nota(440, 0, 0.09, 0.2, 'sine', 330), toque: () => { nota(900, 0, 0.05, 0.16, 'triangle', 500); soplo(2200, 0.05, 0.2); }, cascar: () => { soplo(2600, 0.1, 0.4, 0.7); soplo(1400, 0.12, 0.25, 1, 0.05); },
  cortar: () => { soplo(1900, 0.06, 0.4, 0.8); nota(180, 0.02, 0.08, 0.3, 'sine', 110); }, pelar: () => soplo(2700, 0.12, 0.16, 1.4), frotar: () => soplo(1200, 0.1, 0.12, 1.2), chof: () => { nota(240, 0, 0.14, 0.32, 'sine', 90); soplo(900, 0.16, 0.18); }, remover: () => soplo(520, 0.2, 0.18, 1.3), masa: () => { nota(130, 0, 0.13, 0.36, 'sine', 80); soplo(300, 0.1, 0.2); },
  hervir: () => { for (let i = 0; i < 3; i++) nota(260 + Math.random() * 220, i * 0.12, 0.07, 0.05, 'sine', 520); soplo(3000, 0.4, 0.035, 0.6); }, tic: () => nota(1200, 0, 0.03, 0.05, 'triangle'), salto: () => nota(260, 0, 0.3, 0.2, 'sine', 780), listo: () => [659, 784, 1047].forEach((f, i) => nota(f, i * 0.09, 0.26, 0.16, 'triangle')),
  premio: () => [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, i * 0.1, 0.4, 0.16, 'triangle')), amistad: () => [660, 880].forEach((f, i) => nota(f, i * 0.13, 0.3, 0.16)), pica: () => { nota(880, 0, 0.09, 0.3, 'triangle'); nota(1175, 0.1, 0.16, 0.3, 'triangle'); }, puerta: () => { nota(200, 0, 0.12, 0.2, 'sine', 150); nota(150, 0.1, 0.14, 0.2, 'sine', 120); },
  moler: () => { for (let i = 0; i < 3; i++) soplo(700 + Math.random() * 500, 0.07, 0.22, 1.6, i * 0.06); }, servir: () => { soplo(1100 + Math.random() * 500, 0.2, 0.12, 2.4); nota(420 + Math.random() * 160, 0.02, 0.09, 0.05, 'sine', 640); }, cinta: () => soplo(2400, 0.16, 0.13, 1.2), pincel: () => soplo(900, 0.13, 0.12, 0.9), papel: () => { soplo(3200, 0.12, 0.2, 0.7); soplo(2300, 0.14, 0.16, 0.8, 0.09); }, sello: () => { nota(170, 0, 0.13, 0.4, 'sine', 90); soplo(700, 0.07, 0.3); },
  talar: () => { nota(190, 0, 0.1, 0.42, 'triangle', 90); soplo(900, 0.07, 0.4, 0.9); soplo(2600, 0.04, 0.16, 1, 0.02); }, picar: () => { nota(1450 + Math.random() * 250, 0, 0.09, 0.13, 'triangle', 1100); nota(240, 0, 0.07, 0.3, 'sine', 120); soplo(3000, 0.05, 0.24, 0.8); }, cruje: () => { for (let i = 0; i < 6; i++) soplo(500 + Math.random() * 900, 0.05, 0.26, 2, i * 0.09 + Math.random() * 0.04); },
  cae: () => { nota(95, 0, 0.3, 0.5, 'sine', 48); soplo(340, 0.35, 0.36, 0.7); for (let i = 0; i < 4; i++) soplo(2600, 0.14, 0.1, 0.7, 0.05 + i * 0.07); }, rompe: () => { nota(150, 0, 0.14, 0.4, 'sine', 70); for (let i = 0; i < 5; i++) soplo(1200 + Math.random() * 1500, 0.07, 0.26, 1.2, i * 0.04); }, encaja: () => { nota(300 + Math.random() * 70, 0, 0.06, 0.32, 'triangle', 190); soplo(1700, 0.04, 0.26, 1); nota(620, 0.05, 0.07, 0.12, 'sine', 700); }, quita: () => { nota(420, 0, 0.1, 0.2, 'triangle', 240); soplo(900, 0.08, 0.16, 1); },
  tren: () => { soplo(520, 0.11, 0.1, 0.9); soplo(1500, 0.06, 0.04, 0.8, 0.02); }, silbato: () => { for (const [c, d] of [[0, 0.28], [0.36, 0.75]]) { nota(698, c, d, 0.1, 'triangle', 690); nota(880, c, d, 0.08, 'triangle', 872); nota(1047, c, d, 0.05, 'sine', 1040); soplo(2600, d, 0.03, 0.8, c); } }, frena: () => { nota(1900, 0, 0.5, 0.03, 'sine', 1300); soplo(3000, 0.7, 0.06, 0.6); },
  campanilla: () => { nota(1568, 0, 0.5, 0.1, 'triangle'); nota(2093, 0.09, 0.7, 0.08, 'triangle'); },
  ladra: () => { for (const c of [0, 0.17]) { nota(430, c, 0.1, 0.26, 'sawtooth', 210); soplo(800, 0.08, 0.2, 1, c); } }, maulla: () => { nota(620, 0, 0.16, 0.12, 'triangle', 940); nota(940, 0.15, 0.32, 0.12, 'triangle', 560); }, chilla: () => { nota(1150, 0, 0.07, 0.07, 'sine', 1500); nota(1250, 0.12, 0.07, 0.07, 'sine', 1600); }, cacarea: () => { for (let i = 0; i < 4; i++) nota(i === 3 ? 760 : 520 + Math.random() * 70, i * 0.13, i === 3 ? 0.24 : 0.08, 0.12, 'triangle', i === 3 ? 520 : 440); },
  muge: () => { nota(135, 0, 0.9, 0.24, 'sawtooth', 110); nota(270, 0.05, 0.75, 0.07, 'triangle', 215); }, ronca: () => { for (let i = 0; i < 3; i++) nota(120 - i * 8, i * 0.17, 0.12, 0.2, 'sawtooth', 84); }, bala: () => { for (let i = 0; i < 6; i++) nota(i % 2 ? 390 : 440, i * 0.075, 0.09, 0.12, 'sawtooth', 380); }, zumba: () => { nota(210, 0, 0.7, 0.05, 'sawtooth', 235); nota(217, 0.05, 0.6, 0.04, 'sawtooth', 190); }, ronronea: () => { for (let i = 0; i < 9; i++) soplo(160, 0.06, 0.3, 1.5, i * 0.08); }, tijeras: () => { for (const c of [0, 0.2, 0.4]) soplo(3400, 0.06, 0.24, 1.2, c); }, chorro: () => { for (const c of [0, 0.22, 0.44]) soplo(1700, 0.15, 0.2, 2, c); }, martillo: () => { for (const c of [0, 0.22, 0.44]) { nota(320, c, 0.07, 0.3, 'triangle', 180); soplo(1500, 0.05, 0.2, 1, c); } },
  llueve: () => { soplo(4200, 0.6, 0.05, 0.5); soplo(2300 + Math.random() * 900, 0.45, 0.04, 0.8); if (Math.random() < 0.5) nota(1500 + Math.random() * 900, Math.random() * 0.2, 0.03, 0.02, 'sine', 700); },
  cohete: () => { nota(420, 0, 0.75, 0.09, 'sine', 1700); soplo(2600, 0.7, 0.05, 1.4); }, estalla: () => { nota(105, 0, 0.5, 0.42, 'sine', 42); soplo(620, 0.5, 0.34, 0.6); for (let i = 0; i < 12; i++) soplo(3000 + Math.random() * 1600, 0.05, 0.09, 1.5, 0.12 + Math.random() * 0.8); }, pisa: () => { nota(170 + Math.random() * 60, 0, 0.12, 0.3, 'sine', 80); soplo(700 + Math.random() * 400, 0.2, 0.3, 1.2); }, nieve: () => { for (let i = 0; i < 3; i++) soplo(1500 + i * 300, 0.12, 0.22, 0.8, i * 0.09); },
  escalera: () => { for (let i = 0; i < 5; i++) { nota(150 + i * 9, i * 0.16, 0.07, 0.26, 'sine', 100); soplo(620, 0.05, 0.14, 1.4, i * 0.16); } }, bano: () => { for (let i = 0; i < 7; i++) { nota(260 + Math.random() * 260, i * 0.14, 0.09, 0.09, 'sine', 620); soplo(1000 + Math.random() * 500, 0.2, 0.09, 1, i * 0.14); } },
  piano: () => { const m = elegirMelodia(); m.forEach(([f, t, d]) => { nota(f, t, d * 1.6, 0.13, 'triangle'); nota(f * 2, t, d, 0.03); }); [m[0][0] / 2, m.at(-1)[0] / 2].forEach((f, i) => nota(f, i ? m.at(-1)[1] : 0, 1.6, 0.12, 'triangle')); },
  villancico: () => [[659, 0], [659, 0.2], [659, 0.4], [659, 0.8], [659, 1], [659, 1.2], [659, 1.6], [784, 1.8], [523, 2], [587, 2.3], [659, 2.4]].forEach(([f, t]) => { nota(f * 2, t, 0.5, 0.07, 'triangle'); nota(f, t, 0.35, 0.05, 'sine'); }),
  cuac: () => { for (let i = 0; i < 1 + Math.random() * 2; i++) { nota(330, i * 0.2, 0.13, 0.13, 'sawtooth', 210); soplo(900, 0.1, 0.12, 2, i * 0.2); } }, pio: () => { for (let i = 0; i < 3; i++) nota(2300 + Math.random() * 300, i * 0.13, 0.07, 0.05, 'sine', 2900); }, croa: () => { const f = 150 + Math.random() * 90; for (let i = 0; i < 7; i++) nota(f * (1 + i * 0.03), i * 0.032, 0.03, 0.14, 'sawtooth', f * 0.8); },
  ovni: () => { for (let i = 0; i < 8; i++) nota(i % 2 ? 520 : 660, i * 0.14, 0.16, 0.05, 'sine', i % 2 ? 660 : 520); }, viento: () => { for (let i = 0; i < 5; i++) soplo(380 + i * 130, 1.1, 0.16, 1.6, i * 0.35); }, soplo: () => soplo(900, 0.4, 0.2, 0.9), fantasma: () => { nota(420, 0, 0.7, 0.07, 'sine', 620); nota(620, 0.55, 0.9, 0.07, 'sine', 360); }, ulula: () => { nota(390, 0, 0.22, 0.09, 'sine', 360); nota(370, 0.42, 0.5, 0.09, 'sine', 330); }, chispa: () => nota(1900 + Math.random() * 700, 0, 0.5, 0.02, 'triangle', 900),
  claxon: () => { for (const c of [0, 0.22]) { nota(392, c, 0.16, 0.12, 'square', 390); nota(494, c, 0.16, 0.1, 'square', 490); } }, organillo: () => [523, 659, 784, 659, 698, 587, 659, 523].forEach((f, i) => nota(f * 2, i * 0.17, 0.2, 0.05, 'triangle')), cavar: () => { soplo(500, 0.18, 0.4); soplo(1700, 0.1, 0.16, 1, 0.06); }, cencerro: () => { nota(560, 0, 0.3, 0.14, 'square', 540); nota(845, 0, 0.35, 0.08, 'square', 830); },
  foto: () => { soplo(3200, 0.035, 0.5, 1.2); nota(1500, 0, 0.03, 0.12, 'square', 700); soplo(2100, 0.05, 0.4, 1, 0.09); nota(900, 0.09, 0.04, 0.1, 'square', 500); },
  pajaro: () => { const f = 2100 + Math.random() * 900; for (let i = 0; i < 2 + Math.random() * 3; i++) nota(f, i * 0.13, 0.09, 0.035, 'sine', f * (1.1 + Math.random() * 0.25)); }, grillo: () => { for (let i = 0; i < 4; i++) nota(3900, i * 0.055, 0.035, 0.016, 'triangle'); },
};
/** Tres tonadas inventadas para el piano: [nota, cuándo, cuánto]. */
const TONADAS = [[0, 4, 7, 12, 9, 7, 4, 7], [7, 9, 7, 4, 5, 4, 2, 0], [0, 2, 4, 7, 4, 9, 7, 12]]; let tonada = 0;
const elegirMelodia = () => TONADAS[tonada++ % 3].map((s, i) => [523 * 2 ** ((s - 12) / 12), i * 0.26 + (i > 3 ? 0.13 : 0), i === 7 ? 1.1 : 0.4]);
let callado = false;
/** Hace algo sin que suene: por ejemplo, lo que pasa lejos de quien juega. */
export function enSilencio(f) { callado = true; try { return f(); } finally { callado = false; } }
export function suena(id) {
  if (callado || !ctx || ctx.state !== 'running' || !activo()) return; const t = ctx.currentTime; if (t - (ultimo[id] ?? -1) < 0.05) return; ultimo[id] = t; SONIDOS[id]?.();
}
/** Voz de cada vecino: unas sílabas sin palabras. */
export function voz(tono, silabas = 5) { if (!ctx || ctx.state !== 'running' || !activo()) return; for (let i = 0; i < silabas; i++) { const f = tono * (0.9 + Math.random() * 0.3); nota(f, i * 0.085, 0.075, 0.08, 'triangle', f * (0.9 + Math.random() * 0.25)); } }

// ---------- La música de la radio: acordes suaves y una melodía que se inventa sobre la marcha ----------
const ACORDES = [[262, 330, 392, 494], [220, 262, 330, 392], [294, 349, 440, 523], [196, 247, 294, 349]], ESCALA = [523, 587, 659, 784, 880, 1047]; let compas = null, vuelta = 0, grado = 2;
/** Enciende o apaga la radio. */
export function radio(si) {
  clearInterval(compas); compas = null; if (!si) return; const toca = () => { if (!ctx || ctx.state !== 'running' || !activo() || document.hidden) return; const a = ACORDES[vuelta++ % 4]; a.forEach((f, i) => { nota(f, i * 0.05, 1.7, 0.035, 'triangle'); nota(f, 1.2 + i * 0.03, 0.9, 0.025, 'triangle'); }); nota(a[0] / 2, 0, 1.1, 0.12); nota(a[2] / 2, 1.2, 0.8, 0.1); for (let i = 0; i < 6; i++) if (Math.random() < 0.6) { grado = Math.max(0, Math.min(5, grado + Math.round(Math.random() * 4 - 2))); nota(ESCALA[grado], i * 0.4 + (i % 2 ? 0.06 : 0), 0.42, 0.045, 'triangle'); } soplo(5200, 0.05, 0.05, 1, 0.8); soplo(5200, 0.05, 0.05, 1, 2); }; toca(); compas = setInterval(toca, 2400);
}
export const radioEncendida = () => compas !== null;
