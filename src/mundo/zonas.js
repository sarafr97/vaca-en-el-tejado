// Qué hay en cada punto del pueblo: río, plaza, caminos y huerta. En unidades del mapa.
import { CASILLA as T } from '../config.js';
import { RIO, PLAZA, CAMINOS, HUERTA, DESEMBOCADURA, EDIFICIOS } from '../datos/mapa.js';
import { GRANJA } from '../datos/animales.js';
import { enAnden, enVia } from '../datos/tren.js';
import { PARCELAS } from '../datos/construir.js';
import { cubre } from '../nucleo/solares.js';
import { muestrear } from '../arte/lienzo.js';

const enMundo = p => p.map(([x, y]) => [x * T, y * T]);
export const RIO_PUNTOS = muestrear(enMundo(RIO.puntos), 20);
const NORTE_PUNTOS = muestrear(enMundo([[41, -46], [42.6, -22], [42, -2], [41.8, 1]]), 20);
const NORTE_LEJOS = muestrear(enMundo([[40, -62], [40.6, -54], [41, -46]]), 20);
const MAR_PUNTOS = muestrear(enMundo(DESEMBOCADURA), 20);
const CAMINOS_M = CAMINOS.map(k => ({ ancho: k.ancho * T, m: muestrear(enMundo(k.puntos), 12), monte: k.monte, calle: k.calle, nuevo: k.nuevo }));
const dist = (x, y, lista) => { let d = 1e9; for (const [a, b] of lista) { const q = (a - x) ** 2 + (b - y) ** 2; if (q < d) d = q; } return Math.sqrt(d); };
export const enRio = (x, y, margen = 0) => Math.min(dist(x, y, RIO_PUNTOS), y > 1440 ? dist(x, y, MAR_PUNTOS) : y < 0 ? Math.min(dist(x, y, NORTE_PUNTOS), y < -1408 ? dist(x, y, NORTE_LEJOS) : 1e9) : 1e9) < RIO.ancho * T / 2 + margen;
export const enPlaza = (x, y, margen = 0) => Math.hypot((x - PLAZA.x * T) / (PLAZA.rx * T + margen), (y - PLAZA.y * T) / (PLAZA.ry * T + margen)) < 1;
export const enCamino = (x, y, margen = 0) => CAMINOS_M.some(k => dist(x, y, k.m) < k.ancho / 2 + margen);
/** Sin las calles de Valdetoldos: con estos se repartieron los árboles y las rocas de siempre, que no se deben mover. */
export const enCaminoViejo = (x, y, margen = 0) => CAMINOS_M.some(k => !k.calle && !k.nuevo && dist(x, y, k.m) < k.ancho / 2 + margen);
/** Los que había antes de llegar el tren. */
export const enCaminoDeAntes = (x, y, margen = 0) => CAMINOS_M.some(k => !k.nuevo && dist(x, y, k.m) < k.ancho / 2 + margen);
/** Los caminos nuevos y la vía del tren, con sus andenes: aquí no se deja ni un árbol ni una roca. */
export const despejado = (x, y, margen = 0) => CAMINOS_M.some(k => k.nuevo && dist(x, y, k.m) < k.ancho / 2 + margen) || enVia(x / T, y / T, 1 + margen / T) || enAnden(x / T, y / T, margen / T);
export const enCalle = (x, y, margen = 0) => CAMINOS_M.some(k => k.calle && dist(x, y, k.m) < k.ancho / 2 + margen);
/** Solo los que se pueden empedrar, y la plaza. */
export const enCaminoPueblo = (x, y) => enPlaza(x, y) || CAMINOS_M.some(k => !k.monte && dist(x, y, k.m) < k.ancho / 2 + 4);
/** Los de fuera del pueblo. */
export const enCaminoMonte = (x, y) => CAMINOS_M.some(k => k.monte && dist(x, y, k.m) < k.ancho / 2 + 4);
export const enHuerta = (x, y, margen = 0) => x > HUERTA.x * T - margen && x < (HUERTA.x + HUERTA.ancho) * T + margen && y > HUERTA.y * T - margen && y < (HUERTA.y + HUERTA.alto) * T + margen;
export const enGranja = (x, y, margen = 0) => x > GRANJA.x * T - margen && x < (GRANJA.x + GRANJA.ancho) * T + margen && y > GRANJA.y * T - margen && y < (GRANJA.y + GRANJA.alto) * T + margen;
/** Terreno donde el pueblo puede levantar un edificio: se deja libre desde el principio. */
export const enSolarPueblo = (x, y, margen = 0) => EDIFICIOS.some(b => b.obra && Math.abs(x - b.x * T) < b.ancho * T / 2 + margen && y < (b.y + 1.4) * T + margen && y > (b.y - b.fondo) * T - margen);
/** Parcela para construir en la que cae un punto, o undefined. En las obras sueltas solo cuenta lo que hay construido. */
export const parcelaEn = (x, y, margen = 0) => Object.keys(PARCELAS).find(k => { const P = PARCELAS[k]; return x > P.x * T - margen && x < (P.x + P.ancho) * T + margen && y > P.y * T - margen && y < (P.y + P.fondo) * T + margen && (!P.libre || cubre(k, x / T, y / T, margen / T)); });
