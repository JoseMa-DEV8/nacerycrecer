import { products, productCategories } from '../data/products.js';
import { listings as ANUNCIOS, conditions, demoImages } from '../data/listings.js';
import { families } from '../data/families.js';
import { get, set, nuevoId } from './storage.js';
import { h, img, $, param, euros, normaliza, debounce, boton, enlaceBtn, vacio, aviso, modal, confirmar, campo, formulario, eligeImagen, toast, noEncontrado } from './ui.js';
import { botonFav, quitarFavorito } from './favorites.js';
import { requiereSesion, perfil, haySesion } from './auth.js';

export { products, productCategories };
export const anuncios = () => get('listings', ANUNCIOS);
const cat = id => productCategories.find(c => c.id === id)?.nombre || '';
const estados = ['disponible', 'reservado', 'vendido'];
const vendedor = a => a.vendedor === 'yo' ? { nombre: `${perfil().nombre} (tú)`, avatar: perfil().avatar, descripcion: 'Tu anuncio de demostración.' } : families.find(f => f.id === a.vendedor) || families[0];

export function tarjetaProducto(p) {
  const url = `producto.html?id=${p.id}`;
  return h('article', { class: 'tarjeta tarjeta--eleva' }, h('a', { class: 'tarjeta__img', href: url, tabindex: '-1', 'aria-hidden': 'true' }, img(p.imagen, '', 400, 300)), botonFav('producto', p.id, p.nombre),
    h('div', { class: 'tarjeta__cuerpo' }, h('span', { class: 'etiqueta' }, cat(p.categoria)), h('h3', {}, h('a', { href: url }, p.nombre)),
      h('p', { class: 'suave' }, `★ ${p.nota.toLocaleString('es-ES')} · valoración de ejemplo`),
      h('div', { class: 'fila fila--entre tarjeta__pie' }, h('span', { class: 'precio' }, euros(p.precio)), enlaceBtn('Ver ficha', url, 'btn--suave btn--peq'))));
}
export function tarjetaAnuncio(a) {
  const url = `anuncio.html?id=${encodeURIComponent(a.id)}`;
  return h('article', { class: 'tarjeta tarjeta--eleva' }, h('a', { class: 'tarjeta__img', href: url, tabindex: '-1', 'aria-hidden': 'true' }, img(a.imagen, '', 400, 300)), botonFav('anuncio', a.id, a.titulo),
    h('div', { class: 'tarjeta__cuerpo' }, h('span', { class: `etiqueta etiqueta--${a.estado}` }, a.estado), h('h3', {}, h('a', { href: url }, a.titulo)),
      h('p', { class: 'suave' }, `${a.condicion} · ${a.ubicacion}`),
      h('div', { class: 'fila fila--entre tarjeta__pie' }, h('span', { class: 'precio' }, euros(a.precio)), enlaceBtn('Ver anuncio', url, 'btn--suave btn--peq'))));
}

export function cambiarEstado(id, estado) { set('listings', anuncios().map(a => a.id === id ? { ...a, estado } : a)); }
export function borrarAnuncio(a, despues) {
  confirmar({ titulo: 'Eliminar anuncio', texto: `Se eliminará «${a.titulo}», también de favoritos y mensajes.`, ok: 'Eliminar anuncio', alAceptar: () => {
    set('listings', anuncios().filter(x => x.id !== a.id));
    quitarFavorito('anuncio', a.id);
    const m = get('messages', []); if (m.some(c => c.id === `mkt-${a.id}`)) set('messages', m.filter(c => c.id !== `mkt-${a.id}`));
    toast('Anuncio eliminado'); despues();
  } });
}

function catalogo(tipo) {
  const usado = tipo === 'anuncio';
  const f = $('#filtros'), lista = $('#lista');
  f.categoria.append(...productCategories.map(c => h('option', { value: c.id }, c.nombre)));
  if (productCategories.some(c => c.id === param('categoria'))) f.categoria.value = param('categoria');
  f.q.value = param('q') || '';
  const pinta = () => {
    const q = normaliza(f.q.value.trim());
    const r = (usado ? anuncios() : products).filter(x => normaliza(x.titulo || x.nombre).includes(q) && (!f.categoria.value || x.categoria === f.categoria.value) && (!usado || !f.estado.value || x.estado === f.estado.value));
    if (f.orden?.value) r.sort((a, b) => (a.precio - b.precio) * (f.orden.value === 'asc' ? 1 : -1));
    $('#total').textContent = `${r.length} ${r.length === 1 ? 'resultado' : 'resultados'}`;
    lista.replaceChildren(...(r.length ? r.map(usado ? tarjetaAnuncio : tarjetaProducto) : [vacio('Sin resultados', 'Prueba con otra búsqueda.', boton('Quitar filtros', () => { f.reset(); f.q.value = ''; f.categoria.value = ''; pinta(); }))]));
  };
  f.addEventListener('input', debounce(pinta));
  f.addEventListener('submit', e => { e.preventDefault(); pinta(); });
  pinta();
}

function inicioMarket() {
  $('#cats').replaceChildren(...productCategories.map(c => h('a', { class: 'tarjeta tarjeta--eleva', href: `productos.html?categoria=${c.id}`, style: 'text-decoration:none;color:inherit' },
    h('span', { class: 'tarjeta__img' }, img(`assets/img/productos/cat-${c.id}.svg`, '', 400, 300)), h('span', { class: 'tarjeta__cuerpo' }, h('strong', {}, c.nombre)))));
  $('#destacados').replaceChildren(...[1, 3, 5, 10].map(i => tarjetaProducto(products[i - 1])));
  $('#usados').replaceChildren(...anuncios().filter(a => a.estado === 'disponible').slice(0, 4).map(tarjetaAnuncio));
}

function fichaProducto() {
  const main = $('main'), p = products.find(x => x.id === param('id'));
  if (!p) return noEncontrado(main, 'este producto', 'productos.html');
  document.title = `${p.nombre} · Nacer y Crecer`;
  const tienda = () => modal('Enlace de afiliación (demostración)', h('div', {}, h('p', {}, 'En la plataforma real, este botón te llevaría a la tienda de un comercio colaborador y Nacer y Crecer podría recibir una comisión por determinadas compras, sin coste añadido para la familia.'), aviso('Operación simulada: no hay tiendas externas, programas de afiliación ni compras reales.')));
  main.replaceChildren(h('section', { class: 'seccion contenedor' }, h('p', {}, h('a', { href: 'productos.html' }, '← Volver a productos')),
    h('div', { class: 'ficha' }, img(p.imagen, `Ilustración de ${p.nombre}`, 600, 600, { loading: 'eager' }),
      h('div', { class: 'pila' }, h('div', {}, h('span', { class: 'etiqueta' }, cat(p.categoria)), h('div', { class: 'fila fila--entre' }, h('h1', {}, p.nombre), botonFav('producto', p.id, p.nombre)), h('p', { class: 'precio' }, `${euros(p.precio)} · precio orientativo`), h('p', { class: 'lead' }, p.descripcion)),
        h('ul', {}, p.caracteristicas.map(c => h('li', {}, c))), boton('Ver en tienda', tienda, 'btn--rosa', 'shopping-bag'),
        h('div', {}, h('h2', { class: 'h3' }, `Valoraciones ficticias · ${p.nota.toLocaleString('es-ES')} de 5`), h('p', { class: 'comentario' }, '«Cumple lo que esperábamos en casa.» — Familia ficticia'), h('p', { class: 'comentario' }, '«Práctico y con un diseño bonito.» — Familia ficticia')))),
    h('h2', { class: 'mt' }, 'Productos relacionados'),
    h('div', { class: 'grid grid--4' }, [...products.filter(x => x.categoria === p.categoria && x !== p), ...products.filter(x => x.categoria !== p.categoria)].slice(0, 4).map(tarjetaProducto))));
}

function fichaAnuncio() {
  const main = $('main');
  const pinta = () => {
    const a = anuncios().find(x => x.id === param('id'));
    if (!a) return noEncontrado(main, 'este anuncio', 'segunda-mano.html');
    document.title = `${a.titulo} · Nacer y Crecer`;
    const v = vendedor(a), mio = a.vendedor === 'yo' && haySesion();
    const contactar = async () => {
      if (!requiereSesion()) return;
      const { abrirChat } = await import('./chat.js');
      abrirChat({ id: `mkt-${a.id}`, tipo: 'marketplace', nombre: `${v.nombre} · ${a.titulo}`, avatar: v.avatar });
    };
    const comprar = () => {
      if (!requiereSesion()) return;
      confirmar({ titulo: 'Confirmar compra ficticia', texto: `«${a.titulo}» por ${euros(a.precio)}.`, ok: 'Confirmar compra simulada', nota: 'Operación simulada: no se realiza ningún pago ni envío.', alAceptar: () => {
        if (anuncios().find(x => x.id === a.id)?.estado !== 'disponible') return;
        set('purchases', [...get('purchases', []), { id: nuevoId('compra'), anuncio: a.id, titulo: a.titulo, importe: a.precio }]);
        cambiarEstado(a.id, 'vendido'); pinta();
        modal('Compra simulada confirmada', h('div', { class: 'centro' }, h('div', { class: 'exito' }, '✓'), h('p', {}, `Has «comprado» ${a.titulo} por ${euros(a.precio)}. No se ha cobrado nada.`)));
      } });
    };
    main.replaceChildren(h('section', { class: 'seccion contenedor' }, h('p', {}, h('a', { href: 'segunda-mano.html' }, '← Volver a segunda mano')),
      h('div', { class: 'ficha' }, img(a.imagen, `Ilustración de ${a.titulo}`, 600, 600, { loading: 'eager' }),
        h('div', { class: 'pila' }, h('div', {}, h('span', { class: `etiqueta etiqueta--${a.estado}` }, a.estado), h('div', { class: 'fila fila--entre' }, h('h1', {}, a.titulo), botonFav('anuncio', a.id, a.titulo)), h('p', { class: 'precio' }, euros(a.precio)), h('p', { class: 'lead', style: 'overflow-wrap:anywhere' }, a.descripcion)),
          h('div', { class: 'panel' }, [['Categoría', cat(a.categoria)], ['Estado de conservación', a.condicion], ['Ubicación de ejemplo', a.ubicacion], ['Entrega (ilustrativa)', a.entrega]].map(([k, x]) => h('p', {}, h('strong', {}, `${k}: `), x))),
          h('div', { class: 'panel bebe' }, img(v.avatar, '', 56, 56, { class: 'avatar' }), h('div', {}, h('strong', {}, v.nombre), h('div', { class: 'suave' }, `${v.descripcion} Vendedor ficticio.`))),
          mio ? h('div', { class: 'fila' }, enlaceBtn('Editar anuncio', `publicar.html?id=${encodeURIComponent(a.id)}`, '', 'pencil'), enlaceBtn('Gestionar mis anuncios', 'panel.html#anuncios', 'btn--suave'))
            : h('div', { class: 'fila' }, boton('Contactar', contactar, 'btn--suave', 'message-circle'), h('button', { type: 'button', class: 'btn btn--rosa', disabled: a.estado !== 'disponible', onclick: comprar }, a.estado === 'disponible' ? 'Comprar' : `Artículo ${a.estado}`)),
          aviso('Compra y contacto simulados. No se realizan pagos ni envíos.')))));
  };
  pinta();
}

function publicar() {
  const caja = $('#publicar');
  const id = param('id'), original = id ? anuncios().find(a => a.id === id && a.vendedor === 'yo') : null;
  if (id && !original) return noEncontrado($('main'), 'ese anuncio entre los tuyos', 'panel.html#anuncios');
  const v = original || {};
  const form = h('form', { class: 'panel pila' },
    campo('Título', 'titulo', { required: true, minlength: '4', maxlength: '70', valor: v.titulo }),
    campo('Descripción', 'descripcion', { tipo: 'textarea', required: true, minlength: '10', maxlength: '500', valor: v.descripcion }),
    campo('Categoría', 'categoria', { tipo: 'select', required: true, valor: v.categoria || '', opciones: [['', 'Elige una categoría'], ...productCategories.map(c => [c.id, c.nombre])] }),
    campo('Estado de conservación', 'condicion', { tipo: 'select', required: true, valor: v.condicion || 'Muy bueno', opciones: conditions.map(c => [c, c]) }),
    campo('Precio (euros)', 'precio', { tipo: 'number', required: true, min: '1', max: '2000', step: '0.5', valor: v.precio ?? '' }),
    campo('Ubicación de ejemplo', 'ubicacion', { tipo: 'select', required: true, valor: v.ubicacion || 'Albacete (ejemplo)', opciones: ['Albacete', 'Ciudad Real', 'Cuenca', 'Guadalajara', 'Toledo'].map(c => [`${c} (ejemplo)`, `${c} (ejemplo)`]) }),
    eligeImagen('imagen', demoImages, v.imagen || demoImages[0], 'Imagen de demostración'),
    aviso('Anuncio simulado guardado solo en este navegador. No incluyas direcciones ni datos personales.'),
    h('button', { type: 'submit', class: 'btn btn--rosa btn--bloque' }, original ? 'Guardar cambios' : 'Publicar anuncio'));
  let enviado = false;
  formulario(form, d => {
    if (enviado || !requiereSesion()) return; enviado = true;
    const datos = { ...d, precio: Number(d.precio) };
    const nuevoID = original?.id || nuevoId('a');
    set('listings', original ? anuncios().map(a => a.id === id ? { ...a, ...datos } : a) : [{ id: nuevoID, vendedor: 'yo', estado: 'disponible', entrega: 'Entrega en mano', ...datos }, ...anuncios()]);
    caja.replaceChildren(h('div', { class: 'panel centro', role: 'status' }, h('div', { class: 'exito' }, '✓'), h('h2', {}, original ? 'Anuncio actualizado' : 'Anuncio publicado'),
      h('div', { class: 'fila centro' }, enlaceBtn('Ver anuncio', `anuncio.html?id=${nuevoID}`), enlaceBtn('Mis anuncios', 'panel.html#anuncios', 'btn--suave'), enlaceBtn('Ir al mercadillo', 'segunda-mano.html', 'btn--suave'))));
  });
  if (original) $('h1').textContent = 'Editar anuncio';
  caja.replaceChildren(form);
  if (!haySesion()) requiereSesion();
}

const pg = document.body.dataset.page;
if (pg === 'marketplace') inicioMarket();
if (pg === 'productos') catalogo('producto');
if (pg === 'segunda-mano') catalogo('anuncio');
if (pg === 'producto') fichaProducto();
if (pg === 'anuncio') fichaAnuncio();
if (pg === 'publicar') publicar();
