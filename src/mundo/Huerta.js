// Parcelas de la huerta en el mundo: modelos, efectos y qué pasa al usarlas.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { HUERTA } from '../datos/mapa.js';
import { COLUMNAS, FILAS, CULTIVOS } from '../datos/cultivos.js';
import { juego } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import { siguiente, trabajar, etapa, madura } from '../nucleo/huerta.js';
import { sprite } from '../arte/alimentos.js';
import { senal } from '../arte/senales.js';
import { G, Obra, X3, Z3, aclarar, azarCon, cartelito, mezclar, oscurecer } from '../tres/obra.js';
import { material } from '../tres/obra.js';
import { esEspecial } from '../nucleo/especiales.js';
import { bancales } from '../nucleo/bancales.js';
import { bloquear, PUEBLO } from './rutas.js';
import { LISO, VERDE, gigante, planta } from '../tres/plantas.js';

const AN = 40, AL = 34, X0 = HUERTA.x * C + 24, Y0 = HUERTA.y * C + 27, ANCHO = 1.12, FONDO = 0.92;
// Las mutaciones que brillan tienen su propio material
const BRILLA = { luna: { emissive: '#7f9cff', emissiveIntensity: 0.55 }, oro: { emissive: '#c98a12', emissiveIntensity: 0.32 }, cristal: { emissive: '#7fc8e8', emissiveIntensity: 0.22, transparent: true, opacity: 0.82 }, galaxia: { emissive: '#7a4fd0', emissiveIntensity: 0.3 } }, MATS = {}, MOTAS = { luna: '#cfdcff', oro: '#ffe48a', cristal: '#e6fbff', galaxia: '#f0b0ff' };
const materialDe = v => (BRILLA[v] ? (MATS[v] ??= material({ hojas: true, viento: 0.03, ...BRILLA[v] })) : VERDE);
/** Dibujo de un objeto que mira siempre a la cámara. */
export const cromo = (id, alto) => cartelito(`it_${id}`, 60, 60, c => c.drawImage(sprite(id, 180), 0, 0, 60, 60), alto);
function tierra(estado, abono) {
  const o = new Obra(), r = azarCon(8); if (abono) { const q = azarCon(3); for (let i = 0; i < 26; i++) o.pon(G.bola(6), ['#ffe08a', '#f59db0', '#9ae0ea', '#c8a8f2'][i % 4], { x: (q() - 0.5) * ANCHO * 0.92, z: (q() - 0.5) * FONDO * 0.92, y: 0.13, s: 0.017 }, 0); }
  if (estado === 'libre') { o.pon(G.caja(ANCHO, 0.03, FONDO, 0.012), '#d9b698', { y: 0.012 }, 0); for (let i = 0; i < 20; i++) { const h = i < 12, k = h ? i % 6 : (i - 12) % 4, l = h ? (i < 6 ? -1 : 1) : (i < 16 ? -1 : 1); o.pon(G.caja(0.11, 0.035, 0.03, 0.01), '#a87f66', h ? { x: (k - 2.5) * 0.19, z: l * FONDO / 2, y: 0.02 } : { x: l * ANCHO / 2, z: (k - 1.5) * 0.21, y: 0.02, ry: Math.PI / 2 }, 0); } }
  else { const k = estado === 'mojada' ? '#8f6a58' : '#b98a6c'; o.pon(G.caja(ANCHO, 0.1, FONDO, 0.045), oscurecer(k, 0.14), { y: 0.03 }, 0.2); for (let i = 0; i < 4; i++) o.pon(G.capsula(0.085, ANCHO - 0.24), (x, y, z) => mezclar(k, aclarar(k, 0.22), 0.5 + 0.5 * Math.sin(y * 40 + i)), { y: 0.06, z: (i - 1.5) * 0.22, rz: Math.PI / 2, sx: 0.75 }, 0.3); for (let i = 0; i < 16; i++) o.pon(G.bola(6), i % 3 ? aclarar(k, 0.12) : oscurecer(k, 0.12), { x: (r() - 0.5) * ANCHO * 0.9, z: (r() - 0.5) * FONDO * 0.9, y: 0.1, s: 0.018 + r() * 0.02 }); }
  return o.geometria();
}
export class Huerta {
  constructor(escena) {
    this.e = escena; this.suelos = Object.fromEntries(['libre', 'arada', 'mojada'].map(k => [k, tierra(k)])); this.geos = {}; for (const k of ['arada', 'mojada']) this.suelos[`${k}+`] = tierra(k, true); this.bloqueados = []; this.sueltas = []; this.clave = '';
    this.parcelas = Array.from({ length: COLUMNAS * FILAS }, (_, i) => {
      const o = this.parcela(X0 + (i % COLUMNAS + 0.5) * AN, Y0 + (Math.floor(i / COLUMNAS) + 0.5) * AL, AN, AL); o.id = i === 8 ? 'huerta' : undefined; o.parcela = i; Object.defineProperty(o, 'datos', { get: () => juego.partida?.huerta[i] }); return o;
    });
    al('dia', () => this.pintar());
  }
  get todas() { return [...this.parcelas, ...this.sueltas]; }
  /** Una parcela en el mundo, con su tierra, su planta y su brillo. */
  parcela(x, y, an, al) {
    const suelo = new T.Mesh(this.suelos.libre, LISO), verde = new T.Mesh(this.suelos.libre, VERDE), brillo = senal('chispa');
    suelo.position.set(X3(x), 0, Z3(y)); verde.position.set(X3(x), 0.09, Z3(y)); brillo.position.set(X3(x) + 0.35, 0.9, Z3(y)); suelo.receiveShadow = verde.receiveShadow = verde.castShadow = true; verde.visible = brillo.visible = false; this.e.fuera.add(suelo, verde, brillo);
    return { nombre: '', suelo, verde, brillo, x, y, px: x, py: y, an, al, zona: [x - an / 2, y - al / 2, an, al], alto3: 0.85, alcance: 8, dentro: true, get verbo() { return this.datos ? siguiente(this.datos)[1] : ''; } };
  }
  /** Pone en el mundo los bancales de las obras, que cambian al construir. */
  cuadrar() {
    const l = bancales(), k = l.map(b => `${b.x},${b.y}`).join(' '); if (k !== this.clave) {
      this.clave = k; const e = this.e, antes = new Map(this.sueltas.map(o => [`${o.px},${o.py}`, o])); this.sueltas = l.map((b, i) => { const c = `${b.x * C},${b.y * C}`; let o = antes.get(c); if (o) antes.delete(c); else { o = this.parcela(b.x * C, b.y * C, C, C); o.suelo.scale.x = 0.8; o.suelo.position.y = 0.035; e.exteriores.push(o); } o.parcela = this.parcelas.length + i; return o; });
      for (const o of antes.values()) { for (const m of [o.suelo, o.verde, o.brillo]) m.removeFromParent(); o.oculto = true; o.fuera = true; } if (antes.size) for (let i = e.exteriores.length; i--;) if (e.exteriores[i].fuera) e.exteriores.splice(i, 1);
    }
    l.forEach((b, i) => { this.sueltas[i].datos = b.q; });
  }
  geo(id, n, v = '') { return (this.geos[id + n + v] ??= (v === 'giga' ? gigante(id) : planta(id, n, v)).geometria()); }
  /** Un gigante ocupa sitio de verdad: no se puede atravesar. */
  ocupar(jefes) {
    const l = jefes.map(a => [Math.round((a.px + a.an / 2 - 24) / 16) * 16, Math.round((a.py + a.al / 2 - 18) / 16) * 16, 48, 32]); if (String(l) === String(this.bloqueados)) return;
    for (const q of this.bloqueados) bloquear(...q, 0, PUEBLO); for (const q of l) bloquear(...q, 1, PUEBLO); this.bloqueados = l; this.e.despegar?.();
  }
  /** El gigante se usa como una sola cosa, desde cualquiera de sus lados: la primera parcela abarca las cuatro. */
  medir(o, jefe, tapada) {
    const n = jefe ? 2 : 1; o.oculto = tapada; o.dentro = !jefe; o.alto3 = jefe ? 1.9 : 0.85; o.x = o.px + (jefe ? o.an / 2 : 0); o.y = o.py + (jefe ? o.al / 2 : 0); o.zona = [o.px - o.an / 2, o.py - o.al / 2, o.an * n, o.al * n];
  }
  pintar() {
    this.cuadrar(); const grandes = []; this.todas.forEach((o, i) => { if (this.vestir(o, i)) grandes.push(o); }); this.ocupar(grandes);
  }
  /** Pone al día una sola parcela. Devuelve si es la primera de un gigante. */
  vestir(o, i) {
      const p = o.datos, jefe = p?.g != null && p.g === (i < this.parcelas.length ? i : 0); this.medir(o, jefe, p?.g != null && !jefe); o.suelo.geometry = this.suelos[!p?.a ? 'libre' : (p.r ? 'mojada' : 'arada') + (p.b ? '+' : '')]; o.verde.visible = !!p?.c && (p.g == null || jefe);
      if (o.verde.visible) { o.verde.geometry = jefe ? this.geo(p.c, 3, 'giga') : this.geo(p.c, etapa(p), madura(p) && p.v ? p.v : ''); o.verde.material = materialDe(p.v); } o.verde.position.set(X3(o.x), 0.09, Z3(o.y));
      o.raro = !!p && esEspecial(p) && (p.g == null || jefe) ? (jefe ? 'giga' : p.v) : null; o.brillo.visible = !!(p && madura(p) && (p.g == null || jefe)); o.brillo.position.set(X3(o.x) + (jefe ? 0.7 : 0.35), jefe ? 1.9 : 0.9, Z3(o.y)); o.brillo.scale.setScalar(o.brillo.userData.alto * (o.raro ? 1.7 : 1)); return jefe;
  }
  usar(o, ayuda) {
    const p = o.datos, { que, sale } = trabajar(p, ayuda), e = this.e, x = X3(o.x), z = Z3(o.y);
    if (que === 'elegir') { avisar('elegirSemillas'); return; }
    if (ayuda?.sinVer) return sale; /* al dormir se pinta todo junto, al final */ if (ayuda) this.vestir(o, o.parcela); else this.pintar(); if (!que) return sale; const motas = { labrar: 'tierra', plantar: 'tierra', regar: 'gota', recoger: 'chispa' }[que];
    for (let i = 0; i < 14; i++) {
      const m = senal(motas), a = Math.random() * 6.3, r = Math.random() * 0.45, y0 = que === 'regar' ? 0.95 : 0.12, sube = que === 'regar' ? 0 : 0.35 + Math.random() * 0.5, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; m.position.set(X, y0, Z); e.senales.add(m);
      e.efecto(0.35 + Math.random() * 0.3, q => { m.position.set(X + Math.cos(a) * q * 0.25, que === 'regar' ? y0 * (1 - q * q) + 0.08 : y0 + sube * Math.sin(q * Math.PI * 0.8), Z + Math.sin(a) * q * 0.25); m.material.opacity = 1 - q * q; }, () => m.removeFromParent(), que === 'regar' ? Math.random() * 0.25 : 0);
    }
    if (p.c) e.efecto(0.34, q => { const s = 0.7 + 0.3 * q + Math.sin(q * Math.PI) * 0.16; o.verde.scale.set(2 - s, s, 2 - s); }, () => o.verde.scale.setScalar(1));
    if (sale) for (let i = 0; i < sale.n; i++) saltar(e, cromo(sale.id, sale.kilos ? 1.7 : sale.especial ? 0.95 : 0.62), x + (i - (sale.n - 1) / 2) * 0.62, z, 0.5);
    return sale;
  }
  latir(t) {
    if (t - (this.mota || 0) > 0.3) { this.mota = t; const l = this.todas.filter(o => o.raro && o.raro !== 'raro'), o = l[Math.floor(Math.random() * l.length)]; if (o) { const m = senal('chispa'), g = o.raro === 'giga', a = Math.random() * 6.3, r = g ? 1.1 : 0.42, X = o.verde.position.x + Math.cos(a) * r, Z = o.verde.position.z + Math.sin(a) * r, y = 0.2 + Math.random() * (g ? 1.2 : 0.4); m.material.color.set(MOTAS[o.raro] || '#fff6c8'); m.position.set(X, y, Z); this.e.senales.add(m); this.e.efecto(1.3, q => { m.position.y = y + q * 0.7; m.material.opacity = Math.sin(q * Math.PI); }, () => m.removeFromParent()); } }
    for (const o of this.todas) if (o.brillo.visible) { o.brillo.material.opacity = 0.5 + 0.5 * Math.sin(t * 4 + o.parcela); o.brillo.material.rotation = t * 0.6; }
  }
}
/** Lo recogido sube, se ve un momento y desaparece. */
export function saltar(e, m, x, z, y0 = 0.3) { m.position.set(x, y0, z); e.senales.add(m); e.efecto(0.42, q => { m.position.y = y0 + 1.15 * (1 - (1 - q) ** 3); }, () => e.efecto(0.25, q => { m.material.opacity = 1 - q; }, () => m.removeFromParent(), 0.3)); }
