// Elige qué dice cada vecino según la amistad, la hora, la estación y lo que ya ha contado.
import { VECINOS, NIVELES_AMISTAD } from '../datos/vecinos.js';
import { FRASES_FIESTA } from '../datos/misiones.js';
import { juego, personaje, fecha } from './estado.js';
import { FRASES_DE_FIESTA } from '../datos/fiestas.js';
import { reunidos } from './fiestas.js';
import { sucesoHoy } from './sucesos.js';
import { FRASES_RARAS } from '../datos/especiales.js';
import { loMasRaro, nombrePieza } from './especiales.js';
import { SUCESOS } from '../datos/sucesos.js';
import { AUSENCIA } from '../datos/correo.js';
import { tiempoAhora } from './clima.js';
import { elegir } from './util.js';
export { VECINOS, NIVELES_AMISTAD };
export const completa = t => t.replaceAll('{n}', personaje().nombre).replaceAll('{p}', juego.partida.pueblo);
const LLUVIA = { // con el paraguas abierto
  jacinta: 'Hoy riega el cielo. Yo, mientras, reviso si lo hace bien.', teo: 'He contado siete charcos. Quedan cinco. En los otros dos ya he saltado.', bruna: 'Lluvia fina y tejado nuevo: ahí se ve quién es carpintera.', amadeo: 'He traído el paraguas. Lo raro es que sea el mío.', noor: 'Los gatos se han metido bajo el toldo del puesto. Mira qué dignidad.',
  iker: 'Esto en alta mar no es lluvia. Es humedad con ganas.', carmela: 'Con lluvia el pan se queda blando. Y yo, sentimental.', salma: 'Mañana la huerta habrá dado un estirón. El agua de lluvia es otra cosa.', nadia: 'Mi paraguas tiene un agujero. Es para medir cuánto llueve.', candela: 'Escucha el toldo. Eso es una batería.', fermin: 'Con lluvia las aspas pesan el doble y yo la mitad. Será la humedad.',
};
export function FRASES_DE(id, corazones) {
  const V = VECINOS[id], v = juego.partida.vecinos[id], h = juego.partida.minuto / 60;
  if (juego.partida.fiesta === juego.partida.dia) return completa(elegir(FRASES_FIESTA[id]));
  const au = juego.partida.ausencia; if (au?.dia === juego.partida.dia && !au.dicho[id] && AUSENCIA[id]) { au.dicho[id] = 1; return completa(elegir([AUSENCIA[id]].flat()).replaceAll('{d}', au.n)); } // llevas días sin venir
  const fiesta = reunidos(); if (fiesta && Math.random() < 0.75) return completa(elegir(FRASES_DE_FIESTA[fiesta][id]));
  const raro = loMasRaro(); if (raro && Math.random() < 0.3) return completa(elegir(FRASES_RARAS[id]).replaceAll('{c}', nombrePieza(raro)));
  const s = sucesoHoy(); if (s && Math.random() < 0.4) return completa(elegir(SUCESOS[s.id].frases));
  if (tiempoAhora().lluvia > 0.3 && Math.random() < 0.4) return completa(LLUVIA[id]);
  if (Math.random() < 0.28) { const m = V.momentos, op = [...(h < 11 ? m.manana : h > 19.5 || h < 5 ? m.noche : []), ...m[fecha().estacion.id]]; return completa(elegir(op)); }
  // Primero lo que aún no ha contado, y de lo más personal a lo menos
  let quedan = V.frases.map((f, i) => [f[0], i]).filter(([n, i]) => n <= corazones && !v.dichas.includes(i)); if (!quedan.length) { v.dichas = []; quedan = V.frases.map((f, i) => [f[0], i]).filter(([n]) => n <= corazones); }
  const alto = Math.max(...quedan.map(q => q[0])), i = elegir(quedan.filter(q => q[0] === alto || Math.random() < 0.3))[1]; v.dichas.push(i); return completa(V.frases[i][1]);
}
