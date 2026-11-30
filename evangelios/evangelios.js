/* EVANGELIO DEL DÍA - MÓDULO LOCAL */

// Base de datos de lecturas (puedes añadir o editar los días que quieras)
var evangeliosDB = {
  // Formato: "DD/MM": { titulo: "...", texto: "..." }
  "28/11": {
    cita: "San Lucas 21, 34-36",
    titulo: "Velad en todo tiempo",
    texto: "«Tened cuidado de vosotros mismos, no sea que vuestros corazones se emboten por el atracón, la borrachera y las preocupaciones de la vida, y se os eche encima de repente aquel día... Velad, pues, en todo tiempo pidiendo fuerza para escapar de todo lo que va a suceder y manteneros en pie ante el Hijo del hombre»."
  },
  "29/11": {
    cita: "San Mateo 24, 37-44",
    titulo: "Estar preparados",
    texto: "«Por tanto, estad también vosotros preparados, porque a la hora que menos penséis viene el Hijo del hombre»."
  },
  "30/11": {
    cita: "San Mateo 4, 18-22",
    titulo: "Fiesta de San Andrés, Apóstol",
    texto: "Paseando junto al mar de Galilea, vio a dos hermanos... y les dijo: «Venid en pos de mí y os haré pescadores de hombres». Ellos al instante dejaron las redes y lo siguieron."
  },
  "01/12": {
    cita: "San Lucas 10, 21-24",
    titulo: "Alegría en el Espíritu Santo",
    texto: "«Te doy gracias, Padre, Señor del cielo y de la tierra, porque has escondido estas cosas a los sabios y entendidos y se las has revelado a la gente sencilla»."
  },
  "02/12": {
    cita: "San Mateo 8, 5-11",
    titulo: "La fe del centurión",
    texto: "«Señor, no soy digno de que entres bajo mi techo; basta que digas una palabra y mi criado quedará sano»."
  },
  "03/12": {
    cita: "San Mateo 15, 29-37",
    titulo: "Jesús sana a muchos y multiplica los panes",
    texto: "Se le acercó mucha gente trayendo lisiados, ciegos, mudos, inválidos y otros muchos, y los pusieron a sus pies; y él los curó."
  },
  "04/12": {
    cita: "San Mateo 9, 27-31",
    titulo: "Dos ciegos recobran la vista",
    texto: "Jesús les tocó los ojos diciendo: «Que os suceda conforme a vuestra fe». Y se les abrieron los ojos."
  },
  "05/12": {
    cita: "San Mateo 9, 35 - 10, 1. 6-8",
    titulo: "La mies es abundante",
    texto: "Al ver a las multitudes, se compadecía de ellas, porque estaban extenuadas y abandonadas, como ovejas que no tienen pastor."
  },
  "06/12": {
    cita: "San Mateo 3, 1-12",
    titulo: "Preparad el camino del Señor",
    texto: "«En aquellos días se presentó Juan el Bautista proclamando en el desierto de Judea: Convertíos, porque está cerca el reino de los cielos»."
  },
  "07/12": {
    cita: "San Lucas 5, 17-26",
    titulo: "Tus pecados quedan perdonados",
    texto: "Viendo Jesús la fe de ellos, dijo: «Hombre, tus pecados quedan perdonados»."
  },
  "08/12": {
    cita: "San Lucas 1, 26-38",
    titulo: "La Anunciación del Señor",
    texto: "«Alégrate, llena de gracia, el Señor está contigo... He aquí la esclava del Señor; hágase en mí según tu palabra»."
  },
  "09/12": {
    cita: "San Mateo 18, 12-14",
    titulo: "La oveja perdida",
    texto: "«¿Qué os parece? Si un hombre tiene cien ovejas y se le extravía una, ¿no deja las noventa y nueve en los montes para ir en busca de la extraviada?»."
  },
  "10/12": {
    cita: "San Mateo 11, 28-30",
    titulo: "Venid a mí todos los que estáis cansados",
    texto: "«Venid a mí todos los que estáis cansados y agobiados, y yo os aliviaré. Cargad con mi yugo y aprended de mí, que soy manso y humilde de corazón»."
  },
  "11/12": {
    cita: "San Mateo 11, 16-19",
    titulo: "La sabiduría se reconoce en sus frutos",
    texto: "Jesús compara a su generación con niños en la plaza que no se ponen de acuerdo ni en la alegría ni en la tristeza, y recuerda que el camino auténtico se demuestra con obras coherentes."
  },
  "12/12": {
    cita: "San Mateo 17, 9a. 10-13",
    titulo: "La llegada de Elías y el anuncio del camino",
    texto: "Al bajar del monte, los discípulos preguntan por la venida de Elías, y Jesús explica que Juan el Bautista ya vino preparando el camino sin que muchos quisieran escucharlo."
  },
  "13/12": {
    cita: "San Mateo 18, 12-14",
    titulo: "Cuidar lo que se pierde",
    texto: "Con la imagen del pastor que busca a la oveja extraviada, el pasaje subraya que Dios no da por perdido a nadie y se alegra profundamente cuando alguien vuelve."
  },
  "14/12": {
    cita: "San Mateo 21, 23-27",
    titulo: "¿Con qué autoridad actúas?",
    texto: "Ante quienes cuestionan el origen de su autoridad, Jesús responde planteando una pregunta de fondo sobre el testimonio de Juan y la sinceridad de quienes le interrogan."
  },
  "15/12": {
    cita: "San Mateo 21, 28-32",
    titulo: "Las palabras y los hechos",
    texto: "A través de la parábola de dos hijos invitados a trabajar en la viña, se destaca que pesa más responder con hechos sinceros que prometer de palabra sin cumplir."
  },
  "16/12": {
    cita: "San Lucas 7, 19-23",
    titulo: "Las señales de un tiempo nuevo",
    texto: "Ante las preguntas enviadas desde la cárcel, Jesús invita a mirar los signos concretos de alivio, vista, escucha y esperanza que acompañan su misión."
  },
  "17/12": {
    cita: "San Mateo 1, 1-17",
    titulo: "Una historia humana llena de promesa",
    texto: "La genealogía recorre generaciones marcadas por luces y sombras, mostrando que Dios escribe su promesa a través de una historia real y compartida."
  },
  "18/12": {
    cita: "San Mateo 1, 18-25",
    titulo: "Confianza en medio de lo inesperado",
    texto: "José actúa con rectitud y prudencia cuando el plan cambia de forma sorpresiva, acogiendo el anuncio con confianza y disponibilidad."
  },
  "19/12": {
    cita: "San Lucas 1, 5-25",
    titulo: "La oración escuchada a su tiempo",
    texto: "Zacarías recibe una noticia inesperada en el templo que transforma la espera prolongada en una promesa concreta de alegría y servicio."
  },
  "20/12": {
    cita: "San Lucas 1, 26-38",
    titulo: "Abrir las puertas al anuncio",
    texto: "El relato centra la atención en una respuesta sencilla y confiada: acoger la palabra con serenidad incluso cuando el futuro no está del todo explicado."
  },
  "21/12": {
    cita: "San Lucas 1, 39-45",
    titulo: "Ir al encuentro y compartir la alegría",
    texto: "El pasaje muestra el impulso de ponerse en camino para acompañar y celebrar con otra persona, reconociendo el valor de la confianza y la cercanía."
  },
  "22/12": {
    cita: "San Lucas 1, 46-56",
    titulo: "Memoria agradecida de lo recibido",
    texto: "Es un canto de gratitud que mira atrás para reconocer la obra de Dios en favor de los humildes y la fidelidad de su promesa a lo largo del tiempo."
  },
  "23/12": {
    cita: "San Lucas 1, 57-66",
    titulo: "Un nombre que habla de identidad y misión",
    texto: "La llegada del recién nacido trae alegría a su entorno y marca el inicio de una historia propia, confirmada con palabras de bendición y asombro."
  },
  "24/12": {
    cita: "San Lucas 1, 67-79",
    titulo: "La luz que amanece en la noche",
    texto: "El relato anuncia una presencia cercana que trae paz, guía los pasos hacia la concordia y abre un horizonte de esperanza."
  },
  "25/12": {
    cita: "San Lucas 2, 1-14",
    titulo: "Natividad del Señor",
    texto: "En medio de lo sencillo y cotidiano llega el anuncio de una gran alegría para todos, acompañado de un mensaje de paz y buena voluntad."
  },
  "26/12": {
    cita: "San Mateo 10, 17-22",
    titulo: "Firmeza y serenidad en la prueba",
    texto: "El pasaje anima a mantener la entereza y la confianza ante las dificultades, recordando que no falta apoyo en los momentos exigentes."
  },
  "27/12": {
    cita: "San Juan 20, 2-8",
    titulo: "Correr, ver y creer",
    texto: "Ante la noticia inesperada, el relato describe la prisa por comprobarlo, la mirada atenta a los signos y el inicio de una fe más profunda."
  },
  "28/12": {
    cita: "San Mateo 2, 13-18",
    titulo: "Proteger la vida y buscar refugio",
    texto: "Ante el peligro, se toma la decisión urgente de ponerse a salvo y cuidar lo más frágil, recordando la dureza de las realidades injustas."
  },
  "29/12": {
    cita: "San Lucas 2, 22-35",
    titulo: "Acoger el don con gratitud y lucidez",
    texto: "La presentación en el templo reúne la alegría de cumplir con lo prometido y unas palabras proféticas que invitan a mirar a fondo el camino por delante."
  },
  "30/12": {
    cita: "San Lucas 2, 36-40",
    titulo: "Constancia silenciosa y crecimiento",
    texto: "Destaca la perseverancia cotidiana de quienes esperan con esperanza y el crecimiento sereno y constante de quien va madurando con el tiempo."
  },
  "31/12": {
    cita: "San Juan 1, 1-18",
    titulo: "La palabra que habita entre nosotros",
    texto: "El prólogo sitúa el origen en una luz que ilumina a toda persona y resume el sentido de hacer hogar y presencia cercana en medio del mundo."
  }
};

function renderEvangelioDelDia() {
  var hoy = new Date();
  var dia = String(hoy.getDate()).padStart(2, '0');
  var mes = String(hoy.getMonth() + 1).padStart(2, '0');
  var claveHoy = dia + "/" + mes;

  var fechaHeaderEl = document.getElementById('bible-date-header');
  var citaEl = document.getElementById('bible-evangelio-cita');
  var tituloEl = document.getElementById('bible-evangelio-titulo');
  var textoEl = document.getElementById('bible-evangelio-texto');

  if (fechaHeaderEl) {
    fechaHeaderEl.textContent = "📖 Evangelio del Día (" + dia + "/" + mes + "/" + hoy.getFullYear() + ")";
  }

  var lectura = evangeliosDB[claveHoy];

  if (lectura) {
    if (citaEl) citaEl.textContent = lectura.cita;
    if (tituloEl) tituloEl.textContent = lectura.titulo;
    if (textoEl) textoEl.innerHTML = '"' + lectura.texto + '"';
  } else {
    // Si la fecha de hoy no está en la base de datos aún, muestra este mensaje limpio por defecto
    if (citaEl) citaEl.textContent = "Lectura del Día";
    if (tituloEl) tituloEl.textContent = "Mensaje del día";
    if (textoEl) textoEl.textContent = "«Confía en el Señor con todo tu corazón y no te apoyes en tu propia prudencia.» (Proverbios 3, 5)";
  }
}

// Se ejecuta al cargar la página
document.addEventListener("DOMContentLoaded", function() {
  renderEvangelioDelDia();
});