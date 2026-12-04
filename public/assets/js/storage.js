// Acceso centralizado a localStorage. Todas las claves usan el prefijo nc_.
const PREFIJO = 'nc_';
const VERSION = 1;
const memoria = new Map(); // respaldo si el navegador bloquea el almacenamiento

export function get(clave, inicial) {
  try {
    const crudo = localStorage.getItem(PREFIJO + clave);
    if (crudo !== null) {
      const valor = JSON.parse(crudo);
      const mismoTipo = Array.isArray(inicial) ? Array.isArray(valor)
        : inicial && typeof inicial === 'object' ? valor && typeof valor === 'object' && !Array.isArray(valor) : true;
      if (mismoTipo) return valor;
      localStorage.removeItem(PREFIJO + clave); // dato corrupto
    }
  } catch {
    if (memoria.has(clave)) return structuredClone(memoria.get(clave));
    try { localStorage.removeItem(PREFIJO + clave); } catch { /* sin almacenamiento */ }
  }
  return structuredClone(inicial);
}

export function set(clave, valor) {
  try { localStorage.setItem(PREFIJO + clave, JSON.stringify(valor)); memoria.delete(clave); }
  catch { memoria.set(clave, structuredClone(valor)); }
  document.dispatchEvent(new CustomEvent('nc:cambio', { detail: clave }));
}

export function remove(clave) {
  memoria.delete(clave);
  try { localStorage.removeItem(PREFIJO + clave); } catch { /* sin almacenamiento */ }
  document.dispatchEvent(new CustomEvent('nc:cambio', { detail: clave }));
}

export function resetDemo() {
  memoria.clear();
  try {
    Object.keys(localStorage).filter(k => k.startsWith(PREFIJO)).forEach(k => localStorage.removeItem(k));
    Object.keys(sessionStorage).filter(k => k.startsWith(PREFIJO)).forEach(k => sessionStorage.removeItem(k));
  } catch { /* sin almacenamiento */ }
}

export const nuevoId = pre => `${pre}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

if (get('version', 0) !== VERSION) set('version', VERSION);
