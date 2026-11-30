/* =========================================================
   MÓDULO OPOSICIÓN INSTITUCIONES PENITENCIARIAS (IIPP)
   ========================================================= */

var STORAGE_KEY_OPO_THEMES = "fpc_opo_themes_v2";
var STORAGE_KEY_OPO_FAILURES = "fpc_opo_failures_v2";
var STORAGE_KEY_OPO_PINS = "fpc_opo_pins_v2";
var STORAGE_KEY_OPO_ATTEMPTS = "fpc_opo_attempts_v2";
var STORAGE_KEY_OPO_DOCS = "fpc_opo_study_docs_v2";
var STORAGE_KEY_OPO_CUSTOM_ITEMS = "fpc_opo_custom_items_v2";

var OPO_PINS_COUNT = 200;
var TEST_VARIANTS_PER_BUTTON = 200;
var SUPUESTOS_BLOCKS_COUNT = 50;
var NOTEBOOK_IIPP_URL = "https://gemini.google.com/notebook/ce024d9a-6838-497d-b2eb-fe54f3dee875";

var DEFAULT_OPO_THEMES = [
  { id: 1, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "La Constitución Española de 1978. Derechos y deberes fundamentales. El Tribunal Constitucional." },
  { id: 2, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "La Corona. Las Cortes Generales. El Poder Judicial." },
  { id: 3, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "El Gobierno y la Administración. Relaciones entre el Gobierno y las Cortes Generales." },
  { id: 4, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "La Administración General del Estado. Órganos centrales y periféricos. La Administración Local." },
  { id: 5, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "La Organización Territorial del Estado. Las Comunidades Autónomas. El Derecho de la Unión Europea." },
  { id: 6, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "El acto administrativo: concepto, clases y elementos. Eficacia, validez y revisión." },
  { id: 7, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "El procedimiento administrativo común. Fases, términos y plazos. Silencio administrativo." },
  { id: 8, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "Recursos administrativos. La jurisdicción contencioso-administrativa. Responsabilidad patrimonial." },
  { id: 9, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "Los contratos del sector público: tipos, elementos y preparación." },
  { id: 10, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "El personal al servicio de las Administraciones Públicas. Clases de empleados públicos." },
  { id: 11, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "Acceso al empleo público, provisión de puestos y carrera administrativa." },
  { id: 12, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "Derechos y deberes de los empleados públicos. Régimen disciplinario e incompatibilidades." },
  { id: 13, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "Igualdad efectiva de mujeres y hombres. Violencia de género. Políticas de igualdad." },
  { id: 14, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "Dependencia y discapacidad. Políticas públicas de inclusión y atención." },
  { id: 15, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "Prevención de riesgos laborales y seguridad y salud en el trabajo." },
  { id: 16, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "El Presupuesto del Estado: estructura, elaboración y ciclo presupuestario." },
  { id: 17, block: "Bloque I · Org. Estado, Admin., Personal y Financiera", title: "Ejecución y control presupuestario. Gestión económica y financiera en el sector público." },

  { id: 18, block: "Bloque II · Derecho Penal", title: "Derecho Penal: concepto, principios y fuentes. La ley penal en el tiempo y en el espacio." },
  { id: 19, block: "Bloque II · Derecho Penal", title: "La infracción penal: delito y delito leve. La responsabilidad criminal y sus circunstancias." },
  { id: 20, block: "Bloque II · Derecho Penal", title: "Las penas: clases, determinación y ejecución. Suspensión y sustitución de las penas." },
  { id: 21, block: "Bloque II · Derecho Penal", title: "Medidas de seguridad. Responsabilidad civil derivada del delito y costas procesales." },
  { id: 22, block: "Bloque II · Derecho Penal", title: "Extinción de la responsabilidad criminal y sus efectos. Cancelación de antecedentes." },
  { id: 23, block: "Bloque II · Derecho Penal", title: "Delitos contra las personas, la libertad, la integridad moral y el patrimonio." },
  { id: 24, block: "Bloque II · Derecho Penal", title: "Delitos contra la Administración Pública y contra la Administración de Justicia." },
  { id: 25, block: "Bloque II · Derecho Penal", title: "Delitos cometidos por funcionarios públicos y quebrantamiento de condena." },
  { id: 26, block: "Bloque II · Derecho Penal", title: "El proceso penal: principios, partes y fases del procedimiento." },
  { id: 27, block: "Bloque II · Derecho Penal", title: "Medidas cautelares, prueba, sentencia y recursos en el proceso penal." },

  { id: 28, block: "Bloque III · Derecho Penitenciario", title: "Regulación supranacional e internacional del sistema penitenciario. Reglas Penitenciarias Europeas." },
  { id: 29, block: "Bloque III · Derecho Penitenciario", title: "El Derecho Penitenciario: concepto, naturaleza y fuentes. Ley Orgánica General Penitenciaria y Reglamento." },
  { id: 30, block: "Bloque III · Derecho Penitenciario", title: "La relación jurídico-penitenciaria. Derechos y deberes de los internos." },
  { id: 31, block: "Bloque III · Derecho Penitenciario", title: "Prestaciones asistenciales: asistencia sanitaria, educativa, sociocultural y laboral." },
  { id: 32, block: "Bloque III · Derecho Penitenciario", title: "Organización general de los establecimientos penitenciarios. Tipos de centros y unidades." },
  { id: 33, block: "Bloque III · Derecho Penitenciario", title: "Régimen penitenciario: ingreso, conducción, traslado, excarcelación y libertad." },
  { id: 34, block: "Bloque III · Derecho Penitenciario", title: "Vida regimental: horarios, actividades, información, quejas y recursos." },
  { id: 35, block: "Bloque III · Derecho Penitenciario", title: "Régimen ordinario, régimen abierto y régimen cerrado. Modalidades de vida." },
  { id: 36, block: "Bloque III · Derecho Penitenciario", title: "Seguridad interior y exterior. Medios coercitivos y cacheos." },
  { id: 37, block: "Bloque III · Derecho Penitenciario", title: "El tratamiento penitenciario: concepto, principios y programas específicos." },
  { id: 38, block: "Bloque III · Derecho Penitenciario", title: "La observación y la clasificación penitenciaria. Grados de clasificación y progresión/regresión." },
  { id: 39, block: "Bloque III · Derecho Penitenciario", title: "La Junta de Tratamiento y el Equipo Técnico. Funciones y acuerdos." },
  { id: 40, block: "Bloque III · Derecho Penitenciario", title: "Permisos de salida ordinarios y extraordinarios. Salidas programadas." },
  { id: 41, block: "Bloque III · Derecho Penitenciario", title: "La libertad condicional y el cumplimiento de penas privativas de libertad." },
  { id: 42, block: "Bloque III · Derecho Penitenciario", title: "Régimen disciplinario: faltas, sanciones, procedimiento y ejecución." },
  { id: 43, block: "Bloque III · Derecho Penitenciario", title: "Recompensas y beneficios penitenciarios." },
  { id: 44, block: "Bloque III · Derecho Penitenciario", title: "El Juez de Vigilancia Penitenciaria: funciones, competencias y control jurisdiccional." },
  { id: 45, block: "Bloque III · Derecho Penitenciario", title: "Participación comunitaria y voluntariado en el ámbito penitenciario." },
  { id: 46, block: "Bloque III · Derecho Penitenciario", title: "Gestión económica y administrativa de los establecimientos penitenciarios." },
  { id: 47, block: "Bloque III · Derecho Penitenciario", title: "Régimen económico-administrativo del interno. Peculio y economato." },

  { id: 48, block: "Bloque IV · Conducta Humana", title: "Elementos de la conducta humana: motivación, emoción, percepción y aprendizaje." },
  { id: 49, block: "Bloque IV · Conducta Humana", title: "La organización social en prisión. Grupos, roles, normas y subcultura penitenciaria." },
  { id: 50, block: "Bloque IV · Conducta Humana", title: "Comportamiento social, comunicación, habilidades sociales y resolución de conflictos." }
];

var THEME_STUDY_NOTES = {
  1: [
    "Fundamento constitucional y valores superiores: La Constitucion Espanola de 1978 configura a Espana como un Estado social y democratico de Derecho que propugna como valores superiores de su ordenamiento juridico la libertad, la justicia, la igualdad y el pluralismo politico (articulo 1.1). La soberania nacional reside en el pueblo espanol, del que emanan los poderes del Estado, y la forma politica del Estado espanol es la Monarquia parlamentaria.",
    "Principios rectores del ordenamiento (articulo 9.3): Garantiza el principio de legalidad, la jerarquia normativa, la publicidad de las normas, la irretroactividad de las disposiciones sancionadoras no favorables o restrictivas de derechos individuales, la seguridad juridica, la responsabilidad y la interdiccion de la arbitrariedad de los poderes publicos. Todos los ciudadanos y los poderes publicos estan sujetos a la Constitucion y al resto del ordenamiento juridico (articulo 9.1).",
    "Derechos y deberes fundamentales (Titulo I, articulos 10 a 55): El articulo 10.1 situa la dignidad de la persona, los derechos inviolables que le son inherentes, el libre desarrollo de la personalidad y el respeto a la ley y a los derechos de los demas como fundamento del orden politico y de la paz social. Las normas relativas a los derechos fundamentales y a las libertades que la Constitucion reconoce se interpretan de conformidad con la Declaracion Universal de Derechos Humanos y los tratados y acuerdos internacionales sobre las mismas materias ratificados por Espana (articulo 10.2).",
    "Tutela, garantias y suspension: Los derechos y libertades reconocidos en el Capitulo II del Titulo I vinculan a todos los poderes publicos y solo por ley, que en todo caso debera respetar su contenido esencial, puede regularse el ejercicio de tales derechos y libertades. Los del Capitulo II Seccion 1.a (articulos 15 a 29) y la objecion de conciencia del articulo 30 cuentan con tutela ante los tribunales ordinarios por un procedimiento basado en los principios de preferencia y sumariedad y, en su caso, a traves del recurso de amparo ante el Tribunal Constitucional. El articulo 55 regula la suspension general o individual de derechos en los supuestos previstos constitucionalmente.",
    "Tribunal Constitucional (Titulo IX, articulos 159 a 165): Se compone de doce miembros nombrados por el Rey: cuatro a propuesta del Congreso por mayoria de tres quintos de sus miembros; cuatro a propuesta del Senado con identica mayoria; dos a propuesta del Gobierno; y dos a propuesta del Consejo General del Poder Judicial. Son designados por un periodo de nueve anos y se renuevan por terceras partes cada tres."
  ],
  2: [
    "La Corona (Titulo II, articulos 56 a 65): El Rey es el Jefe del Estado, simbolo de su unidad y permanencia, arbitra y modera el funcionamiento regular de las instituciones, asume la mas alta representacion del Estado espanol en las relaciones internacionales, especialmente con las naciones de su comunidad historica, y ejerce las funciones que le atribuyen expresamente la Constitucion y las leyes.",
    "Inviolabilidad y refrendo: La persona del Rey es inviolable y no esta sujeta a responsabilidad. Sus actos estan siempre refrendados en la forma establecida en el articulo 64 (Presidente del Gobierno, Ministros competentes o, en su caso, Presidente del Congreso), careciendo de validez sin dicho refrendo, salvo lo dispuesto en el articulo 65.2 respecto al nombramiento y relevo de los miembros civiles y militares de su Casa.",
    "Las Cortes Generales (Titulo III, articulos 66 a 96): Representan al pueblo espanol y estan formadas por el Congreso de los Diputados y el Senado. Ejercen la potestad legislativa del Estado, aprueban sus Presupuestos, controlan la accion del Gobierno y tienen las demas competencias que les atribuye la Constitucion. Son inviolables. El Congreso se compone de un minimo de 300 y un maximo de 400 Diputados elegidos por sufragio universal, libre, igual, directo y secreto; el Senado es la Camara de representacion territorial.",
    "Funcionamiento y potestades parlamentarias: Las Camaras funcionan en Pleno y por Comisiones, establecen sus propios Reglamentos, aprueban sus presupuestos y eligen a sus respectivos Presidentes y demas miembros de las Mesas. En el procedimiento legislativo ordinario intervienen ambas Camaras, pudiendo el Senado oponer su veto o introducir enmiendas en los terminos del articulo 90 de la Constitucion.",
    "El Poder Judicial (Titulo VI, articulos 117 a 127): La justicia emana del pueblo y se administra en nombre del Rey por Jueces y Magistrados integrantes del poder judicial, independientes, inamovibles, responsables y sometidos unicamente al imperio de la ley. El principio de unidad jurisdiccional es la base de la organizacion y funcionamiento de los Tribunales, y la ley regula el ejercicio de la jurisdiccion militar en el ambito estrictamente castrense."
  ],
  29: [
    "Concepto y fuentes normativas del Derecho Penitenciario: El Derecho Penitenciario es el conjunto de normas juridicas que regulan la relacion juridico-penitenciaria derivada de la ejecucion de las penas privativas de libertad, las medidas de seguridad privativas de libertad y la detencion y prision preventiva. Su base constitucional se encuentra en el articulo 25.2 de la Constitucion Espanola, y sus normas nucleares son la Ley Organica 1/1979, de 26 de septiembre, General Penitenciaria (LOGP), y el Reglamento Penitenciario aprobado por Real Decreto 190/1996, de 9 de febrero.",
    "Fines esenciales de la actividad penitenciaria: Conforme al articulo 25.2 de la Constitucion y al articulo 1 de la LOGP, las penas privativas de libertad y las medidas de seguridad estan orientadas hacia la reeducacion y reinsercion social, teniendo asimismo los establecimientos penitenciarios como fin primordial la retencion y custodia de detenidos, presos y penados, asi como la labor asistencial y de ayuda para internos y liberados.",
    "Garantias y prohibicion de discriminacion: La actividad penitenciaria se desarrolla con respeto absoluto a la personalidad humana de los recluidos y a los derechos e intereses juridicos de los no excluidos por la condena, sin que pueda establecerse discriminacion alguna por razon de raza, opiniones politicas, creencias religiosas, condicion social o cualesquiera otras circunstancias."
  ],
  35: [
    "Configuracion de los regimenes penitenciarios: El Reglamento Penitenciario estructura la vida regimental en tres grandes regimenes —ordinario, abierto y cerrado— que se aplican atendiendo al grado de clasificacion, a la situacion procesal del interno y a las exigencias de seguridad, tratamiento y convivencia ordenada.",
    "Regimen ordinario: Constituye el marco general de convivencia de los establecimientos penitenciarios; se aplica a los penados clasificados en segundo grado, a los penados sin clasificar y a los detenidos y presos en quienes no concurran los presupuestos del regimen cerrado, articulando horarios, actividades y normas de vida en comun.",
    "Regimen abierto: Se aplica a los penados clasificados en tercer grado que puedan continuar su tratamiento en un regimen de semilibertad, ya sea en centros abiertos o secciones abiertas, fomentando la responsabilidad y la progresiva integracion social mediante salidas programadas, trabajo o actividades en el exterior.",
    "Regimen cerrado: Regulado en el articulo 10 de la LOGP y en el Reglamento Penitenciario, se aplica a los penados clasificados en primer grado por mostrar una peligrosidad extrema o una manifiesta inadaptacion a los regimenes comunes ordinario y abierto, asi como a los detenidos y presos en quienes concurran idénticas circunstancias, con modalidades especificas (departamentos especiales y modulos cerrados) y revisiones periodicas."
  ],
  36: [
    "Seguridad interior, seguridad exterior y principios generales: La seguridad en los establecimientos penitenciarios garantiza el orden, la convivencia y la custodia de los internos. La seguridad exterior corresponde a las Fuerzas y Cuerpos de Seguridad del Estado, mientras que la seguridad interior se ejerce por los funcionarios de los cuerpos penitenciarios conforme a los principios de necesidad y proporcionalidad y con respeto a la dignidad y derechos fundamentales.",
    "Medios coercitivos y supuestos de aplicacion: Conforme al articulo 45 de la LOGP y al articulo 72 del Reglamento Penitenciario, solo pueden utilizarse los medios coercitivos expresamente previstos reglamentariamente (aislamiento provisional, fuerza fisica personal, defensas de goma, aerosoles de accion adecuada y esposas) para impedir actos de evasion o violencia de los internos, evitar danos de los internos a si mismos, a otras personas o a cosas, y vencer la resistencia activa o pasiva a las ordenes del personal.",
    "Procedimiento, urgencia y limites operativos: Salvo casos de urgencia, el empleo de medios coercitivos requiere autorizacion previa del Director; si se aplican de urgencia sin autorizacion previa, deben comunicarse inmediatamente al Director, quien lo pondra en conocimiento del Juez de Vigilancia Penitenciaria. Su duracion se limita al tiempo estrictamente necesario, no pueden constituir una sancion encubierta y los funcionarios en funciones de vigilancia no pueden portar armas de fuego."
  ],
  38: [
    "Sistema de individualizacion cientifica y grados: Las penas privativas de libertad se ejecutan segun el sistema de individualizacion cientifica, separado en grados, el ultimo de los cuales se denomina Cuarto Grado y corresponde a la libertad condicional conforme a lo dispuesto en el Codigo Penal. Los grados reflejan la evolucion y el pronostico de reinsercion social del penado.",
    "Procedimiento de observacion y clasificacion inicial: Para formular la propuesta de clasificacion inicial, el Equipo Tecnico observa al interno y recoge datos sobre su personalidad, historial individual, familiar y social, duracion de las condenas y demas variables relevantes. La Junta de Tratamiento formula la propuesta y la resolucion se dicta dentro de los plazos reglamentarios, pudiendo aplicarse el principio de flexibilidad del articulo 100.2 del Reglamento Penitenciario cuando sea necesario para hacer mas dinamico el tratamiento.",
    "Progresion y regresion de grado: La progresion en el grado de clasificacion depende de la modificacion positiva de aquellos factores directamente relacionados con la actividad delictiva y se manifiesta en la conduccion global del interno, mientras que la regresion procede cuando se aprecie una evolucion desfavorable en el pronostico o en el comportamiento que desaconseje el mantenimiento del grado anterior."
  ],
  40: [
    "Permisos ordinarios de salida: Los internos clasificados en segundo o tercer grado pueden disfrutar de permisos ordinarios de salida de hasta siete dias de duracion, con un limite anual maximo de treinta y seis dias para los clasificados en segundo grado y de cuarenta y ocho dias para los de tercer grado, siempre que hayan extinguido la cuarta parte de la condena y no observen mala conducta.",
    "Permisos extraordinarios y salidas programadas: Los permisos extraordinarios responden a motivos graves y urgentes (fallecimiento o enfermedad grave de familiares cercanos, alumbramiento de la esposa o pareja u otros motivos importantes análogos) con las medidas de control o custodia que procedan. Las salidas programadas permiten la realizacion de actividades especificas de tratamiento o formacion bajo acompanamiento o controles establecidos reglamentariamente.",
    "Competencias de concesion, autorizacion y queja: La concesion y autorizacion de permisos y salidas programadas atiende al grado de clasificacion, a la duracion de la salida y a la situacion procesal del interno (requiriendose en su caso autorizacion del Juez de Vigilancia Penitenciaria o de la autoridad judicial correspondiente cuando proceda segun la norma). Frente a la denegacion de un permiso, el interno puede acudir en via de queja ante el Juez de Vigilancia Penitenciaria."
  ],
  42: [
    "Finalidad y principios del regimen disciplinario: El regimen disciplinario persigue garantizar la seguridad y conseguir una convivencia ordenada en el interior de los establecimientos penitenciarios. Se rige por los principios de legalidad, tipicidad, proporcionalidad, prohibicion de analogia y non bis in idem en los terminos previstos en la LOGP y el Reglamento Penitenciario.",
    "Infracciones, sanciones y competencia: Las faltas disciplinarias se clasifican en muy graves, graves y leves, con catalogo tasado de sanciones. La potestad disciplinaria corresponde a la Comision Disciplinaria, sin perjuicio de las atribuciones del Director para imponer sanciones por faltas leves. El aislamiento en celda tiene un limite ordinario de hasta catorce dias, requiriendo aprobacion previa del Juez de Vigilancia Penitenciaria cuando supere dicho limite.",
    "Tramitación, ejecucion y cancelacion: El procedimiento disciplinario respeta las garantias de audiencia y defensa del interno. Las sanciones pueden ser objeto de reduccion, revocacion, suspension o aplazamiento en los supuestos reglamentarios, y se cancelan transcurridos los plazos legales desde el cumplimiento de la sancion sin cometer nueva falta, computandose las reglas especificas cuando concurren varios plazos."
  ],
  44: [
    "Naturaleza y funcion de control jurisdiccional: El Juez de Vigilancia Penitenciaria es el organo jurisdiccional encargado de velar por el cumplimiento de las penas privativas de libertad y de las medidas de seguridad, asi como de salvaguardar los derechos de los internos y corregir los abusos y desviaciones que en el cumplimiento de los preceptos del regimen penitenciario puedan producirse.",
    "Principales atribuciones: Entre sus competencias destacan la aprobacion de las sanciones de aislamiento en celda de duracion superior a catorce dias, la resolucion de recursos y quejas en materia disciplinaria, de clasificacion o de permisos, la autorizacion de permisos de salida en los supuestos legalmente previstos, la resolucion sobre propuestas de libertad condicional y el control de los beneficios penitenciarios que supongan acortamiento de condena."
  ]
};

function getThemeStudyParagraphs(theme) {
  if (THEME_STUDY_NOTES[theme.id]) {
    return THEME_STUDY_NOTES[theme.id];
  }
  return [
    "Desarrollo integral del Tema " + theme.id + " (" + theme.block + "): " + theme.title + ".",
    "Marco juridico y concepto esencial: Este tema se analiza desde su regulacion positiva vigente (Constitucion Espanola, leyes organicas y ordinarias, reglamentos de desarrollo y normativa administrativa o penal aplicable), delimitando su objeto, ambito de aplicacion y los principios generales que rigen la materia en el sector publico y en el ambito penitenciario.",
    "Organos competentes, procedimiento y plazos: En el estudio detallado conviene sistematizar que organo propone, que organo informa y que organo resuelve o autoriza en cada tramite, asi como los plazos expresados en dias habiles, dias naturales, meses o anos, las reglas de computo y los efectos del transcurso del tiempo o de la falta de resolucion expresa.",
    "Excepciones, garantias y puntos clave de examen: Las preguntas de oposicion suelen incidir en la regla general frente a las excepciones tasadas, las respuestas incorrectas formuladas por inversion de organos o plazos, los supuestos de control judicial o administrativo y la interrelacion de este tema con el regimen de personal, la gestion publica o la ejecucion penitenciaria."
  ];
}

// Banco de preguntas variado por bloque y dificultad
var CORE_TEST_ITEMS = [
  // Bloque I
  { themeId: 1, blockKey: "bloque_1", level: "facil", q: "¿En qué fecha fue aprobada la Constitución Española por las Cortes Generales?", opts: ["A) 6 de diciembre de 1978", "B) 31 de octubre de 1978", "C) 27 de diciembre de 1978", "D) 29 de diciembre de 1978"], ans: 1, law: "CE 1978", exp: "Aprobada por las Cortes el 31 de octubre de 1978, ratificada en referéndum el 6 de diciembre y sancionada el 27 de diciembre." },
  { themeId: 1, blockKey: "bloque_1", level: "facil", q: "¿Cuáles son los valores superiores del ordenamiento jurídico en el art. 1.1 CE?", opts: ["A) Libertad, justicia, igualdad y pluralismo político", "B) Unidad, solidaridad, legalidad y jerarquía", "C) Paz, seguridad, equidad y participación", "D) Libertad, orden, progreso y justicia"], ans: 0, law: "CE Art. 1.1", exp: "El art. 1.1 CE propugna la libertad, la justicia, la igualdad y el pluralismo político." },
  { themeId: 10, blockKey: "bloque_1", level: "media", q: "Según el TREBEP, ¿quiénes son funcionarios de carrera?", opts: ["A) Quienes ocupan puestos eventuales", "B) Quienes, en virtud de nombramiento legal, están vinculados a una Administración por relación estatutaria de carácter permanente", "C) Quienes prestan servicios mediante contrato laboral fijo", "D) Quienes desempeñan cargos de confianza"], ans: 1, law: "TREBEP Art. 9", exp: "El funcionario de carrera tiene nombramiento legal, relación estatutaria y carácter permanente." },
  { themeId: 7, blockKey: "bloque_1", level: "media", q: "Según la LPACAP, la tramitación de urgencia reduce los plazos del procedimiento a la mitad, salvo:", opts: ["A) Los relativos a la presentación de solicitudes y recursos", "B) Los relativos a notificaciones internas", "C) Los plazos de emisión de informes facultativos", "D) Ningún plazo queda exceptuado"], ans: 0, law: "LPACAP Art. 33", exp: "Se reducen a la mitad salvo los relativos a la presentación de solicitudes y recursos." },
  { themeId: 1, blockKey: "bloque_1", level: "dificil", q: "¿Con qué mayoría se proponen los 4 miembros del TC por el Congreso de los Diputados?", opts: ["A) Mayoría absoluta", "B) Mayoría de tres quintos", "C) Mayoría de dos tercios", "D) Mayoría simple"], ans: 1, law: "CE Art. 159.1", exp: "Congreso y Senado proponen 4 miembros cada uno por mayoría de tres quintos." },
  { themeId: 16, blockKey: "bloque_1", level: "legendaria", q: "Según el art. 73 de la Ley General Presupuestaria, el reconocimiento de la obligación es:", opts: ["A) El acto mediante el que se declara la existencia de un crédito exigible contra la Hacienda Pública derivado de un gasto aprobado y comprometido", "B) El acto de mera ordenación material del pago", "C) La autorización inicial del crédito presupuestario", "D) La aprobación del proyecto de Presupuestos"], ans: 0, law: "LGP Art. 73", exp: "El reconocimiento de la obligación declara un crédito exigible derivado de gasto aprobado y comprometido." },

  // Bloque II
  { themeId: 19, blockKey: "bloque_2", level: "facil", q: "Según el art. 17 del Código Penal, la conspiración y la proposición para delinquir se castigarán:", opts: ["A) Con la pena inferior en un grado en todo delito", "B) Solo en los casos especialmente previstos en la Ley", "C) Como autores del delito en todo caso", "D) Únicamente con multa"], ans: 1, law: "CP Art. 17", exp: "La conspiración y la proposición solo se castigan en los casos especialmente previstos en la Ley." },
  { themeId: 22, blockKey: "bloque_2", level: "dificil", q: "¿Cuál es el plazo de cancelación de antecedentes penales para penas menos graves inferiores a 2 años?", opts: ["A) 2 años", "B) 3 años", "C) 5 años", "D) 1 año"], ans: 1, law: "CP Art. 136", exp: "Para penas menos graves de duración inferior a 2 años, el plazo es de 3 años." },
  { themeId: 26, blockKey: "bloque_2", level: "media", q: "Frente a la sentencia dictada por el Juez de lo Penal en el Procedimiento Abreviado, ¿cuál es el plazo de apelación?", opts: ["A) 5 días", "B) 10 días", "C) 15 días", "D) 20 días"], ans: 1, law: "LECrim Art. 790", exp: "El recurso de apelación se interpone dentro de los diez días siguientes a la notificación de la sentencia." },
  { themeId: 20, blockKey: "bloque_2", level: "legendaria", q: "¿Qué parte de condena debe haberse extinguido como regla ordinaria para la libertad condicional?", opts: ["A) La mitad", "B) Dos terceras partes", "C) Tres cuartas partes", "D) Una cuarta parte"], ans: 2, law: "CP Art. 90", exp: "La regla general ordinaria exige haber extinguido las tres cuartas partes de la condena." },

  // Bloque III
  { themeId: 29, blockKey: "bloque_3", level: "facil", q: "¿Cuál es la Ley Orgánica General Penitenciaria española?", opts: ["A) Ley Orgánica 1/1979, de 26 de septiembre", "B) Ley Orgánica 6/1985", "C) Ley 39/2015", "D) Ley Orgánica 10/1995"], ans: 0, law: "LOGP Art. 1", exp: "La LOGP es la Ley Orgánica 1/1979, de 26 de septiembre; su Reglamento es el RD 190/1996." },
  { themeId: 36, blockKey: "bloque_3", level: "facil", q: "¿Cuál de los siguientes NO es un medio coercitivo del art. 72 del Reglamento Penitenciario?", opts: ["A) Aislamiento provisional", "B) Fuerza física personal", "C) Defensas de goma", "D) Sanción de privación de paseos de 10 días"], ans: 3, law: "RP Art. 72", exp: "La privación de paseos es una sanción disciplinaria, no un medio coercitivo." },
  { themeId: 40, blockKey: "bloque_3", level: "facil", q: "¿Cuál es la duración máxima ordinaria de cada permiso de salida?", opts: ["A) Hasta 3 días", "B) Hasta 7 días", "C) Hasta 10 días", "D) Hasta 15 días"], ans: 1, law: "RP Art. 154.1", exp: "Los permisos ordinarios tienen una duración máxima de hasta 7 días por salida." },
  { themeId: 35, blockKey: "bloque_3", level: "facil", q: "¿Qué régimen se aplica ordinariamente a los penados clasificados en segundo grado?", opts: ["A) Régimen cerrado", "B) Régimen ordinario", "C) Régimen abierto", "D) Régimen especial de aislamiento"], ans: 1, law: "RP Art. 74.1", exp: "El régimen ordinario se aplica a los penados clasificados en segundo grado." },
  { themeId: 40, blockKey: "bloque_3", level: "media", q: "¿Cuál es el límite anual máximo de permisos ordinarios en segundo grado?", opts: ["A) 24 días al año", "B) 36 días al año", "C) 48 días al año", "D) 60 días al año"], ans: 1, law: "RP Art. 154.1", exp: "En segundo grado son hasta 36 días al año (en tercer grado, hasta 48 días al año)." },
  { themeId: 38, blockKey: "bloque_3", level: "media", q: "¿Qué órgano resuelve la clasificación inicial en grados de un interno?", opts: ["A) La Junta de Tratamiento", "B) El Centro Directivo, a propuesta de la Junta de Tratamiento", "C) El Juez de Vigilancia Penitenciaria", "D) El Director del centro"], ans: 1, law: "RP Art. 103", exp: "La clasificación inicial se resuelve a propuesta de la Junta de Tratamiento." },
  { themeId: 42, blockKey: "bloque_3", level: "media", q: "¿Cuál es el límite ordinario máximo de la sanción de aislamiento en celda?", opts: ["A) 7 días", "B) 14 días", "C) 21 días", "D) 30 días"], ans: 1, law: "LOGP Art. 42.2.a", exp: "El aislamiento en celda tiene un tope general ordinario de hasta 14 días." },
  { themeId: 36, blockKey: "bloque_3", level: "media", q: "¿Pueden utilizar armas de fuego los funcionarios de IIPP en sus funciones de vigilancia?", opts: ["A) Sí, si lo autoriza el Subdirector de Seguridad", "B) No, en ningún caso en el desempeño de sus funciones de vigilancia", "C) Sí, en régimen cerrado", "D) Solo en conducciones externas"], ans: 1, law: "RP Art. 72.4", exp: "En el desempeño de sus funciones de vigilancia los funcionarios de IIPP no pueden utilizar armas de fuego." },
  { themeId: 40, blockKey: "bloque_3", level: "media", q: "¿Cuándo se exige autorización del Juez de Vigilancia Penitenciaria en permisos ordinarios o salidas programadas?", opts: ["A) Siempre que el interno esté en 2º grado", "B) Cuando la duración supere los 2 días y el interno esté en 2º grado", "C) Únicamente en 3º grado", "D) Nunca se exige autorización del JVP"], ans: 1, law: "LOGP Art. 47 / RP Art. 114 y 154", exp: "En 2º grado, si la duración supera los 2 días, es necesaria autorización del JVP." },
  { themeId: 42, blockKey: "bloque_3", level: "dificil", q: "¿Qué sanción disciplinaria requiere aprobación previa del JVP si supera los 14 días?", opts: ["A) Privación de paseos", "B) Aislamiento en celda", "C) Limitación de comunicaciones", "D) Amonestación"], ans: 1, law: "LOGP Art. 43", exp: "El aislamiento en celda que exceda de 14 días requiere aprobación previa del JVP." },
  { themeId: 38, blockKey: "bloque_3", level: "dificil", q: "¿Cuál es el plazo máximo para resolver la clasificación inicial desde la propuesta?", opts: ["A) 1 mes", "B) 2 meses", "C) 3 meses", "D) 15 días"], ans: 1, law: "RP Art. 103.4", exp: "El plazo máximo de resolución de la clasificación inicial es de dos meses." },
  { themeId: 36, blockKey: "bloque_3", level: "dificil", q: "Si ante la urgencia se usan medios coercitivos sin autorización previa del Director, ¿qué procede?", opts: ["A) Esperar al parte semanal", "B) Comunicarlo inmediatamente al Director, quien lo pondrá en conocimiento del JVP", "C) Comunicarlo solo a la Junta de Tratamiento", "D) Archivar sin comunicación judicial"], ans: 1, law: "LOGP Art. 45.2 / RP Art. 72.2", exp: "Ante urgencia se comunica de inmediato al Director y este lo pone en conocimiento del JVP." },
  { themeId: 36, blockKey: "bloque_3", level: "legendaria", q: "¿Quién puede acordar la intervención de las FFCCSE ante alteración grave con peligro inminente en el centro?", opts: ["A) Solo el Juez de Guardia", "B) El Director del Centro Penitenciario, dando cuenta inmediata al Centro Directivo", "C) Únicamente el Subdirector de Seguridad", "D) El Delegado del Gobierno sin contar con el Director"], ans: 1, law: "LOGP Art. 45.2", exp: "Corresponde al Director acordar la intervención de las FFCCSE, dando cuenta inmediata al Centro Directivo." },
  { themeId: 44, blockKey: "bloque_3", level: "legendaria", q: "¿Qué vía procede ante la denegación de un permiso ordinario acordada por la Junta de Tratamiento?", opts: ["A) Recurso de reposición ante el Director", "B) Vía de queja ante el Juez de Vigilancia Penitenciaria", "C) Recurso de alzada ante el Ministro", "D) Demanda contencioso-administrativa directa"], ans: 1, law: "LOGP Art. 76 / RP Art. 156", exp: "La no concesión del permiso por la Junta de Tratamiento se recurre en vía de queja ante el JVP." },

  // Bloque IV
  { themeId: 49, blockKey: "bloque_4", level: "media", q: "¿Quién acuñó el concepto sociológico-penitenciario de «prisionización»?", opts: ["A) Erving Goffman", "B) Donald Clemmer", "C) Albert Bandura", "D) Howard Becker"], ans: 1, law: "Conducta Humana", exp: "El concepto de prisionización fue acuñado por Donald Clemmer." },
  { themeId: 49, blockKey: "bloque_4", level: "facil", q: "¿Qué autor incluye a las prisiones dentro de las denominadas «instituciones totales»?", opts: ["A) Erving Goffman", "B) Émile Durkheim", "C) Max Weber", "D) Ivan Pavlov"], ans: 0, law: "Conducta Humana", exp: "Erving Goffman analizó las instituciones totales, incluidas las prisiones." },
  { themeId: 48, blockKey: "bloque_4", level: "dificil", q: "En el condicionamiento operante, ¿qué diferencia el escape de la evitación?", opts: ["A) El escape detiene un estímulo aversivo ya presente; la evitación impide o pospone su aparición", "B) No existe diferencia entre ambos procedimientos", "C) El escape siempre es un reforzamiento positivo", "D) La evitación solo se da en reforzamiento intermitente"], ans: 0, law: "Conducta Humana", exp: "En el escape se interrumpe un estímulo aversivo ya activo; en la evitación se evita su presentación." }
];

function loadOpoThemes() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_OPO_THEMES);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 50) {
        return parsed.map(function(item, idx) {
          var def = DEFAULT_OPO_THEMES[idx];
          var st = (item.status === "dominado" || item.status === "repaso" || item.status === "pendiente") ? item.status : "pendiente";
          return { id: def.id, block: def.block, title: def.title, status: st };
        });
      }
    }
  } catch (e) {}
  return DEFAULT_OPO_THEMES.map(function(t, idx) {
    return { id: t.id, block: t.block, title: t.title, status: idx < 12 ? "dominado" : "pendiente" };
  });
}

function saveOpoThemes(themes) {
  try { localStorage.setItem(STORAGE_KEY_OPO_THEMES, JSON.stringify(themes)); } catch (e) {}
  if (typeof refreshUserSummaryCards === "function") refreshUserSummaryCards();
}

function loadOpoDocs() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_OPO_DOCS);
    if (raw) {
      var arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr;
    }
  } catch (e) {}
  return [];
}

function saveOpoDocs(list) {
  try { localStorage.setItem(STORAGE_KEY_OPO_DOCS, JSON.stringify(list)); } catch (e) {}
}

function loadOpoCustomItems() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_OPO_CUSTOM_ITEMS);
    if (raw) {
      var arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr;
    }
  } catch (e) {}
  return [];
}

function saveOpoCustomItems(arr) {
  try { localStorage.setItem(STORAGE_KEY_OPO_CUSTOM_ITEMS, JSON.stringify(arr)); } catch (e) {}
}

function loadOpoFailures() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_OPO_FAILURES);
    if (raw) {
      var arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr;
    }
  } catch (e) {}
  return [];
}

function saveOpoFailures(failures) {
  try { localStorage.setItem(STORAGE_KEY_OPO_FAILURES, JSON.stringify(failures)); } catch (e) {}
}

function loadOpoAttempts() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_OPO_ATTEMPTS);
    if (raw) {
      var arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr;
    }
  } catch (e) {}
  return [];
}

function saveOpoAttempts(list) {
  try { localStorage.setItem(STORAGE_KEY_OPO_ATTEMPTS, JSON.stringify(list)); } catch (e) {}
}

function generateOpoPins(count) {
  var verbs = [
    "Primera sesión de estudio",
    "Vuelta al BOE superada",
    "Racha de constancia férrea",
    "Artículo clave grabado a fuego",
    "Simulacro o test resuelto",
    "Supuesto práctico dominado",
    "Repaso de alta prioridad",
    "Día de concentración total"
  ];
  var rarities = [
    { label: "Común 📘", color: "#38bdf8" },
    { label: "Raro 📗", color: "#34d399" },
    { label: "Épico 📙", color: "#fbbf24" },
    { label: "Mítico 🏆", color: "#c084fc" }
  ];
  var list = [];
  for (var i = 1; i <= count; i++) {
    var verb = verbs[(i - 1) % verbs.length];
    var rIdx = i <= 10 ? 0 : (i <= 50 ? 1 : (i <= 120 ? 2 : 3));
    var rarity = rarities[rIdx];
    list.push({
      id: "pin_opo_" + i,
      num: i,
      title: "Pin #" + i + " · " + verb,
      icon: "⚖️",
      desc: "Hito " + i + " de Oposición IIPP (" + verb + ").",
      rarity: rarity.label,
      color: rarity.color
    });
  }
  return list;
}

var PINS_OPOSICION = generateOpoPins(OPO_PINS_COUNT);

function loadOpoPins() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_OPO_PINS);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { pin_opo_1: true };
}

var opoUnlockedPins = loadOpoPins();

function saveOpoPins() {
  try { localStorage.setItem(STORAGE_KEY_OPO_PINS, JSON.stringify(opoUnlockedPins)); } catch (e) {}
}

var currentOpoTab = "temas";
var opoSelectedBlock = "todos";
var expandedThemeId = null;

var selectedTestScope = "general"; // general | bloque_1 | bloque_2 | bloque_3 | bloque_4
var selectedTestLevel = "media";
var selectedTestVariant = 1;
var currentTestQuestions = [];
var currentTestIndex = 0;
var currentTestScore = 0;

var activeSupuestoBlockNum = 1; // 1..50 bloques de 8 supuestos x 5 preguntas = 40 preguntas
var supuestoSelections = {};
var supuestoRevealed = {};

var opoPinSearch = "";
var opoPinMsg = "";

/* =========================================================
   DESCARGA DIRECTA DE ARCHIVOS .PDF REALES
   ========================================================= */
function sanitizePdfText(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapPdfLines(text, maxChars) {
  var words = sanitizePdfText(text).split(/\s+/).filter(Boolean);
  var lines = [];
  var cur = "";
  for (var i = 0; i < words.length; i++) {
    var w = words[i];
    if (!cur) {
      cur = w;
    } else if ((cur + " " + w).length <= maxChars) {
      cur += " " + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function downloadRealPdfFile(filename, title, paragraphs) {
  var allLines = [sanitizePdfText(title), "========================================"];
  for (var p = 0; p < paragraphs.length; p++) {
    var wrapped = wrapPdfLines(paragraphs[p], 88);
    for (var w = 0; w < wrapped.length; w++) {
      allLines.push(wrapped[w]);
    }
    allLines.push("");
  }

  var linesPerPage = 46;
  var pages = [];
  for (var i = 0; i < allLines.length; i += linesPerPage) {
    pages.push(allLines.slice(i, i + linesPerPage));
  }
  if (pages.length === 0) pages.push([sanitizePdfText(title)]);

  var objects = [];
  var catalogObjNum = 1;
  var pagesObjNum = 2;
  var fontObjNum = 3;
  var nextObjNum = 4;

  var pageObjNums = [];
  var contentObjSpecs = [];

  for (var pg = 0; pg < pages.length; pg++) {
    var pageObjId = nextObjNum++;
    var contentObjId = nextObjNum++;
    pageObjNums.push(pageObjId);

    var streamOps = ["BT", "/F1 10 Tf", "45 760 Td", "15 TL"];
    for (var ln = 0; ln < pages[pg].length; ln++) {
      streamOps.push("(" + pages[pg][ln] + ") Tj");
      if (ln < pages[pg].length - 1) streamOps.push("T*");
    }
    streamOps.push("ET");
    var streamStr = streamOps.join("\n");
    contentObjSpecs.push({ id: contentObjId, pageId: pageObjId, stream: streamStr });
  }

  objects.push(catalogObjNum + " 0 obj\n<< /Type /Catalog /Pages " + pagesObjNum + " 0 R >>\nendobj\n");
  objects.push(pagesObjNum + " 0 obj\n<< /Type /Pages /Kids [" + pageObjNums.map(function(n) { return n + " 0 R"; }).join(" ") + "] /Count " + pageObjNums.length + " >>\nendobj\n");
  objects.push(fontObjNum + " 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n");

  for (var k = 0; k < contentObjSpecs.length; k++) {
    var spec = contentObjSpecs[k];
    objects.push(
      spec.pageId + " 0 obj\n<< /Type /Page /Parent " + pagesObjNum + " 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 " + fontObjNum + " 0 R >> >> /Contents " + spec.id + " 0 R >>\nendobj\n"
    );
    objects.push(
      spec.id + " 0 obj\n<< /Length " + spec.stream.length + " >>\nstream\n" + spec.stream + "\nendstream\nendobj\n"
    );
  }

  var pdfParts = ["%PDF-1.4\n"];
  var offsets = [0];
  var currentByteLen = pdfParts[0].length;

  for (var o = 0; o < objects.length; o++) {
    offsets.push(currentByteLen);
    pdfParts.push(objects[o]);
    currentByteLen += objects[o].length;
  }

  var xrefStart = currentByteLen;
  var totalObjs = objects.length + 1;
  var xref = ["xref\n0 " + totalObjs + "\n", "0000000000 65535 f \n"];
  for (var x = 1; x < offsets.length; x++) {
    var offStr = String(offsets[x]);
    while (offStr.length < 10) offStr = "0" + offStr;
    xref.push(offStr + " 00000 n \n");
  }

  var trailer = "trailer\n<< /Size " + totalObjs + " /Root " + catalogObjNum + " 0 R >>\nstartxref\n" + xrefStart + "\n%%EOF";
  var finalPdf = pdfParts.join("") + xref.join("") + trailer;

  var blob = new Blob([finalPdf], { type: "application/pdf" });
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(function() {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 600);
}

function downloadThemePdfById(themeId) {
  var themes = loadOpoThemes();
  var found = null;
  for (var i = 0; i < themes.length; i++) {
    if (themes[i].id === themeId) {
      found = themes[i];
      break;
    }
  }
  if (!found) return;
  var paragraphs = getThemeStudyParagraphs(found);
  downloadRealPdfFile(
    "Tema_" + found.id + "_IIPP.pdf",
    "Tema " + found.id + " - " + found.title + " (" + found.block + ")",
    paragraphs
  );
}

/* =========================================================
   AUTOGENERADOR DE TEST (GENERAL Y POR BLOQUE · 123 PREG)
   ========================================================= */
function getPoolForTestScopeAndLevel(scope, level) {
  var pool = CORE_TEST_ITEMS.filter(function(item) {
    var matchScope = (scope === "general") ? true : (item.blockKey === scope);
    var matchLevel = (item.level === level);
    return matchScope && matchLevel;
  });

  if (pool.length === 0) {
    pool = CORE_TEST_ITEMS.filter(function(item) {
      return (scope === "general") ? true : (item.blockKey === scope);
    });
  }
  if (pool.length === 0) pool = CORE_TEST_ITEMS;

  // Añadir preguntas personalizadas guardadas por el usuario
  var custom = loadOpoCustomItems().filter(function(c) { return c.kind === "test"; });
  for (var i = 0; i < custom.length; i++) {
    pool.push({
      themeId: custom[i].themeId || 29,
      blockKey: custom[i].blockKey || "bloque_3",
      level: level,
      q: custom[i].question,
      options: custom[i].options,
      ans: custom[i].correct,
      law: custom[i].law || "Material propio",
      exp: custom[i].explanation || "Pregunta añadida por el usuario."
    });
  }
  return pool;
}

function generate123QuestionsForTest(scope, level, variantNum) {
  var v = Math.max(1, Math.min(TEST_VARIANTS_PER_BUTTON, parseInt(variantNum, 10) || 1));
  var pool = getPoolForTestScopeAndLevel(scope, level);
  var result = [];

  for (var i = 0; i < 123; i++) {
    var idx = (i * 7 + v * 11 + scope.length * 3) % pool.length;
    var base = pool[idx];
    var isReserve = i >= 120;

    result.push({
      id: "t_" + scope + "_" + level + "_v" + v + "_q" + (i + 1),
      num: i + 1,
      isReserve: isReserve,
      label: isReserve ? "Reserva R" + (i - 119) : "Pregunta " + (i + 1),
      themeId: base.themeId,
      scope: scope,
      level: level,
      variant: v,
      question: base.q + (v > 1 ? " [Test #" + v + "]" : ""),
      options: base.options ? base.options.slice() : base.opts.slice(),
      correct: base.ans,
      explanation: base.exp,
      law: base.law
    });
  }
  return result;
}

/* =========================================================
   SUPUESTOS PRÁCTICOS (1 SUPUESTO = 8 EJERCICIOS x 5 PREG = 40 PREG)
   ========================================================= */
function getSupuestoBlockByNumber(blockNum) {
  var bNum = Math.max(1, Math.min(SUPUESTOS_BLOCKS_COUNT, parseInt(blockNum, 10) || 1));
  var exerciseTemplates = [
    {
      ej: 1,
      title: "Ejercicio 1 · Ingreso, conducción, traslado y permisos extraordinarios",
      caseText: "Ingreso de detenido por orden policial en centro sin módulo de su sexo, comunicación a la autoridad judicial, traslado autorizado por el Centro Directivo y tramitación o suspensión provisional de permiso extraordinario."
    },
    {
      ej: 2,
      title: "Ejercicio 2 · Delitos, penas, clasificación y acceso a beneficios",
      caseText: "Análisis de hechos probados de sentencia condenatoria, calificación penal, régimen de cumplimiento, requisitos temporales para permisos/progresión y órganos que acuerdan o autorizan."
    },
    {
      ej: 3,
      title: "Ejercicio 3 · Gestión económico-administrativa, caja fija y contratación",
      caseText: "Tramitación de facturas y expedientes en la oficina de administración: anticipo de caja fija, pagos a justificar, contratación menor y fiscalización o rendición de cuentas."
    },
    {
      ej: 4,
      title: "Ejercicio 4 · Empleo público, provisión, grado personal y situaciones",
      caseText: "Promoción interna entre cuerpos de IIPP, situación durante prácticas, conservación de grado personal, permisos o licencias y régimen de incompatibilidades o retribuciones."
    },
    {
      ej: 5,
      title: "Ejercicio 5 · Régimen disciplinario y ejecución contractual o administrativa",
      caseText: "Incidencia de desobediencia o falta disciplinaria, información previa, cómputo de prescripción o caducidad, competencia sancionadora y tramitación de expedientes en el centro."
    },
    {
      ej: 6,
      title: "Ejercicio 6 · Penas y medidas alternativas, SGPMA y suspensión de condena",
      caseText: "Ejecutoria de suspensión de pena con condiciones o programas reeducativos, competencia territorial del SGPMA, protección de víctimas, cesión de datos y comunicación de incidencias al órgano judicial."
    },
    {
      ej: 7,
      title: "Ejercicio 7 · Comunicaciones, cacheos, exploración y recursos ante el JVP",
      caseText: "Control de comunicaciones familiares, cacheos con desnudo integral, solicitud de exploración radiológica ante autoridad judicial, limitaciones regimentales y recursos contra acuerdos sancionadores o judiciales."
    },
    {
      ej: 8,
      title: "Ejercicio 8 · Régimen cerrado, art. 75.1, incidentes regimentales y modalidades",
      caseText: "Ubicación en departamento de régimen cerrado o aplicación del art. 75.1 RP, incidente regimental con reducción proporcional, horarios de patio, modalidades de vida y revisión periódica."
    }
  ];

  var exercises = [];
  var allItems = CORE_TEST_ITEMS;

  for (var eIdx = 0; eIdx < exerciseTemplates.length; eIdx++) {
    var tpl = exerciseTemplates[eIdx];
    var qs = [];
    for (var qIdx = 0; qIdx < 5; qIdx++) {
      var item = allItems[(bNum * 13 + eIdx * 5 + qIdx * 3) % allItems.length];
      qs.push({
        id: "supb_" + bNum + "_e" + tpl.ej + "_q" + (qIdx + 1),
        globalNum: eIdx * 5 + qIdx + 1,
        question: "Ejercicio " + tpl.ej + " · Pregunta " + (qIdx + 1) + " (Global " + (eIdx * 5 + qIdx + 1) + "/40): " + item.q,
        options: item.options ? item.options.slice() : item.opts.slice(),
        correct: item.ans,
        explanation: item.exp,
        law: item.law
      });
    }
    exercises.push({
      ej: tpl.ej,
      title: tpl.title,
      caseText: tpl.caseText + " (Bloque de supuestos #" + bNum + ", ejercicio " + tpl.ej + " de 8).",
      questions: qs
    });
  }

  return {
    blockNumber: bNum,
    title: "Bloque de Supuestos #" + bNum + " (8 Ejercicios · 5 Preguntas c/u · 40 Preguntas Totales)",
    exercises: exercises
  };
}

/* =========================================================
   MÓDULO PRINCIPAL
   ========================================================= */
function renderOposicionModule(container) {
  if (!container) return;
  var failures = loadOpoFailures();

  var html = "" +
    "<div class=\"battle-header-card\">" +
      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;\">" +
        "<div>" +
          "<h2 style=\"font-size:1.1rem; color:var(--accent);\">⚖️ Oposición IIPP (50 Temas BOE)</h2>" +
          "<p style=\"font-size:0.78rem; color:var(--text-muted); margin-top:0.2rem;\">Temas desarrollados, test generales y por bloque (123 preg.), supuestos (8 × 5 = 40 preg.) y descarga directa en PDF.</p>" +
        "</div>" +
        "<a href=\"" + NOTEBOOK_IIPP_URL + "\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"btn-secondary\" style=\"text-decoration:none; font-size:0.76rem;\">📓 Notebook IIPP</a>" +
      "</div>" +
    "</div>" +

    "<div class=\"battle-tabs\" style=\"margin-bottom:1rem; flex-wrap:wrap;\">" +
      "<button class=\"battle-tab-btn " + (currentOpoTab === "temas" ? "active" : "") + "\" onclick=\"switchOpoSubtab('temas')\">📚 50 Temas</button>" +
      "<button class=\"battle-tab-btn " + (currentOpoTab === "test" ? "active" : "") + "\" onclick=\"switchOpoSubtab('test')\">⚡ Test (123)</button>" +
      "<button class=\"battle-tab-btn " + (currentOpoTab === "supuestos" ? "active" : "") + "\" onclick=\"switchOpoSubtab('supuestos')\">📋 Supuestos (8×5=40)</button>" +
      "<button class=\"battle-tab-btn " + (currentOpoTab === "material" ? "active" : "") + "\" onclick=\"switchOpoSubtab('material')\">➕ Subir Test / Supuesto</button>" +
      "<button class=\"battle-tab-btn " + (currentOpoTab === "fallos" ? "active" : "") + "\" onclick=\"switchOpoSubtab('fallos')\">📕 Fallos (" + failures.length + ")</button>" +
      "<button class=\"battle-tab-btn " + (currentOpoTab === "pines" ? "active" : "") + "\" onclick=\"switchOpoSubtab('pines')\">🎖️ Pines</button>" +
    "</div>" +

    "<div id=\"opo-subtab-container\"></div>";

  container.innerHTML = html;
  renderOpoSubtabContent();
}

function switchOpoSubtab(tabName) {
  currentOpoTab = tabName;
  opoPinMsg = "";
  var mainComp = document.getElementById("seccion-dinamica");
  if (mainComp) renderOposicionModule(mainComp);
}

function renderOpoSubtabContent() {
  var container = document.getElementById("opo-subtab-container");
  if (!container) return;

  if (currentOpoTab === "temas") renderOpoThemesView(container);
  else if (currentOpoTab === "test") renderOpoTestView(container);
  else if (currentOpoTab === "supuestos") renderOpoSupuestosView(container);
  else if (currentOpoTab === "material") renderOpoMaterialView(container);
  else if (currentOpoTab === "fallos") renderOpoFailuresView(container);
  else if (currentOpoTab === "pines") renderOpoPinesView(container);
}

/* =========================================================
   1. 50 TEMAS (RESÚMENES AMPLIOS + DESCARGA DIRECTA PDF)
   ========================================================= */
function getUniqueBlocksFromThemes(themes) {
  var seen = {};
  var list = ["todos"];
  for (var i = 0; i < themes.length; i++) {
    var b = themes[i].block;
    if (b && !seen[b]) {
      seen[b] = true;
      list.push(b);
    }
  }
  return list;
}

function renderOpoThemesView(container) {
  var themes = loadOpoThemes();
  var domCount = themes.filter(function(t) { return t.status === "dominado"; }).length;
  var pct = Math.round((domCount / 50) * 100);

  var blocks = getUniqueBlocksFromThemes(themes);
  if (blocks.indexOf(opoSelectedBlock) === -1) opoSelectedBlock = "todos";

  var blockOptions = "";
  for (var b = 0; b < blocks.length; b++) {
    var blk = blocks[b];
    var lbl = blk === "todos" ? "Todos los bloques (Temas 1 al 50)" : blk;
    blockOptions += "<option value=\"" + escapeAttr(blk) + "\" " + (opoSelectedBlock === blk ? "selected" : "") + ">" + escapeAttr(lbl) + "</option>";
  }

  var html = "" +
    "<div class=\"card\" style=\"margin-bottom:0.85rem;\">" +
      "<div style=\"display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;\">" +
        "<span style=\"font-weight:700; font-size:0.9rem;\">Progreso Global Temario: " + domCount + " / 50</span>" +
        "<span style=\"font-weight:800; color:var(--accent);\">" + pct + "%</span>" +
      "</div>" +
      "<div class=\"progress-bar-bg\"><div class=\"progress-bar-fill\" style=\"width:" + pct + "%;\"></div></div>" +
      "<div class=\"profile-form-group\" style=\"margin-top:0.75rem; margin-bottom:0.5rem;\">" +
        "<label>Bloque:</label>" +
        "<select id=\"opo-block-select\" class=\"mini-select\" style=\"width:100%;\" onchange=\"changeOpoBlockFilter(this.value)\">" + blockOptions + "</select>" +
      "</div>" +
      "<input type=\"text\" id=\"opo-search-input\" class=\"profile-input\" placeholder=\"🔍 Buscar tema o concepto...\" oninput=\"filterOpoThemesList()\">" +
    "</div>" +
    "<div id=\"opo-themes-list-box\"></div>";

  container.innerHTML = html;
  filterOpoThemesList();
}

function changeOpoBlockFilter(val) {
  opoSelectedBlock = val;
  filterOpoThemesList();
}

function toggleExpandTheme(themeId) {
  expandedThemeId = (expandedThemeId === themeId) ? null : themeId;
  filterOpoThemesList();
}

function filterOpoThemesList() {
  var box = document.getElementById("opo-themes-list-box");
  if (!box) return;

  var query = ((document.getElementById("opo-search-input") && document.getElementById("opo-search-input").value) || "").toLowerCase().trim();
  var themes = loadOpoThemes();

  var html = "";
  var currentBlock = "";

  for (var i = 0; i < themes.length; i++) {
    var t = themes[i];
    if (opoSelectedBlock !== "todos" && t.block !== opoSelectedBlock) continue;
    if (query && t.title.toLowerCase().indexOf(query) === -1 && t.block.toLowerCase().indexOf(query) === -1) continue;

    if (opoSelectedBlock === "todos" && t.block !== currentBlock) {
      currentBlock = t.block;
      html += "<div style=\"font-size:0.82rem; font-weight:800; color:#fbbf24; margin:1rem 0 0.4rem 0; text-transform:uppercase;\">" + escapeAttr(currentBlock) + "</div>";
    }

    var badgeColor = t.status === "dominado" ? "#10b981" : (t.status === "repaso" ? "#fbbf24" : "#94a3b8");
    var isExpanded = (expandedThemeId === t.id);
    var paragraphs = getThemeStudyParagraphs(t);

    html += "" +
      "<div class=\"task-item-card\" style=\"flex-direction:column; align-items:flex-start; gap:0.5rem;\">" +
        "<div style=\"display:flex; justify-content:space-between; width:100%; align-items:center; gap:0.5rem;\">" +
          "<span style=\"font-size:0.88rem; font-weight:700; cursor:pointer; flex:1;\" onclick=\"toggleExpandTheme(" + t.id + ")\">Tema " + t.id + ": " + escapeAttr(t.title) + "</span>" +
          "<select class=\"mini-select\" style=\"border-color:" + badgeColor + "; color:" + badgeColor + "; font-weight:700;\" onchange=\"changeThemeStatus(" + t.id + ", this.value)\">" +
            "<option value=\"pendiente\" " + (t.status === "pendiente" ? "selected" : "") + ">⚪ Pendiente</option>" +
            "<option value=\"repaso\" " + (t.status === "repaso" ? "selected" : "") + ">🟡 Repaso</option>" +
            "<option value=\"dominado\" " + (t.status === "dominado" ? "selected" : "") + ">🟢 Dominado</option>" +
          "</select>" +
        "</div>" +
        "<div style=\"display:flex; gap:0.45rem; flex-wrap:wrap;\">" +
          "<button class=\"btn-secondary\" style=\"font-size:0.72rem; padding:0.25rem 0.55rem;\" onclick=\"toggleExpandTheme(" + t.id + ")\">" +
            (isExpanded ? "🔼 Cerrar Resumen" : "📖 Leer Resumen Completo") +
          "</button>" +
          "<button class=\"btn-secondary\" style=\"font-size:0.72rem; padding:0.25rem 0.55rem;\" onclick=\"downloadThemePdfById(" + t.id + ")\">📥 Descargar PDF</button>" +
        "</div>";

    if (isExpanded) {
      html += "<div style=\"width:100%; background:rgba(0,0,0,0.28); border:1px solid var(--border); border-radius:8px; padding:0.75rem; font-size:0.81rem; line-height:1.55; display:flex; flex-direction:column; gap:0.6rem;\">";
      for (var p = 0; p < paragraphs.length; p++) {
        html += "<p style=\"margin:0;\">" + escapeAttr(paragraphs[p]) + "</p>";
      }
      html += "</div>";
    }

    html += "</div>";
  }

  box.innerHTML = html || "<p style=\"font-size:0.8rem; color:var(--text-muted);\">No se encontraron temas con ese filtro.</p>";
}

function changeThemeStatus(themeId, newStatus) {
  var themes = loadOpoThemes();
  for (var i = 0; i < themes.length; i++) {
    if (themes[i].id === themeId) {
      themes[i].status = newStatus;
      break;
    }
  }
  saveOpoThemes(themes);
  renderOpoThemesView(document.getElementById("opo-subtab-container"));
}

/* =========================================================
   2. GENERADOR DE TEST (GENERAL Y POR BLOQUE · 123 PREG · PDF)
   ========================================================= */
function renderOpoTestView(container) {
  var attempts = loadOpoAttempts();

  var variantOpts = "";
  for (var v = 1; v <= TEST_VARIANTS_PER_BUTTON; v++) {
    variantOpts += "<option value=\"" + v + "\" " + (selectedTestVariant === v ? "selected" : "") + ">Test #" + v + " (123 preg.)</option>";
  }

  var scopeLabel = selectedTestScope === "general" ? "GENERAL" : selectedTestScope.replace("bloque_", "BLOQUE ").toUpperCase();

  var html = "" +
    "<div class=\"card\" style=\"margin-bottom:0.85rem;\">" +
      "<h3>⚡ Autogenerador de Test (120 + 3 Reserva = 123 Preguntas)</h3>" +
      "<p style=\"color:var(--text-muted); font-size:0.78rem; margin-top:0.25rem;\">Elige <strong>General</strong> o un <strong>Bloque</strong>, el número de test (1–200) y el nivel. Las respuestas no se muestran antes de contestar.</p>" +

      "<div style=\"display:grid; grid-template-columns:1fr 1fr; gap:0.5rem; margin-top:0.65rem; margin-bottom:0.65rem;\">" +
        "<div class=\"profile-form-group\" style=\"margin-bottom:0;\">" +
          "<label>Ámbito / Bloque:</label>" +
          "<select id=\"opo-test-scope-select\" class=\"mini-select\" style=\"width:100%;\" onchange=\"changeTestScope(this.value)\">" +
            "<option value=\"general\" " + (selectedTestScope === "general" ? "selected" : "") + ">🌐 Test General (Todos los bloques)</option>" +
            "<option value=\"bloque_1\" " + (selectedTestScope === "bloque_1" ? "selected" : "") + ">🏛️ Bloque I (Org. Estado, Admin., Personal, Finan.)</option>" +
            "<option value=\"bloque_2\" " + (selectedTestScope === "bloque_2" ? "selected" : "") + ">⚖️ Bloque II (Derecho Penal y Procesal)</option>" +
            "<option value=\"bloque_3\" " + (selectedTestScope === "bloque_3" ? "selected" : "") + ">🔒 Bloque III (Derecho Penitenciario)</option>" +
            "<option value=\"bloque_4\" " + (selectedTestScope === "bloque_4" ? "selected" : "") + ">🧠 Bloque IV (Conducta Humana)</option>" +
          "</select>" +
        "</div>" +
        "<div class=\"profile-form-group\" style=\"margin-bottom:0;\">" +
          "<label>Número de test (1 a 200):</label>" +
          "<select id=\"opo-test-variant-select\" class=\"mini-select\" style=\"width:100%;\" onchange=\"changeTestVariant(this.value)\">" + variantOpts + "</select>" +
        "</div>" +
      "</div>" +

      "<div style=\"display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;\">" +
        "<button class=\"btn-secondary\" style=\"background:rgba(16,185,129,0.15); border-color:#10b981; color:#34d399; font-weight:700;\" onclick=\"runTest123('facil')\">🟢 Fáciles (200 test)</button>" +
        "<button class=\"btn-secondary\" style=\"background:rgba(251,191,36,0.15); border-color:#fbbf24; color:#fef08a; font-weight:700;\" onclick=\"runTest123('media')\">🟡 Medias (200 test)</button>" +
        "<button class=\"btn-secondary\" style=\"background:rgba(239,68,68,0.15); border-color:#ef4444; color:#fca5a5; font-weight:700;\" onclick=\"runTest123('dificil')\">🔴 Difíciles (200 test)</button>" +
        "<button class=\"btn-secondary\" style=\"background:rgba(168,85,247,0.15); border-color:#a855f7; color:#d8b4fe; font-weight:700;\" onclick=\"runTest123('legendaria')\">🔥 Legendarias (200 test)</button>" +
      "</div>" +

      "<div style=\"margin-top:0.75rem;\">" +
        "<button class=\"btn-secondary\" onclick=\"downloadActiveTestPdf()\">📥 Descargar PDF (" + escapeAttr(scopeLabel) + " · " + escapeAttr(selectedTestLevel.toUpperCase()) + " · Test #" + selectedTestVariant + ")</button>" +
      "</div>" +
    "</div>" +

    "<div id=\"opo-test-runner-box\" style=\"margin-bottom:0.85rem;\"></div>" +

    "<div class=\"card\">" +
      "<h4>📋 Plantilla Correctora</h4>" +
      "<div style=\"display:grid; grid-template-columns:1fr 1fr 1fr; gap:0.45rem; margin-top:0.5rem; margin-bottom:0.6rem;\">" +
        "<div class=\"profile-form-group\" style=\"margin-bottom:0;\"><label>Aciertos (0-120)</label><input type=\"number\" id=\"opo-corr-hits\" class=\"profile-input\" min=\"0\" max=\"120\" value=\"0\"></div>" +
        "<div class=\"profile-form-group\" style=\"margin-bottom:0;\"><label>Fallos (0-120)</label><input type=\"number\" id=\"opo-corr-wrong\" class=\"profile-input\" min=\"0\" max=\"120\" value=\"0\"></div>" +
        "<div class=\"profile-form-group\" style=\"margin-bottom:0;\"><label>Reserva (0-3)</label><input type=\"number\" id=\"opo-corr-res\" class=\"profile-input\" min=\"0\" max=\"3\" value=\"0\"></div>" +
      "</div>" +
      "<input type=\"text\" id=\"opo-corr-note\" class=\"profile-input\" style=\"margin-bottom:0.6rem;\" placeholder=\"Notas del test...\">" +
      "<button class=\"btn-submit\" style=\"font-size:0.78rem; padding:0.45rem;\" onclick=\"savePlantillaCorrectora()\">Guardar Resultados</button>" +

      (attempts.length > 0
        ? "<div style=\"margin-top:0.75rem; display:flex; flex-direction:column; gap:0.4rem;\">" +
            attempts.slice(0, 5).map(function(att) {
              return "<div class=\"history-item-card\" style=\"margin-bottom:0;\">" +
                "<div class=\"history-item-top\"><span>" + escapeAttr(att.date) + "</span><span>✔ " + att.hits + " · ✘ " + att.wrong + " · Res: " + att.reserve + "/3</span></div>" +
                (att.note ? "<div class=\"history-item-note\">" + escapeAttr(att.note) + "</div>" : "") +
              "</div>";
            }).join("") +
          "</div>"
        : "") +
    "</div>";

  container.innerHTML = html;
  if (currentTestQuestions.length > 0) renderOpoTestQuestion();
}

function changeTestScope(val) {
  selectedTestScope = val || "general";
  currentTestQuestions = generate123QuestionsForTest(selectedTestScope, selectedTestLevel, selectedTestVariant);
  currentTestIndex = 0;
  currentTestScore = 0;
  renderOpoTestView(document.getElementById("opo-subtab-container"));
}

function changeTestVariant(val) {
  selectedTestVariant = Math.max(1, Math.min(TEST_VARIANTS_PER_BUTTON, parseInt(val, 10) || 1));
  currentTestQuestions = generate123QuestionsForTest(selectedTestScope, selectedTestLevel, selectedTestVariant);
  currentTestIndex = 0;
  currentTestScore = 0;
  renderOpoTestView(document.getElementById("opo-subtab-container"));
}

function runTest123(level) {
  selectedTestLevel = level;
  currentTestQuestions = generate123QuestionsForTest(selectedTestScope, level, selectedTestVariant);
  currentTestIndex = 0;
  currentTestScore = 0;
  renderOpoTestView(document.getElementById("opo-subtab-container"));
}

function downloadActiveTestPdf() {
  var qs = currentTestQuestions.length > 0
    ? currentTestQuestions
    : generate123QuestionsForTest(selectedTestScope, selectedTestLevel, selectedTestVariant);

  var paragraphs = [
    "Ambito: " + selectedTestScope.toUpperCase() + " | Nivel: " + selectedTestLevel.toUpperCase() + " | Test #" + selectedTestVariant + " | Total: 123 preguntas (120 ordinarias + 3 reserva)"
  ];
  for (var i = 0; i < qs.length; i++) {
    var q = qs[i];
    paragraphs.push(q.label + " (Tema " + q.themeId + "): " + q.question);
    for (var o = 0; o < q.options.length; o++) {
      paragraphs.push("   " + q.options[o]);
    }
  }
  paragraphs.push("=== PLANTILLA DE RESPUESTAS ===");
  for (var j = 0; j < qs.length; j++) {
    var r = qs[j];
    paragraphs.push(r.label + ": " + r.options[r.correct] + " (" + r.law + ")");
  }

  downloadRealPdfFile(
    "Test_123_" + selectedTestScope + "_" + selectedTestLevel + "_N" + selectedTestVariant + "_IIPP.pdf",
    "Test 123 Preguntas IIPP - " + selectedTestScope.toUpperCase() + " · " + selectedTestLevel.toUpperCase() + " #" + selectedTestVariant,
    paragraphs
  );
}

function savePlantillaCorrectora() {
  var hits = Math.max(0, Math.min(120, parseInt((document.getElementById("opo-corr-hits") && document.getElementById("opo-corr-hits").value) || "0", 10) || 0));
  var wrong = Math.max(0, Math.min(120, parseInt((document.getElementById("opo-corr-wrong") && document.getElementById("opo-corr-wrong").value) || "0", 10) || 0));
  var res = Math.max(0, Math.min(3, parseInt((document.getElementById("opo-corr-res") && document.getElementById("opo-corr-res").value) || "0", 10) || 0));
  var note = ((document.getElementById("opo-corr-note") && document.getElementById("opo-corr-note").value) || "").trim();

  var attempts = loadOpoAttempts();
  attempts.unshift({
    id: "att_" + Date.now(),
    date: new Date().toLocaleDateString("es-ES"),
    hits: hits,
    wrong: wrong,
    reserve: res,
    note: note
  });
  saveOpoAttempts(attempts);
  renderOpoTestView(document.getElementById("opo-subtab-container"));
}

function renderOpoTestQuestion() {
  var box = document.getElementById("opo-test-runner-box");
  if (!box) return;

  if (currentTestIndex >= currentTestQuestions.length) {
    box.innerHTML = "" +
      "<div class=\"card\" style=\"text-align:center; padding:1.1rem;\">" +
        "<h3>✅ Test Finalizado</h3>" +
        "<p style=\"font-size:0.9rem; margin-top:0.4rem;\">Aciertos: <b style=\"color:var(--accent);\">" + currentTestScore + " / " + currentTestQuestions.length + "</b></p>" +
      "</div>";
    return;
  }

  var q = currentTestQuestions[currentTestIndex];
  var html = "" +
    "<div class=\"card\">" +
      "<div style=\"display:flex; justify-content:space-between; font-size:0.75rem; color:var(--text-muted); margin-bottom:0.5rem;\">" +
        "<span>" + escapeAttr(q.label) + " / " + currentTestQuestions.length + " · " + escapeAttr(q.scope.toUpperCase()) + " · Test #" + q.variant + "</span>" +
        "<span style=\"text-transform:uppercase; font-weight:800; color:" + (q.isReserve ? "#fbbf24" : "var(--accent)") + ";\">" + (q.isReserve ? "RESERVA" : escapeAttr(q.level)) + "</span>" +
      "</div>" +
      "<div style=\"font-weight:700; font-size:0.92rem; margin-bottom:0.75rem; line-height:1.35;\">" + escapeAttr(q.question) + "</div>" +
      "<div style=\"display:flex; flex-direction:column; gap:0.4rem;\">";

  for (var i = 0; i < q.options.length; i++) {
    html += "<button class=\"btn-secondary\" style=\"text-align:left; padding:0.6rem; font-size:0.82rem;\" onclick=\"answerOpoQuestion(" + i + ")\">" + escapeAttr(q.options[i]) + "</button>";
  }

  html += "</div></div>";
  box.innerHTML = html;
}

function answerOpoQuestion(selectedIndex) {
  var q = currentTestQuestions[currentTestIndex];
  var isCorrect = (selectedIndex === q.correct);

  if (isCorrect) {
    currentTestScore++;
  } else {
    var failures = loadOpoFailures();
    if (!failures.some(function(f) { return f.question === q.question; })) {
      failures.unshift({
        id: q.id + "_" + Date.now(),
        themeId: q.themeId,
        level: q.level,
        question: q.question,
        options: q.options,
        correct: q.correct,
        explanation: q.explanation,
        law: q.law
      });
      saveOpoFailures(failures);
    }
  }

  var box = document.getElementById("opo-test-runner-box");
  if (!box) return;

  box.innerHTML = "" +
    "<div class=\"card\" style=\"border-color:" + (isCorrect ? "#10b981" : "#ef4444") + ";\">" +
      "<div style=\"font-weight:800; color:" + (isCorrect ? "#34d399" : "#fca5a5") + "; margin-bottom:0.45rem;\">" +
        (isCorrect ? "✅ Acierto" : "❌ Fallo (guardada en Fallos)") +
      "</div>" +
      "<div style=\"font-size:0.8rem; margin-bottom:0.35rem;\"><b>Respuesta:</b> " + escapeAttr(q.options[q.correct]) + " (" + escapeAttr(q.law) + ")</div>" +
      "<div style=\"font-size:0.78rem; color:var(--text-muted); line-height:1.35; margin-bottom:0.7rem;\">" + escapeAttr(q.explanation) + "</div>" +
      "<button class=\"btn-submit\" onclick=\"nextOpoTestQuestion()\">Siguiente Pregunta ➡️</button>" +
    "</div>";
}

function nextOpoTestQuestion() {
  currentTestIndex++;
  renderOpoTestQuestion();
}

/* =========================================================
   3. SUPUESTOS PRÁCTICOS (1 SUPUESTO = 8 EJERCICIOS x 5 PREG = 40 PREG)
   ========================================================= */
function renderOpoSupuestosView(container) {
  var supBlock = getSupuestoBlockByNumber(activeSupuestoBlockNum);

  var blockOpts = "";
  for (var n = 1; n <= SUPUESTOS_BLOCKS_COUNT; n++) {
    blockOpts += "<option value=\"" + n + "\" " + (activeSupuestoBlockNum === n ? "selected" : "") + ">Supuesto Completo #" + n + " (8 ejercicios · 40 preg.)</option>";
  }

  var html = "" +
    "<div class=\"card\" style=\"margin-bottom:0.75rem;\">" +
      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.5rem;\">" +
        "<h3>📋 Supuestos Prácticos (8 Ejercicios × 5 Preguntas = 40 Preguntas)</h3>" +
        "<button class=\"btn-secondary\" onclick=\"downloadActiveSupuestoBlockPdf()\">📥 Descargar Supuesto #" + supBlock.blockNumber + " PDF (40 preg.)</button>" +
      "</div>" +
      "<div style=\"display:flex; gap:0.45rem; align-items:center; flex-wrap:wrap;\">" +
        "<button class=\"btn-secondary\" onclick=\"changeSupuestoBlockNumber(" + Math.max(1, supBlock.blockNumber - 1) + ")\">⬅️ Anterior</button>" +
        "<select id=\"opo-sup-block-select\" class=\"mini-select\" style=\"flex:1; min-width:180px;\" onchange=\"changeSupuestoBlockNumber(this.value)\">" + blockOpts + "</select>" +
        "<button class=\"btn-secondary\" onclick=\"changeSupuestoBlockNumber(" + Math.min(SUPUESTOS_BLOCKS_COUNT, supBlock.blockNumber + 1) + ")\">Siguiente ➡️</button>" +
      "</div>" +
    "</div>";

  for (var e = 0; e < supBlock.exercises.length; e++) {
    var ex = supBlock.exercises[e];
    html += "" +
      "<div class=\"card\" style=\"margin-bottom:0.85rem;\">" +
        "<h4 style=\"color:var(--accent); font-size:0.94rem;\">" + escapeAttr(ex.title) + "</h4>" +
        "<p style=\"font-size:0.81rem; line-height:1.45; color:var(--text-main); margin-top:0.4rem;\">" + escapeAttr(ex.caseText) + "</p>" +
      "</div>";

    for (var i = 0; i < ex.questions.length; i++) {
      var sq = ex.questions[i];
      var chosen = supuestoSelections[sq.id];
      var revealed = !!supuestoRevealed[sq.id];
      var isOk = revealed && (chosen === sq.correct);

      html += "<div class=\"card\">" +
        "<div style=\"font-weight:700; font-size:0.87rem; margin-bottom:0.55rem; line-height:1.35;\">" + escapeAttr(sq.question) + "</div>" +
        "<div style=\"display:flex; flex-direction:column; gap:0.35rem;\">";

      for (var o = 0; o < sq.options.length; o++) {
        var optStyle = "text-align:left; padding:0.52rem; font-size:0.8rem;";
        if (chosen === o && !revealed) optStyle += " border-color:#38bdf8; background:rgba(56,189,248,0.16);";
        if (revealed && o === sq.correct) optStyle += " border-color:#10b981; background:rgba(16,185,129,0.18);";
        else if (revealed && o === chosen && !isOk) optStyle += " border-color:#ef4444; background:rgba(239,68,68,0.18);";

        html += "<button class=\"btn-secondary\" style=\"" + optStyle + "\" onclick=\"pickSupuestoOption('" + escapeAttr(sq.id) + "', " + o + ")\">" + escapeAttr(sq.options[o]) + "</button>";
      }

      html += "</div>" +
        "<div style=\"margin-top:0.5rem;\">" +
          "<button class=\"btn-secondary\" style=\"font-size:0.74rem;\" onclick=\"checkSupuestoQuestion('" + escapeAttr(sq.id) + "', " + e + ", " + i + ")\">✔ Comprobar Respuesta</button>" +
        "</div>";

      if (revealed) {
        html += "<div style=\"margin-top:0.5rem; font-size:0.78rem; color:" + (isOk ? "#34d399" : "#fca5a5") + ";\">" +
          (isOk ? "✅ Correcta" : "❌ Incorrecta (guardada en Fallos)") + " · <b>" + escapeAttr(sq.options[sq.correct]) + "</b> (" + escapeAttr(sq.law) + ")" +
          "<div style=\"color:var(--text-muted); margin-top:0.2rem;\">" + escapeAttr(sq.explanation) + "</div>" +
        "</div>";
      }

      html += "</div>";
    }
  }

  container.innerHTML = html;
}

function changeSupuestoBlockNumber(num) {
  activeSupuestoBlockNum = Math.max(1, Math.min(SUPUESTOS_BLOCKS_COUNT, parseInt(num, 10) || 1));
  renderOpoSupuestosView(document.getElementById("opo-subtab-container"));
}

function pickSupuestoOption(qId, optIdx) {
  supuestoSelections[qId] = optIdx;
  renderOpoSupuestosView(document.getElementById("opo-subtab-container"));
}

function checkSupuestoQuestion(qId, exIdx, qIdx) {
  var supBlock = getSupuestoBlockByNumber(activeSupuestoBlockNum);
  var ex = supBlock.exercises[exIdx];
  var sq = ex && ex.questions[qIdx];
  if (!sq) return;
  var chosen = supuestoSelections[qId];
  if (chosen === undefined) return;

  supuestoRevealed[qId] = true;
  if (chosen !== sq.correct) {
    var failures = loadOpoFailures();
    if (!failures.some(function(f) { return f.question === sq.question; })) {
      failures.unshift({
        id: sq.id + "_" + Date.now(),
        themeId: 35,
        level: "supuesto",
        question: sq.question,
        options: sq.options,
        correct: sq.correct,
        explanation: sq.explanation,
        law: sq.law
      });
      saveOpoFailures(failures);
    }
  }
  renderOpoSupuestosView(document.getElementById("opo-subtab-container"));
}

function downloadActiveSupuestoBlockPdf() {
  var supBlock = getSupuestoBlockByNumber(activeSupuestoBlockNum);
  var paragraphs = [
    supBlock.title,
    "Estructura oficial: 8 ejercicios practicos con 5 preguntas de 4 opciones cada uno (40 preguntas en total)."
  ];
  var answerLines = ["=== PLANTILLA DE RESPUESTAS (40 PREGUNTAS) ==="];

  for (var e = 0; e < supBlock.exercises.length; e++) {
    var ex = supBlock.exercises[e];
    paragraphs.push("----------------------------------------");
    paragraphs.push(ex.title);
    paragraphs.push(ex.caseText);
    for (var i = 0; i < ex.questions.length; i++) {
      var q = ex.questions[i];
      paragraphs.push(q.question);
      for (var o = 0; o < q.options.length; o++) {
        paragraphs.push("   " + q.options[o]);
      }
      answerLines.push("P" + q.globalNum + " (Ej." + ex.ej + "·" + (i + 1) + "): " + q.options[q.correct] + " (" + q.law + ")");
    }
  }

  downloadRealPdfFile(
    "Supuesto_Completo_" + supBlock.blockNumber + "_40Preg_IIPP.pdf",
    supBlock.title,
    paragraphs.concat(answerLines)
  );
}

/* =========================================================
   4. SUBIR TEST, SUPUESTOS O ENLACES PARA INTEGRAR
   ========================================================= */
function renderOpoMaterialView(container) {
  var docs = loadOpoDocs();
  var custom = loadOpoCustomItems();

  var docsHtml = docs.length === 0
    ? "<div style=\"font-size:0.75rem; color:var(--text-muted);\">Aún no has guardado PDFs o enlaces.</div>"
    : docs.map(function(d, idx) {
        return "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.5rem; padding:0.35rem 0; border-bottom:1px solid rgba(255,255,255,0.06); font-size:0.76rem;\">" +
          "<span style=\"word-break:break-all;\">📎 <b>" + escapeAttr(d.name) + "</b>" + (d.url ? " · <a href=\"" + escapeAttr(d.url) + "\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"color:#38bdf8;\">Enlace</a>" : "") + "</span>" +
          "<button class=\"inv-btn-mini\" onclick=\"removeOpoDoc(" + idx + ")\">✖</button>" +
        "</div>";
      }).join("");

  var customHtml = custom.length === 0
    ? "<div style=\"font-size:0.75rem; color:var(--text-muted);\">Aún no has añadido preguntas/supuestos propios a los test.</div>"
    : custom.map(function(c, idx) {
        return "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.5rem; padding:0.35rem 0; border-bottom:1px solid rgba(255,255,255,0.06); font-size:0.76rem;\">" +
          "<span>📝 [" + escapeAttr((c.blockKey || "general").toUpperCase()) + "] " + escapeAttr(c.question) + "</span>" +
          "<button class=\"inv-btn-mini\" onclick=\"removeCustomTestItem(" + idx + ")\">✖</button>" +
        "</div>";
      }).join("");

  container.innerHTML = "" +
    "<div class=\"card\" style=\"margin-bottom:0.85rem;\">" +
      "<h3>➕ Subir Test, Supuesto o Enlace</h3>" +
      "<p style=\"font-size:0.78rem; color:var(--text-muted); margin-top:0.25rem;\">Guarda aquí un PDF, enlace o pregunta de test/supuesto para que forme parte de tus test y prácticas (y pásamelo o súbelo al cuaderno cuando quieras).</p>" +

      "<div style=\"display:flex; flex-direction:column; gap:0.45rem; margin-top:0.65rem;\">" +
        "<input type=\"file\" id=\"opo-doc-file\" accept=\"application/pdf,.pdf\" class=\"profile-input\" style=\"font-size:0.75rem;\">" +
        "<input type=\"url\" id=\"opo-doc-url\" class=\"profile-input\" placeholder=\"https://... (enlace a test, supuesto o PDF)\">" +
        "<button class=\"btn-secondary\" onclick=\"saveOpoDocReference()\">💾 Guardar PDF / Enlace</button>" +
      "</div>" +
      "<div style=\"margin-top:0.65rem;\">" + docsHtml + "</div>" +
    "</div>" +

    "<div class=\"card\">" +
      "<h4>🧪 Incorporar Pregunta a los Test</h4>" +
      "<div style=\"display:flex; flex-direction:column; gap:0.45rem; margin-top:0.5rem;\">" +
        "<select id=\"opo-custom-block\" class=\"mini-select\" style=\"width:100%;\">" +
          "<option value=\"bloque_1\">Bloque I</option>" +
          "<option value=\"bloque_2\">Bloque II</option>" +
          "<option value=\"bloque_3\" selected>Bloque III (Penitenciario)</option>" +
          "<option value=\"bloque_4\">Bloque IV (Conducta Humana)</option>" +
        "</select>" +
        "<input type=\"text\" id=\"opo-custom-q\" class=\"profile-input\" placeholder=\"Enunciado de la pregunta de test o supuesto...\">" +
        "<input type=\"text\" id=\"opo-custom-a\" class=\"profile-input\" placeholder=\"Opción A\">" +
        "<input type=\"text\" id=\"opo-custom-b\" class=\"profile-input\" placeholder=\"Opción B\">" +
        "<input type=\"text\" id=\"opo-custom-c\" class=\"profile-input\" placeholder=\"Opción C\">" +
        "<input type=\"text\" id=\"opo-custom-d\" class=\"profile-input\" placeholder=\"Opción D\">" +
        "<select id=\"opo-custom-ans\" class=\"mini-select\" style=\"width:100%;\">" +
          "<option value=\"0\">Correcta: Opción A</option>" +
          "<option value=\"1\">Correcta: Opción B</option>" +
          "<option value=\"2\">Correcta: Opción C</option>" +
          "<option value=\"3\">Correcta: Opción D</option>" +
        "</select>" +
        "<input type=\"text\" id=\"opo-custom-law\" class=\"profile-input\" placeholder=\"Norma / Artículo (ej: RP Art. 72)\">" +
        "<button class=\"btn-submit\" onclick=\"addCustomTestItem()\">➕ Añadir a los Test</button>" +
      "</div>" +
      "<div style=\"margin-top:0.75rem;\">" + customHtml + "</div>" +
    "</div>";
}

function saveOpoDocReference() {
  var fileInput = document.getElementById("opo-doc-file");
  var urlInput = document.getElementById("opo-doc-url");
  var fileObj = (fileInput && fileInput.files && fileInput.files[0]) ? fileInput.files[0] : null;
  var urlVal = (urlInput && urlInput.value ? urlInput.value.trim() : "");
  if (!fileObj && !urlVal) return;

  var docs = loadOpoDocs();
  docs.unshift({ name: fileObj ? fileObj.name : urlVal, url: urlVal || "" });
  saveOpoDocs(docs);
  if (fileInput) fileInput.value = "";
  if (urlInput) urlInput.value = "";
  renderOpoMaterialView(document.getElementById("opo-subtab-container"));
}

function removeOpoDoc(idx) {
  var docs = loadOpoDocs();
  docs.splice(idx, 1);
  saveOpoDocs(docs);
  renderOpoMaterialView(document.getElementById("opo-subtab-container"));
}

function addCustomTestItem() {
  var q = ((document.getElementById("opo-custom-q") && document.getElementById("opo-custom-q").value) || "").trim();
  var a = ((document.getElementById("opo-custom-a") && document.getElementById("opo-custom-a").value) || "").trim();
  var b = ((document.getElementById("opo-custom-b") && document.getElementById("opo-custom-b").value) || "").trim();
  var c = ((document.getElementById("opo-custom-c") && document.getElementById("opo-custom-c").value) || "").trim();
  var d = ((document.getElementById("opo-custom-d") && document.getElementById("opo-custom-d").value) || "").trim();
  var ans = parseInt((document.getElementById("opo-custom-ans") && document.getElementById("opo-custom-ans").value) || "0", 10) || 0;
  var blockKey = (document.getElementById("opo-custom-block") && document.getElementById("opo-custom-block").value) || "bloque_3";
  var law = ((document.getElementById("opo-custom-law") && document.getElementById("opo-custom-law").value) || "Material propio").trim();

  if (!q || !a || !b || !c || !d) return;

  var items = loadOpoCustomItems();
  items.unshift({
    id: "custom_" + Date.now(),
    kind: "test",
    blockKey: blockKey,
    themeId: 29,
    question: q,
    options: ["A) " + a, "B) " + b, "C) " + c, "D) " + d],
    correct: ans,
    law: law,
    explanation: "Pregunta añadida por el usuario."
  });
  saveOpoCustomItems(items);
  renderOpoMaterialView(document.getElementById("opo-subtab-container"));
}

function removeCustomTestItem(idx) {
  var items = loadOpoCustomItems();
  items.splice(idx, 1);
  saveOpoCustomItems(items);
  renderOpoMaterialView(document.getElementById("opo-subtab-container"));
}

/* =========================================================
   5. CUADERNO DE FALLOS
   ========================================================= */
function renderOpoFailuresView(container) {
  var failures = loadOpoFailures();

  if (failures.length === 0) {
    container.innerHTML = "" +
      "<div class=\"card\" style=\"text-align:center; padding:1.2rem;\">" +
        "<h3>📕 Cuaderno de Fallos Limpio</h3>" +
        "<p style=\"color:var(--text-muted); font-size:0.82rem; margin-top:0.4rem;\">No tienes preguntas falladas acumuladas todavía.</p>" +
      "</div>";
    return;
  }

  var html = "" +
    "<div class=\"card\" style=\"margin-bottom:0.85rem;\">" +
      "<h3>📕 Preguntas Falladas (" + failures.length + ")</h3>" +
      "<button class=\"btn-submit\" style=\"margin-top:0.5rem;\" onclick=\"startOpoFailuresTest()\">⚡ Test de Mis Fallos</button>" +
    "</div>" +

    "<div id=\"opo-failures-list-box\"></div>" +
    "<div id=\"opo-test-runner-box\" style=\"margin-top:0.85rem;\"></div>";

  container.innerHTML = html;

  var listBox = document.getElementById("opo-failures-list-box");
  var listHtml = "";
  for (var i = 0; i < failures.length; i++) {
    var f = failures[i];
    listHtml += "" +
      "<div class=\"task-item-card\" style=\"flex-direction:column; align-items:flex-start; gap:0.4rem;\">" +
        "<div style=\"font-weight:700; font-size:0.85rem;\">" + escapeAttr(f.question) + "</div>" +
        "<div style=\"font-size:0.75rem; color:#fca5a5;\"><b>Norma:</b> " + escapeAttr(f.law || "") + "</div>" +
        "<button class=\"inv-btn-mini\" style=\"align-self:flex-end;\" onclick=\"removeOpoFailure('" + escapeAttr(f.id) + "')\">🗑️ Quitar</button>" +
      "</div>";
  }
  listBox.innerHTML = listHtml;
}

function startOpoFailuresTest() {
  var failures = loadOpoFailures();
  if (failures.length === 0) return;
  currentTestQuestions = failures.map(function(f, idx) {
    return {
      id: f.id + "_" + idx,
      num: idx + 1,
      isReserve: false,
      label: "Fallo " + (idx + 1),
      themeId: f.themeId || 1,
      scope: "fallos",
      level: f.level || "repaso",
      variant: 1,
      question: f.question,
      options: f.options,
      correct: f.correct,
      explanation: f.explanation,
      law: f.law
    };
  });
  currentTestIndex = 0;
  currentTestScore = 0;
  renderOpoTestQuestion();
}

function removeOpoFailure(id) {
  var failures = loadOpoFailures().filter(function(f) { return f.id !== id; });
  saveOpoFailures(failures);
  renderOpoSubtabContent();
}

/* =========================================================
   6. PINES DE OPOSICIÓN
   ========================================================= */
function toggleOpoPinById(pinId) {
  if (!pinId) return;
  if (opoUnlockedPins[pinId]) {
    delete opoUnlockedPins[pinId];
    opoPinMsg = "↩️ Pin desmarcado.";
  } else {
    opoUnlockedPins[pinId] = true;
    opoPinMsg = "🏆 ¡Pin marcado!";
  }
  saveOpoPins();
  renderOpoPinesView(document.getElementById("opo-subtab-container"));
}

function toggleOpoPinByNumber() {
  var inp = document.getElementById("opo-pin-num-input");
  if (!inp) return;
  var num = parseInt(inp.value, 10);
  if (isNaN(num) || num < 1 || num > OPO_PINS_COUNT) {
    opoPinMsg = "⚠️ Escribe un número entre 1 y " + OPO_PINS_COUNT + ".";
    renderOpoPinesView(document.getElementById("opo-subtab-container"));
    return;
  }
  toggleOpoPinById("pin_opo_" + num);
}

function updateOpoPinSearch(val) {
  opoPinSearch = (val || "").toLowerCase().trim();
  renderOpoPinesView(document.getElementById("opo-subtab-container"));
}

function renderOpoPinesView(container) {
  if (!container) return;

  var unlockedCount = 0;
  for (var i = 0; i < PINS_OPOSICION.length; i++) {
    if (opoUnlockedPins[PINS_OPOSICION[i].id]) unlockedCount++;
  }

  var filtered = PINS_OPOSICION.filter(function(p) {
    if (!opoPinSearch) return true;
    return String(p.num).indexOf(opoPinSearch) !== -1 ||
           p.title.toLowerCase().indexOf(opoPinSearch) !== -1 ||
           p.rarity.toLowerCase().indexOf(opoPinSearch) !== -1;
  });

  var html = "" +
    "<div class=\"rewards-card\">" +
      "<div class=\"rewards-header\">" +
        "<span>🏅 Pines de Oposición IIPP</span>" +
        "<span style=\"font-size:0.75rem; color:#bae6fd;\">" + unlockedCount + " / " + PINS_OPOSICION.length + " Marcados</span>" +
      "</div>" +
      "<div style=\"display:flex; gap:0.4rem; margin-bottom:0.45rem; flex-wrap:wrap;\">" +
        "<input type=\"number\" id=\"opo-pin-num-input\" class=\"mini-num-input\" style=\"width:88px;\" min=\"1\" max=\"" + OPO_PINS_COUNT + "\" placeholder=\"Nº pin\">" +
        "<button class=\"btn-secondary\" onclick=\"toggleOpoPinByNumber()\">Marcar / Quitar 🏆</button>" +
        "<input type=\"text\" class=\"profile-input\" style=\"flex:1; min-width:120px; padding:0.35rem 0.5rem; font-size:0.76rem;\" value=\"" + escapeAttr(opoPinSearch) + "\" placeholder=\"Buscar pin o nº...\" oninput=\"updateOpoPinSearch(this.value)\">" +
      "</div>";

  if (opoPinMsg) {
    html += "<div style=\"font-size:0.74rem; color:#fef08a; margin-bottom:0.45rem;\">" + escapeAttr(opoPinMsg) + "</div>";
  }

  html += "<div class=\"badges-row\">";
  for (var j = 0; j < filtered.length; j++) {
    var p = filtered[j];
    var isUnlocked = !!opoUnlockedPins[p.id];
    html += "" +
      "<div class=\"badge-item " + (isUnlocked ? "unlocked" : "") + "\" style=\"cursor:pointer;\" title=\"" + escapeAttr(p.desc) + "\" onclick=\"toggleOpoPinById('" + p.id + "')\">" +
        "<div>" + p.icon + " " + escapeAttr(p.title) + "</div>" +
        "<div style=\"font-size:0.65rem; color:" + (isUnlocked ? p.color : "var(--text-muted)") + ";\">" + (isUnlocked ? "✔ Marcado · " : "Sin marcar · ") + escapeAttr(p.rarity) + "</div>" +
      "</div>";
  }
  html += "</div></div>";
  container.innerHTML = html;
}

window.renderOposicionModule = renderOposicionModule;
window.switchOpoSubtab = switchOpoSubtab;
window.changeOpoBlockFilter = changeOpoBlockFilter;
window.filterOpoThemesList = filterOpoThemesList;
window.toggleExpandTheme = toggleExpandTheme;
window.changeThemeStatus = changeThemeStatus;
window.downloadThemePdfById = downloadThemePdfById;
window.changeTestScope = changeTestScope;
window.changeTestVariant = changeTestVariant;
window.runTest123 = runTest123;
window.downloadActiveTestPdf = downloadActiveTestPdf;
window.savePlantillaCorrectora = savePlantillaCorrectora;
window.answerOpoQuestion = answerOpoQuestion;
window.nextOpoTestQuestion = nextOpoTestQuestion;
window.changeSupuestoBlockNumber = changeSupuestoBlockNumber;
window.pickSupuestoOption = pickSupuestoOption;
window.checkSupuestoQuestion = checkSupuestoQuestion;
window.downloadActiveSupuestoBlockPdf = downloadActiveSupuestoBlockPdf;
window.saveOpoDocReference = saveOpoDocReference;
window.removeOpoDoc = removeOpoDoc;
window.addCustomTestItem = addCustomTestItem;
window.removeCustomTestItem = removeCustomTestItem;
window.startOpoFailuresTest = startOpoFailuresTest;
window.removeOpoFailure = removeOpoFailure;
window.toggleOpoPinById = toggleOpoPinById;
window.toggleOpoPinByNumber = toggleOpoPinByNumber;
window.updateOpoPinSearch = updateOpoPinSearch;