// Las demás personas de la partida en el mundo: van a su casa, trabajan de verdad en su tarea y se puede pasar a llevarlas.
import { CASILLA as C } from '../config.js';
import { EDIFICIOS } from '../datos/mapa.js';
import { COMEDERO } from '../datos/animales.js';
import { MATERIALES, PARCELAS, TALA, VETAS } from '../datos/construir.js';
import { HORA_CASA, JORNADA, PASEOS, TAREAS } from '../datos/equipo.js';
import { juego, sesion, enPausa, personaje } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import { conManos, cuantos, total } from '../nucleo/inventario.js';
import { contar } from '../nucleo/amistad.js';
import { reunidos } from '../nucleo/fiestas.js';
import { enSilencio } from '../nucleo/sonido.js';
import { elegir } from '../nucleo/util.js';
import * as A from '../nucleo/animales.js';
import * as N from '../nucleo/negocio.js';
import * as O from '../nucleo/obras.js';
import { datosSala, salasDe } from '../nucleo/casa.js';
import { SALAS } from '../datos/muebles.js';
import * as Q from '../nucleo/equipo.js';
import { medidas } from '../arte/muebles.js';
import { Persona } from '../tres/gente.js';
import { X3, Z3 } from '../tres/obra.js';
import { ANGULO } from './EscenaMundo.js';
import { IX, IY } from './Interior.js';
import { buscarRuta, cercaLibre, enPueblo, libre } from './rutas.js';

const VEL = 74, RITMO = 0.5, IMPACTO = 0.68, LADOS = ['abajo', 'derecha', 'arriba', 'izquierda'], ASIENTOS = ['silla', 'butaca', 'sofa'];
const dist = (a, x, y) => Math.hypot(a.x - x, a.y - y), hora = () => juego.partida.minuto / 60, puertaDe = id => { const b = EDIFICIOS.find(q => q.id === id); return [b.x * C, b.y * C + 10]; };
const deNoche = () => hora() >= HORA_CASA[0] || hora() < HORA_CASA[1], enJornada = () => hora() >= JORNADA[0] && hora() < JORNADA[1];
export class Equipo {
  constructor(escena) {
    this.e = escena; this.lista = [];
    al('equipo', () => this.armar()); al('apariencia', () => this.armar()); al('dia', () => { this.amanece = true; }); al('anochece', () => this.rematar());
    al('tarea', p => { const o = this.lista.find(o => o.p === p); if (!o) return; this.soltar(o); o.espera = 0; o.calma = 0; if (o.dentro === 'local') this.salirDe(o); });
  }
  vaciar() { this.lista.forEach(o => o.cuerpo.quitar()); this.lista = []; }
  /** Pone en escena a quien falte y quita a quien se lleva ahora. */
  armar() {
    const p = juego.partida; if (!p) return; const yo = personaje(), antes = this.lista;
    this.lista = p.personajes.filter(q => q !== yo).map(q => {
      const clave = JSON.stringify(q.apariencia); let o = antes.find(o => o.p === q);
      if (!o) { o = { p: q, get nombre() { return q.nombre; }, verbo: 'Hablar con', accion: 'companero', persona: true, alto3: 1.5, pesa: 12, alcance: 30, ruta: [], x: q.x, y: q.y, ang: ANGULO[q.dir] || 0, andando: false, dentro: null, faena: null, espera: 0, calma: 0, azar: Math.random() * 9, get zona() { return [this.x - 9, this.y - 6, 18, 8]; } }; o.nuevo = true; }
      if (o.clave !== clave) { const c = new Persona(q.apariencia); if (o.cuerpo) { c.g.rotation.y = c.giro = o.cuerpo.giro; o.cuerpo.quitar(); } else c.g.rotation.y = c.giro = o.ang; o.cuerpo = c; o.clave = clave; this.e.gente.add(c.g); } return o;
    });
    antes.filter(o => !this.lista.includes(o)).forEach(o => o.cuerpo.quitar());
    for (const o of this.lista) if (o.nuevo) { o.nuevo = false; if (this.e.lugar && this.e.lugar === 'casa' && o.p.casa === 'casa' && !p.personajes.some(q => q !== o.p && q.x === o.x)) o.dentro = 'casa'; [o.x, o.y] = enPueblo(() => cercaLibre(o.x, o.y)); } this.sentar(); this.pintar();
  }
  empezar() { this.vaciar(); this.armar(); this.colocar(); }

  // ---------- Dónde está cada cual ----------
  /** De golpe a su sitio: al cargar y al amanecer. */
  colocar() {
    for (const o of this.lista) {
      this.soltar(o); o.ruta = []; o.dentro = null; o.calma = 0; o.cuerpo.alto = undefined; const t = o.p.tarea, b = o.p.casa;
      if (t === 'conmigo') this.junto(o); else if (b === 'casa' && deNoche()) o.dentro = 'casa'; else if (t === 'negocio' && this.abierto() && !this.fiesta()) o.dentro = 'local';
      else { const s = deNoche() || b !== 'casa' ? enPueblo(() => this.rincon(o)) : elegir(PASEOS).slice(0, 2).map(v => v * C); [o.x, o.y] = enPueblo(() => cercaLibre(...s)); }
      o.cuerpo.g.rotation.y = o.ang;
    } this.sentar(); this.pintar();
  }
  junto(o) { const j = this.e.jug, i = this.lista.indexOf(o), a = (j.ang || 0) + Math.PI + (i - 0.5) * 0.9; [o.x, o.y] = cercaLibre(j.x + Math.sin(a) * 34, j.y + Math.cos(a) * 30); o.dentro = this.e.lugar; o.ruta = []; }
  /** Hueco junto a su cama en una casa construida. Si ya no hay casa, junto al cartel de la parcela. */
  rincon(o) {
    const id = o.p.casa; if (id === 'casa') return puertaDe('casa'); const P = PARCELAS[id], q = juego.partida.obras[id], n = Q.habitantes(id).indexOf(o.p), camas = q.muebles.filter(m => m.id === 'cama'), cama = camas[n % Math.max(1, camas.length)] || { x: P.ancho / 2, y: P.fondo / 2 }, k = `${id}${n}${Object.keys(q.muro).length},${q.muebles.map(m => m.id + m.x + m.y + m.g)}`; if (o.hueco?.k === k) return o.hueco.p;
    const l = Object.keys(q.suelo).map(O.partes).map(([x, y]) => [(P.x + x + 0.5) * C, (P.y + y + 0.5) * C, Math.hypot(x - cama.x - 0.5, y - cama.y - 1.5)]).filter(s => libre(s[0], s[1])).sort((a, b) => a[2] - b[2]).filter(s => { const f = buscarRuta(P.cartel[0] * C, P.cartel[1] * C + 16, s[0], s[1]).at(-1); return f && Math.hypot(f[0] - s[0], f[1] - s[1]) < 10; });
    const s = camas.length > 1 ? l[0] : l[n] || l[0]; o.hueco = { k, p: s ? s.slice(0, 2) : [P.cartel[0] * C + n * 26, P.cartel[1] * C + 18] }; return o.hueco.p;
  }
  abierto() { return !!juego.partida.negocio.tipo && hora() >= JORNADA[0] && hora() < JORNADA[1]; }
  fiesta() { const p = juego.partida; return !!reunidos() || (p.fiesta === p.dia && hora() >= 18); }
  /** Planta de tu casa en la que está: de noche, donde tenga su cama. */
  planta(o) {
    if (o.dentro !== 'casa') return 0; if (o.p.tarea === 'conmigo') return this.e.sala.planta; if (!deNoche()) return 0; const casa = juego.partida.interiores.casa, camas = salasDe(casa).flatMap(k => datosSala(casa, k).muebles.filter(m => m.id === 'cama').map(() => SALAS[k].planta));
    return camas[Q.habitantes('casa').indexOf(o.p)] || 0;
  }
  /** Quien está bajo el mismo techo que quien juega ocupa una silla o un hueco. */
  sentar() {
    const l = this.e.lugar; if (!l) return; const it = this.e.interior, usado = new Set(), aqui = this.lista.filter(o => o.dentro === l && o.p.tarea !== 'conmigo' && this.planta(o) === (it.planta || 0)); if (!it.piezas) return;
    const sillas = l === 'casa' ? it.piezas.filter(p => ASIENTOS.includes(p.m.id)) : [], centro = (c, f) => [IX + (c + 0.5) * C, IY + (f + 0.5) * C];
    aqui.forEach((o, i) => {
      o.ruta = []; o.andando = false; o.cuerpo.alto = 0; o.sentado = false;
      if (sillas[i]) { const { m } = sillas[i]; [o.x, o.y] = it.punto(sillas[i]); o.sentado = true; o.ang = ANGULO[LADOS[m.g || 0]]; return; }
      const mos = l === 'local' && it.piezas.find(p => p.m.id === 'mostrador')?.m; let sitio = null;
      if (mos) { const [w, f] = medidas('mostrador', mos.g), medio = Math.floor(w / 2); for (let c = 0; c < w && !sitio; c++) { const q = centro(mos.x + c, mos.y - 1); if ((c !== medio || !N.tieneMejora('ayudante')) && libre(...q) && !usado.has(q.join())) sitio = q; } for (const c of [-1, w]) { const q = centro(mos.x + c, mos.y); if (!sitio && libre(...q) && !usado.has(q.join())) sitio = q; } }
      if (!sitio) { const { ancho, fondo } = it.tam; for (let n = 0; n < ancho * fondo && !sitio; n++) { const q = centro((n * 3 + 1 + i) % ancho, 1 + Math.floor(n / ancho) % (fondo - 1)); if (libre(...q) && !usado.has(q.join())) sitio = q; } }
      [o.x, o.y] = sitio || cercaLibre(...centro(1, 2)); usado.add([o.x, o.y].join()); o.ang = 0;
    });
  }
  entrar() { for (const o of this.lista) if (o.p.tarea === 'conmigo') this.junto(o); this.sentar(); this.pintar(); }
  salir() { for (const o of this.lista) { o.sentado = false; if (o.p.tarea === 'conmigo') { this.junto(o); o.dentro = null; } } this.pintar(); }
  /** Al mover muebles: nadie se queda dentro de un armario. */
  repasar() { this.sentar(); for (const o of this.lista) if (o.dentro && o.dentro === this.e.lugar && o.p.tarea === 'conmigo') [o.x, o.y] = cercaLibre(o.x, o.y); }
  salirDe(o) { if (!o.dentro) return; const id = o.dentro; o.dentro = null; o.sentado = false; [o.x, o.y] = enPueblo(() => cercaLibre(...(['casa', 'local'].includes(id) ? puertaDe(id) : [this.e.jug.x, this.e.jug.y]))); o.cuerpo.alto = undefined; }

  // ---------- Pasar a llevar a otra persona ----------
  cambiar(i) {
    const p = juego.partida, e = this.e, q = p.personajes[i]; if (!q || i === p.activo) return false; const o = this.lista.find(o => o.p === q), era = personaje(), lugar = e.lugar, dentro = o.dentro, piso = this.planta(o), x = o.x, y = o.y, dir = o.sentado ? 'abajo' : null;
    this.soltar(o); e.recursos.dejar(); e.parar(); e.teclas.clear(); p.activo = i;
    if (dentro) [q.x, q.y] = ['casa', 'local'].includes(dentro) ? puertaDe(dentro) : [era.x, era.y]; else [q.x, q.y] = [x, y];
    const queda = { x: e.jug.x, y: e.jug.y, ang: e.jug.ang }; e.vestir(); this.armar(); const viejo = this.lista.find(o => o.p === era); viejo.dentro = lugar === 'casa' || lugar === 'local' ? lugar : null; if (viejo.dentro || !lugar) Object.assign(viejo, queda);
    if (dentro && dentro === lugar) { if (dentro === 'casa' && piso !== e.sala.planta) e.cambiarPlanta(piso, false); [e.jug.x, e.jug.y] = cercaLibre(x, y); this.sentar(); e.encuadrar(); e.animales.reunir(); }
    else { if (lugar) e.salir(false); if (dentro) e.entrar(dentro, false); else e.situar(x, y, dir || q.dir); }
    if (dir) e.mirar(dir); e.fundir(); e.yo.alto = undefined; e.obras.cerca = undefined; avisar('apariencia'); avisar('personaje', q); return true;
  }

  // ---------- Trabajo ----------
  /** Lo siguiente que haría: { x, y, seg, hacer, util }, o { falta } si no puede. Nada, si ha terminado. */
  buscar(o) {
    const p = o.p, e = this.e, t = p.tarea, T = TAREAS[t], cerca = (l, x = q => q.x, y = q => q.y) => l.reduce((m, q) => (!m || dist(o, x(q), y(q)) < dist(o, x(m), y(m)) ? q : m), null), seg = (T.seg || 1) * (Q.seLeDaBien(p) ? 0.65 : 1);
    if (!Q.quedaJornada(p)) return null; const vale = c => !o.lejos?.has(c);
    if (t === 'huerta') {
      const h = juego.partida.huerta, l = e.huerta.parcelas.filter(c => Q.faenaHuerta(h[c.parcela]) && vale(c)), orden = { recoger: 0, regar: 1, plantar: 2 }, n = Math.min(...l.map(c => orden[Q.faenaHuerta(h[c.parcela])])), c = cerca(l.filter(c => orden[Q.faenaHuerta(h[c.parcela])] === n));
      if (!c) return h.some(q => q.a && !q.c) ? { falta: 'Le faltan semillas de temporada' } : h.some(q => q.a) ? null : { falta: 'No hay tierra preparada en la huerta' };
      return { de: c, x: c.x, y: c.y + 4, seg, agacha: true, hacer: (sinVer) => { const que = Q.faenaHuerta(h[c.parcela]); if (!que) return; const s = Q.semillaAyuda(), sale = e.huerta.usar(c, { que, semilla: s, sinVer }); Q.apuntar(p, que); if (que === 'recoger' && sale) contar('recoger'); } };
    }
    if (t === 'animales') {
      const g = juego.partida.granja.animales; if (!g.length) return { falta: 'Todavía no tienes animales en la granja' }; const hambre = A.conHambre().length, M = e.animales;
      if (hambre && cuantos('pienso')) return { de: M.comedero, x: COMEDERO.x * C, y: COMEDERO.y * C + 14, seg, hacer: () => { const l = A.alimentar(); M.comer(l); if (l.length) Q.apuntar(p, 'comida', l.length); } };
      if (A.comen().length && !A.pradoAbierto() && hora() < 20) return { de: M.puerta, x: M.puerta.x, y: M.puerta.y - 14, seg, hacer: () => M.usar(M.puerta) };
      const l = [...M.ganado, ...M.colmenas].filter(q => A.toca(q.a)[0] !== 'ficha' && vale(q)), q = cerca(l); if (q) return { de: q, sigue: true, x: q.x + 20, y: q.y + 8, seg, hacer: () => { const [que] = A.toca(q.a); if (que === 'ficha') return; const n = que === 'coger' ? q.a.listo : 1; M.cuidar(q.a, que); Q.apuntar(p, que === 'coger' ? 'producto' : 'mimar', n); } };
      return hambre ? { falta: 'Falta pienso en la mochila' } : null;
    }
    if (t === 'madera' || t === 'piedra') {
      const l = e.recursos.cosas.filter(c => !c.oculto && !c.lugar && (c.tipo === 'arbol') === (t === 'madera') && c.x > 0 && c.y > 0 && c.x < 59 * C && c.y < 43 * C && vale(c) && !this.lista.some(q => q !== o && q.faena?.de === c) && e.recursos.faena?.o !== c); if (!l.length) return { falta: t === 'madera' ? 'No quedan árboles grandes cerca. Volverán a crecer' : 'No quedan rocas cerca. Mañana habrá más' };
      const tipos = [...new Set(l.map(c => c.tipo))].sort((a, b) => total(a) * (MATERIALES[a]?.venta || 1) - total(b) * (MATERIALES[b]?.venta || 1)), c = cerca(l.filter(c => c.tipo === tipos[0])), s = o.x < c.x ? -1 : 1, [x, y] = enPueblo(() => cercaLibre(c.x + s * 26, c.y + 2));
      return { de: c, x, y, golpes: c, hacer: () => { const q = e.recursos.recoger(c); if (q) { Q.apuntar(p, q.id, q.n); Q.cansar(p); } } };
    }
    if (t === 'campo') { const c = cerca(e.campo.cosas.filter(c => c.x > 0 && c.y > 0 && c.x < 59 * C && c.y < 43 * C && vale(c) && !this.lista.some(q => q !== o && q.faena?.de === c))); return c ? { de: c, x: c.x + 12, y: c.y + 4, seg, agacha: true, hacer: () => { if (!e.campo.cosas.includes(c)) return; e.campo.usar(c); Q.apuntar(p, 'campo'); Q.cansar(p); } } : null; }
    if (t === 'construir') {
      let falta = 'Elige un plano en una parcela y lo irá levantando'; for (const id of Object.keys(PARCELAS)) { const l = O.pendiente(id); if (!l.length) continue;
        const puede = l.find(([capa, k, v, mas]) => { const a = O.coste(capa, v), b = O.coste(capa, O.obra(id + mas)[capa][k]), no = Object.keys(a).find(m => a[m] - (b[m] || 0) > total(m)); if (no) falta = `Le falta ${MATERIALES[no]?.nombre.toLowerCase() || 'lana'} para seguir la casa`; return !no; }); if (!puede) continue;
        const [capa, k, v, mas] = puede, q = O.partes(k), P = PARCELAS[id], [x, y] = enPueblo(() => cercaLibre((P.x + q.at(-2) + 0.5) * C, (P.y + P.fondo + 0.75) * C));
        return { de: `${id}${mas}${k}`, x, y, seg, util: 'hacha', mira: [x, y - 30], hacer: () => { if (O.cambiar(O.obra(id + mas), capa, k, v)) return; O.asentar(id); if (mas && !O.pendiente(id).some(q => q[3] && q[0] === 'suelo')) O.ponerEscalera(id); e.obras.pintar(id); if (!e.lugar && !e.obras.arriba) [e.jug.x, e.jug.y] = cercaLibre(e.jug.x, e.jug.y); O.comprobar(id); Q.apuntar(p, 'pieza'); Q.cansar(p); } }; }
      return { falta };
    }
    return null;
  }
  /** Por qué no trabaja, o qué está haciendo, en una frase. */
  estado(p) {
    const T = TAREAS[p.tarea], o = this.lista.find(o => o.p === p); if (['libre', 'conmigo'].includes(p.tarea)) return T.hace; if (p.tarea === 'negocio' && !juego.partida.negocio.tipo) return 'Antes tienes que montar tu negocio en el local'; if (p.tarea === 'negocio' && !N.ofrecibles().length) return 'No hay nada en la carta que se pueda preparar';
    if (!Q.quedaJornada(p)) return 'Por hoy ha terminado'; const f = o && p.tarea !== 'negocio' && enPueblo(() => this.buscar(o)); if (f?.falta) return f.falta; if (p.tarea !== 'negocio' && o && !f) return 'Por ahora está todo hecho'; return enJornada() ? T.hace : `${T.hace}, desde las ocho`;
  }
  soltar(o) { if (o.faena?.util || o.faena?.golpes) o.cuerpo.empuna(null); o.cuerpo.golpe = 0; o.faena = null; o.ruta = []; o.lejos = null; }
  manos(o, f) { const lejos = !!this.e.lugar || dist(o, this.e.jug.x, this.e.jug.y) > 330, g = () => conManos(o.p, f); return lejos ? enSilencio(g) : g(); }
  /** Al dormir: lo que quedaba de la tarea se da por hecho. */
  rematar() {
    if (!this.lista.length || !juego.partida) return; const queda = Math.max(0, Math.min(1, (JORNADA[1] - hora()) / (JORNADA[1] - JORNADA[0])));
    enPueblo(() => { for (const o of this.lista) { const t = o.p.tarea; if (t === 'libre' || t === 'conmigo') continue; this.soltar(o); const tope = Q.deHoy(o.p).gasto + queda + 0.001;
      for (let i = 0; i < 90; i++) { if (TAREAS[t].tope && Q.deHoy(o.p).gasto + Q.cansancio(o.p) > tope) break; if (t === 'negocio') { if (!Q.quedaJornada(o.p) || !this.vender(o)) break; continue; } const f = this.buscar(o); if (!f?.hacer) break; enSilencio(() => conManos(o.p, () => f.hacer(true))); } } });
  }
  vender(o) { const n = this.manos(o, () => N.ventaTranquila()); if (!n) return false; Q.apuntar(o.p, 'venta'); Q.apuntar(o.p, 'monedas', n); Q.cansar(o.p); return true; }

  // ---------- Cada instante ----------
  ir(o, x, y) { o.ruta = buscarRuta(o.x, o.y, x, y); const f = o.ruta.at(-1); return !!f && Math.hypot(f[0] - x, f[1] - y) < 26 || dist(o, x, y) < 26; }
  andar(o, dt, vel = VEL) {
    o.andando = false; if (!o.ruta.length) return false; const [x, y] = o.ruta[0], q = dist(o, x, y), paso = vel * dt;
    if (q <= paso) { [o.x, o.y] = [x, y]; o.ruta.shift(); } else { o.x += (x - o.x) / q * paso; o.y += (y - o.y) / q * paso; o.ang = Math.atan2(x - o.x, y - o.y); } o.andando = true; return true;
  }
  seguir(o, dt) {
    const j = this.e.jug, d = dist(o, j.x, j.y), i = this.lista.indexOf(o), cerca = 40 + i * 14; if (d > 700) { this.junto(o); return; }
    if (d > cerca + 14 && (o.calma -= dt) < 0) { o.calma = 0.35; const r = buscarRuta(o.x, o.y, j.x, j.y); o.ruta = r; } if (d < cerca) o.ruta = []; if (!this.andar(o, dt, d > 130 ? 200 : 122) && d < 90) o.ang = Math.atan2(j.x - o.x, j.y - o.y);
  }
  vivir(o, dt) {
    const e = this.e, p = o.p, t = p.tarea; if (t === 'conmigo') { if (o.dentro !== e.lugar) this.junto(o); e.enPlanta(() => this.seguir(o, dt)); return; }
    if (e.objetivo === o) { o.andando = false; o.ang = Math.atan2(e.jug.x - o.x, e.jug.y - o.y); return; }
    enPueblo(() => {
      const fiesta = this.fiesta(), noche = deNoche() && !fiesta, trabaja = t !== 'libre' && enJornada() && !fiesta, destino = noche ? 'casa' : t === 'negocio' && trabaja && this.abierto() ? 'local' : null;
      if (o.dentro) { // en un edificio: se queda o sale
        if (o.dentro === destino && (destino !== 'casa' || p.casa === 'casa')) { if (destino === 'local' && !sesion.negocio && Q.quedaJornada(p)) { const cada = (JORNADA[1] - JORNADA[0] - 0.5) * 60 * Q.cansancio(p), m = juego.partida.minuto; o.venta ??= m + cada * 0.4; if (o.venta > m + cada) o.venta = m + cada; if (m >= o.venta) { this.vender(o); o.venta = m + cada; } } return; }
        this.salirDe(o); return;
      }
      if (destino === 'local' || (destino === 'casa' && p.casa === 'casa')) { // hacia la puerta
        if (o.faena) this.soltar(o); const [x, y] = puertaDe(destino); if (dist(o, x, y) < 14) { o.dentro = destino; o.ruta = []; o.andando = false; if (e.lugar === destino) this.dentroYa = true; return; } if (!o.ruta.length || o.va !== destino) { o.va = destino; this.ir(o, x, y); if (!o.ruta.length) { [o.x, o.y] = [x, y]; } } this.andar(o, dt); return;
      }
      if (noche) { if (o.faena) this.soltar(o); const [x, y] = this.rincon(o); if (dist(o, x, y) < 8) { o.andando = false; o.ruta = []; o.ang = 0; return; } if (o.va !== 'rincon' || !o.ruta.length) { o.va = 'rincon'; this.ir(o, x, y); if (!o.ruta.length) [o.x, o.y] = [x, y]; } this.andar(o, dt); return; }
      o.va = null; if (trabaja && this.trabajar(o, dt)) return; this.pasear(o, dt);
    });
  }
  /** Devuelve true mientras tenga algo que hacer. */
  trabajar(o, dt) {
    const e = this.e; let f = o.faena;
    if (!f) { if ((o.calma -= dt) > 0) return false; f = this.buscar(o); if (!f?.hacer) { o.calma = 4; o.lejos = null; return false; } if (!this.ir(o, f.x, f.y)) { (o.lejos ??= new Set()).add(f.de); if (o.lejos.size > 12) { o.calma = 20; o.lejos = null; } o.ruta = []; return true; } o.faena = f; f.t = 0; }
    if (f.sigue && !o.ruta.length && f.t === 0 && dist(o, f.de.x, f.de.y) > 46 && !f.de.dentro && (f.vueltas = (f.vueltas || 0) + 1) < 5) { this.ir(o, f.de.x + 18, f.de.y + 6); return true; }
    if (this.andar(o, dt, VEL * (Q.seLeDaBien(o.p) ? 1.25 : 1))) return true;
    const m = f.mira || [f.de.x, f.de.y - 6]; if (Math.hypot(m[0] - o.x, m[1] - o.y) > 5) o.ang = Math.atan2(m[0] - o.x, m[1] - o.y);
    if (f.golpes) { // talar o picar, golpe a golpe
      const c = f.golpes; if (c.oculto) { this.soltar(o); return true; } const n = juego.partida.herramientas, arbol = c.tipo === 'arbol'; if (!f.g) { f.g = { o: c, V: arbol ? TALA : VETAS[c.tipo], arbol, x: o.x, y: o.y, quedan: c.quedan ?? Math.max(2, (arbol ? TALA : VETAS[c.tipo]).golpes - (n > 1 ? 2 : 0)) }; o.cuerpo.empuna(arbol ? 'hacha' : 'pico', n); }
      const antes = f.t; f.t += dt / RITMO / (Q.seLeDaBien(o.p) ? 1.1 : 1.6); o.cuerpo.golpe = f.t % 1; if (antes < IMPACTO && f.t >= IMPACTO && f.g.quedan > 0) { const r = this.manos(o, () => e.recursos.golpe(f.g)); if (r) { Q.apuntar(o.p, r.id, r.n); Q.cansar(o.p); } } if (f.t >= 1) { f.t -= 1; if (f.g.quedan <= 0) { this.soltar(o); o.calma = 1.4; } } return true;
    }
    if (f.t === 0) { if (f.util) o.cuerpo.empuna(f.util, juego.partida.herramientas); if (f.agacha) o.cuerpo.agacha = 1; } f.t += dt; if (f.util) o.cuerpo.golpe = f.t / RITMO % 1; else if (f.agacha) o.cuerpo.agacha = Math.max(o.cuerpo.agacha, 0.5);
    if (f.t >= f.seg) { this.manos(o, () => f.hacer()); this.soltar(o); if (!libre(o.x, o.y)) [o.x, o.y] = cercaLibre(o.x, o.y); } return true;
  }
  pasear(o, dt) {
    if (this.andar(o, dt, VEL * 0.72)) { o.paseo = true; return; } if (o.paseo) { o.paseo = false; if (o.mirar) o.ang = ANGULO[o.mirar]; } if ((o.espera -= dt) > 0) return; o.espera = 12 + Math.random() * 22;
    const libres = PASEOS.filter(s => !this.lista.some(q => q !== o && dist(q, s[0] * C, s[1] * C) < 40) && dist(o, s[0] * C, s[1] * C) > 60), s = elegir(this.fiesta() ? libres.slice(0, 4) : libres); if (s) { o.mirar = s[2]; this.ir(o, s[0] * C, s[1] * C); }
  }
  actualizar(dt) {
    if (!juego.partida) return; if (this.amanece) { this.amanece = false; for (const o of this.lista) { o.venta = null; const h = o.p.hoy; if (h) o.p.ayer = h; } this.colocar(); avisar('jornada'); }
    if (!enPausa()) for (const o of this.lista) this.vivir(o, dt); if (this.dentroYa) { this.dentroYa = false; this.sentar(); } this.pintar(dt);
  }
  pintar(dt = 0) {
    const e = this.e, l = e.lugar, t = e.tiempo, llueve = !l && e.tiempoQueHace.ahora.lluvia > 0.12;
    for (const o of this.lista) {
      const p = o.cuerpo, ver = l ? o.dentro === l && (l !== 'casa' || this.planta(o) === e.sala.planta) : !o.dentro; o.oculto = !ver; p.g.visible = ver; if (!ver) continue; if (o.saluda > 0) o.saluda -= dt; const habla = (e.hablaCon === o && enPausa()) || (o.posa && !o.andando) || o.saluda > 0 ? 0.9 : 0, quieto = !o.andando || enPausa();
      p.x = X3(o.x); p.z = Z3(o.y); p.sentado = !!o.sentado && !!l; p.giro = o.posa && quieto && !p.sentado ? Math.atan2(e.motor.camara.position.x - p.x, e.motor.camara.position.z - p.z) : o.ang; e.subir(p, dt || 1, o.p.tarea === 'conmigo'); p.anda += ((quieto ? 0 : o.p.tarea === 'conmigo' ? 1 : 0.8) - p.anda) * Math.min(1, dt * 10); p.gesto += (habla - p.gesto) * Math.min(1, dt * 6); p.cubre(llueve, o.p.apariencia.colorAccesorio); p.tic(dt, t);
    }
  }
}
