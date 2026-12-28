// Pasos de los oficios nuevos, vistos de cerca. Mismas reglas que los demás (ui/pasosNegocio.js).
import { elipse, caja, trazo, bola, banda, TAU } from '../arte/lienzo.js';
import * as U from '../arte/cocinaCerca.js';
import { DIB_NEGOCIO, adornoNegocio, cristal } from '../arte/negocio.js';
import { bolaHelado, cono, ESENCIAS, SABORES, tarrina } from '../arte/oficios.js';
import { personaje } from '../nucleo/estado.js';
import { tieneMejora } from '../nucleo/negocio.js';
import { suena } from '../nucleo/sonido.js';
import { oscurecer, aclarar, limitar, mezclar, azarCon } from '../nucleo/util.js';
import { destellos, particulas } from './pasosCocina.js';

const { CX, cosa, sombra, barra, rotulo } = U, yo = () => personaje().apariencia, en = (c, x, y, g, e, f) => { c.save(); c.translate(x, y); c.rotate(g); c.scale(e, e); f(c); c.restore(); };
const ancha = () => (tieneMejora('utensilios') ? 1.7 : 1);

/** Dónde va cada bola en su recipiente, de abajo arriba. */
const HUECOS = { cono: [[-27, -20], [27, -20], [0, -62]], tarrina: [[-46, -6], [46, -6], [0, -20], [-26, -52], [28, -54]], copa: [[-42, -14], [42, -14], [-20, -50], [24, -54]] };
/** El helado que se está montando. x, y: boca del recipiente. */
export function helado(c, tipo, l, x, y, e = 1, polvo = null) {
  en(c, x, y, 0, e, c => {
    if (tipo === 'cono') cono(c, 56, 124); else if (tipo === 'copa') { banda(c, ['#c3dde7', '#fff', '#a9cbd9'], -80, 0, 80, 0, c => { c.moveTo(-98, -6); c.quadraticCurveTo(-70, 70, -12, 74); c.lineTo(-12, 112); c.lineTo(12, 112); c.lineTo(12, 74); c.quadraticCurveTo(70, 70, 98, -6); }); elipse(c, 0, 118, 58, 13, '#dcebf2'); banda(c, ['#ea7f8c', '#f7b7bf'], 0, 6, 0, 64, c => { c.moveTo(-78, 10); c.quadraticCurveTo(-50, 62, 0, 62); c.quadraticCurveTo(50, 62, 78, 10); }); }
    const pon = l.map((s, i) => [...HUECOS[tipo][i], s]).sort((a, b) => a[1] - b[1]); if (tipo === 'cono') pon.reverse(); pon.forEach(([a, b, s]) => bolaHelado(c, a, b, 45, s)); if (tipo === 'tarrina') en(c, 0, 20, 0, 1, c => tarrina(c, 96, 104));
    if (polvo) { const a = azarCon(7); for (let i = 0; i < 46; i++) { const [px, py] = HUECOS[tipo][i % l.length], g = a() * TAU, q = Math.sqrt(a()) * 34; en(c, px + Math.cos(g) * q, py - 12 + Math.sin(g) * q * 0.6, a() * 3, 1, c => caja(c, -7, -2.2, 14, 4.4, 2, polvo[i % polvo.length])); } }
  });
}
/** La pieza a medio hacer, para adornarla: el helado montado o el dibujo sin adornos. */
function base(c, r) { if (r.bolas) helado(c, r.bolas.en, r.bolas.l, CX, 262, 1.1); else cosa(c, `neg:${DIB_NEGOCIO[`${r.id}0`] && !r.ya ? `${r.id}0` : r.id}`, CX, 262, 4.9); }
/** Nota con el encargo: lo que se pide y lo que ya está puesto. */
function nota(c, pide, hay, dib) {
  en(c, 106, 232, -0.05, 1, c => { sombra(c, 6, 122, 86, 18, 0.3); caja(c, -80, -110, 160, 232, 6, '#fffdf6'); caja(c, -26, -120, 52, 20, 4, 'rgba(244,181,106,.75)'); let y = -72; pide.forEach((n, i) => { if (!n) return; const ya = hay.filter(f => f === i).length; en(c, -38, y, 0, 1, c => dib(c, i)); c.font = '700 30px Baloo, sans-serif'; c.textAlign = 'left'; c.fillStyle = ya >= n ? '#4f8f45' : '#4b3a4a'; c.fillText(`${ya}/${n}`, 2, y + 11); y += 66; }); });
}
/** Reparte n entre dos o tres clases distintas de cinco. */
function encargo(n) { const q = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5).slice(0, Math.min(3, n > 2 ? 2 + (Math.random() < 0.6) : 2)), pide = [0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) pide[q[i % q.length]]++; return pide; }
/** Paso de elegir de cinco sitios lo que pide la nota. */
function elegirCinco({ texto, pide, nombre, sitio, cerca, son, alPoner, dibujar }) {
  const hay = [], vuelan = [], total = pide.reduce((a, b) => a + b); let mx = CX, my = 160, fallos = 0, dicho = null; const van = i => hay.filter(f => f === i).length + vuelan.filter(f => f.i === i).length;
  const coge = i => { if (van(i) >= pide[i]) { fallos++; dicho = [van(i) || pide[i] ? `${nombre(i)}: ya no hace falta más` : `${nombre(i)}: hoy no toca`, 1]; suena('tic'); return; } vuelan.push({ i, v: 0, de: sitio(i), n: hay.length + vuelan.length }); suena('recoger'); };
  const p = { texto, pide, mover(x, y) { mx = x; my = y; }, pulsar(x, y) { for (let i = 0; i < 5; i++) if (cerca(x, y, i)) { coge(i); return; } }, tecla(k) { if (k !== 'usar') return; const i = pide.findIndex((n, i) => van(i) < n); if (i >= 0) coge(i); },
    paso(dt) { if (dicho && (dicho[1] -= dt * 0.7) <= 0) dicho = null; for (const f of [...vuelan]) if ((f.v += dt * 2.6) >= 1) { vuelan.splice(vuelan.indexOf(f), 1); hay.push(f.i); suena(son); if (hay.length === total) { alPoner(hay); p.hecho = true; p.nota = limitar(1 - fallos * 0.18, 0.5, 1); } } },
    dibujar(c, t) { dibujar(c, t, { hay, vuelan, mx, my, pide }); if (dicho) rotulo(c, dicho[0], CX + 60, 120, dicho[1] * 2, 26); if (p.hecho) destellos(c, CX, 210, t); } }; return p;
}

export const PASOS_OFICIOS = {
  // Bolas de helado, según la nota
  bolas({ en: tipo, n }, r) {
    const x = i => 222 + i * 132, y = 380;
    return elegirCinco({ texto: 'Pon las bolas que pide la nota: haz clic en cada cubeta', pide: encargo(n), nombre: i => SABORES[i].nombre, sitio: i => [x(i), y - 20], cerca: (a, b, i) => b > 310 && Math.abs(a - x(i)) < 62, son: 'poner', alPoner: l => { r.bolas = { en: tipo, l: [...l] }; },
      dibujar(c, t, { hay, vuelan, mx, my, pide }) {
        SABORES.forEach((s, i) => { sombra(c, x(i), 424, 70, 12, 0.34); banda(c, ['#8fa3b5', '#eef5f8', '#c3d3dd', '#7d8ba1'], x(i) - 60, 0, x(i) + 60, 0, c => c.roundRect(x(i) - 60, 350, 120, 78, 10)); elipse(c, x(i), 352, 58, 19, '#8fa3b5'); banda(c, [aclarar(s.k, 0.3), s.k, oscurecer(s.k, 0.12)], 0, 330, 0, 372, c => c.ellipse(x(i), 351, 52, 16, 0, 0, TAU)); [[-20, 346], [14, 344], [-2, 353], [30, 354]].forEach(([a, b]) => elipse(c, x(i) + a, b, 13, 5, aclarar(s.k, 0.28))); letrero(c, s.nombre, x(i), 404); });
        const alto = tipo === 'cono' ? 172 : 190; nota(c, pide, hay, (c, i) => bolaHelado(c, 0, 0, 22, i)); sombra(c, CX, 318, 120, 14, 0.3); helado(c, tipo, hay, CX, alto, 0.96);
        vuelan.forEach(f => { const h = HUECOS[tipo][f.n], [a, b] = f.de; bolaHelado(c, a + (CX + h[0] - a) * f.v, b + (alto + h[1] - b) * f.v - Math.sin(f.v * Math.PI) * 60, 40, f.i); }); trazo(c, '#8fa3b5', 12, c => { c.moveTo(mx, my); c.lineTo(mx + 34, my - 44); }); bola(c, mx, my, 25, 20, '#dfe7ee'); U.mano(c, mx + 42, my - 60, yo(), 1, 0.4);
      } });
  },
  // Gotas de esencia en el frasco: el color se va mezclando
  esencias(_, r) {
    const x = i => 222 + i * 132, tono = l => (l.length ? l.map(i => ESENCIAS[i].k).reduce((m, k, i) => mezclar(m, k, 1 / (i + 1))) : '#fff4ea');
    return elegirCinco({ texto: 'Mezcla las gotas que pide la nota: haz clic en cada esencia', pide: encargo(6), nombre: i => ESENCIAS[i].nombre, sitio: i => [x(i), 320], cerca: (a, b, i) => b > 270 && Math.abs(a - x(i)) < 62, son: 'servir', alPoner: l => { r.tono = tono(l); },
      dibujar(c, t, { hay, vuelan, mx, my, pide }) {
        nota(c, pide, hay, (c, i) => gota(c, ESENCIAS[i].k, 16)); sombra(c, CX, 276, 130, 14, 0.3); en(c, CX, 272, 0, 0.98, c => cristal(c, 'frasco', 0, 0, 0.12 + hay.length / 6 * 0.8, tono(hay), { onda: vuelan.length ? 2 : 0, t }));
        ESENCIAS.forEach((s, i) => { sombra(c, x(i), 424, 60, 12, 0.34); banda(c, [oscurecer(s.k, 0.2), aclarar(s.k, 0.45), s.k, oscurecer(s.k, 0.25)], x(i) - 36, 0, x(i) + 36, 0, c => c.roundRect(x(i) - 36, 338, 72, 88, 14)); caja(c, x(i) - 12, 322, 24, 18, 3, '#dcebf2'); banda(c, ['#e88a78', '#c65f50'], 0, 296, 0, 324, c => c.ellipse(x(i), 312, 15, 17, 0, 0, TAU)); caja(c, x(i) - 34, 366, 68, 30, 5, '#fffaf2'); letrero(c, s.nombre, x(i), 387); });
        vuelan.forEach(f => { const [a, b] = f.de; en(c, a + (CX - a) * f.v, b + (150 - b) * f.v - Math.sin(f.v * Math.PI) * 110, 0, 1, c => gota(c, ESENCIAS[f.i].k, 17)); }); U.mano(c, mx + 4, my - 12, yo());
      } });
  },
  // Agitar el bote para que caigan fideos, azúcar o virutas
  espolvorear({ que, k = ['#e8607c', '#6fae9e', '#ffd76a', '#8a7fb0', '#fffaf2'] }, r) {
    let mx = CX + 120, my = 120, v = 0, son = 0, x0 = null, y0 = 0; const caen = [], hay = [], META = 90;
    const suelta = (n, x) => { for (let i = 0; i < n; i++) caen.push({ x: x + (Math.random() - 0.5) * 60, y: my + 50, v: 40 + Math.random() * 60, k: k[Math.floor(Math.random() * k.length)], g: Math.random() * 3, fin: 176 + Math.random() * 130 }); if ((son += n) > 6) { son = 0; suena('toque'); } }, agita = d => { if (d > 3) suelta(Math.min(5, Math.ceil(d / 14)), mx); };
    const p = { texto: `Agita el bote por encima para echar ${que}`, mover(x, y) { const d = x0 == null ? 0 : Math.hypot(x - x0, y - y0); mx = limitar(x, 150, 710); my = limitar(y, 60, 150); x0 = x; y0 = y; if (caen.length + hay.length < 220) agita(d); }, tecla(q) { mx = limitar(mx + (q === 'izq' ? -50 : q === 'der' ? 50 : 0), CX - 90, CX + 90); suelta(8, mx); },
      paso(dt) { for (const q of [...caen]) { q.v += dt * 500; q.y += q.v * dt; if (q.y >= q.fin) { caen.splice(caen.indexOf(q), 1); if (Math.hypot((q.x - CX) / 118, (q.fin - 236) / 88) < 1) { hay.push(q); v = Math.min(1, hay.length / META); } } } if (v >= 1 && !p.hecho) { p.hecho = true; p.nota = 1; r.ya = true; r.polvo = k; } },
      dibujar(c, t) {
        sombra(c, CX, 408, 190, 24, 0.36); base(c, r); const una = q => en(c, q.x, q.y, q.g, 1, c => caja(c, -6, -2, 12, 4, 2, q.k)); hay.forEach(q => { q.y = q.fin; una(q); }); caen.forEach(una);
        en(c, mx, my, Math.PI + Math.sin(t * 9) * 0.08, 1, c => { banda(c, ['#e8f3f6', '#fff', '#c3d9e3'], -30, 0, 30, 0, c => c.roundRect(-30, -4, 60, 74, 10)); for (let i = 0; i < 20; i++) en(c, -20 + (i * 13) % 42, 14 + (i * 11) % 46, i, 1, c => caja(c, -5, -1.7, 10, 3.4, 1.6, k[i % k.length])); banda(c, ['#c94a56', '#e8806f'], -30, 0, 30, 0, c => c.roundRect(-32, -22, 64, 22, [12, 12, 4, 4])); }); U.mano(c, mx + 22, my - 50, yo(), 1, 0.1); if (p.hecho) destellos(c, CX, 230, t); barra(c, v);
      } }; return p;
  },
  // Colocar adornos encima de la pieza, donde se quiera
  decorar({ a, n }, r) {
    const puestos = []; let mx = CX + 170, my = 150; const cy = r.bolas ? 206 : 224;
    const pon = (x, y) => { const d = Math.hypot((x - CX) / 104, (y - cy) / 70); if (d > 1) { x = CX + (x - CX) / d; y = cy + (y - cy) / d; } puestos.push([x, y, a[puestos.length % a.length], Math.random() * 0.8 - 0.4]); suena('poner'); if (puestos.length >= n) { p.hecho = true; p.nota = 1; r.ya = true; } };
    const p = { texto: 'Decóralo a tu manera: haz clic donde quieras poner cada cosa', mover(x, y) { mx = x; my = y; }, pulsar: pon, tecla(k) { if (k === 'usar') { const g = puestos.length * 2.4; pon(CX + Math.cos(g) * 70, cy + Math.sin(g) * 40); } },
      dibujar(c, t) { sombra(c, CX, 408, 190, 24, 0.36); base(c, r); [...puestos].sort((q, w) => q[1] - w[1]).forEach(([x, y, id, g], i) => adornoNegocio(c, id, x, y, 1.9, g, i)); if (p.hecho) destellos(c, CX, 230, t); else { adornoNegocio(c, a[puestos.length % a.length], mx, my, 1.9, 0, puestos.length); U.mano(c, mx + 4, my - 12, yo()); } barra(c, puestos.length / n); } }; return p;
  },
  // Coser: de agujero en agujero, a un lado y a otro
  coser({ que, k }) {
    const N = 10, puntos = Array.from({ length: N }, (_, i) => ({ x: CX - 216 + i * 48, y: 250 + (i % 2 ? 34 : -34) + Math.sin(i * 0.7) * 8, v: false })), hilo = mezclar(k, '#5a2f45', 0.62); let mx = CX - 250, my = 160, fuera = 0, tira = 0;
    const toca = (x, y) => { const i = puntos.findIndex(q => !q.v), q = puntos[i]; if (!q) return; if (Math.hypot(q.x - x, q.y - y) < 30 * ancha()) { q.v = true; tira = 1; suena('cinta'); if (i === N - 1) { p.hecho = true; p.nota = limitar(1 - fuera * 0.12, 0.5, 1); } } else return true; };
    const p = { texto: `Cose ${que}: pasa la aguja por los agujeros, de izquierda a derecha`, puntos, mover(x, y, pulsado) { mx = x; my = y; if (pulsado) toca(x, y); }, pulsar(x, y) { if (toca(x, y) && !p.hecho && Math.min(...puntos.map(q => Math.hypot(q.x - x, q.y - y))) > 40) { fuera++; suena('tic'); } }, tecla() { const q = puntos.find(q => !q.v); if (q) { mx = q.x; my = q.y; toca(q.x, q.y); } }, paso(dt) { tira = Math.max(0, tira - dt * 3); },
      dibujar(c, t) {
        sombra(c, CX, 396, 330, 26, 0.36); for (const s of [-1, 1]) { banda(c, [aclarar(k, 0.32), k, oscurecer(k, 0.14)], 0, 250 + s * 130 - 60, 0, 250 + s * 130 + 60, c => c.roundRect(CX - 290, s < 0 ? 122 : 256, 580, 122, 18)); c.globalAlpha = 0.35; for (let i = 0; i < 18; i++) trazo(c, '#fff', 1.6, c => { const y = (s < 0 ? 134 : 268) + (i % 6) * 18, x = CX - 270 + ((i * 97) % 520); c.moveTo(x, y); c.lineTo(x + 26, y); }); c.globalAlpha = 1; } trazo(c, oscurecer(k, 0.35), 3, c => { c.moveTo(CX - 288, 250); c.lineTo(CX + 288, 250); });
        const ya = puntos.filter(q => q.v), i = ya.length; puntos.forEach((q, j) => { elipse(c, q.x, q.y, j === i ? 11 + Math.sin(t * 6) * 2 : 8, j === i ? 11 + Math.sin(t * 6) * 2 : 8, j === i ? '#fff3b8' : oscurecer(k, 0.45)); elipse(c, q.x, q.y, 5.4, 5.4, oscurecer(k, 0.6)); });
        if (i) { trazo(c, oscurecer(hilo, 0.2), 8, c => ya.forEach((q, j) => (j ? c.lineTo(q.x, q.y + 2) : c.moveTo(q.x, q.y + 2)))); trazo(c, aclarar(hilo, 0.25), 5, c => ya.forEach((q, j) => (j ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)))); } if (!p.hecho) { const de = ya.at(-1) || { x: CX - 300, y: 210 }; trazo(c, hilo, 4, c => { c.moveTo(de.x, de.y); c.quadraticCurveTo((de.x + mx) / 2, Math.max(de.y, my) + 50 - tira * 40, mx + 44, my - 62); }); en(c, mx, my, 0.62, 1, c => { banda(c, ['#8f9db1', '#fff', '#8f9db1'], -4, 0, 4, 0, c => { c.moveTo(0, 0); c.lineTo(4.4, -20); c.lineTo(4.4, -78); c.lineTo(-4.4, -78); c.lineTo(-4.4, -20); }); elipse(c, 0, -70, 1.8, 5, '#5a4668'); }); U.mano(c, mx + 52, my - 78, yo(), 1, 0.3); } else destellos(c, CX, 240, t, 10, 240); barra(c, i / N);
      } }; return p;
  },
  // El torno: subir y bajar las manos despacio por el barro hasta que coge forma
  torno({ forma: tipo, k = '#d08c66' }) {
    const F = { taza: q => 88 - q * 6 + (q < 0.1 ? 6 : 0), jarron: q => 58 + Math.sin(q * 3.4) * 56 - q * 16 + (q > 0.86 ? (q - 0.86) * 120 : 0), cuenco: q => 62 + Math.sqrt(q) * 74, peonza: q => (q < 0.5 ? 14 + q * 190 : 109 - (q - 0.5) * 176) }[tipo], ALTO = { taza: 170, jarron: 214, cuenco: 128, peonza: 196 }[tipo], N = 16, hecho = Array(N).fill(0), madera = tipo === 'peonza', gotas = particulas(); let mx = CX + 130, my = 330, y0 = null, prisa = 0, son = 0;
    const cy = q => 372 - q * ALTO, da = (y, d) => { if (d > 90) prisa++; const q = (372 - y) / ALTO; hecho.forEach((v, i) => { const l = Math.abs(i / (N - 1) - q); if (l < 0.13) hecho[i] = Math.min(1, v + Math.min(d, 40) / 190); }); if ((son += d) > 130) { son = 0; suena(madera ? 'frotar' : 'masa'); gotas.salta(CX + 100, y, madera ? '#e6c99c' : k, 3, 110); } if (hecho.every(v => v >= 0.98)) { p.hecho = true; p.nota = limitar(1.05 - prisa * 0.03, 0.55, 1); } };
    const p = { texto: madera ? 'Tornea la madera: sube y baja la gubia, sin prisa' : 'Levanta el barro: sube y baja las manos por la pieza, sin prisa', get v() { return hecho.reduce((a, b) => a + b) / N; }, mover(x, y, pulsado) { const Y = limitar(y, 372 - ALTO - 6, 378); if (y0 != null) da(Y, Math.abs(Y - y0)); y0 = my = Y; mx = x; }, tecla() { const i = hecho.findIndex(v => v < 0.98); if (i >= 0) { my = cy(i / (N - 1)); da(my, 60); } }, paso(dt) { gotas.paso(dt); },
      dibujar(c, t) {
        sombra(c, CX, 416, 260, 24, 0.4); banda(c, ['#8f5c39', '#dca873', '#8f5c39'], CX - 200, 0, CX + 200, 0, c => c.ellipse(CX, 398, 200, 30, 0, 0, TAU)); banda(c, ['#b98350', '#efcb9c', '#b98350'], CX - 190, 0, CX + 190, 0, c => c.ellipse(CX, 390, 196, 28, 0, 0, TAU)); for (let i = 0; i < 3; i++) { c.globalAlpha = 0.4; trazo(c, '#8f5c39', 2, c => c.ellipse(CX, 390, 60 + i * 46, 9 + i * 6.6, 0, t * 4 + i, t * 4 + i + 4)); } c.globalAlpha = 1;
        const L = q => { const i = q * (N - 1), a = Math.floor(i), v = hecho[a] + ((hecho[a + 1] ?? hecho[a]) - hecho[a]) * (i - a); return (F(q) * v + (madera ? 78 : 96 - q * 22) * (1 - v)) * (1 + Math.sin(t * 22 + q * 9) * 0.006 * (p.hecho ? 0 : 1)); }, lado = (s, c) => { for (let i = 0; i <= 24; i++) { const q = s > 0 ? i / 24 : 1 - i / 24; c.lineTo(CX + s * L(q), cy(q)); } };
        banda(c, [oscurecer(k, 0.22), aclarar(k, 0.3), k, oscurecer(k, 0.3)], CX - 110, 0, CX + 110, 0, c => { c.moveTo(CX + L(0), cy(0)); lado(1, c); lado(-1, c); c.closePath(); }); elipse(c, CX, cy(0), L(0), 12, oscurecer(k, 0.25)); banda(c, [oscurecer(k, 0.2), aclarar(k, 0.25), k, oscurecer(k, 0.28)], CX - 100, 0, CX + 100, 0, c => c.ellipse(CX, cy(0) - 3, L(0) - 1, 11, 0, 0, TAU));
        c.globalAlpha = 0.3; for (let i = 1; i < 12; i++) { const q = i / 12; trazo(c, i % 2 ? oscurecer(k, 0.35) : aclarar(k, 0.5), 2, c => c.ellipse(CX, cy(q), L(q) - 2, L(q) * 0.1, 0, 0.25, 2.9)); } c.globalAlpha = 1; elipse(c, CX, cy(1), L(1), L(1) * 0.16, aclarar(k, 0.35)); if (!madera) elipse(c, CX, cy(1) + 1, L(1) * 0.84, L(1) * 0.12, oscurecer(k, 0.42));
        hecho.forEach((v, i) => { if (v < 0.98 && !p.hecho) { c.globalAlpha = 0.5 + Math.sin(t * 5 + i) * 0.2; elipse(c, CX - L(i / (N - 1)) - 18, cy(i / (N - 1)), 4, 4, '#fff3b8'); c.globalAlpha = 1; } }); gotas.dibujar(c);
        if (!p.hecho) { const r = L(limitar((372 - my) / ALTO, 0, 1)); if (madera) { trazo(c, '#8f9db1', 9, c => { c.moveTo(CX + r, my); c.lineTo(CX + r + 66, my + 14); }); trazo(c, '#a9764f', 16, c => { c.moveTo(CX + r + 60, my + 13); c.lineTo(CX + r + 120, my + 26); }); U.mano(c, CX + r + 108, my + 6, yo(), 1, 1.1); } else { U.mano(c, CX + r + 16, my - 10, yo(), 1, 0.5); U.mano(c, CX - r - 16, my - 10, yo(), -1, -0.5); } } else destellos(c, CX, 260, t); barra(c, p.v);
      } }; return p;
  },
};
function letrero(c, txt, x, y) { c.font = '700 17px Baloo, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#4b3a4a'; c.fillText(txt, x, y); }
function gota(c, k, r) { banda(c, [aclarar(k, 0.4), oscurecer(k, 0.1)], 0, -r, 0, r, c => { c.moveTo(0, -r * 1.3); c.bezierCurveTo(r * 0.5, -r * 0.5, r, 0, r, r * 0.35); c.bezierCurveTo(r, r * 1.2, -r, r * 1.2, -r, r * 0.35); c.bezierCurveTo(-r, 0, -r * 0.5, -r * 0.5, 0, -r * 1.3); }); elipse(c, -r * 0.35, r * 0.2, r * 0.16, r * 0.28, 'rgba(255,255,255,.7)'); }
