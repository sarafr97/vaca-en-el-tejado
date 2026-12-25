// Los sucesos sorpresa en el mundo: monta cada uno, lo mueve y lo recoge. Las reglas están en nucleo/sucesos.js y las conversaciones en ui/sucesos.js.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { GANADO, MASCOTAS } from '../datos/animales.js';
import { EDIFICIOS } from '../datos/mapa.js';
import { LUGARES as L, PERDIDOS, TESOROS } from '../datos/sucesos.js';
import { enPausa, juego, llegado, sesion } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import { tiempoAhora } from '../nucleo/clima.js';
import * as R from '../nucleo/sucesos.js';
import { suena } from '../nucleo/sonido.js';
import { elegir, limitar } from '../nucleo/util.js';
import { Bicho, altoDe, crearAbeja } from '../tres/animales.js';
import { Persona } from '../tres/gente.js';
import { U, X3, Z3, soltar } from '../tres/obra.js';
import { pisada } from '../tres/terreno.js';
import * as M from '../tres/sucesos.js';
import { senal } from '../arte/senales.js';
import { bloquear, buscarRuta, cercaLibre, libre, PUEBLO } from './rutas.js';
import { IX, IY } from './Interior.js';

const azar = (a, b) => a + Math.random() * (b - a), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), S = () => juego.partida.sucesos, SUAVE = q => q * q * (3 - 2 * q);
/** Algo que se puede usar. que: qué hace en ui/sucesos.js. Las posiciones que se le pasan van en casillas. */
const cosa = (que, verbo, nombre, x, y, mas = {}) => ({ accion: 'suceso', que, verbo, nombre, x: x * C, y: y * C, ang: 0, ruta: [], espera: azar(1, 3), alto3: 0.6, w: 18, h: 12, get zona() { return [this.x - this.w / 2, this.y - this.h / 2, this.w, this.h]; }, ...mas });
const sitio = ([x, y]) => cercaLibre(x * C, y * C).map(v => v / C);

export class Sucesos {
  constructor(escena) {
    this.e = escena; this.m = null; this.viejo = null; this.fijos = []; this.luces = []; this.fugadas = new Set(); this.guiar = false; this.sucio = true;
    // La casa abandonada del bosque está siempre
    const [x, y] = L.ruina, r = M.ruina(); r.position.set(x - 24, pisada(x - 24, y - 21), y - 21); escena.fuera.add(r); for (const [a, b, w, h] of [[-1.4, 0, 0.4, 2.2], [1.4, 0, 0.4, 2.2], [0, -1, 3, 0.4], [-0.95, 1, 1.1, 0.4], [0.95, 1, 1.1, 0.4]]) bloquear((x + a - w / 2) * C, (y + b - h / 2) * C, w * C, h * C, 1, PUEBLO);
    escena.interactivos.push({ id: 'ruina', verbo: 'Mirar', nombre: 'Casa abandonada', x: x * C, y: (y + 1.3) * C, zona: [(x - 0.7) * C, (y + 1) * C, 1.4 * C, 0.4 * C], alto3: 1.9, accion: 'suceso', que: 'ruina' });
    al('suceso', id => this.montar(id)); al('sucesoFin', () => this.despedir()); for (const q of ['dia', 'meteoritos', 'fijos', 'lugar']) al(q, () => { this.sucio = true; }); al('lugar', l => this.cambiaLugar(l));
  }
  /** Al cargar una partida. */
  empezar() { this.vaciar(); const h = R.sucesoHoy(); if (h) this.montar(h.id); this.sucio = true; }
  vaciar() { this.quitar(this.viejo); this.quitar(this.m); this.viejo = this.m = null; this.fugadas.clear(); this.ponerFijos(true); }

  // ---------- Montar y recoger ----------
  montar(id) {
    this.quitar(this.viejo); this.quitar(this.m); this.viejo = null; const m = this.m = { id, d: R.sucesoHoy()?.d || {}, g: new T.Group(), cosas: [], bloqueos: [], luces: [], t: 0 }; this.e.fuera.add(m.g); this[id](m); m.foco ??= m.cosas[0]; this.colocar(m, 0); this.iluminar(); if (m.bloqueos.length) this.apartar();
  }
  /** Termina: quien participa se marcha a su aire y luego se recoge todo. */
  despedir() { const m = this.m; if (!m) return; this.quitar(this.viejo); this.m = null; this.guiar = false; m.fin = m.adios?.() ?? 0; for (const o of m.cosas) o.oculto = true; this.viejo = m; if (!m.fin) { this.quitar(m); this.viejo = null; } this.iluminar(); }
  quitar(m) { if (!m) return; m.quita?.(); for (const o of m.cosas) this.soltar(o); for (const i of m.bloqueos) PUEBLO.ocupado[i] = 0; soltar(m.g); if (m.id === 'ovejas') this.fugadas.clear(); }
  soltar(o) { o.bicho?.quitar(); o.persona3?.quitar(); if (o.g) soltar(o.g); o.senal?.removeFromParent(); }
  /** Ocupa sitio en el mapa mientras dure. Solo lo que estaba libre. */
  ocupar(m, x, y, w, h) { const o = PUEBLO.ocupado, antes = o.slice(); bloquear((x - w / 2) * C, (y - h / 2) * C, w * C, h * C, 1, PUEBLO); for (let i = 0; i < o.length; i++) if (o[i] !== antes[i]) m.bloqueos.push(i); }
  apartar() { if (this.e.lugar) return; const j = this.e.jug; [j.x, j.y] = cercaLibre(j.x, j.y); for (const o of this.e.vecinos.aqui) if (!o.dentro) [o.x, o.y] = cercaLibre(o.x, o.y); }
  iluminar() { this.luces = [...(this.m?.luces || [])]; this.e.unirLuces(); }
  /** Añade un animal (tipo de tres/animales.js), un modelo o nada. */
  bicho(m, o, tipo, V, extra) { o.bicho = new Bicho(tipo, V, extra); this.e.gente.add(o.bicho.g); o.alto3 = altoDe(tipo) + 0.12; m.cosas.push(o); return o; }
  modelo(m, o, g) { o.g = g; m.g.add(g); m.cosas.push(o); return o; }
  persona(m, o, ap, escala = 1) { o.persona3 = new Persona(ap, escala); o.persona = true; o.alto = 68; o.alto3 = 1.75; this.e.gente.add(o.persona3.g); m.cosas.push(o); return o; }
  avisar3(o, id = 'quiere') { o.senal = senal(id); this.e.senales.add(o.senal); return o; }

  // ---------- Consultas de otros módulos ----------
  get usables() { const l = this.e.lugar; return l === 'casa' ? (this.m?.dentro || []) : l ? [] : [...(this.m?.cosas || []).filter(o => o.que), ...this.fijos]; }
  /** Sitio al que tiene que ir un vecino por el suceso, o nada. */
  manda(o) { return this.m?.manda?.(o); }
  get asustados() { return this.m?.id === 'enjambre' && !this.m.sigue; }
  /** Lo que señala la flecha si se pide. */
  objetivo() { return this.guiar && this.m && !this.e.lugar ? this.m.guia || this.m.foco : null; }

  // ---------- Movimiento ----------
  actualizar(dt) {
    if (!juego.partida) return; const para = enPausa(), fuera = !this.e.lugar; if (!para) R.mirarReloj(); if (this.sucio && fuera) this.ponerFijos();
    if (this.m) { this.m.t += dt; if (fuera) { this.m.tic?.(dt, para); if (this.m?.foco && !para && dist(this.m.foco, this.e.jug) < 7.5 * C) R.ver(); } else this.m.ticDentro?.(dt, para); }
    if (this.viejo) { const v = this.viejo; v.t += dt; if (fuera) v.tic?.(dt, para); else v.ticDentro?.(dt, para); if (!para && (v.fin -= dt) <= 0) { this.quitar(v); if (this.viejo === v) this.viejo = null; } }
    for (const m of [this.m, this.viejo]) if (m) this.colocar(m, dt); this.colocar({ cosas: this.fijos }, dt); for (const o of this.fijos) o.vive?.(dt, para);
  }
  /** Lleva cada modelo a su posición. */
  colocar(m, dt) {
    const fuera = !this.e.lugar, t = this.e.tiempo; for (const o of m.cosas) {
      const ver = fuera && !o.invisible; if (o.senal) { o.senal.visible = ver && !o.oculto; o.senal.position.set(X3(o.x), (o.alza ?? (o.y3 || 0) + o.alto3 + 0.45) + Math.sin(t * 3) * 0.05, Z3(o.y)); }
      const b = o.bicho || o.persona3; if (b) { b.g.visible = ver; if (!ver) continue; b.x = X3(o.x); b.z = Z3(o.y); b.giro = o.ang; if (o.y3 != null) b.alto = o.y3; else this.e.subir(b, dt || 1); b.anda += ((o.v || 0) - b.anda) * Math.min(1, dt * 10); if (o.persona3) b.gesto += ((this.e.hablaCon === o && enPausa() ? 1 : 0) - b.gesto) * Math.min(1, dt * 6); b.tic(dt, t); o.v = 0; continue; }
      if (o.g && !o.suelto) { o.g.visible = ver; o.g.position.set(X3(o.x), (o.y3 ?? Math.max(0, pisada(X3(o.x), Z3(o.y)))) + (o.salto || 0), Z3(o.y)); o.g.rotation.y = o.ang; }
    }
  }
  andar(o, vel, dt, zancada = 70) { const v = this.e.animales.andar(o, vel, dt); o.v = dt ? v / dt / zancada : 0; return v; }
  /** Sigue a alguien a cierta distancia. Devuelve lo lejos que está. */
  seguir(o, a, cerca, vel, dt) {
    const d = dist(o, a); if (d > cerca + 18 || (o.va && d > cerca)) { o.va = true; if ((o.piensa = (o.piensa || 0) - dt) < 0 || !o.ruta.length) { o.piensa = 0.5; o.ruta = buscarRuta(o.x, o.y, a.x, a.y); } this.andar(o, d > 150 ? vel * 1.5 : vel, dt); } else { o.va = false; o.ruta = []; o.ang = Math.atan2(a.x - o.x, a.y - o.y); } return d;
  }
  /** Se va andando y desaparece al llegar. */
  marchar(o, [x, y], vel) { o.oculto = true; o.ruta = buscarRuta(o.x, o.y, ...cercaLibre(x * C, y * C)); o.seVa = vel; }
  /** Escena corta con la cámara fija. pasos: [segundos, qué hace de 0 a 1]. */
  escena(vista, pasos, fin) {
    const e = this.e; sesion.ventanas++; e.parar(); e.teclas.clear(); e.vista = vista; let i = 0;
    const sigue = () => { const p = pasos[i++]; if (p) e.efecto(p[0], p[1], sigue); else { e.vista = null; e.encuadrar(); sesion.ventanas--; fin?.(); } }; sigue();
  }

  // ---------- Lo que queda de un día para otro ----------
  ponerFijos(vacia) {
    this.sucio = false; for (const o of this.fijos) this.soltar(o); this.fijos = []; if (vacia || !juego.partida) return; const s = S(), m = { cosas: this.fijos, g: this.e.fuera };
    if (s.perro) { const [x, y] = sitio(L.perro[juego.partida.dia % L.perro.length]), o = this.bicho(m, cosa('perro', 'Acercarse', 'Perro sin nombre', x, y, { alcance: 34 }), 'perro', MASCOTAS.perro.variedades.find(v => v.id === s.perro.v) || MASCOTAS.perro.variedades[0]); o.vive = (dt, para) => this.vivirPerro(o, dt, para); this.perroSuelto = o; } else this.perroSuelto = null;
    for (const i of s.meteoritos) { const [x, y] = sitio(R.PUNTOS_METEORITO[i]); const o = this.modelo(m, cosa('meteorito', 'Coger', 'Trozo de meteorito', x, y, { i, alto3: 0.45 }), M.meteorito()); o.ang = i; }
    if (R.ovejaEsperando()) { const [x, y] = sitio(L.granja), o = this.bicho(m, cosa('ovejaVerde', 'Acercarse', 'Oveja verde', x, y), 'oveja', GANADO.oveja.variedades.find(v => v.id === 'verde')); o.vive = (dt, para) => { if (!para && (o.espera -= dt) < 0) { o.espera = azar(3, 7); o.bicho.pose = elegir(['come', 'pie', 'pie']); } }; this.avisar3(o); }
    if (s.mapa != null) { const [x, y] = TESOROS[s.mapa], o = this.modelo(m, cosa('cavar', 'Cavar aquí', '', x, y, { hoyo: 0, alto3: 0.4, alcance: 30 }), M.monticulo(0)); this.tesoroAqui = o; } else this.tesoroAqui = null;
  }
  vivirPerro(o, dt, para) {
    const b = o.bicho, j = this.e.jug, h = juego.partida.minuto / 60, comida = R_comidaPerro().length > 0, d = dist(o, j); o.oculto = o.invisible = h < 6.5 || h > 22; if (para || o.oculto || this.e.lugar) return;
    if (comida && d < 230) { this.seguir(o, j, 44, 120, dt); b.pose = o.va ? 'pie' : 'sentado'; b.alegre = Math.max(b.alegre, 0.4); return; } // huele lo que llevas
    if (o.ruta.length) { b.pose = 'pie'; this.andar(o, 46, dt); return; } if (d < 60) o.ang = Math.atan2(j.x - o.x, j.y - o.y); if ((o.espera -= dt) < 0) { o.espera = azar(4, 10); b.pose = elegir(['pie', 'sentado', 'sentado', 'dormido']); const x = o.x + azar(-60, 60), y = o.y + azar(-40, 40); if (b.pose !== 'dormido' && libre(x, y)) o.ruta = buscarRuta(o.x, o.y, x, y); }
  }
  /** Al entrar en casa, si hay un pato, está dentro. */
  cambiaLugar(l) { const m = this.m; if (m?.id !== 'patocasa') return; if (m.pato) { this.soltar(m.pato); m.pato = null; m.dentro = []; } if (l !== 'casa' || this.e.sala.planta) return; const t = this.e.interior.tam, [x, y] = cercaLibre(IX + t.ancho / 2 * C, IY + (t.fondo * 0.55) * C), o = m.pato = cosa('patocasa', 'Negociar con', 'el pato', x / C, y / C, { alto3: 0.75, alcance: 34 }); o.g = M.pato(); this.e.dentro.add(o.g); m.dentro = [o]; suena('cuac'); R.ver(); }

  /** Cada palada agranda el hoyo; a la tercera sale el cofre. */
  cavado(o) { soltar(o.g); o.g = o.hoyo < 3 ? M.monticulo(o.hoyo) : M.cofreSuelto(); this.e.fuera.add(o.g); const x = X3(o.x), z = Z3(o.y); for (let i = 0; i < 9; i++) { const s = senal('tierra'), a = azar(0, 6.3); this.e.senales.add(s); this.e.efecto(0.45, q => { s.position.set(x + Math.sin(a) * q * 0.6, 0.15 + Math.sin(q * Math.PI) * 0.7, z + Math.cos(a) * q * 0.6); }, () => s.removeFromParent()); } if (o.hoyo >= 3) { o.oculto = true; this.e.efecto(0.5, q => { o.salto = -0.4 * (1 - q); }); } }

  // ---------- Los sucesos, uno a uno ----------
  patitos(m) {
    const ruta = L.patitos.ruta.map(sitio), pata = this.modelo(m, cosa('pata', 'Saludar a', 'mamá pata', ...ruta[0], { alto3: 0.8, i: 1, rastro: [] }), M.pato()), cria = [0, 1, 2, 3].map(() => this.modelo(m, cosa(null, '', '', ...ruta[0]), M.pato(true))), p = this.modelo(m, cosa('patito', 'Acompañar al', 'patito perdido', ...sitio(L.patitos.perdido[m.d.i]), { alto3: 0.5, alcance: 34 }), M.pato(true)); this.avisar3(p); m.guia = p; m.foco = pata; m.perdido = p; let pia = 2;
    m.tic = (dt, para) => {
      const t = this.e.tiempo; if (para) dt = 0; const j = this.e.jug, quieta = !m.fin && (dist(pata, j) < 40 || (p.sigue && dist(p, pata) < 150)); let v = 0; if (dt && !quieta) { if (!pata.ruta.length) { pata.i = (pata.i + 1) % ruta.length; pata.ruta = buscarRuta(pata.x, pata.y, ruta[pata.i][0] * C, ruta[pata.i][1] * C); } v = this.andar(pata, m.fin ? 44 : 30, dt); }
      const r = pata.rastro; if (!r.length || dist(r[0], pata) > 5) { r.unshift({ x: pata.x, y: pata.y, ang: pata.ang }); r.length = Math.min(r.length, 40); } M.andaPato(pata.g, dt ? Math.min(1, v / dt / 26) : 0, dt, t);
      const fila = m.fin ? [...cria, p] : cria; fila.forEach((o, i) => { const q = r[Math.min(r.length - 1, 4 + i * 4)]; const dx = q.x - o.x, dy = q.y - o.y, n = Math.hypot(dx, dy); if (n > 1 && dt) { const s = Math.min(n, (n > 40 ? 90 : 40) * dt); o.x += dx / n * s; o.y += dy / n * s; o.ang = Math.atan2(dx, dy); } M.andaPato(o.g, n > 2 ? 1 : 0, dt, t + i); });
      if (!m.fin) { let w = 0; if (p.sigue && dt) { this.seguir(p, j, 26, 125, dt); w = p.va ? 1 : 0; if (dist(p, pata) < 62) { avisar('sucesoPaso', 'patitos'); return; } } else if (!p.sigue) { p.ang = t * 0.6; p.salto = Math.max(0, Math.sin(t * 6)) * 0.05; } M.andaPato(p.g, w, dt, t); if (dt && (pia -= dt) < 0) { pia = azar(4, 8); if (Math.min(dist(j, p), dist(j, pata)) < 260) suena(Math.random() < 0.5 ? 'pio' : 'cuac'); } }
    };
    m.adios = () => { p.salto = 0; return 14; };
  }
  gato(m) {
    const [x, y] = L.gato.arbol, [px, py] = sitio(L.gato.pide), quien = ['noor', 'teo', 'jacinta'].find(k => llegado(k)); m.quien = quien; const o = this.bicho(m, cosa('gato', 'Mirar arriba:', 'gato en el árbol', x, y + 0.35, { alcance: 46, w: 40 }), 'gato', MASCOTAS.gato.variedades.find(v => v.id === 'negro') || MASCOTAS.gato.variedades[0], { acc: { tipo: 'collar', color: '#e8607c' } }); o.y3 = 3.5; o.alto3 = 4.1; o.alza = 4.6; o.pesa = -6; o.bicho.pose = 'sentado'; m.gato = o; let voz = 1.5;
    m.manda = v => (v.id === quien ? { x: px * C, y: py * C, dir: 'arriba', hace: 'está debajo del roble, mirando hacia arriba' } : null);
    m.tic = (dt, para) => { if (o.seVa) { if (o.ruta.length) this.andar(o, o.seVa, dt); return; } if (!para && !m.fin && (voz -= dt) < 0) { voz = azar(5, 9); if (dist(o, this.e.jug) < 300) suena('maulla'); } o.ang = Math.sin(this.e.tiempo * 0.4) * 0.6; };
    m.adios = () => { const y0 = o.y; o.bicho.pose = 'pie'; this.e.efecto(0.7, q => { o.y3 = 3.5 * (1 - q * q) + Math.sin(q * Math.PI) * 0.5; o.y = y0 + q * 26; }, () => { o.y3 = undefined; this.marchar(o, [24, 29.4], 80); this.e.animales.corazones(o, 6); }); return 7; };
  }
  ovni(m) {
    const [x, y] = L.ovni, n = m.nave = cosa('ovni', '', '', x, y, { y3: 5.4, oculto: true }); this.modelo(m, n, M.ovni()); const mia = R.misOvejas()[0]; m.oveja = mia || null; const V = mia ? GANADO.oveja.variedades.find(v => v.id === mia.variedad) : GANADO.oveja.variedades[0]; if (mia) this.fugadas.add(mia.id);
    const o = m.res = this.bicho(m, cosa(null, '', '', x, y + 0.2), 'oveja', V); m.foco = cosa('', '', '', x, y, { alto3: 1.4 }); m.luces.push({ x: x - 24, y: 2, z: y - 21, fuerza: 1.6, k: '#b8ffb0' }); let voz = 0;
    m.tic = (dt, para) => {
      const t = this.e.tiempo; if (!m.va) { n.y3 = 5.4 + Math.sin(t * 1.3) * 0.18; n.x = x * C + Math.sin(t * 0.5) * 9; o.bicho.pose = 'come'; } n.g.userData.nave.rotation.y = t * 1.6; n.g.userData.nave.rotation.z = Math.sin(t * 1.1) * 0.06; const haz = n.g.userData.haz; haz.scale.y = Math.max(0.1, n.y3 - 0.2); haz.material.opacity = m.haz ?? 0.16 + Math.sin(t * 5) * 0.04; if (!para && (voz -= dt) < 0) { voz = 2.4; if (dist(n, this.e.jug) < 420) suena('ovni'); }
      if (!para && !m.va && !m.fin && dist(m.foco, this.e.jug) < 9 * C) this.abducir(m);
    }; m.quita = () => { if (mia) this.fugadas.delete(mia.id); };
  }
  abducir(m) {
    const n = m.nave, o = m.res, x = X3(o.x), z = Z3(o.y), x0 = n.x; m.va = true; this.guiar = false;
    this.escena({ x, z, d: 13, giro: 0.25, inc: 0.1, y: 3.1 }, [
      [1.6, q => { m.haz = 0.16 + q * 0.3; n.x = x0 + (o.x - x0) * SUAVE(q); if (q === 1) suena('bala'); }],
      [3, q => { o.bicho.pose = 'pie'; o.y3 = SUAVE(q) * (n.y3 - 1.1); o.ang = q * 9; o.bicho.g.rotation.z = Math.sin(q * 12) * 0.2; o.bicho.g.scale.setScalar(1 - Math.max(0, q - 0.8) * 3.5); if (q > 0.5 && !m.bala) { m.bala = true; suena('bala'); } }],
      [0.6, q => { o.invisible = true; m.haz = 0.46 * (1 - q); }],
      [1.5, q => { if (!m.fush) { m.fush = true; suena('cohete'); } n.y3 = 5.4 + q * q * 16; n.x = o.x + q * q * 600; n.g.scale.setScalar(1 - q * 0.6); }],
    ], () => { avisar('sucesoPaso', 'ovni'); });
  }
  ovejas(m) {
    const mias = R.misOvejas().slice(0, 3), faltan = 3 - m.d.n, [gx, gy] = L.granja; m.l = []; for (let i = 0; i < faltan; i++) { const a = mias[i], V = a ? GANADO.oveja.variedades.find(v => v.id === a.variedad) : GANADO.oveja.variedades[i]; if (a) this.fugadas.add(a.id); const o = this.bicho(m, cosa('oveja', 'Llevar a casa a', a?.nombre || ['Nubarrón', 'Trufa', 'Pelusa'][i], ...sitio(L.ovejas[i]), { alcance: 36, mia: a }), 'oveja', V); m.l.push(o); }
    m.casa = cosa('', '', '', gx, gy, { alto3: 1.2 }); let voz = 1; m.tic = (dt, para) => {
      if (para) return; const j = this.e.jug; m.guia = m.l.find(o => !o.sigue && !o.seVa) || m.casa; m.foco = m.l.find(o => !o.seVa) || m.casa; if ((voz -= dt) < 0) { voz = azar(4, 8); if (m.l.some(o => dist(o, j) < 260)) suena('bala'); }
      const cola = m.l.filter(o => o.sigue && !o.seVa); for (const o of m.l) {
        const b = o.bicho; if (o.seVa) { b.pose = 'pie'; if (o.ruta.length) this.andar(o, o.seVa, dt, 34); else o.invisible = true; continue; }
        if (o.sigue) { b.pose = 'pie'; const i = cola.indexOf(o), d = this.seguir(o, i ? cola[i - 1] : j, 40, 118, dt); if (d > 480) { o.sigue = false; o.verbo = 'Llevar a casa a'; } if (dist(o, m.casa) < 90) { this.marchar(o, [12.6, 35.4], 70); b.alegre = 2; avisar('sucesoPaso', 'ovejas'); } continue; }
        if (o.ruta.length) { b.pose = 'pie'; this.andar(o, 28, dt, 34); } else if ((o.espera -= dt) < 0) { o.espera = azar(4, 9); b.pose = elegir(['come', 'come', 'pie']); const x = o.x + azar(-70, 70), y = o.y + azar(-50, 50); if (libre(x, y)) o.ruta = buscarRuta(o.x, o.y, x, y); }
      }
    }; m.adios = () => 8; }
  globo(m) {
    const P = L.globo, o = this.modelo(m, cosa('globo', 'Atrapar', 'el globo', ...P[m.d.n], { alto3: 1.9, alcance: 44, y3: 1.15 }), M.globo()); m.meta = P[m.d.n]; m.saltar = () => { m.d.n++; m.meta = P[(m.d.n * 2 + 1) % P.length]; suena('soplo'); };
    m.tic = (dt, para) => { const t = this.e.tiempo; o.g.rotation.z = Math.sin(t * 1.1) * 0.08; if (m.fin) { return; } const dx = m.meta[0] * C - o.x, dy = m.meta[1] * C - o.y, n = Math.hypot(dx, dy); o.vuela = n > 8; o.oculto = n > 60; if (!para && n > 2) { const s = Math.min(n, Math.min(95, 24 + n) * dt); o.x += dx / n * s; o.y += dy / n * s; } o.y3 = 1.0 + Math.sin(t * 1.7) * 0.12 + limitar(n / 90, 0, 1.6); };
    m.adios = () => { const y0 = o.y3; this.e.efecto(4, q => { o.y3 = y0 + q * q * 9; o.x += 1.2; }); return 4; };
  }
  zorro(m) {
    const g = juego.partida.granja.gallinero > 0, P = g ? [[6.6, 37.4], [5.6, 38], [7.6, 38.2]] : [[17.8, 20.4], [15, 20.2], [18.4, 21.4]], casa = g ? [2.6, 41.6] : [8, 28.6], o = this.bicho(m, cosa('zorro', 'Acercarse al', 'zorro', ...sitio(P[0]), { alcance: 40, i: 0 }), 'zorro', M.ZORRO); m.gallinero = g; const b = o.bicho;
    m.tic = (dt, para) => { if (o.seVa) { b.pose = 'pie'; if (o.ruta.length) this.andar(o, o.seVa, dt); else o.invisible = true; return; } if (para || m.fin) return; const d = dist(o, this.e.jug); if (d < 120) { b.pose = 'sentado'; o.ang = Math.atan2(this.e.jug.x - o.x, this.e.jug.y - o.y); o.ruta = []; if (d < 90 && this.e.correr && this.e.jug.andando) avisar('sucesoPaso', 'zorro'); return; } if (o.ruta.length) { b.pose = 'pie'; this.andar(o, 40, dt); } else if ((o.espera -= dt) < 0) { o.espera = azar(2, 5); b.pose = elegir(['come', 'come', 'sentado']); if (Math.random() < 0.6) { o.i = (o.i + 1) % P.length; const q = sitio(P[o.i]); o.ruta = buscarRuta(o.x, o.y, q[0] * C, q[1] * C); } } };
    m.adios = () => { this.marchar(o, casa, 175); return 6; };
  }
  estrellas(m) {
    const o = this.modelo(m, cosa('manta', 'Tumbarse a mirar', 'el cielo', ...sitio(L.manta), { alto3: 0.6, alcance: 40 }), M.manta()); const geo = new T.PlaneGeometry(0.055, 2.6).translate(0, 1.3, 0), mat = () => new T.MeshBasicMaterial({ color: '#fff4c4', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false }); m.l = Array.from({ length: 14 }, (_, i) => { const e = new T.Mesh(geo, mat()); m.g.add(e); return { e, t: -i * 0.3 }; }); m.quita = () => m.l.forEach(q => q.e.material.dispose()); let son = 0;
    const nace = q => { const p = this.e.pos, cielo = !!this.e.vista; q.v = [azar(5, 9), -azar(5, 8), azar(-1, 1)]; q.p = cielo ? [p.x + azar(-26, 14), azar(12, 24), p.z - azar(12, 34)] : [p.x + azar(-13, 5), azar(6, 9), p.z + azar(-12, 3)]; q.dura = cielo ? azar(0.9, 1.6) : azar(0.8, 1.1); q.t = 0; q.k = cielo ? 1.6 : 0.7; };
    m.tic = dt => { const quieto = this.e.motor.quieto; for (const q of m.l) { q.t += dt; if (q.t < 0) continue; if (!q.v || q.t > q.dura) { if (q.v && !q.espera) { q.espera = true; q.t = -azar(0.2, quieto ? 6 : 2.4); q.e.material.opacity = 0; continue; } q.espera = false; nace(q); if ((son -= 1) < 0) { son = 5; suena('chispa'); } } const [x, y, z] = q.p, [a, b, c] = q.v; q.e.position.set(x + a * q.t, y + b * q.t, z + c * q.t); q.e.rotation.set(0, 0, Math.atan2(a, -b)); q.e.scale.set(q.k, q.k, 1); q.e.material.opacity = Math.sin(q.t / q.dura * Math.PI) * 0.95; } };
    m.adios = () => 0;
  }
  /** Tumbarse en la manta: la cámara mira al cielo un rato. */
  mirarCielo(fin) { const p = this.e.pos; this.escena({ x: p.x, z: p.z - 4, d: 9, inc: 0.07, y: 9.5, giro: 0 }, [[6.5, () => {}]], fin); }
  vendaval(m) {
    m.l = m.d.l.map((k, i) => ({ k, i })).filter(q => !m.d.n.includes(q.i)).map(({ k, i }) => { const D = PERDIDOS[k], o = this.modelo(m, cosa('perdido', 'Recoger', D.nombre.toLowerCase(), ...sitio(L.viento[i]), { alto3: 0.6, i, D }), M.perdido(D.id)); o.ang = i; return o; });
    const n = this.e.motor.quieto ? 0 : 46, malla = new T.InstancedMesh(new T.CircleGeometry(0.07, 6).scale(1, 0.6, 1), new T.MeshLambertMaterial({ color: '#c9d98a', side: T.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.08 }), Math.max(1, n)), q = new T.Object3D(), P = Array.from({ length: n }, () => [azar(-12, 12), azar(0.2, 4), azar(-10, 10), azar(5, 9), azar(0, 9)]); malla.count = n; malla.frustumCulled = false; m.g.add(malla); suena('viento'); let voz = 6; m.quita = () => { U.viento.value = 1; malla.dispose(); };
    m.tic = (dt, para) => { m.foco = m.guia = m.l.find(o => !o.oculto) || m.l[0]; const t = this.e.tiempo, p = this.e.pos, fuerza = m.fin ? 0.4 : m.t < 60 ? 1 : 0.55; U.viento.value = 1 + 2.4 * fuerza; P.forEach((h, i) => { h[0] += h[3] * fuerza * dt; if (h[0] > 12) h[0] -= 24; q.position.set(p.x + h[0], h[1] + Math.sin(t * 2 + h[4]) * 0.4, p.z + h[2] + Math.sin(t + h[4]) * 0.8); q.rotation.set(t * 6 + h[4], t * 4, h[4]); q.updateMatrix(); malla.setMatrixAt(i, q.matrix); }); malla.instanceMatrix.needsUpdate = true; if (!para && (voz -= dt) < 0) { voz = azar(6, 11); suena('viento'); } };
    m.adios = () => 5;
  }
  ranas(m) {
    m.l = L.ranas.map((p, i) => { const rey = i === m.d.i, o = this.modelo(m, cosa(rey ? 'ranarey' : 'rana', rey ? 'Hacer una reverencia a' : 'Saludar a', rey ? 'la rana con corona' : 'una rana', ...sitio(p), { alto3: 0.5, alcance: 32, i, rey, espera: azar(0.3, 2.5) }), M.rana(rey)); o.ang = azar(0, 6); return o; }); m.rey = m.l[m.d.i]; m.foco = m.l[0]; let croa = 1;
    const saltar = (o, x, y) => { if (!libre(x, y)) return; const a = o.x, b = o.y; o.ang = Math.atan2(x - a, y - b); o.vuela = true; this.e.efecto(0.42, q => { o.x = a + (x - a) * q; o.y = b + (y - b) * q; o.salto = Math.sin(q * Math.PI) * 0.38; }, () => { o.vuela = false; o.salto = 0; }); };
    m.tic = (dt, para) => { if (para) return; const j = this.e.jug, tres = m.d.n.length >= 3; m.guia = tres ? m.rey : m.l.find(o => !o.rey && !m.d.n.includes(o.i)); for (const o of m.l) { if (o.vuela || this.e.objetivo === o && (!o.rey || tres)) continue; const d = dist(o, j); if (o.rey && !tres && d < 62 && o.espera < 1.6) { const a = Math.atan2(o.x - j.x, o.y - j.y) + azar(-0.5, 0.5); saltar(o, ...cercaLibre(o.x + Math.sin(a) * 52, o.y + Math.cos(a) * 52)); o.espera = 0.3; continue; } if ((o.espera -= dt) < 0 && (d > 40 || m.fin)) { o.espera = azar(0.8, 3.2); if (o.rey && tres && d < 300 && d > 50) { const a = Math.atan2(j.x - o.x, j.y - o.y); saltar(o, o.x + Math.sin(a) * 40, o.y + Math.cos(a) * 40); } else { const a = azar(0, 6.3), r = azar(18, 46); saltar(o, o.x + Math.sin(a) * r, o.y + Math.cos(a) * r); } } } if ((croa -= dt) < 0) { croa = azar(0.8, 2.6); if (m.l.some(o => dist(o, j) < 260)) suena('croa'); } };
    m.adios = () => { this.e.efecto(3, q => m.l.forEach(o => o.g.scale.setScalar(1 - q * q)), null, 4); return 7; };
  }
  furgoneta(m) {
    const [x, y] = L.furgoneta, o = this.modelo(m, cosa('furgoneta', 'Curiosear en', 'la tienda ambulante', x, y, { alto3: 2.4, w: 90, h: 44 }), M.furgoneta()); this.ocupar(m, x, y, 3, 1.3); o.caja = [(x - 1.5) * C, (y - 0.7) * C, 3 * C, 1.4 * C, 2.1]; const r = this.persona(m, cosa('furgoneta', 'Hablar con', 'Ramona', x + 1.95, y + 0.55, { ang: 0.2 }), M.RAMONA); this.ocupar(m, x + 1.95, y + 0.4, 0.5, 0.4); m.luces.push({ x: x - 24, y: 1.9, z: y - 19.9, fuerza: 0.8 }); let cx = 3;
    m.tic = (dt, para) => { r.oculto = m.fin > 0; if (m.fin) { r.invisible = true; o.x += dt * 90; o.salto = Math.abs(Math.sin(m.t * 18)) * 0.03; return; } const d = dist(r, this.e.jug); r.ang = d < 130 ? Math.atan2(this.e.jug.x - r.x, this.e.jug.y - r.y) : 0.2; if (!para && (cx -= dt) < 0) { cx = 14; if (d < 330) suena('organillo'); } };
    m.adios = () => { for (const i of m.bloqueos) PUEBLO.ocupado[i] = 0; m.bloqueos = []; suena('claxon'); return 4.5; };
  }
  perro(m) { S().perro ??= { v: elegir(['manchado', 'canela', 'chocolate']), n: 0, dia: 0 }; this.ponerFijos(); m.foco = this.perroSuelto; m.tic = () => { m.foco = this.perroSuelto; }; }
  tesoro(m) {
    const [x, y] = sitio(L.amadeo), o = cosa('mapa', 'Hablar', 'Amadeo', x, y, { pesa: -8, alcance: 38, alto3: 1.9 }); m.cosas.push(o); this.avisar3(o); m.manda = v => (v.id === 'amadeo' ? { x: x * C, y: y * C, dir: 'abajo', hace: 'te busca por la plaza con un papel en la mano' } : null); m.tic = () => { const v = this.e.vecinos.lista.find(q => q.id === 'amadeo'); o.x = v.x; o.y = v.y; o.oculto = v.dentro; };
  }
  patocasa(m) {
    const b = EDIFICIOS.find(q => q.id === 'casa'); m.foco = cosa('', '', '', b.x, b.y + 0.4, { alto3: 2.1 }); m.dentro = []; m.ticDentro = (dt, para) => { const o = m.pato; if (!o) return; const t = this.e.tiempo; let v = 0; if (!para) { if (o.ruta.length) { v = this.e.animales.andar(o, o.sale ? 62 : 30, dt); if (!o.ruta.length && o.sale) { o.invisible = true; } } else if (!o.sale && (o.espera -= dt) < 0) { o.espera = azar(3, 8); const s = this.e.interior.tam, x = IX + azar(0.6, s.ancho - 0.6) * C, y = IY + azar(1, s.fondo - 0.6) * C; if (libre(x, y) && dist(o, this.e.jug) > 40) o.ruta = buscarRuta(o.x, o.y, x, y); if (Math.random() < 0.5) suena('cuac'); } if (!o.ruta.length && dist(o, this.e.jug) < 70) o.ang = Math.atan2(this.e.jug.x - o.x, this.e.jug.y - o.y); } o.g.visible = !o.invisible; o.g.position.set(X3(o.x), 0, Z3(o.y)); o.g.rotation.y = o.ang; M.andaPato(o.g, v && dt ? Math.min(1, v / dt / 26) : 0, dt, t); };
    m.adios = () => { const o = m.pato; if (!o || this.e.lugar !== 'casa') return 0; m.dentro = []; const s = this.e.interior.salida; o.sale = true; o.ruta = buscarRuta(o.x, o.y, IX + (s.x + 0.5) * C, IY + (s.y + 0.6) * C); return 7; }; m.quita = () => { if (m.pato) this.soltar(m.pato); m.pato = null; };
    if (this.e.lugar === 'casa') this.cambiaLugar('casa');
  }
  fantasma(m) {
    const [rx, ry] = L.ruina, o = this.modelo(m, cosa('fantasma', '¡Te encontré!', '', ...L.ruina, { alto3: 1.3, alcance: 40 }), M.fantasma()); m.f = o; m.luces.push({ x: rx - 24, y: 1.2, z: ry - 21, fuerza: 1.3, k: '#9fc4ff' }); const poner = () => { const p = m.d.n < 3 ? sitio(L.escondites[m.d.n]) : [rx, ry + 1.5]; o.x = p[0] * C; o.y = p[1] * C; }; m.mudar = () => { o.oculto = true; const y0 = o.y3; suena('fantasma'); this.e.efecto(0.8, q => { m.alfa = 1 - q; o.y3 = y0 + q; }, () => { poner(); this.e.efecto(0.8, q => { m.alfa = q; }, () => { o.oculto = false; }); }); }; poner(); if (m.d.n >= 3) o.verbo = 'Hablar con el fantasma'; let risa = 3; m.alfa = 1;
    const tela = o.g.userData.tela.material = o.g.userData.tela.material.clone(); m.tic = (dt, para) => { const t = this.e.tiempo, j = this.e.jug; o.y3 = 0.22 + Math.sin(t * 1.8) * 0.12; if (m.fin) { o.y3 += (7 - m.fin) * 0.6; m.alfa = Math.max(0, m.fin / 7); } tela.opacity = 0.82 * m.alfa; o.g.children[1].visible = m.alfa > 0.4; o.ang = Math.atan2(j.x - o.x, j.y - o.y); o.g.rotation.z = Math.sin(t * 1.3) * 0.08; m.foco = dist(j, { x: rx * C, y: ry * C }) < 200 ? o : m.casa; if (!para && (risa -= dt) < 0) { risa = azar(4, 8); if (dist(o, j) < 300) suena('fantasma'); } }; m.casa = cosa('', '', '', rx, ry + 1.3, { alto3: 1.6 }); m.foco = m.casa; m.quita = () => tela.dispose(); m.adios = () => 7;
  }
  enjambre(m) {
    const o = cosa('enjambre', 'Hablar bajito a', 'las abejas', ...L.enjambre, { alto3: 1.9, alcance: 46 }), [fx, fy] = L.frutal; o.y3 = 0; m.cosas.push(o); m.frutal = cosa('', '', '', fx, fy + 0.4, { alto3: 2.4 }); m.enj = o; m.l = Array.from({ length: 34 }, () => { const a = crearAbeja(); a.scale.setScalar(1.25); m.g.add(a); return { a, f: azar(0, 9), v: azar(2.2, 4.4), r: azar(0.25, 0.85) }; }); let zum = 0;
    m.tic = (dt, para) => { const t = this.e.tiempo, j = this.e.jug; if (!para) { if (m.sigue && !m.fin) { const d = dist(o, j); if (d > 54) { const s = Math.min(d - 50, 150 * dt); o.x += (j.x - o.x) / d * s; o.y += (j.y - o.y) / d * s; } if (dist(o, m.frutal) < 84) avisar('sucesoPaso', 'enjambre'); } else if (!m.sigue) { o.x = (L.enjambre[0] + Math.sin(t * 0.23) * 3.2) * C; o.y = (L.enjambre[1] + Math.sin(t * 0.31) * 1.2) * C; } if ((zum -= dt) < 0) { zum = 0.7; if (dist(o, j) < 260) suena('zumba'); } } m.guia = m.sigue ? m.frutal : o; const cx = X3(o.x), cz = Z3(o.y), cy = m.fin ? 1.9 : 1.35; if (m.fin) { o.x += (m.frutal.x - o.x) * Math.min(1, dt * 2); o.y += (m.frutal.y - o.y) * Math.min(1, dt * 2); }
      for (const q of m.l) { const a = t * q.v + q.f, r = q.r * (m.fin ? 0.45 : 1), x = cx + Math.sin(a) * r, z = cz + Math.cos(a * 1.3) * r, y = cy + Math.sin(a * 1.7 + q.f) * r * 0.7; q.a.rotation.y = Math.atan2(x - q.a.position.x, z - q.a.position.z); q.a.position.set(x, y, z); q.a.userData.alas.forEach((w, i) => { w.rotation.z = Math.sin(t * 70 + i + q.f) * 0.7 + 0.5; }); } };
    m.adios = () => 9;
  }
  arcoiris(m) {
    const [x, y] = sitio(L.arcoiris[m.d.i]), R0 = 12.5, lado = x < 27 ? -1 : 1, a = M.arcoiris(R0), h = a.userData.halo; a.position.set(x - 24 + lado * (R0 - 1.1), -0.4, y - 21.4); a.rotation.y = lado * -0.16; h.position.set(x - 24, 0.8, y - 21); m.g.add(a, h); const o = this.modelo(m, cosa('arcoiris', 'Ver qué hay en', 'el final del arcoíris', x, y, { alto3: 1, alcance: 40, oculto: true }), M.olla()); o.invisible = true; let op = 0;
    m.tic = dt => { const { lluvia } = tiempoAhora(), ya = m.t > 12 || (m.t > 1 && lluvia < 0.55); op += ((m.fin ? 0 : ya ? 1 : 0) - op) * Math.min(1, dt * 0.9); a.children.forEach((q, i) => { q.material.opacity = op * 0.62 * (1 - Math.abs(i - 3) * 0.06); }); h.material.opacity = op * (0.3 + Math.sin(this.e.tiempo * 3) * 0.06); o.invisible = op < 0.25; o.oculto = op < 0.5 || m.fin > 0; }; m.adios = () => 5;
  }
  bruja(m) {
    const [x, y] = L.bruja, k = this.modelo(m, cosa(null, '', '', x, y), M.puestoBruja()); this.ocupar(m, x + 0.75, y + 0.25, 0.9, 0.7); this.ocupar(m, x - 0.2, y + 0.6, 0.6, 0.4); const o = this.persona(m, cosa('bruja', 'Hablar con', 'la bruja', x + 0.05, y - 0.1, { alcance: 46 }), M.BRUJA), hat = M.sombreroBruja(); o.persona3.cabeza.add(hat); this.ocupar(m, x, y - 0.1, 0.5, 0.3); m.luces.push({ x: x - 23.2, y: 0.9, z: y - 20.6, fuerza: 1.1, k: '#a9f08a' }); m.humo = Array.from({ length: 7 }, (_, i) => { const s = senal('burbuja'); m.g.add(s); return { s, f: i / 7 }; });
    m.tic = dt => { const t = this.e.tiempo, d = dist(o, this.e.jug); o.ang = d < 140 ? Math.atan2(this.e.jug.x - o.x, this.e.jug.y - o.y) : 0.5; for (const q of m.humo) { const f = (t * 0.28 + q.f) % 1; q.s.position.set(X3(k.x) + 0.75 + Math.sin(f * 7 + q.f * 9) * 0.16, 0.65 + f * 1.7, Z3(k.y) + 0.25); q.s.material.opacity = Math.sin(f * Math.PI) * 0.9 * (m.fin ? 0 : 1); q.s.scale.setScalar(0.1 + f * 0.22); } if (m.fin) { o.y3 = (o.y3 ?? 0) + dt * 1.8; o.x += dt * 50; } }; m.adios = () => 5; m.quita = () => m.humo.forEach(q => q.s.removeFromParent());
  }
  vaca(m) {
    const i = EDIFICIOS.findIndex(q => q.id === L.tejado), b = EDIFICIOS[i], x = b.x - 1.5, y = b.y - b.fondo * 0.45, casa = this.e.casas[i], rayo = new T.Raycaster(new T.Vector3(x - 24, 12, y - 21), new T.Vector3(0, -1, 0)); casa?.updateMatrixWorld(true); const h = casa && rayo.intersectObject(casa, true)[0]?.point.y || 3; m.y = h;
    const v = this.bicho(m, cosa(null, '', '', x, y), 'vaca', GANADO.vaca.variedades[0]); v.y3 = h - 0.05; v.ang = 0.5; m.v = v; const o = cosa('vaca', 'Hablar con', 'la vaca del tejado', x, b.y + 0.5, { alcance: 48, alto3: 1.7, pesa: -2, w: 60 }); m.cosas.push(o); m.foco = o; let voz = 1.5; m.tic = (dt, para) => { v.bicho.pose = m.t % 14 > 9 ? 'come' : 'pie'; if (!para && (voz -= dt) < 0) { voz = azar(6, 11); if (dist(o, this.e.jug) < 380 && !m.fin) suena('muge'); } };
    m.adios = () => 0;
  }
}
/** Lo que llevas encima y le gusta a un perro. */
export const R_comidaPerro = () => Object.keys(juego.partida.inventario).filter(k => /^(queso|galletas|calabaza|zanahoria|huevos|pan|empanadilla|sardina|trucha|barbo|leche)(_[123])?$/.test(k));
