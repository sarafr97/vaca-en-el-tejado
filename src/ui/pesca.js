// Pescar: esperar, clic cuando pica y recoger el sedal manteniendo pulsado. El pez nunca se escapa.
import { PECES } from '../datos/silvestre.js';
import { juego, fecha, levantada, personaje, sesion } from '../nucleo/estado.js';
import { dar, precioVenta } from '../nucleo/inventario.js';
import { contar } from '../nucleo/amistad.js';
import { luzEn } from '../nucleo/reloj.js';
import { suena } from '../nucleo/sonido.js';
import { el, limitar, mezclar, oscurecer, aclarar, azarCon } from '../nucleo/util.js';
import { elipse, caja, forma, trazo, banda, bola, TAU } from '../arte/lienzo.js';
import { cosa, rotulo, sombra, fijo } from '../arte/cocinaCerca.js';
import { destellos } from './pasosCocina.js';
import { dibujarPersonaje } from '../arte/personaje.js';
import { conDedo } from '../nucleo/pantalla.js';
import { abrirVentana } from './ventana.js';

const W = 860, H = 440, AGUA = 176;
function quienPica(lugar) {
  const est = fecha().estacion.id, noche = luzEn(juego.partida.minuto).noche > 0.5, l = Object.entries(PECES).filter(([, p]) => (p.lugar || 'rio') === lugar && (!p.obra || levantada(p.obra)) && p.estaciones.includes(est) && (p.horas === 'siempre' || (p.horas === 'noche') === noche));
  let n = Math.random() * l.reduce((s, [, p]) => s + p.raro, 0); return (l.find(([, p]) => (n -= p.raro) <= 0) || l[0])[0];
}
function paisaje(c, t, est, noche, lugar) {
  if (lugar === 'mar' || lugar === 'isla') { alMar(c, t, est, noche, lugar === 'isla'); return; } if (lugar === 'cueva') { alLago(c, t); return; } const lago = lugar === 'lago';
  c.drawImage(fijo(`rio${est.id}${noche}${lago}`, W, H, c => {
    const o = (k, f = 0.5) => (noche ? mezclar(k, '#41457f', f) : k), a = azarCon(12); banda(c, noche ? ['#4d5596', '#9a86b8'] : ['#a4dbf0', '#f3f8ea'], 0, 0, 0, 130, c => c.rect(0, 0, W, 180));
    if (noche) { elipse(c, 690, 40, 22, 22, '#fff3cf'); for (let i = 0; i < 40; i++) elipse(c, a() * W, a() * 90, 1.2, 1.2, '#fff6d8'); } else [[180, 36], [560, 26], [740, 58]].forEach(([x, y]) => [[0, 0, 34], [30, 6, 24], [-30, 8, 22]].forEach(([q, w, r]) => elipse(c, x + q, y + w, r, r * 0.45, '#fff')));
    if (lago) { for (const [x, w, h] of [[90, 220, 96], [330, 260, 124], [600, 240, 104], [820, 220, 118]]) { banda(c, [o('#c9d8e6'), o('#93b0c0')], 0, 134 - h, 0, 134, c => { c.moveTo(x - w / 2, 136); c.quadraticCurveTo(x - w * 0.16, 134 - h * 0.7, x, 134 - h); c.quadraticCurveTo(x + w * 0.2, 134 - h * 0.6, x + w / 2, 136); }); forma(c, o('#fffdf8'), c => { c.moveTo(x - w * 0.09, 134 - h * 0.76); c.lineTo(x, 134 - h); c.lineTo(x + w * 0.1, 134 - h * 0.74); c.lineTo(x + w * 0.03, 134 - h * 0.8); c.lineTo(x - w * 0.03, 134 - h * 0.72); }); } banda(c, [o('#f4fbfd'), o('#c4e4ee')], 0, 60, 0, 150, c => c.roundRect(452, 66, 22, 90, 8)); }
    for (let i = 0; i < 9; i++) elipse(c, i * 112, 132, 90, 44 + a() * 22, o(mezclar(est.hierbaOscura, '#9fc4c0', 0.45))); for (let i = 0; i < 26; i++) { const x = i * 35 + a() * 20, r = 22 + a() * 14; caja(c, x - 3, 118, 6, 26, 2, o('#8f6a55')); bola(c, x, 112 - r * 0.4, r, r * 1.05, o(est.copas[i % 3])); } banda(c, [o(est.hierbaClara), o(est.hierbaOscura)], 0, 134, 0, 182, c => { c.moveTo(0, 146); c.bezierCurveTo(200, 128, 500, 152, W, 138); c.lineTo(W, 190); c.lineTo(0, 190); });
    banda(c, [o('#a5dfe8', 0.4), o('#5fb2c9', 0.45), o('#3a7fa3', 0.5), o('#2f6288', 0.5)], 0, AGUA, 0, H, c => c.rect(0, AGUA, W, H)); banda(c, [o('#d9bd8f', 0.55), o('#b18f69', 0.55)], 0, 396, 0, H, c => { c.moveTo(0, 412); c.bezierCurveTo(240, 382, 560, 424, W, 398); c.lineTo(W, H); c.lineTo(0, H); });
    for (let i = 0; i < 22; i++) { const x = a() * W; bola(c, x, 412 + a() * 16, 12 + a() * 16, 8 + a() * 7, o(['#a9b6c6', '#cbb9b4', '#8fa9a4'][i % 3], 0.4)); } c.globalAlpha = 0.14; for (let i = 0; i < 6; i++) forma(c, '#ffffff', c => { const x = 80 + i * 140; c.moveTo(x, AGUA); c.lineTo(x + 54, AGUA); c.lineTo(x - 40, 420); c.lineTo(x - 130, 420); }); c.globalAlpha = 1;
  }, null), 0, 0, W, H);
  for (let i = 0; i < 11; i++) { const x = 30 + i * 82; trazo(c, noche ? '#3d6b6b' : '#5f9f78', 6, c => { c.moveTo(x, 420); c.bezierCurveTo(x + Math.sin(t + i) * 12, 390, x - Math.sin(t + i) * 16, 366, x + Math.sin(t * 1.1 + i) * 20, 336 - (i % 3) * 16); }); }
  for (let i = 0; i < 9; i++) { const v = (t * 0.12 + i / 9) % 1; c.globalAlpha = 0.5 * (1 - v); trazo(c, '#fff', 1.6, c => c.arc(120 + i * 84, 410 - v * 220, 3 + (i % 3) * 2, 0, TAU)); } c.globalAlpha = 1;
}
/** El mar: horizonte, veleros, arena en el fondo y algas. */
function alMar(c, t, est, noche, isla) {
  c.drawImage(fijo(`mar${noche}${isla ? 'isla' : ''}`, W, H, c => {
    const o = (k, f = 0.5) => (noche ? mezclar(k, '#3b4180', f) : k), a = azarCon(21); banda(c, noche ? ['#39407f', '#9a86b8'] : ['#8fd0ee', '#fdf3df'], 0, 0, 0, 130, c => c.rect(0, 0, W, 180)); if (noche) { elipse(c, 620, 44, 26, 26, '#fff3cf'); for (let i = 0; i < 60; i++) elipse(c, a() * W, a() * 100, 1.2, 1.2, '#fff6d8'); } else [[150, 40], [470, 30], [720, 56]].forEach(([x, y]) => [[0, 0, 40], [34, 6, 26], [-34, 8, 24]].forEach(([q, w, r]) => elipse(c, x + q, y + w, r, r * 0.4, '#fff')));
    banda(c, [o('#5fb4d6', 0.45), o('#8fd6e6', 0.45)], 0, 118, 0, AGUA, c => c.rect(0, 118, W, 70)); [[380, 116, 1], [560, 119, 0.7]].forEach(([x, y, e]) => { forma(c, o('#fffaf2'), c => { c.moveTo(x, y - 44 * e); c.lineTo(x + 26 * e, y - 4); c.lineTo(x, y - 4); }); forma(c, o('#f4a08f'), c => { c.moveTo(x - 3, y - 36 * e); c.lineTo(x - 18 * e, y - 4); c.lineTo(x - 3, y - 4); }); caja(c, x - 20 * e, y - 3, 46 * e, 7 * e, 3, o('#a97c5b')); });
    if (isla) { banda(c, [o('#fbe7bd'), o('#e2c288')], 0, 120, 0, AGUA, c => { c.moveTo(-20, AGUA + 6); c.quadraticCurveTo(120, 118, 300, AGUA + 6); }); [[70, 0.2, 74], [128, -0.28, 88]].forEach(([x, g, l]) => { trazo(c, o('#a97c5b'), 7, c => { c.moveTo(x, 156); c.quadraticCurveTo(x + g * 20, 156 - l * 0.6, x + g * 90, 156 - l); }); for (let i = 0; i < 7; i++) { const q = -2.9 + i * 0.45, X = x + g * 90, Y = 156 - l; trazo(c, o(i % 2 ? '#6fae6a' : '#5a9a5f'), 7, c => { c.moveTo(X, Y); c.quadraticCurveTo(X + Math.cos(q) * 30, Y + Math.sin(q) * 30, X + Math.cos(q) * 48, Y + Math.sin(q) * 26 + 20); }); } }); }
    banda(c, [o('#9fe0e8', 0.4), o('#4fa9cc', 0.45), o('#2f7bab', 0.5), o('#235c8f', 0.5)], 0, AGUA, 0, H, c => c.rect(0, AGUA, W, H)); banda(c, [o('#f3dfb4', 0.5), o('#cfae7c', 0.5)], 0, 392, 0, H, c => { c.moveTo(0, 408); c.bezierCurveTo(220, 388, 520, 420, W, 392); c.lineTo(W, H); c.lineTo(0, H); });
    for (let i = 0; i < 10; i++) { const x = 40 + a() * (W - 80), y = 418 + a() * 12, k = o(['#f59a7c', '#ffd9c9', '#fffaf2'][i % 3], 0.35); if (i % 3 === 0) for (let j = 0; j < 5; j++) trazo(c, k, 5, c => { c.moveTo(x, y); c.lineTo(x + Math.cos(j * 1.257 - 1.57) * 10, y + Math.sin(j * 1.257 - 1.57) * 7); }); else bola(c, x, y, 8, 5, k); }
    for (const [x, k] of [[330, '#e8708a'], [660, '#f0a35e'], [90, '#b58ce0']]) for (let i = 0; i < 5; i++) trazo(c, o(k, 0.4), 6, c => { const g = (i - 2) * 0.42; c.moveTo(x, 418); c.quadraticCurveTo(x + g * 26, 396, x + g * 44, 384 - Math.abs(2 - i) * -5); });
  }, null), 0, 0, W, H);
  for (let i = 0; i < 9; i++) { const x = 60 + i * 96 + (i % 2) * 20; trazo(c, noche ? '#35607a' : '#3f9a86', 7, c => { c.moveTo(x, 420); c.bezierCurveTo(x + Math.sin(t * 0.8 + i) * 16, 392, x - Math.sin(t * 0.8 + i) * 20, 364, x + Math.sin(t + i) * 24, 338 - (i % 3) * 18); }); }
  for (let i = 0; i < 9; i++) { const v = (t * 0.12 + i / 9) % 1; c.globalAlpha = 0.5 * (1 - v); trazo(c, '#fff', 1.6, c => c.arc(120 + i * 84, 410 - v * 220, 3 + (i % 3) * 2, 0, TAU)); } c.globalAlpha = 1;
}
/** El lago de la cueva: cristales y agua que brilla. */
function alLago(c, t) {
  c.drawImage(fijo('lago', W, H, c => {
    const a = azarCon(33); banda(c, ['#2a2148', '#5a4a8a'], 0, 0, 0, 180, c => c.rect(0, 0, W, 190)); for (let i = 0; i < 26; i++) bola(c, i * 36, 150 + a() * 26, 40 + a() * 16, 34 + a() * 30, ['#4d4176', '#5b4e86', '#43386a'][i % 3]); for (let i = 0; i < 15; i++) { const x = i * 62 + a() * 30, h = 26 + a() * 58; forma(c, '#3a2f5e', c => { c.moveTo(x - 14, 0); c.lineTo(x + 14, 0); c.lineTo(x + 2, h); }); }
    for (const [x, y, e, k] of [[380, 150, 1.2, '#b08cf0'], [610, 140, 1.6, '#8fb8ff'], [760, 156, 1, '#8fe0e6']]) { const q = c.createRadialGradient(x, y - 30, 4, x, y - 30, 110 * e); q.addColorStop(0, k + '99'); q.addColorStop(1, k + '00'); c.fillStyle = q; c.fillRect(x - 170, y - 200, 340, 340); for (const [g, l, w] of [[-0.5, 40, 9], [0.45, 46, 10], [0, 66, 12], [-0.22, 54, 9]]) { c.save(); c.translate(x, y + 14); c.rotate(g); c.scale(e, e); banda(c, [aclarar(k, 0.6), k], -w, 0, w, 0, c => { c.moveTo(-w, 0); c.lineTo(-w, -l + w); c.lineTo(0, -l); c.lineTo(w, -l + w); c.lineTo(w, 0); }); c.restore(); } }
    banda(c, ['#7fa8f0', '#4a6fc4', '#33488f', '#251f55'], 0, AGUA, 0, H, c => c.rect(0, AGUA, W, H)); banda(c, ['#6a5c96', '#443868'], 0, 392, 0, H, c => { c.moveTo(0, 410); c.bezierCurveTo(240, 384, 560, 424, W, 396); c.lineTo(W, H); c.lineTo(0, H); });
  }, null), 0, 0, W, H);
  for (let i = 0; i < 12; i++) { const x = 40 + i * 72, k = ['#b08cf0', '#8fe0e6', '#8fb8ff'][i % 3]; c.globalAlpha = 0.55 + Math.sin(t * 1.2 + i) * 0.3; trazo(c, k, 4, c => { c.moveTo(x, 420); c.lineTo(x + (i % 2 ? 6 : -5), 396 - (i % 4) * 8); }); elipse(c, x + (i % 2 ? 6 : -5), 392 - (i % 4) * 8, 4, 4, aclarar(k, 0.5)); } c.globalAlpha = 1;
}
export function abrirPesca(lugar = 'rio') {
  const est = fecha().estacion, noche = lugar !== 'cueva' && luzEn(juego.partida.minuto).noche > 0.5, yo = personaje().apariencia;
  const lienzo = el('canvas', { width: W * 2, height: H * 2, tabindex: '0', 'aria-label': { rio: 'El río', mar: 'El mar', cueva: 'El lago de la cueva', lago: 'El lago', isla: 'El mar, desde la isla' }[lugar] }), c = lienzo.getContext('2d'), texto = el('p', { 'aria-live': 'polite' }), pie = el('div', { class: 'fila' });
  let fase, pez, tiempo, espera, v, marca, zona, vel, aprieta = false, prevT = performance.now(), cuadro, cm, nuevo, son = 0;
  const cerrar = abrirVentana({ titulo: 'Pescar', clase: 'cocina', alCerrar: () => { cancelAnimationFrame(cuadro); window.removeEventListener('keydown', baja, true); window.removeEventListener('keyup', sube, true); }, contenido: el('div', { class: 'fogon' }, el('div', { class: 'guion' }, texto), lienzo, pie) });
  function lanzar() { fase = 'espera'; pez = quienPica(lugar); tiempo = 0; espera = 1.6 + Math.random() * 2.6; v = 0; marca = 0.2; vel = 0; zona = 0.5; aprieta = false; texto.textContent = 'Espera a que el flotador se hunda. Sin prisa'; pie.replaceChildren(); suena('chof'); }
  function tira() { if (fase === 'pica') { fase = 'recoge'; tiempo = 0; aprieta = true; texto.textContent = 'Mantén pulsado para subir la marca y suelta para que baje. Que no se separe del pez'; suena('salto'); } }
  function sale() {
    const P = PECES[pez]; fase = 'fuera'; tiempo = 0; cm = Math.round(P.cm[0] + (P.cm[1] - P.cm[0]) * Math.random() ** 1.6); nuevo = !juego.partida.coleccion[pez]; const antes = juego.partida.coleccion[pez] || 0; dar(pez, 1); juego.partida.coleccion[pez] = Math.max(antes, cm); contar('pescar'); if (lugar === 'lago') contar('pescarlago'); suena('premio');
    texto.textContent = `${P.nombre}, ${cm} cm. ${nuevo ? '¡Es nuevo en tu colección!' : cm > antes ? '¡El más grande hasta ahora!' : `Vale ${precioVenta(pez)} monedas.`}`;
    pie.replaceChildren(el('button', { class: 'boton', onclick: () => cerrar() }, 'Guardar la caña'), el('button', { class: 'boton principal', onclick: () => { lanzar(); lienzo.focus({ preventScroll: true }); } }, 'Lanzar otra vez')); pie.lastChild.focus();
  }
  function bucle(ms) {
    const dt = Math.min(50, ms - prevT) / 1000, t = ms / 1000; prevT = ms; tiempo += dt; const P = PECES[pez];
    if (fase === 'espera' && tiempo > espera) { fase = 'pica'; tiempo = 0; texto.textContent = conDedo('¡Pica! Haz clic o pulsa E'); suena('pica'); }
    if (fase === 'pica' && tiempo > 4) { fase = 'espera'; tiempo = 0; espera = 1.4 + Math.random() * 2; texto.textContent = 'Ha dado un mordisquito. Volverá enseguida'; }
    if (fase === 'recoge') { zona = limitar(0.5 + Math.sin(t * (0.7 + P.brio)) * 0.26 + Math.sin(t * (1.3 + P.brio * 1.6) + 2) * 0.16 * (0.4 + P.brio), 0.1, 0.9); vel += (aprieta ? 2.1 : -1.9) * dt; vel *= 1 - 2.4 * dt; marca += vel * dt; if (marca < 0 || marca > 1) { marca = limitar(marca, 0, 1); vel *= -0.2; } const bien = Math.abs(marca - zona) < 0.17; if (bien) { v += dt / (3.2 + P.brio * 2); if ((son -= dt) < 0) { son = 0.16; suena('tic'); } } if (v >= 1) sale(); }
    // Dibujo
    c.setTransform(2, 0, 0, 2, 0, 0); paisaje(c, t, est, noche, lugar); const fx = 500, hondo = fase === 'recoge' ? 340 - v * 120 : 330, tira = fase === 'recoge' ? Math.sin(t * 9) * 7 * P.brio : 0, fy = AGUA + 2 + Math.sin(t * 2) * 2.6 + (fase === 'pica' ? 14 + Math.sin(t * 22) * 4 : fase === 'recoge' ? 9 : 0);
    if (fase !== 'fuera') { const lejos = fase === 'espera' ? Math.max(0, 1 - tiempo / espera) : 0, x = fase === 'recoge' ? fx + Math.sin(t * 1.7) * 70 * (1 - v * 0.6) : fx - 26 - lejos * 380, y = fase === 'recoge' ? hondo + Math.sin(t * 2.3) * 14 : hondo + Math.sin(t * 1.4) * 8, g = fase === 'recoge' ? Math.cos(t * 1.7) * 0.3 - 0.5 : 0; c.save(); c.filter = 'none'; c.globalAlpha = fase === 'recoge' ? 0.55 + v * 0.45 : 0.42; if (PECES[pez].brilla) { const q = c.createRadialGradient(x, y, 6, x, y, 90); q.addColorStop(0, 'rgba(255,236,160,.8)'); q.addColorStop(1, 'rgba(255,236,160,0)'); c.fillStyle = q; c.fillRect(x - 90, y - 90, 180, 180); } cosa(c, pez, x, y, 1.7, g + tira * 0.01); c.restore(); trazo(c, 'rgba(255,255,255,.8)', 1.4, c => { c.moveTo(fx + tira, fy); if (fase === 'espera') c.lineTo(fx, hondo - 14); else c.lineTo(x + 40, y); }); }
    // Muelle, pescador y caña
    c.save(); c.translate(0, 0); sombra(c, 150, 236, 200, 18, 0.3); [40, 150, 256].forEach(x => banda(c, ['#b98457', '#7d5033'], x, 0, x + 18, 0, c => c.roundRect(x, 170, 18, 230, 6))); banda(c, ['#efcb9c', '#c99763'], 0, 158, 0, 178, c => c.roundRect(-10, 158, 300, 18, 5)); banda(c, ['#a8744a', '#8a5a38'], 0, 176, 0, 192, c => c.rect(-10, 176, 298, 14)); for (let i = 0; i < 9; i++) caja(c, i * 33, 159, 1.8, 16, 0, '#a87a50'); c.restore();
    c.save(); c.translate(196, 162); c.scale(2.1, 2.1); dibujarPersonaje(c, yo, 'lado', { parpadeo: t % 3.4 < 0.12 }); c.restore(); const px = fase === 'recoge' ? 408 + tira : fase === 'pica' ? 432 : 428, py = fase === 'recoge' ? 58 + tira : 42; trazo(c, '#6d3d30', 7, c => { c.moveTo(214, 116); c.quadraticCurveTo(320, 84, px, py); }); trazo(c, '#c98f5e', 4, c => { c.moveTo(214, 115); c.quadraticCurveTo(320, 83, px, py); }); bola(c, 232, 118, 7, 7, '#6fa6cc');
    if (fase !== 'fuera') { trazo(c, 'rgba(255,255,255,.9)', 1.5, c => { c.moveTo(px, py); c.quadraticCurveTo((px + fx) / 2 + 20, fase === 'recoge' ? 100 : 130, fx + tira, fy - 14); }); for (let i = 0; i < 2; i++) { const q = (t * 0.7 + i / 2) % 1; c.globalAlpha = (1 - q) * 0.8; trazo(c, '#fff', 2, c => c.ellipse(fx, AGUA + 6, 16 + q * 46, 4 + q * 9, 0, 0, TAU)); } c.globalAlpha = 1; bola(c, fx + tira, fy - 4, 10, 12, '#e2604f'); c.save(); c.beginPath(); c.rect(fx - 20, fy - 24, 60, 18); c.clip(); bola(c, fx + tira, fy - 4, 10, 12, '#fffaf2'); c.restore(); }
    c.globalAlpha = 0.55; for (let i = 0; i < 16; i++) { const x = (i * 61 + t * 14) % (W + 60) - 30; if (x > 290) trazo(c, '#f3fcfd', 2.4, c => { c.moveTo(x, AGUA + 4 + (i % 3) * 5); c.quadraticCurveTo(x + 12, AGUA - 1 + (i % 3) * 5, x + 26, AGUA + 4 + (i % 3) * 5); }); } c.globalAlpha = 1;
    if (fase === 'pica') rotulo(c, '¡Ahora!', fx, 126 + Math.sin(t * 12) * 5, 1, 44);
    if (fase === 'recoge') { const X = 770, Y = 40, A = 350, bien = Math.abs(marca - zona) < 0.17; caja(c, X - 12, Y - 12, 74, A + 24, 26, '#b98a69'); caja(c, X - 8, Y - 9, 66, A + 18, 23, '#fff8ec'); banda(c, ['#cdeaf2', '#6fb0cc'], 0, Y, 0, Y + A, c => c.roundRect(X, Y, 50, A, 18)); const alto = A - 44, yz = Y + 22 + alto * (1 - zona), ym = Y + 22 + alto * (1 - marca); caja(c, X + 3, ym - alto * 0.17, 44, alto * 0.34, 14, bien ? '#8fd47f' : '#f6d68a'); c.globalAlpha = 0.5; caja(c, X + 8, ym - alto * 0.17 + 5, 34, 6, 3, '#fff'); c.globalAlpha = 1; cosa(c, pez, X + 25, yz, 0.75, 0); caja(c, X - 34, Y, 16, A, 8, '#fff8ec'); caja(c, X - 31, Y + 3 + (A - 6) * (1 - v), 10, (A - 6) * v, 5, '#f5b63f'); }
    if (fase === 'fuera') { const s = Math.min(1, tiempo * 3.4), y = 214 - Math.sin(Math.min(1, tiempo * 1.6) * Math.PI) * 60; const q = c.createRadialGradient(540, y, 20, 540, y, 210); q.addColorStop(0, 'rgba(255,248,214,.95)'); q.addColorStop(1, 'rgba(255,248,214,0)'); c.fillStyle = q; c.fillRect(300, 0, 480, 440); destellos(c, 540, y, t, 10, 190); cosa(c, pez, 540, y, 4.4 * (0.4 + s * 0.6), Math.sin(t * 5) * 0.06 * Math.max(0, 2 - tiempo)); if (nuevo) rotulo(c, '¡Nuevo!', 540, 74, s, 38); }
    cuadro = requestAnimationFrame(bucle);
  }
  lienzo.addEventListener('pointerdown', e => { lienzo.setPointerCapture(e.pointerId); if (fase === 'recoge') aprieta = true; else tira(); }); for (const q of ['pointerup', 'pointercancel']) lienzo.addEventListener(q, () => { aprieta = false; });
  function baja(e) { if (!['KeyE', 'Space', 'Enter'].includes(e.code) || document.activeElement?.tagName === 'BUTTON') return; if (!e.repeat) { if (fase === 'recoge') aprieta = true; else tira(); } e.preventDefault(); e.stopImmediatePropagation(); }
  function sube(e) { if (['KeyE', 'Space', 'Enter'].includes(e.code)) aprieta = false; }
  window.addEventListener('keydown', baja, true); window.addEventListener('keyup', sube, true); lanzar(); lienzo.focus({ preventScroll: true }); cuadro = requestAnimationFrame(bucle); sesion.pesca = () => ({ fase, marca, zona, v, pez });
}
