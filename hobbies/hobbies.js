/* =========================================================
   MÓDULO HOBBIES & APRENDIZAJE (ALEJANDRA)
- 3 prácticas de mérito = 1 pin automático con nombre propio y coherente
- Botón rápido para quitar mérito (-1) si marcas sin querer
- Apartado claro de pines ganados y pines por completar / marcar
- Carril horizontal limpio con tarjetas legibles
- 300 acciones rápidas progresivas sin repetirse tal cual
- Programación: 4 acciones por página + editor amplio para ver el ejercicio completo
   ========================================================= */

var STORAGE_KEY_HOBBIES_V8 = "fpc_hobbies_v8_data";
var PIN_MERIT_TARGET = 3;

function escHobbyText(str) {
  if (typeof escapeAttr === "function") return escapeAttr(str);
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function ensureHobbyStyleTag() {
  var styleId = "fpc-hobbies-inline-style";
  var existing = document.getElementById(styleId);
  var cssText = [
    ".hobby-hub-grid {",
    "  display: grid;",
    "  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));",
    "  gap: 0.75rem;",
    "}",
    ".fpc-card {",
    "  background-color: var(--bg-card, #1e293b);",
    "  border-radius: var(--card-radius, 12px);",
    "  padding: 0.9rem;",
    "  border: 1px solid var(--border, rgba(148, 163, 184, 0.25));",
    "}",
    ".fpc-clickable {",
    "  cursor: pointer;",
    "  transition: transform 0.18s ease, border-color 0.18s ease;",
    "}",
    ".fpc-clickable:hover {",
    "  transform: translateY(-2px);",
    "  border-color: var(--accent, #8b5cf6);",
    "}",
    ".hobby-pin-rail {",
    "  display: flex;",
    "  flex-direction: row;",
    "  flex-wrap: nowrap;",
    "  overflow-x: auto;",
    "  gap: 0.55rem;",
    "  padding: 0.35rem 0.15rem 0.6rem 0.15rem;",
    "  scrollbar-width: thin;",
    "}",
    ".hobby-pin-card {",
    "  flex: 0 0 auto;",
    "  min-width: 195px;",
    "  max-width: 245px;",
    "  background-color: #f8fafc;",
    "  color: #0f172a;",
    "  border: 1.5px solid #cbd5e1;",
    "  border-radius: 12px;",
    "  padding: 0.55rem 0.7rem;",
    "  text-align: left;",
    "  cursor: pointer;",
    "  display: flex;",
    "  flex-direction: column;",
    "  justify-content: space-between;",
    "  gap: 0.25rem;",
    "  transition: all 0.15s ease;",
    "}",
    ".hobby-pin-card:hover {",
    "  border-color: var(--accent, #8b5cf6);",
    "  transform: translateY(-1px);",
    "}",
    ".hobby-pin-card.ready {",
    "  background-color: #dcfce7;",
    "  color: #14532d;",
    "  border-color: #22c55e;",
    "}",
    ".hobby-pin-card.active {",
    "  background-color: #fef3c7;",
    "  color: #451a03;",
    "  border-color: #f59e0b;",
    "  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.3);",
    "}",
    ".hobby-pin-title {",
    "  font-size: 0.76rem;",
    "  font-weight: 700;",
    "  line-height: 1.25;",
    "  white-space: nowrap;",
    "  overflow: hidden;",
    "  text-overflow: ellipsis;",
    "}",
    ".hobby-pin-meta {",
    "  font-size: 0.68rem;",
    "  font-weight: 600;",
    "  opacity: 0.85;",
    "  display: flex;",
    "  justify-content: space-between;",
    "  align-items: center;",
    "  gap: 0.35rem;",
    "}",
    ".hobby-actions-grid {",
    "  display: grid;",
    "  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));",
    "  gap: 0.55rem;",
    "}",
    ".hobby-action-tile {",
    "  background-color: rgba(15, 23, 42, 0.45);",
    "  border: 1px solid var(--border, rgba(148, 163, 184, 0.25));",
    "  border-radius: 10px;",
    "  padding: 0.6rem 0.7rem;",
    "  display: flex;",
    "  flex-direction: column;",
    "  justify-content: space-between;",
    "  gap: 0.45rem;",
    "}",
    ".hobby-pin-list-row {",
    "  background-color: rgba(15, 23, 42, 0.42);",
    "  border: 1px solid var(--border, rgba(148, 163, 184, 0.22));",
    "  border-radius: 10px;",
    "  padding: 0.55rem 0.7rem;",
    "  display: flex;",
    "  justify-content: space-between;",
    "  align-items: center;",
    "  gap: 0.5rem;",
    "}",
    ".hobby-code-editor-large {",
    "  width: 100%;",
    "  min-height: 210px;",
    "  box-sizing: border-box;",
    "  font-family: Consolas, Monaco, 'Courier New', monospace;",
    "  font-size: 0.84rem;",
    "  line-height: 1.48;",
    "  padding: 0.75rem 0.85rem;",
    "  resize: vertical;",
    "}"
  ].join("\n");

  if (!existing && document.head) {
    var styleEl = document.createElement("style");
    styleEl.id = styleId;
    styleEl.textContent = cssText;
    document.head.appendChild(styleEl);
  } else if (existing && existing.textContent !== cssText) {
    existing.textContent = cssText;
  }
}

var HOBBIES_CONFIG = {
  italiano: {
    id: "italiano",
    block: "aprender",
    icon: "🇮🇹",
    title: "Italiano (desde cero)",
    tagline: "3 prácticas por reto = pin automático con nombre propio · Quita mérito si marcas sin querer.",
    streakLabel: "Racha Duolingo / Idioma",
    badgeName: "Idioma",
    phrases: [
      {
        it: "Ciao! Come stai oggi? Io sto bene, grazie.",
        es: "¡Hola! ¿Cómo estás hoy? Yo estoy bien, gracias.",
        tip: "Repite el saludo con naturalidad sin leer como robot."
      },
      {
        it: "Vorrei un caffè e un cornetto, per favore.",
        es: "Querría un café y un cruasán, por favor.",
        tip: "Practica pedir con educación y ritmo fluido."
      },
      {
        it: "Scusa, dov'è l'uscita o la fermata?",
        es: "Perdona, ¿dónde está la salida o la parada?",
        tip: "Útil para preguntar sin dudar al moverte."
      },
      {
        it: "Oggi studio un po' di italiano con calma.",
        es: "Hoy estudio un poco de italiano con calma.",
        tip: "Buena frase corta para afianzar pronunciación."
      }
    ]
  },
  programacion: {
    id: "programacion",
    block: "aprender",
    icon: "💻",
    title: "Programación",
    tagline: "3 prácticas por reto = pin automático con nombre propio · 4 acciones por página · Taller editable.",
    streakLabel: "Racha de Código",
    badgeName: "Código",
    challenges: [
      {
        id: "ch_pct",
        title: "Función de porcentaje (entradas -> proceso -> salida)",
        prompt: "Edita o revisa la función para que devuelva el porcentaje redondeado sin fallar si 'total' es 0:",
        starterCode: "function calcularPorcentaje(hechos, total) {\n  if (total <= 0) return 0;\n  return Math.round((hechos / total) * 100);\n}",
        checkErrorHint: "Revisa 'if (total <= 0)': evita NaN o Infinity cuando 'total' vale 0 y comprueba llaves y paréntesis."
      },
      {
        id: "ch_html_tag",
        title: "Estructura limpia de bloque / encabezado",
        prompt: "Revisa cómo abre y cierra una estructura y qué devuelve cuando no hay datos:",
        starterCode: "function formatearTitulo(texto) {\n  var limpio = String(texto || '').trim();\n  return limpio ? '✨ ' + limpio : 'Sin título';\n}",
        checkErrorHint: "Comprueba '.trim()', el valor por defecto si viene vacío y que cada comilla o llave cierre bien."
      }
    ]
  },
  bricolaje: {
    id: "bricolaje",
    block: "crear",
    icon: "🛠️",
    title: "Bricolaje & Mecánica",
    tagline: "3 prácticas por reto = pin automático con nombre propio · Desmontaje seguro y proyectos.",
    streakLabel: "Racha de Taller",
    badgeName: "Taller",
    ideas: [
      {
        title: "Proyecto seguro para Frodo o casa",
        detail: "Usa materiales sin barnices tóxicos, sin astillas ni huecos estrechos donde pueda atascarse, con base firme."
      },
      {
        title: "Desmontaje limpio y ordenado",
        detail: "Haz foto antes de soltar piezas, separa tornillos por tamaño y no fuerces pestañas sin ubicar el clip."
      },
      {
        title: "Lectura de piezas y mecanismos",
        detail: "Distingue piezas móviles, conexiones sensibles y ajustes que conviene conservar sin tocar."
      }
    ]
  },
  fotografia: {
    id: "fotografia",
    block: "crear",
    icon: "📷",
    title: "Fotografía & Cuenta IG",
    tagline: "3 prácticas por reto = pin automático con nombre propio · Luz/exposición y crecimiento orgánico.",
    streakLabel: "Racha Foto & IG",
    badgeName: "Foto & IG",
    tips: [
      {
        title: "Luz natural y encuadre limpio",
        detail: "Aprovecha luz lateral suave o ventana y limpia fondos que distraigan del motivo principal."
      },
      {
        title: "Exposición sin enredos",
        detail: "Equilibra apertura, obturación e ISO según la luz y el movimiento de la escena."
      },
      {
        title: "Crecimiento orgánico gratuito",
        detail: "Publica series cuidadas y participa de forma real en comentarios dentro de tu temática."
      }
    ]
  }
};

var HOBBY_ITEMS_CATALOG = {
  italiano: [
    { action: "Saludo y presentación natural ('Ciao, come stai?')", pin: "Saludo con soltura" },
    { action: "Escucha activa en Duolingo en repetición corta", pin: "Oído afinado" },
    { action: "Leer en voz alta: 'Ciao! Come stai oggi? Io sto bene, grazie.'", pin: "Voz en marcha" },
    { action: "Vocabulario cotidiano al pedir en cafetería o tienda", pin: "Pedir sin dudar" },
    { action: "Practicar: 'Vorrei un caffè e un cornetto, per favore'", pin: "Modales italianos" },
    { action: "Preguntas cortas de ubicación ('dove', 'come', 'quanto')", pin: "Orientación clara" },
    { action: "Repetir: 'Scusa, dov'è l'uscita o la fermata?'", pin: "Pregunta directa" },
    { action: "Repasar números del 1 al 20 y cantidades sencillas", pin: "Números al día" },
    { action: "Días de la semana y rutina diaria breve", pin: "Ritmo semanal" },
    { action: "Afianzar: 'Oggi studio un po' di italiano con calma'", pin: "Constancia tranquila" },
    { action: "Captar idea general de un audio corto en italiano", pin: "Comprensión global" },
    { action: "Pedir aclaración o repetir despacio cuando haga falta", pin: "Pedir ayuda bien" },
    { action: "Agradecer y despedirse con naturalidad", pin: "Cierre natural" },
    { action: "Describir un objeto o lugar en 2 frases simples", pin: "Frases propias" },
    { action: "Revisar o practicar una frase con G", pin: "Dúo con G" }
  ],
  programacion: [
    { action: "Identificar entrada, proceso y salida de una función", pin: "Lógica de función" },
    { action: "Comprobar casos límite (0, vacío o dato nulo)", pin: "Escudo anti-fallos" },
    { action: "Revisar apertura y cierre de llaves y paréntesis", pin: "Sintaxis limpia" },
    { action: "Probar o editar el reto de porcentaje sin errores", pin: "Porcentaje fino" },
    { action: "Explicar con tus palabras qué hace cada línea", pin: "Lectura clara" },
    { action: "Detectar un error real y anotar qué aprendiste", pin: "Cazador de bugs" },
    { action: "Revisar formateo de texto con .trim() y respaldo", pin: "Texto a raya" },
    { action: "Dividir un problema en pasos pequeños antes de escribir", pin: "Paso a paso" },
    { action: "Practicar racha en Mimo, SoloLearn, freeCodeCamp o Exercism", pin: "Racha de código" },
    { action: "Preparar duda o avance concreto para consultar con G", pin: "Consulta con G" }
  ],
  bricolaje: [
    { action: "Observar pieza o mecanismo antes de tocar nada", pin: "Ojo clínico" },
    { action: "Hacer foto de referencia antes de desmontar", pin: "Mapa visual" },
    { action: "Separar tornillos y piezas pequeñas por orden", pin: "Mesa en orden" },
    { action: "Distinguir qué piezas sirven y cuáles no tocar", pin: "Criterio de taller" },
    { action: "Comprobar bordes, estabilidad y seguridad (ej. para Frodo)", pin: "Seguridad total" },
    { action: "Probar encaje en seco antes de fijar definitivamente", pin: "Encaje medido" },
    { action: "Revisar holguras, roscas o puntos de desgaste", pin: "Revisión fina" },
    { action: "Planificar mejora o accesorio casero sin prisas", pin: "Plano casero" },
    { action: "Limpiar y recoger zona de trabajo al terminar", pin: "Cierre limpio" },
    { action: "Consultar idea o pieza con G", pin: "Idea con G" }
  ],
  fotografia: [
    { action: "Buscar luz natural lateral o suave antes de disparar", pin: "Luz cuidada" },
    { action: "Revisar encuadre y limpiar fondo cargado", pin: "Encuadre limpio" },
    { action: "Comprobar apertura, velocidad e ISO según la escena", pin: "Triángulo claro" },
    { action: "Cuidar limpieza de lente o superficie óptica", pin: "Óptica impecable" },
    { action: "Seleccionar la mejor toma y descartar repetidas", pin: "Selección fina" },
    { action: "Ordenar secuencia o carrusel con sentido visual", pin: "Carrusel con alma" },
    { action: "Escribir pie de foto cercano y claro", pin: "Texto cercano" },
    { action: "Dejar comentarios reales y útiles en tu temática", pin: "Comunidad real" },
    { action: "Revisar coherencia visual del perfil sin presión", pin: "Feed coherente" },
    { action: "Planear próxima serie o consulta de foto con G", pin: "Próxima toma con G" }
  ]
};

function getActionsPerPage(hobbyId) {
  return hobbyId === "programacion" ? 4 : 6;
}

function getHobbyEntryByNum(hobbyId, num) {
  var safeNum = Math.max(1, Math.min(300, parseInt(num, 10) || 1));
  var list = HOBBY_ITEMS_CATALOG[hobbyId] || HOBBY_ITEMS_CATALOG.italiano;
  var cfg = HOBBIES_CONFIG[hobbyId] || HOBBIES_CONFIG.italiano;
  var cycleIdx = Math.floor((safeNum - 1) / list.length);
  var itemIdx = (safeNum - 1) % list.length;
  var item = list[itemIdx];
  var suffix = cycleIdx === 0 ? "" : " · Repaso " + (cycleIdx + 1);

  return {
    num: safeNum,
    actionId: hobbyId + "_act_" + safeNum,
    meritKey: hobbyId + "_m_" + safeNum,
    pinKey: hobbyId + "_p_" + safeNum,
    actionLabel: "#" + safeNum + " · " + item.action + suffix,
    pinName: "Pin #" + safeNum + " · " + item.pin + suffix,
    category: cfg.badgeName + (cycleIdx === 0 ? "" : " · R" + (cycleIdx + 1))
  };
}

function createDefaultHobbiesState() {
  return {
    activeHobbyId: null,
    activeSubTab: "practica",
    pinFilterMode: "todos",
    checked: {},
    merit: {},
    pins: {},
    actionPage: {
      italiano: 1,
      programacion: 1,
      bricolaje: 1,
      fotografia: 1
    },
    pinPage: {
      italiano: 1,
      programacion: 1,
      bricolaje: 1,
      fotografia: 1
    },
    streaks: {
      italiano: 0,
      programacion: 0,
      bricolaje: 0,
      fotografia: 0
    },
    phraseIdx: 0,
    challengeIdx: 0,
    ideaIdx: {
      bricolaje: 0,
      fotografia: 0
    },
    codeDrafts: {
      ch_pct: HOBBIES_CONFIG.programacion.challenges[0].starterCode,
      ch_html_tag: HOBBIES_CONFIG.programacion.challenges[1].starterCode
    },
    codeFeedback: "",
    copyFeedback: "",
    meritFeedback: "",
    saveFeedback: {
      italiano: "",
      programacion: "",
      bricolaje: "",
      fotografia: ""
    },
    notes: {
      italiano: "",
      programacion: "",
      bricolaje: "",
      fotografia: ""
    }
  };
}

function ensureHobbiesStateShape() {
  var base = createDefaultHobbiesState();
  if (!hobbiesState || typeof hobbiesState !== "object") {
    hobbiesState = base;
  }
  if (!hobbiesState.checked || typeof hobbiesState.checked !== "object") hobbiesState.checked = {};
  if (!hobbiesState.merit || typeof hobbiesState.merit !== "object") hobbiesState.merit = {};
  if (!hobbiesState.pins || typeof hobbiesState.pins !== "object") hobbiesState.pins = {};
  hobbiesState.actionPage = Object.assign({}, base.actionPage, (hobbiesState.actionPage && typeof hobbiesState.actionPage === "object") ? hobbiesState.actionPage : {});
  hobbiesState.pinPage = Object.assign({}, base.pinPage, (hobbiesState.pinPage && typeof hobbiesState.pinPage === "object") ? hobbiesState.pinPage : {});
  hobbiesState.streaks = Object.assign({}, base.streaks, (hobbiesState.streaks && typeof hobbiesState.streaks === "object") ? hobbiesState.streaks : {});
  hobbiesState.ideaIdx = Object.assign({}, base.ideaIdx, (hobbiesState.ideaIdx && typeof hobbiesState.ideaIdx === "object") ? hobbiesState.ideaIdx : {});
  hobbiesState.codeDrafts = Object.assign({}, base.codeDrafts, (hobbiesState.codeDrafts && typeof hobbiesState.codeDrafts === "object") ? hobbiesState.codeDrafts : {});
  hobbiesState.notes = Object.assign({}, base.notes, (hobbiesState.notes && typeof hobbiesState.notes === "object") ? hobbiesState.notes : {});
  hobbiesState.saveFeedback = Object.assign({}, base.saveFeedback, (hobbiesState.saveFeedback && typeof hobbiesState.saveFeedback === "object") ? hobbiesState.saveFeedback : {});
  if (typeof hobbiesState.pinFilterMode !== "string") hobbiesState.pinFilterMode = "todos";
  if (typeof hobbiesState.codeFeedback !== "string") hobbiesState.codeFeedback = "";
  if (typeof hobbiesState.copyFeedback !== "string") hobbiesState.copyFeedback = "";
  if (typeof hobbiesState.meritFeedback !== "string") hobbiesState.meritFeedback = "";
  return hobbiesState;
}

function loadHobbiesState() {
  var base = createDefaultHobbiesState();
  try {
    var raw = localStorage.getItem(STORAGE_KEY_HOBBIES_V8);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        base = Object.assign(base, parsed);
        base.checked = (parsed.checked && typeof parsed.checked === "object") ? parsed.checked : {};
        base.merit = (parsed.merit && typeof parsed.merit === "object") ? parsed.merit : {};
        base.pins = (parsed.pins && typeof parsed.pins === "object") ? parsed.pins : {};
        base.actionPage = Object.assign({}, base.actionPage, (parsed.actionPage && typeof parsed.actionPage === "object") ? parsed.actionPage : {});
        base.pinPage = Object.assign({}, base.pinPage, (parsed.pinPage && typeof parsed.pinPage === "object") ? parsed.pinPage : {});
        base.streaks = Object.assign({}, base.streaks, (parsed.streaks && typeof parsed.streaks === "object") ? parsed.streaks : {});
        base.ideaIdx = Object.assign({}, base.ideaIdx, (parsed.ideaIdx && typeof parsed.ideaIdx === "object") ? parsed.ideaIdx : {});
        base.codeDrafts = Object.assign({}, base.codeDrafts, (parsed.codeDrafts && typeof parsed.codeDrafts === "object") ? parsed.codeDrafts : {});
        base.notes = Object.assign({}, base.notes, (parsed.notes && typeof parsed.notes === "object") ? parsed.notes : {});
        base.saveFeedback = Object.assign({}, base.saveFeedback, (parsed.saveFeedback && typeof parsed.saveFeedback === "object") ? parsed.saveFeedback : {});
        base.pinFilterMode = typeof parsed.pinFilterMode === "string" ? parsed.pinFilterMode : "todos";
        base.codeFeedback = "";
        base.copyFeedback = "";
        base.meritFeedback = "";
      }
    }
  } catch (e) {}
  return base;
}

var hobbiesState = loadHobbiesState();
ensureHobbiesStateShape();

function saveHobbiesState() {
  ensureHobbiesStateShape();
  try {
    var clean = Object.assign({}, hobbiesState, { codeFeedback: "", copyFeedback: "", meritFeedback: "" });
    localStorage.setItem(STORAGE_KEY_HOBBIES_V8, JSON.stringify(clean));
  } catch (e) {}
}

function getMeritCount(hobbyId, num) {
  var st = ensureHobbiesStateShape();
  var entry = getHobbyEntryByNum(hobbyId, num);
  return Math.max(0, parseInt(st.merit[entry.meritKey], 10) || 0);
}

function openHobbyDetail(hobbyId) {
  ensureHobbiesStateShape();
  if (!HOBBIES_CONFIG[hobbyId]) return;
  hobbiesState.activeHobbyId = hobbyId;
  hobbiesState.activeSubTab = "practica";
  hobbiesState.codeFeedback = "";
  hobbiesState.copyFeedback = "";
  hobbiesState.meritFeedback = "";
  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function backToHobbiesHub() {
  ensureHobbiesStateShape();
  hobbiesState.activeHobbyId = null;
  hobbiesState.codeFeedback = "";
  hobbiesState.copyFeedback = "";
  hobbiesState.meritFeedback = "";
  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function setHobbySubTab(subTab) {
  ensureHobbiesStateShape();
  hobbiesState.activeSubTab = subTab || "practica";
  hobbiesState.meritFeedback = "";
  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function setPinFilterMode(mode) {
  ensureHobbiesStateShape();
  hobbiesState.pinFilterMode = mode || "todos";
  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function setHobbyActionPage(hobbyId, pageNum) {
  ensureHobbiesStateShape();
  var maxPages = Math.ceil(300 / getActionsPerPage(hobbyId));
  hobbiesState.actionPage[hobbyId] = Math.max(1, Math.min(maxPages, parseInt(pageNum, 10) || 1));
  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function toggleHobbyCheckItem(hobbyId, num) {
  ensureHobbiesStateShape();
  var entry = getHobbyEntryByNum(hobbyId, num);
  var actKey = hobbyId + "::" + entry.actionId;
  var curMerit = getMeritCount(hobbyId, num);

  if (!hobbiesState.checked[actKey]) {
    hobbiesState.checked[actKey] = true;
    var nextMerit = curMerit + 1;
    hobbiesState.merit[entry.meritKey] = nextMerit;

    if (nextMerit >= PIN_MERIT_TARGET) {
      hobbiesState.pins[entry.pinKey] = true;
      hobbiesState.meritFeedback = "🏆 ¡" + entry.pinName + " ganado automáticamente al llegar a " + PIN_MERIT_TARGET + "/" + PIN_MERIT_TARGET + " prácticas!";
    } else {
      hobbiesState.meritFeedback = "⚡ Práctica #" + num + " sumada (" + nextMerit + "/" + PIN_MERIT_TARGET + " para '" + entry.pinName + "').";
    }
  } else {
    hobbiesState.checked[actKey] = false;
    hobbiesState.meritFeedback = "↩ Acción #" + num + " desmarcada (" + curMerit + "/" + PIN_MERIT_TARGET + " prácticas acumuladas).";
  }

  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function removeHobbyMerit(hobbyId, num) {
  ensureHobbiesStateShape();
  var entry = getHobbyEntryByNum(hobbyId, num);
  var curMerit = getMeritCount(hobbyId, num);
  var nextMerit = Math.max(0, curMerit - 1);
  hobbiesState.merit[entry.meritKey] = nextMerit;

  if (nextMerit < PIN_MERIT_TARGET && hobbiesState.pins[entry.pinKey]) {
    hobbiesState.pins[entry.pinKey] = false;
  }

  hobbiesState.meritFeedback = "🧹 Mérito quitado en #" + num + " (" + nextMerit + "/" + PIN_MERIT_TARGET + ").";
  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function adjustHobbyStreak(hobbyId, delta) {
  ensureHobbiesStateShape();
  var cur = parseInt(hobbiesState.streaks[hobbyId], 10) || 0;
  hobbiesState.streaks[hobbyId] = Math.max(0, cur + delta);
  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function toggleHobbyPin(hobbyId, pinNum) {
  ensureHobbiesStateShape();
  var entry = getHobbyEntryByNum(hobbyId, pinNum);
  var isEarned = !!hobbiesState.pins[entry.pinKey];

  if (isEarned) {
    hobbiesState.pins[entry.pinKey] = false;
    hobbiesState.meritFeedback = "📌 " + entry.pinName + " desmarcado.";
  } else {
    hobbiesState.pins[entry.pinKey] = true;
    hobbiesState.meritFeedback = "🏆 " + entry.pinName + " marcado como ganado.";
  }

  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function setHobbyPinPage(hobbyId, pageNum) {
  ensureHobbiesStateShape();
  var safePage = Math.max(1, Math.min(20, parseInt(pageNum, 10) || 1));
  hobbiesState.pinPage[hobbyId] = safePage;
  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function countHobbyPins(hobbyId) {
  var st = ensureHobbiesStateShape();
  var pinsMap = st.pins || {};
  var total = 0;
  for (var n = 1; n <= 300; n++) {
    if (pinsMap[hobbyId + "_p_" + n]) total++;
  }
  return total;
}

function nextItalianPhrase() {
  ensureHobbiesStateShape();
  var len = HOBBIES_CONFIG.italiano.phrases.length;
  hobbiesState.phraseIdx = ((parseInt(hobbiesState.phraseIdx, 10) || 0) + 1) % len;
  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function nextChallenge() {
  ensureHobbiesStateShape();
  var len = HOBBIES_CONFIG.programacion.challenges.length;
  hobbiesState.challengeIdx = ((parseInt(hobbiesState.challengeIdx, 10) || 0) + 1) % len;
  hobbiesState.codeFeedback = "";
  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function evaluateCodeDraft(challengeId) {
  ensureHobbiesStateShape();
  var ta = document.getElementById("prog-code-editor");
  var code = ta ? ta.value : (hobbiesState.codeDrafts[challengeId] || "");
  hobbiesState.codeDrafts[challengeId] = code;

  var openBraces = (code.match(/\{/g) || []).length;
  var closeBraces = (code.match(/\}/g) || []).length;
  var openParens = (code.match(/\(/g) || []).length;
  var closeParens = (code.match(/\)/g) || []).length;

  var ch = HOBBIES_CONFIG.programacion.challenges.find(function(c) { return c.id === challengeId; }) || HOBBIES_CONFIG.programacion.challenges[0];

  if (!code.trim()) {
    hobbiesState.codeFeedback = "⚠️ El editor está vacío. " + ch.checkErrorHint;
  } else if (openBraces !== closeBraces || openParens !== closeParens) {
    hobbiesState.codeFeedback = "🛠️ Revisa llaves (" + openBraces + "/" + closeBraces + ") o paréntesis (" + openParens + "/" + closeParens + "). " + ch.checkErrorHint;
  } else {
    hobbiesState.codeFeedback = "✅ Estructura equilibrada. " + ch.checkErrorHint;
  }
  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function resetCodeDraft(challengeId) {
  ensureHobbiesStateShape();
  var ch = HOBBIES_CONFIG.programacion.challenges.find(function(c) { return c.id === challengeId; });
  if (ch) {
    hobbiesState.codeDrafts[challengeId] = ch.starterCode;
    hobbiesState.codeFeedback = "↩ Código base restaurado.";
    saveHobbiesState();
    renderHobbiesModule(document.getElementById('seccion-dinamica'));
  }
}

function cycleCreatorIdea(hobbyId) {
  ensureHobbiesStateShape();
  var pool = (hobbyId === "bricolaje") ? HOBBIES_CONFIG.bricolaje.ideas : HOBBIES_CONFIG.fotografia.tips;
  hobbiesState.ideaIdx[hobbyId] = ((parseInt(hobbiesState.ideaIdx[hobbyId], 10) || 0) + 1) % pool.length;
  saveHobbiesState();
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function copyTextHelper(text, msg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function() {
      hobbiesState.copyFeedback = msg;
      renderHobbiesModule(document.getElementById('seccion-dinamica'));
    }).catch(function() {
      copyTextFallbackHelper(text, msg);
    });
  } else {
    copyTextFallbackHelper(text, msg);
  }
}

function copyTextFallbackHelper(text, msg) {
  try {
    var el = document.createElement("textarea");
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand("copy");
    document.body.removeChild(el);
    hobbiesState.copyFeedback = msg;
  } catch (e) {
    hobbiesState.copyFeedback = "No se pudo copiar automáticamente.";
  }
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function copyItalianPhraseToG() {
  ensureHobbiesStateShape();
  var p = HOBBIES_CONFIG.italiano.phrases[(parseInt(hobbiesState.phraseIdx, 10) || 0) % HOBBIES_CONFIG.italiano.phrases.length];
  var note = (hobbiesState.notes.italiano || "").trim();
  var text = "G, quiero practicar esta frase en italiano: \"" + p.it + "\" (" + p.es + ")." +
    (note ? ("\nNota: " + note) : "") +
    "\n¿Me das una mini-práctica o corrección rápida?";
  copyTextHelper(text, "📋 Frase de italiano copiada lista para pegar a G.");
}

function copyProgrammingDoubtToG() {
  ensureHobbiesStateShape();
  var ch = HOBBIES_CONFIG.programacion.challenges[(parseInt(hobbiesState.challengeIdx, 10) || 0) % HOBBIES_CONFIG.programacion.challenges.length];
  var draft = hobbiesState.codeDrafts[ch.id] || ch.starterCode;
  var note = (hobbiesState.notes.programacion || "").trim();
  var text = "G, estoy practicando Programación (" + ch.title + ").\n" +
    (note ? ("Mi duda: " + note + "\n") : "") +
    "Código actual:\n" + draft + "\n¿Me ayudas a entenderlo o mejorarlo paso a paso?";
  copyTextHelper(text, "📋 Consulta y código copiados listos para pegar a G.");
}

function saveHobbyNotesBtn(hobbyId) {
  ensureHobbiesStateShape();
  var input = document.getElementById("hobby-notes-area-" + hobbyId);
  if (input) {
    hobbiesState.notes[hobbyId] = input.value;
  }
  saveHobbiesState();
  hobbiesState.saveFeedback[hobbyId] = "✔ Guardado (" + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + ")";
  renderHobbiesModule(document.getElementById('seccion-dinamica'));
}

function renderCompactPinRail(hobbyId) {
  var st = ensureHobbiesStateShape();
  var pinsMap = st.pins || {};
  var page = parseInt(st.pinPage[hobbyId], 10) || 1;
  var pageSize = 15;
  var startN = (page - 1) * pageSize + 1;
  var endN = Math.min(300, page * pageSize);
  var unlocked = countHobbyPins(hobbyId);

  var cards = "";
  for (var n = startN; n <= endN; n++) {
    var entry = getHobbyEntryByNum(hobbyId, n);
    var active = !!pinsMap[entry.pinKey];
    var merit = Math.min(PIN_MERIT_TARGET, getMeritCount(hobbyId, n));
    var isReady = !active && merit >= PIN_MERIT_TARGET;
    var cls = "hobby-pin-card" + (active ? " active" : (isReady ? " ready" : ""));
    var statusText = active ? "🏆 Ganado" : (merit + "/" + PIN_MERIT_TARGET + " prácticas");

    cards += '' +
      '<button type="button" class="' + cls + '" title="' + escHobbyText(entry.pinName + " · " + statusText) + '" onclick="toggleHobbyPin(\'' + escHobbyText(hobbyId) + '\', ' + n + ')">' +
        '<div class="hobby-pin-title">' + escHobbyText(entry.pinName) + '</div>' +
        '<div class="hobby-pin-meta">' +
          '<span>' + escHobbyText(statusText) + '</span>' +
          '<span>' + escHobbyText(entry.category) + '</span>' +
        '</div>' +
      '</button>';
  }

  return '' +
    '<div class="fpc-card" style="margin-bottom:0.85rem;">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.35rem;">' +
        '<span style="font-size:0.82rem; font-weight:700; color:var(--accent);">🏅 Carril de pines (' + unlocked + ' / 300 · 3 prácticas = pin automático)</span>' +
        '<div style="display:flex; align-items:center; gap:0.35rem;">' +
          '<button type="button" class="inv-btn-mini" ' + (page <= 1 ? 'disabled style="opacity:0.4;"' : '') + ' onclick="setHobbyPinPage(\'' + escHobbyText(hobbyId) + '\', ' + (page - 1) + ')">‹</button>' +
          '<span style="font-size:0.72rem; color:var(--text-muted);">#' + startN + '-' + endN + '</span>' +
          '<button type="button" class="inv-btn-mini" ' + (page >= 20 ? 'disabled style="opacity:0.4;"' : '') + ' onclick="setHobbyPinPage(\'' + escHobbyText(hobbyId) + '\', ' + (page + 1) + ')">›</button>' +
        '</div>' +
      '</div>' +
      '<div class="hobby-pin-rail">' + cards + '</div>' +
      (hobbiesState.meritFeedback
        ? '<div style="font-size:0.74rem; color:#fbbf24; margin-top:0.35rem;">' + escHobbyText(hobbiesState.meritFeedback) + '</div>'
        : '') +
    '</div>';
}

function renderHobbyPinsManagementTab(hobbyId) {
  var st = ensureHobbiesStateShape();
  var pinsMap = st.pins || {};
  var filterMode = st.pinFilterMode || "todos";
  var page = parseInt(st.pinPage[hobbyId], 10) || 1;
  var pageSize = 15;
  var startN = (page - 1) * pageSize + 1;
  var endN = Math.min(300, page * pageSize);

  var earnedList = [];
  var pendingList = [];
  for (var n = 1; n <= 300; n++) {
    var e = getHobbyEntryByNum(hobbyId, n);
    if (pinsMap[e.pinKey]) {
      earnedList.push(e);
    } else {
      pendingList.push(e);
    }
  }

  var rowsHtml = "";
  if (filterMode === "ganados") {
    if (earnedList.length === 0) {
      rowsHtml = '<p style="font-size:0.78rem; color:var(--text-muted);">Aún no tienes pines ganados aquí. Completa 3 prácticas en un reto o marca uno cuando quieras.</p>';
    } else {
      for (var i = 0; i < earnedList.length; i++) {
        var ep = earnedList[i];
        var mCount = Math.min(PIN_MERIT_TARGET, getMeritCount(hobbyId, ep.num));
        rowsHtml += '' +
          '<div class="hobby-pin-list-row">' +
            '<div>' +
              '<div style="font-size:0.8rem; font-weight:700; color:#fef08a;">🏆 ' + escHobbyText(ep.pinName) + '</div>' +
              '<div style="font-size:0.7rem; color:var(--text-muted);">Mérito: ' + mCount + '/' + PIN_MERIT_TARGET + ' · ' + escHobbyText(ep.category) + '</div>' +
            '</div>' +
            '<button type="button" class="btn-secondary" style="font-size:0.72rem;" onclick="toggleHobbyPin(\'' + escHobbyText(hobbyId) + '\', ' + ep.num + ')">Desmarcar</button>' +
          '</div>';
      }
    }
  } else if (filterMode === "pendientes") {
    var pendSlice = pendingList.slice(0, 20);
    for (var j = 0; j < pendSlice.length; j++) {
      var pp = pendSlice[j];
      var pmCount = Math.min(PIN_MERIT_TARGET, getMeritCount(hobbyId, pp.num));
      rowsHtml += '' +
        '<div class="hobby-pin-list-row">' +
          '<div>' +
            '<div style="font-size:0.8rem; font-weight:700;">' + escHobbyText(pp.pinName) + '</div>' +
            '<div style="font-size:0.7rem; color:var(--text-muted);">Progreso: ' + pmCount + '/' + PIN_MERIT_TARGET + ' prácticas</div>' +
          '</div>' +
          '<button type="button" class="btn-submit" style="font-size:0.72rem; padding:0.35rem 0.65rem;" onclick="toggleHobbyPin(\'' + escHobbyText(hobbyId) + '\', ' + pp.num + ')">Marcar ganado</button>' +
        '</div>';
    }
  } else {
    for (var k = startN; k <= endN; k++) {
      var allEntry = getHobbyEntryByNum(hobbyId, k);
      var isDone = !!pinsMap[allEntry.pinKey];
      var curM = Math.min(PIN_MERIT_TARGET, getMeritCount(hobbyId, k));
      rowsHtml += '' +
        '<div class="hobby-pin-list-row">' +
          '<div>' +
            '<div style="font-size:0.8rem; font-weight:700; color:' + (isDone ? '#fef08a' : 'var(--text-main)') + ';">' + (isDone ? '🏆 ' : '📌 ') + escHobbyText(allEntry.pinName) + '</div>' +
            '<div style="font-size:0.7rem; color:var(--text-muted);">' + (isDone ? 'Ganado' : ('Prácticas: ' + curM + '/' + PIN_MERIT_TARGET)) + '</div>' +
          '</div>' +
          '<button type="button" class="' + (isDone ? 'btn-secondary' : 'btn-submit') + '" style="font-size:0.72rem; padding:0.35rem 0.65rem;" onclick="toggleHobbyPin(\'' + escHobbyText(hobbyId) + '\', ' + k + ')">' + (isDone ? 'Desmarcar' : 'Marcar') + '</button>' +
        '</div>';
    }
  }

  return '' +
    '<div class="fpc-card" style="margin-bottom:0.85rem;">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap; margin-bottom:0.6rem;">' +
        '<div style="display:flex; gap:0.35rem; flex-wrap:wrap;">' +
          '<button type="button" class="btn-secondary" style="font-size:0.72rem; ' + (filterMode === 'todos' ? 'background:var(--accent); color:white; border-color:var(--accent);' : '') + '" onclick="setPinFilterMode(\'todos\')">Todos (#' + startN + '-' + endN + ')</button>' +
          '<button type="button" class="btn-secondary" style="font-size:0.72rem; ' + (filterMode === 'ganados' ? 'background:var(--accent); color:white; border-color:var(--accent);' : '') + '" onclick="setPinFilterMode(\'ganados\')">🏆 Ganados (' + earnedList.length + ')</button>' +
          '<button type="button" class="btn-secondary" style="font-size:0.72rem; ' + (filterMode === 'pendientes' ? 'background:var(--accent); color:white; border-color:var(--accent);' : '') + '" onclick="setPinFilterMode(\'pendientes\')">📌 Por marcar (' + pendingList.length + ')</button>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex; flex-direction:column; gap:0.45rem;">' + rowsHtml + '</div>' +
    '</div>';
}

function renderHobbyPracticeTab(hobbyId) {
  ensureHobbiesStateShape();
  var cfg = HOBBIES_CONFIG[hobbyId];
  var streakVal = parseInt(hobbiesState.streaks[hobbyId], 10) || 0;
  var pageSize = getActionsPerPage(hobbyId);
  var maxPages = Math.ceil(300 / pageSize);
  var actPage = Math.max(1, Math.min(maxPages, parseInt(hobbiesState.actionPage[hobbyId], 10) || 1));
  var startN = (actPage - 1) * pageSize + 1;
  var endN = Math.min(300, actPage * pageSize);

  var streakBox = '' +
    '<div class="fpc-card" style="margin-bottom:0.85rem;">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">' +
        '<div>' +
          '<div style="font-size:0.74rem; color:var(--text-muted);">' + escHobbyText(cfg.streakLabel) + '</div>' +
          '<div style="font-size:1.05rem; font-weight:700; color:var(--accent);">🔥 ' + streakVal + ' ' + (streakVal === 1 ? 'día' : 'días') + '</div>' +
        '</div>' +
        '<div style="display:flex; gap:0.35rem;">' +
          '<button type="button" class="btn-secondary" style="font-size:0.75rem;" onclick="adjustHobbyStreak(\'' + escHobbyText(hobbyId) + '\', -1)">− Día</button>' +
          '<button type="button" class="btn-submit" style="font-size:0.75rem; padding:0.42rem 0.8rem;" onclick="adjustHobbyStreak(\'' + escHobbyText(hobbyId) + '\', 1)">+ Sumar racha</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var actionTiles = "";
  for (var n = startN; n <= endN; n++) {
    var entry = getHobbyEntryByNum(hobbyId, n);
    var done = !!hobbiesState.checked[hobbyId + "::" + entry.actionId];
    var merit = Math.min(PIN_MERIT_TARGET, getMeritCount(hobbyId, n));
    var pinDone = !!hobbiesState.pins[entry.pinKey];

    actionTiles += '' +
      '<div class="hobby-action-tile">' +
        '<label style="display:flex; align-items:flex-start; gap:0.5rem; cursor:pointer;">' +
          '<input type="checkbox" class="task-checkbox" style="margin-top:0.15rem;" ' + (done ? 'checked' : '') + ' onchange="toggleHobbyCheckItem(\'' + escHobbyText(hobbyId) + '\', ' + n + ')">' +
          '<span style="font-size:0.8rem; font-weight:600; line-height:1.3; ' + (done ? 'text-decoration:line-through; opacity:0.65;' : '') + '">' + escHobbyText(entry.actionLabel) + '</span>' +
        '</label>' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.35rem; font-size:0.7rem; color:var(--text-muted); border-top:1px solid rgba(148,163,184,0.15); padding-top:0.35rem;">' +
          '<span>' + (pinDone ? '🏆 Pin ganado (' + merit + '/' + PIN_MERIT_TARGET + ')' : ('Mérito: ' + merit + '/' + PIN_MERIT_TARGET)) + '</span>' +
          (merit > 0
            ? '<button type="button" class="inv-btn-mini" title="Quitar 1 práctica de mérito" onclick="removeHobbyMerit(\'' + escHobbyText(hobbyId) + '\', ' + n + ')">− Quitar</button>'
            : '<span>0/' + PIN_MERIT_TARGET + '</span>') +
        '</div>' +
      '</div>';
  }

  var actionsCard = '' +
    '<div class="fpc-card" style="margin-bottom:0.85rem;">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.55rem;">' +
        '<h4 style="font-size:0.88rem; color:var(--accent); margin:0;">⚡ Acciones rápidas (' + PIN_MERIT_TARGET + ' prácticas = pin automático)</h4>' +
        '<div style="display:flex; align-items:center; gap:0.35rem;">' +
          '<button type="button" class="inv-btn-mini" ' + (actPage <= 1 ? 'disabled style="opacity:0.4;"' : '') + ' onclick="setHobbyActionPage(\'' + escHobbyText(hobbyId) + '\', ' + (actPage - 1) + ')">‹</button>' +
          '<span style="font-size:0.72rem; color:var(--text-muted);">#' + startN + '-' + endN + ' / 300</span>' +
          '<button type="button" class="inv-btn-mini" ' + (actPage >= maxPages ? 'disabled style="opacity:0.4;"' : '') + ' onclick="setHobbyActionPage(\'' + escHobbyText(hobbyId) + '\', ' + (actPage + 1) + ')">›</button>' +
        '</div>' +
      '</div>' +
      '<div class="hobby-actions-grid">' + actionTiles + '</div>' +
    '</div>';

  var interactiveToolCard = "";
  if (hobbyId === "italiano") {
    var ph = cfg.phrases[(parseInt(hobbiesState.phraseIdx, 10) || 0) % cfg.phrases.length];
    interactiveToolCard = '' +
      '<div class="fpc-card" style="margin-bottom:0.85rem;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; margin-bottom:0.45rem;">' +
          '<h4 style="font-size:0.88rem; color:var(--accent); margin:0;">💬 Frase de repaso con G</h4>' +
          '<button type="button" class="btn-secondary" style="font-size:0.72rem;" onclick="nextItalianPhrase()">Siguiente frase →</button>' +
        '</div>' +
        '<div style="font-size:0.95rem; font-weight:700; margin-bottom:0.2rem;">"' + escHobbyText(ph.it) + '"</div>' +
        '<div style="font-size:0.8rem; color:var(--text-muted); margin-bottom:0.3rem;">Traducción: ' + escHobbyText(ph.es) + '</div>' +
        '<div style="font-size:0.75rem; color:#34d399; margin-bottom:0.6rem;">💡 ' + escHobbyText(ph.tip) + '</div>' +
        '<button type="button" class="btn-submit" style="font-size:0.75rem; padding:0.42rem 0.8rem;" onclick="copyItalianPhraseToG()">📋 Copiar frase para practicar con G</button>' +
      '</div>';
  } else if (hobbyId === "programacion") {
    var ch = cfg.challenges[(parseInt(hobbiesState.challengeIdx, 10) || 0) % cfg.challenges.length];
    var curCode = hobbiesState.codeDrafts[ch.id] !== undefined ? hobbiesState.codeDrafts[ch.id] : ch.starterCode;
    interactiveToolCard = '' +
      '<div class="fpc-card" style="margin-bottom:0.85rem;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; margin-bottom:0.4rem;">' +
          '<h4 style="font-size:0.88rem; color:var(--accent); margin:0;">🧪 Taller Editable: ' + escHobbyText(ch.title) + '</h4>' +
          '<button type="button" class="btn-secondary" style="font-size:0.72rem;" onclick="nextChallenge()">Otro reto →</button>' +
        '</div>' +
        '<p style="font-size:0.78rem; color:var(--text-muted); margin-bottom:0.55rem;">' + escHobbyText(ch.prompt) + '</p>' +
        '<textarea id="prog-code-editor" class="post-input hobby-code-editor-large" rows="10" style="margin-bottom:0.6rem;">' + escHobbyText(curCode) + '</textarea>' +
        '<div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-bottom:0.45rem;">' +
          '<button type="button" class="btn-submit" style="font-size:0.74rem; padding:0.38rem 0.75rem;" onclick="evaluateCodeDraft(\'' + escHobbyText(ch.id) + '\')">▶ Comprobar y aprender del error</button>' +
          '<button type="button" class="btn-secondary" style="font-size:0.74rem;" onclick="resetCodeDraft(\'' + escHobbyText(ch.id) + '\')">Restaurar</button>' +
          '<button type="button" class="btn-secondary" style="font-size:0.74rem;" onclick="copyProgrammingDoubtToG()">📋 Enviar duda a G</button>' +
        '</div>' +
        (hobbiesState.codeFeedback
          ? '<div style="font-size:0.75rem; color:#34d399; background:rgba(16,185,129,0.1); border:1px solid rgba(16,185,129,0.3); padding:0.55rem; border-radius:8px;">' + escHobbyText(hobbiesState.codeFeedback) + '</div>'
          : '') +
      '</div>';
  } else if (hobbyId === "bricolaje") {
    var bIdea = cfg.ideas[(parseInt(hobbiesState.ideaIdx.bricolaje, 10) || 0) % cfg.ideas.length];
    interactiveToolCard = '' +
      '<div class="fpc-card" style="margin-bottom:0.85rem;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; margin-bottom:0.45rem;">' +
          '<h4 style="font-size:0.88rem; color:var(--accent); margin:0;">🧰 Apoyo Visual y Proyectos</h4>' +
          '<button type="button" class="btn-secondary" style="font-size:0.72rem;" onclick="cycleCreatorIdea(\'bricolaje\')">Otra idea →</button>' +
        '</div>' +
        '<div class="history-item-card">' +
          '<div style="font-size:0.8rem; font-weight:700; margin-bottom:0.2rem;">' + escHobbyText(bIdea.title) + '</div>' +
          '<div style="font-size:0.76rem; color:var(--text-muted); line-height:1.38;">' + escHobbyText(bIdea.detail) + '</div>' +
        '</div>' +
      '</div>';
  } else {
    var fTip = cfg.tips[(parseInt(hobbiesState.ideaIdx.fotografia, 10) || 0) % cfg.tips.length];
    interactiveToolCard = '' +
      '<div class="fpc-card" style="margin-bottom:0.85rem;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; margin-bottom:0.45rem;">' +
          '<h4 style="font-size:0.88rem; color:var(--accent); margin:0;">📸 Motor de Ideas Foto & IG Gratis</h4>' +
          '<button type="button" class="btn-secondary" style="font-size:0.72rem;" onclick="cycleCreatorIdea(\'fotografia\')">Siguiente idea →</button>' +
        '</div>' +
        '<div class="history-item-card">' +
          '<div style="font-size:0.82rem; font-weight:700; margin-bottom:0.2rem;">' + escHobbyText(fTip.title) + '</div>' +
          '<div style="font-size:0.76rem; color:var(--text-muted); line-height:1.38;">' + escHobbyText(fTip.detail) + '</div>' +
        '</div>' +
      '</div>';
  }

  return streakBox + actionsCard + interactiveToolCard;
}

function renderHobbyNotesCard(hobbyId) {
  ensureHobbiesStateShape();
  var noteVal = hobbiesState.notes[hobbyId] || "";
  var savedMsg = hobbiesState.saveFeedback[hobbyId] || "";

  return '' +
    '<div class="fpc-card" style="margin-bottom:0;">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.45rem; flex-wrap:wrap;">' +
        '<h4 style="font-size:0.88rem; color:var(--accent); margin:0;">📝 Mis notas y próximas ideas</h4>' +
        '<button type="button" class="btn-submit" style="font-size:0.75rem; padding:0.38rem 0.8rem;" onclick="saveHobbyNotesBtn(\'' + escHobbyText(hobbyId) + '\')">💾 Guardar</button>' +
      '</div>' +
      '<textarea id="hobby-notes-area-' + escHobbyText(hobbyId) + '" class="post-input" rows="3" placeholder="Anota aquí ideas, dudas, piezas, frases o planes y pulsa Guardar..." oninput="hobbiesState.notes[\'' + escHobbyText(hobbyId) + '\']=this.value;">' + escHobbyText(noteVal) + '</textarea>' +
      (savedMsg
        ? '<div style="font-size:0.74rem; color:#34d399; margin-top:0.35rem;">' + escHobbyText(savedMsg) + '</div>'
        : '') +
    '</div>';
}

function renderHobbyDetailView(hobbyId) {
  ensureHobbiesStateShape();
  ensureHobbyStyleTag();
  var cfg = HOBBIES_CONFIG[hobbyId];
  var unlockedPins = countHobbyPins(hobbyId);
  var subTab = hobbiesState.activeSubTab || "practica";

  return '' +
    '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.75rem; flex-wrap:wrap;">' +
      '<button type="button" class="btn-secondary" onclick="backToHobbiesHub()">← Todos los Hobbies</button>' +
      '<div style="display:flex; gap:0.35rem;">' +
        '<button type="button" class="btn-secondary" style="' + (subTab === 'practica' ? 'background:var(--accent); color:white; border-color:var(--accent);' : '') + '" onclick="setHobbySubTab(\'practica\')">⚡ Práctica</button>' +
        '<button type="button" class="btn-secondary" style="' + (subTab === 'pines' ? 'background:var(--accent); color:white; border-color:var(--accent);' : '') + '" onclick="setHobbySubTab(\'pines\')">🏅 Pines (' + unlockedPins + '/300)</button>' +
      '</div>' +
    '</div>' +

    '<div class="battle-header-card" style="margin-bottom:0.85rem;">' +
      '<h3 style="font-size:1.08rem; margin:0 0 0.25rem 0;">' + escHobbyText(cfg.icon) + ' ' + escHobbyText(cfg.title) + '</h3>' +
      '<p style="font-size:0.76rem; color:var(--text-muted); margin:0;">' + escHobbyText(cfg.tagline) + '</p>' +
    '</div>' +

    renderCompactPinRail(hobbyId) +

    (hobbiesState.copyFeedback
      ? '<div class="fpc-card" style="border-color:#10b981; background:rgba(16,185,129,0.12); padding:0.65rem 0.85rem; margin-bottom:0.85rem; font-size:0.78rem; color:#34d399;">' + escHobbyText(hobbiesState.copyFeedback) + '</div>'
      : '') +

    (subTab === 'pines' ? renderHobbyPinsManagementTab(hobbyId) : renderHobbyPracticeTab(hobbyId)) +
    renderHobbyNotesCard(hobbyId);
}

function renderHubCard(hobbyId) {
  ensureHobbiesStateShape();
  var cfg = HOBBIES_CONFIG[hobbyId];
  var pinsCount = countHobbyPins(hobbyId);
  var streak = parseInt(hobbiesState.streaks[hobbyId], 10) || 0;

  return '' +
    '<div class="fpc-card fpc-clickable" style="margin-bottom:0; display:flex; flex-direction:column; justify-content:space-between; gap:0.55rem;" onclick="openHobbyDetail(\'' + escHobbyText(hobbyId) + '\')">' +
      '<div>' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">' +
          '<h5 style="font-size:0.95rem; margin:0;">' + escHobbyText(cfg.icon) + ' ' + escHobbyText(cfg.title) + '</h5>' +
          '<span style="font-size:0.74rem; font-weight:700; color:var(--accent);">Explorar →</span>' +
        '</div>' +
        '<p style="font-size:0.76rem; color:var(--text-muted); margin-top:0.35rem; line-height:1.38;">' + escHobbyText(cfg.tagline) + '</p>' +
      '</div>' +
      '<div style="font-size:0.72rem; color:var(--text-muted); border-top:1px solid var(--border); padding-top:0.45rem; display:flex; justify-content:space-between;">' +
        '<span>🔥 Racha: ' + streak + '</span>' +
        '<span>🏅 Pines: ' + pinsCount + ' / 300</span>' +
      '</div>' +
    '</div>';
}

function renderHobbiesModule(container) {
  ensureHobbiesStateShape();
  ensureHobbyStyleTag();
  var host = container || document.getElementById('seccion-dinamica');
  if (!host) return;

  if (hobbiesState.activeHobbyId && HOBBIES_CONFIG[hobbiesState.activeHobbyId]) {
    host.innerHTML = renderHobbyDetailView(hobbiesState.activeHobbyId);
    return;
  }

  host.innerHTML = '' +
    '<div class="battle-header-card" style="margin-bottom:0.85rem;">' +
      '<h3 style="font-size:1.08rem; margin:0 0 0.25rem 0;">🎨 Hobbies y Aprendizaje</h3>' +
      '<p style="font-size:0.76rem; color:var(--text-muted); margin:0;">Sin bloqueos por oposición · 3 prácticas = pin automático · Carril horizontal y tarjetas limpias.</p>' +
    '</div>' +

    '<div class="fpc-card" style="margin-bottom:0.85rem;">' +
      '<h4 style="font-size:0.84rem; color:var(--accent); text-transform:uppercase; letter-spacing:0.04em; margin-bottom:0.65rem;">📘 Aprender</h4>' +
      '<div class="hobby-hub-grid">' +
        renderHubCard("italiano") +
        renderHubCard("programacion") +
      '</div>' +
    '</div>' +

    '<div class="fpc-card" style="margin-bottom:0;">' +
      '<h4 style="font-size:0.84rem; color:var(--accent); text-transform:uppercase; letter-spacing:0.04em; margin-bottom:0.65rem;">✨ Crear y Explorar</h4>' +
      '<div class="hobby-hub-grid">' +
        renderHubCard("bricolaje") +
        renderHubCard("fotografia") +
      '</div>' +
    '</div>';
}

window.renderHobbiesModule = renderHobbiesModule;
window.openHobbyDetail = openHobbyDetail;
window.backToHobbiesHub = backToHobbiesHub;
window.setHobbySubTab = setHobbySubTab;
window.setPinFilterMode = setPinFilterMode;
window.setHobbyActionPage = setHobbyActionPage;
window.toggleHobbyCheckItem = toggleHobbyCheckItem;
window.removeHobbyMerit = removeHobbyMerit;
window.adjustHobbyStreak = adjustHobbyStreak;
window.toggleHobbyPin = toggleHobbyPin;
window.setHobbyPinPage = setHobbyPinPage;
window.nextItalianPhrase = nextItalianPhrase;
window.nextChallenge = nextChallenge;
window.evaluateCodeDraft = evaluateCodeDraft;
window.resetCodeDraft = resetCodeDraft;
window.cycleCreatorIdea = cycleCreatorIdea;
window.copyItalianPhraseToG = copyItalianPhraseToG;
window.copyProgrammingDoubtToG = copyProgrammingDoubtToG;
window.saveHobbyNotesBtn = saveHobbyNotesBtn;