// Mensajería simulada reutilizada por profesionales, familias y Marketplace.
import { get, set } from './storage.js';
import { h, icon, img, modal, $ } from './ui.js';

const INICIALES = [
  { id: 'pro-1', tipo: 'profesional', nombre: 'Dra. Elena Valverde', avatar: 'assets/img/profesionales/pro-1.svg', mensajes: [{ yo: false, texto: 'Hola, este es un chat de demostración. Aquí podrías resolver dudas sobre cómo funciona tu consulta.' }] },
  { id: 'fam-f1', tipo: 'familia', nombre: 'Marta R.', avatar: 'assets/img/comunidad/avatar-1.svg', mensajes: [{ yo: false, texto: '¡Hola! Vi que también estás en el grupo de familias primerizas 😊' }, { yo: true, texto: '¡Sí! Encantada de saludarte.' }] },
  { id: 'mkt-a1', tipo: 'marketplace', nombre: 'Javier L. · Carrito de paseo compacto', avatar: 'assets/img/comunidad/avatar-2.svg', mensajes: [{ yo: false, texto: 'Hola, el carrito sigue disponible en esta demostración.' }] }
];
export const TIPOS = { profesional: 'Profesionales', familia: 'Familias', marketplace: 'Marketplace' };
const RESPUESTAS = {
  profesional: ['Respuesta automática: puedes reservar, modificar o cancelar consultas desde tu panel.', 'Respuesta automática: este chat no ofrece diagnósticos ni recomendaciones médicas. Ante una emergencia, llama al 112.', 'Respuesta automática: la sala de videollamada es una simulación sin cámara ni micrófono.'],
  familia: ['Mensaje de ejemplo: ¡gracias por escribir! 💛', 'Mensaje de ejemplo: las conversaciones de esta demostración se guardan solo en tu navegador.', 'Mensaje de ejemplo: ¡nos leemos en la comunidad!'],
  marketplace: ['Respuesta automática: esta conversación es simulada; no hay un vendedor real.', 'Respuesta automática: con el botón «Comprar» verás una compra ficticia, sin pagos.', 'Respuesta automática: la entrega mostrada es solo ilustrativa.']
};
export const conversaciones = () => get('messages', INICIALES);

function asegura(c) {
  const todas = conversaciones();
  if (!todas.some(x => x.id === c.id)) set('messages', [{ ...c, mensajes: [] }, ...todas]);
}
function anade(id, msg) { set('messages', conversaciones().map(c => c.id === id ? { ...c, mensajes: [...c.mensajes, msg] } : c)); }

export function montarChat(caja, { activa, tipo } = {}) {
  const visibles = () => conversaciones().filter(c => !tipo || c.tipo === tipo);
  let actual = activa || visibles()[0]?.id;
  const lista = h('div', { class: 'chat__lista' }), cab = h('div', { class: 'chat__cab' }), msgs = h('div', { class: 'chat__msgs', role: 'log', 'aria-live': 'polite', tabindex: '0', 'aria-label': 'Mensajes' });
  const entrada = h('input', { class: 'entrada', name: 'texto', 'aria-label': 'Escribe un mensaje', placeholder: 'Mensaje de prueba', maxlength: '300', autocomplete: 'off' });
  const form = h('form', { class: 'chat__form', onsubmit: e => {
    e.preventDefault();
    const texto = entrada.value.trim(), c = conversaciones().find(x => x.id === actual);
    if (!texto || !c) return;
    anade(c.id, { yo: true, texto }); entrada.value = ''; pinta();
    const puntos = h('div', { class: 'msg', 'aria-label': 'Escribiendo' }, h('span', { class: 'escribiendo' }, h('i'), h('i'), h('i')));
    msgs.append(puntos); msgs.scrollTop = msgs.scrollHeight;
    const n = c.mensajes.filter(m => m.yo).length;
    setTimeout(() => { anade(c.id, { yo: false, texto: RESPUESTAS[c.tipo][n % 3] }); puntos.remove(); pinta(); }, 1300);
  } }, entrada, h('button', { type: 'submit', class: 'btn-ico', 'aria-label': 'Enviar mensaje' }, icon('send')));
  function pinta() {
    const todas = visibles(), c = todas.find(x => x.id === actual);
    lista.replaceChildren(...todas.map(x => h('button', { type: 'button', class: 'chat__conv', 'aria-current': String(x.id === actual), onclick: () => { actual = x.id; pinta(); } },
      img(x.avatar, '', 44, 44, { class: 'avatar' }), h('span', {}, h('strong', {}, x.nombre), h('small', {}, TIPOS[x.tipo])))));
    cab.replaceChildren(h('strong', {}, c ? c.nombre : 'Sin conversaciones'), h('div', { class: 'suave' }, 'Conversación simulada'));
    msgs.replaceChildren(...(c?.mensajes || []).map(m => h('div', { class: `msg${m.yo ? ' msg--yo' : ''}` }, m.texto)));
    if (c && !c.mensajes.length) msgs.append(h('p', { class: 'suave' }, 'Escribe el primer mensaje de prueba.'));
    form.hidden = !c; msgs.scrollTop = msgs.scrollHeight;
  }
  caja.replaceChildren(h('div', { class: 'panel chat' }, lista, h('div', { class: 'chat__vista' }, cab, msgs, form)));
  pinta();
  msgs.scrollTop = msgs.scrollHeight;
}

export function abrirChat(conv) {
  if (conv) asegura(conv);
  const caja = h('div');
  const m = modal(conv?.tipo ? `Chat · ${TIPOS[conv.tipo]}` : 'Mensajes', caja);
  m.el.style.width = 'min(860px, 100% - 1rem)';
  montarChat(caja, { activa: conv?.id, tipo: conv?.tipo });
}
