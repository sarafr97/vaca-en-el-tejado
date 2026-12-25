// Rótulo del local, con el nombre del negocio.
import * as T from '../../lib/three.module.min.js';
export const MARCO = { w: 2.7, h: 0.5, y: 2.56, z: 0.5, rx: -0.1 };
export function crearRotulo() {
  const l = document.createElement('canvas'); l.width = 1024; l.height = 190; const c = l.getContext('2d'), t = new T.CanvasTexture(l); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(MARCO.w, MARCO.h), new T.MeshLambertMaterial({ map: t })); m.position.set(0, MARCO.y, MARCO.z + 0.01); m.rotation.x = MARCO.rx;
  m.userData.escribir = texto => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, 1024, 190); c.fillStyle = '#a5503f'; c.textAlign = 'center'; c.textBaseline = 'middle'; let n = 118; do { c.font = `700 ${n}px Baloo, Nunito, sans-serif`; n -= 4; } while (c.measureText(texto).width > 960 && n > 30); c.fillText(texto, 512, 104); t.needsUpdate = true; };
  return m;
}
