# Nacer y Crecer

**Cuidamos de quienes cuidan.** Prototipo web de una plataforma de acompañamiento a familias durante la crianza.

## Objetivo académico
Presentar el modelo de negocio en una exposición universitaria (Universidad de Castilla-La Mancha). Todas las operaciones son simuladas.

## Tecnologías
HTML5, CSS3 propio, JavaScript (módulos ES6), GSAP + ScrollTrigger (en `assets/vendor`), iconos Lucide (selección local), tipografías Nunito y Plus Jakarta Sans en WOFF2, `localStorage`.

## Estructura
    public/            páginas HTML (lo único que se publica)
      assets/css       variables, base, layout, components, pages, dashboard, animations, responsive
      assets/js        un módulo por responsabilidad (home.js: portada; pages.js: acceso, talleres, centros y contacto)
      assets/data      datos ficticios
      assets/img       logotipo e ilustraciones
      assets/fonts, icons, vendor
    tools/             script que generó las ilustraciones provisionales

## Funcionalidades
Directorio y fichas de profesionales, reservas en cuatro pasos, consulta inmediata, videollamada y chat simulados, talleres y centros, comunidad (publicaciones, comentarios, reacciones, grupos, denuncias), marketplace y segunda mano, guías, plan Plus, favoritos, panel privado con calendario, contacto.

## Ejecutar en local
Los módulos ES necesitan un servidor local; abrir el archivo con doble clic no funciona.

- **Live Server:** abre la carpeta en VS Code, instala la extensión *Live Server*, clic derecho en `public/index.html` > *Open with Live Server*. Si sirve desde la raíz, la dirección termina en `/public/index.html`.
- **Alternativa:** `python -m http.server 8000 --directory public` y abre http://localhost:8000.

No hace falta base de datos, servidor de aplicaciones ni instalar dependencias.

## Demostración
Pulsa **Ver demostración** (portada) o **Entrar en modo demostración** (acceso). Se entra como Laura Martínez.

**Restablecer datos:** Mi panel > Ajustes > Restablecer demostración. Solo borra las claves `nc_`.

## Recorrido para la exposición
1. Inicio. 2. Ver demostración. 3. Servicios > Pediatría > Reservar. 4. Mis consultas > Entrar en la sala. 5. Comunidad > Crear publicación. 6. Productos (guardar) y Segunda mano > Publicar anuncio. 7. Plus > Activar. 8. Mi panel. 9. Sobre nosotras.

Restablece los datos antes de empezar.

## Modificar contenido
- Datos: edita `public/assets/data/*.js` sin cambiar los `id`. Los datos ya modificados en el navegador tienen prioridad: restablece la demostración para ver los cambios.
- Imágenes: las ilustraciones SVG son **provisionales**. Copia tus fotos (WebP, menos de 150 KB; portada, menos de 300 KB) en `assets/img` y cambia la ruta en el HTML o en los datos. Usa nombres en minúsculas y sin espacios.
- Logotipo: `assets/img/branding/` contiene el original, solo recortado y con fondo transparente. Su subtítulo («Crecer juntos · Comunidad y crianza») es distinto del eslogan de la web.

## Subir a GitHub
Crea un repositorio vacío y ejecuta en esta carpeta:

    git init
    git add .
    git commit -m "Prototipo Nacer y Crecer"
    git branch -M main
    git remote add origin https://github.com/TU_USUARIO/nacer-y-crecer.git
    git push -u origin main

## Desplegar en Render
New > **Static Site** > conecta el repositorio.
Rama `main` · Root Directory: vacío (raíz) · Build Command: vacío o `echo "Static site ready"` · Publish Directory: `public` · Sin variables de entorno.

## Limitaciones
Sin backend, autenticación, pagos, correo ni asistencia sanitaria. Los datos se quedan en el navegador usado y no se sincronizan. La página 404 usa rutas desde la raíz del dominio.
