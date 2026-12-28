// La cámara de fotos: ver por el visor, reconocer lo que sale y disparar.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { EDIFICIOS, HUERTA, MUELLE, PLAZA, PUENTE, orilla } from '../datos/mapa.js';
import { PARCELAS } from '../datos/construir.js';
import { GRANJA } from '../datos/animales.js';
import { FARO } from '../datos/pueblo.js';
import { ALCORNOQUES, CANTERA, VINAS, CASCADA, ISLA, LAVANDA, MOSAICO, TEATRO } from '../datos/zonas.js';
import { FIESTAS } from '../datos/fiestas.js';
import { LUGARES } from '../datos/sucesos.js';
import { RECUERDOS } from '../datos/album.js';
import { VECINOS } from '../datos/vecinos.js';
import { juego, levantada, sesion } from '../nucleo/estado.js';
import { reunidos, sitios, fiestaHoy } from '../nucleo/fiestas.js';
import { madura } from '../nucleo/huerta.js';
import { nombrePieza } from '../nucleo/especiales.js';
import { sucesoHoy } from '../nucleo/sucesos.js';
import { nombreLocal } from '../nucleo/negocio.js';
import { limitar } from '../nucleo/util.js';
import { altura, pisada } from '../tres/terreno.js';
import { U, X3, Z3 } from '../tres/obra.js';
import { enPlaza, enHuerta, enGranja } from './zonas.js';

const DENTRO = { pueblo: 'en la Casa del Pueblo', refugio: 'en el refugio', vecina: 'en la Casa azul', geranios: 'en la casa de los geranios', panaderia: 'en la panadería', vivero: 'en el vivero', molino: 'en el molino' };
const FOV = 38, OJOS = 1.28, LEJOS = 46, v = new T.Vector3(), w = new T.Vector3(), caja = new T.Box3(), rayo = new T.Ray(), medio = new T.Vector3();
export class Fotos {
  constructor(escena) { this.e = escena; this.on = false; this.marco = { x: 0, y: 0, w: 1, h: 1 }; }
  abrir() { const e = this.e; e.parar(); e.teclas.clear(); this.on = true; this.selfie = false; this.giro = e.cam.giro; this.inc = 0.04; this.zoom = 1; this.lejos = 3; e.foco = null; e.senales.visible = false; }
  cerrar() { const e = this.e, c = e.cam.c; this.on = false; e.senales.visible = true; for (const o of [...e.vecinos.lista, ...e.equipo.lista]) o.posa = 0; c.fov = FOV; c.updateProjectionMatrix(); e.parar(); e.teclas.clear(); e.encuadrar(this.selfie ? e.cam.giro : this.giro); }
  volver() { this.selfie = !this.selfie; this.giro += Math.PI; this.inc = this.selfie ? 0.1 : 0.04; this.e.parar(); }
  girar(dx, dy) { const k = (this.selfie ? 0.006 : 0.0042 / this.zoom ** 0.8); this.giro += (this.selfie ? -dx : dx) * k; this.inc = limitar(this.inc + dy * k, this.selfie ? -0.12 : -1.15, this.selfie ? 0.9 : 0.8); }
  acercar(f) { if (this.selfie) this.lejos = limitar(this.lejos / f, 1.5, 5); else this.zoom = limitar(this.zoom * f, 1, 5); }

  /** Coloca la cámara en los ojos de quien juega o, en un selfie, delante. */
  encuadrar() {
    const e = this.e, cam = e.cam, c = cam.c, p = e.pos, alto = e.yo?.alto || 0, s = Math.sin(this.giro), k = Math.cos(this.giro), ci = Math.cos(this.inc), si = Math.sin(this.inc), alargado = innerWidth < innerHeight; p.x = X3(e.jug.x); p.z = Z3(e.jug.y);
    c.fov = this.selfie ? (alargado ? 58 : 42) : 2 * Math.atan(Math.tan((alargado ? 68 : 56) * Math.PI / 360) / this.zoom) * 180 / Math.PI; if (c.view?.enabled) c.clearViewOffset();
    if (this.selfie) { const d = this.lejos; v.set(p.x, alto + 0.92, p.z); c.position.set(p.x + s * ci * d, v.y + si * d, p.z + k * ci * d); if (!e.lugar) c.position.y = Math.max(c.position.y, altura(c.position.x, c.position.z) + 0.25); c.lookAt(v); e.jug.ang = this.giro; e.yo.gesto = Math.max(e.yo.gesto, 0.75); }
    else { c.position.set(p.x, alto + OJOS, p.z); v.set(p.x - s * ci, alto + OJOS - si, p.z - k * ci); c.lookAt(v); if (!e.jug.andando) e.mirarHacia(-s, -k); }
    c.updateProjectionMatrix(); c.updateMatrixWorld(); cam.giro = this.giro; cam.foco.set(p.x - s * (this.selfie ? 0 : 5), 0.8, p.z - k * (this.selfie ? 0 : 5)); U.radio.value = 0; /* nada se ve calado */ if (e.lugar) e.interior.mirar(c.position); this.posar();
  }
  /** Los vecinos cercanos y quietos miran a la cámara. */
  posar() { const j = this.e.jug; for (const o of [...this.e.vecinos.lista, ...this.e.equipo.lista]) o.posa = !o.oculto && Math.hypot(o.x - j.x, o.y - j.y) < 150 ? 1 : 0; }

  // ---------- Qué hay delante ----------
  /** Sitio en la foto de una bola de centro (x,y,z) y radio r: posición de -1 a 1 y parte del alto que ocupa. Null si no sale. */
  ver(x, y, z, r, margen = 1.4) {
    const c = this.e.cam.c, m = this.marco; v.set(x, y, z); const d = v.distanceTo(c.position); w.copy(v).applyMatrix4(c.matrixWorldInverse); if (w.z > -0.3) return null; w.applyMatrix4(c.projectionMatrix);
    const px = (w.x + 1) / 2 * innerWidth, py = (1 - w.y) / 2 * innerHeight, a = (px - m.x) / m.w * 2 - 1, b = (py - m.y) / m.h * 2 - 1, alto = 2 * r / (d * 2 * Math.tan(c.fov * Math.PI / 360)) * innerHeight / m.h;
    if (Math.abs(a) > 0.96 || Math.abs(b) > 0.96 || (!this.e.lugar && this.tapado(d, r, margen))) return null; return { a, b, alto, d };
  }
  /** En un selfie, la parte del centro que tapa quien juega. */
  delante() { const p = this.e.pos, q = this.ver(p.x, (this.e.yo.alto || 0) + 0.9, p.z, 0.3, 9); return q && { a: q.a, ancho: q.alto * this.marco.h / this.marco.w * 0.75 }; }
  /** ¿Hay un edificio entre la cámara y v? */
  tapado(d, r, margen) {
    const c = this.e.cam.c.position; rayo.origin.copy(c); rayo.direction.copy(v).sub(c).normalize(); const casas = [...EDIFICIOS.filter(b => !b.obra || levantada(b.obra)).map(b => [b.x - 24, b.y - 21 - b.fondo / 2, b.ancho, b.fondo]), [LUGARES.ruina[0] - 24, LUGARES.ruina[1] - 21, 3, 2.2]];
    return casas.some(([x, z, a, f]) => { caja.min.set(x - a / 2, 0, z - f / 2); caja.max.set(x + a / 2, 2.9, z + f / 2); if (caja.containsPoint(c)) return false; const q = rayo.intersectBox(caja, medio); return q && q.distanceTo(c) < d - r - margen; });
  }
  /** Todo lo que podría salir ahora: { k, nombre, x, y, z, r, peso, min }. min: tamaño mínimo en la foto. */
  sujetos() {
    const e = this.e, l = [], fuera = !e.lugar, pon = (k, nombre, x, y, z, r, peso, min = 0.05, mas) => l.push({ k, nombre, x, y, z, r, peso, min, ...mas }), bicho = (k, nombre, o, r = 0.35, peso = 3) => pon(k, nombre, X3(o.x), (o.bicho?.g.position.y || 0) + r, Z3(o.y), r, peso, 0.035);
    for (const o of e.vecinos.lista) if (!o.oculto && o.cuerpo.g.visible) pon(`v:${o.id}`, o.nombre, o.cuerpo.x, (o.cuerpo.alto || 0) + 0.78 * o.V.escala, o.cuerpo.z, 0.72 * o.V.escala, 4, 0.07);
    for (const o of e.animales.mascotas) if (!o.oculto) bicho(`a:${o.m.tipo}`, o.m.nombre, o, 0.33, 3);
    if (!fuera) { for (const o of e.animales.inquilinos) bicho(`a:${o.tipo}`, o.nombre, o, 0.33, 3); const o = e.sucesos.m?.pato; if (o && !o.invisible) pon('s:patocasa', 'El pato rebelde', o.g.position.x, o.g.position.y + 0.35, o.g.position.z, 0.35, 6); if (e.lugar === 'cueva') { const c = e.cueva.luces; c.slice(0, -1).forEach(q => pon('l:cueva', 'La cueva de cristal', q.x, q.y, q.z, 0.8, 1, 0.05)); } if (sesion.negocio) for (const q of e.clientes.lista) pon('m:cliente', q.nombre, X3(q.x), 0.78, Z3(q.y), 0.72, 2, 0.07, q.esVecino && { vecino: q.esVecino }); return l; }
    for (const o of e.animales.ganado) if (!o.oculto) { const g = o.a.tipo; bicho(g === 'oveja' && o.a.variedad === 'verde' ? 'a:verde' : `a:${g}`, o.a.nombre, o, { gallina: 0.28, vaca: 0.65 }[g] || 0.5); }
    for (const o of e.animales.colmenas) pon('a:abejas', 'La colmena', X3(o.x), 0.5, Z3(o.y), 0.5, 2); e.gatos.lista.forEach((o, i) => { if (!o.oculto) bicho(i ? 'a:sardina' : 'a:bigotes', o.nombre, o, 0.28); });
    const F = e.fauna; for (const [o, r] of [[F.erizo, 0.2], [F.buho, 0.32]]) if (!o.oculto) { const g = o.g.position; pon(`a:${o.que}`, { erizo: 'Un erizo', buho: 'Un búho' }[o.que], g.x, g.y + r, g.z, r, 4, 0.03); } for (const o of F.vuelan) if (o.g.visible) { const g = o.g.position; pon('a:murcielago', 'Un murciélago', g.x, g.y, g.z, 0.2, 3, 0.025); }
    this.delSuceso(pon);
    // Lugares: se ven de lejos, así que piden ocupar más foto
    const lugar = (k, nombre, x, y, r, alto = r * 0.8, min = 0.2, mas) => pon(k, nombre, x - 24, Math.max(0, pisada(x - 24, y - 21)) + alto, y - 21, r, 1, min, { margen: 4, ...mas }), casa = (k, id, nombre) => { const b = EDIFICIOS.find(q => q.id === id); lugar(k, nombre || b.nombre, b.x, b.y - b.fondo / 2, 2.1, 1.7); };
    casa('l:casa', 'casa'); casa('l:local', 'local', nombreLocal()); casa('l:reloj', 'pueblo'); casa('l:refugio', 'refugio'); lugar('l:fuente', 'La fuente', 24, 21.3, 1.1, 0.9); lugar('l:huerta', 'La huerta', HUERTA.x + HUERTA.ancho / 2, HUERTA.y + HUERTA.alto / 2, 2, 0.3, 0.16); lugar('l:puente', 'El puente', PUENTE.x, PUENTE.y, 1.6, 0.5, 0.14); lugar('l:muelle', 'El muelle', MUELLE.x + 0.6, MUELLE.y, 1.2, 0.3, 0.12); lugar('l:ruina', 'La casa abandonada', LUGARES.ruina[0], LUGARES.ruina[1], 1.5, 1.2);
    for (const [k, P] of Object.entries(PARCELAS)) if (juego.partida.obras[k].hecha) lugar('l:obra', P.nombre, P.x + P.ancho / 2, P.y + P.fondo / 2, 2, 1.4);
    if (levantada('playa')) { lugar('l:faro', 'El faro', FARO.x, FARO.y, 3, 3, 0.16); if (e.jug.y > 44 * C) for (const x of [10, 18, 26, 32]) lugar('l:mar', 'El mar', x, orilla(x) + 5, 2, -0.2, 0.07); } if (levantada('bosque')) lugar('l:abuelo', 'El roble abuelo', 70, 32, 2.6, 2.4);
    if (levantada('molino')) { lugar('l:molino', 'El molino', 14, -17.6, 2.6, 3, 0.16); lugar('l:lavanda', 'El campo de lavanda', LAVANDA.x + LAVANDA.ancho / 2, LAVANDA.y + LAVANDA.alto / 2, 3, 0.3, 0.16); }
    if (levantada('puente')) { for (const [x, y] of [[59, -14], [63, -15], [68, -13]]) lugar('l:lago', 'El lago', x, y, 2.4, 0, 0.1); lugar('l:cascada', 'La cascada', CASCADA.x, CASCADA.y, 2.2, 2.4, 0.12); }
    if (levantada('olivar')) { lugar('l:teatro', 'El teatro romano', TEATRO.x, TEATRO.y - 2, 3.4, 1, 0.16); lugar('l:mosaico', 'El mosaico', MOSAICO.x, MOSAICO.y, 2, 0.1, 0.16); }
    if (levantada('embarcadero')) { if (e.jug.y > 44 * C) lugar('l:isla', 'La isla', ISLA.x, ISLA.y, 4, 1.2, 0.12); for (const o of e.zonas.cabras) bicho('a:cabra', o.nombre, o, 0.5); }
    if (levantada('vinedo')) lugar('l:vinedo', 'El viñedo', VINAS.x + VINAS.ancho / 2, 44, 3, 0.4, 0.14); if (levantada('sierra')) lugar('l:cantera', 'La cantera', CANTERA.x, CANTERA.y + 2, 3.4, 1.4, 0.14);
    if (levantada('salinas')) { for (const x of [82, 87, 92]) lugar('l:salinas', 'Las salinas', x, 48.4, 2.6, 0.1, 0.1); for (const m of e.zonas.flamencos) pon('a:flamenco', 'Un flamenco', m.position.x, 0.7, m.position.z, 0.5, 3, 0.035); }
    if (levantada('dehesa')) { for (const [x, y] of ALCORNOQUES) lugar('l:dehesa', 'La dehesa', x, y, 1.8, 1.8, 0.16); for (const o of e.zonas.cerdos) bicho('a:cerdo', o.nombre, o, 0.4); }
    if (levantada('toldos') && e.jug.x < 4 * C && e.jug.y < 6 * C) for (const [x, y] of [[-14.1, -6.6], [-14.1, 0], [-14.1, -14]]) lugar('l:toldos', 'Valdetoldos', x, y, 2.6, 1.3, 0.16);
    juego.partida.huerta.forEach((q, i) => { if (madura(q)) { const s = e.huerta.parcelas[i]; pon('m:cosecha', 'La cosecha', X3(s.x), 0.3, Z3(s.y), 0.35, 1.5, 0.06); } });
    for (const s of e.huerta.parcelas) if (s.raro && s.raro !== 'raro') { const g = s.verde.position, big = s.raro === 'giga'; pon(big ? 'm:gigante' : 'm:mutacion', nombrePieza(juego.partida.huerta[s.parcela]), g.x, big ? 0.9 : 0.45, g.z, big ? 0.9 : 0.4, 5, 0.06); }
    const f = fiestaHoy(); if (f) { const [x, y] = sitios(f).sitio; lugar(`m:${f}`, FIESTAS[f].nombre, x, y, 1.8, 1.5, 0.16, { peso: 2 }); } return l;
  }
  delSuceso(pon) {
    const S = this.e.sucesos, h = sucesoHoy(), m = S.m || (S.viejo?.fin > 0 ? S.viejo : null), de = (id, o, nombre = RECUERDOS[`s:${id}`].nombre) => { const g = o?.g || o?.bicho?.g || o?.persona3?.g; if (!g?.visible || o.invisible) return; caja.setFromObject(g); if (caja.isEmpty()) return; caja.getCenter(medio); pon(`s:${id}`, nombre, medio.x, medio.y, medio.z, Math.min(1.6, (caja.max.y - caja.min.y) / 2), 6, 0.04); };
    if (S.perroSuelto) de('perro', S.perroSuelto); if (S.tesoroAqui) de('tesoro', S.tesoroAqui); for (const o of S.fijos) if (o.que === 'ovejaVerde') pon('a:verde', 'La oveja verde', X3(o.x), 0.5, Z3(o.y), 0.5, 5);
    if (!m) return; if (m.id === 'enjambre') { const o = m.enj; if (o) pon('s:enjambre', 'El enjambre', X3(o.x), (o.y3 || 0) + 1.6, Z3(o.y), 0.6, 6); }
    else if (m.id === 'arcoiris') { for (const o of m.cosas) de('arcoiris', o); if (m.cosas.some(o => !o.invisible)) { const a = m.g.children[0]; for (const g of [0.2, 0.5, 0.9, 1.4, 1.75, 2.25, 2.65, 2.95]) pon('s:arcoiris', 'El arcoíris', a.position.x + Math.cos(g) * 12.5 * Math.cos(a.rotation.y), Math.sin(g) * 12.5, a.position.z - Math.cos(g) * 12.5 * Math.sin(a.rotation.y), 1.3, 6, 0.06, { margen: 40 }); } }
    else if (!['tesoro', 'perro', 'patocasa', 'estrellas'].includes(m.id)) for (const o of m.cosas) de(m.id, o); if (m.id === 'tesoro') { const o = this.e.vecinos.lista.find(q => q.id === 'amadeo'); if (h && !o.oculto) pon('s:tesoro', 'Amadeo y el mapa', o.cuerpo.x, 0.8, o.cuerpo.z, 0.72, 5, 0.07); }
  }
  /** Lo que sale ahora mismo en la foto, lo principal primero. */
  mirar() {
    const e = this.e, p = juego.partida, h = p.minuto / 60, por = new Map(), yo = this.selfie && this.delante(), sale = s => { const q = this.ver(s.x, s.y, s.z, s.r, s.margen); if (!q || q.alto < s.min || q.d > LEJOS || (yo && q.d > this.lejos && Math.abs(q.a - yo.a) < yo.ancho && s.peso > 1.9)) return; const centro = Math.abs(q.a) < 0.5 && Math.abs(q.b) < 0.6, grande = s.peso <= 1 ? [0.3, 0.42] : [0.14, 0.24], en = q.alto >= grande[1] && q.alto < 1.5 && centro ? 3 : q.alto >= grande[0] ? 2 : 1, n = { ...s, e: en, vale: s.peso * 10 + en * 4 - Math.hypot(q.a, q.b) * 5 }, ya = por.get(s.k); if (!ya || n.vale > ya.vale) por.set(s.k, n); };
    for (const s of this.sujetos()) { sale(s); if (s.vecino) sale({ ...s, k: `v:${s.vecino}`, peso: 4 }); } const l = [...por.values()], vec = l.filter(s => s.k.startsWith('v:')), mom = (k, vale = 5, en = 3) => l.push({ k: `m:${k}`, nombre: RECUERDOS[`m:${k}`].nombre, e: en, vale, momento: true });
    if (this.selfie) { mom('selfie', 60); if (vec.length) mom('selfieamigo', 8); if (e.animales.mascotas.some(o => l.some(s => s.k === `a:${o.m.tipo}`))) mom('selfiemascota', 8); } if (vec.length > 2) mom('grupo', 55);
    if (!e.lugar) { const { lluvia, nieve } = e.tiempoQueHace.ahora, cielo = !this.selfie && this.inc < -0.28; if (h >= 18.5 && h < 20.5 && lluvia < 0.1) mom('atardecer', 14); if ((h > 21.5 || h < 5) && cielo && lluvia < 0.1) { mom('estrellas', 26); if (sucesoHoy()?.id === 'estrellas') l.push({ k: 's:estrellas', nombre: 'Lluvia de estrellas', e: 3, vale: 90 }); } if (lluvia > 0.2) mom('lluvia', 9); if (nieve > 0.2) mom('nieve', 9); }
    return l.sort((a, b) => b.vale - a.vale);
  }
  zona() {
    const e = this.e, { x, y } = e.jug, l = e.lugar; if (l) return l === 'cueva' ? 'en la cueva' : l === 'casa' ? 'en casa' : l === 'local' ? `en ${nombreLocal()}` : DENTRO[l] || 'en el pueblo';
    if (enPlaza(x, y, 100)) return 'en la plaza'; if (enHuerta(x, y, 40)) return 'en la huerta'; if (enGranja(x, y, 20)) return 'en la granja'; if (e.barca.on) return y < 0 ? 'en la barca, por el lago' : 'en la barca, por el mar'; if (y > 60 * C) return 'en la isla'; if (x > 82 * C && y < 44 * C) return y < 0 ? 'en la dehesa' : 'en la sierra'; if (x > 46 * C && y > 44 * C) return 'en las salinas'; if (x < -C && y > 39.5 * C) return 'en el viñedo'; if (y < -C) return x < 42 * C ? 'en el prado del molino' : 'junto al lago'; if (x < -C) return x < -12.5 * C || y < 20 * C ? 'en las ruinas' : 'en el olivar'; if (y > 44 * C) return 'en la playa'; if (x > 59 * C) return 'en el bosque hondo'; if (x > 46 * C) return 'en el bosque'; return Math.hypot(x - MUELLE.x * C, y - MUELLE.y * C) < 160 ? 'junto al río' : 'en el pueblo';
  }
  titulo(l) {
    const z = this.zona(), s = l.filter(q => !q.momento), v2 = s.filter(q => q.k.startsWith('v:') || q.k.startsWith('a:')).map(q => q.nombre), May = t => t.charAt(0).toUpperCase() + t.slice(1), une = n => n.slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' y $1');
    if (this.selfie) return v2.length ? `Selfie con ${une(v2)}` : `Selfie ${z}`; const q = s[0]; if (!q) return l[0] ? `${l[0].nombre} ${z}` : `Un rato ${z}`; if (q.k.startsWith('v:') || q.k.startsWith('a:')) return `${May(une(v2))} ${z}`; if (/^[lms]:/.test(q.k) && !['m:cosecha', 'm:cliente', 'm:gigante', 'm:mutacion'].includes(q.k)) return q.k.startsWith('s:') && q.nombre === RECUERDOS[q.k].nombre ? q.nombre : v2.length ? `${May(une(v2))}, con ${q.nombre.replace(/^(El|La|Tu|Un|Una) /, t => t.toLowerCase())} al lado` : q.nombre; return `${q.nombre} ${z}`;
  }
  /** Hace la foto. Devuelve { lienzo, l, titulo, e }. */
  disparar() {
    const e = this.e, m = e.motor, r = this.marco, l = this.mirar(), vert = r.h > r.w, W = vert ? 720 : 960, H = vert ? 960 : 720, lienzo = document.createElement('canvas'), k = m.lienzo.width / innerWidth, marca = e.marca.visible; lienzo.width = W; lienzo.height = H;
    e.marca.visible = false; m.pintar(); const c = lienzo.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(m.lienzo, r.x * k, r.y * k, r.w * k, r.h * k, 0, 0, W, H); e.marca.visible = marca;
    return { lienzo, l, titulo: this.titulo(l), lugar: this.zona(), vertical: vert, e: l.length ? Math.max(...l.slice(0, 1).map(q => q.e)) : 1 };
  }
}
