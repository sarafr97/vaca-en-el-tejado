// Retratos y vistas previas: fotografía en 3D un personaje o una casa y la copia en un lienzo de la interfaz.
import * as T from '../../lib/three.module.min.js';
import { Persona } from './gente.js';
import { crearCasa } from './casas.js';
import { U } from './obra.js';
import { Bicho, altoDe, colmena } from './animales.js';
import { crearMueble } from './muebles.js';
import { MUEBLES } from '../datos/muebles.js';

let motor, escena, camara, suelto, ultimo = '';
const guardados = new Map(), DIR = { abajo: 0, lado: Math.PI / 2, arriba: Math.PI };
function montar() {
  if (motor) return; motor = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); motor.toneMapping = T.NeutralToneMapping; motor.setClearColor(0, 0);
  escena = new T.Scene(); const s = new T.DirectionalLight('#ffeed2', 2.6); s.position.set(-3, 5, 6); escena.add(s, new T.HemisphereLight('#e6f1ff', '#e6d6bc', 1.9)); camara = new T.PerspectiveCamera(24, 1, 0.1, 60);
}
function foto(lienzo) { const W = lienzo.width, H = lienzo.height, v = motor.getSize(new T.Vector2()); if (v.x !== W || v.y !== H) motor.setSize(W, H, false); camara.aspect = W / H; camara.updateProjectionMatrix(); motor.render(escena, camara); const c = lienzo.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.drawImage(motor.domElement, 0, 0); }

/** Dibuja a alguien en un lienzo. enfoque: 'cara' o 'cuerpo'. giro: ángulo en radianes; anda: 0 a 1. */
export function retrato(lienzo, ap, { dir = 'abajo', espejo = false, enfoque = 'cuerpo', giro, anda = 0, t = 0.4 } = {}) {
  montar(); const k = JSON.stringify(ap), quieto = !anda && t === 0.4, clave = `${k}${dir}${espejo}${giro}${enfoque}${lienzo.width}x${lienzo.height}`, ya = quieto && guardados.get(clave);
  if (ya) { const c = lienzo.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, lienzo.width, lienzo.height); c.drawImage(ya, 0, 0); return; }
  if (k !== ultimo) { suelto?.g.removeFromParent(); suelto = new Persona(ap); ultimo = k; } escena.add(suelto.g); const p = suelto;
  p.anda = anda; p.fase = t * 9.5; p.pestaneo = 9; p.giro = giro ?? (DIR[dir] * (espejo ? -1 : 1) + (enfoque === 'cara' ? 0.12 : 0.25)); p.g.rotation.y = p.giro; p.tic(0, t); p.cabeza.rotation.y = 0;
  if (enfoque === 'cara') { camara.position.set(0, 1.09, 2.65); camara.lookAt(0, 0.99, 0); } else { const a = Math.max(1, 0.78 / (lienzo.width / lienzo.height)); camara.position.set(0, 1.05, 4 * a); camara.lookAt(0, 0.72, 0); }
  foto(lienzo); p.g.removeFromParent();
  if (quieto) { const c = document.createElement('canvas'); c.width = lienzo.width; c.height = lienzo.height; c.getContext('2d').drawImage(lienzo, 0, 0); guardados.set(clave, c); if (guardados.size > 90) guardados.delete(guardados.keys().next().value); }
}
let casa = null; const mLuz = new T.MeshLambertMaterial({ color: '#a9d2de' });
/** Vista previa de un edificio con un estilo dado. */
export function fotoCasa(lienzo, edificio, estilo, estacion) {
  montar(); casa?.traverse(o => o.geometry?.dispose()); casa = crearCasa(edificio, estilo, estacion, mLuz); casa.position.set(0, 0, edificio.fondo / 2); casa.rotation.y = -0.32; escena.add(casa);
  const alto = estilo.reloj || estilo.pisos > 1, a = estilo.alaI || estilo.alaD ? 1.5 : alto ? 1.3 : 1; camara.position.set(0, 3.4, 17 * a); camara.lookAt(0, alto ? 2.2 : 1.35, 0); U.jugador.value.copy(camara.position); foto(lienzo); casa.removeFromParent();
}
/** Miniatura de un mueble para la interfaz. */
export function iconoMueble({ id, c }, lado = 64) {
  montar(); const l = document.createElement('canvas'), n = lado * 2, m = crearMueble(id, c), b = new T.Box3().setFromObject(m), q = b.getBoundingSphere(new T.Sphere()), alfombra = MUEBLES[id].tipo === 'alfombra', pared = MUEBLES[id].tipo === 'pared'; l.width = l.height = n; l.style.width = l.style.height = `${lado}px`;
  escena.add(m); const d = q.radius / Math.sin(camara.fov * Math.PI / 360) * 0.93; camara.position.set(-0.42, alfombra ? 1.3 : pared ? 0.15 : 0.62, 1).normalize().multiplyScalar(d).add(q.center); camara.lookAt(q.center); foto(l); m.removeFromParent(); return l;
}
let bicho, cual = '';
const LARGO_FOTO = 0.42;   // la cabeza queda por delante del cuerpo
/** Foto de un animal. V: su variedad. cerca: encuadra la cabeza. Con t distinto de 0 se puede animar. */
export function fotoBicho(lienzo, tipo, V, { acc = { tipo: 'nada' }, giro = 0.45, t = 0, pose = 'pie', anda = 0, cerca = false, triste = 0, alegre = 0 } = {}) {
  montar(); const h = altoDe(tipo), k = [tipo, V.id, acc.tipo, acc.color].join(); let g;
  if (tipo === 'abejas') { g = colmena(V); g.rotation.y = giro; } else { if (k !== cual || !bicho) { bicho = new Bicho(tipo, V, { acc }); cual = k; bicho.parpadeo = 3; } Object.assign(bicho, { giro, pose, anda, triste, alegre }); bicho.g.rotation.y = giro; if (t) bicho.tic(0.016, t); else { bicho.parpadeo = 99; for (let i = 0; i < 30; i++) bicho.tic(0.05, 0.6); bicho.parpadeo = 3; } g = bicho.g; }
  escena.add(g); const d = (cerca ? 2.1 : 3.1) * Math.max(h, 0.62) * Math.max(1, 1 / (lienzo.width / lienzo.height)) * 1.15; const dx = cerca && tipo !== 'abejas' ? Math.sin(giro) * h * LARGO_FOTO : 0; camara.position.set(dx, h * (cerca ? 0.95 : 0.8), d); camara.lookAt(dx, h * (cerca ? 0.66 : 0.46), 0); foto(lienzo); g.removeFromParent();
}
/** Miniatura de una pieza de construcción. */
export function iconoGrupo(g, lado = 64, desde = [-0.55, 0.5, 1]) {
  montar(); const l = document.createElement('canvas'), n = lado * 2, q = new T.Box3().setFromObject(g).getBoundingSphere(new T.Sphere()), d = q.radius / Math.sin(camara.fov * Math.PI / 360) * 0.9; l.width = l.height = n; l.style.width = l.style.height = `${lado}px`;
  escena.add(g); camara.position.set(...desde).normalize().multiplyScalar(d).add(q.center); camara.lookAt(q.center); U.jugador.value.copy(camara.position); foto(l); g.removeFromParent(); return l;
}
export const LUZ_ESTUDIO = mLuz;
