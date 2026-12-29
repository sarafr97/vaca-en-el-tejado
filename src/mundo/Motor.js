// Motor gráfico: lienzo WebGL, escena, tamaño y calidad (que baja sola si el equipo va justo).
import * as T from '../../lib/three.module.min.js';
import { U } from '../tres/obra.js';
import { pantalla } from '../nucleo/pantalla.js';

export const CALIDADES = ['ligera', 'media', 'alta'];
export class Motor {
  constructor(padre) {
    this.gl = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); this.lienzo = this.gl.domElement; padre.append(this.lienzo);
    this.gl.toneMapping = T.NeutralToneMapping; this.gl.shadowMap.enabled = true; this.gl.shadowMap.type = T.PCFSoftShadowMap;
    this.escena = new T.Scene(); this.escena.fog = new T.Fog('#ffffff', 34, 105); this.camara = new T.PerspectiveCamera(38, 1, 0.1, 400);
    this.quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; if (this.quieto) U.viento.value = 0;
    this.nivel = 2; this.pedida = this.antes = 'auto'; this.fps = 0; this.t = this.n = this.lentas = 0; this.buenas = 0; this.probado = null; this.tope = 2; this.alCambiar = () => {}; this.preparar = async () => {};
  }
  /** pedida: 'auto', 'alta', 'media' o 'ligera'. */
  ajustar(pedida = 'auto') { if (pedida === this.antes) return; this.antes = pedida; this.pedida = pedida; this.lentas = this.buenas = 0; this.probado = null; this.justo = false; this.tope = pantalla.movil ? 1 : 2; /* en el móvil, la alta solo si se elige: gasta casi la mitad más de puntos y calienta */ this.poner(pedida === 'auto' ? (pantalla.movil ? 1 : 2) : CALIDADES.indexOf(pedida)); }
  poner(n) { this.nivel = n; this.cambiando = null; this.gl.setPixelRatio(Math.min(devicePixelRatio || 1, (pantalla.movil ? [1.2, this.justo ? 1.2 : 1.5, 1.8] : [1, 1.25, 2])[n])); this.alCambiar(n); this.encajar(true); }
  encajar(ya) { const k = innerWidth + 'x' + innerHeight; if ((!ya && k === this.tam) || !innerWidth || !innerHeight) return; this.tam = k; this.gl.setSize(innerWidth, innerHeight); this.camara.aspect = innerWidth / innerHeight; this.camara.updateProjectionMatrix(); }
  /** Cambia de nivel cuando la gráfica ya lo tiene todo listo: hacerlo de golpe dejaba la imagen parada. */
  async cambiar(n) { if (this.cambiando) return; const v = this.cambiando = {}; await this.preparar(n); if (this.cambiando !== v) return; this.cambiando = null; this.t = this.n = 0; this.poner(n); }
  /** Cuenta imágenes por segundo; con dos medidas lentas seguidas baja un nivel. */
  medir(ms) {
    if (ms > 250 || this.cambiando) return; /* un parón suelto no es ir lento */ this.t += ms; this.n++; if (this.t < 2000) return; this.fps = Math.round(1000 * this.n / this.t); this.t = this.n = 0;
    this.lentas = this.fps < 38 ? this.lentas + 1 : 0; if (this.pedida === 'auto' && this.lentas >= 2 && this.nivel > 0) { this.lentas = 0; if (pantalla.movil && this.nivel === 1 && !this.justo && this.fps >= 18) { this.justo = true; this.tope = 1; this.poner(1); return; } /* primero, menos puntos; quitar las sombras, solo si no basta */ this.probado = { nivel: this.nivel, fps: this.fps }; this.tope = this.nivel - 1; this.cambiar(this.fps < 18 ? 0 : this.nivel - 1); return; }
    if (this.pedida !== 'auto' || !pantalla.movil) return;
    // En el móvil se empieza en media. Si bajar no ha servido de nada (el ahorro de batería limita a 30), se vuelve a subir; si va sobrado en ligera, se prueba la media
    if (this.probado) { const p = this.probado; this.probado = null; if (p.fps > 25 && this.fps < p.fps * 1.12) { this.pedida = 'fija'; this.justo = false; this.cambiar(p.nivel); return; } }
    this.buenas = this.fps >= 56 ? this.buenas + 1 : 0; if (this.buenas >= 4 && this.nivel < this.tope) { this.buenas = 0; this.cambiar(this.nivel + 1); }
  }
  pintar() { if (!this.caido) this.gl.render(this.escena, this.camara); }
  /** Si el aparato se queda sin memoria corta los gráficos y se vería el fondo liso. Avisa con alCaer y alVolver, y a partir de ahí va en ligera. */
  vigilar(alCaer, alVolver) {
    this.lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); this.caido = true; alCaer(); });
    this.lienzo.addEventListener('webglcontextrestored', () => { this.caido = false; this.aflojar(); alVolver(); });
  }
  /** Calidad ligera hasta que se vuelva a abrir el juego. */
  aflojar() { this.pedida = 'fija'; this.poner(0); }
}
