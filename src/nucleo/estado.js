// Estado de la partida (lo que se guarda) y de la sesión (lo que no).
import { VERSION_PARTIDA, CASILLA, DIAS_ESTACION } from '../config.js';
import { LLEGADA } from '../datos/mapa.js';
import { REGALO, COLUMNAS, FILAS } from '../datos/cultivos.js';
import { INTERIORES, BAUL_INICIAL } from '../datos/muebles.js';
import { crearNegocio } from '../datos/negocio.js';
import { crearComercios } from '../datos/comercios.js';
import { FIJAS } from '../datos/construir.js';
import { VECINOS } from '../datos/vecinos.js';
import { crearFiestas } from '../datos/fiestas.js';
import { ESTACIONES, DIAS_SEMANA } from '../datos/estaciones.js';

/** Zonas de fuera: hacia dónde mira cada estatua, si se abrió la trampilla, teselas puestas, cometa elegida, lo recogido en barca y la petanca. */
export const crearZonas = () => ({ estatuas: [1, 3, 0, 2], cofre: false, vistas: [], mosaico: 0, cometa: null, flota: { dia: 0, hechos: [] }, petanca: { jugadas: 0, ganadas: 0, premio: 0 } });
export const juego = { partida: null };
// ventanas: cuántas ventanas hay abiertas. Con alguna abierta, el tiempo se para.
// local: tu último local pisado; es el que atiende quien juega.
export const sesion = { jugando: false, ventanas: 0, negocio: null, local: 'local' };
export const enPausa = () => !sesion.jugando || sesion.ventanas > 0;

export function crearPartida({ nombre, talento, apariencia, pueblo }) {
  return {
    version: VERSION_PARTIDA, pueblo, dia: 1, minuto: 8 * 60, monedas: 100,
    // Hasta cuatro (datos/equipo.js). casa: 'casa' o una parcela; tarea: lo que hace cuando se lleva a otra persona; sitio: la zona de su huerta o granja (null, la del pueblo); rutina y aficion: su vida en casa (datos/hogar.js; sin aficion, la de su talento); hoy y ayer: lo que ha hecho
    personajes: [{ nombre, talento, apariencia, casa: 'casa', tarea: 'libre', sitio: null, rutina: 'mixta', aficion: null, hoy: null, ayer: null, x: LLEGADA.x * CASILLA, y: LLEGADA.y * CASILLA, dir: 'arriba' }],
    activo: 0,
    inventario: { ...REGALO }, semilla: 'rabano',
    huerta: Array.from({ length: COLUMNAS * FILAS }, () => ({ a: false, c: null, d: 0, r: false })),
    lugar: null, // interior en el que se está: null, 'casa', 'local' o la casa de un vecino
    interiores: Object.fromEntries(Object.entries(INTERIORES).map(([k, f]) => [k, f()])), baul: { ...BAUL_INICIAL },
    fachadas: {}, recetas: {}, // cambios de cada edificio; mejores estrellas por receta
    vecinos: Object.fromEntries(Object.keys(VECINOS).map(k => [k, { p: 0, visto: false, hablo: 0, regalo: 0, dichas: [] }])), // amistad y último día de charla y regalo
    misiones: { h1: { e: 'activa', n: 0 } }, seguir: 'h1', // e: 'activa' o 'hecha'
    recados: { dia: 0, lista: [] }, campo: { dia: 0, hechos: [] }, // tablón y cosas ya recogidas hoy
    coleccion: {}, sabidas: [], cana: false, fiesta: 0, // piezas encontradas, recetas aprendidas, día de la merienda
    negocio: crearNegocio(), negocios: {}, // el de la plaza y los comprados en Valdetoldos (local2 y local3)
    comercios: crearComercios(), // las tiendas de los vecinos (nucleo/comercios.js)
    mascotas: [], prendas: [], // animales adoptados y ropa hecha en el telar
    granja: { gallinero: 0, establo: 0, colmenar: 0, animales: [], prado: 0, cria: null, telar: false, sig: 1 }, // nivel de cada edificio y animales
    obras: Object.fromEntries(FIJAS.map(k => [k, { suelo: {}, muro: {}, techo: {}, muebles: [], alta: { suelo: {}, muro: {}, techo: {}, muebles: [], hecha: false }, plano: null, hecha: false }])), // casas construidas pieza a pieza
    casas: {}, // placa de cada casa habitada: nombre, color y dibujo (nucleo/hogar.js)
    solares: {}, // obras sueltas, fuera de las parcelas de cuerda (nucleo/solares.js)
    recursos: {}, herramientas: 1, pintura: 20, notaBruna: false, notaGente: false, // día en que se recogió cada árbol o roca, nivel de hacha y pico, pinceladas
    tren: { nombre: '', color: 0, viajes: 0, estaciones: [], carga: 0 },
    crece: { hechas: {}, dado: {}, inquilina: null, nota: false, botella: 0 }, // obras del pueblo (día en que se terminaron), materiales aportados y quién vive en tu parcela
    novedad: false, // si ya se ha contado que el refugio está abierto
    calendario: { salto: 0, carta: false }, mojado: 0, // días que se ha adelantado el calendario, si llegó la carta y último día de lluvia
    fiestas: crearFiestas(), // recuerdos y adornos de las fiestas de cada estación
    zonas: crearZonas(), sucesos: crearSucesos(), correo: { cola: [], enviadas: {} }, // sorpresas del pueblo y cartas del buzón
    album: crearAlbum(), // fotos hechas, recuerdos conseguidos y premios cobrados
    especiales: { color: false, gigante: false, van: 0, sabidos: {}, fallos: [], hitos: [] }, // huerta: si ya salió el primer color y el primer gigante, plantas sin mutación, híbridos descubiertos, mezclas que no casan y premios
    ultima: 0, ausencia: null, // cuándo se jugó por última vez (hora real) y si se acaba de volver tras varios días
    farol: false, tutorial: 0, // paso actual; -1 = terminado
    ajustes: { dia: 'normal', zoom: 1, sonido: true, graficos: 'auto' },
  };
}
/** fotos: datos de cada una (la imagen va aparte, ver nucleo/album.js); sellos: por recuerdo, su foto y sus estrellas. */
export const crearAlbum = () => ({ fotos: [], sellos: {}, hitos: [] });
/** hoy: el suceso del día; vistos: cuántas veces cada uno; oveja: la que se llevó el OVNI; perro: el que ronda la plaza; mapa: tesoro que se busca. */
export const crearSucesos = () => ({ hoy: null, vistos: {}, sorteo: 0, primera: false, ultimo: null, oveja: null, perro: null, meteoritos: [], cayeron: 0, mapa: null, chubasco: null, hitos: [] });
/** ¿Está terminada una obra del pueblo? (datos/pueblo.js) */
export const levantada = id => { const p = juego.partida; if (!p) return false; if (id === 'toldos') return p.comercios.abre != null; const c = p.comercios.lotes[id]; return c ? c.hecha : p.crece.hechas[id] != null; };
/** Zonas a las que se llega andando sin hacer ninguna obra. Su obra arregla el camino (arco, faroles, andar más deprisa, viaje desde el mapa); lo que hay en ellas se puede usar siempre. */
export const LIBRES = ['playa', 'bosque', 'molino', 'puente', 'olivar', 'vinedo', 'sierra', 'salinas', 'dehesa', 'almendral', 'termas', 'mina'];
export const aMano = id => (LIBRES.includes(id) ? !!juego.partida : levantada(id));
/** ¿Se ha estado ya en esta zona? En el mapa del menú deja de estar tapada. */
export const vista = id => levantada(id) || !!juego.partida?.zonas.vistas.includes(id);
/** ¿Vive ya en el pueblo? Los nuevos llegan la mañana siguiente a tener casa. */
export function llegado(id) {
  const V = VECINOS[id], p = juego.partida; if (!V.llega) return true; if (!p) return false;
  const dia = V.llega === 'parcela' ? p.crece.inquilina?.dia : p.crece.hechas[V.llega]; return dia != null && p.dia > dia;
}
export const vecinosAqui = () => Object.keys(VECINOS).filter(llegado);
export const personaje = () => juego.partida.personajes[juego.partida.activo];

/** Fecha del calendario. "dia" cuenta los días jugados; el calendario puede ir por delante si se ha adelantado. */
export function fecha(p = juego.partida) {
  const d = p.dia - 1 + p.calendario.salto, i = Math.floor(d / DIAS_ESTACION) % ESTACIONES.length;
  return { indice: i, estacion: ESTACIONES[i], diaEstacion: d % DIAS_ESTACION + 1, semana: DIAS_SEMANA[d % 7], anio: Math.floor(d / (DIAS_ESTACION * ESTACIONES.length)) + 1 };
}
export const horaTexto = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60 / 10) * 10).padStart(2, '0')}`;
