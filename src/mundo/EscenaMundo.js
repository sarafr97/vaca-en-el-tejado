// El mundo: monta el pueblo en 3D, mueve al personaje, decide qué se puede usar y reparte el trabajo.
// Las posiciones se guardan en unidades del mapa (32 por casilla); X3 y Z3 las pasan al espacio 3D.
import * as T from '../../lib/three.module.min.js';
import * as K from '../config.js';
import { juego, sesion, enPausa, personaje, fecha, levantada } from '../nucleo/estado.js';
import { avanzar } from '../nucleo/reloj.js';
import { al, avisar } from '../nucleo/eventos.js';
import { siguiente } from '../nucleo/huerta.js';
import { limitar, azarCon, elegir } from '../nucleo/util.js';
import { DECORADO } from '../datos/objetos.js';
import * as M from '../datos/mapa.js';
import { esLocal, LOCALES, nombreLocal } from '../nucleo/negocio.js';
import { U, X3, Z3, aX, aY, soltar } from '../tres/obra.js';
import { crearTerreno, pisada } from '../tres/terreno.js';
import { crearNaturaleza } from '../tres/naturaleza.js';
import { ALA, crearCasa } from '../tres/casas.js';
import { crearRotulo } from '../tres/letras.js';
import { crearCosas, crearGuirnaldas, crearMesaLarga } from '../tres/cosas.js';
import { crearAire } from '../tres/aire.js';
import { Persona } from '../tres/gente.js';
import { Motor } from './Motor.js';
import { Precarga } from './Precarga.js';
import { Camara, ZOOM } from './Camara.js';
import { Luz } from './Luz.js';
import { despejado, enRio, enPlaza, enCalle, enCaminoDeAntes, enCaminoViejo, enGranja, enHuerta, enCaminoMonte, enCaminoPueblo, enSolarPueblo, parcelaEn, RIO_PUNTOS } from './zonas.js';
import { PRISA_EMPEDRADO } from '../datos/pueblo.js';
import { AGUA, ALTA, bloquear, LIMITES_VIEJOS, libre, cercaLibre, buscarRuta, usarRejilla, conRejilla, PUEBLO } from './rutas.js';
import { ARBOLES_NORTE, ARBOLES_ZONA, BOSQUES_NORTE, BOSQUES_ZONA, ISLOTE, LAVANDA, PRISA_AGUA, medidaIsla, medidaLago, MUELLES, PARQUE, sueloZona, tierra, TRIGAL, zonasEn } from '../datos/zonas.js';
import { Zonas } from './Lugares.js';
import { Tren } from './Tren.js';
import { Barca } from './Barca.js';
import { crearMolino } from '../tres/zonas.js';
import { Huerta } from './Huerta.js';
import { Interior, IX, IY } from './Interior.js';
import { Ambiente } from './Ambiente.js';
import { Vecinos } from './Vecinos.js';
import { Clientes } from './Clientes.js';
import { Campo } from './Campo.js';
import { Animales } from './Animales.js';
import { Recursos } from './Recursos.js';
import { Obras, SUELO_ALTO } from './Obras.js';
import { Pueblo } from './Pueblo.js';
import { Cueva } from './Cueva.js';
import { Fiestas } from './Fiestas.js';
import { Tiempo } from './Tiempo.js';
import { Gatos } from './Gatos.js';
import { senal } from '../arte/senales.js';
import { Sucesos } from './Sucesos.js';
import { Fauna } from './Fauna.js';
import { Fotos } from './Fotos.js';
import { Equipo } from './Equipo.js';
import { Comercios } from './Comercios.js';
import { porAbrir } from '../nucleo/correo.js';
import { fiestaHoy } from '../nucleo/fiestas.js';
import { aspectoCasa, escaleraDe, sube, tramo } from '../nucleo/casa.js';
import { ALTO_ESCALERA } from '../tres/muebles.js';
import { suena } from '../nucleo/sonido.js';
import { hayObra } from '../nucleo/solares.js';
import { pantalla } from '../nucleo/pantalla.js';

const SITIOS_BANCO = [[33.9, 18.5], [31.3, 15.7], [35.4, 24.4]];
const C = K.CASILLA, ARBOLES = ['roble', 'pino', 'cipres', 'frutal', 'arbusto', 'abeto', 'olivo', 'sauce', 'palmera', 'alcornoque', 'almendro'], FAROLES_PLAZA = [[17.4, 22.6], [30.6, 22.6], [20.6, 16.4], [27.4, 16.4]].map(([x, y]) => [x - 24, y - 21]);
export const ANGULO = { abajo: 0, derecha: Math.PI / 2, arriba: Math.PI, izquierda: -Math.PI / 2 };
/** De una dirección cualquiera, la más parecida de las cuatro. */
export const lado = (dx, dy) => (Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx < 0 ? 'izquierda' : 'derecha') : dy < 0 ? 'arriba' : 'abajo');
/** Trozo de mundo que se ve en el mapa del menú, en casillas. */
export const PLANO = { x: -36, y: -59, ancho: 162, alto: 151 };
/** Aspecto de un edificio, con los cambios que haya hecho quien juega. */
export const estiloDe = b => ({ ...b.estilo, ...juego.partida?.fachadas[b.id], ...(b.id === 'casa' && juego.partida && aspectoCasa(juego.partida.interiores.casa)) });

export class EscenaMundo {
  constructor(padre, estacion) {
    this.teclas = new Set(); this.interactivos = []; this.cosas = []; this.ruta = []; this.alLlegar = null; this.tiempo = 0; this.foco = null; this.lugar = null; this.panel = 0; this.efectos = []; this.oyentes = {}; this.rotulos = {};
    this.events = { on: (n, f) => (this.oyentes[n] ??= []).push(f) };
    this.motor = new Motor(padre); this.lienzo = this.motor.lienzo; const e = this.motor.escena; this.aire = crearAire(e, this.motor.quieto); this.luz = new Luz(this.motor, this.aire); this.cam = new Camara(this.motor);
    this.fuera = new T.Group(); this.dentro = new T.Group(); this.gente = new T.Group(); this.senales = new T.Group(); e.add(this.fuera, this.dentro, this.gente, this.senales);
    this.montarPueblo(); this.obras = new Obras(this); this.pueblo = new Pueblo(this); this.montarBosque(); this.zonas = new Zonas(this); this.sembrarZonas(); this.barca = new Barca(this); this.estacion = estacion; this.cueva = new Cueva(this); this.recursos = new Recursos(this); PUEBLO.viejo = null; this.tren = new Tren(this); this.construir();
    this.jug = { x: M.LLEGADA.x * C, y: M.LLEGADA.y * C, dir: 'abajo', ang: 0, andando: false }; this.pos = { x: 0, z: 0 };
    this.huerta = new Huerta(this); this.interactivos.push(...this.huerta.parcelas); this.exteriores = this.interactivos; this.tiempoQueHace = new Tiempo(this); this.fiestas = new Fiestas(this);
    this.campo = new Campo(this); this.vecinos = new Vecinos(this); this.animales = new Animales(this); this.gatos = new Gatos(this); this.sala = new Interior(this); this.clientes = new Clientes(this); this.ambiente = new Ambiente(this); this.sucesos = new Sucesos(this); this.fauna = new Fauna(this); this.equipo = new Equipo(this); this.fotos = new Fotos(this); this.comercios = new Comercios(this); this.precarga = new Precarga(this);
    this.montarSenales(); this.montarControles();
    this.motor.alCambiar = n => { this.luz.calidad(n); this.hierba(); }; this.motor.preparar = n => this.precarga.otroNivel(q => this.luz.calidad(q), n, this.motor.nivel); this.motor.poner(pantalla.movil ? 1 : 2);
    const rotular = () => { for (const id of LOCALES) this.exteriores.find(i => i.id === id).nombre = nombreLocal(id); this.rotular(); }; al('negocio', rotular); al('tutorial', rotular);
    al('dia', () => { this.pintarFiesta(); if (!this.lugar) this.gatos.colocar(); }); for (const q of ['correo', 'dia']) al(q, () => this.mirarBuzon()); al('riegaLluvia', () => this.huerta.pintar()); al('apariencia', () => this.vestir());
  }

  // ---------- Montaje del mapa: choques y cosas que se usan ----------
  montarPueblo() {
    // El río corta el paso, salvo por el puente y el muelle
    for (let y = K.MUNDO_Y; y < K.MUNDO_H; y += K.CELDA) for (let x = RIO_PUNTOS[0][0] - 300; x < RIO_PUNTOS[0][0] + 300; x += K.CELDA) if (enRio(x + 8, y + 8, 2)) bloquear(x, y, K.CELDA, K.CELDA);
    for (const z of [M.PUENTE, M.MUELLE]) bloquear((z.x - z.ancho / 2) * C, (z.y - z.alto / 2) * C, z.ancho * C, z.alto * C, 0);
    const p = M.PUENTE; [-1, 1].forEach(s => bloquear((p.x - p.ancho / 2) * C, (p.y + s * p.alto / 2) * C - (s < 0 ? 4 : 10), p.ancho * C, 14));
    // Todo el mapa es una sola pieza: solo cortan el agua y la tapia del borde. Por el mar y el lago, en barca
    for (let y = K.MUNDO_Y; y < K.MUNDO_H; y += K.CELDA) for (let x = K.MUNDO_X; x < K.MUNDO_W; x += K.CELDA) {
      const a = (x + 8) / C, b = (y + 8) / C; if (!tierra(a, b)) bloquear(x, y, K.CELDA, K.CELDA);
      if (b < 0 ? medidaLago(a, b) < 0.93 && Math.hypot(a - ISLOTE.x, b - ISLOTE.y) > ISLOTE.r + 0.7 : b > 50 && b > M.orilla(a) + 1 && b < 91.5 && a > -8 && a < 46 && medidaIsla(a, b) > 1.12 && !(a > 34 && a < 42 && b < 60.5)) bloquear(x, y, K.CELDA, K.CELDA, 0, AGUA);
    }
    this.limitesViejos();
    for (const z of MUELLES) { const q = [(z.x - z.ancho / 2) * C, (z.y - z.alto / 2) * C, z.ancho * C, z.alto * C]; bloquear(...q, 0); bloquear(...q, 0, LIMITES_VIEJOS); bloquear(q[0] - 14, q[1] - 14, q[2] + 28, q[3] + 28, 1, AGUA); }
    for (const [x, y, w, h] of Object.values(M.PASOS)) bloquear(x * C, y * C, w * C, h * C, 1, LIMITES_VIEJOS);
    for (const b of M.EDIFICIOS) { const x = b.x * C, y = b.y * C, w = b.ancho * C, f = b.fondo * C; if (!b.obra) bloquear(x - w / 2, y - f, w, f); this.interactivos.push({ ...b, oculto: !!b.obra, verbo: 'Puerta', x, y, zona: [x - 15, y - 4, 30, 4], alto3: 2.1, caja: [x - w / 2, y - f, w, f + 4, 3.6] }); }
    for (const d of M.DECORACION) {
      const x = d.x * C, y = d.y * C; this.colocar(d.tipo, x, y); if (!d.texto && !d.accion) continue; const [w, h] = DECORADO[d.tipo].choque, fuente = d.tipo === 'fuente';
      this.interactivos.push({ ...d, x, y, zona: fuente ? [x - 46, y - 70, 92, 92] : [x - w / 2, y - h, w, h], alto3: { fuente: 2, puesto: 2.3, tablon: 1.6, plano: 1.5, cruces: 1.3, taller: 1.2, abuelo: 2.2, barcaArena: 1, castillo: 0.8, buzon: 1.15, cartel: 1.2, banco: 0.9 }[d.tipo] || 0.6, caja: d.tipo === 'puesto' ? [x - 46, y - 40, 92, 44, 2.2] : null });
    }
    // Valla de la huerta, con la entrada arriba
    const { x: hx, y: hy, ancho: w, alto: h } = M.HUERTA;
    for (let i = 0; i < w; i++) for (const y of [hy, hy + h]) if (y !== hy || i < 4 || i > 5) bloquear((hx + i) * C, y * C - 8, C, 8);
    for (let j = 1; j <= h; j++) for (const x of [hx, hx + w]) bloquear(x * C - 4, (hy + j) * C - 35, 8, 32);
  }
  /** Cómo estaba partido el mapa antes de abrirlo. Solo para sembrar igual que siempre (ver LIMITES_VIEJOS). */
  limitesViejos() {
    const v = (x, y, w, h) => bloquear(x, y, w, h, 1, LIMITES_VIEJOS); v(K.MUNDO_X, K.MUNDO_Y, K.MUNDO_W - K.MUNDO_X, -32 * C - K.MUNDO_Y); v(K.MUNDO_X, K.MUNDO_Y, -30 * C - K.MUNDO_X, K.MUNDO_H - K.MUNDO_Y); v(120 * C, K.MUNDO_Y, K.MUNDO_W - 120 * C, K.MUNDO_H - K.MUNDO_Y); v(0, 0, K.MUNDO_W, C * 1.2); v(0, M.PUEBLO_H * C - 14, K.MUNDO_W, 14); v(81.75 * C, 0, 0.25 * C + 8, M.PUEBLO_H * C); v(M.PUEBLO_W * C - 16, 0, 16, M.PUEBLO_H * C);
    for (let y = M.PUEBLO_H * C; y < 60 * C; y += K.CELDA) for (let x = 0; x < K.MUNDO_W; x += K.CELDA) if ((x < C || x + 8 > 43.2 * C || y + 8 > (M.orilla((x + 8) / C) - 0.1) * C) && !(x > 46 * C && sueloZona((x + 8) / C, (y + 8) / C))) v(x, y, K.CELDA, K.CELDA);
    for (let y = K.MUNDO_Y; y < K.MUNDO_H; y += K.CELDA) for (let x = K.MUNDO_X; x < K.MUNDO_W; x += K.CELDA) { const a = (x + 8) / C, b = (y + 8) / C; if ((a < 0 || b < 0 || b > 60 || a > 82 && b < 44) && !sueloZona(a, b)) v(x, y, K.CELDA, K.CELDA); }
  }
  colocar(tipo, x, y) {
    if (tipo === 'fuente') { for (let a = -2; a <= 2; a += 0.5) for (let b = -2; b <= 2; b += 0.5) if (Math.hypot(a + 0.25, b + 0.25) < 1.75) bloquear(x + a * C, y - 0.7 * C + b * C, 16, 16); }
    else { const [w, h] = DECORADO[tipo].choque; if (w) bloquear(x - w / 2, y - h, w, h); } this.cosas.push({ tipo, x: X3(x), z: Z3(y) });
  }
  montarBosque() {
    const azar = azarCon(77), puestos = [];
    const estorba = (x, y) => enRio(x, y, 44) || enCaminoViejo(x, y, 26) || enPlaza(x, y, 30) || enHuerta(x, y, 30) || enGranja(x, y, 26) || parcelaEn(x, y, 46)
      || M.CLAROS.some(([a, b, r]) => Math.hypot(a * C - x, b * C - y) < r * C) || Math.abs(x - M.PUENTE.x * C) < 150 && Math.abs(y - M.PUENTE.y * C) < 90
      || this.interactivos.some(i => Math.hypot(i.x - x, i.y - y) < 60) || enSolarPueblo(x, y, 34) || Math.abs(x / C - PARQUE.x) < PARQUE.ancho / 2 + 1 && y > 40 * C && y < 44 * C || x > 56 * C && [1.4, 2.8].some(q => enCaminoDeAntes(x, y - q * C, 20)) || y > 44 * C && y > (M.orilla(x / C) - 4) * C || puestos.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.4) < 48);
    const junto = (x, y) => Math.abs(x - 9 * C) < 5.7 * C && y > 11.8 * C && y < 18 * C; // sitio para que tu casa crezca
    const tapa = (x, y) => M.EDIFICIOS.some(b => b.obra && Math.abs(x - b.x * C) < 3.4 * C && y > b.y * C && y < (b.y + 7.5) * C) || (Math.abs(x - 54.6 * C) < 3 * C && y > 33 * C && y < 41 * C) || (x > 62 * C && x < 76 * C && y < 6 * C); // ni la casa abandonada; un árbol delante no dejaría ver la fachada
    const COPA = { roble: 1.5, pino: 1.6, abeto: 1.2, arbusto: 0.75 }, roza = (tipo, x, y) => M.EDIFICIOS.some(b => Math.abs(x / C - b.x) < b.ancho / 2 + 0.35 + COPA[tipo] && y / C < b.y + 0.36 + COPA[tipo] && y / C > b.y - b.fondo - 0.36 - COPA[tipo]); // la copa no se mete en el tejado
    for (const b of M.BOSQUES) for (let i = 0; i < b.ancho * b.alto * b.densidad * 3; i++) {
      const x = (b.x + azar() * b.ancho) * C, y = (b.y + azar() * b.alto) * C, tipo = elegir(b.tipos, azar); azar();
      if (!estorba(x, y)) { puestos.push([x, y]); if (junto(x, y) || enCalle(x, y, 26) || roza(tipo, x, y) || tipo !== 'arbusto' && tapa(x, y)) continue; if (b.ralo && i % b.ralo || despejado(x, y, 16)) { const [w, h] = DECORADO[tipo].choque; bloquear(x - w / 2, y - h, w, h, 1, LIMITES_VIEJOS); } else this.colocar(tipo, x, y); }
    }
  }

  /** El bosque de las zonas nuevas, con su propio azar. */
  sembrarZonas() {
    const azar = azarCon(4177), puestos = [], cerca = (x, y, q) => puestos.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.3) < q), en = (x, y, z, m) => x > z.x - m && x < z.x + z.ancho + m && y > z.y - m && y < z.y + z.alto + m;
    const planta = (tipo, a, b) => { puestos.push([a, b]); if (!despejado(a * C, b * C, 16)) this.colocar(tipo, a * C, b * C); else { const [w, h] = DECORADO[tipo].choque || [0, 0]; if (w) bloquear(a * C - w / 2, b * C - h, w, h, 1, LIMITES_VIEJOS); } }; for (const [tipo, x, y] of ARBOLES_ZONA) planta(tipo, x, y);
    for (const b of BOSQUES_ZONA) for (let i = 0; i < b.ancho * b.alto * b.densidad * 2.4; i++) {
      const x = b.x + azar() * b.ancho, y = b.y + azar() * b.alto, tipo = elegir(b.tipos, azar);
      if (cerca(x, y, 1.6) || enRio(x * C, y * C, 40) || y < 0 && medidaLago(x, y) < 1.14 || en(x, y, LAVANDA, 0.8) || en(x, y, TRIGAL, 0.8) || [0, 1.5, 3].some(q => enCaminoDeAntes(x * C, (y - q) * C, 24)) || Math.abs(x - 63.6) < 6.6 && y < -21.5
        || this.interactivos.some(o => Math.abs(o.x / C - x) < 1.9 && y > o.y / C - 1.4 && y < o.y / C + 3.4) || this.zonas.ocupa(x, y, 1)) continue; if (x > -21 && x < 1 && y > -1 && y < 7.4) { puestos.push([x, y]); continue; } /* a la entrada de Valdetoldos no se ponen: taparían las tiendas */ planta(tipo, x, y);
    }
    this.sembrarNorte();
  }

  /** El almendral, las termas y la mina, y los bordes nuevos del este y el oeste. Con otro azar: lo de antes no se mueve. */
  sembrarNorte() {
    const azar = azarCon(9241), puestos = this.cosas.filter(c => c.z < -45).map(c => [c.x + 24, c.z + 21]), vale = (x, y) => !enRio(x * C, y * C, 44) && !despejado(x * C, y * C, 22) && !despejado(x * C, (y - 1.4) * C, 14) && !this.zonas.ocupa(x, y, 0.9) && !this.interactivos.some(o => Math.abs(o.x / C - x) < 1.9 && y > o.y / C - 1.6 && y < o.y / C + 3.2) && tierra(x, y);
    for (const [tipo, x, y] of ARBOLES_NORTE) if (vale(x, y)) { puestos.push([x, y]); this.colocar(tipo, x * C, y * C); }
    for (const b of BOSQUES_NORTE) for (let i = 0; i < b.ancho * b.alto * b.densidad * 2.2; i++) { const x = b.x + azar() * b.ancho, y = b.y + azar() * b.alto, tipo = elegir(b.tipos, azar); if (puestos.some(([a, c]) => Math.hypot(a - x, (c - y) * 1.3) < 1.7) || !vale(x, y)) continue; puestos.push([x, y]); this.colocar(tipo, x * C, y * C); }
  }

  // ---------- Modelos: dependen de la estación ----------
  construir() {
    const e = this.estacion; if (this.modelos) { this.modelos.forEach(g => { g.traverse(o => { if (o.material?.map) o.material.map.dispose(); }); soltar(g); }); this.casas.forEach(g => g && soltar(g)); }
    this.terreno = crearTerreno(e); if (pantalla.movil) this.terreno.traverse(o => { o.castShadow = false; }); /* el suelo recibe sombras, pero no hace falta que las dé */ this.objetos = crearCosas(e, this.cosas.filter(c => !ARBOLES.includes(c.tipo)), this.luz.lamparas); this.modelos = [this.terreno, crearNaturaleza(e, this.cosas.filter(c => ARBOLES.includes(c.tipo))), this.objetos]; this.fuera.add(...this.modelos);
    this.animales?.pintar(); this.casas = []; M.EDIFICIOS.forEach(b => this.pintarEdificio(b)); this.aire.estacion(e); this.hierba();
    this.luces = this.objetos.userData.faros.map(([x, z]) => ({ x, y: 2.35, z })); this.recursos.pintar(); this.obras.pintarTodo(); this.pueblo.pintar(); this.zonas.construir(); this.tren.pintar(); this.fiestas?.pintar(); this.unirLuces(); if (this.guirnaldas) this.pintarFiesta();
  }
  /** Suma a las farolas las luces de los edificios, de las casas construidas y de las obras del pueblo. */
  unirLuces() { const o = [...this.obras.luces, ...this.pueblo.luces, ...this.zonas.luces, ...(this.tren?.luces || []), ...(this.fiestas?.luces || []), ...(this.sucesos?.luces || []), ...M.EDIFICIOS.filter(b => b.id !== 'local' && (!b.obra || levantada(b.obra))).map(b => ({ x: b.x - 24, y: 2.1, z: b.y - 20.2, fuerza: 0.5 }))]; this.luces = [...this.luces.filter(l => !this.lucesObra?.includes(l)), ...o]; this.lucesObra = o; }
  hierba() { const n = this.motor.nivel; this.terreno.userData.hierba.forEach(h => { h.count = Math.round(h.userData.todas * [0.35, 0.7, 1][n]); }); }
  /** Cuánto hay hasta un edificio desde donde mira la cámara. */
  lejosDe(b) { const f = this.cam.foco; return Math.hypot(b.x - 24 - f.x, b.y - 23 - f.z); }
  pintarEdificio(b, ya) {
    const i = M.EDIFICIOS.indexOf(b); if (this.casas[i]) soltar(this.casas[i]); this.casas[i] = null; if (b.obra && !levantada(b.obra)) return;
    if (b.lejos && !ya && this.lejosDe(b) > 46) return; // se levanta al acercarse (Zonas.repasar)
    const g = this.casas[i] = (b.tipo === 'molino' ? crearMolino : crearCasa)(b, estiloDe(b), this.estacion, b.id === 'local' ? this.luz.local : this.luz.casas); this.fuera.add(g);
    if (LOCALES.includes(b.id)) { const r = this.rotulos[b.id] = crearRotulo(); g.add(r); this.rotular(); } else if (b.estilo.escaparate) { const r = crearRotulo(); g.add(r); r.userData.escribir(b.nombre); }
  }
  /** Tras terminar una obra del pueblo: aparece lo nuevo sin rehacer lo demás. */
  estrenar(id) { M.EDIFICIOS.forEach(b => b.obra === id && this.pintarEdificio(b)); this.pueblo.pintar(); this.zonas.choques(); this.zonas.pintar(); if (this.tren.sucio) this.tren.pintar(); this.unirLuces(); this.campo.sembrar(); }
  /** Choques de las habitaciones añadidas a los lados de tu casa. */
  alasCasa() { const b = M.EDIFICIOS.find(q => q.id === 'casa'), a = juego.partida && aspectoCasa(juego.partida.interiores.casa); for (const [l, n] of [[-1, a?.alaI], [1, a?.alaD]]) bloquear((b.x + (l < 0 ? -b.ancho / 2 - ALA.ancho : b.ancho / 2)) * C, (b.y - ALA.atras - ALA.fondo) * C, ALA.ancho * C, ALA.fondo * C, n ? 1 : 0, PUEBLO); this.despegar(); }
  rotular() { for (const [id, r] of Object.entries(this.rotulos)) { const n = juego.partida ? nombreLocal(id) : 'Local vacío'; if (r.userData.dice !== n) { r.userData.dice = n; r.userData.escribir(n); } } }
  cambiarEstacion() { const e = juego.partida ? fecha().estacion : this.estacion; if (e === this.estacion) return; this.estacion = e; this.construir(); this.motor.t = this.motor.n = 0; }

  // ---------- Entrar y salir de los interiores ----------
  /** Donde se está: una sala con muebles o la cueva. */
  get interior() { return this.lugar === 'cueva' ? this.cueva : this.sala; }
  entrar(id, fundido = true) {
    this.obras.bajar(); this.barca.dejar(); this.tren.dejar(); this.montado = null; this.parar(); if (esLocal(id)) sesion.local = id; this.lugar = juego.partida.lugar = id; this.interior.montar(id); this.vecinos.mostrar(false); this.vecinos.enInterior(id); this.comercios.entrar(id); this.actualizarInterior(); this.verFuera(false);
    const s = this.interior.salida; [this.jug.x, this.jug.y] = cercaLibre(IX + (s.x + 0.5) * C, IY + s.y * C + 18); this.mirar('arriba'); this.animales.entrar(id); this.equipo.entrar(); this.encuadrar(); if (fundido) this.fundir();
    avisar('lugar', id);
  }
  /** Sube o baja de planta en tu casa. */
  cambiarPlanta(planta, fundido = true) {
    const it = this.sala, id = this.lugar, e = escaleraDe(it.casa); this.montado = null; this.parar(); it.montar(id, planta); this.actualizarInterior(); const t = tramo(e), [dx, dy] = sube(e), c = planta ? t[2] : [t[0][0] - dx, t[0][1] - dy];
    [this.jug.x, this.jug.y] = cercaLibre(IX + (c[0] + 0.5) * C, IY + (c[1] + 0.5) * C); const s = planta ? 1 : -1; this.mirarHacia(dx * s, dy * s); if (this.yo) this.yo.alto = 0; this.animales.entrar(id); this.equipo.entrar(); this.sucesos.cambiaLugar(id); this.encuadrar(this.cam.giro); if (fundido) this.fundir(); avisar('planta', planta);
  }
  /** Quien juega recorre los peldaños y, al llegar, pasa lo que toque. pasos: casillas del mapa de abajo arriba; alto: altura de abajo. */
  trepar(pasos, arriba, alto, alLlegar) {
    if (this.trepa) return; const l = arriba ? pasos : [...pasos].reverse(), a = l[0], b = l.at(-1), S = ALTO_ESCALERA, j = this.jug, dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy); this.trepa = true; this.teclas.clear(); this.parar(); this.mirarHacia(dx, dy); suena('escalera'); let q = 0;
    this.montado = p => { const d = -0.6 + q * (n + 0.6); p.x = X3((a[0] + 0.5 + dx / n * d) * C); p.z = Z3((a[1] + 0.5 + dy / n * d) * C); p.giro = j.ang; p.anda = 1; p.alto = alto + (arriba ? limitar((d + 0.5) / 2, 0, 1) * S : -limitar((d - 0.4) / 2, 0, 1) * S); return this.trepa; };
    this.efecto(this.motor.quieto ? 0.05 : 0.85, v => { q = v; }, () => { this.trepa = false; this.montado = null; alLlegar(); });
  }
  /** Hace cuentas en la planta en la que está quien juega: arriba de una casa construida, solo vale su suelo. */
  enPlanta(f) { return this.obras.arriba ? conRejilla(ALTA, f) : f(); }
  /** Quienes te siguen suben o bajan contigo. */
  traer() { this.parar(); if (this.yo) this.yo.alto = undefined; this.enPlanta(() => { for (const o of this.animales.mascotas) if (o.m.sigue) this.animales.junto(o); for (const o of this.equipo.lista) if (o.p.tarea === 'conmigo' && !o.dentro) { this.equipo.junto(o); o.cuerpo.alto = undefined; } }); }
  usarEscalera(i) {
    if (!this.lugar) { this.obras.usarEscalera(i); return; } const it = this.sala, e = escaleraDe(it.casa), arriba = !it.planta; this.trepar(tramo(e).map(([x, y]) => [x + IX / C, y + IY / C]), arriba, 0, () => this.cambiarPlanta(arriba ? 1 : 0));
  }
  /** Vuelve a leer choques y objetos tras mover muebles. */
  actualizarInterior() { this.interior.preparar(); this.interactivos = [...this.interior.interactivos, ...(this.vecinos.visibles || []), ...(this.comercios?.dentro || [])]; usarRejilla(this.interior.rejilla); if (this.jug) [this.jug.x, this.jug.y] = cercaLibre(this.jug.x, this.jug.y); this.equipo?.repasar(); }
  salir(fundido = true) {
    const estaba = this.lugar; this.obras.bajar(); this.interior.vaciar(); this.lugar = null; if (juego.partida) juego.partida.lugar = null;
    this.interactivos = this.exteriores; usarRejilla(PUEBLO); this.vecinos.visibles = null; this.comercios.salir(); this.verFuera(true); this.animales.salir(); if (!juego.partida) return;
    this.vecinos.colocar(); this.gatos.colocar(); const p = personaje(); [this.jug.x, this.jug.y] = cercaLibre(p.x, p.y); this.parar(); this.mirar('abajo'); this.encuadrar(); this.animales.reunir(); this.equipo.salir();
    if (fundido) this.fundir(); if (estaba) avisar('lugar', null);
  }
  verFuera(v) { this.fuera.visible = v; this.dentro.visible = !v; this.aire.mostrar(v); }
  fundir() { const n = document.getElementById('fundido'); n.classList.remove('va'); void n.offsetWidth; n.classList.add('va'); }
  /** Pone la cámara de golpe detrás de quien juega. */
  encuadrar(giro = 0) { this.cam.extra = 0; this.cam.saltar(X3(this.jug.x), Z3(this.jug.y), giro); }

  // ---------- Quien juega ----------
  vestir() { const p = this.yo; this.yo = new Persona(personaje().apariencia); if (p) { this.yo.g.rotation.y = this.yo.giro = p.giro; this.yo.g.visible = p.g.visible; p.quitar(); } this.gente.add(this.yo.g); }
  verJugador(v) { if (this.yo) this.yo.g.visible = v; }
  /** El banco de trabajo va en el césped de la Casa del Pueblo. Si quien juega ya había construido ahí, se pone en otro sitio. */
  ponerBanco() {
    const i = this.exteriores.find(q => q.id === 'banco_trabajo'), c = this.cosas.find(q => q.tipo === 'taller'), [x, y] = (SITIOS_BANCO.find(([a, b]) => !hayObra(a, b - 0.4, 1.3)) || SITIOS_BANCO[0]).map(v => v * C); if (i.x === x && i.y === y) return;
    const [w, h] = DECORADO.taller.choque; bloquear(i.x - w / 2, i.y - h, w, h, 0, PUEBLO); bloquear(x - w / 2, y - h, w, h, 1, PUEBLO); Object.assign(i, { x, y, zona: [x - w / 2, y - h, w, h] }); Object.assign(c, { x: X3(x), z: Z3(y) }); this.construir();
  }
  /** Pone en escena al personaje activo de la partida cargada. */
  empezar() {
    sesion.local = 'local'; this.comercios.empezar(); const dentro = juego.partida.lugar, p = personaje(); this.obras.bajar(); this.barca.on = false; this.barca.yo.visible = false; this.montado = null; this.vestir(); if (this.lugar) this.salir(false); else usarRejilla(PUEBLO); this.recursos.pintar(); this.obras.pintarTodo(); this.pueblo.pintar(); this.zonas.choques(); this.zonas.pintar(); this.barca.sembrar(); this.tren.empezar(); this.fiestas.pintar(); this.unirLuces(); this.gatos.colocar();
    this.ponerBanco(); [p.x, p.y] = cercaLibre(p.x, p.y); Object.assign(this.jug, { x: p.x, y: p.y }); this.mirar(p.dir); this.yo.g.rotation.y = this.jug.ang; this.motor.ajustar(juego.partida.ajustes.graficos);
    this.parar(); this.teclas.clear(); this.cambiarEstacion(); this.encuadrar();
    M.EDIFICIOS.forEach(b => this.pintarEdificio(b)); this.alasCasa(); this.huerta.pintar(); this.campo.sembrar(); this.vecinos.sucio = true; this.vecinos.colocar(); this.animales.empezar(); this.pintarFiesta(); this.equipo.empezar(); this.sucesos.empezar(); this.mirarBuzon();
    if (dentro) this.entrar(dentro, false);
  }
  /** Deja a quien juega en un punto del pueblo. */
  situar(x, y, dir, giro = 0) { this.obras.bajar(); this.barca.dejar(); this.tren.dejar(); this.montado = null; [this.jug.x, this.jug.y] = cercaLibre(x, y); Object.assign(personaje(), { x: this.jug.x, y: this.jug.y }); this.mirar(dir); this.encuadrar(giro); this.animales.reunir(); this.gatos.colocar(); }
  /** Si algo nuevo ha ocupado el sitio de quien juega, se le aparta. */
  despegar() { if (this.lugar || this.obras?.arriba || this.barca.on || this.tren?.on || !juego.partida || !this.jug || libre(this.jug.x, this.jug.y)) return; [this.jug.x, this.jug.y] = cercaLibre(this.jug.x, this.jug.y); this.parar(); }
  mirar(dir) { this.jug.dir = personaje().dir = dir; this.jug.ang = ANGULO[dir]; }
  mirarHacia(dx, dy) { this.jug.dir = personaje().dir = lado(dx, dy); this.jug.ang = Math.atan2(dx, dy); }

  // ---------- Controles ----------
  montarControles() {
    const DIR = { KeyW: 'arriba', ArrowUp: 'arriba', KeyS: 'abajo', ArrowDown: 'abajo', KeyA: 'izquierda', ArrowLeft: 'izquierda', KeyD: 'derecha', ArrowRight: 'derecha', KeyQ: 'giraI', KeyR: 'giraD' };
    window.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'Shift') this.correr = true;
      if (enPausa() || (this.fotos.on && (!DIR[e.code] || this.fotos.selfie))) return;
      if (DIR[e.code]) { this.teclas.add(DIR[e.code]); if (!DIR[e.code].startsWith('gira')) this.parar(); e.preventDefault(); }
      else if (e.code === 'KeyE') { // mantener E pulsada sirve para ir trabajando la huerta
        const f = this.foco, seguido = e.repeat && f?.parcela != null && this.tiempo - this.ultimoUso > 0.28 && siguiente(f.datos)[0] && siguiente(f.datos)[0] !== 'elegir';
        if (f && (!e.repeat || seguido)) this.usar(f);
      }
      else if (e.code === 'KeyC' && !e.repeat) { const a = juego.partida.ajustes; a.zoom = a.zoom > 2 ? 1 : ZOOM.calle; this.cam.extra = 0; }
      else if (/^Digit[1-8]$/.test(e.code) && !e.repeat) avisar('usarHueco', +e.code[5] - 1);
    });
    window.addEventListener('keyup', e => { if (DIR[e.code]) this.teclas.delete(DIR[e.code]); if (e.key === 'Shift') this.correr = false; });
    window.addEventListener('blur', () => { this.teclas.clear(); this.correr = false; });

    // Clic o toque: andar o usar. Arrastrar: girar la cámara. Rueda o dos dedos: acercar.
    const l = this.lienzo, dedos = new Map(); let largo = 0, pinza = 0; const acercar = f => { const a = juego.partida.ajustes; a.zoom = limitar(a.zoom * f, ZOOM.min, ZOOM.max); };
    l.addEventListener('pointerdown', e => { if (enPausa() || e.button === 1) return; document.activeElement?.blur?.(); try { l.setPointerCapture(e.pointerId); } catch { /* puntero ya suelto */ } dedos.set(e.pointerId, [e.clientX, e.clientY]); largo = dedos.size > 1 ? 99 : e.button === 2 ? 8 : 0; pinza = 0; });
    l.addEventListener('pointermove', e => {
      this.raton = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null; const a = dedos.get(e.pointerId); if (!a || enPausa()) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]);
      if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinza) acercar(d / pinza); pinza = d; return; }
      largo += Math.abs(dx) + Math.abs(dy); if (largo > 7) { this.girando = true; this.cam.girar(dx * 0.006, dy * 0.004); }
    });
    l.addEventListener('pointerup', e => { const era = dedos.delete(e.pointerId); pinza = 0; this.girando = false; if (era && largo <= 7 && !enPausa()) this.tocar(e.clientX, e.clientY); });
    l.addEventListener('pointercancel', e => { dedos.delete(e.pointerId); this.girando = false; }); l.addEventListener('pointerleave', () => { this.raton = null; }); l.addEventListener('contextmenu', e => e.preventDefault());
    l.addEventListener('wheel', e => { e.preventDefault(); if (!enPausa()) acercar(Math.exp(-limitar(e.deltaY, -120, 120) * 0.0012)); }, { passive: false });
  }
  tocar(cx, cy) {
    if (this.tren.on) { if (this.foco) this.usar(this.foco); return; } const i = this.bajoElRaton(cx, cy); avisar('clicMundo');
    if (i) { this.irA(i.x, i.dentro ? i.y : i.zona[1] + i.zona[3] + (i.accion === 'salir' ? -2 : 10), () => this.usar(i), i); return; }
    this.irAlSuelo(cx, cy);
  }
  /** Anda hasta el punto del suelo que se ha tocado. */
  irAlSuelo(cx, cy) {
    const alto = this.obras.arriba ? SUELO_ALTO : 0, p = this.cam.suelo(cx, cy, alto); if (!p || p.distanceTo(this.motor.camara.position) > 60) return; this.irA(aX(p.x), aY(p.z)); this.marca.position.set(p.x, (this.lugar ? 0 : alto || pisada(p.x, p.z)) + 0.07, p.z); this.marca.material.opacity = 1;
  }
  /** Qué cosa usable hay en un punto de la pantalla. */
  bajoElRaton(cx, cy) {
    const { ray } = this.cam.desde(cx, cy), p = new T.Vector3(), q = new T.Vector3(), box = new T.Box3(); let mejor = null, alza = this.obras.arriba ? SUELO_ALTO : 0, d = this.cam.suelo(cx, cy, alza)?.distanceTo(ray.origin) ?? 1e9; d += 0.35;
    for (const i of this.usables()) {
      if (i.oculto) continue; if (i.globo && ray.distanceToPoint(i.globo.position) < 0.42) { const n = i.globo.position.distanceTo(ray.origin) - 1; if (n < d) { d = n; mejor = i; } continue; }
      const [x, y, w, h, alto] = i.caja || (i.persona ? [i.x - 11, i.y - 11, 22, 22, 1.4] : i.parcela != null ? [...i.zona, 0.3] : [i.zona[0] - 3, i.zona[1] - 3, i.zona[2] + 6, i.zona[3] + 6, i.alto3]); box.min.set(X3(x), alza, Z3(y)); box.max.set(X3(x + w), alza + alto, Z3(y + h));
      if (!ray.intersectBox(box, p) || ((i.estilo || i.tipo === 'arbol') && this.calado(p))) continue; const n = p.distanceTo(ray.origin) - (i.persona ? 0.6 : 0) + (i.parcela != null ? q.set(X3(i.x), alza, Z3(i.y)).distanceTo(p) * 0.01 : 0); if (n < d) { d = n; mejor = i; }
    } return mejor;
  }
  /** ¿Se ve transparente este punto por estar entre la cámara y quien juega? (misma cuenta que el material calado) */
  calado(p) { const c = this.motor.camara.position, j = U.jugador.value.clone().sub(c), l = j.length(), d = p.clone().sub(c), t = d.dot(j.divideScalar(l)); return p.y > U.jugador.value.y - 0.72 && t < l - 0.7 + 0.2 * limitar(U.radio.value - 1, 0, 2) && d.addScaledVector(j, -t).length() < 1.15 * U.radio.value; }
  /** Todo lo que se puede usar ahora, contando vecinos y cosas del campo. */
  usables() { return this.tren.on ? this.tren.usables : this.barca.on ? this.barca.usables : this.lugar ? [...this.interactivos, ...this.clientes.esperando, ...this.animales.usables, ...this.equipo.lista, ...this.sucesos.usables, ...(this.lugar === 'cueva' ? this.recursos.usables : [])] : this.obras.arriba ? [...this.obras.usables, ...this.animales.mascotas.filter(o => o.m.sigue && !o.oculto), ...this.equipo.lista.filter(o => (o.p.tarea === 'conmigo' && !o.dentro) || o.planta === this.obras.arriba)] : [...this.interactivos, ...this.vecinos.lista, ...this.equipo.lista, ...this.campo.cosas, ...this.animales.usables, ...this.gatos.lista, ...this.sucesos.usables, ...this.fauna.usables, ...this.obras.usables, ...this.recursos.usables, ...this.zonas.usables, ...this.tren.usables, ...this.comercios.calle]; }
  irA(x, y, alLlegar = null, objetivo = null) {
    if (objetivo && this.distancia(objetivo) < (objetivo.dentro ? 1 : K.ALCANCE * 0.6)) { this.parar(); alLlegar(); return; }
    this.montado = null; this.ruta = conRejilla(this.barca.on ? AGUA : this.lugar ? this.interior.rejilla : this.obras.arriba ? ALTA : PUEBLO, () => buscarRuta(this.jug.x, this.jug.y, x, y)); this.alLlegar = alLlegar; this.objetivo = objetivo; this.atasco = 0;
    if (!this.ruta.length) this.llegar();
  }
  parar() { this.ruta = []; this.alLlegar = this.objetivo = null; }
  llegar() { const f = this.alLlegar, o = this.objetivo; this.parar(); if (f && this.distancia(o) < K.ALCANCE * 1.5) f(); }
  distancia(i) { const [x, y, w, h] = i.zona, j = this.jug; return Math.hypot(Math.max(x - j.x, 0, j.x - x - w), Math.max(y - j.y, 0, j.y - y - h)); }
  usar(i) {
    this.ultimoUso = this.tiempo; this.parar(); if (this.yo && (i.parcela != null || i.accion === 'campo')) this.yo.agacha = 1;
    if (i.parcela != null) { this.huerta.usar(i); return; }
    const dx = i.x - this.jug.x, dy = i.zona[1] + i.zona[3] / 2 - this.jug.y; if (Math.hypot(dx, dy) > 4 && !this.tren.on) this.mirarHacia(dx, dy);
    if (i.accion === 'faena') { this.recursos.empezar(i); return; }
    if (i.accion === 'campo') { this.campo.usar(i); return; }
    if (i.animal && this.animales.usar(i)) return;
    this.teclas.clear(); this.hablaCon = i.persona ? i : null;
    if (i.persona && !i.cliente && !i.sentado && !i.tumbado) { i.ang = Math.atan2(-dx, -dy); i.andando = false; }
    avisar('usar', i);
  }

  // ---------- Bucle ----------
  /** Anima un valor de 0 a 1 durante unos segundos. */
  efecto(dur, f, fin, espera = 0) { this.efectos.push({ t: -espera, dur, f, fin }); }
  avanzarEfectos(dt) { const l = this.efectos; this.efectos = []; /* un final puede encadenar otro efecto */ const quedan = l.filter(e => { e.t += dt; if (e.t < 0) return true; const q = Math.min(1, e.t / e.dur); e.f(q); if (q < 1) return true; e.fin?.(); return false; }); this.efectos.unshift(...quedan); }
  arrancar() { let ultimo = 0, cuadro = 0; const m = this.motor, ventanas = document.getElementById('ventanas'), bucle = ms => { if (this.parado) return; requestAnimationFrame(bucle); const d = ultimo ? ms - ultimo : 16; ultimo = ms; m.encajar(); this.paso(Math.min(d, 60)); 
    // En el móvil, detrás de una ventana grande basta con refrescar el pueblo de vez en cuando: menos batería y la cocina va más suelta
    const v = pantalla.movil && ventanas.lastElementChild; if (v && v.matches('.fondo:not(.bajo)') && ++cuadro % (v.querySelector('.cocina') ? 12 : 2)) { m.t = m.n = 0; return; } if (!this.lugar) this.precarga.antes(); m.pintar(); this.precarga.despues(); if (!document.hidden) m.medir(d); }; requestAnimationFrame(bucle); }
  paso(ms) {
    const dt = ms / 1000; this.tiempo += dt; this.ocupado = false; if (!this.motor.quieto) U.tiempo.value = this.tiempo; this.oyentes.preupdate?.forEach(f => f(this, ms));
    if (!enPausa()) { avanzar(dt); this.enPlanta(() => this.mover(dt)); this.hablaCon = null; } this.recursos.actualizar(dt, enPausa()); this.obras.actualizar(dt); this.pueblo.actualizar(dt); this.zonas.actualizar(dt); this.barca.actualizar(dt); this.tren.actualizar(dt); this.fiestas.actualizar(); this.tiempoQueHace.actualizar(dt);
    if (sesion.jugando) { this.animar(dt); this.vecinos.actualizar(dt); this.equipo.actualizar(dt); this.animales.actualizar(dt); this.gatos.actualizar(dt); this.sucesos.actualizar(dt); this.fauna.actualizar(dt); this.comercios.actualizar(dt); } this.clientes.actualizar(dt); this.avanzarEfectos(dt); this.camara(dt); this.paisaje(dt); this.iluminar(dt);
    this.oyentes.postupdate?.forEach(f => f(this, ms));
  }
  /** Lo que lleva su rato rehacer pide turno: una cosa por cuadro, y así no se juntan todas al cambiar de día. */
  turno() { if (this.ocupado) return false; return this.ocupado = true; }
  mover(dt) {
    const j = this.jug, k = this.teclas; if (this.trepa) { j.andando = false; return; } const foto = this.fotos.on; if (foto) { this.fotos.giro -= (k.has('giraD') - k.has('giraI')) * dt * 1.6; this.cam.giro = this.fotos.giro; } else this.cam.giro += (k.has('giraD') - k.has('giraI')) * dt * 2;
    let dx = k.has('derecha') - k.has('izquierda'), dy = k.has('abajo') - k.has('arriba'), tope = Infinity; const pal = this.palanca; if (pal) { dx = pal.x; dy = pal.y; } const teclas = dx || dy; if (this.tren.on) { this.tren.viajar(dt, !!teclas); j.andando = false; return; } const corre = pal ? pal.corre : this.correr, brio = pal && !pal.corre ? Math.min(1, Math.hypot(dx, dy)) : 1;
    if (teclas) { const g = this.cam.giro, c = Math.cos(g), s = Math.sin(g); if (this.cam.d < 7.5 && !foto && !this.lugar && !this.girando) this.cam.giro -= dx * dt * 1.1; [dx, dy] = [dx * c + dy * s, dy * c - dx * s]; } // las teclas siguen a la cámara
    else if (this.ruta.length) { [dx, dy] = [this.ruta[0][0] - j.x, this.ruta[0][1] - j.y]; tope = Math.hypot(dx, dy); }
    if (teclas) this.montado = null; const enBarca = !!this.barca.on, cabe = enBarca ? (a, b) => this.barca.cabe(a, b) : libre, prisa = enBarca ? 0.95 : this.lugar ? 1 : (levantada('empedrar') && enCaminoPueblo(j.x, j.y) || zonasEn(j.x / C, j.y / C).some(levantada) && enCaminoMonte(j.x, j.y) ? PRISA_EMPEDRADO : 1) * (this.fresco > 0 ? PRISA_AGUA : 1); if (this.fresco > 0) this.fresco -= dt;
    const n = Math.hypot(dx, dy), x0 = j.x, y0 = j.y;
    if (n > 0.01) { const paso = Math.min(tope, (corre ? K.VEL_CORRER : K.VEL_ANDAR) * brio * prisa * dt), mx = dx / n * paso, my = dy / n * paso; if (cabe(j.x + mx, j.y)) j.x += mx; if (cabe(j.x, j.y + my)) j.y += my; if (teclas && !enBarca) this.arrimar(x0, y0, mx, my, paso); this.mirarHacia(dx, dy); }
    const hecho = Math.hypot(j.x - x0, j.y - y0); j.andando = hecho > 0.05; if (j.andando) { if (!this.lugar && !enBarca) { const q = personaje(); q.x = j.x; q.y = j.y; } avisar('andar', hecho); }
    if (this.ruta.length) {
      if (Math.hypot(this.ruta[0][0] - j.x, this.ruta[0][1] - j.y) < 2.5) { this.ruta.shift(); if (!this.ruta.length) this.llegar(); }
      else { this.atasco = hecho < 0.2 ? this.atasco + dt : 0; if (this.atasco > 0.4) this.llegar(); }
    }
    if (foto) { this.foco = null; return; }
    if (this.lugar && !(this.lugar !== 'cueva' && this.sala.planta)) { const s = this.interior.salida; if (teclas && dy > 0.6 * n && !j.andando && j.y > IY + (s.y + 1) * C - 20 && Math.abs(j.x - IX - (s.x + 0.5) * C) < 18) { this.salir(); return; } } // andar hacia fuera por la puerta también sale
    // Lo más cercano que se puede usar
    let mejor = null, d = Infinity;
    for (const i of this.usables()) { if (i.oculto) continue; const q = this.distancia(i), n = q + Math.hypot(i.x - j.x, i.y - j.y) * 0.01 + (i.pesa || 0); if (q < (i.alcance || K.ALCANCE * 0.85) && n < d) { d = n; mejor = i; } }
    this.foco = this.recursos.faena ? null : mejor; if (this.raton && !this.girando) this.lienzo.style.cursor = this.bajoElRaton(...this.raton) ? 'pointer' : 'default'; else this.lienzo.style.cursor = this.girando ? 'grabbing' : 'default';
  }
  /** Al chocar con una esquina o el marco de una puerta, se aparta lo justo para pasar. */
  arrimar(x0, y0, mx, my, paso) {
    const j = this.jug; if (Math.hypot(j.x - x0, j.y - y0) > paso * 0.45) return; const enY = Math.abs(my) > Math.abs(mx) * 1.6, enX = Math.abs(mx) > Math.abs(my) * 1.6; if (!enX && !enY) return;
    for (let k = 3; k <= 18; k += 3) for (const s of [1, -1]) { const q = Math.min(k, paso * 0.8) * s; if (enY ? libre(j.x + k * s, j.y + my * 3) && libre(j.x + q, j.y) : libre(j.x + mx * 3, j.y + k * s) && libre(j.x, j.y + q)) { if (enY) j.x += q; else j.y += q; return; } }
  }
  animar(dt) {
    const j = this.jug, p = this.yo; if (enPausa()) j.andando = false; p.x = this.pos.x = X3(j.x); p.z = this.pos.z = Z3(j.y); this.subir(p, dt); p.giro = j.ang;
    p.anda += ((j.andando ? (this.palanca?.corre || this.correr ? 1.45 : 1) : 0) - p.anda) * Math.min(1, dt * 12); p.lleva(!!juego.partida.farol); p.cubre(!this.lugar && this.tiempoQueHace.ahora.lluvia > 0.12, p.ap.colorAccesorio); p.gesto += ((this.hablaCon && enPausa() ? 0.35 : 0) - p.gesto) * Math.min(1, dt * 6); p.g.visible = !this.panel && (!this.fotos.on || this.fotos.selfie); if (this.montado && !this.montado(p)) this.montado = null; p.tic(dt, this.tiempo);
  }
  /** Altura a la que pisa alguien: puente, muelle, plaza o suelo. */
  subir(p, dt, contigo = p === this.yo) { const h = this.lugar ? 0 : p === this.yo && this.barca.on ? -0.4 : contigo && this.obras.arriba ? this.obras.pisada(p.x, p.z, true) : Math.max(pisada(p.x, p.z), this.obras.pisada(p.x, p.z)); p.alto = (p.alto ?? h) + (h - (p.alto ?? h)) * Math.min(1, dt * 14); }
  /** Tras borrar una foto: rehace los marcos de la sala. */
  repasarFotos() { if (this.lugar && this.lugar !== 'cueva') for (const p of this.sala.piezas) if (['marco', 'tendedero'].includes(p.m.id)) this.sala.vestir(p); }
  camara(dt) {
    if (this.fotos.on) { this.fotos.encuadrar(dt); return; }
    const cueva = this.lugar === 'cueva', v = this.lugar && !cueva; if (v && !document.body.classList.contains('decorando')) this.sala.en = this.sala.donde(this.jug.x); this.pos.x = X3(this.jug.x); this.pos.z = Z3(this.jug.y);
    this.cam.actualizar(dt, { ...this.pos, lado: pantalla.movil && !pantalla.dePie && sesion.ventanas ? document.getElementById('decorar')?.offsetWidth || 0 : 0, vista: this.vista, alto: this.yo?.alto || 0, zoom: (juego.partida?.ajustes.zoom ?? 1) * (this.tren?.on ? 0.82 : 1), titulo: !sesion.jugando, tiempo: this.tiempo, cueva, claro: !this.lugar && (enHuerta(this.jug.x, this.jug.y, 20) || !!this.obras.aqui), panel: (this.lugar || this.obras.modo) && sesion.ventanas ? this.panel : 0, obra: this.obras.modo ? this.obras.vista : null, sala: v ? this.sala.marco : null }); if (this.lugar) this.interior.mirar(this.motor.camara.position);
  }
  paisaje(dt) {
    this.marca.material.opacity = Math.max(0, this.marca.material.opacity - dt * 1.4); this.marca.scale.setScalar(1.25 - this.marca.material.opacity * 0.35);
    const o = sesion.jugando && !enPausa() && !this.fotos.on && this.objetivoGuia(); this.flecha.hidden = !o; if (o) this.senalar(o);
    if (!this.lugar) { const n = this.noche || 0; this.objetos.userData.tic(this.tiempo, n); this.aire.tic(this.tiempo, dt, n, this.pos, this.motor.camara.position); this.ambiente.actualizar(dt); this.huerta.latir(this.tiempo); this.campo.actualizar(this.tiempo); const h = (juego.partida?.minuto ?? 600) / 60; for (const c of this.casas) c?.userData.agujas?.forEach((a, i) => { a.rotation.z = -(i ? h % 1 : h % 12 / 12) * Math.PI * 2; }); }
  }
  // Lo que señala el tutorial: dentro de un interior, el mueble; si toca salir, la puerta
  objetivoGuia() {
    const s = this.sucesos.objetivo(); if (s) return s; const g = this.guia; if (!g || (g.dentro === 'negocio' && sesion.negocio)) return null; const aqui = this.lugar && (this.vecinos.visibles?.find(o => o.id === g.objetivo) || this.animales.usables.find(o => o.accion === g.dentro)); if (aqui) return aqui;
    if (this.lugar) return (g.dentro && this.interactivos.find(o => o.accion === g.dentro)) || (g.objetivo && g.objetivo !== this.lugar ? this.interactivos[0] : null);
    const v = this.vecinos.lista.find(o => o.id === g.objetivo); if (v) return v.dentro ? this.exteriores.find(o => o.id === (v.en || v.V.hogar)) : v;
    return g.objetivo && (this.exteriores.find(o => o.id === g.objetivo) || this.animales.cosas.find(o => o.id === g.objetivo && !o.oculto));
  }

  /** Una carta flota sobre el buzón mientras haya correo sin abrir. */
  mirarBuzon() { const b = this.exteriores.find(i => i.accion === 'buzon'), n = juego.partida ? porAbrir().length : 0; b.senal ??= (() => { const s = senal('carta'); this.senales.add(s); return s; })(); b.senal.visible = n > 0; b.verbo = n ? 'Abrir' : 'Mirar'; b.senal.position.set(X3(b.x), 1.75, Z3(b.y)); }

  // ---------- Señales ----------
  montarSenales() {
    this.marca = new T.Mesh(new T.RingGeometry(0.24, 0.32, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fffaf0', transparent: true, opacity: 0, depthWrite: false, fog: false })); this.senales.add(this.marca); this.flecha = document.getElementById('flecha');
    this.guirnaldas = crearGuirnaldas(FAROLES_PLAZA, this.luz.lamparas); this.mesa = crearMesaLarga(); this.mesa.position.set(0, 0.045, 4.1); this.guirnaldas.visible = this.mesa.visible = false; this.fuera.add(this.guirnaldas, this.mesa);
    this.lucesFiesta = [[0, -2.6], [-4.6, 1], [4.6, 1]].map(([x, z]) => ({ x, y: 2.2, z, fuerza: 0.8 }));
  }
  /** Altura, en casillas, a la que se escribe el nombre de algo. */
  altoDe(i) { return i.alto3 ?? (i.persona ? (i.alto || 68) / 32 * 0.66 + 0.1 : 0.8); }
  aPantalla(i, sube = 0) { return this.cam.aPantalla(X3(i.x), this.altoDe(i) + sube + (this.obras.arriba && !this.lugar ? SUELO_ALTO : 0), Z3(i.persona || i.dentro ? i.y : i.zona[1] + i.zona[3] / 2)); }
  // Flecha del tutorial: encima del lugar o, si está lejos, en el borde de la pantalla
  senalar(o) {
    const p = this.aPantalla(o, 0.55), m = 46, W = innerWidth, H = innerHeight; if (!p.delante) { p.x = W - p.x; p.y = H + 200; } const x = limitar(p.x, m, W - m), y = limitar(p.y, m + 90, H - 150), fuera = x !== p.x || y !== p.y;
    this.flecha.style.transform = `translate(${x}px, ${y + Math.sin(this.tiempo * 4) * 6}px) translate(-50%, ${fuera ? -50 : -100}%) rotate(${fuera ? Math.atan2(p.y - y, p.x - x) - Math.PI / 2 : 0}rad)`;
  }
  pintarFiesta() { // las luces se quedan para siempre; la mesa, solo ese día
    const p = juego.partida, luces = p?.fiesta > 0 || !!fiestaHoy(), hoy = p?.fiesta > 0 && p.fiesta === p.dia; this.guirnaldas.visible = luces; this.mesa.visible = hoy; const l = this.luces.filter(l => !this.lucesFiesta.includes(l)); this.luces = luces ? [...l, ...this.lucesFiesta] : l;
    if (hoy !== this.habiaMesa) { this.habiaMesa = hoy; bloquear(24 * C - 88, 24.6 * C, 176, 24, hoy ? 1 : 0, PUEBLO); }
  }

  // ---------- Luz de día y noche ----------
  iluminar(dt) {
    // En el móvil las sombras cubren lo que se ve y no más: de cerca salen más finas y cuestan menos
    if (pantalla.movil) { const r = limitar(Math.round(this.cam.d * 0.75), 14, 19); if (r !== this.luz.r) this.luz.marco(r); }
    const p = juego.partida; this.luz.actualizar(dt, this.obras.modo && (p.minuto < 480 || p.minuto > 1080) ? 600 : p ? p.minuto : 18.2 * 60, this.cam.foco, this.lugar ? this.interior.luces : this.luces, { dentro: !!this.lugar, cueva: this.lugar === 'cueva', farol: p?.farol && sesion.jugando ? { x: this.pos.x + Math.sin(this.jug.ang) * 0.3, z: this.pos.z + Math.cos(this.jug.ang) * 0.3 } : null, abierto: !!p?.negocio.tipo, nubes: this.lugar ? 0 : this.tiempoQueHace.ahora.nubes }); this.noche = this.luz.noche;
  }

  /** Vista del pueblo desde arriba para el mapa: la copia en un lienzo. */
  plano(lienzo) {
    const m = this.motor, W = lienzo.width, H = lienzo.height, inc = 0.9, dentro = !!this.lugar, c = new T.OrthographicCamera(-PLANO.ancho / 2, PLANO.ancho / 2, PLANO.alto / 2 * Math.sin(inc), -PLANO.alto / 2 * Math.sin(inc), 1, 400), f = new T.Vector3(PLANO.x + PLANO.ancho / 2 - 24, 0, PLANO.y + PLANO.alto / 2 - 21), n = m.gl.getPixelRatio();
    c.position.set(f.x, Math.sin(inc) * 190, f.z + Math.cos(inc) * 190); c.lookAt(f); U.jugador.value.copy(c.position); this.verFuera(true); this.gente.visible = this.senales.visible = false; this.luz.actualizar(0, 11 * 60, f, [], {}); this.luz.marco(112); this.zonas.repasar(true); this.barca.g.visible = true; this.luz.sol.target.position.copy(f); this.luz.sol.position.copy(f).add(new T.Vector3(-26, 44, 34)); m.escena.fog.near = 500; m.escena.fog.far = 900;
    m.gl.setPixelRatio(1); m.gl.setSize(W, H, false); m.gl.render(m.escena, c); lienzo.getContext('2d').drawImage(m.lienzo, 0, 0);
    this.verFuera(!dentro); this.gente.visible = this.senales.visible = true; this.luz.marco(19); this.zonas.repasar(); m.gl.setPixelRatio(n); m.encajar(true); this.camara(0); this.iluminar(0); m.pintar();
  }
}
