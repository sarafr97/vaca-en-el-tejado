// Los dos gatos del pueblo: duermen al sol, buscan techo si llueve y se dejan acariciar.
import { CASILLA as C } from '../config.js';
import { MASCOTAS } from '../datos/animales.js';
import { juego, enPausa } from '../nucleo/estado.js';
import { suena } from '../nucleo/sonido.js';
import { Bicho, altoDe } from '../tres/animales.js';
import { X3, Z3 } from '../tres/obra.js';
import { buscarRuta, cercaLibre, libre } from './rutas.js';

// Rincones en casillas. sol: [hora desde la que da el sol, x, y]; techo: bajo un toldo o un alero.
const GATOS = [
  { variedad: 'naranja', nombre: 'Don Bigotes', sol: [[6, 20.9, 18.9], [12, 26.8, 24.5], [17, 14.6, 20.5]], techo: [15.5, 19.4], noche: [9.9, 16.5] },
  { variedad: 'atigrado', nombre: 'Sardina', sol: [[6, 32.2, 15.2], [11.5, 29.7, 25.5], [16, 34.6, 30.6]], techo: [22.6, 13.5], noche: [31.8, 30.1] },
];
const azar = (a, b) => a + Math.random() * (b - a);
export class Gatos {
  constructor(escena) {
    this.e = escena; this.lista = GATOS.map((D, i) => {
      const o = { D, accion: 'gato', verbo: 'Acariciar a', nombre: D.nombre, x: 0, y: 0, ang: azar(0, 6), ruta: [], espera: 0, pesa: 5, alcance: 28, oculto: true, alto3: altoDe('gato') + 0.12, bicho: new Bicho('gato', MASCOTAS.gato.variedades.find(v => v.id === D.variedad)), get zona() { return [this.x - 9, this.y - 6, 18, 10]; } }; o.bicho.azar = i * 3; o.bicho.g.visible = false; escena.gente.add(o.bicho.g); return o;
    });
  }
  /** Dónde quiere estar ahora y si es para dormir. */
  sitio(o) { const h = juego.partida.minuto / 60, { lluvia, nieve } = this.e.tiempoQueHace.ahora; if (lluvia > 0.05 || nieve > 0.3) return [o.D.techo, 'sentado']; if (h < 6 || h >= 21) return [o.D.noche, 'dormido']; const s = o.D.sol.findLast(q => q[0] <= h) || o.D.sol[0]; return [[s[1], s[2]], 'dormido']; }
  colocar() { if (juego.partida) for (const o of this.lista) { const [p, pose] = this.sitio(o); [o.x, o.y] = cercaLibre(p[0] * C, p[1] * C); o.meta = p; o.ruta = []; o.pose = pose; o.bicho.alto = undefined; } }
  acariciar(o) { const j = this.e.jug; o.ruta = []; o.ang = Math.atan2(j.x - o.x, j.y - o.y); o.pose = 'sentado'; o.mimo = 9; o.bicho.alegre = 3; suena(Math.random() < 0.5 ? 'ronronea' : 'maulla'); this.e.animales.corazones(o, 6); }
  actualizar(dt) {
    const fuera = !this.e.lugar, para = enPausa(), t = this.e.tiempo; for (const o of this.lista) {
      const b = o.bicho; b.g.visible = fuera; o.oculto = !fuera; if (!fuera) continue; if (!o.meta) this.colocar(); let v = 0;
      if (!para) {
        const [p, pose] = this.sitio(o); if (p !== o.meta && (p[0] !== o.meta[0] || p[1] !== o.meta[1])) { o.meta = p; o.mimo = 0; o.ruta = buscarRuta(o.x, o.y, ...cercaLibre(p[0] * C, p[1] * C)); o.corre = this.e.tiempoQueHace.ahora.lluvia > 0; }
        if (o.ruta.length) { v = this.e.animales.andar(o, o.corre ? 120 : 48, dt); b.pose = 'pie'; if (!o.ruta.length) { o.pose = pose; o.espera = azar(8, 20); o.ang = azar(-0.8, 0.8); } }
        else { o.mimo = Math.max(0, (o.mimo || 0) - dt); b.pose = o.mimo > 0 ? 'sentado' : o.pose; if ((o.espera -= dt) < 0) { o.espera = azar(14, 34); if (!o.mimo) { o.pose = Math.random() < 0.7 ? pose : 'sentado'; const x = o.meta[0] * C + azar(-12, 12), y = o.meta[1] * C + azar(-8, 8); if (o.pose === 'sentado' && libre(x, y)) o.ruta = [[x, y]]; } } }
      }
      b.x = X3(o.x); b.z = Z3(o.y); b.giro = o.ang; this.e.subir(b, dt || 1); b.anda += ((dt ? v / dt / 70 : 0) - b.anda) * Math.min(1, dt * 10); b.tic(dt, t);
    }
  }
}
