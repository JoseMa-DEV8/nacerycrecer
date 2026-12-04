// Favoritos compartidos: profesionales, productos, anuncios, publicaciones y guías.
import { get, set } from './storage.js';
import { h, icon, toast, $$ } from './ui.js';

const VACIO = { pro: [], producto: [], anuncio: [], post: [], guia: [] };
export const favoritos = () => ({ ...VACIO, ...get('favorites', VACIO) });
export const esFavorito = (tipo, id) => favoritos()[tipo].includes(id);
export const totalFavoritos = () => Object.values(favoritos()).reduce((s, l) => s + l.length, 0);

export function alternar(tipo, id) {
  const f = favoritos();
  const estaba = f[tipo].includes(id);
  f[tipo] = estaba ? f[tipo].filter(x => x !== id) : [...f[tipo], id];
  set('favorites', f);
  toast(estaba ? 'Eliminado de favoritos' : 'Guardado en favoritos', 'heart');
  return !estaba;
}
export function quitarFavorito(tipo, id) {
  const f = favoritos();
  if (!f[tipo].includes(id)) return;
  f[tipo] = f[tipo].filter(x => x !== id);
  set('favorites', f);
}
export function botonFav(tipo, id, nombre) {
  return h('button', { type: 'button', class: 'btn-ico fav', 'data-fav': `${tipo}:${id}`, 'aria-pressed': String(esFavorito(tipo, id)), 'aria-label': `Favorito: ${nombre}` }, icon('heart'));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fav]');
  if (!b) return;
  const [tipo, id] = b.dataset.fav.split(':');
  const activo = alternar(tipo, id);
  $$(`[data-fav="${b.dataset.fav}"]`).forEach(x => x.setAttribute('aria-pressed', String(activo)));
});
