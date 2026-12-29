// Los animales en el mundo: mascotas que te siguen, animales de la granja, colmenas y los tres del refugio.
import { datosSala, salasDe } from '../nucleo/casa.js';
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C, VEL_ANDAR, VEL_CORRER } from '../config.js';
import { MASCOTAS, GANADO, GRANJA, CORRAL, PRADO, DIVISION, COMEDERO, EDIFICIOS_GRANJA, SITIOS_COLMENA } from '../datos/animales.js';
import { juego, enPausa } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import { dar } from '../nucleo/inventario.js';
import { suena } from '../nucleo/sonido.js';
import { elegir, limitar } from '../nucleo/util.js';
import * as A from '../nucleo/animales.js';
import { Bicho, altoDe, colmena, crearAbeja } from '../tres/animales.js';
import { crearGranja } from '../tres/granja.js';
import { G, Obra, X3, Z3, material, soltar } from '../tres/obra.js';
import { senal } from '../arte/senales.js';
import { cromo, saltar } from './Huerta.js';
import { bloquear, buscarRuta, cercaLibre, enPueblo, libre, PUEBLO } from './rutas.js';
import { PARCELAS } from '../datos/construir.js';
import { MUEBLES } from '../datos/muebles.js';
import { enVia } from '../datos/tren.js';
import { medidas, partes } from '../nucleo/obras.js';
import { IX, IY } from './Interior.js';

const azar = (a, b) => a + Math.random() * (b - a), hora = () => juego.partida.minuto / 60, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const deNoche = () => hora() >= 20.5 || hora() < 6.5, PUERTA = { gallinero: [4.75, 36.75], establo: [9.6, 36.7] };
const zonaDe = o => ({ get() { return [o.x - 9, o.y - 6, 18, 10]; } });
let juguetes;
function juguete(id) { // pelota del perro y ovillo del gato
  if (!juguetes) { const p = new Obra(), o = new Obra(); p.pon(G.bola(16), (x, y) => (Math.abs(y) < 0.25 ? '#fffaf0' : '#e8604f'), { s: 0.085 }, 0); o.pon(G.bola(14), '#8a7fb0', { s: 0.09 }, 0); for (let i = 0; i < 7; i++) o.pon(G.aro(0.088, 0.009, 20), i % 2 ? '#a99ed0' : '#7469a0', { rx: i * 0.9, ry: i * 1.7 }, 0); juguetes = { pelota: p.geometria(), ovillo: o.geometria(), m: material() }; }
  const m = new T.Mesh(juguetes[id], juguetes.m); m.castShadow = true; return m;
}

export class Animales {
  constructor(escena) {
    this.e = escena; this.mascotas = []; this.ganado = []; this.colmenas = []; this.abejas = []; this.inquilinos = []; this.usables = []; this.clave = ''; this.giroPuerta = 0; this.casas = []; this.fuera = [];
    this.vallas(); this.fijos(); this.pintar();
    al('mascotas', () => this.ponerMascotas()); al('granja', () => this.refrescar()); al('dia', () => { this.amanece = true; }); al('mochila', () => { this.sucio = true; }); al('cuidado', () => { this.sucio = true; });
    al('carino', m => { const o = this.mascotas.find(o => o.m === m); if (o) { this.corazones(o, 9); o.bicho.alegre = 3; } });
  }

  // ---------- Lo fijo: choques, edificios y puerta ----------
  vallas() {
    const g = GRANJA, h = (x0, x1, y) => bloquear(x0 * C, y * C - 5, (x1 - x0) * C, 10, 1, PUEBLO), v = (x, y0, y1) => bloquear(x * C - 5, y0 * C, 10, (y1 - y0) * C, 1, PUEBLO), x1 = g.x + g.ancho, y1 = g.y + g.alto;
    h(g.x, g.entrada[0], g.y); h(g.entrada[1], x1 + 0.2, g.y); h(g.x, x1, y1); v(g.x, g.y, y1); v(x1, g.y, y1); h(DIVISION.x0, DIVISION.puerta[0], DIVISION.y); h(DIVISION.puerta[1], DIVISION.x1, DIVISION.y); v(DIVISION.x1, DIVISION.y, y1);
    bloquear((COMEDERO.x - 0.75) * C, (COMEDERO.y - 0.6) * C, 1.5 * C, 0.6 * C, 1, PUEBLO); bloquear(3.4 * C, 38.4 * C, 1.1 * C, 0.5 * C, 1, PUEBLO);
  }
  /** Edificios, comedero y puerta como cosas que se usan. */
  fijos() {
    const e = this;
    this.cosas = Object.entries(EDIFICIOS_GRANJA).map(([id, b]) => { const x = b.x * C, y = b.y * C, w = b.ancho * C, colmenar = id === 'colmenar'; return { id: colmenar ? id : `g_${id}`, edificio: id, animal: true, accion: 'edificio', x, y, pesa: 6, alto3: 1.2, zona: colmenar ? [x - 10, y - 6, 20, 8] : [x - w / 2, y - b.fondo * C, w, b.fondo * C], get caja() { return A.granja()[id] && !colmenar ? [x - w / 2, y - b.fondo * C, w, b.fondo * C, b.alto3] : [x - 14, y - 8, 28, 14, 1.1]; }, get verbo() { return A.granja()[id] ? `Ver ${b.nombre.toLowerCase()}` : `Construir ${b.nombre.toLowerCase()}`; }, nombre: '' }; });
    this.comedero = { id: 'comedero', animal: true, accion: 'comedero', x: COMEDERO.x * C, y: COMEDERO.y * C, zona: [(COMEDERO.x - 0.7) * C, (COMEDERO.y - 0.5) * C, 1.4 * C, 0.5 * C], alto3: 0.85, nombre: '', get oculto() { return !A.comen().length; }, get verbo() { return A.conHambre().length ? 'Dar de comer' : 'Ya han comido todos'; } };
    const px = (DIVISION.puerta[0] + DIVISION.puerta[1]) / 2 * C; this.puerta = { id: 'prado', animal: true, accion: 'prado', x: px, y: DIVISION.y * C, zona: [px - 26, DIVISION.y * C - 5, 52, 10], alto3: 0.9, pesa: 3, nombre: '', get oculto() { return !A.comen().some(a => !A.fuera(a)) || A.pradoAbierto() || deNoche(); }, verbo: 'Sacar a pastar' };
    this.cosas.push(this.comedero, this.puerta); this.avisoComida = cromo('pienso', 0.5); this.avisoComida.visible = false; this.avisoComida.position.set(X3(this.comedero.x), 1.25, Z3(this.comedero.y - 8)); e.e.fuera.add(this.avisoComida);
  }
  niveles() { const g = juego.partida?.granja; return { gallinero: g?.gallinero || 0, establo: g?.establo || 0, colmenar: g?.colmenar || 0 }; }
  /** Vuelve a modelar la granja: al cambiar la estación o ampliar algo. */
  pintar() {
    if (this.modelo) soltar(this.modelo); const n = this.niveles(); this.modelo = crearGranja(this.e.estacion, n, this.e.luz.casas); this.e.fuera.add(this.modelo); this.clave = JSON.stringify(n);
    for (const [id, b] of Object.entries(EDIFICIOS_GRANJA)) if (id !== 'colmenar') bloquear((b.x - b.ancho / 2) * C, (b.y - b.fondo) * C, b.ancho * C, b.fondo * C, n[id] ? 1 : 0, PUEBLO);
    this.colmenas.forEach(o => this.quitarColmena(o)); this.colmenas = []; if (juego.partida) this.refrescar(true);
  }
  quitarColmena(o) { soltar(o.g); o.globo?.removeFromParent(); if (!o.c) bloquear(o.x - 9, o.y - 14, 18, 16, 0, PUEBLO); }

  // ---------- Quién hay ----------
  empezar() { this.vaciar(); this.pintar(); this.ponerMascotas(); this.colocarGanado(); this.sucio = true; }
  vaciar() { for (const o of [...this.mascotas, ...this.ganado]) this.quitar(o); this.mascotas = []; this.ganado = []; this.salir(); }
  quitar(o) { o.bicho.quitar(); o.globo?.removeFromParent(); o.trasto?.removeFromParent(); }
  ponerMascotas() {
    const p = juego.partida; if (!p) return; const antes = this.mascotas; this.mascotas = p.mascotas.map(m => {
      const clave = `${m.variedad},${m.acc.tipo},${m.acc.color}`; let o = antes.find(o => o.m === m);
      if (!o) { o = { m, animal: true, accion: 'mascota', mascota: true, ruta: [], x: 0, y: 0, ang: 0, quieto: 0, espera: 1, busca: azar(25, 60), pesa: 12, alcance: 30, get nombre() { return this.trae ? '' : m.nombre; }, get verbo() { return this.trae ? `Coger lo que trae ${m.nombre}` : 'Estar con'; }, alto3: altoDe(m.tipo) + 0.12 }; Object.defineProperty(o, 'zona', zonaDe(o)); o.nuevo = true; }
      if (o.clave !== clave) { const b = new Bicho(m.tipo, A.variedad(m), { acc: m.acc }); if (o.bicho) { b.g.rotation.y = b.giro = o.bicho.giro; o.bicho.quitar(); } o.bicho = b; o.clave = clave; this.e.gente.add(b.g); } return o;
    });
    antes.filter(o => !this.mascotas.includes(o)).forEach(o => this.quitar(o)); if (this.e.jug) for (const o of this.mascotas) if (o.nuevo) { o.nuevo = false; this.junto(o); } this.repartir(); this.sucio = true;
  }
  /** ¿Se ve esta mascota donde está ahora quien juega? */
  presente(o) { if (o.m.sigue) return true; if (this.e.lugar !== 'casa') return false; const c = juego.partida.interiores.casa, cama = p => salasDe(c, p).some(k => datosSala(c, k).muebles.some(m => m.id === 'camita')); return this.e.sala.planta === (cama(1) && !cama(0) ? 1 : 0); }
  repartir() { for (const o of this.mascotas) { o.oculto = !this.presente(o); o.bicho.g.visible = !o.oculto; if (o.globo) o.globo.visible = !o.oculto; } }
  /** La pone cerca de quien juega, un poco por detrás. */
  junto(o) { const j = this.e.jug, i = this.mascotas.indexOf(o), a = (j.ang || 0) + Math.PI + (i - 1) * 0.8; [o.x, o.y] = cercaLibre(j.x + Math.sin(a) * 40, j.y + Math.cos(a) * 34); o.ruta = []; o.enCama = null; o.juego = null; o.trasto?.removeFromParent(); o.trasto = null; o.bicho.alto = undefined; }
  reunir() { for (const o of this.mascotas) this.junto(o); this.repartir(); this.colocarGanado(); }
  entrar(id) {
    this.salir(); this.repartir(); for (const o of this.mascotas) { if (o.m.sigue) this.junto(o); else { const t = this.e.interior.tam; [o.x, o.y] = cercaLibre(IX + azar(1, t.ancho - 1) * C, IY + azar(2, t.fondo - 1) * C); o.ruta = []; o.enCama = null; } }
    if (id === 'refugio') this.inquilinos = Object.keys(MASCOTAS).map((tipo, i) => { const V = MASCOTAS[tipo].variedades[(juego.partida.dia + i * 2) % MASCOTAS[tipo].variedades.length], o = { animal: true, accion: 'adoptar', tipo, V, verbo: 'Conocer a', nombre: MASCOTAS[tipo].un, ruta: [], ang: azar(-0.5, 0.5), espera: azar(1, 5), alto3: altoDe(tipo) + 0.15, bicho: new Bicho(tipo, V) }; Object.defineProperty(o, 'zona', zonaDe(o)); [o.x, o.y] = cercaLibre(IX + (2 + i * 2.6) * C, IY + (3.9 + (i % 2) * 0.5) * C); o.casa = [o.x, o.y]; this.e.gente.add(o.bicho.g); return o; });
    this.sucio = true;
  }
  salir() { this.inquilinos.forEach(o => o.bicho.quitar()); this.inquilinos = []; this.sucio = true; }

  // ---------- La granja ----------
  refrescar(forzar) {
    const p = juego.partida; if (!p) return; if (JSON.stringify(this.niveles()) !== this.clave) { this.pintar(); if (!this.e.lugar && this.e.jug) [this.e.jug.x, this.e.jug.y] = cercaLibre(this.e.jug.x, this.e.jug.y); return; }
    const vivos = p.granja.animales, quedan = this.ganado; this.ganado = vivos.filter(a => a.tipo !== 'abejas').map(a => {
      const clave = `${a.variedad},${a.corta},${a.edad}`; let o = quedan.find(o => o.a === a);
      if (!o) { o = { a, animal: true, accion: 'ganado', ruta: [], x: 0, y: 0, ang: azar(0, 6), espera: azar(0, 4), nombre: '', get verbo() { return A.toca(a)[1]; } }; Object.defineProperty(o, 'zona', zonaDe(o)); o.nuevo = true; }
      if (o.clave !== clave) { const b = new Bicho(a.tipo, A.variedad(a), { escala: a.edad == null ? 1 : 0.52 + a.edad * 0.1, sinLana: a.corta && a.edad == null }); if (o.bicho) { b.g.rotation.y = b.giro = o.bicho.giro; o.bicho.quitar(); } o.bicho = b; o.clave = clave; o.alto3 = altoDe(a.tipo) * b.escala + 0.12; this.e.gente.add(b.g); } if (o.nuevo) { o.nuevo = false; this.situar(o); } return o;
    });
    quedan.filter(o => !this.ganado.includes(o)).forEach(o => this.quitar(o));
    // Colmenas
    let n = 0; const l = vivos.filter(a => a.tipo === 'abejas'); if (forzar || l.length !== this.colmenas.length) { this.colmenas.forEach(o => this.quitarColmena(o)); this.colmenas = l.map((a, i) => { const c = this.casas.find(c => c.e === a.casa), [cx, cy] = c ? [c.x / C, c.y / C + 0.3] : SITIOS_COLMENA[Math.min(2, n++)], x = cx * C, y = cy * C, g = c ? new T.Group() : colmena(A.variedad(a), this.e.estacion.nieve); g.position.set(X3(x), 0, Z3(y - 8)); this.e.fuera.add(g); if (!c) bloquear(x - 9, y - 14, 18, 16, 1, PUEBLO); return { a, g, c, animal: true, accion: 'ganado', x, y, zona: [x - 9, y - 14, 18, 15], alto3: 1.35, nombre: '', get verbo() { return A.toca(a)[1]; } }; }); this.enjambre(); }
    this.sucio = true;
  }
  enjambre() { this.abejas.forEach(b => b.g.removeFromParent()); this.abejas = this.colmenas.flatMap((c, i) => Array.from({ length: 5 }, (_, k) => { const g = crearAbeja(); this.e.fuera.add(g); return { g, c, f: i * 2 + k * 1.3, r: azar(0.35, 1), v: azar(0.7, 1.3) }; })); }
  // ---------- Los gallineros, establos y colmenas construidos en otros sitios ----------
  /** Tras construir: qué casas hay, por dónde se puede andar alrededor de cada una y los comederos. */
  ponerCasas() {
    const p = juego.partida; if (!p) return; const sitio = (id, m) => { const P = PARCELAS[id], [w, f] = medidas(m); return { x: (P.x + m.x + w / 2) * C, y: (P.y + m.y + f / 2) * C, w: w * C, f: f * C }; };
    this.casas = A.casasFuera().map(c => { const { x, y, w, f } = sitio(c.id, c.m), g = c.m.g || 0, d = MUEBLES[c.m.id].f / 2 * C + 12, s = [Math.round(Math.sin(g * Math.PI / 2)), Math.round(Math.cos(g * Math.PI / 2))]; return { ...c, x, y, w, f, puerta: enPueblo(() => cercaLibre(x + s[0] * d, y + s[1] * d)) }; });
    const portones = new Set(); for (const id in p.obras) { const P = PARCELAS[id]; if (P && this.casas.some(c => c.x > (P.x - 7) * C && c.x < (P.x + P.ancho + 7) * C && c.y > (P.y - 7) * C && c.y < (P.y + P.fondo + 7) * C)) for (const [k, v] of Object.entries(p.obras[id].muro)) if (v.h) { const [d, a, b] = partes(k), x = (P.x + a) * C, y = (P.y + b) * C; for (const [i, j] of d === 'h' ? [[4, -8], [20, -8], [28, -8], [4, 8], [20, 8], [28, 8]] : [[-8, 4], [-8, 20], [-8, 28], [8, 4], [8, 20], [8, 28]]) portones.add(this.celda(x + i, y + j)); } }
    enPueblo(() => { for (const c of this.casas) if (c.tipo !== 'colmenar') this.explorar(c, portones); });
    this.fuera = this.casas.map(c => { const nombre = EDIFICIOS_GRANJA[c.tipo].nombre.toLowerCase(), alto = EDIFICIOS_GRANJA[c.tipo].alto3, z = [c.x - c.w / 2, c.y - c.f / 2, c.w, c.f]; return { edificio: c.e, animal: true, accion: 'edificio', x: c.x, y: c.y + c.f / 2 - 8, pesa: 6, alto3: c.tipo === 'colmenar' ? 1.3 : 1.4, zona: z, caja: [...z, alto], verbo: `Ver ${nombre}`, nombre: '', get oculto() { return c.tipo === 'colmenar' && A.deEdificio(c.e).length > 0; } }; });
    for (const id in p.obras) for (const m of p.obras[id].muebles) if (m.id === 'comederito') { const { x, y, w, f } = sitio(id, m); this.fuera.push({ animal: true, accion: 'comedero', x, y, zona: [x - w / 2, y - f / 2, w, f], alto3: 0.85, nombre: '', get verbo() { return !A.comen().length ? 'Aquí comerán tus animales' : A.conHambre().length ? 'Dar de comer' : 'Ya han comido todos'; } }); }
    const k = this.casas.map(c => [c.e, c.x, c.y, c.m.g].join()).join(' '); if (k !== this.claveCasas) { this.claveCasas = k; if (this.ganado.length || this.colmenas.length) { this.refrescar(true); this.ganado.forEach(o => { if (A.fuera(o.a)) this.situar(o); }); } } else for (const o of this.ganado) { const c = this.casa(o); if (c && !o.dentro && !c.zona.has(this.celda(o.x, o.y))) this.situar(o); }
  }
  celda(x, y) { return Math.floor((y - PUEBLO.y0) / 16) * PUEBLO.C + Math.floor((x - PUEBLO.x0) / 16); }
  punto16(n) { return [PUEBLO.x0 + (n % PUEBLO.C + 0.5) * 16, PUEBLO.y0 + (Math.floor(n / PUEBLO.C) + 0.5) * 16 + 2]; }
  /** Casillas alrededor de una casa a las que se llega sin cruzar vallas, portones, bancales ni la vía. De cada una se guarda la anterior, para volver. */
  explorar(c, portones) {
    const ini = this.celda(...c.puerta), W = PUEBLO.C, cx = ini % W, cy = Math.floor(ini / W), cola = [ini], tierra = new Set(this.e.huerta.todas.flatMap(o => Math.hypot(o.px - c.x, o.py - c.y) < 400 ? [[-8, -8], [8, -8], [-8, 8], [8, 8]].map(([a, b]) => this.celda(o.px + a, o.py + b)) : [])); c.zona = new Map([[ini, ini]]);
    for (let i = 0; i < cola.length; i++) { const n = cola[i], x = n % W, y = Math.floor(n / W); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = (y + b) * W + x + a; if (Math.abs(x + a - cx) > 12 || Math.abs(y + b - cy) > 12 || c.zona.has(m) || portones.has(m) || tierra.has(m)) continue; const [px, py] = this.punto16(m); if (!libre(px, py) || enVia(px / C, py / C, 1.4)) continue; c.zona.set(m, n); cola.push(m); } }
    c.celdas = cola;
  }
  casa(o) { return o.a.casa ? this.casas.find(c => c.e === o.a.casa) : null; }
  rectoEn(c, x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (let i = 1; i <= n; i++) if (!c.zona.has(this.celda(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n))) return false; return true; }
  /** Un sitio cualquiera al que se llega en línea recta. Si no se dice desde dónde, vale cualquiera. */
  paseo(c, o) { for (let i = 0; i < 14; i++) { const [x, y] = this.punto16(elegir(c.celdas)); if ((!o || this.rectoEn(c, o.x, o.y, x, y)) && !this.ganado.some(q => q !== o && !q.oculto && Math.hypot(q.x - x, q.y - y) < 40)) return [x, y]; } return null; }
  /** Uno que vive en una casa de fuera: de día pasta por los alrededores y de noche vuelve. */
  vivirFuera(o, c, dt) {
    const b = o.bicho, j = this.e.jug, vel = GANADO[o.a.tipo].vel * 46 * (o.a.edad == null ? 1 : 1.25), noche = deNoche();
    if (noche) { if (o.dentro) return 0; if (o.donde !== 'casa') { o.donde = 'casa'; o.ruta = []; let n = this.celda(o.x, o.y); for (let i = 0; i < 400 && c.zona.has(n) && c.zona.get(n) !== n; i++) { n = c.zona.get(n); o.ruta.push(this.punto16(n)); } } b.pose = 'pie'; const v = this.andar(o, vel * 1.4, dt); if (!o.ruta.length) o.dentro = true; return v; }
    if (o.donde !== 'fuera' || o.dentro) { if (o.dentro) [o.x, o.y] = c.puerta; o.donde = 'fuera'; o.dentro = false; o.ruta = []; o.espera = azar(0, 3); o.pose = 'pie'; }
    if (this.e.objetivo === o || (!o.ruta.length && Math.hypot(j.x - o.x, j.y - o.y) < 34)) { if (o.pose !== 'dormido') o.ang = Math.atan2(j.x - o.x, j.y - o.y); b.pose = 'pie'; return 0; }
    if (o.ruta.length) { b.pose = 'pie'; const v = this.andar(o, vel, dt); if (!o.ruta.length) { o.espera = azar(3, 9); o.pose = elegir(['come', 'come', 'come', 'pie', 'dormido']); } return v; }
    b.pose = o.pose || 'pie'; if ((o.espera -= dt) < 0) { o.espera = azar(1, 4); const q = c.zona.has(this.celda(o.x, o.y)) ? this.paseo(c, o) : c.puerta; if (q) o.ruta = [q]; } return 0;
  }
  sitio(o) { // por dónde anda ahora: su casa, el corral o el prado
    if (deNoche()) return 'casa'; return A.pradoAbierto() && o.a.pasto === juego.partida.dia ? 'prado' : 'corral';
  }
  punto(zona) { const z = zona === 'prado' ? PRADO : CORRAL; for (let i = 0; i < 12; i++) { const x = (z.x + Math.random() * z.ancho) * C, y = (z.y + Math.random() * z.alto) * C; if (libre(x, y) && !this.ganado.some(q => !q.oculto && Math.hypot(q.x - x, q.y - y) < 44)) return [x, y]; } return [(z.x + z.ancho / 2) * C, (z.y + z.alto / 2) * C]; }
  /** Se apartan unos de otros con suavidad, para no meterse uno dentro de otro. */
  apartar(dt) {
    const l = this.ganado.filter(o => !o.dentro && o.donde !== 'casa'), ancho = o => ({ gallina: 9, oveja: 19, vaca: 27 }[o.a.tipo] || 14) * (o.a.edad == null ? 1 : 0.65);
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j], dx = b.x - a.x, dy = (b.y - a.y) || 0.01, d = Math.hypot(dx, dy), junto = ancho(a) + ancho(b); if (d >= junto) continue;
      const q = Math.min(junto - d, 38 * dt) / d; for (const [o, s] of [[a, -1], [b, 1]]) { const x = o.x + dx * q * s * 0.6, y = o.y + dy * q * s * 0.6; if (libre(x, y)) { o.x = x; o.y = y; } }
    }
  }
  situar(o) { const c = this.casa(o); if (c?.zona) { o.ruta = []; o.dentro = deNoche(); o.donde = o.dentro ? 'casa' : 'fuera'; [o.x, o.y] = (!o.dentro && this.paseo(c)) || c.puerta; return; } o.donde = this.sitio(o); o.ruta = []; o.dentro = o.donde === 'casa'; [o.x, o.y] = o.dentro ? PUERTA[GANADO[o.a.tipo].casa].map(v => v * C) : this.punto(o.donde); }
  colocarGanado() { if (this.e.lugar) return; this.ganado.forEach(o => this.situar(o)); this.giroPuerta = A.pradoAbierto() && !deNoche() ? 1 : 0; }

  // ---------- Qué pasa al usarlos ----------
  /** Devuelve true si ya está todo hecho; si no, lo abre la interfaz. */
  usar(o) {
    if (o.trae) { const { id, n } = o.trae; o.trae = null; o.globo?.removeFromParent(); o.globo = null; dar(id, n); saltar(this.e, cromo(id, 0.62), X3(o.x), Z3(o.y)); suena('recoger'); o.bicho.alegre = 2; this.corazones(o, 3); return true; }
    if (o.accion === 'comedero') { if (!A.conHambre().length) { suena('toque'); return true; } if (!juego.partida.inventario.pienso) return false; this.comer(A.alimentar()); return true; }
    if (o.accion === 'prado') { A.abrirPrado(); suena('puerta'); this.ganado.forEach(q => { q.bicho.alegre = 1.5; }); return true; }
    if (o.accion !== 'ganado') { if (o.mascota) { o.ruta = []; o.ang = Math.atan2(this.e.jug.x - o.x, this.e.jug.y - o.y); } return false; }
    const [que] = A.toca(o.a); if (que === 'ficha') return false; this.cuidar(o.a, que); return true;
  }
  comer(l) { suena('papel'); this.ganado.filter(o => l.includes(o.a)).forEach(o => { o.bicho.alegre = 1.2; this.corazones(o, 2); }); }
  /** Coger el producto de un animal o hacerle mimos, con su sonido y sus corazones. */
  cuidar(a, que) {
    const o = this.ganado.find(o => o.a === a) || this.colmenas.find(o => o.a === a), G0 = GANADO[a.tipo]; if (que === 'coger') { const r = A.coger(a); suena({ vaca: 'chorro', oveja: 'tijeras' }[a.tipo] || 'recoger'); if (!this.e.lugar && o && !o.dentro) saltar(this.e, cromo(r.id, 0.7), X3(o.x), Z3(o.y), 0.6); this.refrescar(); } else if (A.mimar(a)) suena(G0.voz);
    if (o && !o.dentro) { if (o.bicho) o.bicho.alegre = 2; this.corazones(o, que === 'coger' ? 2 : 6); } this.sucio = true;
  }
  corazones(o, n = 5) {
    const x = X3(o.x), z = Z3(o.y), y = (o.alto3 || 1) * 0.8; for (let i = 0; i < n; i++) { const m = senal('corazon'), dx = azar(-0.35, 0.35), f = azar(0.7, 1.15), s0 = m.scale.clone(); m.visible = false; this.e.senales.add(m); this.e.efecto(azar(0.8, 1.2), q => { m.visible = true; m.position.set(x + dx + Math.sin(q * 6 + i) * 0.06, y + q * 0.9, z + 0.1); m.scale.copy(s0).multiplyScalar(f * Math.min(1, q * 6)); m.material.opacity = 1 - q ** 3; }, () => m.removeFromParent(), i * 0.09); }
  }

  // ---------- Mascotas: seguir, dormir y jugar ----------
  jugar(m) { const o = this.mascotas.find(o => o.m === m); if (!o || o.oculto) return; const id = { perro: 'pelota', gato: 'ovillo' }[m.tipo]; o.enCama = null; o.trasto?.removeFromParent(); o.trasto = null; if (id) { o.trasto = juguete(id); this.e.gente.add(o.trasto); } o.juego = { f: 'empieza', veces: 3, t: 0, a0: Math.atan2(o.x - this.e.jug.x, o.y - this.e.jug.y) }; o.ruta = []; }
  finJuego(o) { o.trasto?.removeFromParent(); o.trasto = null; o.juego = null; o.bicho.salto = 0; o.bicho.alegre = 3; this.corazones(o, 7); suena(MASCOTAS[o.m.tipo].voz); A.querer(o.m, 'jugo'); }
  /** Avanza por su ruta. Devuelve lo que ha andado. */
  andar(o, vel, dt) {
    if (!o.ruta.length) return 0; const [x, y] = o.ruta[0], d = Math.hypot(x - o.x, y - o.y), paso = vel * dt; if (d > 0.5) o.ang = Math.atan2(x - o.x, y - o.y); if (d <= paso) { [o.x, o.y] = [x, y]; o.ruta.shift(); return d; } o.x += (x - o.x) / d * paso; o.y += (y - o.y) / d * paso; return paso;
  }
  pasoJuego(o, dt) {
    const g = o.juego, j = this.e.jug, b = o.bicho, m = o.trasto; g.t += dt; b.pose = 'pie'; if (dist(o, j) > 420) { this.finJuego(o); return 0; }
    if (o.m.tipo === 'conejo') { // vueltas alrededor de quien juega, dando saltos
      const a = g.a0 + g.t * 3.4, r = 52 + Math.sin(g.t * 2) * 8, x = j.x + Math.sin(a) * r, y = j.y + Math.cos(a) * r; if (g.t > 5.6) { this.finJuego(o); return 0; } if (libre(x, y)) { o.ang = Math.atan2(x - o.x, y - o.y); o.x += (x - o.x) * Math.min(1, dt * 7); o.y += (y - o.y) * Math.min(1, dt * 7); } b.salto = Math.max(0, Math.sin(g.t * 9)) * 0.16; return 150 * dt;
    }
    if (g.f === 'empieza') { // se lanza el juguete a un sitio libre
      if (!g.veces--) { this.finJuego(o); return 0; } const lejos = o.m.tipo === 'perro' ? (this.e.lugar ? 90 : 165) : 58; let d = null; for (let i = 0; i < 24 && !d; i++) { const a = (g.veces === 2 ? j.ang : 0) + azar(-1, 1) * (0.4 + i * 0.25), r = lejos * azar(0.65, 1), x = j.x + Math.sin(a) * r, y = j.y + Math.cos(a) * r; if (libre(x, y)) d = [x, y]; } g.de = [j.x, j.y]; g.a = d || [j.x, j.y]; g.f = 'vuela'; g.t = 0; suena('salto'); return 0;
    }
    const alto = this.e.lugar ? 0 : 0.02, poner = (x, y, h) => { m.position.set(X3(x), h + alto, Z3(y)); m.rotation.x += dt * 9; m.rotation.z += dt * 5; };
    if (g.f === 'vuela') { const q = Math.min(1, g.t / 0.75), ovillo = o.m.tipo === 'gato'; poner(g.de[0] + (g.a[0] - g.de[0]) * q, g.de[1] + (g.a[1] - g.de[1]) * q, ovillo ? 0.09 : 0.09 + (1 - q) * 0.8 + Math.sin(q * Math.PI) * 0.9); o.ang = Math.atan2(g.a[0] - o.x, g.a[1] - o.y); if (q === 1) { g.f = 'corre'; o.ruta = buscarRuta(o.x, o.y, ...g.a); if (!o.ruta.length) o.ruta = [g.a]; suena('toque'); } return 0; }
    if (g.f === 'corre') { const v = this.andar(o, 190, dt); if (o.m.tipo === 'gato' && o.ruta.length === 1) { const d = Math.hypot(o.ruta[0][0] - o.x, o.ruta[0][1] - o.y); b.salto = d < 34 ? Math.sin(d / 34 * Math.PI) * 0.26 : 0; } if (!o.ruta.length) { b.salto = 0; b.alegre = 0.6; g.t = 0; if (o.m.tipo === 'gato') g.f = 'zarpa'; else { g.f = 'vuelve'; o.ruta = buscarRuta(o.x, o.y, j.x, j.y); } } return v; }
    if (g.f === 'zarpa') { poner(o.x + Math.sin(o.ang) * 12 + Math.sin(g.t * 14) * 3, o.y + Math.cos(o.ang) * 12, 0.09); if (g.t > 0.9) g.f = 'empieza'; return 0; }
    const v = dist(o, j) > 34 ? this.andar(o, 165, dt) : 0; m.position.set(X3(o.x) + Math.sin(b.g.rotation.y) * 0.36, b.alto + 0.34, Z3(o.y) + Math.cos(b.g.rotation.y) * 0.36); if (!v) { if (dist(o, j) > 60 && g.t < 9) { o.ruta = buscarRuta(o.x, o.y, j.x, j.y); if (o.ruta.length) return 0; } g.f = 'empieza'; b.alegre = 1; suena('ladra'); } return v;
  }
  vivirMascota(o, i, dt) {
    const j = this.e.jug, b = o.bicho, d = dist(o, j), casa = this.e.lugar === 'casa', noche = hora() >= 21 || hora() < 6.8; if (o.juego) return this.pasoJuego(o, dt);
    const huele = o.m.tipo === 'perro' && A.premiosDe(o.m).length > 0; // si llevas comida, no se despega de ti
    if (this.e.objetivo === o) { o.ruta = []; o.ang = Math.atan2(j.x - o.x, j.y - o.y); return 0; }
    // En casa, de noche o si no te siguen, a la camita
    if (casa && (noche || !o.m.sigue && !huele && Math.sin(this.e.tiempo * 0.02 + i * 2) > 0.2)) {
      if (!o.enCama) { const camas = this.e.interior.piezas.filter(p => p.m.id === 'camita'), p = camas[i % Math.max(1, camas.length)]; o.enCama = p && !this.mascotas.some(q => q !== o && q.enCama === p) ? p : 'suelo'; o.ruta = p && o.enCama !== 'suelo' ? buscarRuta(o.x, o.y, ...this.e.interior.punto(p)) : []; }
      const v = this.andar(o, 60, dt); if (!o.ruta.length) { if (o.enCama !== 'suelo') { const m = o.enCama.m; o.x += (IX + (m.x + 0.5) * C - o.x) * Math.min(1, dt * 5); o.y += (IY + (m.y + 0.52) * C - o.y) * Math.min(1, dt * 5); o.ang = 0.5; o.sube = 0.1; } b.pose = 'dormido'; } return v;
    }
    if (o.enCama) { o.enCama = null; [o.x, o.y] = cercaLibre(o.x, o.y); } o.sube = 0;
    if (!o.m.sigue && casa && !huele) { b.pose = o.pose || 'pie'; if (!o.ruta.length && (o.espera -= dt) < 0) { o.espera = azar(3, 9); o.pose = elegir(['pie', 'sentado', 'sentado', 'dormido']); const t = this.e.interior.tam, x = IX + azar(0.5, t.ancho - 0.5) * C, y = IY + azar(1, t.fondo - 0.5) * C; if (o.pose !== 'dormido' && libre(x, y)) o.ruta = buscarRuta(o.x, o.y, x, y); } if (o.ruta.length) b.pose = 'pie'; return this.andar(o, 46, dt); }
    // Seguir a quien juega: cada una en su sitio, un poco por detrás
    const mojado = !this.e.lugar && this.e.tiempoQueHace.ahora.lluvia > 0.1, gato = o.m.tipo === 'gato', cerca = mojado && gato ? 20 : huele ? 26 + i * 9 : 40 + i * 13, lejos = cerca + (mojado && gato ? 16 : huele ? 12 : 34); if (huele) b.alegre = Math.max(b.alegre, 0.35); if (d > 520 || (o.perdido = d > 150 && !o.ruta.length ? (o.perdido || 0) + dt : 0) > 2.5) { this.junto(o); o.bicho.g.position.set(X3(o.x), 0, Z3(o.y)); return 0; }
    if (d > lejos || (o.sigue && d > cerca)) {
      o.sigue = true; o.quieto = 0; o.olfatea = 0; b.pose = 'pie'; if ((o.piensa = (o.piensa || 0) - dt) < 0 || !o.ruta.length) { o.piensa = 0.45 + Math.random() * 0.2; const a = Math.atan2(o.x - j.x, o.y - j.y) + (i % 2 ? 0.5 : -0.5) * (i > 0), x = j.x + Math.sin(a) * cerca * 0.85, y = j.y + Math.cos(a) * cerca * 0.85; o.ruta = buscarRuta(o.x, o.y, ...(libre(x, y) ? [x, y] : [j.x, j.y])); }
      return this.andar(o, limitar(d * 1.35, 60, d > 170 ? VEL_CORRER * 1.3 : this.e.correr ? VEL_CORRER * 1.08 : VEL_ANDAR * 1.12), dt);
    }
    o.sigue = false; o.ruta = []; o.quieto += dt;
    // Olfatear y encontrar algo
    if (!this.e.lugar && !o.trae && A.puedeHallar(o.m) && (o.busca -= dt) < 0) { o.busca = azar(70, 130); o.olfatea = 2.2; }
    if (o.olfatea > 0) { b.pose = 'come'; if ((o.olfatea -= dt) <= 0) { o.trae = A.hallar(o.m); o.globo = cromo(o.trae.id, 0.5); this.e.senales.add(o.globo); b.alegre = 2; suena('campanilla'); avisar('trae', o); } return 0; }
    /* los gatos se tumban al sol enseguida */ b.pose = o.quieto > (gato && !this.e.lugar && !mojado && !deNoche() ? 7 : 26) ? 'dormido' : o.quieto > 2.6 + i ? 'sentado' : 'pie'; if (o.quieto < 20) o.ang = Math.atan2(j.x - o.x, j.y - o.y); return 0;
  }
  vivirGanado(o, dt) {
    const suya = this.casa(o); if (suya?.zona) return this.vivirFuera(o, suya, dt);
    const donde = this.sitio(o), b = o.bicho, j = this.e.jug, vel = GANADO[o.a.tipo].vel * 46 * (o.a.edad == null ? 1 : 1.25); o.dentro = o.dentro && donde === 'casa'; if (o.dentro) return 0;
    if (donde !== o.donde) { o.donde = donde; const a = donde === 'casa' ? PUERTA[GANADO[o.a.tipo].casa].map(v => v * C) : this.punto(donde); if (donde !== 'casa' && !libre(o.x, o.y)) [o.x, o.y] = cercaLibre(o.x, o.y); o.ruta = buscarRuta(o.x, o.y, ...a); o.pose = 'pie'; }
    if (this.e.objetivo === o || (!o.ruta.length && Math.hypot(j.x - o.x, j.y - o.y) < 34)) { if (!['dormido'].includes(o.pose)) o.ang = Math.atan2(j.x - o.x, j.y - o.y); b.pose = 'pie'; return 0; }
    if (o.ruta.length) { b.pose = 'pie'; const v = this.andar(o, vel * (donde === 'casa' ? 1.4 : 1), dt); if (!o.ruta.length) { o.espera = azar(3, 9); if (donde === 'casa') o.dentro = true; else o.pose = elegir(donde === 'prado' ? ['come', 'come', 'come', 'pie', 'dormido'] : ['come', 'pie', 'pie', 'dormido']); } return v; }
    if (donde === 'casa') { o.dentro = true; return 0; } b.pose = o.pose || 'pie'; if ((o.espera -= dt) < 0) o.ruta = buscarRuta(o.x, o.y, ...this.punto(donde)); return 0;
  }
  actualizar(dt) {
    const p = juego.partida; if (!p) return; const t = this.e.tiempo, fuera = !this.e.lugar, para = enPausa(), hoy = p.dia;
    if (this.amanece) { this.amanece = false; if (fuera) this.colocarGanado(); this.sucio = true; }
    if (this.sucio) { this.sucio = false; for (const o of [...this.ganado, ...this.colmenas]) { const hay = o.a.listo && !A.esCria(o.a); if (!!o.globo !== !!hay) { o.globo?.removeFromParent(); o.globo = null; if (hay) { o.globo = cromo(GANADO[o.a.tipo].da, 0.46); this.e.fuera.add(o.globo); } } if (o.globo && !o.bicho) o.globo.position.set(X3(o.x), 1.62, Z3(o.y - 8)); } this.hambre = A.conHambre().length > 0; }
    this.mascotas.forEach((o, i) => {
      const b = o.bicho; if (o.oculto) return; const v = para ? 0 : o.m.sigue ? this.e.enPlanta(() => this.vivirMascota(o, i, dt)) : this.vivirMascota(o, i, dt); b.x = X3(o.x); b.z = Z3(o.y); b.giro = o.ang; const u = Math.max(o.m.mimo, o.m.jugo, o.m.premio); b.triste = u && hoy - u > 3 ? 0.8 : 0;
      this.e.subir(b, dt, o.m.sigue); if (o.sube) b.alto = o.sube; b.anda += ((dt ? v / dt / 85 : 0) - b.anda) * Math.min(1, dt * 10); b.tic(dt, t); if (o.globo) o.globo.position.set(b.x, b.alto + o.alto3 + 0.45 + Math.sin(t * 3) * 0.05, b.z);
    });
    for (const o of this.inquilinos) { const b = o.bicho; if (!para && this.e.objetivo !== o) { if ((o.espera -= dt) < 0) { o.espera = azar(3, 8); o.pose = elegir(['pie', 'sentado', 'sentado', 'dormido']); const x = o.casa[0] + azar(-26, 26), y = o.casa[1] + azar(-20, 20); if (o.pose !== 'dormido' && libre(x, y)) o.ruta = [[x, y]]; } } if (dist(o, this.e.jug) < 60 && !o.ruta.length) { o.ang = Math.atan2(this.e.jug.x - o.x, this.e.jug.y - o.y); if (o.pose === 'dormido') o.pose = 'sentado'; b.alegre = Math.max(b.alegre, 0.2); } const v = para ? 0 : this.andar(o, 40, dt); b.pose = o.ruta.length ? 'pie' : o.pose || 'pie'; b.x = X3(o.x); b.z = Z3(o.y); b.giro = o.ang; b.anda += ((dt ? v / dt / 60 : 0) - b.anda) * Math.min(1, dt * 10); b.tic(dt, t); }
    if (fuera && !para) this.apartar(dt);
    for (const o of this.ganado) { const b = o.bicho; if (fuera && !para) o.v = this.vivirGanado(o, dt); const ver = fuera && !o.dentro && !this.e.sucesos?.fugadas.has(o.a.id); o.oculto = !ver; b.g.visible = ver; if (o.globo) o.globo.visible = ver; if (!ver) continue; b.x = X3(o.x); b.z = Z3(o.y); b.giro = o.ang; b.triste = o.a.f < 20 ? 1 : o.a.f < 45 ? 0.55 : 0; b.anda += ((para || !dt ? 0 : o.v / dt / (o.a.tipo === 'gallina' ? 40 : 34)) - b.anda) * Math.min(1, dt * 8); b.tic(dt, t); if (o.globo) o.globo.position.set(b.x, o.alto3 + 0.3 + Math.sin(t * 2.4 + b.azar) * 0.04, b.z); }
    if (fuera) {
      const { puerta, heno } = this.modelo.userData, pasa = [this.e.jug, ...this.e.equipo.lista.filter(o => !o.dentro), ...this.ganado.filter(o => !o.dentro && o.ruta.length), ...this.mascotas.filter(o => !o.oculto)].some(o => Math.hypot(o.x - this.puerta.x, o.y - this.puerta.y) < 40), abre = pasa || (A.pradoAbierto() && !deNoche()) ? 1 : 0; this.giroPuerta += (abre - this.giroPuerta) * Math.min(1, dt * 5); puerta.rotation.y = -this.giroPuerta * 1.75; heno.visible = !this.hambre && !this.comedero.oculto; this.avisoComida.visible = this.hambre && !deNoche(); this.avisoComida.position.y = 1.25 + Math.sin(t * 2.6) * 0.05;
      const dia = !deNoche() && this.e.estacion.id !== 'invierno'; for (const q of this.abejas) { q.g.visible = dia; if (!dia) continue; const a = t * q.v + q.f, r = q.r * (0.55 + 0.45 * Math.sin(t * 0.37 * q.v + q.f)); const x = X3(q.c.x) + Math.sin(a) * r, z = Z3(q.c.y - 8) + 0.35 + Math.cos(a * 1.3) * r * 0.7, y = 0.55 + Math.sin(a * 1.7) * 0.28 + r * 0.2; q.g.rotation.y = Math.atan2(x - q.g.position.x, z - q.g.position.z); q.g.position.set(x, y, z); q.g.userData.alas.forEach((w, i) => { w.rotation.z = Math.sin(t * 70 + i) * 0.7 + 0.5; }); }
      if (!para && !deNoche() && this.ganado.length && (this.voz = (this.voz ?? 6) - dt) < 0) { this.voz = azar(9, 22); const o = elegir(this.ganado); if (dist(o, this.e.jug) < 330) suena(GANADO[o.a.tipo].voz); }
    } else this.avisoComida.visible = false;
    this.usables = fuera ? [...this.mascotas.filter(o => !o.oculto), ...this.ganado, ...this.colmenas, ...this.cosas, ...this.fuera] : [...this.mascotas.filter(o => !o.oculto), ...this.inquilinos];
  }
}
