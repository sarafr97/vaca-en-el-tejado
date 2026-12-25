// Textos sueltos: deseos, bienvenida y pasos del tutorial.
export const DESEOS = [
  'Cierras los ojos y pides un deseo. El agua responde con un «plop» muy serio.',
  'La moneda imaginaria brilla un segundo en el fondo. Trato hecho.',
  'Deseas vecinos con buen humor. La fuente parece estar de acuerdo.',
  'Hoy no se te ocurre nada que pedir. Eso también está bien.',
];
export const BIENVENIDA = (pueblo, n) => [
  `Te damos la bienvenida a ${pueblo}. Población: ${['cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'][n - 5]} personas, unos cuantos animales y tú.`,
  'La casa del noroeste es tuya. Tiene cocina, cama y una huerta con tierra buena. En tu mochila hay semillas y algo para la primera comida.',
];
// objetivo: id del lugar que señala la flecha; dentro: acción del mueble que señala en un interior.
export const TUTORIAL = [
  { id: 'mover', texto: 'Muévete con WASD o las flechas, o haz clic en el suelo. Arrastra para girar la cámara' },
  { id: 'saludo', texto: 'Jacinta te está esperando. Acércate y pulsa E, o haz clic en ella', objetivo: 'jacinta' },
  { id: 'labrar', texto: 'Ve a la huerta, ponte en una parcela y pulsa E para preparar la tierra', objetivo: 'huerta' },
  { id: 'plantar', texto: 'Pulsa E otra vez para plantar. En la barra eliges qué semillas', objetivo: 'huerta' },
  { id: 'regar', texto: 'Ahora riégala con E. Lo regado crece cada noche', objetivo: 'huerta' },
  { id: 'casa', texto: 'Entra en tu casa: sigue la flecha', objetivo: 'casa' },
  { id: 'cocinar', texto: 'Usa la cocina y prepara una ensalada con lo que hay en tu mochila', objetivo: 'casa', dentro: 'cocinar' },
  { id: 'decorar', texto: 'Pulsa «Decorar» y mueve o coloca algún mueble', objetivo: 'casa' },
  { id: 'vender', texto: 'Vende tu plato en el puesto, junto a la plaza', objetivo: 'puesto' },
  { id: 'dormir', texto: 'Duerme en tu cama. Por la mañana habrá rábanos que recoger', objetivo: 'casa', dentro: 'dormir' },
];
