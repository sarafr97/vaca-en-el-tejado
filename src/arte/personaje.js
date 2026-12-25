// Dibujo de los personajes, por código. El origen (0,0) son los pies.
// Se usa en la pesca, que se ve de lado; en el pueblo la gente es 3D (tres/gente.js).
import { oscurecer, aclarar, mezclar } from '../nucleo/util.js';

const TAU = Math.PI * 2;

const elipse = (c, x, y, rx, ry, color, giro = 0) => {
  c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, giro, 0, TAU); c.fill();
};
const caja = (c, x, y, w, h, r, color) => {
  c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
};
const trazo = (c, color, ancho, fn) => {
  c.strokeStyle = color; c.lineWidth = ancho; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); fn(c); c.stroke();
};
const forma = (c, color, fn) => { c.fillStyle = color; c.beginPath(); fn(c); c.fill(); };

/** Dibuja un personaje completo en el contexto dado. */
export function dibujarPersonaje(c, ap, dir = 'abajo', { paso = 0, parpadeo = false } = {}) {
  const piel = ap.piel, pielO = oscurecer(ap.piel, 0.16);
  const ropa = ap.colorRopa, ropaO = oscurecer(ropa, 0.18), ropaC = aclarar(ropa, 0.35);
  const lado = dir === 'lado', atras = dir === 'arriba';
  const bote = -Math.abs(paso) * 1.3;

  // --- Piernas y zapatos ---
  const vestido = ap.ropa === 'vestido';
  const pantalon = vestido ? piel : ap.ropa === 'peto' ? ropa : mezclar('#6d6f96', ropa, 0.18);
  const zapato = '#7a5560';
  const pierna = (x, alza, atrasada) => {
    const col = atrasada ? oscurecer(pantalon, 0.2) : pantalon;
    caja(c, x - 3.4, -17, 6.8, 14.5 - alza, 3, col);
    caja(c, x - (lado ? 3.4 : 3.8), -5.2 - alza, lado ? 9 : 7.6, 5.4, 2.7, atrasada ? oscurecer(zapato, 0.2) : zapato);
  };
  if (lado) {
    pierna(-paso * 5, Math.max(0, -paso) * 2.4, true);
    pierna(paso * 5, Math.max(0, paso) * 2.4, false);
  } else {
    pierna(-4.3, Math.max(0, paso) * 3.6, false);
    pierna(4.3, Math.max(0, -paso) * 3.6, false);
  }

  c.save();
  c.translate(0, bote);
  if (!atras) pelo(c, ap, dir, 'detras');
  if (ap.detalle === 'mochila' && !atras) mochila(c, ap, dir);

  // --- Brazos ---
  const manga = { camiseta: ropa, peto: '#fff3df', vestido: ropa, jersey: ropa, chaleco: '#fff6e8' }[ap.ropa];
  const corta = ap.ropa === 'camiseta' || vestido;
  const brazo = (x, giro, oscuro) => {
    c.save(); c.translate(x, -29.5); c.rotate(giro);
    const m = oscuro ? oscurecer(manga, 0.16) : manga, p = oscuro ? pielO : piel;
    caja(c, -2.7, 0, 5.4, 15.5, 2.7, p);
    caja(c, -3.1, -1.4, 6.2, corta ? 7.5 : 12.6, 3, m);
    c.restore();
  };
  if (lado) brazo(1, paso * 0.65, true);
  else { brazo(-9.2, 0.2 + paso * 0.16, false); brazo(9.2, -0.2 + paso * 0.16, false); }

  // --- Cuerpo ---
  const an = lado ? 7.4 : 9.4;
  const torso = (color, abajo = -13, vuelo = 0.6) => forma(c, color, c => {
    c.moveTo(-an + 2.4, -33); c.lineTo(an - 2.4, -33);
    c.quadraticCurveTo(an, -32.5, an + 0.2, -28);
    c.lineTo(an + vuelo, abajo - 2); c.quadraticCurveTo(an + vuelo, abajo, an + vuelo - 2.5, abajo + 0.4);
    c.quadraticCurveTo(0, abajo + 1.8, -an - vuelo + 2.5, abajo + 0.4);
    c.quadraticCurveTo(-an - vuelo, abajo, -an - vuelo, abajo - 2);
    c.lineTo(-an - 0.2, -28); c.quadraticCurveTo(-an, -32.5, -an + 2.4, -33);
  });
  if (ap.ropa === 'camiseta') {
    torso(ropa);
    if (!lado && !atras) elipse(c, 0, -23.5, 2.6, 2.6, ropaC);
    trazo(c, ropaO, 1, c => { c.moveTo(-an, -14.6); c.quadraticCurveTo(0, -12.6, an, -14.6); });
  } else if (ap.ropa === 'jersey') {
    torso(ropa);
    [-27.5, -22.5, -17.5].forEach(y => trazo(c, ropaC, 2, c => { c.moveTo(-an + 0.6, y); c.quadraticCurveTo(0, y + 1.6, an - 0.6, y); }));
    if (!atras) caja(c, -5, -34.4, 10, 3.6, 1.8, ropaO);
  } else if (ap.ropa === 'vestido') {
    torso(ropa, -8, 4);
    trazo(c, ropaC, 1.8, c => { c.moveTo(-an - 3, -10.6); c.quadraticCurveTo(0, -8.6, an + 3, -10.6); });
    trazo(c, ropaO, 1.8, c => { c.moveTo(-an + 0.2, -21); c.quadraticCurveTo(0, -19.6, an - 0.2, -21); });
    if (!atras && !lado) { elipse(c, -3, -32, 3.4, 2, '#fff6e8', 0.3); elipse(c, 3, -32, 3.4, 2, '#fff6e8', -0.3); }
  } else if (ap.ropa === 'chaleco') {
    torso('#fff6e8');
    if (lado || atras) torso(ropa);
    else {
      forma(c, ropa, c => { c.roundRect(-an - 0.4, -32.6, 6.8, 20.4, 2.4); });
      forma(c, ropa, c => { c.roundRect(an - 6.4, -32.6, 6.8, 20.4, 2.4); });
      [-27, -22.5, -18].forEach(y => elipse(c, 0, y, 0.8, 0.8, '#d9b99a'));
    }
  } else { // peto
    torso('#fff3df');
    forma(c, ropa, c => { c.roundRect(-an - 0.6, -21, (an + 0.6) * 2, 9, 3); });
    if (atras) {
      trazo(c, ropa, 2.4, c => { c.moveTo(-5.5, -32); c.lineTo(4, -20); c.moveTo(5.5, -32); c.lineTo(-4, -20); });
    } else {
      caja(c, lado ? -1 : -5.8, -27.5, lado ? 8 : 11.6, 9, 2, ropa);
      trazo(c, ropa, 2.4, c => { c.moveTo(lado ? 0 : -5.4, -32); c.lineTo(lado ? 0 : -4.8, -26); if (!lado) { c.moveTo(5.4, -32); c.lineTo(4.8, -26); } });
      if (!lado) { caja(c, -3, -24.4, 6, 4.4, 1.4, ropaO); elipse(c, -4.7, -26, 0.9, 0.9, '#ffe7a8'); elipse(c, 4.7, -26, 0.9, 0.9, '#ffe7a8'); }
    }
  }
  if (lado) brazo(-0.5, -paso * 0.65, false);
  if (ap.detalle === 'mochila' && atras) mochila(c, ap, dir);

  // --- Cabeza ---
  const cx = lado ? 1 : 0;
  if (!lado) { elipse(c, -14, -42, 2.8, 3.4, atras ? piel : pielO); elipse(c, 14, -42, 2.8, 3.4, atras ? piel : pielO); }
  forma(c, piel, c => {
    c.moveTo(cx - 14.6, -45);
    c.bezierCurveTo(cx - 14.6, -61, cx + 14.6, -61, cx + 14.6, -45);
    c.bezierCurveTo(cx + 14.6, -34, cx + 7, -30.6, cx, -30.6);
    c.bezierCurveTo(cx - 7, -30.6, cx - 14.6, -34, cx - 14.6, -45);
  });
  if (!atras) cara(c, ap, lado, parpadeo, pielO);

  // --- Pañuelos, pelo y sombrero ---
  if (ap.detalle === 'bufanda' || ap.detalle === 'panuelo') cuello(c, ap, dir);
  if (atras) pelo(c, ap, dir, 'detras');
  pelo(c, ap, dir, 'delante');
  if (ap.detalle === 'gafas' && !atras) gafas(c, lado);
  if (ap.detalle === 'gafasol' && !atras) for (const x of lado ? [6.4] : [-5.6, 5.6]) { elipse(c, x, -43.6, 4.4, 3.8, ap.colorAccesorio); elipse(c, x, -43.6, 3.5, 3, '#4b3a4a'); }
  sombrero(c, ap, dir);
  c.restore();
}

function cara(c, ap, lado, parpadeo, pielO) {
  const oscura = parseInt(ap.piel.slice(1, 3), 16) < 0x90; // contraste de la mirada en pieles oscuras
  const ojos = lado ? [8.6] : [-5.8, 5.8];
  for (const x of ojos) {
    if (parpadeo) trazo(c, '#4a3340', 1.3, c => { c.moveTo(x - 2, -41.4); c.quadraticCurveTo(x, -40, x + 2, -41.4); });
    else {
      if (oscura) elipse(c, x, -41.6, lado ? 2.6 : 3, 3.8, '#fff3e6');
      elipse(c, x, -41.6, lado ? 1.8 : 2.1, 3, '#4a3340');
      elipse(c, x + 0.6, -42.8, 0.8, 1, '#fff');
    }
  }
  c.globalAlpha = 0.38;
  (lado ? [8] : [-9.4, 9.4]).forEach(x => elipse(c, x, -36.6, 2.7, 1.7, '#f0705f'));
  c.globalAlpha = 1;
  if (lado) { elipse(c, 15.2, -39.4, 1.5, 1.3, ap.piel); elipse(c, -2.5, -41, 2.6, 3.3, pielO); }
  const bx = lado ? 11 : 0;
  trazo(c, mezclar(pielO, '#8a3a44', 0.55), 1.2, c => { c.moveTo(bx - 2, -36.4); c.quadraticCurveTo(bx, -34.6, bx + 2, -36.4); });
}

// --- Peinados: "detras" va bajo la cabeza; "delante", encima ---
function pelo(c, ap, dir, capa) {
  const e = ap.peinado, k = ap.pelo, o = oscurecer(k, 0.2), l = aclarar(k, 0.22);
  const lado = dir === 'lado', atras = dir === 'arriba';
  if (capa === 'detras') {
    const largo = { bob: -30, melena: -19 }[e];
    if (largo) {
      if (lado) forma(c, o, c => { c.moveTo(4, -56); c.bezierCurveTo(-20, -60, -18, -40, -16.5, largo); c.quadraticCurveTo(-9, largo + 3, -3, largo - 1); c.lineTo(4, -44); });
      else forma(c, atras ? k : o, c => { c.moveTo(-16.6, -46); c.bezierCurveTo(-18, -62, 18, -62, 16.6, -46); c.quadraticCurveTo(18.6, -36, 16, largo); c.quadraticCurveTo(0, largo + 4, -16, largo); c.quadraticCurveTo(-18.6, -36, -16.6, -46); });
    }
    if (e === 'coleta') {
      if (lado) forma(c, o, c => { c.moveTo(-10, -55); c.bezierCurveTo(-27, -58, -25, -38, -19, -28); c.bezierCurveTo(-17, -36, -14, -42, -10, -46); });
      else if (!atras) forma(c, o, c => { c.moveTo(8, -56); c.bezierCurveTo(25, -58, 23, -38, 18, -30); c.bezierCurveTo(17, -38, 14, -44, 8, -48); });
    }
    if (e === 'mono' && !['paja', 'gorro', 'boina', 'orejitas', 'navidad'].includes(ap.sombrero)) elipse(c, lado ? -7 : 0, -62, 6.6, 6, o);
    if (e === 'rizado') {
      const n = lado ? [[-14, -50], [-16, -42], [-13, -35], [-6, -60], [4, -61]] : [[-15, -50], [-17, -42], [-14, -35], [15, -50], [17, -42], [14, -35], [-8, -60], [8, -60], [0, -62]];
      n.forEach(([x, y]) => elipse(c, x, y, 6.4, 6.4, atras ? k : o));
    }
    if (e === 'trenzas' && !atras) (lado ? [-8] : [-15, 15]).forEach(x => trenza(c, x, k, o));
    return;
  }

  // Base de pelo sobre la cabeza
  const color = e === 'rapado' ? mezclar(k, ap.piel, 0.42) : k;
  if (atras) {
    forma(c, color, c => { c.moveTo(-15.2, -43); c.bezierCurveTo(-16.6, -63, 16.6, -63, 15.2, -43); c.bezierCurveTo(14, -34, 7, -32.4, 0, -32.4); c.bezierCurveTo(-7, -32.4, -14, -34, -15.2, -43); });
    if (e !== 'rapado') trazo(c, o, 1, c => { c.moveTo(-5, -44); c.quadraticCurveTo(-5, -38, -3, -35); c.moveTo(5, -46); c.quadraticCurveTo(6, -40, 4, -36); });
  } else if (lado) {
    forma(c, color, c => {
      c.moveTo(14.6, -48.5); c.bezierCurveTo(14, -63.5, -16, -64, -15.2, -44);
      c.bezierCurveTo(-15, -37, -12, -34, -7.4, -33.6); c.quadraticCurveTo(-4, -37, -4.4, -44.5);
      c.quadraticCurveTo(1, -45, 3, -50.5); c.quadraticCurveTo(9, -47.6, 14.6, -48.5);
    });
  } else if (e === 'rapado') {
    forma(c, color, c => { c.moveTo(-14.8, -46); c.bezierCurveTo(-15.6, -62.4, 15.6, -62.4, 14.8, -46); c.quadraticCurveTo(10, -52, 0, -52); c.quadraticCurveTo(-10, -52, -14.8, -46); });
  } else if (e === 'bob' || e === 'trenzas') { // flequillo recto
    forma(c, color, c => { c.moveTo(-15.6, -40); c.bezierCurveTo(-17.6, -64, 17.6, -64, 15.6, -40); c.quadraticCurveTo(13, -43, 12, -47.4); c.quadraticCurveTo(0, -44.6, -12, -47.4); c.quadraticCurveTo(-13, -43, -15.6, -40); });
    trazo(c, o, 0.9, c => { c.moveTo(-4, -50); c.lineTo(-4.6, -46.6); c.moveTo(4, -50); c.lineTo(4.6, -46.6); });
  } else if (e === 'melena' || e === 'mono') { // raya en medio
    forma(c, color, c => { c.moveTo(-15.8, -38); c.bezierCurveTo(-17.6, -64, 17.6, -64, 15.8, -38); c.quadraticCurveTo(13.6, -48, 1, -55); c.quadraticCurveTo(-13, -48, -15.8, -38); });
  } else { // raya a un lado
    forma(c, color, c => { c.moveTo(-15.6, -42); c.bezierCurveTo(-17.6, -64, 17.6, -64, 15.6, -42); c.quadraticCurveTo(14, -48, 10, -50.6); c.quadraticCurveTo(0, -44.4, -10.6, -47.6); c.quadraticCurveTo(-13.6, -46, -15.6, -42); });
  }

  if (e === 'rapado') return;
  const conCopa = ['paja', 'gorro', 'boina', 'orejitas', 'navidad'].includes(ap.sombrero); // el sombrero tapa lo que sobresale
  if (e === 'revuelto') {
    const s = lado ? -3 : 0;
    if (!conCopa) [[-9, -55.6, -0.75], [-2.6, -58.4, -0.3], [4.6, -58, 0.35], [10.4, -54.4, 0.9]].forEach(([x, y, g]) => elipse(c, x + s, y, 4.4, 5.2, k, g));
    if (!atras && !lado) [[-10, -48.6, 0.5], [-4, -47.4, 0.25], [3, -47.8, -0.2]].forEach(([x, y, g]) => elipse(c, x, y, 2.4, 4, k, g));
  }
  if (e === 'rizado') {
    const n = atras ? [[-9, -56], [0, -59], [9, -56], [-10, -46], [0, -48], [10, -46], [-6, -38], [6, -38]]
      : lado ? [[-9, -56], [0, -59], [8, -55], [12, -50.5], [-11, -47], [-9, -39]] : [[-12, -53], [-6, -57], [1, -58], [8, -56], [12.6, -51], [-5, -50.6], [3, -51]];
    n.forEach(([x, y]) => elipse(c, x, y, 5.6, 5.2, k));
    n.forEach(([x, y]) => trazo(c, o, 0.8, c => c.arc(x, y, 2.6, 0.4, 3)));
  }
  if (e === 'coleta') {
    if (atras) { forma(c, o, c => { c.moveTo(-5, -53); c.bezierCurveTo(-9, -40, -6, -28, 0, -21); c.bezierCurveTo(6, -28, 9, -40, 5, -53); }); caja(c, -5, -54, 10, 3.6, 1.8, ap.colorAccesorio); }
    else elipse(c, lado ? -11.5 : 10.5, -53, 2.6, 3.2, ap.colorAccesorio, lado ? 0.5 : -0.5);
  }
  if (e === 'mono' && !conCopa) {
    if (atras) elipse(c, 0, -61, 6.8, 6, k);
    caja(c, (lado ? -7 : 0) - 4.4, -59.4, 8.8, 2.8, 1.4, ap.colorAccesorio);
  }
  if (e === 'trenzas' && atras) [-11, 11].forEach(x => trenza(c, x, k, o));
  if (e === 'melena' && atras) trazo(c, o, 1, c => { c.moveTo(-8, -40); c.quadraticCurveTo(-9, -30, -7, -22); c.moveTo(7, -40); c.quadraticCurveTo(9, -30, 7, -22); });
  // Brillo
  c.globalAlpha = 0.55;
  trazo(c, l, 2, c => { const s = lado ? -3 : 0; c.moveTo(-9.4 + s, -51.6); c.quadraticCurveTo(-6.4 + s, -55.4, -1.6 + s, -56); });
  c.globalAlpha = 1;
}
function trenza(c, x, k, o) {
  [-35, -30.4, -26].forEach((y, i) => elipse(c, x, y, 3.8 - i * 0.3, 3.2, i % 2 ? o : k));
  elipse(c, x, -22.6, 2, 1.6, '#fff1cf'); elipse(c, x, -20, 2.3, 2.6, k);
}

function gafas(c, lado) {
  const g = '#6a4a58';
  c.fillStyle = 'rgba(255,255,255,.28)';
  (lado ? [8.8] : [-6, 6]).forEach(x => { c.beginPath(); c.ellipse(x, -41.4, lado ? 3.6 : 4.5, 4.4, 0, 0, TAU); c.fill(); c.strokeStyle = g; c.lineWidth = 1.2; c.stroke(); });
  trazo(c, g, 1.2, c => { if (lado) { c.moveTo(5.2, -42); c.lineTo(-2, -43); } else { c.moveTo(-1.5, -42); c.quadraticCurveTo(0, -43, 1.5, -42); } });
}
function cuello(c, ap, dir) {
  const k = ap.colorAccesorio, o = oscurecer(k, 0.18), lado = dir === 'lado';
  if (ap.detalle === 'bufanda') {
    if (dir !== 'arriba') caja(c, lado ? 0 : 3, -31, 5.4, 13, 2.4, o);
    caja(c, lado ? -8.4 : -10.4, -34.4, lado ? 17.4 : 20.8, 6.2, 3.1, k);
  } else if (dir === 'arriba') forma(c, k, c => { c.moveTo(-9, -33.4); c.lineTo(9, -33.4); c.lineTo(0, -23.5); });
  else {
    caja(c, lado ? -7 : -9, -33.6, lado ? 15.4 : 18, 3.8, 1.9, k);
    forma(c, o, c => { const x = lado ? 6 : 0; c.moveTo(x - 5, -31); c.lineTo(x + 4.6, -31); c.lineTo(x, -24.6); });
  }
}
function mochila(c, ap, dir) {
  const k = ap.colorAccesorio, o = oscurecer(k, 0.2);
  if (dir === 'lado') { caja(c, -15, -32, 9.6, 17, 4, k); caja(c, -16, -24, 5, 8, 2.4, o); }
  else if (dir === 'arriba') { caja(c, -8.6, -32, 17.2, 18, 5, k); caja(c, -6, -23, 12, 7.6, 2.6, o); caja(c, -8.6, -30, 17.2, 3.4, 1.6, aclarar(k, 0.2)); }
  else { caja(c, -11.6, -31, 23.2, 14, 4, o); }
}
function sombrero(c, ap, dir) {
  const s = ap.sombrero, lado = dir === 'lado', atras = dir === 'arriba';
  const k = ap.colorAccesorio, o = oscurecer(k, 0.18);
  if (s === 'paja') {
    elipse(c, 0, -52.4, 22, 6.6, '#dcb571'); elipse(c, 0, -53.4, 21.6, 6, '#f3d596');
    forma(c, '#f7dda3', c => { c.moveTo(-12.4, -54); c.bezierCurveTo(-13, -70, 13, -70, 12.4, -54); c.quadraticCurveTo(0, -50, -12.4, -54); });
    trazo(c, k, 3, c => { c.moveTo(-12.2, -55.4); c.quadraticCurveTo(0, -51.6, 12.2, -55.4); });
  } else if (s === 'boina') {
    elipse(c, lado ? -3 : 3, -58.4, 16, 6.6, k, lado ? -0.12 : 0.14);
    trazo(c, o, 2.2, c => { c.moveTo(-12, -55); c.quadraticCurveTo(0, -52, 12.4, -54.4); });
    trazo(c, o, 2, c => { c.moveTo(3, -64); c.lineTo(4, -67); });
  } else if (s === 'gorro') {
    forma(c, k, c => { c.moveTo(-15, -52); c.bezierCurveTo(-15, -72, 15, -72, 15, -52); });
    caja(c, -16, -55, 32, 6.4, 3.2, aclarar(k, 0.4)); elipse(c, 0, -68, 4.4, 4.2, aclarar(k, 0.55));
  } else if (s === 'coronaflor' || s === 'coronahojas') {
    const flor = s === 'coronaflor', K = flor ? ['#f59db0', '#ffd766', '#fffaf0', '#c3a4e0'] : ['#e8a465', '#d98463', '#eec06f', '#b9553f'];
    for (let i = 0; i < 9; i++) { const x = -13 + i * 3.25, y = -56 - Math.sin(i / 8 * Math.PI) * (atras ? 4 : 1.6); elipse(c, x, y + 1, 2.6, 1.7, '#7dae70'); if (flor) for (let q = 0; q < 5; q++) elipse(c, x + Math.cos(q * 1.257) * 1.7, y + Math.sin(q * 1.257) * 1.7, 1.4, 1.4, K[i % 4]); else elipse(c, x, y - 1, 1.9, 3.2, K[i % 4], (i - 4) * 0.3); if (flor) elipse(c, x, y, 1, 1, '#fff2b8'); }
  } else if (s === 'navidad') {
    forma(c, '#d9534f', c => { c.moveTo(-14.6, -53); c.bezierCurveTo(-14, -70, 4, -74, 15, -66); c.quadraticCurveTo(19, -62, 18, -57); c.quadraticCurveTo(12, -62, 14.6, -53); });
    caja(c, -16, -56, 32, 6.6, 3.3, '#fffaf2'); elipse(c, 18, -56, 4, 4, '#fffaf2');
  } else if (s === 'reno') {
    for (const l of lado ? [-0.4, 0.5] : [-1, 1]) { trazo(c, '#a5744c', 2.4, c => { c.moveTo(l * 8, -58); c.quadraticCurveTo(l * 9, -66, l * 13, -72); c.moveTo(l * 9, -65); c.lineTo(l * 15, -66); }); elipse(c, l * 12, -56, 3.4, 2.2, '#c99b72', l * 0.4); }
    trazo(c, '#d9534f', 2, c => { c.moveTo(-13, -56); c.quadraticCurveTo(0, -61, 13, -56); });
  } else if (s === 'orejitas') {
    for (const l of [-1, 1]) { forma(c, k, c => { c.moveTo(l * 4, -62); c.lineTo(l * 11, -73); c.lineTo(l * 14, -58); }); forma(c, '#fbd3d6', c => { c.moveTo(l * 6.4, -62); c.lineTo(l * 10.6, -69.6); c.lineTo(l * 12, -60); }); }
    forma(c, k, c => { c.moveTo(-15, -52); c.bezierCurveTo(-15, -71, 15, -71, 15, -52); }); caja(c, -16, -55, 32, 5.6, 2.8, aclarar(k, 0.45));
  } else if (s === 'lazo') {
    const x = lado ? -6 : atras ? -8 : 8, y = -59;
    c.save(); c.translate(x, y); c.rotate(atras ? -0.2 : 0.2);
    forma(c, k, c => { c.moveTo(0, 0); c.quadraticCurveTo(-9, -7, -8.6, 0); c.quadraticCurveTo(-9, 6, 0, 0); c.quadraticCurveTo(9, -7, 8.6, 0); c.quadraticCurveTo(9, 6, 0, 0); });
    elipse(c, 0, -0.2, 2.2, 2.4, o); c.restore();
  } else if (s === 'flor') {
    const x = lado ? -3 : atras ? 11 : -11, y = -52.6;
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; elipse(c, x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 2.7, 2.7, k); }
    elipse(c, x, y, 2.1, 2.1, '#ffe08a');
  }
}
