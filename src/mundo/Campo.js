// Cosas que aparecen cada mañana en el campo y en la orilla para recogerlas.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { ZONAS } from '../datos/zonas.js';
import { SILVESTRE } from '../datos/silvestre.js';
import { juego, fecha, aMano } from '../nucleo/estado.js';
import { dar } from '../nucleo/inventario.js';
import { al, avisar } from '../nucleo/eventos.js';
import { azarCon, elegir } from '../nucleo/util.js';
import { senal } from '../arte/senales.js';
import { X3, Z3 } from '../tres/obra.js';
import { pisada } from '../tres/terreno.js';
import { VERDE, silvestre } from '../tres/plantas.js';
import { cromo, saltar } from './Huerta.js';
import { enVia } from '../datos/tren.js';
import { enCamino, enGranja, enHuerta, enPlaza, enSolarPueblo, parcelaEn } from './zonas.js';
import { alcanzables } from './rutas.js';

export class Campo {
  constructor(escena) { this.e = escena; this.cosas = []; this.geos = {}; this.llega = alcanzables(24 * C, 25 * C); this.lejos = { playa: alcanzables(20 * C, 48 * C), bosque: alcanzables(64 * C, 22.4 * C), ...Object.fromEntries(Object.entries(ZONAS).map(([k, z]) => [k, alcanzables(z.desde[0] * C, z.desde[1] * C)])) }; al('levantada', id => { if (this.lejos[id]) this.pendiente = true; }); al('dia', () => { this.pendiente = true; }); }
  quitar(o) { o.modelo.removeFromParent(); o.destello.removeFromParent(); }
  vaciar() { this.cosas.forEach(o => this.quitar(o)); this.cosas = []; }
  sembrar() {
    this.vaciar(); this.pendiente = false; const p = juego.partida; if (!p) return; if (p.campo.dia !== p.dia) p.campo = { dia: p.dia, hechos: [] };
    const azar = azarCon(p.dia * 613 + 11), est = fecha().estacion.id, sitios = []; let i = 0;
    for (const [id, s] of Object.entries(SILVESTRE)) if (s.estaciones.includes(est)) for (let k = 0; k < s.n; k++) {
      if (s.obra && !aMano(s.obra)) { i++; continue; } const llega = this.lejos[s.obra] || this.llega;
      let x, y, bien = false; for (let v = 0; v < 60 && !bien; v++) { const z = elegir(s.zonas, azar); x = (z[0] + azar() * z[2]) * C; y = (z[1] + azar() * z[3]) * C; bien = llega(x, y) && !enVia(x / C, y / C, 1.3) && !enSolarPueblo(x, y, 8) && !enHuerta(x, y, 30) && !enGranja(x, y, 12) && !enPlaza(x, y, 10) && !parcelaEn(x, y, 12) && !(s.obra in ZONAS && enCamino(x, y, 4)) && !this.e.recursos.cosas.some(o => Math.hypot(o.x - x, o.y - y) < 34) && !this.e.exteriores.some(o => !o.persona && Math.hypot(o.x - x, o.y - y) < 50) && !sitios.some(([a, b]) => Math.hypot(a - x, b - y) < 46); }
      const n = i++; if (!bien) continue; sitios.push([x, y]); const giro = azar() * 6.28; if (p.campo.hechos.includes(n)) continue;
      const modelo = new T.Mesh(this.geos[id] ??= silvestre(id).geometria(), VERDE), destello = senal('chispa'); modelo.position.set(X3(x), y > 44 * C ? pisada(X3(x), Z3(y)) : 0, Z3(y)); modelo.rotation.y = giro; modelo.scale.setScalar(1.15); modelo.castShadow = modelo.receiveShadow = true; destello.position.set(X3(x) + 0.12, 0.5, Z3(y)); this.e.fuera.add(modelo, destello);
      this.cosas.push({ n, tipo: id, accion: 'campo', verbo: 'Recoger', nombre: s.nombre.toLowerCase(), modelo, destello, x, y, zona: [x - 8, y - 6, 16, 10], alto3: 0.55, brillo: azar() * 6 });
    }
  }
  /** Quita lo que ha quedado debajo de una obra. */
  despejar() { const fuera = this.cosas.filter(o => parcelaEn(o.x, o.y, 6)); fuera.forEach(o => this.quitar(o)); this.cosas = this.cosas.filter(o => !fuera.includes(o)); }
  usar(o) { if (!this.cosas.includes(o)) return; this.cosas = this.cosas.filter(q => q !== o); juego.partida.campo.hechos.push(o.n); dar(o.tipo, 1); this.quitar(o); saltar(this.e, cromo(o.tipo, 0.7), X3(o.x), Z3(o.y)); avisar('recolectar', o.tipo); }
  actualizar(t) { if (this.pendiente && !this.e.lugar && this.e.turno()) this.sembrar(); for (const o of this.cosas) { const b = Math.max(0, Math.sin(t * 1.5 + o.brillo * 3) - 0.55) * 2.2; o.destello.material.opacity = b; o.destello.material.rotation = t; o.modelo.scale.y = 1.15 + b * 0.06; } }
}
