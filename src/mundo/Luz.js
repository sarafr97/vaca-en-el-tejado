// La luz a lo largo del día: sol, cielo, farolas y luces de los interiores.
import * as T from '../../lib/three.module.min.js';
import { horaSolar, luzEn } from '../nucleo/reloj.js';
import { mezclaNum } from '../nucleo/util.js';
import { pantalla } from '../nucleo/pantalla.js';
import { material } from '../tres/obra.js';
import { LUZ_MAT, CIELO_MAT } from '../tres/muebles.js';

const TARDE = { sol: '#ffb57c', fuerza: 2.5, dir: [-15, 7.5, 5], cielo: '#f3c3d8', suelo: '#c49a7c', relleno: 1.25, alto: '#8c8fd4', bajo: '#ffc79a' };
const NOCHE = { sol: '#a3b6ff', fuerza: 0.95, dir: [8, 15, 7], cielo: '#7f8ee0', suelo: '#4d4a7c', relleno: 0.95, alto: '#1f2660', bajo: '#6a69b0' };
const DIA = { sol: '#ffeed2', fuerza: 2.75, dir: [-7.5, 13, 12], cielo: '#dceeff', suelo: '#ded6b0', relleno: 1.75, alto: '#6db7ea', bajo: '#fdf0d8' };
// [hora, luz]. Entre dos momentos se mezcla poco a poco.
const MOMENTOS = [
  [0, NOCHE], [4.9, NOCHE], [5.7, { ...NOCHE, sol: '#c9a8d8', fuerza: 0.5, dir: [12, 9, 7], alto: '#4a5298', bajo: '#c79ac0', cielo: '#a79ad8' }], [6.6, { sol: '#ffc59c', fuerza: 2, dir: [15, 7, 6], cielo: '#ecd3e6', suelo: '#c9ab98', relleno: 1.4, alto: '#8db2e2', bajo: '#ffdcc2' }],
  [8.4, { ...DIA, dir: [10, 12, 10], sol: '#ffe6c2' }], [12.5, { ...DIA, dir: [1, 16, 11] }], [16, DIA], [17.6, { ...DIA, sol: '#ffdcae', dir: [-12, 11, 8] }], [19.2, TARDE],
  [20.4, { sol: '#d98fae', fuerza: 1.2, dir: [-14, 7, 5], cielo: '#b897d6', suelo: '#8f6d88', relleno: 1.1, alto: '#4c4f9e', bajo: '#e39caa' }], [21.1, { ...NOCHE, fuerza: 0.25, dir: [-4, 13, 7], alto: '#2f3578', bajo: '#9a78b4' }], [22, NOCHE], [24, NOCHE],
];
const COLORES = ['sol', 'cielo', 'suelo', 'alto', 'bajo'], PRE = MOMENTOS.map(([h, m]) => ({ h, ...m, ...Object.fromEntries(COLORES.map(c => [c, new T.Color(m[c])])) }));
const FAROLES = 6, tv = new T.Vector3(), CALIDA = new T.Color('#fff0dc'), FRIA = new T.Color('#b9b4ee'), NEGRO = new T.Color('#1a1530'), GRIS = new T.Color('#c9d3e2'), NUBE = new T.Color('#aebccd');

export class Luz {
  constructor(motor, aire) {
    this.m = motor; this.aire = aire; const s = this.sol = new T.DirectionalLight(); this.relleno = new T.HemisphereLight(); s.castShadow = true; const lado = pantalla.movil ? 1024 : 2048; s.shadow.mapSize.set(lado, lado); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.035; s.shadow.radius = 3.5; this.marco(19);
    motor.escena.add(s, s.target, this.relleno); this.dir = new T.Vector3(-7, 13, 12); this.noche = 0; this.espera = 0;
    this.faroles = Array.from({ length: FAROLES }, () => { const l = new T.PointLight('#ffc678', 0, 9, 1.5); motor.escena.add(l); return l; }); this.mano = new T.PointLight('#ffce86', 0, 8, 1.4); motor.escena.add(this.mano);
    this.casas = new T.MeshLambertMaterial({ color: '#a9d2de', emissive: '#ffce7a', emissiveIntensity: 0 }); this.local = this.casas.clone(); this.propias = material({ vertices: false, calado: true, color: '#a9d2de', emissive: '#ffce7a', emissiveIntensity: 0 }); this.lamparas = new T.MeshLambertMaterial({ color: '#ffe9b8', emissive: '#ffce7a', emissiveIntensity: 0 }); this.fondo = new T.Color('#6a5468');
  }
  marco(r) { this.r = r; Object.assign(this.sol.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(90, r * 2.6) }); this.sol.shadow.camera.updateProjectionMatrix(); }
  /** En el móvil las luces son siempre las mismas: cambiar cuántas hay obliga a la gráfica a rehacer todos sus programas. */
  calidad(n) { this.sol.castShadow = n > 0; this.faroles.forEach((l, i) => { l.visible = i < (pantalla.movil ? 3 : [3, 5, 6][n]); }); }
  /** foco: punto al que se mira; luces: [{ x, y, z, fuerza }]; dentro: si se está en un interior; abierto: si el local tiene negocio. */
  actualizar(dt, minuto, foco, luces, { dentro = false, cueva = false, farol = null, abierto = false, nubes = 0 } = {}) {
    const h = horaSolar(minuto), i = Math.max(1, PRE.findIndex(k => k.h > h)), a = PRE[i - 1], b = PRE[i], t = (h - a.h) / (b.h - a.h), n = this.noche = cueva ? 1 : luzEn(minuto).noche, { sol, relleno } = this;
    this.aire.alto.lerpColors(a.alto, b.alto, t); this.aire.bajo.lerpColors(a.bajo, b.bajo, t); CIELO_MAT.color.copy(this.aire.alto).lerp(this.aire.bajo, 0.45); LUZ_MAT.emissiveIntensity = 0.22 + n * 1.1;
    this.casas.emissiveIntensity = this.propias.emissiveIntensity = n * 1.5; this.local.emissiveIntensity = abierto ? n * 1.5 : 0; this.lamparas.emissiveIntensity = 0.15 + n * 1.6;
    if (cueva) { sol.color.set('#a9b0ff'); sol.intensity = 0.85; relleno.color.set('#b3a8ec'); relleno.groundColor.set('#8a6fa6'); relleno.intensity = 1.5; this.dir.set(-5, 13, 8); this.m.escena.fog.near = 200; this.m.escena.fog.far = 400; this.m.escena.background = NEGRO; }
    else if (dentro) { sol.color.copy(CALIDA).lerp(FRIA, n * 0.7); sol.intensity = 1.9 - n * 1.2; relleno.color.copy(CALIDA).lerp(FRIA, n * 0.6); relleno.groundColor.set('#e8cdb4').lerp(FRIA, n * 0.5); relleno.intensity = 1.9 - n * 0.95; this.dir.set(-5, 13, 8); this.m.escena.fog.near = 200; this.m.escena.fog.far = 400; this.m.escena.background = this.fondo; }
    else { sol.color.lerpColors(a.sol, b.sol, t); sol.intensity = mezclaNum(a.fuerza, b.fuerza, t); relleno.color.lerpColors(a.cielo, b.cielo, t); relleno.groundColor.lerpColors(a.suelo, b.suelo, t); relleno.intensity = mezclaNum(a.relleno, b.relleno, t); this.dir.set(...a.dir).lerp(tv.set(...b.dir), t); if (nubes) { const g = (1 - n) * nubes; sol.intensity *= 1 - nubes * 0.62; sol.color.lerp(GRIS, nubes * 0.5); relleno.color.lerp(GRIS, g * 0.6); relleno.intensity *= 1 + g * 0.12; this.aire.alto.lerp(NUBE, g * 0.75); this.aire.bajo.lerp(NUBE, g * 0.55); } this.m.escena.fog.near = 34 - nubes * 10; this.m.escena.fog.far = 105 - nubes * 25; this.m.escena.fog.color.copy(this.aire.bajo); this.m.escena.background = null; }
    // La sombra acompaña a quien juega, a saltos de un píxel para que no tiemble
    const p = 38 / 2048 * 8; sol.target.position.set(Math.round(foco.x / p) * p, 0, Math.round((foco.z - (dentro ? 0 : 3)) / p) * p); sol.position.copy(sol.target.position).add(tv.copy(this.dir).normalize().multiplyScalar(42));
    // Unas pocas luces de verdad, que van pasando a las farolas más cercanas
    if ((this.espera -= dt) < 0 || luces !== this.antes) {
      this.espera = 0.35; const k = this.faroles.filter(l => l.visible).length, cerca = n > 0.02 ? [...luces].sort((q, w) => Math.hypot(q.x - foco.x, q.z - foco.z) - Math.hypot(w.x - foco.x, w.z - foco.z)).slice(0, k) : [];
      const vivos = this.faroles.filter(l => l.visible), sueltos = cerca.filter(c => !vivos.some(l => l.userData.de === c)); for (const l of vivos) if (!cerca.includes(l.userData.de)) l.userData.de = sueltos.pop() || null; if (luces !== this.antes) for (const l of this.faroles) l.intensity = 0; this.antes = luces;
    }
    for (const l of this.faroles) { const d = l.userData.de, q = l.userData.en; if (d && q !== d) { if (l.intensity < 0.1) { l.position.set(d.x, d.y, d.z); l.color.set(d.k || '#ffc678'); l.userData.en = d; } else { l.intensity = Math.max(0, l.intensity - dt * 24); continue; } } const meta = d ? n * 9 * (d.fuerza || 1) : 0; l.intensity += (meta - l.intensity) * Math.min(1, dt * 6); }
    this.mano.intensity = farol ? n * 5 : 0; if (farol) this.mano.position.set(farol.x, 1.15, farol.z + 0.35);
  }
}
