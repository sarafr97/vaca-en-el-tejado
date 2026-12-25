// Las actividades de cada fiesta: alfombra de flores, fuegos artificiales, pisar la uva y adornar el árbol.
// Ninguna se puede perder. Cada una recibe el mundo y una función a la que llama, con su suceso, al terminar.
import { ADORNOS_ARBOL, ALFOMBRA_VACIA, COLORES_FUEGO, FORMAS_FUEGO, LUCES_ARBOL, MAX_ADORNOS, PETALOS } from '../datos/fiestas.js';
import { juego, personaje, sesion } from '../nucleo/estado.js';
import { avisar } from '../nucleo/eventos.js';
import * as F from '../nucleo/fiestas.js';
import { dar } from '../nucleo/inventario.js';
import { luzEn } from '../nucleo/reloj.js';
import { suena } from '../nucleo/sonido.js';
import { aclarar, azarCon, el, elegir, oscurecer } from '../nucleo/util.js';
import { dibujarAlfombra, piezaEn } from '../arte/alfombra.js';
import { banda, caja, elipse, forma, TAU, trazo } from '../arte/lienzo.js';
import { sprite } from '../arte/alimentos.js';
import { iconoGrupo } from '../tres/estudio.js';
import { Fuegos } from '../tres/fuegos.js';
import { Obra, material } from '../tres/obra.js';
import { adorno } from '../tres/piezasFiesta.js';
import { ICONOS } from './iconos.js';
import { pantalla } from '../nucleo/pantalla.js';
import { particulas } from './pasosCocina.js';
import { abrirVentana, aviso, hablar } from './ventana.js';

const segmentos = (lista, valor, elige, nombre) => el('div', { class: 'segmentos', role: 'group', 'aria-label': nombre }, lista.map(([id, t]) => el('button', { 'aria-pressed': String(valor() === id), 'data-v': id, onclick: e => { elige(id); for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b.dataset.v === id)); } }, t)));

// ---------- Primavera: alfombra de flores ----------
function alfombra(mundo, fin) {
  const s = F.estadoFiestas(), datos = [...s.alfombra], D = 520, l = el('canvas', { width: D * 2, height: D * 2, class: 'alfombra', role: 'img', 'aria-label': 'Dibujo de la alfombra. Toca una zona para llenarla de flores' }), c = l.getContext('2d'); let mano = 0, sobre = -1, pinta = false, tras = [];
  const dibujar = () => { c.setTransform(2, 0, 0, 2, D, D); c.clearRect(-D, -D, D * 2, D * 2); dibujarAlfombra(c, D / 2 - 4, datos, sobre, true); };
  const donde = e => { const r = l.getBoundingClientRect(); return piezaEn(((e.clientX - r.left) / r.width * 2 - 1) * 1.016, ((e.clientY - r.top) / r.height * 2 - 1) * 1.016); };
  const pon = n => { if (n < 0 || datos[n] === mano) return; tras.push([...datos]); datos[n] = mano; suena('plantar'); dibujar(); };
  l.addEventListener('pointerdown', e => { pinta = true; pon(donde(e)); }); l.addEventListener('pointermove', e => { const n = donde(e); if (pinta) pon(n); else if (n !== sobre) { sobre = n; dibujar(); } }); l.addEventListener('pointerup', () => { pinta = false; }); l.addEventListener('pointerleave', () => { pinta = false; sobre = -1; dibujar(); });
  const flores = el('div', { class: 'petalos', role: 'group', 'aria-label': 'Flores' }, PETALOS.map((p, i) => el('button', { 'aria-pressed': String(i === mano), onclick: e => { mano = i; for (const b of flores.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, el('i', { style: { background: p.k } }), p.nombre)));
  const cambia = f => () => { tras.push([...datos]); f(); dibujar(); suena('plantar'); }, azar = () => { const k = PETALOS.map((_, i) => i).sort(() => Math.random() - 0.5); datos.forEach((_, i) => { datos[i] = i ? k[(Math.floor((i - 1) / 3) + (i % 3) * 2 + (Math.random() < 0.2 ? 1 : 0)) % 6] : k[0]; }); };
  let lista = false; dibujar(); const cerrar = abrirVentana({ titulo: 'La alfombra de flores', clase: 'puesto taller-fiesta', contenido: el('div', { class: 'cuerpo dos' }, l, el('div', {}, el('p', {}, 'Elige unas flores y toca el dibujo. Lo que pones en un sitio se repite en toda la alfombra.'), flores, el('div', { class: 'fila' }, el('button', { class: 'boton', onclick: () => { const a = tras.pop(); if (a) { datos.splice(0, datos.length, ...a); dibujar(); } } }, 'Deshacer'), el('button', { class: 'boton', onclick: cambia(azar) }, 'Sorpréndeme'), el('button', { class: 'boton', onclick: cambia(() => datos.splice(0, datos.length, ...ALFOMBRA_VACIA())) }, 'Vaciar')),
    el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => { if (datos.every(d => d < 0)) { aviso('Pon al menos unas flores'); return; } lista = true; cerrar(); } }, 'Dejarla en la plaza')))),
  alCerrar: () => { if (!lista) return; s.alfombra = datos; avisar('alfombra'); suena('premio'); fin('alfombra'); } });
}

// ---------- Panel abajo, con la fiesta a la vista ----------
function panel(mundo, titulo, vista, contenido, alCerrar) {
  sesion.ventanas++; mundo.parar(); mundo.teclas.clear(); mundo.vista = vista; mundo.cam.ya = true; document.body.classList.add('decorando'); let abierto = true;
  const cerrar = () => { if (!abierto) return; abierto = false; sesion.ventanas--; mundo.vista = null; mundo.encuadrar(); document.body.classList.remove('decorando'); window.removeEventListener('keydown', tecla, true); n.remove(); alCerrar(); }, tecla = e => { if (e.key === 'Escape') { e.stopImmediatePropagation(); cerrar(); } };
  const n = el('section', { id: 'decorar', class: 'panel-fiesta', 'aria-label': titulo }, el('div', { class: 'obra-titulo' }, el('h2', {}, titulo), el('button', { class: 'boton principal', onclick: () => cerrar() }, 'Listo')), contenido); window.addEventListener('keydown', tecla, true); document.body.append(n); return cerrar;
}

// ---------- Verano: fuegos artificiales ----------
function fuegos(mundo, fin) {
  const p = juego.partida, noche = () => luzEn(p.minuto).noche > 0.8;
  if (!noche()) { hablar({ nombre: 'Caja de cohetes', paginas: ['Con luz no lucen. Mejor cuando sea de noche.'], opciones: [{ texto: 'Esperar a que anochezca', principal: true, accion: () => { const t = document.getElementById('telon'); sesion.ventanas++; t.classList.add('ver'); setTimeout(() => { while (!noche() && p.minuto < 1430) p.minuto += 5; if (!noche()) p.minuto = 1380; mundo.vecinos.colocar(); mundo.gatos.colocar(); }, 700); setTimeout(() => { sesion.ventanas--; t.classList.remove('ver'); fuegos(mundo, fin); }, 1500); } }, { texto: 'Ahora no' }] }); return; }
  const s = F.sitios('verano'), mar = s.fuera, [cx, cz] = mar ? [1, 27] : [0, 2], giro = mar ? Math.PI : 0, lejos = mar ? 17 : -19; let forma = 'corazon', color = COLORES_FUEGO[0], n = 0, traca = 0;
  const cielo = new Fuegos(mundo.fuera), az = (a, b) => a + Math.random() * (b - a), sale = (f, k, x = az(-5, 5), y = az(8.2, 10.8) + (mar ? 0 : 1.8)) => { n++; cielo.lanzar(f, k, [cx + x * 0.5, 0.4, cz + lejos * 0.8], [cx + x, y, cz + lejos], giro, { radio: az(2.4, 3), alSubir: () => suena('cohete'), alEstallar: () => suena('estalla') }); };
  const tic = (_, ms) => { cielo.tic(ms / 1000); }; mundo.events.on('preupdate', tic);
  const colores = el('div', { class: 'colores', role: 'group', 'aria-label': 'Color' }, COLORES_FUEGO.map((k, i) => el('button', { class: 'color', 'aria-label': `Color ${i + 1}`, 'aria-pressed': String(k === color), style: { '--c': k }, onclick: e => { color = k; for (const b of colores.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } })));
  const final = () => { if (traca) return; const l = [0, 300, 650, 900, 1300, 1700, 1900, 2300, 2500, 2700, 2800]; traca = l.length; l.forEach((ms, i) => setTimeout(() => { traca--; if (sesion.fuegos) sale(elegir(FORMAS_FUEGO)[0], elegir(COLORES_FUEGO), (i % 5 - 2) * 3 + az(-1, 1), az(7.4, 11.4)); }, ms)); };
  sesion.fuegos = true; mundo.vecinos.mirarA = [cx + 24, cz + 21 + lejos].map(v => v * 32);
  panel(mundo, 'Fuegos artificiales', { x: cx, z: cz, y: 5.6, d: 11, inc: 0.02, giro }, el('div', { class: 'mandos-fiesta' }, segmentos(FORMAS_FUEGO, () => forma, v => { forma = v; }, 'Forma'), colores, el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => sale(forma, color) }, 'Lanzar'), el('button', { class: 'boton', onclick: final }, 'Traca final'))), () => {
    sesion.fuegos = false; mundo.vecinos.mirarA = null; const l = mundo.oyentes.preupdate; l.splice(l.indexOf(tic), 1); cielo.quitar(); if (n) fin('fuegos'); });
}

// ---------- Otoño: pisar la uva ----------
function uvas(mundo, fin) {
  const W = 640, H = 420, META = 26, l = el('canvas', { width: W * 2, height: H * 2, class: 'lagar', role: 'img', 'aria-label': 'Tus pies en el lagar lleno de uva' }), c = l.getContext('2d'), piel = personaje().apariencia.piel, pantalon = personaje().apariencia.colorRopa, pies = [0, 0], r0 = azarCon(12), motas = particulas(); let zumo = 0, ultimo = -1, ve = 0, lleno = false, vivo = true, antes = 0;
  const U = Array.from({ length: 150 }, (_, i) => { const a = i * 2.4, q = Math.sqrt(i / 150); return { x: 250 + Math.cos(a) * q * 208, y: 262 + Math.sin(a) * q * 104, r: 15 + r0() * 5, k: ['#8a5fa8', '#a377c2', '#74498f', '#9a6bb8'][i % 4], m: 0 }; }).sort((a, b) => a.y - b.y);
  const pisa = i => { if (lleno) return; pies[i] = 1; const x = 250 + (i ? 62 : -62), y = 268; zumo += (i === ultimo ? 0.35 : 1) / META; ultimo = i; suena('pisa'); motas.salta(x, y, '#a063c4', 9, 190); for (const u of U) if (Math.hypot(u.x - x, (u.y - y) * 1.6) < 74) u.m = Math.min(1, u.m + 0.3 + Math.random() * 0.25); if (zumo >= 1) { zumo = 1; lleno = true; suena('listo'); setTimeout(() => { if (vivo) acabar(); }, 900); } };
  const pierna = (i, t) => { const x = 250 + (i ? 62 : -62), y = 268 - Math.sin(pies[i] > 0.5 ? 0 : (0.5 - pies[i]) * Math.PI) * 26 + (pies[i] > 0.5 ? 8 : 0) - Math.sin(t * 2 + i * 3) * 1.5; c.fillStyle = 'rgba(70,35,90,.28)'; c.beginPath(); c.ellipse(x, 290, 46, 16, 0, 0, TAU); c.fill(); banda(c, [oscurecer(piel, 0.16), piel, aclarar(piel, 0.2), oscurecer(piel, 0.1)], x - 25, 0, x + 25, 0, c => { c.moveTo(x - 27, -10); c.lineTo(x + 27, -10); c.lineTo(x + 21, y - 6); c.lineTo(x - 21, y - 6); }); banda(c, [oscurecer(pantalon, 0.15), pantalon, oscurecer(pantalon, 0.1)], x - 34, 0, x + 34, 0, c => c.roundRect(x - 34, -20, 68, 96, 14)); caja(c, x - 37, 62, 74, 17, 8, aclarar(pantalon, 0.25)); elipse(c, x, y + 5, 37, 25, oscurecer(piel, 0.14)); elipse(c, x, y, 36, 24, piel); for (let d = 0; d < 5; d++) { const q = i ? d : 4 - d; elipse(c, x - 25 + d * 12.5, y + 17 + Math.sin(d / 4 * Math.PI) * 5, 9 - q * 0.9, 9 - q * 0.9, piel); elipse(c, x - 25 + d * 12.5, y + 20 + Math.sin(d / 4 * Math.PI) * 5, 4.6 - q * 0.4, 3.4, aclarar(piel, 0.42)); } if (zumo > 0.1) { c.globalAlpha = Math.min(0.55, zumo * 0.7); elipse(c, x, y + 18, 36, 11, '#8f55b0'); c.globalAlpha = 1; } };
  const dibujar = t => {
    c.setTransform(2, 0, 0, 2, 0, 0); banda(c, ['#f8d9a8', '#eebf86'], 0, 0, 0, H, c => c.rect(0, 0, W, H)); for (let i = 0; i < 9; i++) elipse(c, i * 84, 26 + (i % 2) * 12, 58, 34, ['#e09a55', '#c9823f', '#e8b05f'][i % 3]); for (let i = 0; i < 11; i++) { const x = i * 64 + 14; for (let k = 0; k < 6; k++) elipse(c, x + (k % 3 - 1) * 9, 62 + Math.floor(k / 3) * 11, 7, 7, i % 3 ? '#8a5fa8' : '#a9c26a'); } caja(c, 0, 330, W, 90, 0, '#d9b28e'); for (let i = 0; i < 24; i++) elipse(c, (i * 71) % W, 348 + (i * 37) % 70, 30, 12, i % 2 ? '#cfa57f' : '#e3c3a2');
    banda(c, ['#8f6040', '#c9935f', '#d8a572', '#8f6040'], 12, 0, 488, 0, c => { c.moveTo(12, 262); c.bezierCurveTo(20, 340, 40, 400, 90, 412); c.lineTo(410, 412); c.bezierCurveTo(460, 400, 480, 340, 488, 262); }); for (let i = 1; i < 10; i++) trazo(c, 'rgba(90,55,40,.35)', 2, c => { const x = 12 + i * 47.6; c.moveTo(x, 330); c.lineTo(250 + (x - 250) * 0.82, 410); }); trazo(c, '#6d6480', 12, c => c.ellipse(250, 286, 231, 114, 0, 0.12, Math.PI - 0.12));
    elipse(c, 250, 262, 240, 132, '#b98352'); elipse(c, 250, 262, 222, 118, '#5f3578'); c.save(); c.beginPath(); c.ellipse(250, 262, 222, 118, 0, 0, TAU); c.clip(); const nivel = zumo * 0.9; for (const u of U) { const a = 1 - u.m * 0.6; elipse(c, u.x, u.y + 3, u.r * (1 + u.m * 0.3), u.r * a, oscurecer(u.k, 0.25)); elipse(c, u.x, u.y, u.r * (1 + u.m * 0.3), u.r * a, u.k); if (u.m < 0.7) elipse(c, u.x - 5, u.y - 6 * a, 3.6, 2.6 * a, 'rgba(255,255,255,.55)'); } c.globalAlpha = nivel * 0.62; elipse(c, 250, 262, 222, 118, '#8d4fb2'); c.globalAlpha = 1; for (let i = 0; i < 6; i++) if (nivel > 0.15) trazo(c, `rgba(220,180,240,${nivel * 0.5})`, 2.4, c => c.ellipse(110 + i * 58, 300 + Math.sin(i * 2 + t) * 18, 22, 6, 0, 0.3, 2.4)); [0, 1].sort((a, b) => pies[a] - pies[b]).forEach(i => pierna(i, t)); c.restore(); [0, 1].forEach(i => { c.save(); c.beginPath(); c.rect(0, 0, 500, 158); c.clip(); pierna(i, t); c.restore(); }); trazo(c, '#e0b080', 9, c => c.ellipse(250, 262, 231, 125, 0, 0.35, Math.PI - 0.35)); motas.dibujar(c);
    // La garrafa que se va llenando
    trazo(c, '#8f6040', 13, c => { c.moveTo(478, 250); c.lineTo(536, 268); }); if (ve > 0.02 && ve < zumo - 0.004) trazo(c, '#a063c4', 7, c => { c.moveTo(538, 270); c.quadraticCurveTo(562, 274, 562, 300); }); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.roundRect(522, 246, 84, 152, 26); c.fill(); c.save(); c.beginPath(); c.roundRect(528, 252, 72, 140, 21); c.clip(); const y = 392 - 138 * ve; banda(c, ['#a86bd0', '#74408f'], 0, y, 0, 392, c => { c.moveTo(520, 400); c.lineTo(520, y); for (let x = 520; x <= 610; x += 6) c.lineTo(x, y + Math.sin(x * 0.12 + t * 4) * 2); c.lineTo(610, 400); }); c.restore(); trazo(c, 'rgba(255,255,255,.9)', 3, c => c.roundRect(522, 246, 84, 152, 26)); caja(c, 538, 262, 9, 104, 4, 'rgba(255,255,255,.55)'); caja(c, 543, 226, 42, 24, 7, '#fff'); 
  };
  const bucle = ms => { if (!vivo) return; const dt = Math.min(0.05, (ms - antes) / 1000 || 0.016); antes = ms; for (const i of [0, 1]) pies[i] = Math.max(0, pies[i] - dt * 3.4); ve += (zumo - ve) * Math.min(1, dt * 5); motas.paso(dt); dibujar(ms / 1000); requestAnimationFrame(bucle); };
  l.addEventListener('pointerdown', e => { const r = l.getBoundingClientRect(); pisa((e.clientX - r.left) / r.width * W < 250 ? 0 : 1); }); const tecla = e => { const i = { KeyA: 0, ArrowLeft: 0, KeyD: 1, ArrowRight: 1 }[e.code] ?? (e.code === 'KeyE' ? 1 - Math.max(0, ultimo) : null); if (i == null || e.repeat) return; e.preventDefault(); pisa(i); }; window.addEventListener('keydown', tecla);
  const acabar = () => { cerrar(); const s = F.estadoFiestas(), hoy = juego.partida.dia; if (s.pisada !== hoy) { s.pisada = hoy; dar('mosto', 2); aviso('Dos botellas de mosto recién pisado, para ti'); } else aviso('Más mosto para la fiesta. ¡Qué bien pisas!'); fin('uvas'); };
  const cerrar = abrirVentana({ titulo: 'Pisar la uva', clase: 'puesto taller-fiesta', contenido: el('div', { class: 'cuerpo' }, el('p', {}, `Un pie y luego el otro: toca a un lado y a otro del lagar${pantalla.tactil ? '' : ', o usa las flechas'}.`), l), alCerrar: () => { vivo = false; window.removeEventListener('keydown', tecla); } }); dibujar(0); requestAnimationFrame(bucle);
}

// ---------- Navidad: el árbol ----------
const fotos = {}; const foto = t => { if (!fotos[t]) { const o = new Obra(); adorno(o, t, 0.3); fotos[t] = iconoGrupo(o.malla(material()), 54, [-0.15, 0.1, 1]); } const a = fotos[t], l = el('canvas', { width: a.width, height: a.height, style: { width: '54px', height: '54px' } }); l.getContext('2d').drawImage(a, 0, 0); return l; };
function arbol(mundo, fin) {
  const [x, y] = F.sitios('invierno').sitio, a = () => F.estadoFiestas().arbol, vista = { x: x - 24, z: y - 21, y: 0.9, d: 13.6, inc: 0.24, giro: 0.86 }; mundo.gente.visible = mundo.senales.visible = false; // que nadie tape el árbol
  let puestos = 0; const cuenta = el('p', { class: 'nota' }), pintar = () => { cuenta.textContent = a().adornos.length >= MAX_ADORNOS ? 'El árbol está lleno. Puedes quitar alguno para cambiarlo.' : `Adornos puestos: ${a().adornos.length} de ${MAX_ADORNOS}. Toca uno para colgarlo.`; }; pintar();
  const gira = s => el('button', { class: 'redondo', 'aria-label': s < 0 ? 'Ver el árbol más a la izquierda' : 'Ver el árbol más a la derecha', svg: s < 0 ? ICONOS.girarI : ICONOS.girarD, onclick: () => { const meta = Math.max(0.1, Math.min(2.1, vista.giro + s * 0.5)), de = vista.giro; mundo.efecto(0.4, q => { vista.giro = de + (meta - de) * q; }); } });
  panel(mundo, 'El árbol de la plaza', vista, el('div', { class: 'mandos-fiesta' }, el('div', { class: 'catalogo' }, Object.entries(ADORNOS_ARBOL).map(([t, nombre]) => el('button', { class: 'celda', onclick: () => { if (F.adornar(t)) { puestos++; suena('campanilla'); } pintar(); } }, foto(t), el('span', {}, nombre)))),
    el('div', { class: 'fila' }, segmentos(LUCES_ARBOL, () => a().luces, v => F.lucesArbol(v), 'Luces'), gira(-1), gira(1), el('button', { class: 'boton', onclick: () => { F.desadornar(); suena('quita'); pintar(); } }, 'Quitar el último')), cuenta), () => { mundo.gente.visible = mundo.senales.visible = true; if (puestos) fin('arbol'); });
}
export const ACTIVIDADES = { alfombra, fuegos, uvas, arbol };
