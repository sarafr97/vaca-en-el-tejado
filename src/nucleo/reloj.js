// Paso del tiempo y color de la luz.
import { DIAS_ESTACION, DURACION_DIA, HORA_DESPERTAR } from '../config.js';
import { ESTACIONES, LUZ_DEL_DIA, TARDE_DE } from '../datos/estaciones.js';
import { juego, fecha } from './estado.js';
import { pasarNoche, regarLluvia } from './huerta.js';
import { lluviaHoy, tiempoAhora } from './clima.js';
import { nocheAnimales } from './animales.js';
import { amaneceSucesos } from './sucesos.js';
import { repartirCorreo } from './correo.js';
import { amaneceComercios } from './comercios.js';
import { avisar } from './eventos.js';
import { mezclar, mezclaNum } from './util.js';

/** destino: días de más que avanza el calendario. */
function pasarDia(destino = 0) {
  avisar('anochece'); // quien ayuda termina lo que le quedaba
  const antes = fecha().indice, llovio = lluviaHoy(); if (llovio) regarLluvia(); // aunque se duerma antes de que caiga
  juego.partida.dia++; juego.partida.calendario.salto += destino; pasarNoche(llovio); nocheAnimales(); amaneceSucesos(); amaneceComercios(); repartirCorreo();
  avisar('dia');
  if (fecha().indice !== antes) avisar('estacion');
}
/** Avanza el reloj; dt en segundos reales. */
export function avanzar(dt) {
  const p = juego.partida;
  p.minuto += dt * 1440 / (DURACION_DIA[p.ajustes.dia] * 60);
  if (p.minuto >= 1440) { p.minuto -= 1440; pasarDia(); }
  if (tiempoAhora().lluvia > 0.3) { if (p.mojado !== p.dia) { p.mojado = p.dia; avisar('llueve'); } regarLluvia(); }
}
/** Adelanta el calendario hasta un día de una estación. Pasa una sola noche: los animales y la huerta no notan el salto. */
export function adelantar(indice, diaEstacion = 1, minuto = HORA_DESPERTAR) {
  const f = fecha(), anio = DIAS_ESTACION * ESTACIONES.length, hoy = f.indice * DIAS_ESTACION + f.diaEstacion - 1, meta = indice * DIAS_ESTACION + diaEstacion - 1;
  pasarDia(((meta - hoy - 1) % anio + anio) % anio); juego.partida.minuto = minuto;
}
/** Hora equivalente en un día de primavera: en verano anochece más tarde y en invierno, antes. */
export function horaSolar(minuto) {
  const h = minuto / 60, s = TARDE_DE[juego.partida ? fecha().estacion.id : 'primavera'], m = [[0, 0], [5 - s / 2, 5], [8 - s / 2, 8], [12.5, 12.5], [19.2 + s, 19.2], [Math.min(23.7, 22 + s), 22], [24, 24]], i = Math.max(1, m.findIndex(k => k[0] > h)), [a, b] = [m[i - 1], m[i]];
  return a[1] + (b[1] - a[1]) * (h - a[0]) / (b[0] - a[0]);
}
/** Dormir: salta a la mañana siguiente (o a la de hoy, si ya es de madrugada). */
export function dormir() {
  const p = juego.partida;
  if (p.minuto >= HORA_DESPERTAR - 60) pasarDia();
  p.minuto = HORA_DESPERTAR;
}
/** Color ambiente y fuerza de las luces en un minuto dado. */
export function luzEn(minuto) {
  const h = horaSolar(minuto), i = Math.max(1, LUZ_DEL_DIA.findIndex(k => k[0] > h)), a = LUZ_DEL_DIA[i - 1], b = LUZ_DEL_DIA[i];
  const t = (h - a[0]) / (b[0] - a[0]);
  return { color: mezclar(a[1], b[1], t), noche: mezclaNum(a[2], b[2], t) };
}
