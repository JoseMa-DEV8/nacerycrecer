import { guides } from '../data/guides.js';
import { h, img, $, param, normaliza, debounce, enlaceBtn, boton, vacio, aviso, noEncontrado } from './ui.js';
import { botonFav } from './favorites.js';

export { guides };
export function tarjetaGuia(g) {
  const url = `articulo.html?id=${g.id}`;
  return h('article', { class: 'tarjeta tarjeta--eleva' }, h('a', { class: 'tarjeta__img', href: url, tabindex: '-1', 'aria-hidden': 'true' }, img(g.imagen, '', 400, 300)), botonFav('guia', g.id, g.titulo),
    h('div', { class: 'tarjeta__cuerpo' }, h('span', { class: 'etiqueta' }, g.categoria), h('h3', {}, h('a', { href: url }, g.titulo)), h('p', { class: 'suave' }, g.descripcion),
      h('div', { class: 'fila fila--entre tarjeta__pie' }, h('span', { class: 'suave' }, `${g.minutos} min de lectura`), enlaceBtn('Leer', url, 'btn--suave btn--peq'))));
}
function blog() {
  const f = $('#filtros'), lista = $('#lista');
  f.categoria.append(...[...new Set(guides.map(g => g.categoria))].map(c => h('option', { value: c }, c)));
  const pinta = () => {
    const q = normaliza(f.q.value.trim());
    const r = guides.filter(g => normaliza(g.titulo + ' ' + g.descripcion).includes(q) && (!f.categoria.value || g.categoria === f.categoria.value));
    lista.replaceChildren(...(r.length ? r.map(tarjetaGuia) : [vacio('Sin resultados', 'Prueba con otra palabra.', boton('Quitar filtros', () => { f.reset(); pinta(); }))]));
  };
  f.addEventListener('input', debounce(pinta));
  f.addEventListener('submit', e => { e.preventDefault(); pinta(); });
  pinta();
}
function articulo() {
  const main = $('main'), g = guides.find(x => x.id === param('id'));
  if (!g) return noEncontrado(main, 'este artículo', 'guias.html');
  document.title = `${g.titulo} · Nacer y Crecer`;
  main.replaceChildren(h('article', { class: 'seccion contenedor estrecho articulo' }, h('p', {}, h('a', { href: 'guias.html' }, '← Volver a las guías')),
    h('span', { class: 'etiqueta' }, g.categoria), h('div', { class: 'fila fila--entre' }, h('h1', {}, g.titulo), botonFav('guia', g.id, g.titulo)),
    h('p', { class: 'lead' }, `${g.descripcion} · ${g.minutos} minutos de lectura`), img(g.imagen, `Ilustración de la guía «${g.titulo}»`, 800, 450, { loading: 'eager' }),
    g.contenido.map(([t, x]) => [h('h2', {}, t), h('p', {}, x)]),
    aviso('Contenido educativo y general de demostración. No sustituye el consejo de profesionales sanitarios.'),
    h('h2', { class: 'mt' }, 'Sigue leyendo'), h('div', { class: 'grid' }, guides.filter(x => x !== g).slice(0, 2).map(tarjetaGuia))));
}
if (document.body.dataset.page === 'guias') blog();
if (document.body.dataset.page === 'articulo') articulo();
