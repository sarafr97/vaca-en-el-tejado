// Los que salen de noche: un erizo que se hace bola, un búho que no te quita ojo y murciélagos en las farolas.
import { CASILLA as C } from '../config.js';
import { enPausa, juego } from '../nucleo/estado.js';
import { suena } from '../nucleo/sonido.js';
import { X3, Z3 } from '../tres/obra.js';
import { buho, erizo, murcielago } from '../tres/sucesos.js';
import { buscarRuta, cercaLibre, libre } from './rutas.js';

const azar = (a, b) => a + Math.random() * (b - a), RONDA = [[15.6, 26.6], [18.6, 28.8], [13.8, 28.8], [20.6, 25.8], [16.4, 23.4]], RAMA = [30.05, 26.85], FAROLAS = [[17.4, 22.6], [30.6, 22.6], [27.4, 16.4]];
export class Fauna {
  constructor(escena) {
    this.e = escena; const c = (que, nombre, x, y, mas) => ({ accion: 'fauna', que, verbo: 'Saludar a', nombre, x: x * C, y: y * C, ang: 0, ruta: [], espera: 1, oculto: true, alto3: 0.4, get zona() { return [this.x - 9, this.y - 6, 18, 12]; }, ...mas });
    this.erizo = c('erizo', 'un erizo', ...RONDA[0], { g: erizo(), bola: 0, alcance: 34 }); this.buho = c('buho', 'un búho', ...RAMA, { g: buho(), alto3: 4, alcance: 48, pesa: 6 }); this.lista = [this.erizo, this.buho]; this.vuelan = FAROLAS.map(([x, y], i) => { const g = murcielago(); g.visible = false; escena.fuera.add(g); return { g, x: x - 24, z: y - 21, f: i * 2.3 }; });
    for (const o of this.lista) { o.g.visible = false; escena.fuera.add(o.g); } this.buho.g.position.set(RAMA[0] - 24, 3.45, RAMA[1] - 21); this.canta = 5;
  }
  /** Lo que se puede saludar ahora. */
  get usables() { return this.lista.filter(o => !o.oculto); }
  saludar(o) { if (o.que === 'erizo') { o.manso = 14; suena('chilla'); } else suena('ulula'); this.e.animales.corazones(o, 4); }
  actualizar(dt) {
    const p = juego.partida, h = p.minuto / 60, noche = (h > 21 || h < 5.5) && this.e.tiempoQueHace.ahora.lluvia < 0.2, frio = this.e.estacion.id === 'invierno', j = this.e.jug, t = this.e.tiempo, para = enPausa(); if (this.e.lugar) return;
    const z = this.erizo, u = z.g.userData; z.oculto = !(noche && !frio); z.g.visible = !z.oculto; // en invierno, duerme
    if (!z.oculto) {
      if (!z.puesto) { z.puesto = true; [z.x, z.y] = cercaLibre(z.x, z.y); } const d = Math.hypot(j.x - z.x, j.y - z.y); z.manso = Math.max(0, (z.manso || 0) - dt); if (d < 74 && !z.manso && (this.e.correr || d < 52) && j.andando) z.bola = 3; else z.bola = Math.max(0, z.bola - dt);
      const hecho = z.bola > 0; u.bola.visible = hecho; u.pie.visible = !hecho; if (!para && !hecho) { if (z.ruta.length) this.e.animales.andar(z, 20, dt); else if ((z.espera -= dt) < 0) { z.espera = azar(2, 6); const [a, b] = RONDA[Math.floor(Math.random() * RONDA.length)], x = a * C + azar(-20, 20), y = b * C + azar(-16, 16); if (libre(x, y)) z.ruta = buscarRuta(z.x, z.y, x, y); } }
      z.g.position.set(X3(z.x), Math.abs(Math.sin(t * 9)) * (z.ruta.length && !hecho ? 0.012 : 0), Z3(z.y)); z.g.rotation.y = z.ang; z.g.rotation.z = hecho ? Math.sin(t * 20) * 0.02 : 0;
    } else z.puesto = false;
    const b = this.buho; b.oculto = !noche; b.g.visible = noche; if (noche) { const a = Math.atan2(X3(j.x) - b.g.position.x, Z3(j.y) - b.g.position.z), c = b.g.userData.cab, q = Math.atan2(Math.sin(a), Math.cos(a)); c.rotation.y += (Math.max(-2.7, Math.min(2.7, q)) - c.rotation.y) * Math.min(1, dt * 2.5); c.rotation.z = Math.sin(t * 0.7) > 0.8 ? 0.35 : 0; if (!para && (this.canta -= dt) < 0) { this.canta = azar(9, 20); if (Math.hypot(j.x - b.x, j.y - b.y) < 420) suena('ulula'); } }
    for (const v of this.vuelan) { v.g.visible = noche && !frio; if (!v.g.visible) continue; const a = t * 2.1 + v.f, x = v.x + Math.sin(a) * 1.1 + Math.sin(a * 2.3) * 0.4, y = 2.7 + Math.sin(a * 1.7) * 0.4, k = v.z + Math.cos(a * 1.2) * 0.9; v.g.rotation.y = Math.atan2(x - v.g.position.x, k - v.g.position.z); v.g.position.set(x, y, k); v.g.userData.alas.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(t * 22 + v.f) * 0.9; }); }
  }
}
