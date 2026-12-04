const P = (id, autor, categoria, fecha, titulo, texto, r, imagen='') => ({ id, autor, categoria, fecha, titulo, texto, reacciones:{ encanta:r[0], acompano:r[1], enhorabuena:r[2] }, imagen: imagen && `assets/img/comunidad/${imagen}.svg` });
export const posts = [
  P('p1','f3','embarazo','2026-12-02','¡Ya estamos en la recta final! 🤰','Estamos preparando la bolsa y los nervios aumentan. ¿Qué os alegrasteis de llevar?',[18,9,21]),
  P('p2','f1','recien-nacidos','2026-12-01','Nuestra primera semana en casa','Todo es nuevo y precioso. Nos ha ayudado mucho organizar turnos y pedir ayuda sin vergüenza 💛',[34,22,15],'foto-habitacion'),
  P('p3','f5','lactancia','2026-11-29','Un rincón cómodo para las tomas','He puesto una butaca, un cojín y agua a mano. ¿Cómo es el vuestro?',[12,7,2]),
  P('p4','f6','sueno','2026-11-27','Rutina de noche en equipo','Baño, luz suave y un cuento. A nosotros nos ayuda a bajar revoluciones a toda la familia 🌙',[27,11,3]),
  P('p5','f2','crecimiento','2026-11-24','¡Primeros gateos!','Hemos tenido que reorganizar el salón entero. Qué emoción verle explorar.',[41,3,38],'foto-juego'),
  P('p6','f4','experiencias','2026-11-21','Ser abuelos que cuidan','Cuidar a nuestra nieta por las tardes es un regalo. También intentamos respetar las normas de sus padres.',[52,8,10]),
  P('p7','f1','experiencias','2026-11-18','El primer paseo largo','Salimos casi con una mudanza entera, pero volvimos felices ☀️',[23,5,6],'foto-paseo'),
  P('p8','f3','embarazo','2026-11-15','¿Cómo contasteis la noticia?','Queremos hacer algo sencillo y bonito para la familia. Se aceptan ideas.',[19,2,29]),
  P('p9','f6','recien-nacidos','2026-11-12','Consejos para las visitas','Acordamos horarios cortos y pedimos que avisaran antes. Nos dio mucha tranquilidad.',[30,17,1]),
  P('p10','f5','sueno','2026-11-09','Noches movidas, mañanas con café','Solo quería compartirlo por si alguien más está igual. ¡Ánimo a todas las familias!',[16,44,0])
];
const C = (id, post, autor, texto, padre=null) => ({ id, post, autor, texto, padre, fecha:'2026-12-02' });
export const comments = [
  C('c1','p1','f1','Unos calcetines gorditos y un cargador largo. ¡Mucho ánimo!'), C('c2','p1','f5','Enhorabuena, qué momento tan bonito.'), C('c3','p1','f3','¡Apuntado lo del cargador!','c1'),
  C('c4','p2','f4','Pedir ayuda es de valientes.'), C('c5','p2','f6','Los turnos nos salvaron también.'),
  C('c6','p3','f3','Me encanta la idea de la butaca.'), C('c7','p3','f1','Yo añadí una cesta con todo.'),
  C('c8','p4','f2','Nosotros ponemos música tranquila.'), C('c9','p4','f5','El trabajo en equipo se nota.'),
  C('c10','p5','f4','¡Qué alegría! Cuidado con las esquinas.'), C('c11','p5','f1','Enhorabuena, explorador.'),
  C('c12','p6','f5','Qué suerte tiene vuestra nieta.'), C('c13','p6','f2','Precioso lo de respetar las normas.'),
  C('c14','p7','f6','La mochila siempre pesa el doble 😅'), C('c15','p7','f3','Qué ganas de vivirlo.'),
  C('c16','p8','f4','Con una foto de unos patucos.'), C('c17','p8','f1','Nosotros con una tarta.'),
  C('c18','p9','f2','Muy buena idea avisar antes.'), C('c19','p10','f1','Aquí otra con café en mano.'), C('c20','p10','f4','Os mandamos un abrazo enorme.')
];
export const categories = [
  { id:'embarazo', nombre:'Embarazo', icono:'heart', tono:'rosa' }, { id:'recien-nacidos', nombre:'Recién nacidos', icono:'baby', tono:'azul' },
  { id:'lactancia', nombre:'Lactancia', icono:'milk', tono:'crema' }, { id:'sueno', nombre:'Sueño y descanso', icono:'moon', tono:'lila' },
  { id:'crecimiento', nombre:'Crecimiento infantil', icono:'sprout', tono:'menta' }, { id:'experiencias', nombre:'Experiencias familiares', icono:'users', tono:'rosa' }
];
export const groups = [
  { id:'g1', nombre:'Familias primerizas', descripcion:'Para compartir las primeras veces.', miembros:128 },
  { id:'g2', nombre:'Esperando a nuestro bebé', descripcion:'Ilusiones y preparativos del embarazo.', miembros:94 },
  { id:'g3', nombre:'Bebés de 0 a 6 meses', descripcion:'El día a día de los primeros meses.', miembros:156 }
];
