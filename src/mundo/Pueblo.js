// El pueblo que crece, en el mundo: solares, edificios nuevos, pasos a las zonas, empedrado y faro.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { CAMINOS, DECORACION, EDIFICIOS, orilla, PASOS } from '../datos/mapa.js';
import { CUEVA, FARO, OBRAS_PUEBLO } from '../datos/pueblo.js';
import { juego } from '../nucleo/estado.js';
import { al } from '../nucleo/eventos.js';
import { NOCHES_OBRA } from '../datos/comercios.js';
import { disponible, levantada, parte } from '../nucleo/pueblo.js';
import { azarCon, G, material, Obra, soltar, U, X3, Z3 } from '../tres/obra.js';
import { alRio, pisada, SENDAS } from '../tres/terreno.js';
import { cartelObra, MAT_VETA } from '../tres/construccion.js';
import { bocaCueva, empedrado, faro, hacesFaro, pasoBosque, pasoPlaya, solar } from '../tres/pueblo.js';
import { enPlaza, enRio } from './zonas.js';
import { bloquear, PUEBLO } from './rutas.js';
import { MUELLES, tierra } from '../datos/zonas.js';

const MAT = material({ calado: true, hojas: true });
export class Pueblo {
  constructor(escena) {
    this.e = escena; this.g = new T.Group(); escena.fuera.add(this.g); this.luces = []; this.carteles = {};
    for (const [id, O] of Object.entries(OBRAS_PUEBLO)) if (O.sitio) { const [x, y] = O.sitio.map(v => v * C); escena.interactivos.push(this.carteles[id] = { id: `pueblo_${id}`, obraPueblo: id, accion: 'obraPueblo', verbo: 'Ver la obra', nombre: O.nombre, x, y, zona: [x - 15, y - 10, 30, 10], alto3: 1.3, oculto: true }); }
    // La ladera de la cueva y el faro viejo están siempre
    bloquear((CUEVA.x - 4) * C, 0, 8 * C, CUEVA.y * C, 1, PUEBLO); for (let a = -1.5; a < 1.5; a += 0.5) for (let b = -1.5; b < 1.5; b += 0.5) if (Math.hypot(a + 0.25, b + 0.25) < 1.35) bloquear((FARO.x + a) * C, (FARO.y + b) * C, 16, 16, 1, PUEBLO);
    const cx = CUEVA.x * C, cy = CUEVA.y * C, fx = FARO.x * C, fy = FARO.y * C;
    escena.interactivos.push(this.boca = { id: 'cueva', accion: 'cueva', verbo: 'Entrar', nombre: 'Cueva de cristal', x: cx, y: cy, zona: [cx - 30, cy - 6, 60, 6], alto3: 2, oculto: true, caja: [cx - 44, cy - 20, 88, 22, 2.4] }, { id: 'faro', accion: 'faro', verbo: 'Mirar', nombre: 'Faro', x: fx, y: fy, zona: [fx - 20, fy + 20, 40, 14], alto3: 2.4, caja: [fx - 34, fy - 30, 68, 64, 5] });
    const by = (orilla(20.4) - 0.7) * C, bx = 20.4 * C; escena.interactivos.push(this.botella = { id: 'botella', accion: 'botella', verbo: 'Coger', nombre: 'Botella con mensaje', x: bx, y: by, zona: [bx - 12, by - 8, 24, 14], alto3: 0.5, oculto: true }); al('dia', () => { this.sucio = true; });
    al('aportado', () => { this.sucio = true; });
  }
  /** Rehace todo según lo que esté levantado. Sin partida, el pueblo sale como al principio. */
  pintar() {
    this.sucio = false; const e = this.e.estacion, r = azarCon(19), carteles = new Obra(); this.haces?.userData.suelta(); this.fijo?.removeFromParent(); soltar(this.g); this.g = new T.Group(); this.e.fuera.add(this.g); this.luces = [];
    // Lo que solo cambia con la estación o al terminar una obra se guarda hecho
    const clave = [e.id, ...['playa', 'bosque', 'cueva', 'faro', 'empedrar'].map(q => +levantada(q))].join(); if (this.clave !== clave) { this.clave = clave; const o = new Obra(), luz = new Obra(), r = azarCon(19); if (this.fijo) soltar(this.fijo); this.fijo = new T.Group();
    pasoPlaya(o, luz, levantada('playa'), e, r); pasoBosque(o, luz, levantada('bosque'), e, r); bocaCueva(o, luz, levantada('cueva'), e, r); faro(o, luz, X3(FARO.x * C), Z3(FARO.y * C), levantada('faro'), e, r);
    this.fijo.add(o.malla(MAT), luz.malla(this.e.luz.lamparas, { da: false }));
    if (levantada('empedrar')) this.fijo.add(empedrado(SENDAS.filter((_, i) => !CAMINOS[i].monte), (x, z) => !enPlaza((x + 24) * C, (z + 21) * C, -4) && alRio(x, z) > 2.3 && z < 22.6, e)); }
    for (const [id, c] of Object.entries(this.carteles)) { c.oculto = !disponible(id); const cartel = juego.partida && !c.oculto && !EDIFICIOS.some(b => b.obra === id && b.tipo === 'casa'); if (cartel) cartelObra(carteles, X3(c.x), Z3(c.y) - 0.1); bloquear(c.x - 14, c.y - 8, 28, 8, cartel ? 1 : 0, PUEBLO); } // los solares de casas solo llevan cuerda: se usan igual, sin cartel
    // Hasta terminar el puente y los muelles, ahí hay agua
    const agua = (x, y, w, h, hecho, moja) => { for (let b = y * C; b < (y + h) * C; b += 8) for (let a = x * C; a < (x + w) * C; a += 8) if (moja(a + 4, b + 4)) bloquear(Math.floor((a + 4) / 16) * 16, Math.floor((b + 4) / 16) * 16, 16, 16, hecho ? 0 : 1, PUEBLO); };
    agua(...PASOS.puente, levantada('puente'), (a, b) => enRio(Math.floor(a / 16) * 16 + 8, Math.floor(b / 16) * 16 + 8, 2)); for (const m of MUELLES) agua(m.x - m.ancho / 2, m.y - m.alto / 2, m.ancho, m.alto, levantada(m.obra), (a, b) => !tierra((Math.floor(a / 16) * 16 + 8) / C, (Math.floor(b / 16) * 16 + 8) / C));
    for (const b of EDIFICIOS) if (b.obra) {
      const lote = b.lote && juego.partida?.comercios.lotes[b.id], hecha = levantada(b.obra), i = this.e.exteriores?.find(q => q.id === b.id) || this.e.interactivos.find(q => q.id === b.id); i.oculto = !hecha; bloquear((b.x - b.ancho / 2) * C, (b.y - b.fondo) * C, b.ancho * C, b.fondo * C, hecha || lote ? 1 : 0, PUEBLO);
      if (b.lote) { if (lote && !hecha) solar(carteles, b.x - 24, b.y - 21, b.ancho, b.fondo, 0.35 + 0.6 * Math.min(1, (juego.partida.dia - lote.dia) / NOCHES_OBRA), r); continue; }
      if (!hecha && juego.partida && disponible(b.obra)) solar(carteles, b.x - 24, b.y - 21, b.ancho, b.fondo, parte(b.obra), r);
    }
    this.boca.oculto = !levantada('cueva'); const p = juego.partida; this.botella.oculto = !(p && p.dia > p.crece.botella + 2);
    if (!this.botella.oculto) carteles.en({ x: X3(this.botella.x), y: pisada(X3(this.botella.x), Z3(this.botella.y)) + 0.09, z: Z3(this.botella.y), rz: 1.35, ry: 0.6 }, () => { carteles.pon(G.torno([[0, -0.2], [0.09, -0.2], [0.1, -0.16], [0.1, 0.06], [0.04, 0.15], [0.04, 0.24], [0, 0.24]], 18), '#8fd0b8', {}, 0.1); carteles.pon(G.tubo(0.035, 0.03, 0.08, 10), '#c79a77', { y: 0.27 }, 0); carteles.pon(G.caja(0.14, 0.12, 0.215, 0.03), '#fff6e0', { y: -0.05 }, 0); });
    this.g.add(this.fijo, carteles.malla(MAT_VETA));
    if (levantada('playa')) this.luces.push({ x: -0.9, y: 1.7, z: 23, fuerza: 0.6 }, { x: 1.2, y: 1.7, z: 23, fuerza: 0.6 }); if (levantada('bosque')) this.luces.push({ x: 35.7, y: 1.6, z: 2.1, fuerza: 0.9 }, ...DECORACION.filter(d => d.tipo === 'setasLuna' || d.nombre === 'Tronco con luces').map(d => ({ x: d.x - 24, y: 0.8, z: d.y - 20.6, fuerza: 0.6, k: '#8fdcff' }))); if (levantada('cueva')) this.luces.push({ x: 48, y: 1.7, z: -15.9, fuerza: 0.8 });
    this.haces = null; if (levantada('faro')) { this.haces = hacesFaro(); this.haces.position.set(X3(FARO.x * C), 5.4, Z3(FARO.y * C)); this.g.add(this.haces); this.luces.push({ x: 14, y: 3, z: 36.6, fuerza: 1 }); }
  }
  actualizar() {
    if (this.sucio && !this.e.lugar && this.e.turno()) { this.pintar(); this.e.unirLuces(); }
    if (this.haces) { const n = this.e.noche || 0; this.haces.rotation.y = U.tiempo.value * 0.35; this.haces.userData.m.opacity = n * 0.5; this.haces.visible = n > 0.05; }
    const t = U.tiempo.value; for (const m of this.e.terreno.userData.olas) { const q = (t * 0.13 + m.userData.f) % 1; m.position.z = 1 - q * 1.35; m.material.opacity = Math.sin(q * Math.PI) ** 0.8 * 0.85; }
  }
}
