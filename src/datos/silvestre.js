// Lo que da el campo y el río. Cada mañana aparecen cosas nuevas para recoger.
// zonas: rectángulos del mapa, en casillas [x, y, ancho, alto].
const BOSQUE = [[48, 3, 11, 38]], PINAR = [[3, 5, 34, 5]], ORILLA = [[37.4, 21, 3, 9], [46.6, 21, 2.6, 16], [38.6, 6, 2, 11]], PRADO = [[15, 24, 24, 15], [3, 9, 34, 4], [3, 33, 14, 7]];
const TODO = ['primavera', 'verano', 'otono', 'invierno'], PLAYA = [[2, 47.5, 40, 6.5]], HONDO = [[61, 6, 19, 35]];
export const SILVESTRE = {
  seta: { nombre: 'Seta', venta: 13, estaciones: ['primavera', 'otono'], zonas: [...BOSQUE, ...PINAR], n: 5 },
  frambuesa: { nombre: 'Frambuesa', venta: 10, estaciones: ['primavera', 'verano'], zonas: [...BOSQUE, ...ORILLA], n: 6 },
  romero: { nombre: 'Romero', venta: 8, estaciones: ['primavera', 'verano', 'otono', 'invierno'], zonas: PRADO, n: 4 },
  margarita: { nombre: 'Margarita', venta: 7, estaciones: ['primavera', 'verano'], zonas: PRADO, n: 5 },
  castana: { nombre: 'Castaña', venta: 12, estaciones: ['otono'], zonas: [...BOSQUE, ...PRADO], n: 6 },
  pina: { nombre: 'Piña', venta: 9, estaciones: ['otono', 'invierno'], zonas: [...PINAR, ...BOSQUE], n: 4 },
  acebo: { nombre: 'Acebo', venta: 12, estaciones: ['invierno'], zonas: [...BOSQUE, ...PRADO], n: 5 },
  rama: { nombre: 'Rama', venta: 4, estaciones: ['primavera', 'verano', 'otono', 'invierno'], zonas: [...BOSQUE, ...PINAR, ...PRADO], n: 7 },
  canto: { nombre: 'Canto de río', venta: 5, estaciones: ['primavera', 'verano', 'otono', 'invierno'], zonas: ORILLA, n: 5 },
  // De las zonas que se abren. obra: hace falta haberla terminado. Las nuevas, siempre al final de la lista
  concha: { nombre: 'Concha', venta: 9, estaciones: TODO, zonas: PLAYA, n: 6, obra: 'playa' },
  vidrio: { nombre: 'Vidrio de mar', venta: 14, estaciones: TODO, zonas: PLAYA, n: 3, obra: 'playa' },
  caracola: { nombre: 'Caracola', venta: 22, estaciones: TODO, zonas: PLAYA, n: 2, obra: 'playa' },
  estrella: { nombre: 'Estrella de mar', venta: 26, estaciones: ['primavera', 'verano'], zonas: PLAYA, n: 2, obra: 'playa' },
  arandano: { nombre: 'Arándanos', venta: 12, estaciones: ['primavera', 'verano', 'otono'], zonas: HONDO, n: 6, obra: 'bosque' },
  setaluna: { nombre: 'Seta de luna', venta: 24, estaciones: TODO, zonas: HONDO, n: 4, obra: 'bosque' },
  trufa: { nombre: 'Trufa', venta: 42, estaciones: ['otono', 'invierno', 'primavera'], zonas: HONDO, n: 2, obra: 'bosque' },
  uva: { nombre: 'Uvas', venta: 11, estaciones: ['otono'], zonas: PRADO, n: 6 },
  // Del prado del molino, el lago, el olivar y la isla. sin: no se pide en el tablón
  trigo: { nombre: 'Trigo', venta: 6, estaciones: ['primavera', 'verano', 'otono'], zonas: [[17, -26, 11.5, 9]], n: 8, obra: 'molino' },
  lavanda: { nombre: 'Lavanda', venta: 11, estaciones: ['primavera', 'verano', 'otono'], zonas: [[3, -23.4, 9.4, 11]], n: 6, obra: 'molino' },
  trebol: { nombre: 'Trébol de cuatro hojas', venta: 34, estaciones: ['primavera', 'verano', 'otono'], zonas: [[8, -12, 30, 7], [28, -20, 10, 9]], n: 1, obra: 'molino', sin: true },
  junco: { nombre: 'Juncos', venta: 8, estaciones: TODO, zonas: [[49, -10, 27, 4], [48, -20, 6, 9]], n: 5, obra: 'puente' },
  nenufar: { nombre: 'Nenúfar', venta: 20, estaciones: ['primavera', 'verano', 'otono'], zonas: [], n: 0, obra: 'puente' }, // flota: se coge desde la barca
  aceituna: { nombre: 'Aceitunas', venta: 9, estaciones: TODO, zonas: [[-13, 24, 11, 12], [-12, 8.6, 9, 7]], n: 9, obra: 'olivar' },
  higo: { nombre: 'Higos', venta: 13, estaciones: ['verano', 'otono'], zonas: [[-25, 16, 22, 8]], n: 4, obra: 'olivar' },
  tesela: { nombre: 'Tesela', venta: 6, estaciones: TODO, zonas: [[-25, 7, 22, 28]], n: 4, obra: 'olivar', sin: true },
  chumbo: { nombre: 'Higo chumbo', venta: 14, estaciones: ['verano', 'otono'], zonas: [[7, 75, 18, 14]], n: 4, obra: 'embarcadero' },
  coral: { nombre: 'Coral', venta: 28, estaciones: TODO, zonas: [[7, 75, 18, 14]], n: 3, obra: 'embarcadero' },
  perla: { nombre: 'Perla', venta: 70, estaciones: TODO, zonas: [[7, 75, 18, 14]], n: 1, obra: 'embarcadero', sin: true },
  // De la comarca
  moscatel: { nombre: 'Uva moscatel', venta: 15, estaciones: ['primavera', 'verano', 'otono'], zonas: [[-26, 41, 24, 10]], n: 6, obra: 'vinedo' },
  bellota: { nombre: 'Bellotas', venta: 10, estaciones: TODO, zonas: [[84, -26, 31, 23]], n: 9, obra: 'dehesa' },
  flornieve: { nombre: 'Flor de nieve', venta: 30, estaciones: TODO, zonas: [[86, 4, 28, 36]], n: 4, obra: 'sierra' },
  tomillo: { nombre: 'Tomillo', venta: 9, estaciones: TODO, zonas: [[86, 10, 28, 30]], n: 5, obra: 'sierra' },
  flordesal: { nombre: 'Flor de sal', venta: 18, estaciones: TODO, zonas: [[78, 45.4, 18, 7]], n: 6, obra: 'salinas' },
  pluma: { nombre: 'Pluma rosa', venta: 24, estaciones: TODO, zonas: [[78, 45.4, 18, 7]], n: 2, obra: 'salinas', sin: true },
  // Del norte
  almendra: { nombre: 'Almendras', venta: 16, estaciones: ['verano', 'otono'], zonas: [[-22, -53, 48, 17]], n: 9, obra: 'almendral' },
  floralmendro: { nombre: 'Flor de almendro', venta: 18, estaciones: ['invierno', 'primavera'], zonas: [[-22, -53, 48, 17]], n: 7, obra: 'almendral' },
  manzanilla: { nombre: 'Manzanilla', venta: 13, estaciones: TODO, zonas: [[46, -52, 34, 18]], n: 6, obra: 'termas' },
};
// Peces: horas 'dia', 'noche' o 'siempre'; brio: cuánto se mueve (0 a 1); largo/alto y colores del dibujo.
// lugar: 'mar' (la playa), 'cueva' (el lago escondido), 'lago' o 'isla'; sin nada, el río.
export const PECES = {
  trucha: { nombre: 'Trucha', venta: 26, estaciones: TODO, horas: 'siempre', raro: 1, brio: 0.45, cm: [22, 41], largo: 24, alto: 8.5, k: '#a9a878', v: '#f6e3c8', a: '#d99a7a', pintas: '#6d6a52' },
  barbo: { nombre: 'Barbo', venta: 20, estaciones: ['primavera', 'verano', 'otono'], horas: 'siempre', raro: 1, brio: 0.3, cm: [18, 46], largo: 24, alto: 8, k: '#c5a46b', v: '#fbeccb', a: '#d9854f', bigote: true },
  carpa: { nombre: 'Carpa', venta: 34, estaciones: ['primavera', 'verano'], horas: 'dia', raro: 0.7, brio: 0.35, cm: [30, 62], largo: 23, alto: 12, k: '#e6a04c', v: '#ffeecb', a: '#d9713f', escamas: true },
  percasol: { nombre: 'Perca sol', venta: 30, estaciones: ['verano'], horas: 'dia', raro: 0.8, brio: 0.6, cm: [9, 18], largo: 18, alto: 13, k: '#6fb0a8', v: '#ffc56b', a: '#f0914b', pintas: '#f7d774' },
  cangrejo: { nombre: 'Cangrejo de río', venta: 28, estaciones: ['verano', 'otono'], horas: 'siempre', raro: 0.7, brio: 0.25, cm: [7, 13], cangrejo: true, k: '#d9694f' },
  anguila: { nombre: 'Anguila', venta: 46, estaciones: ['primavera', 'otono', 'invierno'], horas: 'noche', raro: 0.8, brio: 0.7, cm: [40, 78], largo: 27, alto: 4.4, k: '#5f7f78', v: '#dfe6c4', a: '#4d6a68' },
  lucio: { nombre: 'Lucio', venta: 52, estaciones: ['otono', 'invierno'], horas: 'dia', raro: 0.5, brio: 0.75, cm: [48, 92], largo: 27, alto: 7, k: '#7fa06a', v: '#f3efcf', a: '#b98a4f', pintas: '#dfe3a4' },
  salvelino: { nombre: 'Salvelino', venta: 40, estaciones: ['invierno'], horas: 'siempre', raro: 0.8, brio: 0.5, cm: [20, 44], largo: 24, alto: 9, k: '#7f93b8', v: '#f7a88f', a: '#e0705f', pintas: '#f7dfe0' },
  farolillo: { nombre: 'Pez farolillo', venta: 90, estaciones: TODO, horas: 'noche', raro: 0.3, brio: 0.55, cm: [12, 21], largo: 19, alto: 11, k: '#8a7fc0', v: '#ffe7a0', a: '#c3a4e0', pintas: '#fff2b8', brilla: true },
  sardina: { nombre: 'Sardina', venta: 16, lugar: 'mar', estaciones: TODO, horas: 'siempre', raro: 1.2, brio: 0.4, cm: [10, 21], largo: 24, alto: 6, k: '#6f93b8', v: '#eef4f7', a: '#8fb0c8' },
  salmonete: { nombre: 'Salmonete', venta: 30, lugar: 'mar', estaciones: ['primavera', 'verano', 'otono'], horas: 'siempre', raro: 1, brio: 0.35, cm: [14, 30], largo: 23, alto: 8.5, k: '#e8806f', v: '#ffe3d2', a: '#f2a95e', bigote: true },
  dorada: { nombre: 'Dorada', venta: 44, lugar: 'mar', estaciones: TODO, horas: 'dia', raro: 0.8, brio: 0.55, cm: [22, 52], largo: 23, alto: 11.5, k: '#93a9b5', v: '#f5f6ee', a: '#e8b84a', escamas: true },
  lubina: { nombre: 'Lubina', venta: 48, lugar: 'mar', estaciones: ['otono', 'invierno', 'primavera'], horas: 'siempre', raro: 0.7, brio: 0.7, cm: [30, 74], largo: 26, alto: 8, k: '#7d8f9c', v: '#f7f7f2', a: '#a3b1b8' },
  cangrejomar: { nombre: 'Bogavante', venta: 34, lugar: 'mar', estaciones: ['verano', 'otono'], horas: 'noche', raro: 0.9, brio: 0.25, cm: [8, 19], cangrejo: true, k: '#5f8fb0' },
  pezluna: { nombre: 'Pez luna', venta: 130, lugar: 'mar', estaciones: TODO, horas: 'noche', raro: 0.5, brio: 0.6, cm: [60, 180], largo: 18, alto: 15, k: '#a9bfe6', v: '#fffbe6', a: '#8f9fd6', pintas: '#ffffff', brilla: true, obra: 'faro' },
  ciego: { nombre: 'Pez de cristal', venta: 62, lugar: 'cueva', estaciones: TODO, horas: 'siempre', raro: 1, brio: 0.45, cm: [6, 14], largo: 22, alto: 8, k: '#c9b8f2', v: '#ffffff', a: '#a9c8ff', pintas: '#ffffff', brilla: true },
  carpaamatista: { nombre: 'Carpa amatista', venta: 96, lugar: 'cueva', estaciones: TODO, horas: 'siempre', raro: 0.4, brio: 0.65, cm: [25, 58], largo: 23, alto: 12, k: '#8f62d6', v: '#e6d3ff', a: '#6f8fe0', escamas: true },
  arcoiris: { nombre: 'Trucha arcoíris', venta: 38, lugar: 'lago', estaciones: TODO, horas: 'siempre', raro: 1, brio: 0.5, cm: [26, 58], largo: 25, alto: 8.5, k: '#7fb0a6', v: '#fbe3ea', a: '#e88aa8', pintas: '#4f7f86' },
  tenca: { nombre: 'Tenca', venta: 30, lugar: 'lago', estaciones: ['primavera', 'verano', 'otono'], horas: 'siempre', raro: 0.9, brio: 0.25, cm: [18, 44], largo: 22, alto: 11, k: '#8f9a4c', v: '#f2dc96', a: '#b98a3c', escamas: true, bigote: true },
  esturion: { nombre: 'Esturión', venta: 140, lugar: 'lago', estaciones: TODO, horas: 'noche', raro: 0.35, brio: 0.8, cm: [90, 210], largo: 29, alto: 6, k: '#6f7f96', v: '#eef0ea', a: '#8a99ad', bigote: true, pintas: '#dfe6ee' },
  pezloro: { nombre: 'Pez loro', venta: 56, lugar: 'isla', estaciones: TODO, horas: 'siempre', raro: 1, brio: 0.45, cm: [18, 42], largo: 21, alto: 11.5, k: '#3fb0b0', v: '#ffd98a', a: '#f27a8c', escamas: true },
  mero: { nombre: 'Mero', venta: 78, lugar: 'isla', estaciones: TODO, horas: 'dia', raro: 0.6, brio: 0.6, cm: [40, 120], largo: 24, alto: 12.5, k: '#a9785a', v: '#f3dcbc', a: '#c99458', pintas: '#f6e6c9' },
  volador: { nombre: 'Pez volador', venta: 110, lugar: 'isla', estaciones: TODO, horas: 'noche', raro: 0.45, brio: 0.85, cm: [18, 36], largo: 25, alto: 6.5, k: '#4f74c8', v: '#f7fbff', a: '#9fd4f4', brilla: true },
};
