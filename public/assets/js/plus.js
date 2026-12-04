// Suscripción premium simulada.
import { get, set } from './storage.js';
import { h, $, boton, confirmar, toast, isoLocal, fecha } from './ui.js';
import { requiereSesion, haySesion } from './auth.js';

export const suscripcion = () => get('subscription', { plus: false });
export function controlesPlus(alCambiar) {
  const s = suscripcion(), activo = s.plus && haySesion();
  return h('div', {}, h('p', { role: 'status' }, h('span', { class: `etiqueta ${activo ? 'etiqueta--plus' : ''}` }, activo ? `Plus activo desde el ${fecha(s.desde)}` : 'Plan gratuito')),
    activo ? boton('Cancelar Plus', () => confirmar({ titulo: 'Cancelar suscripción', texto: 'Volverás al plan gratuito de demostración.', ok: 'Cancelar Plus', alAceptar: () => { set('subscription', { plus: false }); toast('Suscripción simulada cancelada'); alCambiar(); } }), 'btn--suave')
      : boton('Activar Plus', () => { if (!requiereSesion()) return; confirmar({ titulo: 'Activar Nacer y Crecer Plus', texto: 'Plan Plus: 2,99 € al mes.', ok: 'Confirmar activación simulada', nota: 'Operación simulada: no se realizará ningún cobro ni se piden datos bancarios.', alAceptar: () => { set('subscription', { plus: true, desde: isoLocal(new Date()) }); toast('¡Plus activado en modo demostración!', 'crown'); alCambiar(); } }); }, 'btn--rosa', 'crown'));
}
if (document.body.dataset.page === 'plus') {
  const pinta = () => $('#plus-estado').replaceChildren(controlesPlus(pinta));
  pinta();
}
