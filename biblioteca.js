/* BIBLIOTECA MÁGICA MODULE */
var STORAGE_KEY_BIBLIO_BOOKS = "fpc_biblio_books_v2";
var STORAGE_KEY_BIBLIO_NOVEL = "fpc_biblio_novel_v2";
var STORAGE_KEY_BIBLIO_ART = "fpc_biblio_art_v2";
var STORAGE_KEY_BIBLIO_MUSIC = "fpc_biblio_music_v2";
var STORAGE_KEY_BIBLIO_CHISPA = "fpc_biblio_chispa_v2";
var STORAGE_KEY_BIBLIO_PINS = "fpc_biblio_unlocked_pins_v2";

var PINS_PER_SECTION = 200;
var activeBiblioTab = "libros";
var pinFeedbackMessage = "";
var pinSearchQuery = "";
var vocalTechIdx = 0;
var vocalPlayIdx = 0;
var expandedSongId = null;
var editingSongId = null;

var LOCAL_BOOK_FALLBACKS = [
  { title: "Caperucita Roja", author: "Hermanos Grimm / Charles Perrault", genre: "Cuento Clásico", cover: "" },
  { title: "Las aventuras de Pinocho", author: "Carlo Collodi", genre: "Cuento Clásico", cover: "" },
  { title: "Harry Potter y la piedra filosofal", author: "J. K. Rowling", genre: "Fantasía", cover: "" },
  { title: "Harry Potter y la cámara secreta", author: "J. K. Rowling", genre: "Fantasía", cover: "" },
  { title: "Harry Potter y el prisionero de Azkaban", author: "J. K. Rowling", genre: "Fantasía", cover: "" },
  { title: "El Nombre del Viento", author: "Patrick Rothfuss", genre: "Fantasía", cover: "" },
  { title: "Cazadores de Sombras: Ciudad de Hueso", author: "Cassandra Clare", genre: "Fantasía Urbana", cover: "" },
  { title: "El Imperio Final", author: "Brandon Sanderson", genre: "Fantasía", cover: "" }
];

function normalizeSearchText(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* --- 200 PINS GENERATOR PER SECTION --- */
function generateCategoryPins(prefix, titlePrefix, icon, verbs, count) {
  var list = [];
  var rarities = [
    { label: "Común 🌿", color: "#34d399" },
    { label: "Raro 🍂", color: "#fbbf24" },
    { label: "Épico 🔮", color: "#c084fc" },
    { label: "Mítico ✨", color: "#f472b6" }
  ];
  for (var i = 1; i <= count; i++) {
    var verb = verbs[(i - 1) % verbs.length];
    var rIdx = i <= 10 ? 0 : (i <= 50 ? 1 : (i <= 120 ? 2 : 3));
    var rarity = rarities[rIdx];
    list.push({
      id: prefix + "_" + i,
      num: i,
      title: "Pin #" + i + " · " + verb,
      icon: icon,
      desc: titlePrefix + " nivel " + i + " (" + verb + "). Toca para marcar o desmarcar.",
      rarity: rarity.label,
      color: rarity.color,
      reqVal: i
    });
  }
  return list;
}

var PINS_LIBROS = generateCategoryPins("pin_lib", "Leyenda de Lectura", "📚", [
  "Primeros pasos en el refugio", "Páginas al anochecer", "Superaste las 14 páginas seguidas",
  "Descubridor de tomos feéricos", "Lomo crujiente y té caliente", "Maratón entre hojas",
  "Devorador de capítulos", "Paso de gigante en la estantería"
], PINS_PER_SECTION);

var PINS_NOVELA = generateCategoryPins("pin_nov", "Escriba del Duende", "✍️", [
  "Tinta en los dedos", "¡Bloqueo superado con estilo!", "Folio en blanco vencido",
  "Capítulo maldito cerrado", "Diálogo fluido y certero", "Transición perfecta",
  "Giro de guion inesperado", "Noche de desvelo y borrador"
], PINS_PER_SECTION);

var PINS_ARTE = generateCategoryPins("pin_art", "Trazo Mágico", "🎨", [
  "Manchas de tinta y gloria", "Boceto rescatado del baúl", "Trilogía de color viva",
  "Línea firme y libre", "Pincelada feérica", "Luz y sombra en equilibrio",
  "Galería en expansión", "Maestra de la textura"
], PINS_PER_SECTION);

var PINS_MUSICA = generateCategoryPins("pin_mus", "Voz & Acordes", "🎶", [
  "Voz de duende desatada", "Racha de acordes al viento", "Cancionero vivo ampliado",
  "Afinación libre sin ligaduras", "En bucle mágico", "Matiz de susurro y misterio",
  "Escala dominada", "Ritmo en el alma"
], PINS_PER_SECTION);

var PINS_CHISPA = generateCategoryPins("pin_chi", "Cazador de Relámpagos", "⚡", [
  "Primera chispa cazada", "Ocurrencia al vuelo", "Cazador de sombras e ideas",
  "Racha de ocurrencias raras", "Tormenta de chispas", "Idea rescatada del olvido",
  "Pensamiento relámpago", "Genialidad sin filtro"
], PINS_PER_SECTION);

/* --- 100+ VOCAL TECHNIQUES & PLAYFUL PROMPTS --- */
function buildVocalTechniquesList() {
  var bases = [
    { name: "Respiración diafragmática", detail: "Inhala suave expandiendo costillas y abdomen, suelta el aire de forma pareja." },
    { name: "Sirenas con M o R", detail: "Desliza la voz de grave a agudo sin forzar ni cortar el flujo de aire." },
    { name: "Relajación de mandíbula", detail: "Bostezo suave y masaje circular bajo los pómulos para liberar tensión." },
    { name: "Apoyo de aire constante", detail: "Sostén una vocal cómoda manteniendo el pecho relajado y sin empujar." },
    { name: "Articulación clara de consonantes", detail: "Marca con limpieza letras iniciales y finales para ganar presencia." },
    { name: "Escala suave en staccato", detail: "Pequeños pulsos ligeros y limpios sobre una vocal abierta sin apretar." },
    { name: "Tránsito de pecho a cabeza", detail: "Suaviza el volumen al subir para que el cambio de registro sea fluido." },
    { name: "Postura abierta y cuello libre", detail: "Hombros sueltos, esternón ligeramente elevado y mirada al frente." }
  ];
  var modifiers = [
    "Hazlo durante 1 minuto con calma.",
    "Combínalo con 20 segundos de pausa y agua.",
    "Mantén el volumen cómodo, sin forzar.",
    "Repítelo 3 veces buscando fluidez.",
    "Céntrate en notar dónde hay tensión y soltarla.",
    "Hazlo con una postura suelta y natural.",
    "Prioriza la comodidad antes que la potencia.",
    "Termina con una exhalación larga y tranquila.",
    "Hazlo despacio, escuchando cómo suena.",
    "Úsalo como toma de contacto antes de cantar.",
    "Prueba a hacerlo de pie con el peso repartido.",
    "Hazlo con sonrisa suave para relajar el rostro.",
    "Mantén la mandíbula floja durante todo el ejercicio."
  ];
  var list = [];
  for (var m = 0; m < modifiers.length; m++) {
    for (var b = 0; b < bases.length; b++) {
      list.push("<strong>" + bases[b].name + ":</strong> " + bases[b].detail + " " + modifiers[m]);
    }
  }
  return list;
}

function buildVocalPlaysList() {
  var textures = [
    "susurro rasgado",
    "tono misterioso de bosque",
    "aire teatral",
    "voz grave y pausada",
    "ritmo juguetón y quebrado",
    "estilo íntimo de confesión",
    "energía traviesa de duende",
    "cadencia lenta e hipnótica",
    "impulso directo y sin adornos",
    "matiz dulce y cercano"
  ];
  var actions = [
    "Canta el estribillo con {tex} sin buscar perfección.",
    "Prueba a decir la letra como si contaras un secreto con {tex}.",
    "Improvisa una melodía corta sobre dos acordes con {tex}.",
    "Juega con las pausas y los silencios usando {tex}.",
    "Cambia el tempo de un verso y llévalo hacia {tex}.",
    "Repite una frase clave probando {tex} hasta que te divierta.",
    "Haz una versión experimental de la estrofa con {tex}.",
    "Inventa un tarareo libre jugando con {tex}.",
    "Cambia el acento o la intención emocional con {tex}.",
    "Suelta una frase improvisada y dale {tex}."
  ];
  var list = [];
  for (var t = 0; t < textures.length; t++) {
    for (var a = 0; a < actions.length; a++) {
      list.push(actions[a].replace("{tex}", textures[t]));
    }
  }
  return list;
}

var VOCAL_TECHNIQUES = buildVocalTechniquesList();
var VOCAL_PLAYS = buildVocalPlaysList();

function loadUnlockedPins() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_BIBLIO_PINS);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { pin_lib_1: true, pin_nov_1: true, pin_art_1: true, pin_mus_1: true, pin_chi_1: true };
}

var unlockedPins = loadUnlockedPins();

function saveUnlockedPins() {
  try {
    localStorage.setItem(STORAGE_KEY_BIBLIO_PINS, JSON.stringify(unlockedPins));
  } catch (e) {}
}

function togglePinById(pinId) {
  if (!pinId) return;
  if (unlockedPins[pinId]) {
    delete unlockedPins[pinId];
    pinFeedbackMessage = "↩️ Pin desmarcado.";
  } else {
    unlockedPins[pinId] = true;
    pinFeedbackMessage = "✨ ¡Pin marcado como conseguido!";
  }
  saveUnlockedPins();
  renderBiblioSubcontent();
}

function togglePinByNumber(prefix, inputId) {
  var inp = document.getElementById(inputId);
  if (!inp) return;
  var num = parseInt(inp.value, 10);
  if (isNaN(num) || num < 1 || num > PINS_PER_SECTION) {
    pinFeedbackMessage = "⚠️ Escribe un número de pin válido entre 1 y " + PINS_PER_SECTION + ".";
    renderBiblioSubcontent();
    return;
  }
  togglePinById(prefix + "_" + num);
}

function updatePinSearch(val) {
  pinSearchQuery = (val || "").toLowerCase().trim();
  renderBiblioSubcontent();
}

/* --- DATA LOADERS & SAVERS --- */
function loadBiblioBooks() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_BIBLIO_BOOKS);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return [
    {
      id: "b1",
      title: "El Nombre del Viento",
      author: "Patrick Rothfuss",
      status: "leyendo",
      genre: "Fantasía",
      cover: "https://books.google.com/books/content?id=wd23S3v-I30C&printsec=frontcover&img=1&zoom=1&source=gbs_api",
      notes: "Capítulo 12. Me apasiona el estilo lírico."
    },
    {
      id: "b2",
      title: "Cazadores de Sombras: Ciudad de Hueso",
      author: "Cassandra Clare",
      status: "leido",
      genre: "Fantasía Urbana",
      cover: "https://books.google.com/books/content?id=9eA0x2H1Mv0C&printsec=frontcover&img=1&zoom=1&source=gbs_api",
      notes: "¡Releído! Clásico indispensable."
    },
    {
      id: "b3",
      title: "El Imperio Final",
      author: "Brandon Sanderson",
      status: "pendiente",
      genre: "Fantasía",
      cover: "",
      notes: "Recomendación para empezar nacidos de la bruma."
    }
  ];
}

function loadBiblioNovel() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_BIBLIO_NOVEL);
    if (raw) {
      var parsed = JSON.parse(raw);
      var logs = Array.isArray(parsed.blockLogs) ? parsed.blockLogs.slice() : [];
      if (logs.length === 0 && parsed.blockLog && String(parsed.blockLog).trim()) {
        logs.push({
          id: "nlog_leg_" + Date.now(),
          date: new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit" }),
          text: String(parsed.blockLog).trim()
        });
      }
      var cnt = (typeof parsed.blockCount === "number" && !isNaN(parsed.blockCount))
        ? Math.max(0, parsed.blockCount)
        : 0;
      return {
        driveUrl: parsed.driveUrl || "https://docs.google.com/",
        title: parsed.title || "Mi Novela de Fantasía & Duendes",
        progressNotes: parsed.progressNotes || "",
        blockCount: cnt,
        blockLogs: logs
      };
    }
  } catch (e) {}
  return {
    driveUrl: "https://docs.google.com/",
    title: "Mi Novela de Fantasía & Duendes",
    progressNotes: "Avanzando en el Capítulo 4. La protagonista descubre la puerta oculta.",
    blockCount: 0,
    blockLogs: []
  };
}

function loadBiblioArt() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_BIBLIO_ART);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return [
    { id: "a1", title: "Boceto del Refugio de Otoño", technique: "Acuarela & Tinta", image: "", date: "28/11/2026", notes: "Luces cálidas en la ventana." }
  ];
}

function loadBiblioMusic() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_BIBLIO_MUSIC);
    if (raw) {
      var arr = JSON.parse(raw);
      return arr.map(function(item) {
        return {
          id: item.id || ("m_" + Math.random()),
          title: item.title || "Sin título",
          artist: item.artist || "Desconocido",
          key: item.key || "Tonalidad estándar",
          chords: item.chords || "-",
          notes: item.notes || "",
          fullLyrics: item.fullLyrics || ""
        };
      });
    }
  } catch (e) {}
  return [
    {
      id: "m1",
      title: "Hallelujah / Aleluya",
      artist: "Elena Rose / Leonard Cohen",
      key: "Sol Mayor (G)",
      chords: "G - Em - G - Em - C - D - G - D",
      notes: "Cantar con matiz rasgado y suave respiración en el verso 2.",
      fullLyrics: ""
    },
    {
      id: "m2",
      title: "Rojo",
      artist: "J Balvin",
      key: "Do Menor (Cm)",
      chords: "Cm - Ab - Eb - Bb",
      notes: "Trabajar tempo fluido y entonación de pecho.",
      fullLyrics: ""
    }
  ];
}

function loadBiblioChispa() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_BIBLIO_CHISPA);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return [
    { id: "c1", date: "29/11", text: "Un farolillo que solo se enciende cuando alguien canta en susurro cerca." }
  ];
}

var biblioBooks = loadBiblioBooks();
var biblioNovel = loadBiblioNovel();
var biblioArt = loadBiblioArt();
var biblioMusic = loadBiblioMusic();
var biblioChispa = loadBiblioChispa();

function saveBiblioData() {
  try {
    localStorage.setItem(STORAGE_KEY_BIBLIO_BOOKS, JSON.stringify(biblioBooks));
    localStorage.setItem(STORAGE_KEY_BIBLIO_NOVEL, JSON.stringify(biblioNovel));
    localStorage.setItem(STORAGE_KEY_BIBLIO_ART, JSON.stringify(biblioArt));
    localStorage.setItem(STORAGE_KEY_BIBLIO_MUSIC, JSON.stringify(biblioMusic));
    localStorage.setItem(STORAGE_KEY_BIBLIO_CHISPA, JSON.stringify(biblioChispa));
  } catch (e) {}
}

/* --- MAIN RENDERER --- */
function renderBibliotecaModule(container) {
  if (!container) return;

  var html = "" +
    "<div class=\"battle-header-card\" style=\"background: linear-gradient(135deg, rgba(20,83,45,0.85) 0%, rgba(120,53,15,0.85) 100%); border:1px solid #34d399; text-align:center;\">" +
      "<h3 style=\"font-size:1.15rem; margin-bottom:0.2rem; color:#fef08a;\">🌲 Biblioteca Mágica de Clara 🍂</h3>" +
      "<p style=\"font-size:0.75rem; color:#d1fae5;\">Refugio de lectura, escritura feérica, arte, música y chispas al vuelo.</p>" +
    "</div>" +

    "<div class=\"location-toggle-bar\" style=\"margin-bottom:0.85rem;\">" +
      "<button class=\"loc-btn " + (activeBiblioTab === "libros" ? "active" : "") + "\" onclick=\"switchBiblioTab('libros')\">📚 Libros</button>" +
      "<button class=\"loc-btn " + (activeBiblioTab === "novela" ? "active" : "") + "\" onclick=\"switchBiblioTab('novela')\">✍️ Novela</button>" +
      "<button class=\"loc-btn " + (activeBiblioTab === "arte" ? "active" : "") + "\" onclick=\"switchBiblioTab('arte')\">🎨 Arte</button>" +
      "<button class=\"loc-btn " + (activeBiblioTab === "musica" ? "active" : "") + "\" onclick=\"switchBiblioTab('musica')\">🎶 Música</button>" +
      "<button class=\"loc-btn " + (activeBiblioTab === "chispa" ? "active" : "") + "\" onclick=\"switchBiblioTab('chispa')\">⚡ Chispa</button>" +
    "</div>" +

    "<div id=\"biblio-subcontent\"></div>";

  container.innerHTML = html;
  renderBiblioSubcontent();
}

function switchBiblioTab(tab) {
  activeBiblioTab = tab;
  pinFeedbackMessage = "";
  pinSearchQuery = "";
  renderBibliotecaModule(document.getElementById("seccion-dinamica"));
}

function renderBiblioSubcontent() {
  var sub = document.getElementById("biblio-subcontent");
  if (!sub) return;

  if (activeBiblioTab === "libros") renderSubLibros(sub);
  else if (activeBiblioTab === "novela") renderSubNovela(sub);
  else if (activeBiblioTab === "arte") renderSubArte(sub);
  else if (activeBiblioTab === "musica") renderSubMusica(sub);
  else if (activeBiblioTab === "chispa") renderSubChispa(sub);
}

/* --- 1. SUB-MODULE: LIBROS --- */
function renderSubLibros(container) {
  var currentReading = biblioBooks.filter(function(b) { return b.status === "leyendo"; });
  var pending = biblioBooks.filter(function(b) { return b.status === "pendiente"; });
  var finished = biblioBooks.filter(function(b) { return b.status === "leido"; });

  var html = "" +
    renderPinsBlock("Libros", "pin_lib", "claim-pin-num-libros", PINS_LIBROS) +

    "<div style=\"background: linear-gradient(180deg, #14532d 0%, #064e3b 50%, #78350f 100%); border:2px solid #fbbf24; border-radius:12px; padding:1rem; margin-bottom:1rem; box-shadow:0 4px 15px rgba(0,0,0,0.5);\">" +
      "<h4 style=\"color:#fef08a; font-size:1rem; margin-bottom:0.6rem; display:flex; align-items:center; gap:0.4rem;\">📜 Estantería Mágica de Duendes</h4>" +

      "<div style=\"margin-bottom:0.85rem;\">" +
        "<div style=\"font-size:0.78rem; font-weight:700; color:#34d399; margin-bottom:0.4rem;\">📖 Leyendo Ahora</div>" +
        renderBooksShelfRow(currentReading) +
      "</div>" +

      "<div style=\"margin-bottom:0.85rem;\">" +
        "<div style=\"font-size:0.78rem; font-weight:700; color:#fbbf24; margin-bottom:0.4rem;\">⏳ Pendientes / Por Leer</div>" +
        renderBooksShelfRow(pending) +
      "</div>" +

      "<div>" +
        "<div style=\"font-size:0.78rem; font-weight:700; color:#c084fc; margin-bottom:0.4rem;\">🏆 Leídos</div>" +
        renderBooksShelfRow(finished) +
      "</div>" +
    "</div>" +

    "<div class=\"card\" style=\"border-color:#fbbf24; background:rgba(251,191,36,0.08); margin-bottom:1rem;\">" +
      "<h4 style=\"color:#fbbf24; font-size:0.88rem; margin-bottom:0.3rem;\">💡 Sugerencia de Lectura para Clara</h4>" +
      "<p style=\"font-size:0.78rem; color:var(--text-main); line-height:1.4;\">" +
        (currentReading.length > 0
          ? "Como estás leyendo <strong>" + escapeAttr(currentReading[0].title) + "</strong> (" + escapeAttr(currentReading[0].genre || "Fantasía") + "), te sugerimos preparar a continuación un tomo de alta magia o tu pendiente aventurero."
          : "¡No tienes ningún libro marcado como 'Leyendo'! Elige uno de tus pendientes de la estantería para encender la linterna de duende.") +
      "</p>" +
    "</div>" +

    "<div class=\"card\">" +
      "<h4>➕ Añadir / Buscar Libro en Internet</h4>" +
      "<div style=\"display:flex; flex-direction:column; gap:0.45rem; margin-top:0.5rem;\">" +
        "<div style=\"display:flex; gap:0.4rem;\">" +
          "<input type=\"text\" id=\"book-search-input\" class=\"profile-input\" style=\"flex:1;\" placeholder=\"Buscar en Google Books y OpenLibrary (título, saga o autor)...\">" +
          "<button class=\"btn-submit\" style=\"font-size:0.78rem; padding:0.45rem;\" onclick=\"searchGoogleBooks()\">🔍 Buscar</button>" +
        "</div>" +
        "<div id=\"google-books-results\" style=\"display:none; flex-direction:column; gap:0.3rem; max-height:200px; overflow-y:auto; background:rgba(0,0,0,0.4); padding:0.4rem; border-radius:6px;\"></div>" +

        "<input type=\"text\" id=\"book-add-title\" class=\"profile-input\" placeholder=\"Título del libro\">" +
        "<input type=\"text\" id=\"book-add-author\" class=\"profile-input\" placeholder=\"Autor / Autora\">" +
        "<div style=\"display:flex; gap:0.4rem;\">" +
          "<input type=\"text\" id=\"book-add-genre\" class=\"profile-input\" style=\"flex:1;\" placeholder=\"Género (Ej: Fantasía)\">" +
          "<select id=\"book-add-status\" class=\"mini-select\" style=\"flex:1;\">" +
            "<option value=\"leyendo\">📖 Leyendo</option>" +
            "<option value=\"pendiente\">⏳ Pendiente</option>" +
            "<option value=\"leido\">🏆 Leído</option>" +
          "</select>" +
        "</div>" +
        "<input type=\"text\" id=\"book-add-cover\" class=\"profile-input\" placeholder=\"URL de foto de portada (opcional)\">" +
        "<input type=\"text\" id=\"book-add-notes\" class=\"profile-input\" placeholder=\"Notas / Impresiones rápidas\">" +
        "<button class=\"btn-submit\" style=\"margin-top:0.2rem; font-size:0.82rem;\" onclick=\"saveNewBook()\">Guardar en la Estantería</button>" +
      "</div>" +
    "</div>";

  container.innerHTML = html;
}

function renderBooksShelfRow(books) {
  if (books.length === 0) {
    return "<div style=\"font-size:0.72rem; color:var(--text-muted); font-style:italic;\">Ningún libro en esta balda.</div>";
  }

  var html = "<div style=\"display:flex; gap:0.6rem; overflow-x:auto; padding-bottom:0.4rem;\">";
  for (var i = 0; i < books.length; i++) {
    var b = books[i];
    var coverSrc = b.cover || "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=150&q=80";
    html += "" +
      "<div style=\"min-width:110px; max-width:110px; background:rgba(0,0,0,0.4); border:1px solid rgba(255,255,255,0.15); border-radius:8px; padding:0.45rem; display:flex; flex-direction:column; justify-content:space-between; text-align:center;\">" +
        "<div>" +
          "<img src=\"" + escapeAttr(coverSrc) + "\" style=\"width:100%; height:120px; object-fit:cover; border-radius:4px; margin-bottom:0.3rem;\">" +
          "<div style=\"font-size:0.75rem; font-weight:700; color:#fef08a; line-height:1.2; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;\">" + escapeAttr(b.title) + "</div>" +
          "<div style=\"font-size:0.65rem; color:var(--text-muted); margin-top:0.15rem;\">" + escapeAttr(b.author) + "</div>" +
        "</div>" +
        "<div style=\"margin-top:0.4rem; display:flex; justify-content:center; gap:0.2rem;\">" +
          "<button class=\"inv-btn-mini\" style=\"font-size:0.65rem; padding:1px 4px;\" onclick=\"toggleBookStatus('" + b.id + "')\">🔄</button>" +
          "<button class=\"inv-btn-mini\" style=\"font-size:0.65rem; padding:1px 4px; color:#ef4444;\" onclick=\"deleteBook('" + b.id + "')\">🗑️</button>" +
        "</div>" +
      "</div>";
  }
  html += "</div>";
  return html;
}

function renderBookSuggestionsList(resBox, items, notePrefix) {
  if (!items || items.length === 0) {
    resBox.innerHTML = "<div style=\"font-size:0.75rem; color:var(--text-muted);\">No se encontraron coincidencias. Puedes rellenar los campos a mano.</div>";
    return;
  }
  var html = "";
  if (notePrefix) {
    html += "<div style=\"font-size:0.68rem; color:#fbbf24; margin-bottom:0.2rem;\">" + escapeAttr(notePrefix) + "</div>";
  }
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    html += "" +
      "<div style=\"font-size:0.72rem; padding:0.35rem 0.45rem; background:rgba(255,255,255,0.08); border-radius:4px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:0.4rem;\" onclick=\"selectGoogleBook('" + escapeAttr(it.title) + "', '" + escapeAttr(it.author) + "', '" + escapeAttr(it.genre) + "', '" + escapeAttr(it.cover) + "')\">" +
        "<span><strong>" + escapeAttr(it.title) + "</strong> — " + escapeAttr(it.author) + "</span>" +
        "<span style=\"color:#34d399; font-weight:700; white-space:nowrap;\">Elegir ➔</span>" +
      "</div>";
  }
  resBox.innerHTML = html;
}

function getLocalFallbackBooks(q) {
  var normQ = normalizeSearchText(q);
  if (!normQ) return [];
  var words = normQ.split(" ").filter(function(w) { return w.length >= 2; });
  return LOCAL_BOOK_FALLBACKS.filter(function(b) {
    var hay = normalizeSearchText(b.title + " " + b.author + " " + b.genre);
    if (hay.indexOf(normQ) !== -1) return true;
    for (var i = 0; i < words.length; i++) {
      if (hay.indexOf(words[i]) !== -1) return true;
    }
    return false;
  });
}

function mergeUniqueBookResults(lists) {
  var seen = {};
  var merged = [];
  for (var l = 0; l < lists.length; l++) {
    var arr = lists[l] || [];
    for (var i = 0; i < arr.length; i++) {
      var item = arr[i];
      var key = normalizeSearchText(item.title) + "|" + normalizeSearchText(item.author);
      if (!seen[key] && item.title) {
        seen[key] = true;
        merged.push(item);
      }
      if (merged.length >= 12) return merged;
    }
  }
  return merged;
}

function fetchGoogleBooksQuery(queryText) {
  var url = "https://www.googleapis.com/books/v1/volumes?q=" + encodeURIComponent(queryText) + "&maxResults=8";
  return fetch(url)
    .then(function(r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function(data) {
      var mapped = [];
      if (data && Array.isArray(data.items)) {
        for (var i = 0; i < data.items.length; i++) {
          var info = data.items[i].volumeInfo || {};
          var title = info.title || "Sin título";
          var authors = (info.authors && info.authors.length > 0) ? info.authors.join(", ") : "Autor desconocido";
          var cover = (info.imageLinks && (info.imageLinks.thumbnail || info.imageLinks.smallThumbnail)) || "";
          cover = cover.replace(/^http:\/\//i, "https://");
          var categories = (info.categories && info.categories.length > 0) ? info.categories[0] : "Fantasía";
          mapped.push({ title: title, author: authors, genre: categories, cover: cover });
        }
      }
      return mapped;
    })
    .catch(function() { return []; });
}

function fetchOpenLibraryQuery(queryText) {
  var url = "https://openlibrary.org/search.json?q=" + encodeURIComponent(queryText) + "&limit=8";
  return fetch(url)
    .then(function(r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function(data) {
      var mapped = [];
      if (data && Array.isArray(data.docs)) {
        for (var i = 0; i < data.docs.length; i++) {
          var doc = data.docs[i] || {};
          var title = doc.title || "";
          if (!title) continue;
          var authors = (Array.isArray(doc.author_name) && doc.author_name.length > 0)
            ? doc.author_name.slice(0, 2).join(", ")
            : "Autor desconocido";
          var cover = doc.cover_i
            ? ("https://covers.openlibrary.org/b/id/" + doc.cover_i + "-M.jpg")
            : "";
          var genre = (Array.isArray(doc.subject) && doc.subject.length > 0)
            ? doc.subject[0]
            : "Fantasía";
          mapped.push({ title: title, author: authors, genre: genre, cover: cover });
        }
      }
      return mapped;
    })
    .catch(function() { return []; });
}

function searchGoogleBooks() {
  var qEl = document.getElementById("book-search-input");
  var resBox = document.getElementById("google-books-results");
  if (!qEl || !resBox) return;
  var q = qEl.value.trim();
  if (!q) return;

  resBox.style.display = "flex";
  resBox.innerHTML = "<div style=\"font-size:0.75rem; color:var(--text-muted);\">Buscando en Google Books y OpenLibrary...</div>";

  var normClean = normalizeSearchText(q);
  var primaryQuery = (normClean && normClean !== q.toLowerCase()) ? normClean : q;

  Promise.all([
    fetchGoogleBooksQuery(q),
    primaryQuery !== q ? fetchGoogleBooksQuery(primaryQuery) : Promise.resolve([]),
    fetchOpenLibraryQuery(q),
    primaryQuery !== q ? fetchOpenLibraryQuery(primaryQuery) : Promise.resolve([])
  ]).then(function(results) {
    var combined = mergeUniqueBookResults(results);
    if (combined.length > 0) {
      renderBookSuggestionsList(resBox, combined, "Resultados en internet (Google Books + OpenLibrary):");
      return;
    }

    var localMatches = getLocalFallbackBooks(q);
    if (localMatches.length > 0) {
      renderBookSuggestionsList(resBox, localMatches, "Sin resultados externos · Sugerencias locales:");
    } else {
      resBox.innerHTML = "<div style=\"font-size:0.75rem; color:#f87171;\">No se encontraron libros en internet ni en el respaldo local. Puedes rellenar los campos a mano.</div>";
    }
  });
}

function selectGoogleBook(title, author, genre, cover) {
  document.getElementById("book-add-title").value = title;
  document.getElementById("book-add-author").value = author;
  document.getElementById("book-add-genre").value = genre;
  document.getElementById("book-add-cover").value = cover;
  document.getElementById("google-books-results").style.display = "none";
}

function saveNewBook() {
  var t = document.getElementById("book-add-title").value.trim();
  if (!t) return;

  biblioBooks.unshift({
    id: "b_" + Date.now(),
    title: t,
    author: document.getElementById("book-add-author").value.trim() || "Anónimo",
    genre: document.getElementById("book-add-genre").value.trim() || "Fantasía",
    status: document.getElementById("book-add-status").value,
    cover: document.getElementById("book-add-cover").value.trim(),
    notes: document.getElementById("book-add-notes").value.trim()
  });

  if (!unlockedPins["pin_lib_2"]) {
    unlockedPins["pin_lib_2"] = true;
    saveUnlockedPins();
  }
  saveBiblioData();
  renderBiblioSubcontent();
}

function toggleBookStatus(id) {
  for (var i = 0; i < biblioBooks.length; i++) {
    if (biblioBooks[i].id === id) {
      if (biblioBooks[i].status === "leyendo") biblioBooks[i].status = "leido";
      else if (biblioBooks[i].status === "leido") biblioBooks[i].status = "pendiente";
      else biblioBooks[i].status = "leyendo";
      break;
    }
  }
  saveBiblioData();
  renderBiblioSubcontent();
}

function deleteBook(id) {
  biblioBooks = biblioBooks.filter(function(b) { return b.id !== id; });
  saveBiblioData();
  renderBiblioSubcontent();
}

/* --- 2. SUB-MODULE: NOVELA --- */
function renderSubNovela(container) {
  var logs = Array.isArray(biblioNovel.blockLogs) ? biblioNovel.blockLogs : [];
  var logsHtml = "";

  for (var i = 0; i < logs.length; i++) {
    var item = logs[i];
    logsHtml += "" +
      "<div style=\"background:rgba(0,0,0,0.28); border:1px solid var(--border); border-radius:6px; padding:0.5rem 0.6rem; display:flex; justify-content:space-between; align-items:flex-start; gap:0.5rem;\">" +
        "<div style=\"font-size:0.78rem; color:var(--text-main); line-height:1.35;\">" +
          "<span style=\"font-size:0.68rem; color:#fbbf24; font-weight:700; margin-right:0.35rem;\">" + escapeAttr(item.date || "") + "</span>" +
          "<span>" + escapeAttr(item.text) + "</span>" +
        "</div>" +
        "<button class=\"inv-btn-mini\" style=\"font-size:0.68rem; color:#f87171;\" onclick=\"deleteNovelBlockLog('" + escapeAttr(item.id) + "')\">Borrar</button>" +
      "</div>";
  }

  var html = "" +
    renderPinsBlock("Novela & Escritura", "pin_nov", "claim-pin-num-novela", PINS_NOVELA) +

    "<div class=\"card\" style=\"border-color:#ec4899; margin-bottom:1rem;\">" +
      "<h4>✍️ Borrador, Bloqueos y Progreso</h4>" +
      "<p style=\"font-size:0.78rem; color:var(--text-muted); margin-bottom:0.6rem;\">Enlace directo a tu borrador de Google Drive y registro acumulativo de bloqueos superados.</p>" +
      "<a href=\"" + escapeAttr(biblioNovel.driveUrl) + "\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"btn-submit\" style=\"display:inline-block; font-size:0.82rem; padding:0.45rem 0.8rem; background:#ec4899; text-decoration:none; margin-bottom:0.6rem;\">📂 Abrir Novela en Google Drive ↗</a>" +

      "<div class=\"profile-form-group\">" +
        "<label>Título de la Obra:</label>" +
        "<input type=\"text\" id=\"novel-title-input\" class=\"profile-input\" value=\"" + escapeAttr(biblioNovel.title) + "\" onchange=\"updateNovelData()\">" +
      "</div>" +

      "<div class=\"profile-form-group\">" +
        "<label>Notas de avance / Capítulo actual:</label>" +
        "<textarea id=\"novel-notes-input\" class=\"profile-input\" rows=\"2\" onchange=\"updateNovelData()\">" + escapeAttr(biblioNovel.progressNotes) + "</textarea>" +
      "</div>" +

      "<div style=\"display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; background:rgba(0,0,0,0.25); padding:0.55rem; border-radius:6px; margin-bottom:0.75rem;\">" +
        "<span style=\"font-size:0.8rem;\">Bloqueos superados: <strong id=\"novel-block-count-val\">" + biblioNovel.blockCount + "</strong></span>" +
        "<div style=\"display:flex; gap:0.4rem; flex-wrap:wrap;\">" +
          "<button class=\"btn-secondary\" onclick=\"resetNovelBlockCounterToZero()\">Empezar en 0</button>" +
          "<button class=\"btn-secondary\" onclick=\"incNovelBlock()\">+1 Bloqueo Superado 🎉</button>" +
        "</div>" +
      "</div>" +

      "<div class=\"profile-form-group\">" +
        "<label>Registro de bloqueos superados y ayudas (se van sumando):</label>" +
        "<div style=\"display:flex; gap:0.4rem; margin-top:0.25rem;\">" +
          "<input type=\"text\" id=\"novel-new-blocklog\" class=\"profile-input\" style=\"flex:1;\" placeholder=\"Ej: Salí del bucle cambiando el punto de vista o con ayuda de...\">" +
          "<button class=\"btn-submit\" style=\"font-size:0.76rem; padding:0.4rem 0.7rem;\" onclick=\"addNovelBlockLog()\">Añadir al registro</button>" +
        "</div>" +
      "</div>" +

      (logsHtml
        ? "<div style=\"display:flex; flex-direction:column; gap:0.4rem; margin-top:0.5rem;\">" + logsHtml + "</div>"
        : "<div style=\"font-size:0.72rem; color:var(--text-muted); font-style:italic;\">Todavía no hay entradas registradas.</div>") +
    "</div>" +

    "<div class=\"card\" style=\"border-color:#34d399; background:rgba(16,185,129,0.06);\">" +
      "<h4 style=\"color:#34d399;\">🧙‍♀️ Rincón de Recursos del Escritor</h4>" +
      "<div style=\"display:flex; flex-direction:column; gap:0.5rem; margin-top:0.5rem; font-size:0.78rem; line-height:1.4;\">" +
        "<div style=\"background:rgba(0,0,0,0.2); padding:0.5rem; border-radius:6px;\">" +
          "<strong>💡 Show, Don't Tell (Muestra, no lo digas):</strong> En lugar de decir 'estaba asustada', describe cómo el pulso le retumba en el cuello y cómo agarra la linterna sin respirar." +
        "</div>" +
        "<div style=\"background:rgba(0,0,0,0.2); padding:0.5rem; border-radius:6px;\">" +
          "<strong>🔄 Desbloqueo Exprés:</strong> Si no sabes cómo seguir la escena, haz que entre un personaje inesperado a la estancia o corta la luz." +
        "</div>" +
        "<button class=\"btn-submit\" style=\"font-size:0.78rem; padding:0.4rem; background:#10b981;\" onclick=\"triggerNovelSpark()\">⚡ Tirar del Hilo / Giro Imprevisto</button>" +
        "<div id=\"novel-spark-box\" style=\"font-size:0.78rem; color:#fef08a; font-style:italic; display:none; padding:0.4rem; background:rgba(0,0,0,0.4); border-radius:4px;\"></div>" +
      "</div>" +
    "</div>";

  container.innerHTML = html;
}

function updateNovelData() {
  biblioNovel.title = document.getElementById("novel-title-input").value.trim();
  biblioNovel.progressNotes = document.getElementById("novel-notes-input").value.trim();
  saveBiblioData();
}

function resetNovelBlockCounterToZero() {
  biblioNovel.blockCount = 0;
  saveBiblioData();
  renderBiblioSubcontent();
}

function incNovelBlock() {
  biblioNovel.blockCount = (biblioNovel.blockCount || 0) + 1;
  if (!unlockedPins["pin_nov_2"]) {
    unlockedPins["pin_nov_2"] = true;
    saveUnlockedPins();
  }
  saveBiblioData();
  renderBiblioSubcontent();
}

function addNovelBlockLog() {
  var inp = document.getElementById("novel-new-blocklog");
  if (!inp) return;
  var txt = inp.value.trim();
  if (!txt) return;

  if (!Array.isArray(biblioNovel.blockLogs)) biblioNovel.blockLogs = [];
  biblioNovel.blockLogs.unshift({
    id: "nlog_" + Date.now(),
    date: new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit" }),
    text: txt
  });
  inp.value = "";
  saveBiblioData();
  renderBiblioSubcontent();
}

function deleteNovelBlockLog(logId) {
  if (!Array.isArray(biblioNovel.blockLogs)) return;
  biblioNovel.blockLogs = biblioNovel.blockLogs.filter(function(item) {
    return item.id !== logId;
  });
  saveBiblioData();
  renderBiblioSubcontent();
}

function triggerNovelSpark() {
  var sparks = [
    "Un objeto aparentemente insignificante del suelo empieza a reflejar una luz que no está en la habitación.",
    "El personaje escucha su propio nombre dicho en un susurro detrás de la puerta cerrada.",
    "Un secreto del pasado sale a la luz a través de una carta interrumpida.",
    "Un fallo de memoria repentino en uno de los protagonistas cambia las sospechas del capítulo."
  ];
  var pick = sparks[Math.floor(Math.random() * sparks.length)];
  var box = document.getElementById("novel-spark-box");
  if (box) {
    box.style.display = "block";
    box.textContent = "✨ Idea de Giro: " + pick;
  }
}

/* --- 3. SUB-MODULE: ARTE --- */
function renderSubArte(container) {
  var html = "" +
    renderPinsBlock("Arte & Ilustración", "pin_art", "claim-pin-num-arte", PINS_ARTE) +

    "<div class=\"card\" style=\"border-color:#fbbf24; background:rgba(251,191,36,0.06); margin-bottom:1rem;\">" +
      "<h4 style=\"color:#fbbf24;\">🎨 Generador de Paletas & Ideas de Dibujo</h4>" +
      "<div style=\"display:flex; gap:0.4rem; margin-top:0.5rem; flex-wrap:wrap;\">" +
        "<button class=\"btn-submit\" style=\"font-size:0.75rem; padding:0.4rem 0.6rem; background:#d97706;\" onclick=\"generateColorPalette()\">🎨 Ver Nueva Paleta</button>" +
        "<button class=\"btn-submit\" style=\"font-size:0.75rem; padding:0.4rem 0.6rem; background:#059669;\" onclick=\"generateArtPrompt()\">🍄 Idea de Dibujo Feérico</button>" +
      "</div>" +
      "<div id=\"art-palette-display\" style=\"display:none; gap:0.3rem; margin-top:0.6rem;\"></div>" +
      "<div id=\"art-prompt-display\" style=\"display:none; font-size:0.78rem; color:#fef08a; font-style:italic; margin-top:0.5rem; padding:0.45rem; background:rgba(0,0,0,0.3); border-radius:6px;\"></div>" +
    "</div>" +

    "<div class=\"card\">" +
      "<h4>🖼️ Galería de Obras & Bocetos</h4>" +
      "<div style=\"display:flex; flex-direction:column; gap:0.45rem; margin-top:0.5rem;\">" +
        "<input type=\"text\" id=\"art-title-add\" class=\"profile-input\" placeholder=\"Título de la obra / boceto\">" +
        "<input type=\"text\" id=\"art-tech-add\" class=\"profile-input\" placeholder=\"Técnica (Acuarela, digital, tinta, lápiz...)\">" +
        "<input type=\"text\" id=\"art-img-add\" class=\"profile-input\" placeholder=\"URL de foto de la obra (opcional)\">" +
        "<button class=\"btn-submit\" style=\"font-size:0.8rem; padding:0.4rem;\" onclick=\"addArtPiece()\">Añadir a la Galería</button>" +
      "</div>" +
      "<div style=\"display:grid; grid-template-columns:1fr 1fr; gap:0.6rem; margin-top:0.8rem;\">";

  for (var i = 0; i < biblioArt.length; i++) {
    var a = biblioArt[i];
    var imgSrc = a.image || "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=200&q=80";
    html += "" +
      "<div style=\"background:rgba(0,0,0,0.3); border:1px solid var(--border); border-radius:8px; padding:0.5rem; text-align:center; display:flex; flex-direction:column; justify-content:space-between;\">" +
        "<div>" +
          "<img src=\"" + escapeAttr(imgSrc) + "\" style=\"width:100%; height:90px; object-fit:cover; border-radius:6px; margin-bottom:0.3rem;\">" +
          "<div style=\"font-size:0.78rem; font-weight:700;\">" + escapeAttr(a.title) + "</div>" +
          "<div style=\"font-size:0.68rem; color:var(--text-muted);\">" + escapeAttr(a.technique) + "</div>" +
        "</div>" +
        "<div style=\"margin-top:0.4rem;\">" +
          "<button class=\"inv-btn-mini\" style=\"font-size:0.68rem; color:#f87171;\" onclick=\"deleteArtPiece('" + escapeAttr(a.id) + "')\">🗑️ Borrar</button>" +
        "</div>" +
      "</div>";
  }

  html += "</div></div>";
  container.innerHTML = html;
}

function generateColorPalette() {
  var palettes = [
    ["#1e3a8a", "#3b82f6", "#93c5fd", "#f59e0b", "#78350f"],
    ["#14532d", "#22c55e", "#86efac", "#d97706", "#451a03"],
    ["#581c87", "#a855f7", "#e9d5ff", "#ec4899", "#831843"]
  ];
  var pal = palettes[Math.floor(Math.random() * palettes.length)];
  var box = document.getElementById("art-palette-display");
  if (box) {
    box.style.display = "flex";
    var h = "";
    for (var i = 0; i < pal.length; i++) {
      h += "<div style=\"flex:1; height:32px; background:" + pal[i] + "; border-radius:4px;\"></div>";
    }
    box.innerHTML = h;
  }
}

function generateArtPrompt() {
  var prompts = [
    "Dibuja un duende con sombrero de seta gigante leyendo bajo la lluvia.",
    "Ilustra una puerta secreta grabada en el tronco de un roble centenario.",
    "Boceta un zorro con bufanda sosteniendo un farol mágico en el bosque de otoño."
  ];
  var p = prompts[Math.floor(Math.random() * prompts.length)];
  var box = document.getElementById("art-prompt-display");
  if (box) {
    box.style.display = "block";
    box.textContent = "🖌️ Reto Creativo: " + p;
  }
}

function addArtPiece() {
  var t = document.getElementById("art-title-add").value.trim();
  if (!t) return;
  biblioArt.unshift({
    id: "a_" + Date.now(),
    title: t,
    technique: document.getElementById("art-tech-add").value.trim() || "Técnica libre",
    image: document.getElementById("art-img-add").value.trim(),
    date: new Date().toLocaleDateString()
  });
  if (!unlockedPins["pin_art_2"]) {
    unlockedPins["pin_art_2"] = true;
    saveUnlockedPins();
  }
  saveBiblioData();
  renderBiblioSubcontent();
}

function deleteArtPiece(id) {
  biblioArt = biblioArt.filter(function(a) { return a.id !== id; });
  saveBiblioData();
  renderBiblioSubcontent();
}

/* --- 4. SUB-MODULE: MÚSICA --- */
function toggleEditSongLyrics(songId) {
  editingSongId = (editingSongId === songId) ? null : songId;
  renderBiblioSubcontent();
}

function escapeHtmlBasic(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function openSongLyricsPage(songId) {
  var song = null;
  for (var i = 0; i < biblioMusic.length; i++) {
    if (biblioMusic[i].id === songId) {
      song = biblioMusic[i];
      break;
    }
  }
  if (!song) return;

  var win = window.open("", "_blank");
  if (!win) {
    alert("Permite las ventanas emergentes en el navegador para abrir la letra en una página nueva.");
    return;
  }

  var safeTitle = escapeHtmlBasic(song.title || "Canción");
  var safeArtist = escapeHtmlBasic(song.artist || "");
  var safeKey = escapeHtmlBasic(song.key || "");
  var safeChords = escapeHtmlBasic(song.chords || "");
  var safeNotes = escapeHtmlBasic(song.notes || "");
  var rawLyrics = (song.fullLyrics && String(song.fullLyrics).trim())
    ? String(song.fullLyrics)
    : "Aún no hay letra añadida para esta canción.\n\nVuelve a la Biblioteca, pulsa 'Editar letra' y pega aquí la letra completa.";
  var safeLyrics = escapeHtmlBasic(rawLyrics);

  var docHtml = '<!DOCTYPE html>' +
    '<html lang="es">' +
    '<head>' +
      '<meta charset="UTF-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
      '<title>' + safeTitle + ' — Letra</title>' +
      '<style>' +
        'body { margin:0; padding:2rem 1.5rem 4rem; background:#14091d; color:#fef08a; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; }' +
        '.wrap { max-width:780px; margin:0 auto; }' +
        '.top-bar { display:flex; justify-content:space-between; align-items:flex-start; gap:1rem; flex-wrap:wrap; border-bottom:1px solid rgba(244,114,182,0.35); padding-bottom:1rem; margin-bottom:1.5rem; }' +
        'h1 { margin:0 0 0.25rem; font-size:1.7rem; color:#f472b6; }' +
        '.artist { color:#cbd5e1; font-size:0.95rem; }' +
        '.meta { display:flex; gap:0.6rem; flex-wrap:wrap; margin-top:0.6rem; font-size:0.85rem; }' +
        '.pill { background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.16); border-radius:999px; padding:0.25rem 0.7rem; color:#34d399; font-family:monospace; }' +
        '.controls { display:flex; gap:0.45rem; }' +
        'button { background:#2a133b; color:#fef08a; border:1px solid #f472b6; border-radius:8px; padding:0.45rem 0.75rem; font-size:0.85rem; font-weight:700; cursor:pointer; }' +
        'button:hover { background:#3b1952; }' +
        '.notes { background:rgba(255,255,255,0.05); border-left:3px solid #fbbf24; padding:0.65rem 0.9rem; border-radius:6px; color:#f8fafc; font-style:italic; margin-bottom:1.5rem; font-size:0.95rem; }' +
        '#lyrics { font-size:1.25rem; line-height:1.95; white-space:pre-line; word-break:break-word; color:#fef9c3; }' +
        '@media print { .controls { display:none; } body { background:#fff; color:#111; } #lyrics { color:#111; } .pill { color:#111; border-color:#999; } }' +
      '</style>' +
    '</head>' +
    '<body>' +
      '<div class="wrap">' +
        '<div class="top-bar">' +
          '<div>' +
            '<h1>' + safeTitle + '</h1>' +
            (safeArtist ? '<div class="artist">' + safeArtist + '</div>' : '') +
            '<div class="meta">' +
              (safeKey ? '<span class="pill">Tonalidad: ' + safeKey + '</span>' : '') +
              (safeChords && safeChords !== '-' ? '<span class="pill">Acordes: ' + safeChords + '</span>' : '') +
            '</div>' +
          '</div>' +
          '<div class="controls">' +
            '<button onclick="changeSize(-0.12)">A-</button>' +
            '<button onclick="changeSize(0.12)">A+</button>' +
          '</div>' +
        '</div>' +
        (safeNotes ? '<div class="notes">📝 ' + safeNotes + '</div>' : '') +
        '<div id="lyrics">' + safeLyrics + '</div>' +
      '</div>' +
      '<script>' +
        'var currentRem = 1.25;' +
        'function changeSize(delta) {' +
          'currentRem = Math.max(0.9, Math.min(2.4, Math.round((currentRem + delta) * 100) / 100));' +
          'document.getElementById("lyrics").style.fontSize = currentRem + "rem";' +
        '}' +
      '<\/script>' +
    '</body>' +
    '</html>';

  win.document.open();
  win.document.write(docHtml);
  win.document.close();
}

function renderSubMusica(container) {
  var techNum = (vocalTechIdx % VOCAL_TECHNIQUES.length) + 1;
  var playNum = (vocalPlayIdx % VOCAL_PLAYS.length) + 1;
  var currentTech = VOCAL_TECHNIQUES[vocalTechIdx % VOCAL_TECHNIQUES.length];
  var currentPlay = VOCAL_PLAYS[vocalPlayIdx % VOCAL_PLAYS.length];

  var html = "" +
    renderPinsBlock("Música & Canto", "pin_mus", "claim-pin-num-musica", PINS_MUSICA) +

    "<div class=\"card\" style=\"margin-bottom:1rem;\">" +
      "<h4>🎶 Cancionero Personal de Clara</h4>" +
      "<div style=\"font-size:0.72rem; color:var(--text-muted); margin-top:0.2rem;\">Toca el título de una canción para abrir su letra completa en una página limpia.</div>" +
      "<div style=\"display:flex; flex-direction:column; gap:0.45rem; margin-top:0.5rem;\">" +
        "<input type=\"text\" id=\"mus-title-add\" class=\"profile-input\" placeholder=\"Título de la canción\">" +
        "<input type=\"text\" id=\"mus-artist-add\" class=\"profile-input\" placeholder=\"Artista / Autor\">" +
        "<input type=\"text\" id=\"mus-key-add\" class=\"profile-input\" placeholder=\"Tonalidad cómoda (Ej: Sol Mayor / G)\">" +
        "<input type=\"text\" id=\"mus-chords-add\" class=\"profile-input\" placeholder=\"Acordes (Ej: G - Em - C - D)\">" +
        "<input type=\"text\" id=\"mus-notes-add\" class=\"profile-input\" placeholder=\"Notas de voz / Frase o trozo destacado\">" +
        "<textarea id=\"mus-lyrics-add\" class=\"profile-input\" rows=\"3\" placeholder=\"Letra completa de la canción...\"></textarea>" +
        "<button class=\"btn-submit\" style=\"font-size:0.8rem; padding:0.4rem;\" onclick=\"addMusicSong()\">Añadir al Cancionero</button>" +
      "</div>" +

      "<div style=\"display:flex; flex-direction:column; gap:0.65rem; margin-top:0.8rem;\">";

  for (var i = 0; i < biblioMusic.length; i++) {
    var m = biblioMusic[i];
    var isEditing = editingSongId === m.id;
    var hasLyrics = !!(m.fullLyrics && String(m.fullLyrics).trim());

    html += "" +
      "<div style=\"background:rgba(0,0,0,0.25); border:1px solid var(--border); border-radius:8px; padding:0.7rem;\">" +
        "<div style=\"cursor:pointer;\" onclick=\"openSongLyricsPage('" + escapeAttr(m.id) + "')\">" +
          "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.4rem;\">" +
            "<span style=\"font-weight:700; color:#f472b6;\">" + escapeAttr(m.title) + " <span style=\"font-size:0.68rem; color:#34d399; font-weight:600;\">(abrir letra ↗)</span></span>" +
            "<span style=\"font-size:0.7rem; color:#fbbf24; font-weight:700;\">" + escapeAttr(m.key) + "</span>" +
          "</div>" +
          "<div style=\"font-size:0.74rem; color:var(--text-muted); margin-bottom:0.25rem;\">" + escapeAttr(m.artist) + "</div>" +
          "<div style=\"font-size:0.78rem; font-weight:700; color:#34d399; font-family:monospace;\">🎵 " + escapeAttr(m.chords) + "</div>" +
          (m.notes ? "<div style=\"font-size:0.72rem; color:var(--text-main); margin-top:0.2rem; font-style:italic;\">📝 " + escapeAttr(m.notes) + "</div>" : "") +
          "<div style=\"font-size:0.7rem; color:#cbd5e1; margin-top:0.3rem;\">" +
            (hasLyrics ? "Letra guardada lista para abrir." : "Sin letra guardada todavía.") +
          "</div>" +
        "</div>" +
        (isEditing
          ? "<div style=\"margin-top:0.65rem; padding-top:0.65rem; border-top:1px solid rgba(255,255,255,0.12);\">" +
              "<div style=\"font-size:0.72rem; color:var(--text-muted); margin-bottom:0.25rem;\">Editar letra completa:</div>" +
              "<textarea id=\"song-lyrics-edit-" + escapeAttr(m.id) + "\" class=\"profile-input\" rows=\"10\" style=\"width:100%; font-size:0.84rem; line-height:1.5;\">" + escapeAttr(m.fullLyrics || "") + "</textarea>" +
              "<div style=\"display:flex; gap:0.45rem; margin-top:0.45rem; flex-wrap:wrap;\">" +
                "<button class=\"btn-submit\" style=\"font-size:0.74rem; padding:0.35rem 0.65rem;\" onclick=\"saveSongLyrics('" + escapeAttr(m.id) + "')\">Guardar letra</button>" +
                "<button class=\"btn-secondary\" onclick=\"toggleEditSongLyrics('" + escapeAttr(m.id) + "')\">Cancelar</button>" +
              "</div>" +
            "</div>"
          : "<div style=\"margin-top:0.5rem;\">" +
              "<button class=\"btn-secondary\" onclick=\"toggleEditSongLyrics('" + escapeAttr(m.id) + "')\">Editar letra</button>" +
            "</div>") +
      "</div>";
  }

  html += "</div></div>" +

    "<div class=\"card\" style=\"border-color:#38bdf8; background:rgba(56,189,248,0.06); margin-bottom:1rem;\">" +
      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.4rem;\">" +
        "<h4 style=\"color:#38bdf8;\">🎙️ Técnica & Calentamiento (" + techNum + "/" + VOCAL_TECHNIQUES.length + ")</h4>" +
        "<button class=\"btn-secondary\" onclick=\"cycleVocalTechnique()\">Otra técnica 🔄</button>" +
      "</div>" +
      "<div style=\"font-size:0.78rem; line-height:1.4; margin-top:0.5rem; background:rgba(0,0,0,0.22); padding:0.55rem; border-radius:6px;\">" +
        currentTech +
      "</div>" +
    "</div>" +

    "<div class=\"card\" style=\"border-color:#c084fc; background:rgba(192,132,252,0.06);\">" +
      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.4rem;\">" +
        "<h4 style=\"color:#c084fc;\">✨ Juego Vocal & Texturas (" + playNum + "/" + VOCAL_PLAYS.length + ")</h4>" +
        "<button class=\"btn-secondary\" onclick=\"cycleVocalPlay()\">Más ideas ✨</button>" +
      "</div>" +
      "<p style=\"font-size:0.78rem; color:var(--text-main); margin-top:0.5rem; background:rgba(0,0,0,0.22); padding:0.55rem; border-radius:6px; line-height:1.4;\">" +
        currentPlay +
      "</p>" +
    "</div>";

  container.innerHTML = html;
}

function saveSongLyrics(songId) {
  var ta = document.getElementById("song-lyrics-edit-" + songId);
  for (var i = 0; i < biblioMusic.length; i++) {
    if (biblioMusic[i].id === songId) {
      biblioMusic[i].fullLyrics = ta ? ta.value : (biblioMusic[i].fullLyrics || "");
      break;
    }
  }
  editingSongId = null;
  saveBiblioData();
  renderBiblioSubcontent();
}

function cycleVocalTechnique() {
  vocalTechIdx++;
  renderBiblioSubcontent();
}

function cycleVocalPlay() {
  vocalPlayIdx++;
  renderBiblioSubcontent();
}

function addMusicSong() {
  var t = document.getElementById("mus-title-add").value.trim();
  if (!t) return;
  var lyrEl = document.getElementById("mus-lyrics-add");
  biblioMusic.unshift({
    id: "m_" + Date.now(),
    title: t,
    artist: document.getElementById("mus-artist-add").value.trim() || "Desconocido",
    key: document.getElementById("mus-key-add").value.trim() || "Tonalidad estándar",
    chords: document.getElementById("mus-chords-add").value.trim() || "-",
    notes: document.getElementById("mus-notes-add").value.trim(),
    fullLyrics: lyrEl ? lyrEl.value : ""
  });
  if (!unlockedPins["pin_mus_2"]) {
    unlockedPins["pin_mus_2"] = true;
    saveUnlockedPins();
  }
  saveBiblioData();
  renderBiblioSubcontent();
}

/* --- 5. SUB-MODULE: CHISPA --- */
function renderSubChispa(container) {
  var html = "" +
    renderPinsBlock("Chispa & Ocurrencias", "pin_chi", "claim-pin-num-chispa", PINS_CHISPA) +

    "<div class=\"card\">" +
      "<h4>⚡ Anotar Idea al Vuelo</h4>" +
      "<div style=\"display:flex; gap:0.4rem; margin-top:0.5rem;\">" +
        "<input type=\"text\" id=\"chispa-text-add\" class=\"profile-input\" style=\"flex:1;\" placeholder=\"Escribe una ocurrencia rápida...\">" +
        "<button class=\"btn-submit\" style=\"font-size:0.8rem; padding:0.4rem 0.7rem;\" onclick=\"addChispaItem()\">Cazar ⚡</button>" +
      "</div>" +

      "<div style=\"display:flex; flex-direction:column; gap:0.45rem; margin-top:0.8rem;\">";

  for (var i = 0; i < biblioChispa.length; i++) {
    var c = biblioChispa[i];
    html += "" +
      "<div style=\"background:rgba(0,0,0,0.25); border:1px solid var(--border); border-radius:6px; padding:0.55rem; display:flex; justify-content:space-between; align-items:center;\">" +
        "<span style=\"font-size:0.8rem; color:#fef08a;\">" + escapeAttr(c.text) + "</span>" +
        "<span style=\"font-size:0.68rem; color:var(--text-muted);\">" + escapeAttr(c.date) + "</span>" +
      "</div>";
  }

  html += "</div></div>";
  container.innerHTML = html;
}

function addChispaItem() {
  var txt = document.getElementById("chispa-text-add").value.trim();
  if (!txt) return;
  biblioChispa.unshift({
    id: "c_" + Date.now(),
    date: new Date().toLocaleDateString([], { month: "2-digit", day: "2-digit" }),
    text: txt
  });
  if (!unlockedPins["pin_chi_2"]) {
    unlockedPins["pin_chi_2"] = true;
    saveUnlockedPins();
  }
  saveBiblioData();
  renderBiblioSubcontent();
}

/* --- HELPER: PINS BLOCK RENDERER (ALL 200 SCROLLABLE + SEARCH + TOGGLE) --- */
function renderPinsBlock(sectionName, prefix, inputId, pinsList) {
  var unlockedCount = 0;
  for (var i = 0; i < pinsList.length; i++) {
    if (unlockedPins[pinsList[i].id]) unlockedCount++;
  }

  var filtered = pinsList.filter(function(p) {
    if (!pinSearchQuery) return true;
    return String(p.num).indexOf(pinSearchQuery) !== -1 ||
           p.title.toLowerCase().indexOf(pinSearchQuery) !== -1 ||
           p.rarity.toLowerCase().indexOf(pinSearchQuery) !== -1;
  });

  var html = "" +
    "<div class=\"rewards-card\" style=\"margin-bottom:1rem;\">" +
      "<div class=\"rewards-header\">" +
        "<span>🏅 Pines de " + escapeAttr(sectionName) + "</span>" +
        "<span style=\"font-size:0.75rem; color:#fef08a;\">" + unlockedCount + " / " + pinsList.length + " Marcados</span>" +
      "</div>" +
      "<div style=\"font-size:0.72rem; color:var(--text-muted); margin-bottom:0.5rem;\">Toca un pin para marcarlo o desmarcarlo, busca por número/texto o introduce un nº (1–" + pinsList.length + "):</div>" +
      "<div style=\"display:flex; gap:0.4rem; margin-bottom:0.45rem; flex-wrap:wrap;\">" +
        "<input type=\"number\" id=\"" + inputId + "\" class=\"mini-num-input\" style=\"width:88px;\" min=\"1\" max=\"" + pinsList.length + "\" placeholder=\"Nº pin\">" +
        "<button class=\"btn-secondary\" onclick=\"togglePinByNumber('" + prefix + "', '" + inputId + "')\">Marcar / Quitar 🏆</button>" +
        "<input type=\"text\" class=\"profile-input\" style=\"flex:1; min-width:120px; padding:0.35rem 0.5rem; font-size:0.76rem;\" value=\"" + escapeAttr(pinSearchQuery) + "\" placeholder=\"Buscar pin o nº...\" oninput=\"updatePinSearch(this.value)\">" +
      "</div>";

  if (pinFeedbackMessage) {
    html += "<div style=\"font-size:0.74rem; color:#fef08a; margin-bottom:0.45rem;\">" + escapeAttr(pinFeedbackMessage) + "</div>";
  }

  html += "<div style=\"font-size:0.68rem; color:var(--text-muted); margin-bottom:0.3rem;\">Mostrando " + filtered.length + " de " + pinsList.length + " pines (desliza horizontalmente):</div>";
  html += "<div class=\"badges-row\">";

  for (var j = 0; j < filtered.length; j++) {
    var p = filtered[j];
    var isUnlocked = !!unlockedPins[p.id];
    html += "" +
      "<div class=\"badge-item " + (isUnlocked ? "unlocked" : "") + "\" style=\"cursor:pointer;\" title=\"" + escapeAttr(p.desc) + "\" onclick=\"togglePinById('" + p.id + "')\">" +
        "<div>" + p.icon + " " + escapeAttr(p.title) + "</div>" +
        "<div style=\"font-size:0.65rem; color:" + (isUnlocked ? p.color : "var(--text-muted)") + ";\">" + (isUnlocked ? "✔ Marcado · " : "Sin marcar · ") + escapeAttr(p.rarity) + "</div>" +
      "</div>";
  }

  html += "</div></div>";
  return html;
}

window.renderBibliotecaModule = renderBibliotecaModule;
window.switchBiblioTab = switchBiblioTab;
window.togglePinById = togglePinById;
window.togglePinByNumber = togglePinByNumber;
window.updatePinSearch = updatePinSearch;
window.searchGoogleBooks = searchGoogleBooks;
window.selectGoogleBook = selectGoogleBook;
window.saveNewBook = saveNewBook;
window.toggleBookStatus = toggleBookStatus;
window.deleteBook = deleteBook;
window.updateNovelData = updateNovelData;
window.resetNovelBlockCounterToZero = resetNovelBlockCounterToZero;
window.incNovelBlock = incNovelBlock;
window.addNovelBlockLog = addNovelBlockLog;
window.deleteNovelBlockLog = deleteNovelBlockLog;
window.triggerNovelSpark = triggerNovelSpark;
window.generateColorPalette = generateColorPalette;
window.generateArtPrompt = generateArtPrompt;
window.addArtPiece = addArtPiece;
window.deleteArtPiece = deleteArtPiece;
window.addMusicSong = addMusicSong;
window.toggleSongLyrics = toggleSongLyrics;
window.toggleEditSongLyrics = toggleEditSongLyrics;
window.saveSongLyrics = saveSongLyrics;
window.cycleVocalTechnique = cycleVocalTechnique;
window.cycleVocalPlay = cycleVocalPlay;
window.addChispaItem = addChispaItem;
window.openSongLyricsPage = openSongLyricsPage;
window.toggleEditSongLyrics = toggleEditSongLyrics;