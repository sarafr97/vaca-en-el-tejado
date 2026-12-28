// Valdetoldos en marcha: fachadas al día, quien atiende las tiendas y la gente que pasea por las calles.
import { CASILLA as C } from '../config.js';
import { EDIFICIOS } from '../datos/mapa.js';
import { DIA_APERTURA, LOTES, PASEANTES, TENDEROS } from '../datos/comercios.js';
import { VISITANTES } from '../datos/negocio.js';
import { VECINOS } from '../datos/vecinos.js';
import { juego, enPausa, levantada } from '../nucleo/estado.js';
import { al } from '../nucleo/eventos.js';
import { abrirToldos, vestirLotes } from '../nucleo/comercios.js';
import { nombreLocal } from '../nucleo/negocio.js';
import { elegir } from '../nucleo/util.js';
import { pantalla } from '../nucleo/pantalla.js';
import { Persona } from '../tres/gente.js';
import { X3, Z3 } from '../tres/obra.js';
import { aspecto } from './Clientes.js';
import { IX, IY } from './Interior.js';
import { buscarRuta, enPueblo, libre } from './rutas.js';
import { TRAS_MOSTRADOR } from './Vecinos.js';

const VEL = 46, CENTRO = [-14 * C, -8 * C], CERCA = 25 * C, LEJOS = 33 * C;
/** Por dónde pasea la gente: puertas de tiendas, bancos y la fuente. En casillas. */
const PASEO = [[-9.6, -0.9], [-18.6, -0.9], [-3.4, -0.9], [-24.8, -0.9], [-9.6, -10.1], [-18.6, -10.1], [-3.4, -10.1], [-24.8, -10.1], [-9.6, -19.3], [-18.6, -19.3], [-12.6, -5.4], [-15.8, -5.4], [-14.1, 1], [-5.6, 3], [-21.6, 2.8], [-14.1, -13]];
export class Comercios {
  constructor(escena) { this.e = escena; this.calle = []; this.dentro = []; this.claves = {}; this.t = 0; for (const q of ['dia', 'comercios', 'negocio']) al(q, () => this.repasar()); }

  /** Al cargar una partida. En las de antes, Valdetoldos ya está abierto si han pasado los días. */
  empezar() { this.vaciar(); if (juego.partida.dia >= DIA_APERTURA) abrirToldos(); vestirLotes(); this.apuntar(); }
  /** Pasa a la lista de cosas usables lo que haya cambiado en los edificios. Devuelve los que hay que volver a pintar. */
  apuntar() {
    const cambian = [], abierto = levantada('toldos'); for (const b of EDIFICIOS) if (b.lejos) {
      const c = juego.partida.comercios.lotes[b.id], i = this.e.exteriores.find(q => q.id === b.id), k = c ? `${c.quien}${c.tipo}${c.hecha}` : ''; Object.assign(i, b.lote ? { nombre: b.nombre, estilo: b.estilo, texto: b.texto, oculto: !abierto || !c?.hecha } : { nombre: nombreLocal(b.id), oculto: !abierto }); if (b.lote && this.claves[b.id] !== k) cambian.push(b); this.claves[b.id] = k;
    }
    if (this.claves.abierto !== abierto) { this.claves.abierto = abierto; cambian.zona = true; } return cambian;
  }
  repasar() { if (!juego.partida) return; vestirLotes(); const l = this.apuntar(); if (!l.length && !l.zona) return; l.forEach(b => this.e.pintarEdificio(b)); if (l.zona) this.e.zonas.pintar(); this.e.pueblo.sucio = true; }

  crear(ap, x, y, mas) { const o = { x, y, ang: 0, andando: false, ruta: [], espera: 1 + Math.random() * 3, azar: Math.random() * 9, persona: true, alto: 68, cuerpo: new Persona(ap), ...mas, get zona() { return [this.x - 9, this.y - 6, 18, this.fijo ? 44 : 8]; } }; this.e.gente.add(o.cuerpo.g); return o; }
  visitante(usados) { let n; do { n = Math.floor(Math.random() * VISITANTES.length); } while (usados.some(o => o.nombre === VISITANTES[n]) || Object.values(VECINOS).some(V => V.nombre === VISITANTES[n])); return [aspecto(n), { nombre: VISITANTES[n], accion: 'paseante', verbo: 'Hablar', frase: elegir(PASEANTES) }]; }
  quitar(l) { for (const o of l) o.cuerpo.quitar(); l.length = 0; }
  vaciar() { this.quitar(this.calle); this.salir(); }

  // ---------- Dentro de una tienda ----------
  /** De nueve a ocho hay quien atienda si la tienda es de alguien de fuera, y casi siempre algún cliente mirando. */
  entrar(id) {
    this.salir(); this.quitar(this.calle); const c = LOTES.includes(id) && juego.partida.comercios.lotes[id], h = juego.partida.minuto / 60; if (!c || h < 9 || h >= 20) return; const T = TENDEROS[c.quien], [a, b] = TRAS_MOSTRADOR;
    if (T) this.dentro.push(this.crear(T.apariencia, IX + (a + 0.5) * C, IY + (b + 0.5) * C, { nombre: T.nombre, accion: 'tendero', verbo: 'Hablar', quien: c.quien, tienda: id, fijo: true }));
    this.faltan = Math.random() < 0.75 ? pantalla.movil ? 1 : 1 + (Math.random() < 0.4) : 0;
  }
  salir() { this.quitar(this.dentro); this.faltan = 0; }
  /** Sitios libres de la sala, para que los clientes miren el género. */
  sitioDentro() { const { salida: s } = this.e.sala; for (let i = 0; i < 30; i++) { const c = Math.floor(Math.random() * 10), f = 2 + Math.floor(Math.random() * 5), p = [IX + (c + 0.5) * C, IY + (f + 0.5) * C]; if (!(Math.abs(c - s.x) < 2 && f >= s.y - 1) && libre(...p) && !this.dentro.some(o => Math.hypot(o.x - p[0], o.y - p[1]) < 26)) return p; } return null; }

  // ---------- Cada fotograma ----------
  actualizar(dt) {
    const { e } = this, { lugar, jug: j } = e; if (enPausa()) { this.pintar(dt); return; }
    if (lugar) {
      if (this.faltan) { this.faltan--; const p = this.sitioDentro(); if (p) { const [ap, mas] = this.visitante(this.dentro); this.dentro.push(this.crear(ap, ...p, { ...mas, ang: Math.PI })); e.actualizarInterior(); } }
      for (const o of this.dentro) if (!o.fijo) this.vivir(o, dt, () => this.sitioDentro()); else if (Math.hypot(j.x - o.x, j.y - o.y) < 110) o.ang = Math.atan2(j.x - o.x, j.y - o.y);
    } else if ((this.t -= dt) < 0) { // la gente aparece en las puertas cuando hay alguien cerca para verla, y si no, no gasta nada
      this.t = 0.8; const d = Math.hypot(j.x - CENTRO[0], j.y - CENTRO[1]), h = juego.partida.minuto / 60, bien = levantada('toldos') && h > 8.5 && h < 21 && e.tiempoQueHace.ahora.lluvia < 0.3; if (d > LEJOS || !bien) this.quitar(this.calle);
      else if (d < CERCA && this.calle.length < (pantalla.movil ? 2 : 4)) { const [ap, mas] = this.visitante(this.calle), l = PASEO.filter(([x, y]) => Math.hypot(x * C - j.x, y * C - j.y) > 5 * C && enPueblo(() => libre(x * C, y * C))); if (l.length) { const [x, y] = elegir(l); this.calle.push(this.crear(ap, x * C, y * C, mas)); } }
    }
    if (!lugar) for (const o of this.calle) this.vivir(o, dt, () => { const [x, y] = elegir(PASEO); return [x * C + (Math.random() - 0.5) * 30, y * C + Math.random() * 14]; });
    this.pintar(dt);
  }
  vivir(o, dt, destino) {
    const j = this.e.jug, cerca = Math.hypot(j.x - o.x, j.y - o.y); o.andando = false; if (this.e.objetivo === o || cerca < 34) { o.ang = Math.atan2(j.x - o.x, j.y - o.y); return; }
    if (o.ruta.length) { const [x, y] = o.ruta[0], q = Math.hypot(x - o.x, y - o.y), paso = VEL * dt; if (q <= paso) { [o.x, o.y] = [x, y]; o.ruta.shift(); if (!o.ruta.length && this.e.lugar) o.ang = Math.PI; } else { o.x += (x - o.x) / q * paso; o.y += (y - o.y) / q * paso; o.ang = Math.atan2(x - o.x, y - o.y); o.andando = true; } return; }
    if ((o.espera -= dt) < 0) { o.espera = 3 + Math.random() * 7; const p = destino(); if (p && libre(...p)) o.ruta = buscarRuta(o.x, o.y, ...p); }
  }
  pintar(dt) {
    const t = this.e.tiempo; for (const o of this.e.lugar ? this.dentro : this.calle) { const p = o.cuerpo, habla = this.e.hablaCon === o && enPausa() ? 1 : 0; p.x = X3(o.x); p.z = Z3(o.y); p.giro = o.ang; this.e.subir(p, dt); p.anda += ((o.andando && !enPausa() ? 0.65 : 0) - p.anda) * Math.min(1, dt * 10); p.gesto += (habla - p.gesto) * Math.min(1, dt * 6); p.tic(dt, t); }
  }
}
