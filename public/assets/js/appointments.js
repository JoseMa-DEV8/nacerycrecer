// Reservas simuladas en cuatro pasos y gestión de citas.
import { get, set, nuevoId } from './storage.js';
import { professionals, proPorId } from './professionals.js';
import { h, icon, img, $, param, euros, fecha, isoLocal, boton, enlaceBtn, aviso, confirmar, toast, noEncontrado } from './ui.js';
import { requiereSesion, haySesion } from './auth.js';

const HISTORIAL = [{ id: 'cita-ejemplo', pro: '2', fecha: '2026-11-10', hora: '17:00', modalidad: 'Chat', precio: 18, estado: 'finalizada' }];
const HORAS = ['09:30', '10:30', '12:00', '16:00', '17:00', '18:30'];

export const citas = () => get('appointments', HISTORIAL);
export const citaPorId = id => citas().find(c => c.id === id);
export function actualizarCita(id, cambios) { set('appointments', citas().map(c => c.id === id ? { ...c, ...cambios } : c)); }
export function crearCita(datos) {
  const c = { id: nuevoId('cita'), estado: 'confirmada', ...datos };
  set('appointments', [...citas(), c]);
  return c;
}

export function filaCita(c, alCambiar) {
  const p = proPorId(c.pro);
  if (!p) return null;
  const activa = c.estado === 'confirmada';
  return h('div', { class: 'cita' }, img(p.imagen, '', 56, 56, { class: 'avatar' }),
    h('div', {}, h('strong', {}, p.nombre), h('div', { class: 'suave' }, `${p.especialidad} · ${fecha(c.fecha)} · ${c.hora} · ${c.modalidad} · ${c.precio ? euros(c.precio) : 'Demostración sin coste'}`)),
    h('span', { class: `etiqueta etiqueta--${c.estado}` }, c.estado),
    activa && h('div', { class: 'fila' },
      enlaceBtn('Entrar en la sala', `videollamada.html?cita=${c.id}`, 'btn--peq', 'video'),
      enlaceBtn('Modificar', `reservar.html?cita=${c.id}`, 'btn--suave btn--peq'),
      boton('Cancelar cita', () => confirmar({ titulo: 'Cancelar la cita', texto: `Vas a cancelar la cita con ${p.nombre} del ${fecha(c.fecha)} a las ${c.hora}.`, ok: 'Cancelar la cita', nota: 'Operación simulada: no hay cargos ni devoluciones.', alAceptar: () => { actualizarCita(c.id, { estado: 'cancelada' }); toast('Cita cancelada'); alCambiar(); } }), 'btn--suave btn--peq')));
}

function diasDisponibles() {
  const dias = [];
  for (let i = 1; dias.length < 10; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    if (d.getDay() !== 0) dias.push(isoLocal(d));
  }
  return dias;
}

function reserva() {
  const caja = $('#reserva');
  const original = param('cita') ? citaPorId(param('cita')) : null;
  const p = proPorId(original ? original.pro : param('pro'));
  if (!p || (param('cita') && original?.estado !== 'confirmada')) return noEncontrado($('main'), 'esta reserva', 'profesionales.html');
  const datos = original ? { modalidad: original.modalidad, fecha: original.fecha, hora: original.hora } : { modalidad: '', fecha: '', hora: '' };
  let paso = 1, confirmada = false;

  const ocupada = (dia, hora) => (Number(p.id) + Number(dia.slice(-2)) + HORAS.indexOf(hora)) % 5 === 0
    || citas().some(c => c.estado === 'confirmada' && c.id !== original?.id && c.fecha === dia && c.hora === hora);

  const opcion = (texto, activo, alElegir, extra = {}) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(activo), onclick: alElegir, ...extra }, texto);
  const nav = (siguiente, listo) => h('div', { class: 'fila fila--entre mt' },
    paso > 1 ? boton('Atrás', () => ir(paso - 1), 'btn--suave') : enlaceBtn('Volver al perfil', `profesional.html?id=${p.id}`, 'btn--suave'),
    h('button', { type: 'button', class: 'btn', disabled: !listo, onclick: siguiente }, paso === 3 ? 'Revisar confirmación' : 'Continuar'));

  function contenido() {
    const sig = () => ir(paso + 1);
    if (paso === 1) return [h('h2', {}, 'Elige la modalidad'),
      h('div', { class: 'opciones', role: 'group', 'aria-label': 'Modalidad' }, ['Videollamada', 'Chat'].map(m => opcion(m, datos.modalidad === m, () => { datos.modalidad = m; pinta(); }))),
      nav(sig, datos.modalidad)];
    if (paso === 2) return [h('h2', {}, 'Elige fecha y hora'),
      h('div', { class: 'opciones', role: 'group', 'aria-label': 'Fecha' }, diasDisponibles().map(d => opcion(fecha(d, { weekday: 'short', day: 'numeric', month: 'short' }), datos.fecha === d, () => { datos.fecha = d; datos.hora = ''; pinta(); }))),
      datos.fecha ? h('div', { class: 'opciones', role: 'group', 'aria-label': 'Hora' }, HORAS.map(x => opcion(x, datos.hora === x, () => { datos.hora = x; pinta(); }, { disabled: ocupada(datos.fecha, x) }))) : h('p', { class: 'suave' }, 'Selecciona un día para ver las horas.'),
      nav(sig, datos.hora && diasDisponibles().includes(datos.fecha) && !ocupada(datos.fecha, datos.hora))];
    const resumen = h('dl', { class: 'panel tono-azul' }, [['Profesional', p.nombre], ['Especialidad', p.especialidad], ['Modalidad', datos.modalidad], ['Fecha', fecha(datos.fecha)], ['Hora', datos.hora], ['Duración', `${p.duracion} minutos`], ['Precio', `${euros(p.precio)} (simulado)`]]
      .map(([k, v]) => h('div', { class: 'fila fila--entre' }, h('dt', {}, k), h('dd', {}, h('strong', {}, v)))));
    if (paso === 3) return [h('h2', {}, 'Revisa el resumen'), resumen, nav(sig, true)];
    const ok = h('button', { type: 'button', class: 'btn btn--rosa', onclick: () => {
      if (confirmada || !requiereSesion()) return;
      confirmada = true; ok.disabled = true;
      if (original) actualizarCita(original.id, datos);
      else crearCita({ pro: p.id, precio: p.precio, ...datos });
      caja.replaceChildren(h('div', { class: 'centro paso-anim', role: 'status' }, h('div', { class: 'exito' }, icon('check')),
        h('h2', {}, original ? 'Cita modificada' : 'Reserva confirmada'), h('p', {}, `${p.nombre} · ${fecha(datos.fecha)} a las ${datos.hora}`),
        aviso('Reserva simulada: no se ha contactado con ningún profesional ni se ha realizado ningún cobro.'),
        h('div', { class: 'fila centro' }, enlaceBtn('Ver mis consultas', 'panel.html#consultas'), enlaceBtn('Ver calendario', 'panel.html#calendario', 'btn--suave'))));
    } }, original ? 'Confirmar cambios' : 'Confirmar reserva simulada');
    return [h('h2', {}, 'Confirma la reserva'), resumen, aviso('Operación simulada. No se piden datos sanitarios ni bancarios y no se cobra nada.'),
      h('div', { class: 'fila fila--entre' }, boton('Atrás', () => ir(3), 'btn--suave'), ok)];
  }
  function pinta() {
    caja.replaceChildren(h('ol', { class: 'indicador', 'aria-label': `Paso ${paso} de 4` }, ['Modalidad', 'Fecha y hora', 'Resumen', 'Confirmación'].map((t, i) => h('li', { class: i < paso ? 'hecho' : '', 'aria-current': i === paso - 1 ? 'step' : null }, t))),
      h('div', { class: 'paso-anim' }, contenido()));
  }
  function ir(n) { paso = n; pinta(); const t = $('h2', caja); t.tabIndex = -1; t.focus({ preventScroll: true }); }
  $('#reserva-pro').textContent = `${original ? 'Modificar cita' : 'Reservar'} con ${p.nombre}`;
  pinta();
  if (!haySesion()) requiereSesion();
}

if (document.body.dataset.page === 'reservar') reserva();
