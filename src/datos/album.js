// Lo que se puede fotografiar. Cada recuerdo tiene una clave; su primera foto se queda en el álbum.
//   nombre: título del recuerdo; pista: cómo conseguirlo.
// Los vecinos (v:id) y los sucesos (s:id) salen solos de sus propios datos.
import { SUCESOS } from './sucesos.js';
import { VECINOS } from './vecinos.js';

const t = (nombre, pista) => ({ nombre, pista });
export const TEMAS = {
  vecinos: { nombre: 'Vecinos', monedas: 12, l: Object.fromEntries(Object.entries(VECINOS).map(([id, V]) => [`v:${id}`, t(V.nombre, V.llega ? 'Vendrá a vivir al pueblo más adelante' : V.oficio)])) },
  animales: { nombre: 'Animales', monedas: 15, l: {
    'a:perro': t('Un perro', 'En el refugio hay uno'), 'a:gato': t('Un gato', 'En el refugio hay uno'), 'a:conejo': t('Un conejo', 'En el refugio hay uno'),
    'a:bigotes': t('Don Bigotes', 'Un gato naranja que duerme al sol, por la plaza'), 'a:sardina': t('Sardina', 'Un gato atigrado, cerca de la Casa del Pueblo'),
    'a:gallina': t('Una gallina', 'En tu granja'), 'a:vaca': t('Una vaca', 'En tu granja'), 'a:oveja': t('Una oveja', 'En tu granja'), 'a:abejas': t('Una colmena', 'En tu granja'),
    'a:erizo': t('Un erizo', 'De noche, junto a la plaza. Acércate despacio'), 'a:buho': t('Un búho', 'De noche, en el roble de la plaza'), 'a:murcielago': t('Un murciélago', 'De noche, alrededor de las farolas'),
    'a:cabra': t('Una cabra', 'En la isla hay tres'), 'a:flamenco': t('Un flamenco', 'En las salinas, a la pata coja'), 'a:cerdo': t('Un cerdo', 'Pasea por la dehesa'), 'a:verde': t('Una oveja verde', 'Vuelve de un viaje muy raro') } },
  sorpresas: { nombre: 'Sorpresas', monedas: 30, l: Object.fromEntries(Object.entries(SUCESOS).map(([id, S]) => [`s:${id}`, t(S.nombre, S.noche ? 'Ocurre de noche' : S.chubasco ? 'Ocurre después de llover' : 'Ocurre de día')])) },
  lugares: { nombre: 'Lugares', monedas: 10, l: {
    'l:casa': t('Tu casa', 'La que tiene el buzón delante'), 'l:local': t('Tu local', 'En la plaza, con el toldo'), 'l:fuente': t('La fuente', 'En el centro de la plaza'), 'l:reloj': t('La Casa del Pueblo', 'Es la que tiene el reloj'),
    'l:refugio': t('El refugio', 'Al sur de la huerta'), 'l:huerta': t('La huerta', 'Desde un lado se ve entera'), 'l:puente': t('El puente', 'Al este, sobre el río'), 'l:muelle': t('El muelle', 'Donde pesca Amadeo'), 'l:ruina': t('La casa abandonada', 'Al otro lado del puente, en el bosque'),
    'l:toldos': t('Valdetoldos', 'El pueblo de las tiendas, al noroeste'), 'l:molino': t('El molino', 'En el prado del norte'), 'l:lavanda': t('El campo de lavanda', 'Junto al molino'), 'l:lago': t('El lago', 'Cruza el puente de piedra'), 'l:cascada': t('La cascada', 'Al fondo del lago'), 'l:teatro': t('El teatro romano', 'En las ruinas del oeste'), 'l:mosaico': t('El mosaico', 'En las ruinas, entre las estatuas'), 'l:isla': t('La isla', 'Hay que ir en barca'), 'l:vinedo': t('El viñedo', 'Al final de la playa, al oeste'), 'l:cantera': t('La cantera', 'En lo alto de la sierra'), 'l:salinas': t('Las salinas', 'En la costa, pasado el bosque hondo'), 'l:dehesa': t('La dehesa', 'Más allá del lago'),
    'l:obra': t('Una casa hecha por ti', 'Termina una casa en una de tus parcelas'), 'l:mar': t('El mar', 'Abre el camino a la playa'), 'l:faro': t('El faro', 'Al fondo de la playa'), 'l:abuelo': t('El roble abuelo', 'En el bosque hondo'), 'l:cueva': t('La cueva de cristal', 'Pasado el bosque hondo') } },
  momentos: { nombre: 'Momentos', monedas: 20, l: {
    'm:selfie': t('Tu primer selfie', 'Pulsa Selfie en la cámara'), 'm:selfieamigo': t('Selfie con alguien del pueblo', 'Hazte un selfie con un vecino al lado'), 'm:selfiemascota': t('Selfie con tu mascota', 'Hazte un selfie con ella detrás'), 'm:grupo': t('Foto de grupo', 'Tres vecinos en la misma foto'),
    'm:cliente': t('Tu negocio en marcha', 'Un cliente dentro de tu local abierto'), 'm:cosecha': t('Lista para recoger', 'Una planta madura en tu huerta'), 'm:gigante': t('Una hortaliza gigante', 'Cuatro iguales, en cuadrado y con paciencia'), 'm:mutacion': t('Una mutación', 'Nace muy de vez en cuando en tu huerta'), 'm:atardecer': t('El atardecer', 'En la calle, entre las seis y media y las ocho y media'), 'm:estrellas': t('El cielo estrellado', 'De noche, sin lluvia y apuntando hacia arriba'),
    'm:lluvia': t('Un día de lluvia', 'En la calle, mientras llueve'), 'm:nieve': t('Copos de nieve', 'En la calle, mientras nieva'),
    'm:primavera': t('Fiesta de las Flores', 'La plaza, en los días de fiesta'), 'm:verano': t('Noche de San Juan', 'La hoguera, en los días de fiesta'), 'm:otono': t('Fiesta de la Vendimia', 'La plaza, en los días de fiesta'), 'm:invierno': t('Navidad', 'El árbol, en los días de fiesta') } },
};
export const RECUERDOS = Object.assign({}, ...Object.entries(TEMAS).map(([tema, T]) => Object.fromEntries(Object.entries(T.l).map(([k, r]) => [k, { ...r, tema, monedas: T.monedas }]))));
export const TOTAL_RECUERDOS = Object.keys(RECUERDOS).length;
/** Premios por número de recuerdos distintos. */
export const HITOS_ALBUM = [{ n: 5, monedas: 100, mueble: 'marco' }, { n: 15, monedas: 250, mueble: 'tendedero' }, { n: 30, monedas: 700, mueble: 'tripode' }];
export const MAX_FOTOS = 120;
/** Lo que dice cada vecino la primera vez que sale en una foto. */
export const AL_POSAR = {
  jacinta: '¿He salido con los ojos cerrados? Da igual. Así parezco pensativa.', teo: '¡Otra! ¡En esta no estaba haciendo la cara!', bruna: 'Sácame por el lado bueno. Es este. Bueno, son los dos.', amadeo: 'Hacía cuarenta años que nadie me hacía un retrato. He mejorado.', noor: 'Me da un poco de vergüenza. ¿Me la enseñas?',
  iker: 'En las fotos siempre salgo inclinado. Es el mundo, que se mueve.', carmela: 'Espera, que tengo harina en la nariz. No, déjala. Es mi marca.', salma: 'He salido con las plantas. Ellas posan mejor que yo.', nadia: 'La luz ha tardado nada en llegar. Lo he medido.', candela: 'Clic. Eso es un fa sostenido.', fermin: 'Date prisa, que se me va el gorro. ...Ya se me ha ido.',
};
