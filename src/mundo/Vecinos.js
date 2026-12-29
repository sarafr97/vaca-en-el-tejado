// Los vecinos en el mundo: su rutina, sus paseos y la señal de que quieren decirte algo.
import { CASILLA as T } from '../config.js';
import { VECINOS } from '../datos/vecinos.js';
import { EDIFICIOS } from '../datos/mapa.js';
import { juego, enPausa, fecha, levantada, llegado } from '../nucleo/estado.js';
import { al } from '../nucleo/eventos.js';
import { ofrece, activas, lista } from '../nucleo/amistad.js';
import { atiende, duda, HORAS_TIENDA } from '../nucleo/comercios.js';
import { reunidos, sitios } from '../nucleo/fiestas.js';
import { aspectoDe, gala } from '../nucleo/ropa.js';
import { Persona } from '../tres/gente.js';
import { PARCELAS } from '../datos/construir.js';
import { partes } from '../nucleo/obras.js';
import { X3, Z3 } from '../tres/obra.js';
import { senal } from '../arte/senales.js';
import { buscarRuta, cercaLibre, libre } from './rutas.js';
import { IX, IY } from './Interior.js';
import { ANGULO } from './EscenaMundo.js';

const VEL = 52, FIESTA = { jacinta: [22.4, 24.1, 'abajo'], teo: [24.1, 24, 'abajo'], bruna: [25.8, 24.1, 'abajo'], amadeo: [27.3, 25.3, 'izquierda'], noor: [20.8, 25.3, 'derecha'], iker: [28.6, 23.6, 'izquierda'], carmela: [19.6, 24, 'derecha'], salma: [20.4, 26.6, 'arriba'], nadia: [23.4, 27.4, 'arriba'], candela: [25.3, 27.6, 'arriba'], fermin: [21.9, 27.9, 'arriba'] };
const COLORES = { jacinta: '#b79ad3', teo: '#f2d272', bruna: '#f4b56a', amadeo: '#5d7fb0', noor: '#8fc58c', iker: '#e8705c', carmela: '#e79a78', salma: '#6fae9e', nadia: '#8fc1dd', candela: '#f59db0', fermin: '#e8c05a' }; // paraguas
/** Casilla de las tiendas de Valdetoldos en la que se pone quien atiende. */
export const TRAS_MOSTRADOR = [4, 0];
export class Vecinos {
  constructor(escena) {
    this.e = escena; this.sucio = true;
    this.lista = Object.entries(VECINOS).map(([id, V]) => {
      const casa = EDIFICIOS.find(b => b.id === V.hogar), o = {
        id, V, nombre: V.nombre, verbo: 'Hablar', accion: 'vecino', persona: true, alto: 68 * V.escala, ruta: [], ang: 0, espera: 2 + Math.random() * 5, andando: false, dentro: false, oculto: true, puerta: casa ? [casa.x * T, casa.y * T + 8] : [768, 1200], x: 0, y: 0, azar: Math.random() * 9,
        cuerpo: new Persona(V.apariencia, V.escala), avisos: { quiere: senal('quiere'), lista: senal('lista') },
        get zona() { return [this.x - 9, this.y - 6, 18, this.atiende ? 44 : 8]; } /* con un mostrador delante se llega desde el otro lado */,
      }; o.cuerpo.g.visible = false; escena.gente.add(o.cuerpo.g); for (const s of Object.values(o.avisos)) { s.visible = false; escena.senales.add(s); } return o;
    });
    for (const q of ['misiones', 'mochila', 'dia', 'corazon', 'estacion', 'saludar', 'comercios']) al(q, () => { this.sucio = true; });
    al('dia', () => { if (!this.e.lugar) this.colocar(); });
  }
  /** Dónde debería estar ahora alguien: { x, y, dir, hace } o { casa: true }. */
  destino(o) {
    const p = juego.partida, h = p.minuto / 60; if (p.fiesta === p.dia && h < 23.5) { const [x, y, dir] = FIESTA[o.id]; return { x: x * T, y: y * T, dir, hace: 'está en la merienda' }; }
    if (o.id === 'jacinta' && !p.vecinos.jacinta.visto && h > 6 && h < 21) return { x: 25.3 * T, y: 37.6 * T, dir: 'abajo', hace: 'te está esperando' };
    const q0 = this.e.sucesos?.manda(o); if (q0) return q0;
    const id = reunidos(); if (id) { const [x, y, dir] = sitios(id).gente[o.id]; return { x: x * T, y: y * T, dir, hace: id === 'invierno' ? 'está en el mercadillo de Navidad' : 'está en la fiesta', fiesta: true }; }
    const t = h >= HORAS_TIENDA[0] - 0.8 && h < HORAS_TIENDA[1] && atiende(o.id); if (t) return { casa: true, tienda: t, hace: 'está en su tienda de Valdetoldos' };
    const otra = o.V.rutinaSi, r = otra && levantada(otra.obra) ? otra.rutina : o.V.rutina, q = r.findLast(q => q[0] <= h) || r.at(-1); if (q[1] === 'casa' && o.V.hogar === 'parcela') { const [x, y] = this.rincon(o); return { x, y, dir: 'abajo', hace: q[2] }; }
    return q[1] === 'casa' ? { casa: true, hace: q[2] } : { x: q[1] * T, y: q[2] * T, dir: q[3], hace: q[4] };
  }
  /** Dónde está en su casa quien vive en una de tus parcelas: un hueco dentro, cerca de la cama. Si ya no hay casa, junto al cartel. */
  rincon(o) {
    const id = juego.partida.crece.inquilina.parcela, P = PARCELAS[id], q = juego.partida.obras[id], cama = q.muebles.find(m => m.id === 'cama') || { x: P.ancho / 2, y: P.fondo / 2 }, k = `${id}${Object.keys(q.suelo).length},${Object.keys(q.muro).length},${q.muebles.map(m => m.id + m.x + m.y + m.g)}`; if (o.rincon?.k === k) return o.rincon.p;
    const sitios = Object.keys(q.suelo).map(partes).map(([x, y]) => [(P.x + x + 0.5) * T, (P.y + y + 0.5) * T, Math.hypot(x - cama.x - 0.5, y - cama.y - 1.5)]).filter(s => libre(s[0], s[1])).sort((a, b) => a[2] - b[2]), entra = s => { const f = buscarRuta(P.cartel[0] * T, P.cartel[1] * T + 16, s[0], s[1]).at(-1); return f && Math.hypot(f[0] - s[0], f[1] - s[1]) < 10; }; if (!sitios.length) return [P.cartel[0] * T, P.cartel[1] * T + 14]; o.rincon = { k, p: (sitios.find(entra) || sitios[0]).slice(0, 2) }; return o.rincon.p;
  }
  /** Quienes ya viven en el pueblo. */
  get aqui() { return this.lista.filter(o => llegado(o.id)); }
  /** Los pone directamente en su sitio (al cargar, al dormir o al salir a la calle). */
  puertaDe(o, d) { const b = d.tienda && EDIFICIOS.find(q => q.id === d.tienda); return b ? [b.x * T, b.y * T + 8] : o.puerta; }
  colocar() { for (const o of this.lista) if (!llegado(o.id)) { o.dentro = true; o.ruta = []; } for (const o of this.aqui) { const d = this.destino(o); o.ruta = []; o.clave = this.clave(d); o.dentro = !!d.casa; o.en = d.casa ? d.tienda || o.V.hogar : null; [o.x, o.y] = d.casa ? this.puertaDe(o, d) : cercaLibre(d.x, d.y); if (!d.casa) o.ang = ANGULO[d.dir]; o.cuerpo.alto = undefined; o.cuerpo.g.rotation.y = o.ang; } this.pintar(); }
  clave(d) { return d.casa ? d.tienda || 'casa' : `${d.x},${d.y}`; }
  mostrar(v) { if (!v) for (const o of this.lista) { o.oculto = true; o.atiende = false; o.cuerpo.g.visible = o.avisos.quiere.visible = o.avisos.lista.visible = false; } }
  /** Quien vive aquí y está en casa aparece dentro. */
  enInterior(casa) { const l = this.aqui.filter(o => o.en === casa && o.dentro); for (const o of l) { const s = casa === o.V.hogar ? o.V.dentro : TRAS_MOSTRADOR; o.x = IX + (s[0] + 0.5) * T; o.y = IY + (s[1] + 0.5) * T; o.ang = 0; o.cuerpo.alto = 0; o.andando = false; o.atiende = casa !== o.V.hogar; } this.visibles = l; return l; }
  actualizar(dt) {
    if (!juego.partida) return; if (this.sucio) { this.sucio = false; for (const o of this.aqui) o.quiere = juego.partida.vecinos[o.id].visto ? (activas(o.id).some(lista) ? 'lista' : ofrece(o.id) || duda(o.id) ? 'quiere' : null) : 'quiere'; }
    this.vestir(); this.buscando = false; if (!enPausa() && !this.e.lugar) for (const o of this.aqui) this.vivir(o, dt); this.pintar(dt);
  }
  /** Cambia de ropa a quien le toque: al empezar otra estación y en las tardes de fiesta. */
  vestir() {
    const k = `${fecha().estacion.id}${gala()}`; if (k !== this.ropa) { this.porVestir = [...this.lista]; if (this.ropa) this.ropa = k; } if (!this.porVestir?.length) return;
    for (const o of this.ropa ? this.porVestir.splice(0, 1) : this.porVestir.splice(0)) { /* en marcha, uno por cuadro */ const a = o.cuerpo, p = o.cuerpo = new Persona(aspectoDe(o.id), o.V.escala); p.g.rotation.y = p.giro = a.giro; p.alto = a.alto; p.g.visible = a.g.visible; a.quitar(); this.e.gente.add(p.g); } this.ropa = k;
  }
  /** ¡Abejas! Carreras de un lado a otro hasta que alguien se las lleve. */
  huir(o, dt) {
    o.clave = null; o.andando = false; if (!o.ruta.length) { const x = o.x + (Math.random() - 0.5) * 320, y = o.y + (Math.random() - 0.5) * 220; if (libre(x, y)) o.ruta = buscarRuta(o.x, o.y, x, y); return; }
    const [x, y] = o.ruta[0], q = Math.hypot(x - o.x, y - o.y), paso = VEL * 2.6 * dt; if (q <= paso) { [o.x, o.y] = [x, y]; o.ruta.shift(); } else { o.x += (x - o.x) / q * paso; o.y += (y - o.y) / q * paso; o.andando = true; this.mira(o, x, y); }
  }
  vivir(o, dt) {
    if (this.e.sucesos.asustados && !o.dentro) { this.huir(o, dt); return; }
    const d = this.destino(o), k = this.clave(d), j = this.e.jug, cerca = Math.hypot(j.x - o.x, j.y - o.y);
    if (k !== o.clave && !this.buscando) { this.buscando = true; /* a las horas en punto cambian de sitio casi todos: de uno en uno, cada cual en su cuadro */ o.clave = k; o.dentro = false; o.en = null; o.ruta = buscarRuta(o.x, o.y, ...(d.casa ? this.puertaDe(o, d) : [d.x, d.y])); if (!o.ruta.length) o.llego = true; }
    o.andando = false; if (this.e.objetivo === o || (cerca < 40 && !d.casa)) { if (cerca < 60) this.mira(o, j.x, j.y); return; }
    if (o.ruta.length) {
      const [x, y] = o.ruta[0], q = Math.hypot(x - o.x, y - o.y), paso = VEL * o.V.escala * dt * (o.id === 'teo' ? 1.5 : 1);
      if (q <= paso) { [o.x, o.y] = [x, y]; o.ruta.shift(); if (!o.ruta.length) { if (d.casa) { o.dentro = true; o.en = d.tienda || o.V.hogar; } else if (Math.hypot(o.x - d.x, o.y - d.y) < 6) o.ang = ANGULO[d.dir]; o.espera = 4 + Math.random() * 9; } }
      else { o.x += (x - o.x) / q * paso; o.y += (y - o.y) / q * paso; o.andando = true; this.mira(o, x, y); } return;
    }
    if (d.casa) { o.dentro = true; o.en = d.tienda || o.V.hogar; return; }
    if ((o.espera -= dt) < 0) { o.espera = 5 + Math.random() * 10; const lejos = Math.hypot(o.x - d.x, o.y - d.y) > 4, x = lejos ? d.x : d.x + (Math.random() - 0.5) * 60, y = lejos ? d.y : d.y + (Math.random() - 0.5) * 34; if (juego.partida.fiesta !== juego.partida.dia && (!d.fiesta || lejos) && libre(x, y)) o.ruta = buscarRuta(o.x, o.y, x, y); } // unos pasitos
  }
  /** Balanceo al ritmo de la fiesta. */
  bailar(o, t) { const c = o.cuerpo, s = Math.sin(t * 5 + o.azar * 0.2); c.cuerpo.position.y += Math.abs(s) * 0.03; c.cuerpo.rotation.z = s * 0.06; if (Math.sin(t * 0.35 + o.azar) > 0.3) c.brazos.forEach((b, i) => { b.rotation.x = -0.5 - Math.max(0, i ? s : -s) * 0.7; }); }
  mira(o, x, y) { o.ang = Math.atan2(x - o.x, y - o.y); }
  pintar(dt = 0) {
    const lugar = this.e.lugar, t = this.e.tiempo, { lluvia } = this.e.tiempoQueHace.ahora, baile = !lugar && !this.e.motor.quieto && juego.partida && reunidos();
    for (const o of this.lista) {
      const ver = lugar ? !!this.visibles?.includes(o) && lugar === o.en : !o.dentro, p = o.cuerpo; o.oculto = !ver; p.g.visible = ver; for (const [k, s] of Object.entries(o.avisos)) s.visible = ver && o.quiere === k; if (!ver) continue;
      p.x = X3(o.x); p.z = Z3(o.y); p.giro = this.mirarA && !o.andando ? Math.atan2(this.mirarA[0] - o.x, this.mirarA[1] - o.y) : o.posa && !o.andando ? Math.atan2(this.e.motor.camara.position.x - p.x, this.e.motor.camara.position.z - p.z) : o.ang; this.e.subir(p, dt || 1); const anda = o.andando && !enPausa() ? (o.id === 'teo' ? 0.95 : 0.65) : 0, habla = this.e.hablaCon === o && enPausa() ? 1 : o.posa && !o.andando ? 0.8 : 0; p.anda += (anda - p.anda) * Math.min(1, dt * 10); p.gesto += (habla - p.gesto) * Math.min(1, dt * 6); p.cubre(!lugar && lluvia > 0.12, COLORES[o.id]); p.tic(dt, t); if (baile && !o.andando && !habla && !lluvia) this.bailar(o, t);
      if (o.quiere) o.avisos[o.quiere].position.set(p.x, p.alto + 1.82 * o.V.escala + Math.sin(t * 3 + o.azar) * 0.06, p.z);
    }
  }
}
