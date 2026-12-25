// Petanca: tres bolas cada uno, gana quien deje la suya más cerca de la pequeña. Apuntar, mantener pulsado y soltar.
import { VECINOS } from '../datos/vecinos.js';
import { juego } from '../nucleo/estado.js';
import { contar, sumarAmistad } from '../nucleo/amistad.js';
import { guardar } from '../nucleo/guardado.js';
import { suena } from '../nucleo/sonido.js';
import { el, limitar } from '../nucleo/util.js';
import { banda, bola, caja, elipse, fijoPetanca, trazo } from '../arte/petanca.js';
import { enDibujo } from '../nucleo/pantalla.js';
import { cara } from './charla.js';
import { abrirVentana } from './ventana.js';

const W = 860, H = 380, R = 13, r = 7, X0 = 74, B = 30, ROCE = 300, MAX = 700;   // unidades del dibujo; ROCE: cuánto frena la arena
/** Velocidad con la que una bola se para tras recorrer d. */
const paraLlegar = d => Math.sqrt(2 * ROCE * d);
export function jugarPetanca(quien) {
  const V = VECINOS[quien], z = juego.partida.zonas.petanca, lienzo = el('canvas', { width: W * 2, height: H * 2, tabindex: '0', class: 'pista-petanca', 'aria-label': 'Pista de petanca vista desde arriba. Flechas para apuntar, espacio para lanzar' }), c = lienzo.getContext('2d'), texto = el('p', { 'aria-live': 'polite' }), pie = el('div', { class: 'fila' });
  let bolas, mene, turno, angulo, fuerza, carga, fase, espera, cuadro, prev = performance.now(), dedo = false;
  const dist = b => Math.hypot(b.x - mene.x, b.y - mene.y) - R - r, quedan = q => 3 - bolas.filter(b => b.q === q).length, mejor = q => Math.min(9999, ...bolas.filter(b => b.q === q).map(dist)), nombre = V.nombre;
  const cerrar = abrirVentana({ titulo: 'Petanca', clase: 'cocina', alCerrar: () => { cancelAnimationFrame(cuadro); window.removeEventListener('keydown', baja, true); window.removeEventListener('keyup', sube, true); }, contenido: el('div', { class: 'fogon' }, el('div', { class: 'guion' }, cara(quien, 52), texto), lienzo, pie) });

  function empezar() { bolas = []; mene = { x: 470 + Math.random() * 230, y: H / 2 + (Math.random() - 0.5) * 170, vx: 0, vy: 0, r, m: 0.18 }; turno = 'yo'; fase = 'apunta'; angulo = 0; fuerza = 0; carga = 1; pie.replaceChildren(); di(); lienzo.focus({ preventScroll: true }); }
  const di = () => { texto.textContent = fase === 'fin' ? texto.textContent : turno === 'yo' ? 'Apunta, mantén pulsado para coger fuerza y suelta' : `Le toca a ${nombre}`; };
  function lanzar(q, a, v) { bolas.push({ q, x: X0, y: H / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R, m: 1 }); fase = 'rueda'; suena('salto'); }
  function suelta() { if (fase !== 'carga') return; lanzar('yo', angulo, paraLlegar(60 + fuerza * MAX)); fuerza = 0; }
  function piensa() { // apunta bien, pero no siempre; si tiene una bola tuya en medio, a veces la golpea
    const mia = bolas.filter(b => b.q === 'yo').sort((a, b) => dist(a) - dist(b))[0], tira = mia && dist(mia) < 26 && Math.random() < 0.45, o = tira ? mia : mene, d = Math.hypot(o.x - X0, o.y - H / 2) + (tira ? 90 : -R), g = () => Math.random() + Math.random() - 1;
    lanzar('el', Math.atan2(o.y - H / 2, o.x - X0) + g() * 0.085, paraLlegar(Math.max(80, d + g() * 78)));
  }
  function siguiente() {
    if (!quedan('yo') && !quedan('el')) { fin(); return; } // tira quien va más lejos, si le quedan bolas
    turno = !quedan('el') ? 'yo' : !quedan('yo') ? 'el' : mejor('yo') > mejor('el') ? 'yo' : 'el'; fase = turno === 'yo' ? 'apunta' : 'piensa'; espera = 0.9; di();
  }
  function fin() {
    fase = 'fin'; const gano = mejor('yo') < mejor('el'), otro = mejor(gano ? 'el' : 'yo'), puntos = bolas.filter(b => b.q === (gano ? 'yo' : 'el') && dist(b) < otro).length, p = juego.partida; z.jugadas++; let premio = 0;
    if (gano) { z.ganadas++; premio = z.premio === p.dia ? 10 : 50; z.premio = p.dia; p.monedas += premio; sumarAmistad(quien, 6); contar('petanca'); suena('premio'); } else { sumarAmistad(quien, 6); suena('amistad'); }
    texto.textContent = gano ? `¡Ganas ${puntos} a 0! ${premio} monedas de premio` : `Gana ${nombre}, ${puntos} a 0. Casi`; guardar(); pie.replaceChildren(el('button', { class: 'boton principal', onclick: empezar }, 'Otra'), el('button', { class: 'boton', onclick: () => cerrar() }, 'Dejarlo'), el('span', { class: 'nota' }, `Has ganado ${z.ganadas} de ${z.jugadas}`)); pie.firstChild.focus({ preventScroll: true });
  }
  function mover(dt) {
    const l = [mene, ...bolas]; let quieto = true; for (const b of l) { const v = Math.hypot(b.vx, b.vy); if (v < 4) { b.vx = b.vy = 0; continue; } quieto = false; const n = Math.max(0, v - ROCE * dt) / v; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= n; b.vy *= n; if (b.x < B + b.r || b.x > W - B - b.r) { b.vx *= -0.35; b.x = limitar(b.x, B + b.r, W - B - b.r); } if (b.y < B + b.r || b.y > H - B - b.r) { b.vy *= -0.35; b.y = limitar(b.y, B + b.r, H - B - b.r); } }
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, s = a.r + b.r - d; if (s <= 0) continue; const nx = dx / d, ny = dy / d, M = a.m + b.m; a.x -= nx * s * b.m / M; a.y -= ny * s * b.m / M; b.x += nx * s * a.m / M; b.y += ny * s * a.m / M; const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v <= 0) continue; const q = 1.8 * v / M; a.vx -= q * b.m * nx; a.vy -= q * b.m * ny; b.vx += q * a.m * nx; b.vy += q * a.m * ny; if (v > 30) suena('poner'); }
    return quieto;
  }
  function pintar() {
    c.setTransform(2, 0, 0, 2, 0, 0); c.drawImage(fijoPetanca(W, H, B), 0, 0, W, H);
    if (fase !== 'fin' && turno === 'yo' && fase !== 'rueda') { const L = 60 + (fase === 'carga' ? fuerza : 0.5) * MAX; c.globalAlpha = fase === 'carga' ? 0.95 : 0.55; c.setLineDash([2, 12]); trazo(c, '#fffaf0', 5, c => { c.moveTo(X0, H / 2); c.lineTo(X0 + Math.cos(angulo) * L, H / 2 + Math.sin(angulo) * L); }); c.setLineDash([]); c.globalAlpha = 1; }
    if (bolas.length && fase !== 'rueda') { const b = [...bolas].sort((a, q) => dist(a) - dist(q))[0]; c.globalAlpha = 0.8; trazo(c, b.q === 'yo' ? '#f08f7c' : '#6f8fc4', 3, c => c.arc(b.x, b.y, R + 5, 0, Math.PI * 2)); c.globalAlpha = 1; }
    for (const b of [mene, ...bolas]) { elipse(c, b.x + 3, b.y + 5, b.r, b.r * 0.9, '#8a5f3c55'); if (b === mene) { bola(c, b.x, b.y, r, r, '#ee6a4c'); continue; } const k = b.q === 'yo' ? '#f08f7c' : '#6f8fc4'; bola(c, b.x, b.y, R, R, '#c9ced6'); trazo(c, k, 3, c => c.arc(b.x, b.y, R * 0.62, 0, Math.PI * 2)); elipse(c, b.x - 4, b.y - 5, 3, 2, '#ffffffcc', -0.6); }
    ['yo', 'el'].forEach((q, f) => { for (let i = 0; i < quedan(q); i++) { bola(c, 48 + i * 19, f ? H - 14 : 15, 7.5, 7.5, '#c9ced6'); trazo(c, f ? '#6f8fc4' : '#f08f7c', 2.4, c => c.arc(48 + i * 19, f ? H - 14 : 15, 4.4, 0, Math.PI * 2)); } });
    if (fase === 'carga') { caja(c, X0 - 34, H / 2 - 62, 12, 124, 6, '#fffaf2'); banda(c, ['#f0705c', '#ffd76a', '#8fc97a'], 0, H / 2 - 60, 0, H / 2 + 60, c => c.roundRect(X0 - 32, H / 2 + 60 - fuerza * 120, 8, fuerza * 120, 4)); }
  }
  function cuadros(t) {
    const dt = Math.min(0.033, (t - prev) / 1000); prev = t;
    if (fase === 'carga') { fuerza += dt * 0.62 * carga; if (fuerza >= 1) { fuerza = 1; carga = -1; } else if (fuerza <= 0) { fuerza = 0; carga = 1; } } else if (fase === 'rueda') { let q = true; for (let i = 0; i < 4; i++) q = mover(dt / 4); if (q) siguiente(); } else if (fase === 'piensa' && (espera -= dt) < 0) piensa();
    pintar(); cuadro = requestAnimationFrame(cuadros);
  }
  const apunta = e => { const [u, v] = enDibujo(e, lienzo), x = u * W, y = v * H; angulo = limitar(Math.atan2(y - H / 2, Math.max(40, x - X0)), -0.75, 0.75); }, coge = () => { if (fase === 'apunta') { fase = 'carga'; fuerza = 0; carga = 1; } };
  lienzo.addEventListener('pointerdown', e => { apunta(e); dedo = true; try { lienzo.setPointerCapture(e.pointerId); } catch { /* sin captura también vale */ } coge(); }); lienzo.addEventListener('pointermove', e => { if (fase === 'apunta' || fase === 'carga' && dedo) apunta(e); }); for (const n of ['pointerup', 'pointercancel']) lienzo.addEventListener(n, () => { dedo = false; suelta(); });
  function baja(e) { if (e.target.tagName === 'BUTTON') return; if (['ArrowUp', 'KeyW', 'ArrowDown', 'KeyS'].includes(e.code)) { angulo = limitar(angulo + (['ArrowUp', 'KeyW'].includes(e.code) ? -0.025 : 0.025), -0.75, 0.75); e.preventDefault(); } else if (['Space', 'KeyE'].includes(e.code)) { if (!e.repeat) coge(); e.preventDefault(); } }
  function sube(e) { if (['Space', 'KeyE'].includes(e.code)) suelta(); }
  window.addEventListener('keydown', baja, true); window.addEventListener('keyup', sube, true); empezar(); cuadro = requestAnimationFrame(cuadros);
}
