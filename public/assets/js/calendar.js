// Calendario mensual ligero con las consultas reservadas.
import { h, icon, isoLocal, fecha } from './ui.js';
import { citas, filaCita } from './appointments.js';

export function montarCalendario(caja) {
  const hoy = new Date();
  const proxima = citas().filter(c => c.estado === 'confirmada' && c.fecha >= isoLocal(hoy)).sort((a, b) => a.fecha.localeCompare(b.fecha))[0];
  let sel = proxima?.fecha || isoLocal(hoy);
  let mes = new Date(sel + 'T12:00:00'); mes.setDate(1);
  const mover = n => { mes.setMonth(mes.getMonth() + n); sel = isoLocal(mes); pinta(); caja.querySelector(`[data-mover="${n}"]`).focus(); };
  const flecha = (n, t, i) => h('button', { type: 'button', class: 'btn-ico', 'aria-label': t, 'data-mover': n, onclick: () => mover(n) }, icon(i));
  function pinta() {
    const activas = citas().filter(c => c.estado !== 'cancelada');
    const hueco = (new Date(mes).getDay() + 6) % 7;
    const dias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    const delDia = activas.filter(c => c.fecha === sel);
    caja.replaceChildren(h('div', { class: 'panel' },
      h('div', { class: 'fila fila--entre' }, flecha(-1, 'Mes anterior', 'chevron-left'), h('h2', { class: 'h3', 'aria-live': 'polite', style: 'margin:0;text-transform:capitalize' }, mes.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })), flecha(1, 'Mes siguiente', 'chevron-right')),
      h('div', { class: 'cal mt' }, ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => h('span', {}, d)), Array.from({ length: hueco }, () => h('div')),
        Array.from({ length: dias }, (_, i) => {
          const iso = isoLocal(new Date(mes.getFullYear(), mes.getMonth(), i + 1, 12));
          const n = activas.filter(c => c.fecha === iso).length;
          return h('button', { type: 'button', class: `${iso === isoLocal(hoy) ? 'hoy' : ''} ${n ? 'con-cita' : ''}`, 'aria-pressed': String(iso === sel), 'aria-label': `${fecha(iso)}${n ? `, ${n} cita` : ''}`, onclick: () => { sel = iso; pinta(); caja.querySelector('.cal [aria-pressed=true]').focus(); } }, String(i + 1));
        }))),
      h('div', { class: 'panel mt' }, h('h3', {}, `Citas del ${fecha(sel)}`), delDia.length ? delDia.map(c => filaCita(c, pinta)) : h('p', { class: 'suave' }, 'No hay citas este día.')));
  }
  pinta();
}
