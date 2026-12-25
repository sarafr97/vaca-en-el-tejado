// La cueva: ocupa el mismo sitio que los interiores y se maneja igual, pero la cámara acompaña y hay cosas que picar.
import { CASILLA as C } from '../config.js';
import * as T from '../../lib/three.module.min.js';
import { CRISTALES, PLANO_CUEVA as P, SALIDA_CUEVA } from '../datos/cueva.js';
import { X3, Z3 } from '../tres/obra.js';
import { crearCueva } from '../tres/cueva.js';
import { bloquear, nuevaRejilla } from './rutas.js';
import { IX, IY } from './Interior.js';

export class Cueva {
  constructor(escena) {
    this.e = escena; this.tam = { ancho: P[0].length, fondo: P.length }; this.salida = SALIDA_CUEVA; this.piezas = []; this.vetas = new T.Group(); this.vetas.visible = false; escena.dentro.add(this.vetas);
    const s = this.salida, x = IX + s.x * C, y = IY + s.y * C, lx = IX + 11.45 * C, ly = IY + 7.2 * C; this.rejilla = nuevaRejilla(IX, IY, this.tam.ancho * C, this.tam.fondo * C);
    P.forEach((f, j) => [...f].forEach((q, i) => { if (q !== '.') bloquear(IX + i * C, IY + j * C, C, C, 1, this.rejilla); })); for (const [a, b, w, h] of [[15.05, 11.7, 1.2, 0.8], ...CRISTALES.map(([a, b, q]) => [a - q * 0.35, b - q * 0.25, q * 0.7, q * 0.5])]) bloquear(IX + a * C, IY + b * C, w * C, h * C, 1, this.rejilla);
    this.interactivos = [{ id: 'salir', accion: 'salir', verbo: 'Salir', nombre: '', x: x + C / 2, y: y + C, zona: [x, y + 20, C, 12], alto3: 0.35, caja: [x - 8, y + 8, C + 16, 46, 0.12], alcance: 20 }, { accion: 'pescar', cueva: true, verbo: 'Pescar en el lago', nombre: '', x: lx, y: ly, zona: [lx - 22, ly - 6, 14, 12], alto3: 0.4 }];
    this.luces = [...CRISTALES.map(([a, b, q, k]) => ({ x: X3(IX) + a, y: 1.1 * q, z: Z3(IY) + b + 0.3, fuerza: 0.9 * q, k })), { x: X3(IX) + 13.5, y: 1.8, z: Z3(IY) + 14.8, fuerza: 1.1 }];
  }
  montar() { if (!this.g) { this.g = crearCueva(); this.g.position.set(X3(IX), 0, Z3(IY)); this.e.dentro.add(this.g); } this.g.visible = this.vetas.visible = true; }
  vaciar() { if (this.g) this.g.visible = this.vetas.visible = false; }
  preparar() {}
  mirar() { this.g?.userData.tic(this.e.tiempo); }
}
