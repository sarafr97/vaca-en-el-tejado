// Las demás personas de la partida en el mundo: van a su casa, trabajan de verdad en su tarea y se puede pasar a llevarlas.
import { CASILLA as C } from '../config.js';
import { EDIFICIOS } from '../datos/mapa.js';
import { AMARRES } from '../datos/zonas.js';
import { COMEDERO } from '../datos/animales.js';
import { MATERIALES, PARCELAS, TALA, VETAS } from '../datos/construir.js';
import { AFICIONES, ASIENTOS as COMODOS } from '../datos/hogar.js';
import { HORA_CASA, JORNADA, PASEOS, TAREAS } from '../datos/equipo.js';
import { juego, sesion, enPausa, personaje } from '../nucleo/estado.js';
import { al, avisar, juntando } from '../nucleo/eventos.js';
import { conManos, cuantos, total } from '../nucleo/inventario.js';
import { contar } from '../nucleo/amistad.js';
import { reunidos } from '../nucleo/fiestas.js';
import { enSilencio } from '../nucleo/sonido.js';
import { elegir } from '../nucleo/util.js';
import * as A from '../nucleo/animales.js';
import * as N from '../nucleo/negocio.js';
import * as O from '../nucleo/obras.js';
import { datosSala, salasDe, sube, tramo } from '../nucleo/casa.js';
import { SALAS } from '../datos/muebles.js';
import * as Q from '../nucleo/equipo.js';
import * as H from '../nucleo/hogar.js';
import { medidas } from '../arte/muebles.js';
import { Persona } from '../tres/gente.js';
import { X3, Z3 } from '../tres/obra.js';
import { senal } from '../arte/senales.js';
import { ANGULO } from './EscenaMundo.js';
import { SUELO_ALTO } from './Obras.js';
import { parcelaEn } from './zonas.js';
import { IX, IY } from './Interior.js';
import { ALTA, PUEBLO, avanzarRutas, conRejilla, buscarRuta, cercaLibre, enPueblo, libre, pedirRuta, rutaCorta } from './rutas.js';

const LEJOS = 640, VEL_VIAJE = 125; // a partir de aquí el camino se busca por tandas, y se va a buen paso
const enIsla = y => y > 71 * C;
const VEL = 74, RITMO = 0.5, IMPACTO = 0.68, LADOS = ['abajo', 'derecha', 'arriba', 'izquierda'], ASIENTOS = ['silla', 'butaca', 'sofa'];
const dist = (a, x, y) => Math.hypot(a.x - x, a.y - y), hora = () => juego.partida.minuto / 60, puertaDe = id => { const b = EDIFICIOS.find(q => q.id === id); return [b.x * C, b.y * C + 10]; };
const deNoche = () => hora() >= HORA_CASA[0] || hora() < HORA_CASA[1], enJornada = () => hora() >= JORNADA[0] && hora() < JORNADA[1];
export class Equipo {
  constructor(escena) {
    this.e = escena; this.lista = [];
    al('equipo', () => this.armar()); al('apariencia', () => this.armar()); al('dia', () => { this.amanece = true; }); al('anochece', () => this.rematar());
    al('tarea', p => { const o = this.lista.find(o => o.p === p); if (!o) return; this.soltar(o); o.espera = 0; o.calma = 0; o.ocioso = false; if (o.dentro === 'local') this.salirDe(o); });
  }
  vaciar() { this.lista.forEach(o => { o.cuerpo.quitar(); this.senalar(o, null); }); this.lista = []; }
  /** Pone en escena a quien falte y quita a quien se lleva ahora. */
  armar() {
    const p = juego.partida; if (!p) return; const yo = personaje(), antes = this.lista;
    this.lista = p.personajes.filter(q => q !== yo).map(q => {
      const clave = JSON.stringify(q.apariencia); let o = antes.find(o => o.p === q);
      if (!o) { o = { p: q, get nombre() { return q.nombre; }, verbo: 'Hablar con', accion: 'companero', persona: true, alto3: 1.5, pesa: 12, alcance: 30, ruta: [], x: q.x, y: q.y, ang: ANGULO[q.dir] || 0, andando: false, dentro: null, faena: null, espera: 0, calma: 0, azar: Math.random() * 9, get zona() { return [this.x - 9, this.y - 6, 18, 8]; } }; o.nuevo = true; }
      if (o.clave !== clave) { const c = new Persona(q.apariencia); if (o.cuerpo) { c.g.rotation.y = c.giro = o.cuerpo.giro; o.cuerpo.quitar(); } else c.g.rotation.y = c.giro = o.ang; o.cuerpo = c; o.clave = clave; this.e.gente.add(c.g); } return o;
    });
    antes.filter(o => !this.lista.includes(o)).forEach(o => { o.cuerpo.quitar(); this.senalar(o, null); });
    for (const o of this.lista) if (o.nuevo) { o.nuevo = false; if (this.e.lugar && this.e.lugar === 'casa' && o.p.casa === 'casa' && !p.personajes.some(q => q !== o.p && q.x === o.x)) o.dentro = 'casa'; [o.x, o.y] = enPueblo(() => cercaLibre(o.x, o.y)); } this.sentar(); this.pintar();
  }
  empezar() { this.vaciar(); this.armar(); this.colocar(); }

  // ---------- Dónde está cada cual ----------
  /** De golpe a su sitio: al cargar y al amanecer. */
  colocar() {
    for (const o of this.lista) {
      this.soltar(o); o.ruta = []; o.dentro = null; o.calma = 0; o.ocioso = false; o.cuerpo.alto = undefined; const t = o.p.tarea, b = o.p.casa, enCasa = this.tocaCasa(o);
      if (t === 'conmigo') this.junto(o); else if (b === 'casa' && enCasa) o.dentro = 'casa'; else if (t === 'negocio' && this.abierto() && !this.fiesta()) o.dentro = 'local';
      else if (enCasa) { enPueblo(() => { [o.x, o.y] = this.rincon(o); this.acomodar(o, this.planear(o)); }); o.cuerpo.giro = o.ang; } else if (enJornada() && !this.fiesta() && this.puesto(o)) { const s = this.puesto(o); [o.x, o.y] = enPueblo(() => cercaLibre(s.x + 20, s.y + 30)); } else { const s = b !== 'casa' ? enPueblo(() => this.rincon(o)) : elegir(PASEOS).slice(0, 2).map(v => v * C); [o.x, o.y] = enPueblo(() => cercaLibre(...s)); }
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
  /** Dónde tiene su huerta o su granja quien trabaja fuera del pueblo: lo suyo que le quede más cerca. Null, si es la del pueblo. */
  puesto(o) {
    const p = o.p; if (!p.sitio || !Q.TIENE_SITIO[p.tarea]) return null; const t = this.e.tiempo, k = `${p.tarea} ${p.sitio}`; if (o.puesto?.k !== k || t > o.puesto.t || t < o.puesto.t - 2) o.puesto = { k, t: t + 2, s: Q.sitioDe(p) }; const s = o.puesto.s; if (!s) return null;
    let d = Infinity, x, y; for (const [a, b] of s.puntos) { const q = dist(o, a * C, b * C); if (q < d) { d = q; x = a * C; y = b * C; } } return { s, x, y, d };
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
    const l = this.e.lugar; if (!l) return; const it = this.e.interior, usado = new Set(), aqui = this.lista.filter(o => o.dentro === l && o.p.tarea !== 'conmigo' && this.planta(o) === (it.planta || 0)); if (!it.piezas) return; this.duermen = H.duerme(hora());
    const sillas = l === 'casa' ? it.piezas.filter(p => ASIENTOS.includes(p.m.id)) : [], centro = (c, f) => [IX + (c + 0.5) * C, IY + (f + 0.5) * C];
    const cogidas = new Set(), pon = (o, p, que) => { const [cx, cy] = it.punto(p), q = this.postura(o, que, { m: p.m, cx, cy }, () => true); if (!q) return false; cogidas.add(p); usado.add(q.pie.join()); o.que = que; [o.x, o.y] = q.sitio; o.ang = q.ang; o.sentado = q.sentado; o.tumbado = q.tumbado; return true; };
    aqui.forEach((o, i) => {
      o.ruta = []; o.andando = false; o.cuerpo.alto = 0; o.sentado = o.tumbado = false; o.que = l === 'casa' ? 'sentar' : null;
      if (l === 'casa') { const de = ids => it.piezas.filter(p => ids.includes(p.m.id) && !(p.m.id !== 'cama' && cogidas.has(p))), gusto = H.aficion(o.p), camas = de(['cama']); if (this.duermen ? camas.length && pon(o, camas[Math.min(camas.length - 1, Q.habitantes('casa').indexOf(o.p))], 'dormir') : this.muebleDe(de, gusto).some(p => pon(o, p, gusto))) return; }
      if (sillas[i] && !cogidas.has(sillas[i])) { cogidas.add(sillas[i]); const { m } = sillas[i]; [o.x, o.y] = it.punto(sillas[i]); o.sentado = true; o.ang = ANGULO[LADOS[m.g || 0]]; return; }
      const mos = N.esLocal(l) && it.piezas.find(p => p.m.id === 'mostrador')?.m; let sitio = null;
      if (mos) { const [w, f] = medidas('mostrador', mos.g), medio = Math.floor(w / 2); for (let c = 0; c < w && !sitio; c++) { const q = centro(mos.x + c, mos.y - 1); if ((c !== medio || !N.tieneMejora('ayudante')) && libre(...q) && !usado.has(q.join())) sitio = q; } for (const c of [-1, w]) { const q = centro(mos.x + c, mos.y); if (!sitio && libre(...q) && !usado.has(q.join())) sitio = q; } }
      if (!sitio) { const { ancho, fondo } = it.tam; for (let n = 0; n < ancho * fondo && !sitio; n++) { const q = centro((n * 3 + 1 + i) % ancho, 1 + Math.floor(n / ancho) % (fondo - 1)); if (libre(...q) && !usado.has(q.join())) sitio = q; } }
      [o.x, o.y] = sitio || cercaLibre(...centro(1, 2)); usado.add([o.x, o.y].join()); o.ang = 0;
    });
  }
  entrar() { for (const o of this.lista) if (o.p.tarea === 'conmigo') this.junto(o); this.sentar(); this.pintar(); }
  salir() { for (const o of this.lista) { if (!o.plan) { o.sentado = o.tumbado = false; o.que = null; } if (o.p.tarea === 'conmigo') { this.junto(o); o.dentro = null; } } this.pintar(); }
  /** Al mover muebles: nadie se queda dentro de un armario. */
  repasar() { this.sentar(); for (const o of this.lista) if (o.dentro && o.dentro === this.e.lugar && o.p.tarea === 'conmigo') [o.x, o.y] = cercaLibre(o.x, o.y); }
  salirDe(o) { if (!o.dentro) return; const id = o.dentro; o.dentro = null; o.sentado = o.tumbado = false; o.que = null; [o.x, o.y] = enPueblo(() => cercaLibre(...(['casa', 'local'].includes(id) ? puertaDe(id) : [this.e.jug.x, this.e.jug.y]))); o.cuerpo.alto = undefined; }

  // ---------- La vida en casa ----------
  /** ¿Debería estar en casa ahora? De noche, siempre; de día, según su costumbre y si ya no tiene faena. */
  tocaCasa(o) { const t = o.p.tarea; if (t === 'conmigo' || this.fiesta()) return false; if (deNoche()) return true; return (t === 'libre' || !enJornada() || !!o.ocioso) && H.horaDeCasa(o.p, hora()); }
  /** Muebles para una afición, el preferido primero. Quien lee se sienta, si hay dónde. */
  muebleDe(de, que) { const A = AFICIONES[que], l = A.usa.flatMap(u => de([u])); return l.length && A.sentada ? [...COMODOS.flatMap(u => de([u])), ...l] : l; }
  /** Cómo se coloca alguien para usar un mueble: dónde se pone de pie, dónde acaba y hacia dónde mira. Nada, si no hay sitio. cx, cy: centro del mueble. vale: si una casilla sirve. */
  postura(o, que, { m, cx, cy }, vale) {
    const g = m.g || 0, a = g * Math.PI / 2, [w, f] = medidas(m.id, 0), sale = [Math.sin(a), Math.cos(a)], lado = [sale[1], -sale[0]], cama = ['cama', 'tumbona'].includes(m.id), sienta = !cama && [...COMODOS, 'piano'].includes(m.id) && m.id !== 'piano', pisa = m.id.startsWith('alfombr'), de = (p, q) => [cx + (sale[0] * p + lado[0] * q) * C, cy + (sale[1] * p + lado[1] * q) * C];
    if (pisa) { const q = [de(0, 0), de(0, 0.7), de(0, -0.7)].find(p => libre(...p) && vale(...p)); return q && { pie: q, sitio: q, ang: 0 }; }
    const n = Q.habitantes(o.p.casa).indexOf(o.p), hueco = cama && w > 1 ? (n % 2 ? 0.43 : -0.43) : 0, lados = [...(cama ? [] : [de(f / 2 + 0.42, 0), de(f / 2 + 0.42, 0.5), de(f / 2 + 0.42, -0.5)]), de(0, Math.sign(hueco || 1) * (w / 2 + 0.45)), de(0, -Math.sign(hueco || 1) * (w / 2 + 0.45)), de(f / 2 + 0.45, 0), de(f / 2 - 0.5, w / 2 + 0.45), de(f / 2 - 0.5, -w / 2 - 0.45), ...(sienta ? [de(-f / 2 - 0.45, 0)] : [])], pie = lados.find(p => libre(...p) && vale(...p)); if (!pie) return null;
    return cama ? { pie, sitio: de(0, hueco), ang: a, tumbado: true } : sienta ? { pie, sitio: de(0, w > 2 ? (n % 2 ? 0.8 : -0.8) : 0), ang: a, sentado: true } : { pie, sitio: pie, ang: Math.atan2(cx - pie[0], cy - pie[1]) };
  }
  /** Decide qué hace en su casa construida, y dónde. Siempre devuelve algo: en el peor caso, estar de pie en su rincón. */
  planear(o) {
    const id = o.p.casa, P = PARCELAS[id], ob = juego.partida.obras[id], vez = this.e.obras.hechas[id]?.vez, duerme = H.duerme(hora()), gusto = H.aficion(o.p), e = O.escalera(id), base = { casa: id, vez, duerme, t: 14 + Math.random() * 14 };
    const pie = e && sube(e), peldano = e && [(P.x + tramo(e)[0][0] - pie[0] + 0.5) * C, (P.y + tramo(e)[0][1] - pie[1] + 0.5) * C], ocupados = this.lista.filter(q => q !== o && q.plan).map(q => q.plan.m), todas = [...ob.muebles.map(m => ({ m })), ...(e ? ob.alta.muebles.map(m => ({ m, alta: true })) : [])].filter(q => q.m.id === 'cama' || !ocupados.includes(q.m)), de = ids => todas.filter(q => ids.includes(q.m.id));
    const llega = ([x, y]) => { if (dist(o, x, y) < 8) return true; const f = buscarRuta(o.x, o.y, x, y).at(-1); const bien = !!f && Math.hypot(f[0] - x, f[1] - y) < 10; if (!bien) { intentos -= 2; fallos++; } return bien; }; let fallos = 0, intentos = o.cerrada === `${id}${vez}` ? 0 : 5; // buscar un camino que no existe cuesta: si no hay por dónde entrar, no se insiste hasta que cambie la casa
    const prueba = (que, l) => { for (const q of l) { if (intentos-- <= 0) return null; const [w, f] = O.medidas(q.m), piso = q.alta ? ob.alta : ob, p = conRejilla(q.alta ? ALTA : PUEBLO, () => this.postura(o, que, { m: q.m, cx: (P.x + q.m.x + w / 2) * C, cy: (P.y + q.m.y + f / 2) * C }, (x, y) => !!piso.suelo[`${Math.floor(x / C - P.x)},${Math.floor(y / C - P.y)}`])); if (!p) continue; const va = q.alta ? peldano : p.pie; if (llega(va)) return { ...base, que, m: q.m, ...p, pie: va, alta: q.alta ? id : null }; } return null; };
    if (duerme) { const camas = de(['cama']), n = Q.habitantes(id).indexOf(o.p); const p = prueba('dormir', [...camas.slice(n % (camas.length || 1)), ...camas]); if (p) return p; if (fallos) o.cerrada = `${id}${vez}`; return { ...base, que: 'estar', pie: this.rincon(o), sitio: this.rincon(o), ang: 0 }; }
    const calle = () => { const p = intentos > 0 && !this.mojado() && this.e.obras.puertaCalle(id); if (!p) return null; const q = [(p.x + (p.d === 'v' ? p.s * 0.8 : 1.6)) * C + P.x * C, (p.y + (p.d === 'v' ? 0.5 : p.s * 0.95)) * C + P.y * C]; return libre(...q) && llega(q) ? { ...base, que: 'puerta', pie: q, sitio: q, ang: p.d === 'v' ? p.s * Math.PI / 2 : p.s > 0 ? 0 : Math.PI } : null; };
    const suerte = Math.random(), ultima = o.ultima, l = [() => prueba(gusto, this.muebleDe(de, gusto)), () => prueba('sentar', de(COMODOS).sort(() => Math.random() - 0.5)), calle]; const orden = ultima !== gusto || suerte < 0.35 ? [0, 1, 2] : suerte < 0.75 ? [1, 2, 0] : [2, 1, 0];
    for (const i of orden) { const p = l[i](); if (p) return p; } if (fallos) o.cerrada = `${id}${vez}`; const r = this.rincon(o); return { ...base, que: gusto === 'bailar' ? 'bailar' : 'estar', pie: r, sitio: r, ang: 0 };
  }
  mojado() { return this.e.tiempoQueHace.ahora.lluvia > 0.12; }
  /** Llega a su sitio: se sienta, se tumba o se queda de pie, y si toca, aparece arriba. */
  acomodar(o, p) { o.plan = p; p.ya = true; o.que = o.ultima = p.que; [o.x, o.y] = p.sitio; o.ang = p.ang; o.sentado = !!p.sentado; o.tumbado = !!p.tumbado; o.planta = p.alta || null; o.ruta = []; o.andando = false; o.cuerpo.alto = undefined; }
  /** Deja lo que hacía en casa y vuelve a estar de pie, en un sitio desde el que se puede andar. */
  levantar(o) { this.olvidar(o); const p = o.plan; if (!p) return; o.plan = o.que = o.planta = null; o.sentado = o.tumbado = false; if (p.ya) { [o.x, o.y] = enPueblo(() => cercaLibre(...p.pie)); o.cuerpo.alto = undefined; } o.ruta = []; }
  /** Un instante de vida en una casa construida. */
  enCasa(o, dt) {
    if (o.faena) this.soltar(o); let p = o.plan; if (p && (p.casa !== o.p.casa || p.vez !== this.e.obras.hechas[p.casa]?.vez || p.duerme !== H.duerme(hora()) || p.que === 'puerta' && this.mojado())) { this.levantar(o); p = null; }
    if (!p) { p = o.plan = this.planear(o); if (dist(o, ...p.pie) > 8) this.ir(o, ...p.pie); if (o.viaje) return; }
    if (!p.ya) { if (o.ruta.length) { this.andar(o, dt); return; } this.acomodar(o, p); return; }
    o.andando = false; if (p.que === 'bailar') o.ang = p.ang + Math.sin(this.e.tiempo * 1.7) * 1.1; else if (p.que === 'cocinar' || p.que === 'plantas') o.cuerpo.agacha = Math.max(o.cuerpo.agacha, 0.18 + Math.sin(this.e.tiempo * 2.4) * 0.14); if (!p.duerme && (p.t -= dt) < 0) this.levantar(o);
  }
  /** Qué está haciendo en su casa, o null si no está en ella. */
  enSuCasa(p) { const o = this.lista.find(o => o.p === p); if (!o || (o.dentro !== 'casa' && !o.plan && !(p.casa !== 'casa' && !o.dentro && this.tocaCasa(o)))) return null; if (o.dentro !== 'casa' && !o.plan?.ya) return { que: 'estar', hace: parcelaEn(o.x, o.y) === p.casa ? 'en casa' : 'yendo a casa', frases: H.actividad('estar').frases }; const que = o.que || (H.duerme(hora()) ? 'dormir' : 'estar'); return { ...H.actividad(que), que }; }
  /** Lo que flota encima de alguien según lo que hace; sin nada, lo quita. */
  senalar(o, que) { if (o.flota === que) return; o.flota = que; if (o.globito) { o.globito.removeFromParent(); o.globito.material.dispose(); o.globito = null; } if (que) { o.globito = senal(que); this.e.senales.add(o.globito); } }

  // ---------- Pasar a llevar a otra persona ----------
  cambiar(i) {
    const p = juego.partida, e = this.e, q = p.personajes[i]; if (!q || i === p.activo) return false; const o = this.lista.find(o => o.p === q), era = personaje(), lugar = e.lugar, dentro = o.dentro, piso = this.planta(o), sienta = o.sentado || o.tumbado; if (o.plan) this.levantar(o); const x = o.x, y = o.y, dir = sienta ? 'abajo' : null;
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
      const suyo = this.puesto(o)?.s.id || null, tierra = e.huerta.todas.filter(c => (c.zonaMapa === undefined ? (c.zonaMapa = Q.zonaDe(c.px / C, c.py / C)) : c.zonaMapa) === suyo), h = tierra.map(c => c.datos), l = tierra.filter(c => Q.faenaHuerta(c.datos) && vale(c)), orden = { recoger: 0, regar: 1, plantar: 2 }, n = Math.min(...l.map(c => orden[Q.faenaHuerta(c.datos)])), c = cerca(l.filter(c => orden[Q.faenaHuerta(c.datos)] === n));
      if (!c) return h.some(q => q.a && !q.c) ? { falta: 'Le faltan semillas de temporada' } : h.some(q => q.a) ? null : { falta: 'No hay tierra preparada en la huerta' };
      return { de: c, x: c.x, y: c.y + 4, seg, agacha: true, hacer: (sinVer) => { const que = Q.faenaHuerta(c.datos); if (!que) return; const s = Q.semillaAyuda(), sale = e.huerta.usar(c, { que, semilla: s, sinVer }); Q.apuntar(p, que); if (que === 'recoger' && sale) contar('recoger'); } };
    }
    if (t === 'animales') {
      const g = juego.partida.granja.animales; if (!g.length) return { falta: 'Todavía no tienes animales en la granja' }; const M = e.animales, suyo = this.puesto(o)?.s, suyos = suyo && (a => suyo.casas.includes(A.casaDe(a))), hambre = A.conHambre().filter(a => !suyos || suyos(a)).length;
      if (suyo) { // en una granja de fuera cuida solo de los de allí
        if (!g.some(suyos)) return { falta: 'Todavía no hay animales en esa granja' }; const c = M.casas.find(c => suyo.casas.includes(c.e) && A.deEdificio(c.e).some(a => a.tipo !== 'abejas')), [x, y] = c?.puerta || [];
        if (hambre && c && cuantos('pienso') && vale(c)) return { de: c, x, y, seg, hacer: () => { const l = A.alimentar(suyo.casas); M.comer(l); if (l.length) Q.apuntar(p, 'comida', l.length); } };
        const l = [...M.ganado, ...M.colmenas].filter(q => suyos(q.a) && A.toca(q.a)[0] !== 'ficha' && vale(q)), q = cerca(l); return q ? this.atender(o, q, seg) : hambre && !cuantos('pienso') ? { falta: 'Falta pienso en la mochila' } : null;
      }
      if (hambre && cuantos('pienso')) return { de: M.comedero, x: COMEDERO.x * C, y: COMEDERO.y * C + 14, seg, hacer: () => { const l = A.alimentar(); M.comer(l); if (l.length) Q.apuntar(p, 'comida', l.length); } };
      if (A.comen().some(a => !A.fuera(a)) && !A.pradoAbierto() && hora() < 20) return { de: M.puerta, x: M.puerta.x, y: M.puerta.y - 14, seg, hacer: () => M.usar(M.puerta) };
      const l = [...M.ganado, ...M.colmenas].filter(q => A.toca(q.a)[0] !== 'ficha' && vale(q) && q.x > 0 && q.y > 0 && q.x < 59 * C && q.y < 43 * C), q = cerca(l); if (q) return this.atender(o, q, seg);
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
  atender(o, q, seg) { return { de: q, sigue: true, x: q.x + 20, y: q.y + 8, seg, hacer: () => { const [que] = A.toca(q.a); if (que === 'ficha') return; const n = que === 'coger' ? q.a.listo : 1; this.e.animales.cuidar(q.a, que); Q.apuntar(o.p, que === 'coger' ? 'producto' : 'mimar', n); } }; }
  /** Por qué no trabaja, o qué está haciendo, en una frase. */
  estado(p) {
    const T = TAREAS[p.tarea], o = this.lista.find(o => o.p === p), casa = this.enSuCasa(p); if (casa && (p.tarea === 'libre' || !enJornada())) return casa.hace === 'en casa' ? 'Está en casa' : casa.hace === 'yendo a casa' ? 'Va de camino a casa' : `Está en casa, ${casa.hace}`; if (['libre', 'conmigo'].includes(p.tarea)) return T.hace; if (p.tarea === 'negocio' && !juego.partida.negocio.tipo) return 'Antes tienes que montar tu negocio en el local'; if (p.tarea === 'negocio' && !N.enLocal('local', N.ofrecibles).length) return 'No hay nada en la carta que se pueda preparar';
    if (!Q.quedaJornada(p)) return 'Por hoy ha terminado'; const f = o && p.tarea !== 'negocio' && enPueblo(() => this.buscar(o)); if (o) o.puesto = null; if (f?.falta) return f.falta; const s = o && this.puesto(o); if (s && enJornada()) { const n = s.s.nombre.toLowerCase().replace('valde', 'Valde'); if (o.sinPaso) return `No encuentra por dónde pasar en la ${n}. ¿Tiene cancela la valla?`; if (f) return `${s.d > 260 ? 'Va de camino a' : 'Está en'} la ${n}`; } if (p.tarea !== 'negocio' && o && !f) return 'Por ahora está todo hecho'; return enJornada() ? T.hace : s ? `Irá a la ${s.s.nombre.toLowerCase().replace('valde', 'Valde')} desde las ocho` : `${T.hace}, desde las ocho`;
  }
  soltar(o) { this.levantar(o); if (o.faena?.util || o.faena?.golpes) o.cuerpo.empuna(null); o.cuerpo.golpe = 0; o.faena = null; o.ruta = []; o.lejos = null; o.rumbo = null; o.sinPaso = false; }
  manos(o, f) { const lejos = !!this.e.lugar || dist(o, this.e.jug.x, this.e.jug.y) > 330, g = () => conManos(o.p, f); return lejos ? enSilencio(g) : g(); }
  /** Al dormir: lo que quedaba de la tarea se da por hecho. */
  rematar() {
    if (!this.lista.length || !juego.partida) return; const queda = Math.max(0, Math.min(1, (JORNADA[1] - hora()) / (JORNADA[1] - JORNADA[0])));
    juntando(() => enPueblo(() => { for (const o of this.lista) { const t = o.p.tarea; if (t === 'libre' || t === 'conmigo') continue; this.soltar(o); const tope = Q.deHoy(o.p).gasto + queda + 0.001;
      for (let i = 0; i < 90; i++) { if (TAREAS[t].tope && Q.deHoy(o.p).gasto + Q.cansancio(o.p) > tope) break; if (t === 'negocio') { if (!Q.quedaJornada(o.p) || !this.vender(o)) break; continue; } const f = this.buscar(o); if (!f?.hacer) break; enSilencio(() => conManos(o.p, () => f.hacer(true))); } } })); this.e.huerta.pintar();
  }
  vender(o) { const n = this.manos(o, () => N.enLocal('local', N.ventaTranquila)); if (!n) return false; Q.apuntar(o.p, 'venta'); Q.apuntar(o.p, 'monedas', n); Q.cansar(o.p); return true; }

  // ---------- Cada instante ----------
  /** Va a un sitio. Si está lejos o cuesta dar con el camino, lo piensa un momento (`o.viaje`) en vez de parar el juego. Devuelve si, que se sepa, puede llegar. */
  ir(o, x, y) {
    this.olvidar(o); o.ruta = []; const corta = dist(o, x, y) < LEJOS && enIsla(o.y) === enIsla(y) && rutaCorta(o.x, o.y, x, y); if (!corta) { this.pedir(o, x, y); return true; } o.ruta = corta; const f = o.ruta.at(-1); return !!f && Math.hypot(f[0] - x, f[1] - y) < 26 || dist(o, x, y) < 26; }
  /** A la isla se va, y de ella se vuelve, en barca: andando hasta el muelle y desde el otro. */
  pedir(o, x, y) { const sale = enIsla(o.y), barca = sale !== enIsla(y) && [AMARRES[sale ? 'isla' : 'playa'], AMARRES[sale ? 'playa' : 'isla']].map(m => m.pie.map(v => v * C)), v = o.viaje = { x0: o.x, y0: o.y, x, y, barca }; v.tramos = barca ? [pedirRuta(o.x, o.y, ...barca[0]), pedirRuta(...barca[1], x, y)] : [pedirRuta(o.x, o.y, x, y)]; }
  olvidar(o) { if (o.viaje) { o.viaje.tramos.forEach(t => { t.cancelado = true; }); o.viaje = null; } }
  /** Está pensando por dónde ir. Devuelve true mientras no lo sepa. */
  pensar(o) {
    const v = o.viaje; if (!v) return false; o.andando = false; if (v.x0 !== o.x || v.y0 !== o.y) { this.ir(o, v.x, v.y); return true; } if (!v.tramos.every(t => t.listo)) return true;
    o.viaje = null; const [a, b] = v.tramos; o.ruta = v.barca ? [...a.ruta, [...v.barca[1], true], ...b.ruta] : a.ruta; const f = o.ruta.at(-1) || [o.x, o.y], llega = Math.hypot(f[0] - v.x, f[1] - v.y) < 26;
    if (!llega && o.faena) { (o.lejos ??= new Set()).add(o.faena.de); o.faena = null; o.ruta = []; } else if (!llega && dist(o, ...f) < 26) { [o.x, o.y] = cercaLibre(v.x, v.y); o.ruta = []; } return true; // no hay forma de pasar: aparece allí, como al volver a casa
  }
  /** Lleva a alguien hasta cerca de un sitio que está lejos. Devuelve true mientras va. */
  acercar(o, x, y, r, rumbo, dt) {
    if (dist(o, x, y) <= r) { if (o.rumbo) { o.rumbo = null; o.ruta = []; } return false; } if (o.rumbo !== rumbo || !o.ruta.length) { o.rumbo = rumbo; this.ir(o, x, y); if (o.viaje) return true; if (!o.ruta.length) { [o.x, o.y] = cercaLibre(x, y); return true; } }
    this.andar(o, dt, VEL_VIAJE); return true;
  }
  andar(o, dt, vel = VEL) {
    o.andando = false; if (!o.ruta.length) return false; const [x, y, salta] = o.ruta[0], q = salta ? 0 : dist(o, x, y), paso = vel * dt;
    if (q <= paso) { [o.x, o.y] = [x, y]; o.ruta.shift(); } else { o.x += (x - o.x) / q * paso; o.y += (y - o.y) / q * paso; o.ang = Math.atan2(x - o.x, y - o.y); } o.andando = true; return true;
  }
  seguir(o, dt) {
    const j = this.e.jug, d = dist(o, j.x, j.y), i = this.lista.indexOf(o), cerca = 40 + i * 14; if (d > 700) { this.junto(o); return; }
    if (d > cerca + 14 && (o.calma -= dt) < 0) { o.calma = 0.35; const r = buscarRuta(o.x, o.y, j.x, j.y); o.ruta = r; } if (d < cerca) o.ruta = []; if (!this.andar(o, dt, d > 130 ? 200 : 122) && d < 90) o.ang = Math.atan2(j.x - o.x, j.y - o.y);
  }
  vivir(o, dt) {
    const e = this.e, p = o.p, t = p.tarea; if (t === 'conmigo') { if (o.dentro !== e.lugar) this.junto(o); e.enPlanta(() => this.seguir(o, dt)); return; }
    if (e.objetivo === o) { o.andando = false; if (!o.sentado && !o.tumbado) o.ang = Math.atan2(e.jug.x - o.x, e.jug.y - o.y); return; }
    enPueblo(() => {
      if (!o.dentro && this.pensar(o)) return;
      const fiesta = this.fiesta(), noche = this.tocaCasa(o), trabaja = t !== 'libre' && enJornada() && !fiesta, destino = noche ? 'casa' : t === 'negocio' && trabaja && this.abierto() ? 'local' : null;
      if (o.plan && (!noche || p.casa === 'casa')) this.levantar(o); if (noche && trabaja && (o.mira = (o.mira || 0) - dt) < 0) { o.mira = 9; if (this.buscar(o)?.hacer) { o.ocioso = false; o.calma = 0; return; } } // si le sale faena, vuelve al tajo
      if (o.dentro) { // en un edificio: se queda o sale
        if (o.dentro === destino && (destino !== 'casa' || p.casa === 'casa')) { if (destino === 'local' && !sesion.negocio && Q.quedaJornada(p)) { const cada = (JORNADA[1] - JORNADA[0] - 0.5) * 60 * Q.cansancio(p), m = juego.partida.minuto; o.venta ??= m + cada * 0.4; if (o.venta > m + cada) o.venta = m + cada; if (m >= o.venta) { this.vender(o); o.venta = m + cada; } } return; }
        this.salirDe(o); return;
      }
      if (destino === 'local' || (destino === 'casa' && p.casa === 'casa')) { // hacia la puerta
        if (o.faena) this.soltar(o); const [x, y] = puertaDe(destino); if (dist(o, x, y) < 14) { o.dentro = destino; o.ruta = []; o.andando = false; if (e.lugar === destino) this.dentroYa = true; return; } if (!o.ruta.length || o.va !== destino) { o.va = destino; this.ir(o, x, y); if (o.viaje) return; if (!o.ruta.length) { [o.x, o.y] = [x, y]; } } this.andar(o, dt, dist(o, x, y) > LEJOS ? VEL_VIAJE : VEL); return;
      }
      if (noche) { if (!o.plan) { const [x, y] = this.rincon(o); if (dist(o, x, y) > (o.rumbo === 'hogar' ? 200 : LEJOS)) { if (o.faena) this.soltar(o); this.acercar(o, x, y, 200, 'hogar', dt); return; } if (o.rumbo) { o.rumbo = null; o.ruta = []; } } this.enCasa(o, dt); return; }
      o.va = null; if (trabaja && !o.faena) { const s = this.puesto(o); if (s && this.acercar(o, s.x, s.y, o.rumbo === 'puesto' ? 130 : 420, 'puesto', dt)) return; } if (trabaja && this.trabajar(o, dt)) return; this.pasear(o, dt);
    });
  }
  /** Devuelve true mientras tenga algo que hacer. */
  trabajar(o, dt) {
    const e = this.e; let f = o.faena;
    if (!f) { if ((o.calma -= dt) > 0) return false; f = this.buscar(o); o.ocioso = !f?.hacer; if (o.ocioso) { o.sinPaso = !!o.lejos?.size; o.calma = o.sinPaso ? 20 : 4; o.lejos = null; return false; } if (!this.ir(o, f.x, f.y)) { (o.lejos ??= new Set()).add(f.de); if (o.lejos.size > 12) { o.sinPaso = true; o.calma = 20; o.lejos = null; } o.ruta = []; return true; } o.faena = f; f.t = 0; if (o.viaje) return true; }
    if (f.sigue && !o.ruta.length && f.t === 0 && dist(o, f.de.x, f.de.y) > 46 && !f.de.dentro && (f.vueltas = (f.vueltas || 0) + 1) < 5) { this.ir(o, f.de.x + 18, f.de.y + 6); return true; }
    if (this.andar(o, dt, o.ruta.length && dist(o, f.x, f.y) > LEJOS ? VEL_VIAJE : VEL * (Q.seLeDaBien(o.p) ? 1.25 : 1))) return true;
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
    const s0 = enJornada() && !this.fiesta() && this.puesto(o); if (s0) { const a = Math.random() * 6.3, r = 40 + Math.random() * 70, [x, y] = cercaLibre(s0.x + Math.cos(a) * r, s0.y + Math.sin(a) * r); o.mirar = null; this.ir(o, x, y); return; } // sin faena, se queda por su huerta o su granja
    const libres = PASEOS.filter(s => !this.lista.some(q => q !== o && dist(q, s[0] * C, s[1] * C) < 40) && dist(o, s[0] * C, s[1] * C) > 60), s = elegir(this.fiesta() ? libres.slice(0, 4) : libres); if (s) { o.mirar = s[2]; this.ir(o, s[0] * C, s[1] * C); }
  }
  actualizar(dt) {
    if (!juego.partida) return; if (this.amanece) { this.amanece = false; for (const o of this.lista) { o.venta = null; const h = o.p.hoy; if (h) o.p.ayer = h; } this.colocar(); avisar('jornada'); }
    if (!enPausa()) avanzarRutas(); if (!enPausa()) for (const o of this.lista) this.vivir(o, dt); if (this.dentroYa || this.e.lugar === 'casa' && this.duermen !== H.duerme(hora())) { this.dentroYa = false; this.sentar(); } this.saludar(); this.pintar(dt);
  }
  /** Al entrar en su casa, quien esté despierto te saluda. */
  saludar() { const id = this.e.obras.aqui && O.baja(this.e.obras.aqui); for (const o of this.lista) { const a = !!id && o.p.casa === id && !!o.plan?.ya; if (a && !o.visita && !o.tumbado) o.saluda = 1.8; o.visita = a; } }
  pintar(dt = 0) {
    const e = this.e, l = e.lugar, t = e.tiempo, llueve = !l && e.tiempoQueHace.ahora.lluvia > 0.12;
    for (const o of this.lista) {
      const p = o.cuerpo, ver = l ? o.dentro === l && (l !== 'casa' || this.planta(o) === e.sala.planta) : !o.dentro && (!o.planta || e.obras.arriba === o.planta); o.oculto = !ver; p.g.visible = ver; const flota = !(l ? ver : !o.dentro) || e.panel || o.andando ? null : H.actividad(o.que)?.senal || null; this.senalar(o, flota); if (flota) { const q = o.globito.userData.alto * (1 + Math.sin(t * 2 + o.azar) * 0.06), alza = (o.planta && !l ? SUELO_ALTO : 0) + (o.tumbado ? 1.35 : 1.62) + Math.sin(t * 1.6 + o.azar) * 0.05; o.globito.position.set(X3(o.x), alza, Z3(o.y)); o.globito.scale.set(q * o.globito.material.map.image.width / o.globito.material.map.image.height, q, 1); } if (!ver) continue; if (o.saluda > 0) o.saluda -= dt; const habla = (e.hablaCon === o && enPausa()) || (o.posa && !o.andando) || o.saluda > 0 ? 0.9 : 0, quieto = !o.andando || enPausa();
      p.x = X3(o.x); p.z = Z3(o.y); p.sentado = !!o.sentado; p.tumbado = !!o.tumbado; p.giro = o.posa && quieto && !p.sentado && !p.tumbado ? Math.atan2(e.motor.camara.position.x - p.x, e.motor.camara.position.z - p.z) : o.ang; e.subir(p, dt || 1, o.p.tarea === 'conmigo'); if (o.planta && !l) p.alto = SUELO_ALTO; p.anda += ((quieto ? 0 : o.p.tarea === 'conmigo' ? 1 : 0.8) - p.anda) * Math.min(1, dt * 10); p.gesto += (habla - p.gesto) * Math.min(1, dt * 6); p.cubre(llueve, o.p.apariencia.colorAccesorio); p.tic(dt, t);
    }
  }
}
