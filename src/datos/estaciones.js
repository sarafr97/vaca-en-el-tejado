// Las cuatro estaciones y su paleta. "aire" es lo que flota en el ambiente.
export const ESTACIONES = [
  { id: 'primavera', nombre: 'Primavera', aire: 'petalo',
    hierba: '#b9d99a', hierbaClara: '#cde6ab', hierbaOscura: '#9fc888', camino: '#f0dcb4', caminoBorde: '#d9c08f',
    copas: ['#8fc58c', '#a5d08f', '#7ab58a'], florido: '#f6bccb', flores: ['#f59db0', '#ffe08a', '#fffaf0', '#c3a4e0'], agua: '#9fd6e3', aguaClara: '#c3e9ee' },
  { id: 'verano', nombre: 'Verano', aire: 'polen',
    hierba: '#c3d488', hierbaClara: '#d8e19c', hierbaOscura: '#a5c178', camino: '#f3ddae', caminoBorde: '#dcc088',
    copas: ['#7fb574', '#97c27a', '#6aa677'], florido: '#a9cf7e', flores: ['#ff9d7a', '#ffd766', '#fff6e0', '#f07f92'], agua: '#8dd0e0', aguaClara: '#b9e7ee' },
  { id: 'otono', nombre: 'Otoño', aire: 'hoja',
    hierba: '#d3cc8d', hierbaClara: '#e4d9a0', hierbaOscura: '#bab77c', camino: '#eed6b0', caminoBorde: '#d2b388',
    copas: ['#e8a465', '#eec06f', '#d98463'], florido: '#e2876f', flores: ['#e88a5c', '#f0c565', '#c9849c'], agua: '#98c9d4', aguaClara: '#bfe0e4' },
  { id: 'invierno', nombre: 'Invierno', aire: 'copo',
    hierba: '#e4ecec', hierbaClara: '#f5f8f6', hierbaOscura: '#cbdbdd', camino: '#e9dccb', caminoBorde: '#cfc2b8',
    copas: ['#a9c4b4', '#b9cfbd', '#98b7ae'], florido: '#c6d3cb', flores: ['#e79aa8', '#fffaf5'], agua: '#a9cfdf', aguaClara: '#d8eef3', nieve: true },
];
export const DIAS_SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

// Horas que se adelanta (-) o se retrasa (+) el atardecer en cada estación. El amanecer cambia la mitad.
export const TARDE_DE = { primavera: 0, verano: 1.5, otono: -0.8, invierno: -2 };
// El tiempo que hace: [día de la estación, qué pasa, desde, hasta]. Cada año toca una de las dos listas.
// En los días de fiesta nunca llueve; el resto de los días hace sol.
export const TIEMPO = {
  primavera: [[[3, 'lluvia', 10, 16.5], [4, 'nublado', 7, 13]], [[2, 'lluvia', 13, 19], [4, 'lluvia', 8, 13]]],
  verano: [[[4, 'lluvia', 16, 19.5]], [[3, 'lluvia', 15, 18], [2, 'nublado', 7, 11]]],
  otono: [[[2, 'lluvia', 9, 17], [4, 'lluvia', 14, 21]], [[1, 'nublado', 7, 20], [3, 'lluvia', 8, 18]]],
  invierno: [[[1, 'nieve', 8, 20], [3, 'nieve', 12, 23], [4, 'nublado', 7, 15], [6, 'nieve', 15, 23.5], [7, 'nieve', 7, 11.5]], [[1, 'nieve', 10, 22], [2, 'nieve', 7, 14], [5, 'nieve', 9, 16], [6, 'nieve', 17, 23.5], [7, 'nieve', 6, 10]]],
};

// Color de la luz a lo largo del día: [hora, color, fuerza de las luces 0-1]
export const LUZ_DEL_DIA = [
  [0, '#7f86c4', 1], [5, '#858bc6', 1], [6.5, '#ffdfd0', 0.35], [8, '#ffffff', 0],
  [17, '#ffffff', 0], [19, '#ffdfc0', 0.25], [20.3, '#c79cc0', 0.8], [22, '#7f86c4', 1], [24, '#7f86c4', 1],
];
