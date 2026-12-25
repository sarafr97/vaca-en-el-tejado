// Tutorial integrado: una frase arriba y una flecha en el mundo. Se puede omitir.
import { juego, llegado } from '../nucleo/estado.js';
import { al } from '../nucleo/eventos.js';
import { el } from '../nucleo/util.js';
import { TUTORIAL } from '../datos/textos.js';
import { aviso } from './ventana.js';
import { MISIONES } from '../datos/misiones.js';
import { VECINOS } from '../datos/vecinos.js';
import { lista } from '../nucleo/amistad.js';
import { resumen } from './charla.js';
import { conDedo } from '../nucleo/pantalla.js';

export function montarTutorial(escena) {
  const n = document.getElementById('guia'), texto = el('p'), cuenta = el('small'); let andado = 0;
  const boton = el('button', { onclick: () => { if (juego.partida.tutorial >= 0) poner(-1); else { juego.partida.seguir = null; mision(); aviso('Misión oculta. Puedes volver a seguirla en el Diario.'); } } }); n.append(cuenta, texto, boton);
  // Sin tutorial, la franja recuerda la misión que se está siguiendo
  function mision() {
    const p = juego.partida; if (!p || p.tutorial >= 0) return; const id = p.seguir, m = MISIONES[id]; n.hidden = !m; escena.guia = null; if (!m) return; cuenta.textContent = 'Misión'; boton.textContent = 'Ocultar';
    const ya = lista(id); texto.textContent = ya && m.quien ? `${m.titulo}. Ya está: habla con ${VECINOS[m.quien].nombre}` : `${m.titulo}. ${resumen(id)}`;
    if (m.lugar && !ya) { escena.guia = m.lugar; return; }
    const quien = ya ? m.quien : id === 'h1' ? Object.keys(VECINOS).find(k => llegado(k) && !p.vecinos[k].visto) : null; escena.guia = quien ? { objetivo: quien } : null;
  }
  for (const q of ['misiones', 'mochila']) al(q, mision);
  function poner(i) {
    if (juego.partida) juego.partida.tutorial = i; const t = TUTORIAL[i]; n.hidden = !t; andado = 0;
    escena.guia = t || null;
    if (!t) { mision(); return; } boton.textContent = 'Omitir';
    if (t) { texto.textContent = conDedo(t.texto); cuenta.textContent = `${i + 1} de ${TUTORIAL.length}`; }
  }
  const hecho = id => {
    const i = juego.partida?.tutorial; if (id === 'labrar' && TUTORIAL[i]?.id === 'saludo') { poner(i + 1); hecho(id); return; } if (i == null || TUTORIAL[i]?.id !== id) return;
    if (i + 1 < TUTORIAL.length) poner(i + 1); else { poner(-1); aviso('Ya sabes lo principal. En el Diario están tus misiones.'); }
  };
  al('andar', d => { if (juego.partida.tutorial === 0 && (andado += d) > 70) hecho('mover'); });
  al('saludar', id => id === 'jacinta' && hecho('saludo'));
  // Quien se adelanta también cuenta: plantar sirve para el paso de labrar, etc.
  const ORDEN = ['labrar', 'plantar', 'regar'];
  al('huerta', q => { const i = ORDEN.indexOf(q); ORDEN.forEach((p, n) => n <= i && hecho(p)); });
  al('lugar', l => { if (l === 'casa') hecho('casa'); });
  for (const q of ['cocinar', 'decorar', 'vender', 'dormir']) al(q, () => hecho(q));
  al('tutorial', () => poner(juego.partida.tutorial));
  return { ocultar() { n.hidden = true; escena.guia = null; } };
}
