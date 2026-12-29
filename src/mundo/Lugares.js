// Las zonas de fuera del pueblo, en el mundo: lo que hay en cada una, lo que se mueve y lo que solo se dibuja de cerca.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { EDIFICIOS } from '../datos/mapa.js';
import { ACUEDUCTO, BALSAS, CANTERA, COLUMPIO, COSAS_ZONA, FAROLAS_ZONA, FLAMENCOS, FUENTES, LUCES_ZONA, medidaIsla, MOSAICO, medidaPoza, MUELLES, PARQUE, PENAS, PETANCA, TEATRO, POZAS, PUENTE_NORTE, VINAS, ZONAS, zonasEn } from '../datos/zonas.js';
import { aMano, juego, levantada, sesion } from '../nucleo/estado.js';
import { al } from '../nucleo/eventos.js';
import { azarCon } from '../nucleo/util.js';
import { G, material, Obra, soltar, U, X3, Z3 } from '../tres/obra.js';
import { banco, farola, PONER } from '../tres/cosas.js';
import { pisada, roca } from '../tres/terreno.js';
import * as M from '../tres/zonas.js';
import * as K from '../tres/comarca.js';
import { PONER_NORTE, termas } from '../tres/norte.js';
import { PONER_TOLDOS } from '../tres/valdetoldos.js';
import { bloquear, enPueblo, libre, PUEBLO } from './rutas.js';
import { parcelaEn } from './zonas.js';

const GIROS = [0, Math.PI / 2, Math.PI, -Math.PI / 2];   // sur, este, norte, oeste
export class Zonas {
  constructor(escena) {
    this.e = escena; this.g = {}; this.luces = []; this.t = 0; this.cabras = []; this.cerdos = []; this.pueblo = new T.Group(); escena.fuera.add(this.pueblo); this.cosas = [];
    for (const d of COSAS_ZONA) {
      const x = d.x * C, y = d.y * C, [w, h] = d.choque || { cartel: [22, 8], banco: [54, 12], roca: [30, 14] }[d.tipo] || [0, 0]; if (w) bloquear(x - w / 2, y - h, w, h); if (!d.accion && !d.texto) continue;
      const i = { ...d, id: d.id || (d.accion !== 'pescar' ? d.accion : undefined), obraDe: d.zona, verbo: d.verbo || (d.tipo === 'cartel' ? 'Leer' : 'Descansar'), x, y, zona: [x - Math.max(w, 24) / 2, y - Math.max(h, 10), Math.max(w, 24), Math.max(h, 10)], alto3: d.alto3 ?? (d.tipo === 'cartel' ? 1.2 : d.tipo === 'banco' ? 0.9 : 0.6), caja: null }; this.cosas.push(i); escena.interactivos.push(i);
    }
    // Ruinas: gradas y pilares
    const { x: tx, y: ty, r } = TEATRO; for (let a = 0; a <= 40; a++) for (let q = r - 2.2; q < r + 0.2; q += 0.4) { const g = Math.PI + a / 40 * Math.PI; bloquear((tx + Math.cos(g) * q) * C - 8, (ty + Math.sin(g) * q) * C - 8, 16, 16); } for (const a of [-1, 1]) bloquear((tx + a * 3.2) * C - 10, (ty + 1.8) * C - 12, 20, 14);
    for (let y = ACUEDUCTO.y0; y <= ACUEDUCTO.y1; y += 3.2) bloquear((ACUEDUCTO.x - 0.55) * C, (y - 0.55) * C, 1.1 * C, 1.1 * C); bloquear((MOSAICO.x - 2.7) * C, (MOSAICO.y - 5.35) * C, 5.4 * C, 0.5 * C);
    // La comarca: cantera, peñascos, cepas y las patas de los flamencos
    { const Q = CANTERA; bloquear((Q.x - Q.ancho / 2) * C, Q.y * C, Q.ancho * C, (Q.fondo + 0.3) * C); for (const [a, b, s] of PENAS) bloquear((a - s * 1.15) * C, (b - 0.2 - s * 0.7) * C, s * 2.3 * C, s * 1.5 * C); for (const h of VINAS.hileras) bloquear(VINAS.x * C, h * C - 6, VINAS.ancho * C, 12); for (const [a, b] of FLAMENCOS) bloquear(a * C - 5, b * C - 5, 10, 10); }
    // Las termas: el agua no se pisa; se entra desde la orilla. Y el puente de tablas del norte
    for (const p of POZAS) for (let a = -p.rx - 0.5; a < p.rx + 0.5; a += 0.5) for (let b = -p.ry - 0.5; b < p.ry + 0.5; b += 0.5) if (Math.hypot((a + 0.25) / p.rx, (b + 0.25) / p.ry) < 1.02) bloquear(Math.round((p.x + a) * 2) * 16, Math.round((p.y + b) * 2) * 16, 16, 16);
    { const p = PUENTE_NORTE; bloquear((p.x - p.ancho / 2) * C, (p.y - p.alto / 2) * C, p.ancho * C, p.alto * C, 0); for (const s of [-1, 1]) bloquear((p.x - p.ancho / 2) * C, (p.y + s * (p.alto / 2 + 0.25)) * C - 8, p.ancho * C, 16); }
    const pon = (id, accion, verbo, nombre, x, y, w, h, alto3 = 1, mas = {}) => { const i = { id, accion, verbo, nombre, obraDe: mas.obraDe || id.split('_')[0], x: x * C, y: y * C, zona: [x * C - w / 2, y * C - h, w, h], alto3, ...mas }; escena.interactivos.push(i); return i; };
    pon('petanca', 'petanca', 'Jugar a la petanca', 'Campo de petanca', PETANCA.x, PETANCA.y + 0.6, 120, 40, 0.8); pon('parque', 'columpio', 'Columpiarse', 'Columpio', COLUMPIO.x, COLUMPIO.y + 0.5, 60, 20, 1.2); POZAS.forEach((p, i) => pon(`termas_${i}`, 'terma', 'Bañarse', 'Agua caliente', p.x, p.y + p.ry * 0.8, p.rx * 40, p.ry * 58, 0.7, { poza: i })); FUENTES.forEach(([x, y], i) => pon(`fuentes_${i}`, 'beber', 'Beber', 'Fuente', x, y, 40, 16, 1.7));
    al('levantada', () => { this.choques(); }); al('dia', () => { if (juego.partida) juego.partida.zonas.cometa = null; }); this.choques();
  }
  /** Lo que pone el pueblo ocupa sitio solo cuando está hecho. */
  choques() {
    const v = id => (levantada(id) ? 1 : 0), f = v('fuentes'), p = v('parque'), P = PARQUE; for (const [x, y] of FUENTES) bloquear(x * C - 22, y * C - 16, 44, 16, f, PUEBLO); for (const [x, y] of FAROLAS_ZONA) bloquear(x * C - 6, y * C - 8, 12, 10, v('farolas'), PUEBLO); bloquear((PETANCA.x - 2.9) * C, (PETANCA.y - 1.65) * C, 26, 10, v('petanca'), PUEBLO);
    for (const [a, b, w, h] of [[-P.ancho / 2, -P.alto / 2 - 0.1, P.ancho, 0.3], [P.ancho / 2 - 0.15, -P.alto / 2, 0.3, P.alto], [-0.3, -0.8, 1.7, 0.6], [1.2, 0.1, 1.7, 0.5], [0, 0.45, 1.4, 0.9]]) bloquear((P.x + a) * C, (P.y + b) * C, w * C, h * C, p, PUEBLO);
  }
  /** ¿Hay aquí algo que un árbol taparía o pisaría? */
  ocupa(x, y, m, fin = 99) { const { x: tx, y: ty, r } = TEATRO; return Math.hypot(x - tx, y - ty) < r + m || y > ty && y < ty + 5 && Math.abs(x - tx) < 4 || Math.abs(x - ACUEDUCTO.x) < 1.4 && y > 6 && y < fin || Math.abs(x - MOSAICO.x) < 5 + m && y > MOSAICO.y - 6 && y < MOSAICO.y + 9.5 || Math.abs(x - 69.5) < 6.5 && y < 0 && y > -6 || Math.abs(x - PETANCA.x) < 3.4 + m && y > PETANCA.y - 2 && y < PETANCA.y + 4.4 || y < 0 && Math.abs(x - 14) < 3 && y > -20 && y < -10
    || Math.abs(x - CANTERA.x) < CANTERA.ancho / 2 + m && y < CANTERA.y + CANTERA.fondo + 1.6 && y > 0 || PENAS.some(([a, b, s]) => Math.hypot(x - a, y - b) < s * 1.3 + m) || x > VINAS.x - m && x < VINAS.x + VINAS.ancho + m && y > 40.6 && y < 47 + m || x > 78.6 - m && x < 95.4 + m && y > 45 && y < 52.4 || y < -28 && (medidaPoza(x, y) < 1.5 || Math.abs(x + 9) < 2.6 + m && y > -51 && y < -42 || Math.abs(x - 104) < 3.6 + m && y > -53 && y < -45 || Math.abs(x - 111) < 2 + m && y > -48 && y < -42 || Math.abs(x - PUENTE_NORTE.x) < 4.5 && Math.abs(y - PUENTE_NORTE.y) < 2); }

  construir() {
    const e = this.e.estacion, lamp = this.e.luz.lamparas, r = azarCon(29); for (const g of Object.values(this.g)) soltar(g); this.g = {}; for (const id of Object.keys(ZONAS)) { this.g[id] = new T.Group(); this.e.fuera.add(this.g[id]); }
    for (const id of Object.keys(ZONAS)) { const o = new Obra(), luz = new Obra(), g = this.g[id]; for (const d of COSAS_ZONA) if (d.zona === id) { const x = d.x - 24, z = d.y - 21; if (M.PONER_ZONA[d.tipo]) M.PONER_ZONA[d.tipo](o, x, z, e, r, d); else if (K.PONER_COMARCA[d.tipo]) K.PONER_COMARCA[d.tipo](o, x, z, e, r); else if (PONER_NORTE[d.tipo]) PONER_NORTE[d.tipo](o, x, z, e, r); else if (PONER_TOLDOS[d.tipo]) PONER_TOLDOS[d.tipo](o, luz, x, z, e, r); else if (d.tipo === 'banco') banco(o, x, z - 0.15, 0); else if (d.tipo === 'roca') roca(o, x, z - 0.2, 0.42, e, r); else if (d.tipo === 'estatua') M.pedestal(o, x, z); else if (d.tipo !== 'aguaPesca') PONER[d.tipo]?.(o, x, z, e, r); } g.add(o.malla(M.CALADO)); if (luz.i.length) g.add(luz.malla(lamp, { da: false })); }
    this.g.molino.add(M.prado(e)); const lago = M.lago(e); this.g.puente.add(lago); this.tic = lago.userData.tic; this.g.olivar.add(M.ruinas(e)); this.g.vinedo.add(K.vinedo(e)); this.g.sierra.add(K.sierra(e)); this.g.salinas.add(K.salinas(e)); { const t = termas(e); this.g.termas.add(t); this.vapor = t.userData.tic; }
    { const geo = [K.flamenco(false).geometria(), K.flamenco(true).geometria()]; this.flamencos = FLAMENCOS.map(([x, y, a], i) => { const m = new T.Mesh(geo[i % 2], M.CALADO); m.position.set(x - 24, 0.02, y - 21); m.rotation.y = a; m.userData.a = a; m.castShadow = true; this.g.salinas.add(m); return m; }); }
    this.cerdos = [['#5f5360', '#7d6f7c'], ['#7a5f58', '#9a7d72'], ['#54505f', '#8a7f8c'], ['#e3a9a6', '#f0c2bd']].map(([a, b], i) => { const m = K.cerdo(a, b), o = this.cerdos[i] || { x: (89 + i * 2.2) * C, y: (-22.4 + (i % 2) * 2.6) * C, espera: i, ang: i * 2, anda: 0, nombre: ['Bellota', 'Encina', 'Jaro', 'Rosita'][i], accion: 'cabra', cerdo: true, verbo: 'Acariciar', alto3: 0.9, mascotaZona: true, prado: true }; o.m = m; m.scale.setScalar(i === 3 ? 0.78 : 1.1); o.zona = [o.x - 10, o.y - 8, 20, 14]; this.g.dehesa.add(m); return o; });
    // Ondas para pescar
    this.ondas = COSAS_ZONA.filter(d => d.tipo === 'aguaPesca').flatMap(d => [0, 1, 2].map(i => { const m = new T.Mesh(new T.RingGeometry(0.42, 0.47, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false })); m.position.set(d.x - 24, -0.25, d.y - 21.3); m.userData.t = i / 3; this.g[d.zona].add(m); return m; }));
    this.fuego = M.llama(); this.fuego.position.set(44, 0.12, -24.85); this.g.puente.add(this.fuego);
    this.estatuas = {}; for (const d of COSAS_ZONA) if (d.tipo === 'estatua') { const m = this.estatuas[d.estatua] = M.estatua(d.estatua); m.position.set(d.x - 24, 0, d.y - 21.28); this.g.olivar.add(m); }
    { const o = new Obra(); o.pon(G.torno([[0.24, 0], [0.22, 0.05], [0.15, 0.13], [0.12, 0.28], [0.05, 0.34], [0, 0.35]], 20), '#e0b45a', { y: -0.4 }, 0.2); o.pon(G.bola(8), '#8f6a3a', { y: -0.4, s: 0.05 }); const m = this.campana = o.malla(M.CALADO); m.position.set(-6.4, 1.76, 59.1); this.g.embarcadero.add(m); }
    this.cabras = [['#fffaf2', '#c79a77'], ['#e6cdb0', '#8f6a52'], ['#d9d0cc', '#7d7079']].map(([a, b], i) => { const m = M.cabra(a, b), v = this.cabras[i], o = v || { x: (14 + i * 3) * C, y: (80 + i * 1.6) * C, espera: i, ang: i * 2, anda: 0, nombre: ['Bruma', 'Nuez', 'Sirena'][i], accion: 'cabra', verbo: 'Acariciar', alto3: 1.1, mascotaZona: true }; o.m = m; m.scale.setScalar(i === 1 ? 0.8 : 1); o.zona = [o.x - 10, o.y - 8, 20, 14]; this.g.embarcadero.add(m); return o; });
    this.pintar(); this.trozos = null;
  }
  /** Lo que cambia con las obras o con la partida: pasos, muelles, farolas, parque, fuentes, estatuas y mosaico. */
  pintar() {
    if (!this.g.molino) return; const e = this.e.estacion, r = azarCon(37), o = new Obra(), luz = new Obra(), z = juego.partida?.zonas; soltar(this.pueblo); this.pueblo = new T.Group(); this.e.fuera.add(this.pueblo); this.luces = [];
    M.pasoMolino(o, luz, levantada('molino'), e, r); M.pasoOlivar(o, luz, levantada('olivar'), e, r); M.puentePiedra(o, luz, levantada('puente'), e, r); for (const id of K.PASOS_COMARCA) K.pasoComarca(o, luz, id, levantada(id), e, r); for (const m of MUELLES) if (levantada(m.obra)) M.muelle(o, luz, m, r);
    if (levantada('molino')) this.luces.push({ x: 5.2, y: 1.6, z: -20.8, fuerza: 0.8 }); if (levantada('olivar')) this.luces.push({ x: -24.2, y: 2.2, z: -2.4, fuerza: 0.8 }); if (levantada('puente')) this.luces.push({ x: 14.9, y: 1.2, z: -33, fuerza: 0.7 }, { x: 21.7, y: 1.2, z: -33, fuerza: 0.7 });
    for (const [id, l] of Object.entries(LUCES_ZONA)) if (levantada(id)) for (const [x, y, alto, fuerza] of l) this.luces.push({ x: x - 24, y: alto, z: y - 21, fuerza });
    if (levantada('farolas')) for (const [x, y] of FAROLAS_ZONA) { farola(o, luz, x - 24, y - 21); this.luces.push({ x: x - 24, y: 2.35, z: y - 21 }); }
    if (levantada('parque')) { M.parque(o, e, r); this.asiento = M.asientoColumpio(); this.pueblo.add(this.asiento); } else this.asiento = null; if (levantada('fuentes')) for (const [x, y] of FUENTES) M.fuentePared(o, x - 24, y - 21, e); if (levantada('petanca')) M.cosasPetanca(o, e);
    this.pueblo.add(o.malla(M.CALADO), luz.malla(this.e.luz.lamparas, { da: false }));
    // Ruinas: hacia dónde mira cada estatua, la trampilla y el mosaico
    const orden = ['pescador', 'molinera', 'pastora', 'viejo']; orden.forEach((id, i) => { this.estatuas[id].rotation.y = GIROS[z?.estatuas[i] ?? 0]; });
    for (const m of [this.tapa, this.suelo]) if (m) { m.traverse(q => { q.material?.map?.dispose(); }); soltar(m); } this.tapa = M.trampilla(!!z?.cofre); this.tapa.position.set(-41.6, 0, 4.6); this.suelo = M.mosaico(z?.mosaico || 0, MOSAICO.teselas); this.g.olivar.add(this.tapa, this.suelo);
    for (const i of this.e.exteriores || this.e.interactivos) if (i.obraDe) i.oculto = !(i.amarre ? levantada : aMano)(i.obraDe) || i.accion === 'cofre' && !!z?.cofre; this.trozos = null;
  }
  girar(id, a) { const m = this.estatuas[id], de = m.rotation.y, d = Math.atan2(Math.sin(GIROS[a] - de), Math.cos(GIROS[a] - de)); this.e.efecto(0.55, q => { m.rotation.y = de + d * q * q * (3 - 2 * q); }); }
  get sitioColumpio() { return { x: COLUMPIO.x * C, y: (COLUMPIO.y + 0.4) * C }; }
  /** Dónde está ahora el asiento del columpio, para sentar a quien juega. */
  asientoAhora() { if (!this.asiento) return null; const { rotation: { x: g }, position: q } = this.asiento, l = 1.33; return { x: q.x - 0.4, y: q.y - Math.cos(g) * l, z: q.z - Math.sin(g) * l }; }
  tocarCampana() { this.toque = 1; }
  columpiar(seg = 7) { this.vaiven = seg; }

  // ---------- Cada fotograma ----------
  /** Esconde lo que queda lejos: así el mapa grande no pesa más que el pequeño. todo: enseña todo (para el plano). */
  repasar(todo = false, prisa = todo) {
    if (!this.trozos) this.vivos = null; this.trozos ??= [...this.e.terreno.children, ...this.e.modelos[1].children].filter(m => m.userData.lejos); const f = this.e.cam.foco;
    // Lo que lleva un rato sin verse sale de la memoria de la gráfica (texturas del suelo y geometrías) y vuelve solo al acercarse
    if (!this.vivos) { this.vivos = new Map(); for (const m of this.trozos) { const k = m.userData.baldosa || m.geometry; if (!this.vivos.has(k)) this.vivos.set(k, { ver: false, puesta: false, fuera: 0 }); } } for (const v of this.vivos.values()) v.ver = false; const cerca = [];
    for (const m of this.trozos) { const s = m.boundingSphere || m.geometry.boundingSphere; const d = Math.hypot(s.center.x - f.x, s.center.z - f.z) - m.userData.lejos - s.radius; m.visible = todo || d < 0; if (!todo && d >= 0 && d < 9) cerca.push(m); if (m.visible || d < 9) this.vivos.get(m.userData.baldosa || m.geometry).ver = true; }
    for (const [k, v] of this.vivos) { if (v.ver) { v.puesta = true; v.fuera = 0; } else if (v.puesta && ++v.fuera > 15) { v.puesta = false; if (k.mapa) { k.mapa.dispose(); k.l.forEach(m => m.geometry.dispose()); } else k.dispose(); } }
    for (const [id, Q] of Object.entries(ZONAS)) { const [x, y, w, h] = Q.caja, dx = Math.max(x - 24 - f.x, f.x - (x + w - 24), 0), dz = Math.max(y - 21 - f.z, f.z - (y + h - 21), 0); const g = this.g[id], d = Math.hypot(dx, dz), tope = id === 'embarcadero' ? 60 : id === 'puente' ? 36 : 40; g.visible = todo || d < tope; if (!g.visible && d < tope + 12) cerca.push(g); if (d < tope + 12) g.userData.puesta = true; else if (g.userData.puesta && d > tope + 20) { g.userData.puesta = false; g.traverse(o => o.geometry?.dispose()); } }
    // Las casas de Valdetoldos son muchas y están juntas: con las mismas reglas
    const { casas } = this.e; let hecho = false; EDIFICIOS.forEach((b, i) => { if (!b.lejos) return; const d = this.e.lejosDe(b); if (!casas[i] && (todo || d < 46) && (prisa || !hecho) && (!b.obra || levantada(b.obra))) { this.e.pintarEdificio(b, true); hecho = true; } /* de una en una, para que no se note */ const g = casas[i]; if (!g) return; g.visible = todo || d < 38; if (!g.visible && d < 46) cerca.push(g); if (d < 46) g.userData.puesta = true; else if (g.userData.puesta && d > 58) { g.userData.puesta = false; g.traverse(o => o.geometry?.dispose()); } });
    if (!todo) this.e.precarga?.repasar(cerca);
  }
  actualizar(dt) {
    const e = this.e; if (e.lugar || !this.g.molino) return; if ((this.t -= dt) < 0) { this.t = 0.3; this.repasar(); this.descubrir(); } const t = U.tiempo.value, i = e.casas.find(c => c?.userData.aspas); if (i) i.userData.aspas.rotation.z = -t * (0.5 + (e.tiempoQueHace?.ahora?.lluvia || 0) * 0.8);
    for (const m of this.ondas) { const q = (t * 0.35 + m.userData.t) % 1; m.scale.setScalar(0.3 + q * 1.1); m.material.opacity = Math.sin(q * Math.PI) * 0.7; }
    if (this.g.puente.visible) { this.tic(t); this.fuego.visible = (e.noche || 0) > 0.25; this.fuego.children.forEach((m, k) => { const s = 1 + Math.sin(t * (9 + k * 3) + k) * 0.13; m.scale.set(1 / s, s, 1 / s); m.rotation.z = Math.sin(t * 6 + k * 2) * 0.08; }); }
    if (this.g.termas.visible) this.vapor(t); if (this.toque > 0) { this.toque -= dt * 0.4; this.campana.rotation.x = Math.sin(this.toque * 26) * 0.5 * Math.max(0, this.toque); }
    if (this.asiento) { this.vaiven = Math.max(0, (this.vaiven || 0) - dt); const a = this.vaiven ? 0.55 * Math.min(1, this.vaiven / 1.5) * Math.min(1, (7 - this.vaiven) / 1.5 + 0.1) : 0.03; this.asiento.rotation.x = Math.sin(t * 2.6) * a; }
    if (this.g.embarcadero.visible) for (const c of this.cabras) this.pasear(c, dt, t); if (this.g.dehesa.visible) for (const c of this.cerdos) this.pasear(c, dt, t);
    if (this.g.salinas.visible) this.flamencos.forEach((m, i) => { m.rotation.y = m.userData.a + Math.sin(t * 0.35 + i * 1.9) * 0.5; m.rotation.x = Math.sin(t * 0.9 + i) * 0.03; }); this.volar(dt, t);
  }
  /** Apunta por dónde se ha pasado: en el mapa del menú, esa zona deja de estar tapada. */
  descubrir() { const z = juego.partida?.zonas, x = this.e.jug.x / C, y = this.e.jug.y / C; if (!z || !sesion.jugando) return; for (const id of zonasEn(x, y)) if (!z.vistas.includes(id)) z.vistas.push(id); }
  pasear(c, dt, t) {
    const quieto = c.mimo > 0; c.mimo = Math.max(0, (c.mimo || 0) - dt); if (!c.a && !quieto && (c.espera -= dt) < 0) { for (let k = 0; k < 12; k++) { const a = Math.random() * 6.28, d = (1 + Math.random() * 3) * C, x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d; if ((c.prado ? x > 85 * C && x < 114 * C && y > -26 * C && y < -3 * C && !parcelaEn(x, y, 20) : medidaIsla(x / C, y / C) < 0.72) && enPueblo(() => libre(x, y) && libre((x + c.x) / 2, (y + c.y) / 2))) { c.a = [x, y]; break; } } c.espera = 2 + Math.random() * 5; }
    let v = 0; if (c.a && !quieto) { const dx = c.a[0] - c.x, dy = c.a[1] - c.y, d = Math.hypot(dx, dy), q = Math.min(d, 26 * dt); if (d < 2 || !enPueblo(() => libre(c.x + dx / d * q * 3, c.y + dy / d * q * 3))) c.a = null; else { c.x += dx / d * q; c.y += dy / d * q; c.ang = Math.atan2(dx, dy); v = 1; } }
    c.anda += (v - c.anda) * Math.min(1, dt * 8); c.zona[0] = c.x - 10; c.zona[1] = c.y - 8; const m = c.m; m.position.set(X3(c.x), pisada(X3(c.x), Z3(c.y)), Z3(c.y)); let g = c.ang - m.rotation.y; g = Math.atan2(Math.sin(g), Math.cos(g)); m.rotation.y += g * Math.min(1, dt * 5); m.userData.patas.forEach((p, i) => { p.rotation.x = Math.sin(t * 9 + (i % 3 ? 3.14 : 0)) * 0.45 * c.anda; }); if (quieto) m.position.y += Math.abs(Math.sin(t * 8)) * 0.06;
  }
  get usables() { return [...(levantada('embarcadero') ? this.cabras : []), ...this.cerdos]; }

  // ---------- La cometa ----------
  volar(dt, t) {
    const k = juego.partida?.zonas.cometa, ver = k != null && !this.e.barca.on && !this.e.fotos?.selfie; if (this.kDe !== k) { this.kDe = k; if (this.com) { soltar(this.com); soltar(this.hilo); this.com = null; } if (k != null) { const o = new Obra(), [a, b] = COMETAS[k]; M.cometa(o, { s: 0.9 }, a, b); this.com = o.malla(material({ hojas: true }), { recibe: false }); this.hilo = new T.Line(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(39), 3)), new T.LineBasicMaterial({ color: '#fffaf0' })); this.hilo.frustumCulled = false; this.e.fuera.add(this.com, this.hilo); this.com.position.set(this.e.pos.x, 2, this.e.pos.z); } }
    if (!this.com) return; this.com.visible = this.hilo.visible = ver; const { x, z } = this.e.pos, a = this.e.jug.ang, m = this.com.position, w = 1 - Math.exp(-dt * 1.5), corre = this.e.jug.andando ? 1 : 0; this.sube = (this.sube ?? 0) + (corre - (this.sube ?? 0)) * Math.min(1, dt * 0.6);
    const X = x + 1.9 + Math.sin(t * 0.7) * 0.7, Y = 2.5 + this.sube * 0.9 + Math.sin(t * 1.3) * 0.25, Z = z - 1.2 + Math.cos(t * 0.5) * 0.6; m.x += (X - m.x) * w; m.y += (Y - m.y) * w; m.z += (Z - m.z) * w; this.com.rotation.set(-0.35, 0.2 + Math.sin(t * 0.9) * 0.2, -0.35 + Math.sin(t * 1.7) * 0.16);
    const p = this.hilo.geometry.attributes.position, hx = x + Math.cos(a) * 0.24, hz = z - Math.sin(a) * 0.24, hy = 0.75 + (this.e.yo?.alto || 0); for (let i = 0; i < 13; i++) { const q = i / 12; p.setXYZ(i, hx + (m.x - hx) * q, hy + (m.y - hy) * q - Math.sin(q * Math.PI) * 0.35, hz + (m.z - hz) * q); } p.needsUpdate = true;
  }
}
export const COMETAS = [['#ec6a5c', '#ffd76a'], ['#6fb0c8', '#fffaf0'], ['#b58ad6', '#ffd0dc'], ['#6fae7a', '#f4c25e']];
