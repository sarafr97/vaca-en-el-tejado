// Las fiestas en el mundo: monta y desmonta el decorado, el mercadillo, la actividad y los muñecos de nieve.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { ESTACIONES } from '../datos/estaciones.js';
import { FIESTAS, MONTONES } from '../datos/fiestas.js';
import { EDIFICIOS } from '../datos/mapa.js';
import { fecha, juego, levantada } from '../nucleo/estado.js';
import { al } from '../nucleo/eventos.js';
import { estadoFiestas, fiestaHoy, munecos, regalosHoy, sitios } from '../nucleo/fiestas.js';
import { DECORADOS, caseta } from '../tres/fiestas.js';
import { G, Obra, material, soltar, X3, Z3 } from '../tres/obra.js';
import { pisada } from '../tres/terreno.js';
import { senal } from '../arte/senales.js';
import { bloquear, cercaLibre, PUEBLO } from './rutas.js';

const MAT = material({ calado: true });
export class Fiestas {
  constructor(escena) {
    this.e = escena; this.g = new T.Group(); escena.fuera.add(this.g); this.luces = []; this.bloqueos = []; this.clave = null; this.mover = null;
    // Bombillas: con su color y más brillantes de noche. Dos grupos, para que parpadeen por turnos. Se calan como el resto si tapan a quien juega
    this.brillo = [0, 1].map(() => { const m = new T.MeshBasicMaterial({ vertexColors: true }); m.onBeforeCompile = MAT.onBeforeCompile; m.customProgramCacheKey = () => 'bombillas'; return m; });
    const cosa = (id, accion, verbo, nombre, alto3, x, y, w, h) => { const i = { id, accion, verbo, nombre, alto3, x: x * C, y: y * C, zona: [(x - w / 2) * C, (y - h) * C, w * C, h * C], oculto: true }; escena.interactivos.push(i); return i; };
    this.poste = cosa('calendario', 'calendario', 'Mirar', 'Calendario del pueblo', 1.7, 27, 26.9, 0.8, 0.35); this.poste.oculto = false; bloquear(26.6 * C, 26.55 * C, 0.8 * C, 0.35 * C, 1, PUEBLO);
    this.puesto = cosa('mercadillo', 'mercadillo', 'Comprar', 'Mercadillo', 2.5, 29.4, 18.6, 2.6, 1); this.juego = cosa('fiesta', 'fiesta', '', '', 1, 24, 25, 1.4, 0.8);
    this.montones = MONTONES.map(([x, y], i) => { const o = cosa(`monton${i}`, 'monton', 'Hacer un muñeco', 'Nieve recién caída', 0.8, x, y, 1, 0.6); o.monton = i; return o; });
    for (const q of ['dia', 'estacion', 'arbol', 'muneco', 'alfombra']) al(q, () => { this.sucio = true; });
    this.calendario();
  }
  /** Poste con el calendario de las cuatro estaciones: está siempre en la plaza. */
  calendario() {
    const o = new Obra(), K = ['#f7b0c0', '#ffd98a', '#e8a465', '#cfe6ee']; o.en({ x: 3, z: 5.72, ry: -0.2 }, () => { o.pon(G.caja(0.12, 1.5, 0.12, 0.03), '#a97c5b', { y: 0.75 }); o.pon(G.tubo(0.44, 0.44, 0.09, 32), '#b98a69', { y: 1.25, z: 0.06, rx: Math.PI / 2 }); for (let i = 0; i < 4; i++) { const f = new T.Shape(); f.moveTo(0, 0); f.absarc(0, 0, 0.38, i * Math.PI / 2 + 0.03, (i + 1) * Math.PI / 2 - 0.03); f.lineTo(0, 0); o.pon(G.losa(f, 0.02), K[(4 - i) % 4], { y: 1.25, z: 0.1 }, 0); } o.pon(G.bola(10), '#fff6ea', { y: 1.25, z: 0.12, s: 0.07 }, 0); for (const l of [-1, 1]) o.pon(G.caja(0.5, 0.06, 0.24, 0.03), '#d98c78', { x: l * 0.21, y: 1.76, z: 0.05, rz: -l * 0.42 }); });
    this.e.fuera.add(o.malla(MAT)); const a = new Obra(); a.pon(G.caja(0.035, 0.27, 0.02, 0.01), '#6d5566', { y: 0.12 }, 0); this.aguja = a.malla(MAT); this.aguja.position.set(2.97, 1.25, 5.86); this.aguja.rotation.order = 'YXZ'; this.aguja.rotation.y = -0.2; this.e.fuera.add(this.aguja);
  }
  /** Casilla ocupada que se libera al desmontar la fiesta. Solo ocupa lo que estaba libre. */
  ocupar(x, y, w, h) {
    const { C: n, ocupado } = PUEBLO, antes = ocupado.slice(); bloquear((x - w / 2) * C, (y - h / 2) * C, w * C, h * C, 1, PUEBLO); for (let i = 0; i < ocupado.length; i++) if (ocupado[i] !== antes[i]) this.bloqueos.push(i); return n;
  }
  pintar() {
    this.sucio = false; const p = juego.partida, id = fiestaHoy(), f = p && fecha(), clave = JSON.stringify([id, f?.anio, this.e.estacion.id, p?.fiestas, p && regalosHoy().length, id && sitios(id).sitio, p && Object.keys(p.crece.hechas).length]); if (f) this.aguja.rotation.z = -((f.indice * 7 + f.diaEstacion - 0.5) / 28) * Math.PI * 2;
    if (clave === this.clave) return; this.clave = clave; for (const i of this.bloqueos) PUEBLO.ocupado[i] = 0; this.bloqueos = []; this.mover = null; this.luces = []; this.g.traverse(o => { o.material?.map?.dispose(); }); soltar(this.g); this.g = new T.Group(); this.e.fuera.add(this.g);
    this.puesto.oculto = this.juego.oculto = !id; this.montones.forEach(m => { m.oculto = true; }); if (!id) return;
    const F = FIESTAS[id], s = sitios(id), [x, y] = s.sitio, [px, py] = s.puesto, [jx, jy] = s.juego, o = new Obra(), luz = new Obra(), luz2 = new Obra(), hechos = munecos();
    const colocar = (i, x, y, w, h) => Object.assign(i, { x: x * C, y: y * C, zona: [(x - w / 2) * C, (y - h) * C, w * C, h * C] });
    colocar(this.puesto, px, py, 2.6, 1); this.puesto.nombre = `Mercadillo de ${id === 'invierno' ? 'Navidad' : ESTACIONES.find(e => e.id === id).nombre.toLowerCase()}`; this.puesto.caja = [(px - 1.4) * C, (py - 1.1) * C, 2.8 * C, 1.2 * C, 2.5]; this.ocupar(px, py - 0.4, 2.7, 0.9);
    colocar(this.juego, jx, jy, 1.7, 1); this.juego.verbo = F.verbo; this.juego.nombre = ''; this.juego.alto3 = { alfombra: 0.5, fuegos: 0.9, uvas: 1.2, arbol: 2.2 }[F.actividad]; this.juego.caja = id === 'invierno' ? [(x - 0.9) * C, (y - 0.6) * C, 1.8 * C, 1.2 * C, 4.4] : id === 'otono' ? [(x - 1.1) * C, (y - 1) * C, 2.2 * C, 2 * C, 1] : null;
    if (id === 'primavera') { this.ocupar(x, y, 0.5, 0.5); for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.4; this.ocupar(x + Math.sin(a) * 1.32, y + Math.cos(a) * 1.32, 0.3, 0.3); } for (const [a, b] of [[22.7, 26.75], [25.3, 26.75], [31.15, 19.75], [31.15, 22.35], [17.1, 20.05], [17.1, 22.65], [19.7, 16.6], [28.3, 16.6], [19.3, 24.2], [29.9, 24.3]]) this.ocupar(a, b, 0.4, 0.4); }
    if (id === 'verano') { this.ocupar(x, y, 1.5, 1.4); this.ocupar(jx, jy, 0.9, 0.5); }
    if (id === 'otono') { this.ocupar(x, y, 2.1, 1.9); for (const [a, b, w, h] of [[19.4, 24.35, 1.2, 0.9], [30.6, 24.1, 1.3, 1], [28.4, 16.6, 1.1, 0.7], [19.8, 16.5, 1, 0.6], [18.75, 20.55, 0.2, 0.2]]) this.ocupar(a, b, w, h); }
    const casas = EDIFICIOS.filter(b => !b.lejos && (!b.obra || levantada(b.obra))); if (id === 'invierno') { this.ocupar(x, y, 1.9, 1.7); this.montones.forEach(m => { m.oculto = hechos.some(q => q[0] === m.monton); this.ocupar(m.x / C, m.y / C, 0.7, 0.5); }); }
    this.mover = DECORADOS[id]({ o, luz, luz2, g: this.g, sitio: [x - 24, y - 21], juego: [jx - 24, jy - 21], suelo: pisada, fuera: s.fuera, estado: estadoFiestas(), regalos: regalosHoy().length, munecos: hechos, montones: MONTONES, casas });
    const alto = pisada(px - 24, py - 21.4); o.en({ y: alto }, () => luz.en({ y: alto }, () => caseta(o, luz, px - 24, py - 21.45, id, this.e.estacion.nieve)));
    this.g.add(o.malla(MAT)); for (const [k, l] of [luz, luz2].entries()) if (l.i.length) this.g.add(l.malla(this.brillo[k], { da: false, recibe: false }));
    this.luces.push({ x: px - 24, y: 1.7, z: py - 20.2, fuerza: 0.8 }, { x: x - 24, y: id === 'verano' ? 1.1 : 2, z: y - 21 + (id === 'invierno' ? 1.9 : id === 'verano' ? 0.2 : 0.8), fuerza: id === 'verano' ? 2.4 : 1.1, k: id === 'verano' ? '#ff9a4a' : '#ffd08a' });
    this.aviso = regalosHoy().length ? senal('quiere') : null; if (this.aviso) { this.aviso.position.set(x - 24, 1.5, y - 19.4); this.g.add(this.aviso); }
  }
  actualizar() {
    if (this.sucio && !this.e.lugar && juego.partida) { this.pintar(); this.e.unirLuces(); this.e.pintarFiesta(); const j = this.e.jug; [j.x, j.y] = cercaLibre(j.x, j.y); /* por si algo se monta justo donde está */ }
    const n = this.e.noche || 0, t = this.e.tiempo; this.brillo.forEach((m, i) => m.color.setScalar((0.72 + n * 0.42) * (1 - n * 0.3 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * Math.PI))))); this.mover?.(t, n); if (this.aviso) this.aviso.position.y = 1.55 + Math.sin(t * 3) * 0.06;
  }
}
