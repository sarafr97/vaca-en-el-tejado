// El telar: hilar la lana y tejer, visto de cerca.
import { TEJIDOS } from '../datos/animales.js';
import { MUEBLES } from '../datos/muebles.js';
import { juego, fecha, personaje } from '../nucleo/estado.js';
import { puedeTejer, tejer } from '../nucleo/animales.js';
import { total } from '../nucleo/inventario.js';
import { suena } from '../nucleo/sonido.js';
import { el, aclarar, limitar, oscurecer } from '../nucleo/util.js';
import { elipse, caja, trazo, banda, bola, TAU } from '../arte/lienzo.js';
import { icono } from '../arte/alimentos.js';
import { iconoMueble, retrato } from '../tres/estudio.js';
import { luzEn } from '../nucleo/reloj.js';
import * as U from '../arte/cocinaCerca.js';
import { destellos, particulas } from './pasosCocina.js';
import { abrirVentana } from './ventana.js';
import { abrirTaller } from './taller.js';

const { W, H, CX, sombra, barra, rotulo, cosa } = U;
/** Dibujo de lo que se va a tejer, para la lista. */
function muestra(k, lado = 74) {
  const t = TEJIDOS[k]; if (t.cosa) return icono(t.cosa, lado); if (t.mueble) return iconoMueble({ id: t.mueble, c: MUEBLES[t.mueble].colores[0] }, lado);
  const l = el('canvas', { width: lado * 2, height: lado * 2, style: { width: `${lado}px`, height: `${lado}px` } }); retrato(l, { ...personaje().apariencia, [t.prenda[0]]: t.prenda[1], colorAccesorio: t.k }, { enfoque: t.prenda[0] === 'sombrero' ? 'cara' : 'cuerpo' }); return l;
}
export function abrirTelar() {
  const cerrar = abrirVentana({ titulo: '¿Qué tejemos?', clase: 'recetario', contenido: el('div', { class: 'cuerpo' }, el('p', {}, `Tienes ${total('lana')} de lana. Cada oveja da una cada dos días.`), el('div', { class: 'recetas' }, Object.entries(TEJIDOS).map(([k, t]) => {
    const ya = t.prenda && juego.partida.prendas.includes(t.prenda[1]), puede = puedeTejer(k); return el('article', { class: puede ? 'lista' : '' }, muestra(k), el('div', {}, el('h3', {}, t.nombre), el('p', {}, t.texto), el('div', { class: 'usa' }, el('span', { class: total('lana') >= t.lana ? '' : 'falta' }, icono('lana', 30), `Lana ${total('lana')}/${t.lana}`))), el('button', { class: 'boton' + (puede ? ' principal' : ''), disabled: !puede, onclick: () => { cerrar(); tejerlo(k); } }, ya ? 'Ya la tienes' : puede ? 'Tejer' : 'Falta lana'));
  }))) });
}

// ---------- Pasos ----------
const PASOS = {
  /** Hilar: girar la rueca en círculos. */
  hilar({ k }) {
    let g = 0, vuelta = 0, antes = null, son = 0; const meta = TAU * 7, cx = 560, cy = 226, gira = d => { if (p.hecho) return; const q = limitar(Math.abs(d), 0, 0.6); g += q; vuelta += q; if ((son += q) > 1.6) { son = 0; suena('remover'); } if (vuelta >= meta) { p.hecho = true; p.nota = 1; suena('listo'); } };
    const p = { texto: 'Gira la rueda de la rueca, en círculos, para convertir la lana en hilo (o pulsa E varias veces)',
      mover(x, y, abajo) { const a = Math.atan2(y - cy, x - cx); if (abajo && antes != null && Math.hypot(x - cx, y - cy) > 20) gira(Math.atan2(Math.sin(a - antes), Math.cos(a - antes))); antes = abajo ? a : null; }, soltar() { antes = null; }, tecla() { for (let i = 0; i < 4; i++) gira(0.6); },
      dibujar(c, t) {
        const v = Math.min(1, vuelta / meta), M = '#b98a5f'; sombra(c, 520, 402, 260, 26, 0.35); banda(c, [aclarar(M, 0.2), M, oscurecer(M, 0.25)], 0, 352, 0, 384, c => c.roundRect(170, 352, 520, 30, 12)); [[230, 0.1], [640, -0.1]].forEach(([x, q]) => { c.save(); c.translate(x, 380); c.rotate(q); caja(c, -9, 0, 18, 40, 6, oscurecer(M, 0.15)); c.restore(); });
        caja(c, cx - 14, cy, 28, 134, 10, oscurecer(M, 0.1)); trazo(c, M, 20, c => c.arc(cx, cy, 124, 0, TAU)); trazo(c, aclarar(M, 0.35), 5, c => c.arc(cx, cy, 129, 0, TAU)); for (let i = 0; i < 8; i++) { const a = g + i * TAU / 8; trazo(c, aclarar(M, 0.12), 8, c => { c.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20); c.lineTo(cx + Math.cos(a) * 116, cy + Math.sin(a) * 116); }); } bola(c, cx, cy, 24, 24, '#d9b183'); bola(c, cx + Math.cos(g) * 84, cy + Math.sin(g) * 84, 14, 14, '#f08f7c');
        const bx = 250, by = 300; trazo(c, '#fffaf0', 3.4, c => { c.moveTo(bx - 60, 250); c.quadraticCurveTo(bx - 20, 226 + Math.sin(t * 8) * 4, bx, by - 34); }); trazo(c, k, 3, c => { c.moveTo(bx, by - 30); c.lineTo(cx - 118, cy - 40); }); c.globalAlpha = 1 - v * 0.75; cosa(c, 'lana', 150, 250, 2.5 - v, Math.sin(t) * 0.05); c.globalAlpha = 1; caja(c, bx - 8, by - 60, 16, 112, 6, oscurecer(M, 0.2)); const r = 10 + v * 36; elipse(c, bx, by, r, 34, k); for (let i = 0; i < 9; i++) trazo(c, i % 2 ? aclarar(k, 0.25) : oscurecer(k, 0.12), 3, c => c.ellipse(bx, by - 26 + i * 6.6, Math.max(2, r * Math.sqrt(1 - ((i - 4) / 5) ** 2)), 5, 0, 0, Math.PI)); [-40, 36].forEach(q => caja(c, bx - 30, by + q, 60, 9, 4, M));
        barra(c, v); if (p.hecho) destellos(c, bx, by, t);
      } }; return p;
  },
  /** Tejer: pasar la lanzadera cuando el marcador está en la zona clara. Fallar no estropea nada. */
  pasar({ k, filas = 8 }) {
    const L = [k, aclarar(k, 0.45), k, '#fff6e6', oscurecer(k, 0.2), '#fff6e6', k, aclarar(k, 0.45)], x0 = CX - 190, x1 = CX + 190, chispas = particulas(); let hechas = 0, m = 0, sube = 1, nota = 0, vuela = 0, lado = 1, dicho = null; const bien = [];
    const pasa = () => { if (vuela || p.hecho) return; const d = Math.abs(m - 0.5), q = d < 0.12 ? 1 : d < 0.24 ? 0.7 : 0.4; bien.push(q); nota += q / filas; dicho = [q === 1 ? '¡Hilo perfecto!' : q === 0.7 ? 'Muy bien' : 'Un poco flojo', 1]; vuela = 0.001; suena('cinta'); };
    const p = { texto: 'Pasa la lanzadera con un clic (o E) cuando la marca esté en el centro. Ocho veces', pulsar: pasa, tecla(q) { if (q === 'usar') pasa(); },
      paso(dt) { chispas.paso(dt); if (dicho && (dicho[1] -= dt * 1.1) < 0) dicho = null; if (vuela) { if ((vuela += dt * 2.6) >= 1) { vuela = 0; lado *= -1; hechas++; suena('toque'); chispas.salta(CX, 250 - hechas * 3, aclarar(k, 0.5), 8, 110); if (hechas >= filas) { p.hecho = true; p.nota = nota; } } } else if (!p.hecho) { m += sube * dt * (0.75 + hechas * 0.05); if (m > 1) { m = 1; sube = -1; } if (m < 0) { m = 0; sube = 1; } } },
      dibujar(c, t) {
        const M = '#b98a5f', y0 = 372, alto = 22, sig = y0 - (hechas + 1) * alto; sombra(c, CX, 408, 330, 24, 0.35); for (const x of [x0 - 62, x1 + 34]) banda(c, [aclarar(M, 0.2), M, oscurecer(M, 0.2)], x, 0, x + 28, 0, c => c.roundRect(x, 78, 28, 322, 10)); for (const y of [84, 380]) banda(c, [aclarar(M, 0.3), M, oscurecer(M, 0.2)], 0, y, 0, y + 24, c => c.roundRect(x0 - 76, y, x1 - x0 + 152, 24, 12));
        for (let i = 0; i <= 38; i++) trazo(c, i % 2 ? '#fffaf0' : '#eadbc8', 2.2, c => { const x = x0 + i * 10; c.moveTo(x, 106); c.lineTo(x, y0 + 6); });
        for (let f = 0; f < hechas; f++) for (let i = 0; i < 38; i++) { const x = x0 + i * 10 + 5, y = y0 - f * alto - alto / 2, flojo = bien[f] < 0.6 ? Math.sin(i * 1.3 + f) * 2.4 : 0; elipse(c, x, y + ((i + f) % 2 ? 1.6 : -1.6) + flojo, 6.2, alto * 0.46, (i + f) % 2 ? L[f % 8] : aclarar(L[f % 8], 0.14)); }
        const yp = sig - 34 + (vuela > 0.6 ? Math.sin((vuela - 0.6) * 2.5 * Math.PI) * 26 : 0); banda(c, [aclarar(M, 0.4), aclarar(M, 0.1)], 0, yp - 8, 0, yp + 8, c => c.roundRect(x0 - 24, yp - 8, x1 - x0 + 48, 16, 6));
        const X = lado > 0 ? x0 - 30 : x1 + 30, Y = lado > 0 ? x1 + 30 : x0 - 30, xl = X + (Y - X) * vuela, yl = sig + alto / 2; if (vuela) trazo(c, L[hechas % 8], 6, c => { c.moveTo(X, yl); c.lineTo(xl, yl); }); c.save(); c.translate(xl, yl); banda(c, ['#a5786a', '#75505a'], 0, -10, 0, 10, c => { c.moveTo(-42, 0); c.quadraticCurveTo(0, -20, 42, 0); c.quadraticCurveTo(0, 20, -42, 0); }); caja(c, -15, -6, 30, 12, 5, L[hechas % 8]); c.restore();
        const bx = CX - 150; caja(c, bx - 6, 24, 312, 34, 17, '#fffaf2'); caja(c, bx, 30, 300, 22, 11, '#ecd9cc'); caja(c, bx + 78, 30, 144, 22, 8, '#ffe3a1'); caja(c, bx + 114, 30, 72, 22, 8, '#9fd48f'); bola(c, bx + m * 300, 41, 13, 13, '#f08f7c'); if (dicho) rotulo(c, dicho[0], CX, 92 - (1 - dicho[1]) * 12, dicho[1] * 2, 26);
        chispas.dibujar(c); barra(c, hechas / filas); if (p.hecho) destellos(c, CX, 280, t);
      } }; return p;
  },
};
const crear = (tipo, dato) => Object.assign(PASOS[tipo](dato), { hecho: false, nota: 0, tipo });

function tejerlo(k) {
  const t = TEJIDOS[k], est = fecha().estacion, noche = luzEn(juego.partida.minuto).noche > 0.6, foto = t.cosa ? null : muestra(k, 220);
  abrirTaller({
    receta: { nombre: t.nombre, pasos: [['hilar', { k: t.k }], ['pasar', { k: t.k }]] }, crear, etiqueta: 'Telar', fondo: c => U.fondoCocina(c, est, noche),
    acabar(s, cerrar) { tejer(k, s); return { texto: ['¡Hecho! Tiene su encanto.', '¡Qué bien te ha quedado!', '¡Perfecto! Te ha sobrado un poco de lana.'][s - 1], vale: t.cosa ? 'Guardado en la mochila.' : t.mueble ? 'Está en tu baúl: colócalo con Decorar.' : 'Pruébatelo en el espejo, en Accesorios.', botones: [puedeTejer(k) && el('button', { class: 'boton', onclick: () => { cerrar(); tejerlo(k); } }, 'Otra vez')] }; },
    servido(c, q) { destellos(c, W / 2, 260, q, 12, 230); sombra(c, W / 2, 396, 200, 34, 0.35); if (t.cosa) cosa(c, t.cosa, W / 2, 274, 4.6, Math.sin(q * 1.5) * 0.04); else c.drawImage(foto, W / 2 - 125, 140, 250, 250); },
  });
}
