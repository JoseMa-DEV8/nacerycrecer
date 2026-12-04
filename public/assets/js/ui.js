import { ICONS } from './icons.js';

// Crea elementos de forma segura: los textos siempre se insertan como texto.
export function h(etiqueta, props = {}, ...hijos) {
  const el = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (['value', 'checked', 'selected', 'disabled'].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...hijos.flat(Infinity).filter(x => x !== null && x !== undefined && x !== false));
  return el;
}

export function icon(nombre) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'ico');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = ICONS[nombre] || ICONS.sparkles; // contenido constante del proyecto
  return svg;
}

export const $ = (s, c = document) => c.querySelector(s);
export const $$ = (s, c = document) => [...c.querySelectorAll(s)];
export const param = n => new URLSearchParams(location.search).get(n);
export const euros = n => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
export const isoLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fecha = (iso, op = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(iso + 'T12:00:00').toLocaleDateString('es-ES', op);
export const normaliza = t => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
export function debounce(fn, ms = 180) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

export const img = (src, alt, w = 400, alto = 300, extra = {}) => h('img', { src, alt, width: w, height: alto, loading: 'lazy', ...extra });
export const boton = (texto, onclick, clase = '', ico) => h('button', { type: 'button', class: `btn ${clase}`.trim(), onclick }, ico && icon(ico), texto);
export const enlaceBtn = (texto, href, clase = '', ico) => h('a', { href, class: `btn ${clase}`.trim() }, ico && icon(ico), texto);
export const aviso = (texto, ico = 'info') => h('div', { class: 'alerta' }, icon(ico), h('span', {}, texto));
export const vacio = (titulo, texto, accion) => h('div', { class: 'vacio' }, h('h3', {}, titulo), h('p', { class: 'suave' }, texto), accion);

export function toast(texto, ico = 'circle-check') {
  let zona = $('.avisos');
  if (!zona) { zona = h('div', { class: 'avisos', role: 'status', 'aria-live': 'polite' }); document.body.append(zona); }
  // Dentro de un diálogo abierto los avisos deben quedar por encima de él
  const abierto = $$('dialog[open]').pop();
  (abierto || document.body).append(zona);
  const t = h('div', { class: 'toast' }, icon(ico), h('span', {}, texto));
  zona.append(t);
  setTimeout(() => t.remove(), 3800);
}

export function modal(titulo, contenido, { alCerrar } = {}) {
  const previo = document.activeElement;
  const id = 'm' + Math.random().toString(36).slice(2, 8);
  const d = h('dialog', { 'aria-labelledby': id });
  let cerrado = false;
  const fin = () => {
    if (cerrado) return;
    cerrado = true;
    const zona = $('.avisos', d); if (zona) document.body.append(zona);
    d.close(); d.remove(); alCerrar?.(); if (previo?.isConnected) previo.focus();
  };
  const cerrar = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return fin();
    d.classList.add('cerrando'); setTimeout(fin, 180);
  };
  d.append(h('div', { class: 'modal' },
    h('div', { class: 'modal__cab' }, h('h2', { id, class: 'h3' }, titulo),
      h('button', { type: 'button', class: 'btn-ico', 'aria-label': 'Cerrar', onclick: cerrar }, icon('x'))),
    contenido));
  d.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  d.addEventListener('click', e => { if (e.target === d) cerrar(); });
  document.body.append(d);
  d.showModal();
  return { cerrar, el: d };
}

export function confirmar({ titulo, texto, ok, nota, alAceptar }) {
  let usado = false;
  const m = modal(titulo, h('div', {}, h('p', {}, texto), nota && aviso(nota),
    h('div', { class: 'fila mt' },
      boton(ok, () => { if (usado) return; usado = true; m.cerrar(); alAceptar(); }, 'btn--rosa'),
      boton('Volver', () => m.cerrar(), 'btn--suave'))));
  return m;
}

let n = 0;
export function campo(etiqueta, nombre, { tipo = 'text', opciones, valor = '', ...attrs } = {}) {
  const id = `c-${nombre}-${++n}`;
  let control;
  if (tipo === 'select') control = h('select', { id, name: nombre, ...attrs }, opciones.map(([v, t]) => h('option', { value: v, selected: v === valor }, t)));
  else if (tipo === 'textarea') { control = h('textarea', { id, name: nombre, ...attrs }); control.value = valor; }
  else control = h('input', { id, name: nombre, type: tipo, value: valor, ...attrs });
  return h('div', { class: 'campo' }, h('label', { for: id }, etiqueta), control);
}

function mensajeError(c) {
  const v = c.value.trim();
  if (c.required && !v) return 'Completa este campo.';
  if (v && c.minLength > 0 && v.length < c.minLength) return `Escribe al menos ${c.minLength} caracteres.`;
  if (c.type === 'number' && v && (+v < +c.min || (c.max && +v > +c.max))) return `Indica un número entre ${c.min} y ${c.max}.`;
  return '';
}
function valida(c) {
  const msg = mensajeError(c);
  const caja = c.closest('.campo');
  caja?.querySelector('.error')?.remove();
  c.setAttribute('aria-invalid', String(!!msg));
  c.removeAttribute('aria-describedby');
  if (msg && caja) {
    const e = h('span', { class: 'error', id: c.id + '-e' }, msg);
    caja.append(e); c.setAttribute('aria-describedby', e.id);
  }
  return !msg;
}
// Valida al salir del campo y al enviar; entrega los valores ya recortados.
export function formulario(form, alEnviar) {
  form.noValidate = true;
  const controles = () => $$('input:not([type=radio]):not([type=checkbox]), select, textarea', form);
  form.addEventListener('focusout', e => { if (controles().includes(e.target) && e.target.value) valida(e.target); });
  form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') valida(e.target); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const malos = controles().filter(c => !valida(c));
    if (malos.length) return malos[0].focus();
    alEnviar(Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()])));
  });
  return form;
}

export function eligeImagen(nombre, rutas, actual, leyenda) {
  return h('fieldset', { class: 'campo', style: 'border:0;padding:0;margin:0' }, h('legend', {}, leyenda),
    h('div', { class: 'elige-img' }, rutas.map((r, i) => h('label', {},
      h('input', { type: 'radio', name: nombre, value: r, checked: r === actual, 'aria-label': r ? `Imagen de ejemplo ${i + 1}` : 'Sin imagen' }),
      r ? img(r, '', 100, 100) : h('img', { src: 'assets/img/comunidad/avatar-anonimo.svg', alt: 'Sin imagen', width: 100, height: 100 })))));
}

export function acordeon(items) {
  return h('div', { class: 'acordeon' }, items.map(([p, r], i) => {
    const panel = h('div', { class: 'acordeon__panel', id: `faq-${i}`, hidden: true }, h('p', {}, r));
    const b = h('button', { type: 'button', 'aria-expanded': 'false', 'aria-controls': `faq-${i}`, onclick: () => {
      const abre = panel.hidden; panel.hidden = !abre; b.setAttribute('aria-expanded', String(abre));
    } }, h('span', {}, p), icon('chevron-down'));
    return h('div', { class: 'acordeon__item' }, h('h3', { style: 'margin:0;font:inherit' }, b), panel);
  }));
}

export function noEncontrado(main, que, href) {
  main.replaceChildren(h('section', { class: 'seccion contenedor' },
    vacio(`No encontramos ${que}`, 'Puede que se haya eliminado o que el enlace no sea correcto.', enlaceBtn('Volver al listado', href))));
}
