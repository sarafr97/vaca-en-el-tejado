// Clientes del local: entran, buscan sitio, piden, disfrutan y se van contentos.
// Pueden esperar todo lo que haga falta. Si se cierra, se despiden y ya volverán.
import { CASILLA as T } from '../config.js';
import * as A from '../datos/apariencia.js';
import { aspectoDe } from '../nucleo/ropa.js';
import { VISITANTES, LIA, CON_MESAS } from '../datos/negocio.js';
import { VECINOS } from '../datos/vecinos.js';
import { juego, sesion, enPausa, llegado, vecinosAqui } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import * as N from '../nucleo/negocio.js';
import { prisaClientes } from '../nucleo/animales.js';
import { apuntar, seLeDaBien } from '../nucleo/equipo.js';
import { conManos } from '../nucleo/inventario.js';
import { suena } from '../nucleo/sonido.js';
import { elegir, azarCon } from '../nucleo/util.js';
import { sprite } from '../arte/alimentos.js';
import { caja, forma, elipse } from '../arte/lienzo.js';
import { Persona } from '../tres/gente.js';
import { X3, Z3, cartelito } from '../tres/obra.js';
import { medidas } from '../arte/muebles.js';
import { buscarRuta, libre } from './rutas.js';
import { IX, IY } from './Interior.js';
import { ANGULO } from './EscenaMundo.js';
import { cromo } from './Huerta.js';

const VEL = 62, ASIENTOS = { silla: 1, butaca: 1, sofa: 2 }, DIR = ['abajo', 'derecha', 'arriba', 'izquierda'];
/** Aspecto inventado, siempre el mismo para cada visitante. */
export function aspecto(i) { const a = azarCon(i * 97 + 13), de = l => elegir(l, a), id = l => de(l).id; return { piel: de(A.PIELES), peinado: id(A.PEINADOS), pelo: de(A.COLORES_PELO), ropa: id(A.ROPAS), colorRopa: de(A.COLORES_ROPA), sombrero: a() < 0.6 ? 'nada' : id(A.SOMBREROS), detalle: a() < 0.55 ? 'nada' : id(A.DETALLES), colorAccesorio: de(A.COLORES_ROPA) }; }

export class Clientes {
  constructor(escena) {
    this.e = escena; this.lista = []; this.proximo = 0; this.lia = null;
    al('lugar', l => { if (!N.esLocal(l)) this.cerrar(); });
  }
  get esperando() { return this.lista.filter(o => o.fase0 === 'espera'); }
  /** Sitios donde ponerse: asientos en la cafetería y el frente del mostrador en todos (con globos a dos alturas). */
  buscarSitios() {
    const it = this.e.interior, s = it.salida, x0 = IX + (s.x + 0.5) * T, y0 = IY + (s.y + 0.5) * T, llega = (x, y) => libre(x, y) && buscarRuta(x0, y0, x, y).at(-1)?.every((v, i) => Math.abs(v - [x, y][i]) < 6), centro = (c, f) => [IX + (c + 0.5) * T, IY + (f + 0.5) * T], esSalida = (c, f) => c === s.x && f >= s.y - 1;
    const sitios = [], usado = new Set(), pon = o => { const k = `${o.pie[0]},${o.pie[1]}`; if (!o.asiento) { if (usado.has(k)) return; usado.add(k); } sitios.push({ ...o, libre: true }); };
    if (CON_MESAS.includes(N.negocio().tipo)) for (const { m } of it.piezas) if (ASIENTOS[m.id]) {
      const [w, f] = medidas(m.id, m.g); for (let i = 0; i < ASIENTOS[m.id]; i++) { const c = m.x + (w > 1 ? i * (w - 1) : 0), r = m.y + (f > 1 ? i * (f - 1) : 0), lado = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => centro(c + a, r + b)).find(q => llega(...q)); if (!lado) continue; const [x, y] = centro(c, r); pon({ pie: lado, asiento: [x, y], dir: DIR[m.g] }); }
    }
    const mos = it.piezas.find(p => p.m.id === 'mostrador')?.m; if (!mos) return null; const [w, f] = medidas('mostrador', mos.g), cand = [];
    for (let i = 0; i < w; i++) cand.push([mos.x + i, mos.y + f, 'arriba']); for (let i = 0; i < f; i++) cand.push([mos.x + w, mos.y + i, 'izquierda'], [mos.x - 1, mos.y + i, 'derecha']); for (let i = 0; i < w; i++) cand.push([mos.x + i, mos.y - 1, 'abajo']); for (let i = 0; i < w; i++) cand.push([mos.x + i, mos.y + f + 1, 'arriba']);
    let n = 0; for (const [c, r, dir] of cand) { if (n >= 5) break; const q = centro(c, r); if (esSalida(c, r) || !llega(...q)) continue; pon({ pie: q, dir, alza: n % 2 ? 0.62 : 0 }); n++; }
    this.mirador = it.piezas.filter(p => ['cubos', 'expositor', 'estanteria', 'pizarra', 'vitrina', 'juguetes', 'cacharros', 'frascos'].includes(p.m.id)).map(p => { const [w, f] = medidas(p.m.id, p.m.g); return centro(p.m.x + Math.floor(w / 2), p.m.y + f); }).filter(q => llega(...q));
    this.puesto = [[mos.x + Math.floor(w / 2), mos.y - 1], [mos.x - 1, mos.y], [mos.x + w, mos.y]].map(q => centro(...q)).find(q => libre(...q)) || null;
    return sitios;
  }
  /** Abre. Devuelve un aviso si no se puede. */
  abrir() {
    if (!N.enHorario()) return 'La gente viene de 8 de la mañana a 9 de la noche.'; this.sitios = this.buscarSitios(); if (!this.sitios) return 'Coloca un mostrador en el local para poder abrir.'; if (!this.sitios.length) return 'No queda paso entre la puerta y el mostrador. Mueve algún mueble.'; if (!N.ofrecibles().length && !N.deMochila().length) return 'Tu carta está vacía. Marca algo que ofrecer.';
    this.ultimo = null; this.proximo = 1.2; this.hoyAntes = { ...N.hoy() }; sesion.negocio = { clientes: 0, ganado: 0 }; if (N.tieneMejora('ayudante') && this.puesto) this.traerLia(); suena('campanilla'); avisar('negocio'); return null;
  }
  traerLia() { const [x, y] = this.puesto, o = this.crear(LIA, x, y); o.ang = 0; o.tarda = 14; this.lia = o; }
  crear(ap, x, y, escala = 1) { const p = new Persona(ap, escala); p.alto = 0; p.g.rotation.y = Math.PI; this.e.gente.add(p.g); return { x, y, escala, ang: Math.PI, andando: false, azar: Math.random() * 9, cuerpo: p }; }
  quitar(o) { o.cuerpo.quitar(); o.globo?.removeFromParent(); o.cosa?.removeFromParent(); if (o.sitio) o.sitio.libre = true; this.lista = this.lista.filter(q => q !== o); }
  /** Cierra ya, con despedida. Avisa con el resumen si hubo negocio. */
  cerrar() { const s = sesion.negocio; if (!s) return; sesion.negocio = null; [...this.lista].forEach(o => this.quitar(o)); if (this.lia) { this.lia.cuerpo.quitar(); this.lia = null; } avisar('negocio'); avisar('cierre', s); }

  entrar() {
    const libres = this.sitios.filter(s => s.libre); if (!libres.length || this.lista.length >= 3 + N.nivelFama()) return; const sentados = libres.filter(s => s.asiento), sitio = elegir(sentados.length && Math.random() < 0.85 ? sentados : libres);
    const h = juego.partida.minuto / 60, dentro = new Set(this.lista.map(o => o.vecino)), aqui = vecinosAqui(), van = aqui.filter(k => juego.partida.vecinos[k].visto && !N.hoy().vecinos.includes(k) && !dentro.has(k) && h > 9 && h < 20.5), vecino = van.length && Math.random() < 0.3 + (aqui.length - 5) * 0.04 ? elegir(van) : null;
    let i; do { i = Math.floor(Math.random() * VISITANTES.length); } while (!vecino && (dentro.has(`v${i}`) || Object.keys(VECINOS).some(k => VECINOS[k].nombre === VISITANTES[i] && llegado(k)))); const cosa = N.pedido(vecino, null); if (!cosa) return;
    const ap = vecino ? aspectoDe(vecino) : aspecto(i);
    const s = this.e.interior.salida, x = IX + (s.x + 0.5) * T, y = IY + (s.y + 0.6) * T, escala = vecino ? VECINOS[vecino].escala : 1, o = Object.assign(this.crear(ap, x, y, escala), { cliente: true, vecino: vecino || `v${i}`, esVecino: vecino, nombre: vecino ? VECINOS[vecino].nombre : VISITANTES[i], apariencia: ap, cosa0: cosa, sitio, accion: 'cliente', verbo: 'Atender', persona: true, alto3: 1.5 * escala + 0.62, fase0: 'entra', espera: 0, alcance: 46 });
    Object.defineProperty(o, 'zona', { get() { return [this.x - 10, this.y - 8, 20, 12]; } }); sitio.libre = false; const m = !sitio.asiento && this.mirador.length && Math.random() < 0.6 ? elegir(this.mirador) : null; if (m) { o.fase0 = 'curiosea'; o.espera = 1.5 + Math.random() * 1.5; }
    o.ruta = buscarRuta(x, y, ...(m || sitio.pie)); this.lista.push(o); suena('campanilla');
  }
  globo(o, clave, pinta) { const k = `gl_${clave}`; const g = cartelito(k, 48, 52, c => { c.globalAlpha = 0.25; elipse(c, 24, 26, 22, 21, '#5a3350'); c.globalAlpha = 1; caja(c, 2, 1, 44, 41, 14, '#fffaf2'); forma(c, '#fffaf2', c => { c.moveTo(17, 40); c.lineTo(31, 40); c.lineTo(24, 50); }); pinta(c); }, 0.72); o.globo?.removeFromParent(); o.globo = g; this.e.senales.add(g); }
  pedir(o) { o.fase0 = 'espera'; o.espera = 0; this.globo(o, o.cosa0, c => c.drawImage(sprite(N.dibujoCosa(o.cosa0), 160), 4, 2, 40, 40)); }
  cambiar(o, cosa) { o.cosa0 = cosa; this.pedir(o); }
  /** Tras cobrar: lo disfruta sentado o se lo lleva. */
  servido(o, estrellas) {
    o.fase0 = 'disfruta'; o.espera = o.sitio.asiento ? 9 + Math.random() * 5 : 1.6; this.globo(o, `cara${estrellas}`, c => { for (let i = 0; i < estrellas; i++) { const x = 24 + (i - (estrellas - 1) / 2) * 12.6; forma(c, '#e8607c', c => { c.moveTo(x, 30); c.bezierCurveTo(x - 11, 21, x - 6, 13, x, 18.6); c.bezierCurveTo(x + 6, 13, x + 11, 21, x, 30); }); } });
    o.cosa?.removeFromParent(); o.cosa = cromo(N.dibujoCosa(o.cosa0), 0.42); o.cosa.material.depthTest = true; this.e.senales.add(o.cosa);
  }
  anda(o, dt) {
    if (!o.ruta?.length) { o.andando = false; return false; } const [x, y] = o.ruta[0], q = Math.hypot(x - o.x, y - o.y), paso = VEL * o.escala * dt;
    if (q <= paso) { [o.x, o.y] = [x, y]; o.ruta.shift(); } else { o.x += (x - o.x) / q * paso; o.y += (y - o.y) / q * paso; o.ang = Math.atan2(x - o.x, y - o.y); } o.andando = true; return true;
  }
  vivir(o, dt) {
    if (this.anda(o, dt)) return;
    if (o.fase0 === 'curiosea') { o.ang = Math.PI; if ((o.espera -= dt) < 0) { o.fase0 = 'entra'; o.ruta = buscarRuta(o.x, o.y, ...o.sitio.pie); } }
    else if (o.fase0 === 'entra') { if (o.sitio.asiento) { [o.x, o.y] = o.sitio.asiento; o.sentado = true; } o.ang = ANGULO[o.sitio.dir]; this.pedir(o); }
    else if (o.fase0 === 'espera') o.espera += dt;
    else if (o.fase0 === 'disfruta') { if ((o.espera -= dt) < 0) { if (o.sentado) { [o.x, o.y] = o.sitio.pie; o.sentado = false; } o.sitio.libre = true; o.sitio = null; o.globo?.removeFromParent(); o.globo = null; if (o.cosa && !CON_MESAS.includes(N.negocio().tipo)) o.lleva = true; else { o.cosa?.removeFromParent(); o.cosa = null; } o.fase0 = 'sale'; const s = this.e.interior.salida; o.ruta = buscarRuta(o.x, o.y, IX + (s.x + 0.5) * T, IY + (s.y + 0.7) * T); } }
    else if (o.fase0 === 'sale') { suena('puerta'); this.quitar(o); }
  }
  actualizar(dt) {
    if (!sesion.negocio) return; if (!enPausa()) {
      if (N.enHorario()) { if ((this.proximo -= dt) < 0) { this.entrar(); this.proximo = Math.max(3.5, 10 - N.nivelFama() * 0.9 - (N.tieneMejora('cartel') ? 2.5 : 0)) * (0.7 + Math.random() * 0.7) * prisaClientes() * (1 - (vecinosAqui().length - 5) * 0.05); } }
      else if (!this.lista.length) { this.cerrar(); return; } else if (!this.avisado) { this.avisado = true; avisar('ultimos'); }
      if (N.enHorario()) this.avisado = false;
      for (const o of [...this.lista]) this.vivir(o, dt);
      for (const q of this.e.equipo.lista) if (q.dentro === this.e.lugar && q.p.tarea === 'negocio') { // otra persona de la partida echa una mano
        const bien = seLeDaBien(q.p); if ((q.tarda = (q.tarda ?? 9) - dt) >= 0) continue; const o = this.esperando.filter(o => o.espera > (bien ? 4 : 7) && !N.esStock(o.cosa0) && o !== this.e.objetivo && o !== this.e.foco).sort((a, b) => b.espera - a.espera)[0]; q.tarda = o ? (bien ? 8 : 13) : 2;
        if (o) { const r = conManos(q.p, () => N.cobrar(o.cosa0, 2, o.esVecino)), n = r.precio + r.propina; sesion.negocio.clientes++; sesion.negocio.ganado += n; apuntar(q.p, 'venta'); apuntar(q.p, 'monedas', n); this.servido(o, 2); suena('moneda'); q.saluda = 0.7; }
      }
      if (this.lia && (this.lia.tarda -= dt) < 0) { const o = this.esperando.filter(o => o.espera > 9 && !N.esStock(o.cosa0) && o !== this.e.objetivo && o !== this.e.foco).sort((a, b) => b.espera - a.espera)[0]; this.lia.tarda = o ? 15 : 2; if (o) { const r = N.cobrar(o.cosa0, 2, o.esVecino); sesion.negocio.clientes++; sesion.negocio.ganado += r.precio + r.propina; this.servido(o, 2); suena('moneda'); this.lia.salta = 0.6; } }
    }
    const t = this.e.tiempo; for (const o of [...this.lista, this.lia].filter(Boolean)) {
      const p = o.cuerpo, habla = enPausa() && this.e.hablaCon === o ? 1 : o.salta > 0 ? 1 : 0; if (o.salta > 0) o.salta -= dt; p.x = X3(o.x); p.z = Z3(o.y); p.giro = o.ang; p.sentado = !!o.sentado; p.anda += ((o.andando && !enPausa() ? 0.8 : 0) - p.anda) * Math.min(1, dt * 10); p.gesto += (habla - p.gesto) * Math.min(1, dt * 7); p.saca += ((o.cosa ? 1 : 0) - p.saca) * Math.min(1, dt * 6); p.tic(dt, t);
      const alto = 1.72 * o.escala + (o.sentado ? 0.1 : 0) + (o.sitio?.alza || 0); o.globo?.position.set(p.x, alto + 0.3 + Math.sin(t * 2.6 + o.azar) * 0.04, p.z); const s = Math.sin(o.ang), c = Math.cos(o.ang); if (o.cosa) o.cosa.position.set(p.x + s * 0.42 - c * -0.16, 0.78, p.z + c * 0.42 - s * 0.16);
    }
  }
}
