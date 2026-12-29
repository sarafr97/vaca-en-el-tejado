// Constantes generales del juego. Cambia aquí ritmo, tamaños y velocidades.
export const CASILLA = 32;            // lado de una casilla, en unidades del mundo
export const ANCHO_MAPA = 126;        // casillas. El pueblo ocupa 60 x 44; al este quedan el bosque hondo, la sierra y la dehesa
export const ALTO_MAPA = 94;          // hasta la isla
export const MUNDO_W = ANCHO_MAPA * CASILLA; // borde derecho y borde de abajo
export const MUNDO_H = ALTO_MAPA * CASILLA;
// El mundo empieza antes del cero: al oeste están las ruinas y al norte, el molino, el lago y, más arriba, el almendral, las termas y la mina
export const MUNDO_X = -36 * CASILLA, MUNDO_Y = -60 * CASILLA;
export const CELDA = CASILLA / 2;     // celda de colisión: media casilla
export const ESC = 3;                 // sobremuestreo de los dibujos (nitidez)
export const ESC_SUELO = 2;           // sobremuestreo del terreno
export const VEL_ANDAR = 118;         // unidades por segundo
export const VEL_CORRER = 185;
export const ALCANCE = 40;            // distancia para interactuar
export const HORA_DESPERTAR = 7 * 60; // minutos desde medianoche
export const DIAS_ESTACION = 7;
export const SEGUNDOS_AUTOGUARDADO = 20;
export const VERSION_PARTIDA = 19;
export const CLAVE_PARTIDA = 'brisalta.partida';
// Minutos reales que dura un día completo, según el ajuste elegido
export const DURACION_DIA = { corto: 9, normal: 14, largo: 22 };
