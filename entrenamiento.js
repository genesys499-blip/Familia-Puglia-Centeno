/* =========================================================
   MÓDULO ENTRENAMIENTO COMPLETO (ALEJANDRA & CLARA)
- Selección de grupos musculares mediante clics/casillas en ambos perfiles.
- 80 variaciones por grupo muscular; sin rodillo en Alejandra; Gimnasio/Casa en Clara.
- Carga/peso usado guardada por ejercicio y registrada en Progresos.
- 300 pines motivacionales progresivos con desbloqueo automático + clic manual sin salto.
- Botón para reiniciar racha + marcador del reto.
- Historial semanal (lunes a domingo) con "Ganó Alejandra" / "Ganó Clara" / "Empate"
  y resumen mensual con el recuento de semanas.
- Calculadora de calorías/macros (Mantenimiento, Pérdida de grasa, Subir masa muscular)
  con datos editables por perfil, autocompletado por alimento+gramos, registro de peso
  y opciones de borrar/reiniciar en cada apartado.
   ========================================================= */

var STORAGE_KEY_WORKOUT_CHECKED = "fpc_workout_checked_tasks_v2";
var STORAGE_KEY_WORKOUT_PINS = "fpc_workout_pins_toggle_v2";
var STORAGE_KEY_WORKOUT_WEIGHTS = "fpc_workout_user_weights_v1";
var STORAGE_KEY_SELECTED_GROUPS = "fpc_workout_selected_groups_v1";
var STORAGE_KEY_CLARA_SELECTED_GROUPS = "fpc_workout_clara_selected_groups_v1";
var STORAGE_KEY_WORKOUT_DUEL = "fpc_workout_duel_v3";
var STORAGE_KEY_ROUTINE_VARIANT = "fpc_workout_routine_variant_v1";
var STORAGE_KEY_CLARA_ROUTINE_VARIANT = "fpc_workout_clara_routine_variant_v1";
var STORAGE_KEY_WORKOUT_PROGRESS_LOADS = "fpc_workout_progress_loads_v1";
var STORAGE_KEY_WORKOUT_STREAK_TRACKER = "fpc_workout_streak_tracker_v2";
var STORAGE_KEY_NUTRITION_LOG = "fpc_workout_nutrition_log_v1";
var STORAGE_KEY_BODY_PROFILE_LOG = "fpc_workout_body_profile_v1";

var PINS_TOTAL_COUNT = 300;
var ROUTINES_PER_GROUP_COUNT = 80;
var WEEKLY_GOAL_SESSIONS = 3;
var currentWorkoutSubTab = "rutina"; // "rutina" | "nutricion" | "duelo"
var activeMealSlotFilter = "desayuno";

/* =========================================================
   ESTADO Y GESTIÓN DE DATOS EN LOCALSTORAGE
   ========================================================= */

function loadCheckedExercises() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_WORKOUT_CHECKED);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {};
}

function loadWorkoutUserWeights() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_WORKOUT_WEIGHTS);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {};
}

function loadToggledPins() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_WORKOUT_PINS);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { yo: {}, clara: {} };
}

function loadSelectedGroups() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_SELECTED_GROUPS);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return ["espalda", "piernas"];
}

function loadClaraSelectedGroups() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_CLARA_SELECTED_GROUPS);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return ["espalda", "core"];
}

function loadRoutineVariant() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_ROUTINE_VARIANT);
    var num = parseInt(raw, 10);
    if (!isNaN(num) && num >= 1 && num <= ROUTINES_PER_GROUP_COUNT) return num;
  } catch (e) {}
  return 1;
}

function loadClaraRoutineVariant() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_CLARA_ROUTINE_VARIANT);
    var num = parseInt(raw, 10);
    if (!isNaN(num) && num >= 1 && num <= ROUTINES_PER_GROUP_COUNT) return num;
  } catch (e) {}
  return 1;
}

function loadWorkoutDuelState() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_WORKOUT_DUEL);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return {
          yoPts: Number(parsed.yoPts) || 0,
          claraPts: Number(parsed.claraPts) || 0,
          history: Array.isArray(parsed.history) ? parsed.history : [],
          weeks: (parsed.weeks && typeof parsed.weeks === "object") ? parsed.weeks : {}
        };
      }
    }
  } catch (e) {}
  return { yoPts: 0, claraPts: 0, history: [], weeks: {} };
}

function loadWorkoutProgressLoads() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_WORKOUT_PROGRESS_LOADS);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return {
          yo: Array.isArray(parsed.yo) ? parsed.yo : [],
          clara: Array.isArray(parsed.clara) ? parsed.clara : []
        };
      }
    }
  } catch (e) {}
  return { yo: [], clara: [] };
}

var checkedExercises = loadCheckedExercises();
var workoutUserWeights = loadWorkoutUserWeights();
var toggledPins = loadToggledPins();
var selectedGroups = loadSelectedGroups();
var claraSelectedGroups = loadClaraSelectedGroups();
var currentRoutineVariant = loadRoutineVariant();
var claraRoutineVariant = loadClaraRoutineVariant();
var workoutDuelState = loadWorkoutDuelState();
var workoutProgressLoads = loadWorkoutProgressLoads();

function saveCheckedExercises() {
  try { localStorage.setItem(STORAGE_KEY_WORKOUT_CHECKED, JSON.stringify(checkedExercises)); } catch (e) {}
}

function saveWorkoutUserWeights() {
  try { localStorage.setItem(STORAGE_KEY_WORKOUT_WEIGHTS, JSON.stringify(workoutUserWeights)); } catch (e) {}
}

function saveToggledPins() {
  try { localStorage.setItem(STORAGE_KEY_WORKOUT_PINS, JSON.stringify(toggledPins)); } catch (e) {}
}

function saveSelectedGroups() {
  try { localStorage.setItem(STORAGE_KEY_SELECTED_GROUPS, JSON.stringify(selectedGroups)); } catch (e) {}
}

function saveClaraSelectedGroups() {
  try { localStorage.setItem(STORAGE_KEY_CLARA_SELECTED_GROUPS, JSON.stringify(claraSelectedGroups)); } catch (e) {}
}

function saveRoutineVariant() {
  try { localStorage.setItem(STORAGE_KEY_ROUTINE_VARIANT, String(currentRoutineVariant)); } catch (e) {}
}

function saveClaraRoutineVariant() {
  try { localStorage.setItem(STORAGE_KEY_CLARA_ROUTINE_VARIANT, String(claraRoutineVariant)); } catch (e) {}
}

function saveWorkoutDuelState() {
  try { localStorage.setItem(STORAGE_KEY_WORKOUT_DUEL, JSON.stringify(workoutDuelState)); } catch (e) {}
}

function saveWorkoutProgressLoads() {
  try { localStorage.setItem(STORAGE_KEY_WORKOUT_PROGRESS_LOADS, JSON.stringify(workoutProgressLoads)); } catch (e) {}
}

/* =========================================================
   300 PINES MOTIVACIONALES CON DIFICULTAD PROGRESIVA
   ========================================================= */
var MOTIVATIONAL_PIN_THEMES = {
  yo: [
    { title: "Chispa encendida", desc: "Hoy cuentas y sumas. Cada serie en casa construye tu versión más fuerte." },
    { title: "Sin excusas en casa", desc: "No hace falta un gimnasio enorme cuando tienes constancia y cabeza." },
    { title: "Agarre de acero", desc: "Mancuernas, barra y straps listos: tu fuerza crece aunque nadie mire." },
    { title: "Cabeza fría, pierna firme", desc: "Un paso más hoy es un paso menos hacia tu meta." },
    { title: "Ritmo imparable", desc: "Lo que haces en los días normales es lo que marca la diferencia." },
    { title: "Fuerza que se nota", desc: "Cada repetición limpia es respeto por tu cuerpo y tu proceso." },
    { title: "Modo WOD activado", desc: "Pulso arriba, foco dentro y a vaciar el depósito con ganas." },
    { title: "Constancia de hierro", desc: "No es magia ni suerte: es volver a presentarte hoy." }
  ],
  clara: [
    { title: "Armadura activa", desc: "Cada sesión te hace más sólida para el día a día y el servicio." },
    { title: "Fuerza con propósito", desc: "Entrenar bien hoy es cuidar tu espalda, tu postura y tu energía." },
    { title: "Paso firme", desc: "Constancia tranquila pero imparable, sesión a sesión." },
    { title: "Control y potencia", desc: "Buena técnica, buena cabeza y progreso real." },
    { title: "Estabilidad total", desc: "Core fuerte y mente clara para aguantar lo que venga." },
    { title: "Orgullo de racha", desc: "Cumplir con tu plan suma mucho más de lo que parece." },
    { title: "Energía en marcha", desc: "Un entrenamiento bien hecho cambia el tono de todo el día." },
    { title: "Imparable en pista", desc: "Disciplina real que se nota dentro y fuera del entreno." }
  ]
};

function getPinDifficultyTier(num) {
  if (num <= 60) return { level: 1, label: "Nv.1 Base", req: "1 sesión completada" };
  if (num <= 120) return { level: 2, label: "Nv.2 Constancia", req: "3 sesiones o racha semanal en marcha" };
  if (num <= 180) return { level: 3, label: "Nv.3 Exigencia", req: "Racha activa + control de carga" };
  if (num <= 240) return { level: 4, label: "Nv.4 Alta Intensidad", req: "WOD / bloque pesado completo" };
  return { level: 5, label: "Nv.5 Maestría", req: "Reto de élite sin fallar al plan" };
}

function getMotivationalPinInfo(userKey, num) {
  var profileKey = (userKey === "clara") ? "clara" : "yo";
  var bank = MOTIVATIONAL_PIN_THEMES[profileKey];
  var theme = bank[(num - 1) % bank.length];
  var diff = getPinDifficultyTier(num);
  return {
    title: "Pin #" + num + " · " + theme.title,
    desc: "[" + diff.label + " · " + diff.req + "] " + theme.desc,
    level: diff.level,
    label: diff.label
  };
}

function countUserPinsStats(userKey) {
  var map = toggledPins[userKey] || {};
  var total = 0;
  var highLevel = 0;
  var prefix = (userKey === "clara") ? "pin_clara_" : "pin_ale_";
  for (var i = 1; i <= PINS_TOTAL_COUNT; i++) {
    if (map[prefix + i]) {
      total++;
      if (getPinDifficultyTier(i).level >= 3) highLevel++;
    }
  }
  return { total: total, highLevel: highLevel };
}

function unlockNextAutomaticPin(userKey) {
  if (!toggledPins[userKey]) toggledPins[userKey] = {};
  var prefix = (userKey === "clara") ? "pin_clara_" : "pin_ale_";
  for (var i = 1; i <= PINS_TOTAL_COUNT; i++) {
    var pId = prefix + i;
    if (!toggledPins[userKey][pId]) {
      toggledPins[userKey][pId] = true;
      saveToggledPins();
      return i;
    }
  }
  return null;
}

/* =========================================================
   GESTIÓN AUTOMÁTICA DE RACHA SEMANAL (LUNES A DOMINGO)
   ========================================================= */

function getISOWeekInfo(d) {
  var date = new Date(d.getTime());
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 4 - (date.getDay() || 7));
  var year = date.getFullYear();
  var yearStart = new Date(year, 0, 1);
  var weekNo = Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
  var monthKey = d.getFullYear() + "-" + ((d.getMonth() + 1) < 10 ? "0" : "") + (d.getMonth() + 1);
  var monthLabel = d.toLocaleDateString("es-ES", { month: "long", year: "numeric" });
  return {
    key: year + "-W" + (weekNo < 10 ? "0" : "") + weekNo,
    label: "Semana " + weekNo + " (" + year + ")",
    weekNo: weekNo,
    year: year,
    monthKey: monthKey,
    monthLabel: monthLabel
  };
}

function getISOWeekKey(d) {
  return getISOWeekInfo(d).key;
}

function loadWorkoutStreakTracker() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_WORKOUT_STREAK_TRACKER);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  var wk = getISOWeekKey(new Date());
  return {
    yo: { currentStreak: 0, currentWeekKey: wk, weeklySessions: 0, goalBonusAwarded: false },
    clara: { currentStreak: 0, currentWeekKey: wk, weeklySessions: 0, goalBonusAwarded: false }
  };
}

var streakTracker = loadWorkoutStreakTracker();

function saveWorkoutStreakTracker() {
  try { localStorage.setItem(STORAGE_KEY_WORKOUT_STREAK_TRACKER, JSON.stringify(streakTracker)); } catch (e) {}
}

function evaluateWeeklyStreakState(userKey) {
  var profileKey = (userKey === "clara") ? "clara" : "yo";
  var nowWk = getISOWeekKey(new Date());
  if (!streakTracker[profileKey]) {
    streakTracker[profileKey] = { currentStreak: 0, currentWeekKey: nowWk, weeklySessions: 0, goalBonusAwarded: false };
  }
  var state = streakTracker[profileKey];

  if (state.currentWeekKey !== nowWk) {
    if (state.weeklySessions < WEEKLY_GOAL_SESSIONS) {
      state.currentStreak = 0;
    }
    state.currentWeekKey = nowWk;
    state.weeklySessions = 0;
    state.goalBonusAwarded = false;
    saveWorkoutStreakTracker();
  }

  return state;
}

function registerSessionInWeeklyStreak(userKey) {
  var profileKey = (userKey === "clara") ? "clara" : "yo";
  var state = evaluateWeeklyStreakState(profileKey);

  state.weeklySessions += 1;
  state.currentStreak += 1;

  var bonusAwarded = false;
  if (state.weeklySessions >= WEEKLY_GOAL_SESSIONS && !state.goalBonusAwarded) {
    state.goalBonusAwarded = true;
    bonusAwarded = true;
  }

  saveWorkoutStreakTracker();
  return { state: state, bonusAwarded: bonusAwarded };
}

function resetWorkoutStreaksOnly() {
  var nowWk = getISOWeekKey(new Date());
  streakTracker.yo = { currentStreak: 0, currentWeekKey: nowWk, weeklySessions: 0, goalBonusAwarded: false };
  streakTracker.clara = { currentStreak: 0, currentWeekKey: nowWk, weeklySessions: 0, goalBonusAwarded: false };
  saveWorkoutStreakTracker();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

/* =========================================================
   PERFIL CORPORAL, MANTENIMIENTO, AUTOCOMPLETADO Y PESO
   ========================================================= */

var MEAL_SLOTS = [
  { key: "desayuno", label: "Desayuno ☀️" },
  { key: "almuerzo", label: "Almuerzo 🍽️" },
  { key: "merienda", label: "Merienda 🍎" },
  { key: "cena", label: "Cena 🌙" }
];

var GOAL_MODES = {
  mantenimiento: { label: "Mantenimiento", deltaKcal: 0, desc: "Equilibrio calórico para sostener peso y rendimiento." },
  perdida: { label: "Pérdida de grasa", deltaKcal: -400, desc: "Déficit moderado para reducir grasa conservando fuerza y proteína." },
  masa: { label: "Subir masa muscular", deltaKcal: 300, desc: "Superávit controlado para acompañar el progreso en cargas." }
};

var ACTIVITY_FACTORS = {
  sedentario: { label: "Sedentario (poco movimiento)", factor: 1.2 },
  ligero: { label: "Actividad ligera (1-3 días/sem)", factor: 1.375 },
  moderado: { label: "Actividad moderada (3-5 días/sem)", factor: 1.55 },
  alto: { label: "Actividad alta (6-7 días/sem)", factor: 1.725 }
};

/* Valores por cada 100 g (o unidad indicada) de alimentos habituales */
var FOOD_REFERENCE_PER_100G = [
  { keywords: ["manzana"], label: "Manzana", kcal: 52, protein: 0.3, carbs: 13.8, fat: 0.2 },
  { keywords: ["platano", "plátano", "banana"], label: "Plátano", kcal: 89, protein: 1.1, carbs: 22.8, fat: 0.3 },
  { keywords: ["pera"], label: "Pera", kcal: 57, protein: 0.4, carbs: 15.2, fat: 0.1 },
  { keywords: ["naranja", "mandarina"], label: "Naranja / Mandarina", kcal: 47, protein: 0.9, carbs: 11.8, fat: 0.1 },
  { keywords: ["fresa", "fresas", "arandano", "arándano", "arandanos", "arándanos"], label: "Frutos rojos / Fresas", kcal: 36, protein: 0.7, carbs: 8.2, fat: 0.3 },
  { keywords: ["avena", "copos de avena"], label: "Copos de avena", kcal: 372, protein: 13.5, carbs: 58.7, fat: 7.0 },
  { keywords: ["arroz", "arroz cocido"], label: "Arroz cocido", kcal: 130, protein: 2.7, carbs: 28.2, fat: 0.3 },
  { keywords: ["arroz crudo"], label: "Arroz crudo", kcal: 360, protein: 7.0, carbs: 79.0, fat: 0.6 },
  { keywords: ["pasta", "macarrones", "espaguetis"], label: "Pasta cocida", kcal: 138, protein: 4.8, carbs: 26.5, fat: 0.9 },
  { keywords: ["pan", "pan integral", "tostada", "tostadas"], label: "Pan", kcal: 255, protein: 8.5, carbs: 49.0, fat: 1.8 },
  { keywords: ["patata", "patatas", "papa", "papas"], label: "Patata cocida", kcal: 86, protein: 1.9, carbs: 20.0, fat: 0.1 },
  { keywords: ["boniato", "batata"], label: "Boniato", kcal: 90, protein: 1.6, carbs: 20.7, fat: 0.1 },
  { keywords: ["pollo", "pechuga de pollo"], label: "Pechuga de pollo", kcal: 120, protein: 22.5, carbs: 0.0, fat: 2.6 },
  { keywords: ["pavo", "pechuga de pavo", "fiambre pavo"], label: "Pavo", kcal: 108, protein: 22.0, carbs: 1.0, fat: 1.5 },
  { keywords: ["ternera", "carne picada", "vacuno"], label: "Ternera magra", kcal: 145, protein: 21.5, carbs: 0.0, fat: 6.5 },
  { keywords: ["lomo", "cerdo"], label: "Lomo de cerdo", kcal: 143, protein: 21.0, carbs: 0.0, fat: 6.2 },
  { keywords: ["salmon", "salmón"], label: "Salmón", kcal: 208, protein: 20.4, carbs: 0.0, fat: 13.4 },
  { keywords: ["merluza", "bacalao", "pescado blanco"], label: "Pescado blanco", kcal: 86, protein: 18.0, carbs: 0.0, fat: 1.2 },
  { keywords: ["atun", "atún"], label: "Atún al natural / escurrido", kcal: 116, protein: 25.5, carbs: 0.0, fat: 1.0 },
  { keywords: ["huevo", "huevos", "clara", "claras"], label: "Huevo", kcal: 143, protein: 12.5, carbs: 0.7, fat: 9.5 },
  { keywords: ["yogur", "yogurt", "yogur griego"], label: "Yogur natural", kcal: 62, protein: 4.3, carbs: 5.5, fat: 2.4 },
  { keywords: ["queso fresco batido", "queso batido", "quark"], label: "Queso fresco batido 0%", kcal: 48, protein: 8.5, carbs: 3.8, fat: 0.2 },
  { keywords: ["queso", "queso fresco", "burgos"], label: "Queso fresco", kcal: 98, protein: 11.5, carbs: 3.4, fat: 4.3 },
  { keywords: ["leche", "leche semidesnatada", "leche desnatada"], label: "Leche", kcal: 46, protein: 3.3, carbs: 4.8, fat: 1.5 },
  { keywords: ["proteina", "proteína", "whey"], label: "Proteína en polvo", kcal: 380, protein: 78.0, carbs: 7.0, fat: 4.5 },
  { keywords: ["aceite", "aove", "aceite de oliva"], label: "Aceite de oliva virgen extra", kcal: 884, protein: 0.0, carbs: 0.0, fat: 100.0 },
  { keywords: ["aguacate"], label: "Aguacate", kcal: 160, protein: 2.0, carbs: 8.5, fat: 14.7 },
  { keywords: ["almendra", "almendras", "nueces", "frutos secos"], label: "Frutos secos", kcal: 580, protein: 20.0, carbs: 8.0, fat: 50.0 },
  { keywords: ["brocoli", "brócoli", "verdura", "verduras", "ensalada", "calabacin", "calabacín"], label: "Verduras / Hortalizas", kcal: 32, protein: 2.2, carbs: 4.5, fat: 0.4 },
  { keywords: ["lentejas", "garbanzos", "alubias", "legumbres"], label: "Legumbre cocida", kcal: 116, protein: 7.8, carbs: 19.5, fat: 0.6 }
];

function normalizeSpanishText(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function extractGramsValue(gramsInputText, foodNameText) {
  var rawGrams = String(gramsInputText || "").replace(",", ".");
  var matchGrams = rawGrams.match(/(\d+(?:\.\d+)?)/);
  if (matchGrams) {
    var g1 = parseFloat(matchGrams[1]);
    if (!isNaN(g1) && g1 > 0) return g1;
  }
  var rawFood = String(foodNameText || "").replace(",", ".");
  var matchInFood = rawFood.match(/(\d+(?:\.\d+)?)\s*(?:g|gr|gramos|ml)\b/i);
  if (matchInFood) {
    var g2 = parseFloat(matchInFood[1]);
    if (!isNaN(g2) && g2 > 0) return g2;
  }
  return 100;
}

function findFoodReferenceMatch(foodNameText) {
  var norm = normalizeSpanishText(foodNameText);
  if (!norm) return null;
  for (var i = 0; i < FOOD_REFERENCE_PER_100G.length; i++) {
    var entry = FOOD_REFERENCE_PER_100G[i];
    for (var k = 0; k < entry.keywords.length; k++) {
      var kw = normalizeSpanishText(entry.keywords[k]);
      if (norm.indexOf(kw) !== -1) {
        return entry;
      }
    }
  }
  return null;
}

function calculateMifflinMaintenance(weightKg, heightCm, ageYears, activityKey) {
  var w = Math.max(35, Number(weightKg) || 70);
  var h = Math.max(120, Number(heightCm) || 165);
  var a = Math.max(14, Number(ageYears) || 30);
  var actObj = ACTIVITY_FACTORS[activityKey] || ACTIVITY_FACTORS.moderado;
  // Fórmula Mifflin-St Jeor para mujer (10*kg + 6.25*cm - 5*edad - 161) * factor actividad
  var bmr = (10 * w) + (6.25 * h) - (5 * a) - 161;
  var tdee = Math.round((bmr * actObj.factor) / 10) * 10;
  return Math.max(1100, tdee);
}

function loadBodyProfileLog() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_BODY_PROFILE_LOG);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return {
          yo: parsed.yo || defaultBodyProfile("yo"),
          clara: parsed.clara || defaultBodyProfile("clara")
        };
      }
    }
  } catch (e) {}
  return {
    yo: defaultBodyProfile("yo"),
    clara: defaultBodyProfile("clara")
  };
}

function defaultBodyProfile(userKey) {
  var isClara = (userKey === "clara");
  var weight = isClara ? 68 : 75;
  var height = isClara ? 170 : 164;
  var age = isClara ? 29 : 30;
  var activity = "moderado";
  return {
    weightKg: weight,
    heightCm: height,
    age: age,
    activity: activity,
    autoCalcMaintenance: true,
    customMaintenance: calculateMifflinMaintenance(weight, height, age, activity),
    weightHistory: []
  };
}

var bodyProfileLog = loadBodyProfileLog();

function saveBodyProfileLog() {
  try { localStorage.setItem(STORAGE_KEY_BODY_PROFILE_LOG, JSON.stringify(bodyProfileLog)); } catch (e) {}
}

function getUserBodyProfile(userKey) {
  var profileKey = (userKey === "clara") ? "clara" : "yo";
  if (!bodyProfileLog[profileKey]) {
    bodyProfileLog[profileKey] = defaultBodyProfile(profileKey);
    saveBodyProfileLog();
  }
  var p = bodyProfileLog[profileKey];
  if (!Array.isArray(p.weightHistory)) p.weightHistory = [];
  if (typeof p.autoCalcMaintenance !== "boolean") p.autoCalcMaintenance = true;
  if (!ACTIVITY_FACTORS[p.activity]) p.activity = "moderado";
  return p;
}

function getTodayDateKey() {
  var d = new Date();
  var y = d.getFullYear();
  var m = (d.getMonth() + 1) < 10 ? "0" + (d.getMonth() + 1) : String(d.getMonth() + 1);
  var day = d.getDate() < 10 ? "0" + d.getDate() : String(d.getDate());
  return y + "-" + m + "-" + day;
}

function defaultDayNutritionRecord(goalMode, maintKcal) {
  return {
    goalMode: goalMode || "mantenimiento",
    maintenanceKcal: maintKcal || 2050,
    watchBurnedKcal: 0,
    meals: {
      desayuno: [],
      almuerzo: [],
      merienda: [],
      cena: []
    }
  };
}

function loadNutritionLog() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_NUTRITION_LOG);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch (e) {}
  return { yo: {}, clara: {} };
}

var nutritionLog = loadNutritionLog();

function saveNutritionLog() {
  try { localStorage.setItem(STORAGE_KEY_NUTRITION_LOG, JSON.stringify(nutritionLog)); } catch (e) {}
}

function getEffectiveMaintenanceForUser(userKey) {
  var prof = getUserBodyProfile(userKey);
  if (prof.autoCalcMaintenance) {
    return calculateMifflinMaintenance(prof.weightKg, prof.heightCm, prof.age, prof.activity);
  }
  return Math.max(800, Number(prof.customMaintenance) || calculateMifflinMaintenance(prof.weightKg, prof.heightCm, prof.age, prof.activity));
}

function getUserTodayNutrition(userKey) {
  var profileKey = (userKey === "clara") ? "clara" : "yo";
  var todayKey = getTodayDateKey();
  var effMaint = getEffectiveMaintenanceForUser(profileKey);

  if (!nutritionLog[profileKey]) nutritionLog[profileKey] = {};
  if (!nutritionLog[profileKey][todayKey]) {
    var prevKeys = Object.keys(nutritionLog[profileKey]).sort().reverse();
    var lastGoal = (prevKeys.length > 0 && nutritionLog[profileKey][prevKeys[0]] && nutritionLog[profileKey][prevKeys[0]].goalMode)
      ? nutritionLog[profileKey][prevKeys[0]].goalMode
      : "mantenimiento";
    var rec = defaultDayNutritionRecord(lastGoal, effMaint);
    nutritionLog[profileKey][todayKey] = rec;
    saveNutritionLog();
  }
  var dayRec = nutritionLog[profileKey][todayKey];
  dayRec.maintenanceKcal = effMaint;

  if (!dayRec.meals) dayRec.meals = { desayuno: [], almuerzo: [], merienda: [], cena: [] };
  for (var i = 0; i < MEAL_SLOTS.length; i++) {
    var k = MEAL_SLOTS[i].key;
    if (!Array.isArray(dayRec.meals[k])) dayRec.meals[k] = [];
  }
  return dayRec;
}

function computeNutritionTotals(dayRec) {
  var bySlot = { desayuno: 0, almuerzo: 0, merienda: 0, cena: 0 };
  var totalKcal = 0;
  var totalProtein = 0;
  var totalCarbs = 0;
  var totalFat = 0;

  for (var i = 0; i < MEAL_SLOTS.length; i++) {
    var slotKey = MEAL_SLOTS[i].key;
    var items = dayRec.meals[slotKey] || [];
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      var k = Number(it.kcal) || 0;
      bySlot[slotKey] += k;
      totalKcal += k;
      totalProtein += Number(it.protein) || 0;
      totalCarbs += Number(it.carbs) || 0;
      totalFat += Number(it.fat) || 0;
    }
  }

  var modeObj = GOAL_MODES[dayRec.goalMode] || GOAL_MODES.mantenimiento;
  var baseMaint = Math.max(800, Number(dayRec.maintenanceKcal) || 2000);
  var targetKcal = Math.max(900, baseMaint + modeObj.deltaKcal);
  var watchKcal = Math.max(0, Number(dayRec.watchBurnedKcal) || 0);

  var diffVsTarget = Math.round(totalKcal - targetKcal);
  var netVsWatch = Math.round(totalKcal - watchKcal);

  return {
    bySlot: bySlot,
    totalKcal: Math.round(totalKcal),
    totalProtein: Math.round(totalProtein * 10) / 10,
    totalCarbs: Math.round(totalCarbs * 10) / 10,
    totalFat: Math.round(totalFat * 10) / 10,
    modeObj: modeObj,
    baseMaint: baseMaint,
    targetKcal: targetKcal,
    watchKcal: watchKcal,
    diffVsTarget: diffVsTarget,
    netVsWatch: netVsWatch
  };
}

function setNutritionGoalMode(modeKey) {
  if (!GOAL_MODES[modeKey]) return;
  var dayRec = getUserTodayNutrition(currentUser);
  dayRec.goalMode = modeKey;
  saveNutritionLog();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function updateBodyProfileAndCalc(fromManualMaintInput) {
  var prof = getUserBodyProfile(currentUser);
  var wEl = document.getElementById("nut-weight-input");
  var hEl = document.getElementById("nut-height-input");
  var aEl = document.getElementById("nut-age-input");
  var actEl = document.getElementById("nut-activity-select");
  var maintEl = document.getElementById("nut-maint-input");
  var watchEl = document.getElementById("nut-watch-input");

  if (wEl) {
    var wVal = parseFloat(String(wEl.value || "").replace(",", "."));
    if (!isNaN(wVal) && wVal >= 35 && wVal <= 300) prof.weightKg = Math.round(wVal * 10) / 10;
  }
  if (hEl) {
    var hVal = parseFloat(String(hEl.value || "").replace(",", "."));
    if (!isNaN(hVal) && hVal >= 120 && hVal <= 230) prof.heightCm = Math.round(hVal * 10) / 10;
  }
  if (aEl) {
    var aVal = parseInt(aEl.value, 10);
    if (!isNaN(aVal) && aVal >= 14 && aVal <= 105) prof.age = aVal;
  }
  if (actEl && ACTIVITY_FACTORS[actEl.value]) {
    prof.activity = actEl.value;
  }

  if (fromManualMaintInput && maintEl) {
    var mManual = parseInt(maintEl.value, 10);
    if (!isNaN(mManual) && mManual >= 800 && mManual <= 6000) {
      prof.autoCalcMaintenance = false;
      prof.customMaintenance = mManual;
    }
  } else if (prof.autoCalcMaintenance) {
    prof.customMaintenance = calculateMifflinMaintenance(prof.weightKg, prof.heightCm, prof.age, prof.activity);
  }

  saveBodyProfileLog();

  var dayRec = getUserTodayNutrition(currentUser);
  dayRec.maintenanceKcal = getEffectiveMaintenanceForUser(currentUser);
  if (watchEl) {
    var wKcal = parseInt(watchEl.value, 10);
    dayRec.watchBurnedKcal = (!isNaN(wKcal) && wKcal >= 0) ? wKcal : 0;
  }
  saveNutritionLog();

  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function recalculateAutoMaintenanceNow() {
  var prof = getUserBodyProfile(currentUser);
  prof.autoCalcMaintenance = true;
  prof.customMaintenance = calculateMifflinMaintenance(prof.weightKg, prof.heightCm, prof.age, prof.activity);
  saveBodyProfileLog();

  var dayRec = getUserTodayNutrition(currentUser);
  dayRec.maintenanceKcal = prof.customMaintenance;
  saveNutritionLog();

  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function autoFillFoodMacrosFromInput() {
  var nameEl = document.getElementById("nut-food-name");
  var gramsEl = document.getElementById("nut-food-grams");
  var kcalEl = document.getElementById("nut-food-kcal");
  var protEl = document.getElementById("nut-food-prot");
  var carbsEl = document.getElementById("nut-food-carbs");
  var fatEl = document.getElementById("nut-food-fat");
  var hintEl = document.getElementById("nut-autofill-hint");

  if (!nameEl) return;
  var foodText = nameEl.value;
  var gramsText = gramsEl ? gramsEl.value : "";
  var match = findFoodReferenceMatch(foodText);

  if (!match) {
    if (hintEl) {
      hintEl.textContent = "Escribe un alimento (ej. manzana, pavo, avena, arroz, huevo...) y gramos: se autocompletará y podrás editarlo.";
    }
    return;
  }

  var grams = extractGramsValue(gramsText, foodText);
  var factor = grams / 100;

  var estKcal = Math.round(match.kcal * factor);
  var estProt = Math.round(match.protein * factor * 10) / 10;
  var estCarbs = Math.round(match.carbs * factor * 10) / 10;
  var estFat = Math.round(match.fat * factor * 10) / 10;

  if (kcalEl) kcalEl.value = String(estKcal);
  if (protEl) protEl.value = String(estProt);
  if (carbsEl) carbsEl.value = String(estCarbs);
  if (fatEl) fatEl.value = String(estFat);

  if (hintEl) {
    hintEl.innerHTML = "Autocompletado según <b>" + escapeAttr(match.label) + "</b> (" + grams + " g): " + estKcal + " kcal · P " + estProt + "g · HC " + estCarbs + "g · G " + estFat + "g (editable).";
  }
}

function addMealFoodItem() {
  var slotEl = document.getElementById("nut-meal-slot");
  var nameEl = document.getElementById("nut-food-name");
  var gramsEl = document.getElementById("nut-food-grams");
  var kcalEl = document.getElementById("nut-food-kcal");
  var protEl = document.getElementById("nut-food-prot");
  var carbsEl = document.getElementById("nut-food-carbs");
  var fatEl = document.getElementById("nut-food-fat");

  if (!slotEl || !nameEl) return;
  var slotKey = slotEl.value || "desayuno";
  var foodName = nameEl.value.trim();
  if (!foodName) return;

  var rawGrams = gramsEl ? gramsEl.value.trim() : "";
  var kcalVal = kcalEl && kcalEl.value !== "" ? parseFloat(kcalEl.value) : NaN;
  var protVal = protEl && protEl.value !== "" ? (parseFloat(protEl.value) || 0) : NaN;
  var carbsVal = carbsEl && carbsEl.value !== "" ? (parseFloat(carbsEl.value) || 0) : NaN;
  var fatVal = fatEl && fatEl.value !== "" ? (parseFloat(fatEl.value) || 0) : NaN;

  var match = findFoodReferenceMatch(foodName);
  var gramsNum = extractGramsValue(rawGrams, foodName);

  if (isNaN(kcalVal)) {
    if (match) kcalVal = Math.round(match.kcal * (gramsNum / 100));
    else kcalVal = 0;
  }
  if (isNaN(protVal)) protVal = match ? Math.round(match.protein * (gramsNum / 100) * 10) / 10 : 0;
  if (isNaN(carbsVal)) carbsVal = match ? Math.round(match.carbs * (gramsNum / 100) * 10) / 10 : 0;
  if (isNaN(fatVal)) fatVal = match ? Math.round(match.fat * (gramsNum / 100) * 10) / 10 : 0;

  var finalGramsLabel = rawGrams || (match ? (gramsNum + " g") : "");

  var dayRec = getUserTodayNutrition(currentUser);
  if (!Array.isArray(dayRec.meals[slotKey])) dayRec.meals[slotKey] = [];

  dayRec.meals[slotKey].unshift({
    id: "meal_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    name: foodName,
    grams: finalGramsLabel,
    kcal: Math.max(0, Math.round(kcalVal)),
    protein: Math.max(0, protVal),
    carbs: Math.max(0, carbsVal),
    fat: Math.max(0, fatVal)
  });

  activeMealSlotFilter = slotKey;
  saveNutritionLog();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function deleteMealFoodItem(slotKey, itemId) {
  var dayRec = getUserTodayNutrition(currentUser);
  if (!dayRec.meals || !Array.isArray(dayRec.meals[slotKey])) return;
  dayRec.meals[slotKey] = dayRec.meals[slotKey].filter(function(it) { return it.id !== itemId; });
  saveNutritionLog();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function clearMealSlotItems(slotKey) {
  var dayRec = getUserTodayNutrition(currentUser);
  if (!dayRec.meals) return;
  dayRec.meals[slotKey] = [];
  saveNutritionLog();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function resetTodayMealsAndWatch() {
  var profileKey = (currentUser === "clara") ? "clara" : "yo";
  var todayKey = getTodayDateKey();
  var dayRec = getUserTodayNutrition(profileKey);
  nutritionLog[profileKey][todayKey] = defaultDayNutritionRecord(dayRec.goalMode, getEffectiveMaintenanceForUser(profileKey));
  saveNutritionLog();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function resetUserNutritionAndProfile() {
  var profileKey = (currentUser === "clara") ? "clara" : "yo";
  bodyProfileLog[profileKey] = defaultBodyProfile(profileKey);
  nutritionLog[profileKey] = {};
  saveBodyProfileLog();
  saveNutritionLog();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function selectMealSlotFilter(slotKey) {
  activeMealSlotFilter = slotKey;
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

/* =========================================================
   REGISTRO DE PESO CORPORAL (CON BORRADO Y REINICIO)
   ========================================================= */

function addBodyWeightEntry() {
  var wInput = document.getElementById("body-weight-entry-kg");
  var dInput = document.getElementById("body-weight-entry-date");
  var noteInput = document.getElementById("body-weight-entry-note");
  if (!wInput) return;

  var val = parseFloat(String(wInput.value || "").replace(",", "."));
  if (isNaN(val) || val < 35 || val > 300) return;

  var rounded = Math.round(val * 10) / 10;
  var dateStr = (dInput && dInput.value) ? dInput.value : getTodayDateKey();
  var noteStr = noteInput ? noteInput.value.trim() : "";

  var prof = getUserBodyProfile(currentUser);
  prof.weightHistory.unshift({
    id: "w_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    date: dateStr,
    weightKg: rounded,
    note: noteStr
  });

  prof.weightKg = rounded;
  if (prof.autoCalcMaintenance) {
    prof.customMaintenance = calculateMifflinMaintenance(prof.weightKg, prof.heightCm, prof.age, prof.activity);
  }
  saveBodyProfileLog();

  var dayRec = getUserTodayNutrition(currentUser);
  dayRec.maintenanceKcal = getEffectiveMaintenanceForUser(currentUser);
  saveNutritionLog();

  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function deleteBodyWeightEntry(entryId) {
  var prof = getUserBodyProfile(currentUser);
  prof.weightHistory = (prof.weightHistory || []).filter(function(item) { return item.id !== entryId; });
  if (prof.weightHistory.length > 0) {
    prof.weightKg = prof.weightHistory[0].weightKg;
    if (prof.autoCalcMaintenance) {
      prof.customMaintenance = calculateMifflinMaintenance(prof.weightKg, prof.heightCm, prof.age, prof.activity);
    }
  }
  saveBodyProfileLog();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function clearBodyWeightHistory() {
  var prof = getUserBodyProfile(currentUser);
  prof.weightHistory = [];
  saveBodyProfileLog();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function renderNutritionAndMealsSection() {
  var prof = getUserBodyProfile(currentUser);
  var dayRec = getUserTodayNutrition(currentUser);
  var tot = computeNutritionTotals(dayRec);
  var profileLabel = (currentUser === "clara") ? "Clara" : "Alejandra";

  var targetStatusHtml = "";
  if (tot.diffVsTarget > 0) {
    targetStatusHtml = "<span style=\"color:#f87171; font-weight:700;\">Te has pasado en +" + tot.diffVsTarget + " kcal</span> sobre tu objetivo de " + tot.modeObj.label.toLowerCase() + ".";
  } else if (tot.diffVsTarget < 0) {
    targetStatusHtml = "<span style=\"color:#34d399; font-weight:700;\">Te quedan " + Math.abs(tot.diffVsTarget) + " kcal</span> de margen para tu objetivo de " + tot.modeObj.label.toLowerCase() + ".";
  } else {
    targetStatusHtml = "<span style=\"color:#fbbf24; font-weight:700;\">Justo en el objetivo</span> de " + tot.modeObj.label.toLowerCase() + ".";
  }

  var watchStatusHtml = "";
  if (tot.watchKcal <= 0) {
    watchStatusHtml = "<span style=\"color:var(--text-muted);\">Introduce las calorías del reloj para comparar gasto y balance.</span>";
  } else if (tot.netVsWatch > 0) {
    watchStatusHtml = "Consumidas vs reloj (" + tot.totalKcal + " vs " + tot.watchKcal + " kcal): <span style=\"color:#fbbf24; font-weight:700;\">+" + tot.netVsWatch + " kcal por encima</span> de lo marcado en el reloj.";
  } else if (tot.netVsWatch < 0) {
    watchStatusHtml = "Consumidas vs reloj (" + tot.totalKcal + " vs " + tot.watchKcal + " kcal): <span style=\"color:#34d399; font-weight:700;\">" + tot.netVsWatch + " kcal por debajo</span> de lo marcado en el reloj.";
  } else {
    watchStatusHtml = "Consumidas vs reloj (" + tot.totalKcal + " vs " + tot.watchKcal + " kcal): <span style=\"color:#34d399; font-weight:700;\">Empatadas (0 kcal)</span>.";
  }

  var modeButtonsHtml = "" +
    "<button class=\"loc-btn " + (dayRec.goalMode === "mantenimiento" ? "active" : "") + "\" onclick=\"setNutritionGoalMode('mantenimiento')\">⚖️ Mantenimiento</button>" +
    "<button class=\"loc-btn " + (dayRec.goalMode === "perdida" ? "active" : "") + "\" onclick=\"setNutritionGoalMode('perdida')\">🔥 Pérdida de grasa</button>" +
    "<button class=\"loc-btn " + (dayRec.goalMode === "masa" ? "active" : "") + "\" onclick=\"setNutritionGoalMode('masa')\">💪 Subir masa muscular</button>";

  var activityOptionsHtml = Object.keys(ACTIVITY_FACTORS).map(function(k) {
    var sel = (prof.activity === k) ? " selected" : "";
    return "<option value=\"" + k + "\"" + sel + ">" + escapeAttr(ACTIVITY_FACTORS[k].label) + "</option>";
  }).join("");

  var mealSummaryCards = "";
  for (var i = 0; i < MEAL_SLOTS.length; i++) {
    var s = MEAL_SLOTS[i];
    var isSel = (activeMealSlotFilter === s.key);
    mealSummaryCards += "" +
      "<div onclick=\"selectMealSlotFilter('" + s.key + "')\" style=\"cursor:pointer; padding:0.55rem; border-radius:8px; background:rgba(0,0,0,0.28); border:1px solid " + (isSel ? "#34d399" : "var(--border)") + ";\">" +
        "<div style=\"font-size:0.74rem; color:var(--text-muted);\">" + s.label + "</div>" +
        "<div style=\"font-size:1rem; font-weight:800; color:#fef08a; margin-top:0.15rem;\">" + tot.bySlot[s.key] + " kcal</div>" +
      "</div>";
  }

  var currentSlotObj = MEAL_SLOTS[0];
  for (var m = 0; m < MEAL_SLOTS.length; m++) {
    if (MEAL_SLOTS[m].key === activeMealSlotFilter) {
      currentSlotObj = MEAL_SLOTS[m];
      break;
    }
  }
  var slotItems = dayRec.meals[currentSlotObj.key] || [];
  var slotItemsHtml = "";
  if (slotItems.length === 0) {
    slotItemsHtml = "<p style=\"font-size:0.76rem; color:var(--text-muted); margin-top:0.4rem;\">Aún no has registrado nada en " + escapeAttr(currentSlotObj.label) + " hoy.</p>";
  } else {
    slotItemsHtml = slotItems.map(function(it) {
      var detailParts = [];
      if (it.grams) detailParts.push(it.grams);
      if (it.protein) detailParts.push("P: " + it.protein + "g");
      if (it.carbs) detailParts.push("HC: " + it.carbs + "g");
      if (it.fat) detailParts.push("G: " + it.fat + "g");
      var extraTxt = detailParts.length > 0 ? " (" + detailParts.join(" · ") + ")" : "";
      return "" +
        "<div class=\"history-item-card\" style=\"margin-bottom:0.4rem;\">" +
          "<div class=\"history-item-top\">" +
            "<span><b>" + escapeAttr(it.name) + "</b><span style=\"font-size:0.72rem; color:var(--text-muted);\">" + escapeAttr(extraTxt) + "</span></span>" +
            "<span style=\"display:flex; align-items:center; gap:0.5rem;\">" +
              "<b>" + it.kcal + " kcal</b>" +
              "<button class=\"inv-btn-mini\" style=\"font-size:0.68rem; color:#f87171;\" title=\"Borrar este alimento\" onclick=\"deleteMealFoodItem('" + currentSlotObj.key + "', '" + escapeAttr(it.id) + "')\">✕</button>" +
            "</span>" +
          "</div>" +
        "</div>";
    }).join("");
  }

  var slotSelectOptions = MEAL_SLOTS.map(function(sl) {
    var selAttr = (sl.key === activeMealSlotFilter) ? " selected" : "";
    return "<option value=\"" + sl.key + "\"" + selAttr + ">" + sl.label + "</option>";
  }).join("");

  var weightHist = prof.weightHistory || [];
  var weightDiffSummary = "";
  if (weightHist.length >= 2) {
    var deltaW = Math.round((weightHist[0].weightKg - weightHist[1].weightKg) * 10) / 10;
    var signW = deltaW > 0 ? "+" : "";
    weightDiffSummary = " · Cambio vs anterior: <b>" + signW + deltaW + " kg</b>";
  }

  var weightHistHtml = weightHist.length === 0
    ? "<p style=\"font-size:0.76rem; color:var(--text-muted); margin-top:0.4rem;\">Aún no hay registros de peso guardados para " + escapeAttr(profileLabel) + ".</p>"
    : weightHist.slice(0, 12).map(function(wItem, idx) {
        var diffTxt = "";
        if (idx < weightHist.length - 1) {
          var dVal = Math.round((wItem.weightKg - weightHist[idx + 1].weightKg) * 10) / 10;
          diffTxt = " (" + (dVal > 0 ? "+" + dVal : dVal) + " kg)";
        }
        return "" +
          "<div class=\"history-item-card\" style=\"margin-bottom:0.4rem;\">" +
            "<div class=\"history-item-top\">" +
              "<span><b>" + wItem.weightKg + " kg</b><span style=\"font-size:0.72rem; color:var(--text-muted);\">" + escapeAttr(diffTxt) + (wItem.note ? " · " + escapeAttr(wItem.note) : "") + "</span></span>" +
              "<span style=\"display:flex; align-items:center; gap:0.5rem;\">" +
                "<span style=\"font-size:0.74rem; color:var(--text-muted);\">" + escapeAttr(wItem.date) + "</span>" +
                "<button class=\"inv-btn-mini\" style=\"font-size:0.68rem; color:#f87171;\" title=\"Borrar registro\" onclick=\"deleteBodyWeightEntry('" + escapeAttr(wItem.id) + "')\">✕</button>" +
              "</span>" +
            "</div>" +
          "</div>";
      }).join("");

  return "" +
    "<div class=\"card\" style=\"margin-bottom:0.85rem; border-color:#34d399; box-sizing:border-box;\">" +
      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;\">" +
        "<h3 style=\"font-size:1rem; color:#34d399;\">🧮 Calculadora Diaria · " + escapeAttr(profileLabel) + "</h3>" +
        "<span style=\"font-size:0.74rem; color:var(--text-muted);\">Fecha: " + escapeAttr(getTodayDateKey()) + " · " + (prof.autoCalcMaintenance ? "Mantenimiento auto (Mifflin)" : "Mantenimiento manual") + "</span>" +
      "</div>" +
      "<p style=\"font-size:0.74rem; color:var(--text-muted); margin-top:0.25rem;\">" + escapeAttr(tot.modeObj.desc) + "</p>" +

      "<div style=\"margin-top:0.6rem; padding:0.55rem; border-radius:8px; background:rgba(255,255,255,0.03); border:1px solid var(--border);\">" +
        "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap; margin-bottom:0.45rem;\">" +
          "<span style=\"font-size:0.76rem; font-weight:700; color:var(--accent);\">📏 Datos de " + escapeAttr(profileLabel) + " (editables)</span>" +
          "<button class=\"inv-btn-mini\" style=\"font-size:0.7rem;\" onclick=\"recalculateAutoMaintenanceNow()\">🔄 Recalcular auto</button>" +
        "</div>" +
        "<div style=\"display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:0.45rem; margin-bottom:0.45rem;\">" +
          "<div class=\"profile-form-group\" style=\"margin:0; min-width:0;\">" +
            "<label style=\"font-size:0.7rem;\">Peso (kg):</label>" +
            "<input type=\"number\" id=\"nut-weight-input\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" value=\"" + prof.weightKg + "\" step=\"0.1\" min=\"35\" max=\"300\" onchange=\"updateBodyProfileAndCalc(false)\">" +
          "</div>" +
          "<div class=\"profile-form-group\" style=\"margin:0; min-width:0;\">" +
            "<label style=\"font-size:0.7rem;\">Estatura (cm):</label>" +
            "<input type=\"number\" id=\"nut-height-input\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" value=\"" + prof.heightCm + "\" step=\"0.5\" min=\"120\" max=\"230\" onchange=\"updateBodyProfileAndCalc(false)\">" +
          "</div>" +
          "<div class=\"profile-form-group\" style=\"margin:0; min-width:0;\">" +
            "<label style=\"font-size:0.7rem;\">Edad:</label>" +
            "<input type=\"number\" id=\"nut-age-input\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" value=\"" + prof.age + "\" min=\"14\" max=\"105\" onchange=\"updateBodyProfileAndCalc(false)\">" +
          "</div>" +
        "</div>" +
        "<div class=\"profile-form-group\" style=\"margin:0; min-width:0;\">" +
          "<label style=\"font-size:0.7rem;\">Nivel de actividad:</label>" +
          "<select id=\"nut-activity-select\" class=\"mini-select\" style=\"width:100%; min-width:0; box-sizing:border-box;\" onchange=\"updateBodyProfileAndCalc(false)\">" +
            activityOptionsHtml +
          "</select>" +
        "</div>" +
      "</div>" +

      "<div class=\"location-toggle-bar\" style=\"margin-top:0.65rem; margin-bottom:0.75rem;\">" +
        modeButtonsHtml +
      "</div>" +

      "<div style=\"display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.55rem; margin-bottom:0.75rem;\">" +
        "<div class=\"profile-form-group\" style=\"margin:0; min-width:0;\">" +
          "<label style=\"font-size:0.74rem;\">Base mantenimiento (kcal):</label>" +
          "<input type=\"number\" id=\"nut-maint-input\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" value=\"" + tot.baseMaint + "\" min=\"800\" max=\"6000\" onchange=\"updateBodyProfileAndCalc(true)\">" +
        "</div>" +
        "<div class=\"profile-form-group\" style=\"margin:0; min-width:0;\">" +
          "<label style=\"font-size:0.74rem;\">Calorías del reloj hoy (kcal):</label>" +
          "<input type=\"number\" id=\"nut-watch-input\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" value=\"" + tot.watchKcal + "\" min=\"0\" max=\"8000\" onchange=\"updateBodyProfileAndCalc(false)\">" +
        "</div>" +
      "</div>" +

      "<div style=\"display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.6rem; margin-bottom:0.7rem;\">" +
        "<div style=\"padding:0.6rem; border-radius:8px; background:rgba(0,0,0,0.3); border:1px solid var(--border); min-width:0;\">" +
          "<div style=\"font-size:0.72rem; color:var(--text-muted);\">Consumidas hoy / Objetivo (" + escapeAttr(tot.modeObj.label) + ")</div>" +
          "<div style=\"font-size:1.15rem; font-weight:800; color:#fef08a; margin-top:0.15rem;\">" + tot.totalKcal + " / " + tot.targetKcal + " kcal</div>" +
          "<div style=\"font-size:0.74rem; margin-top:0.25rem;\">" + targetStatusHtml + "</div>" +
        "</div>" +
        "<div style=\"padding:0.6rem; border-radius:8px; background:rgba(0,0,0,0.3); border:1px solid var(--border); min-width:0;\">" +
          "<div style=\"font-size:0.72rem; color:var(--text-muted);\">Cruce con calorías del reloj</div>" +
          "<div style=\"font-size:1.15rem; font-weight:800; color:#a5b4fc; margin-top:0.15rem;\">" + (tot.netVsWatch >= 0 ? "+" + tot.netVsWatch : tot.netVsWatch) + " kcal</div>" +
          "<div style=\"font-size:0.74rem; margin-top:0.25rem;\">" + watchStatusHtml + "</div>" +
        "</div>" +
      "</div>" +

      "<div style=\"font-size:0.76rem; color:var(--text-muted); margin-bottom:0.65rem;\">" +
        "Macros del día: <b>P:</b> " + tot.totalProtein + "g · <b>HC:</b> " + tot.totalCarbs + "g · <b>Grasas:</b> " + tot.totalFat + "g" +
      "</div>" +

      "<div style=\"display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.45rem; margin-bottom:0.7rem;\">" +
        mealSummaryCards +
      "</div>" +

      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.45rem; flex-wrap:wrap;\">" +
        "<button class=\"btn-secondary\" style=\"font-size:0.72rem;\" onclick=\"resetTodayMealsAndWatch()\">🧹 Reiniciar comidas y reloj de hoy</button>" +
        "<button class=\"btn-secondary\" style=\"font-size:0.72rem;\" onclick=\"resetUserNutritionAndProfile()\">🔄 Reiniciar todo este perfil</button>" +
      "</div>" +
    "</div>" +

    "<div class=\"card\" style=\"margin-bottom:0.85rem; border-color:#fbbf24; box-sizing:border-box;\">" +
      "<h4 style=\"font-size:0.9rem; color:#fbbf24; margin-bottom:0.35rem;\">🍽️ Registrar Comida y Sumar al Cálculo</h4>" +
      "<p id=\"nut-autofill-hint\" style=\"font-size:0.72rem; color:var(--text-muted); margin-bottom:0.55rem;\">Escribe un alimento (ej. manzana, pavo, avena, arroz, huevo...) y gramos: se autocompletará y podrás editarlo.</p>" +

      "<div style=\"display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.45rem; margin-bottom:0.45rem;\">" +
        "<select id=\"nut-meal-slot\" class=\"mini-select\" style=\"width:100%; min-width:0; box-sizing:border-box;\" onchange=\"selectMealSlotFilter(this.value)\">" +
          slotSelectOptions +
        "</select>" +
        "<input type=\"text\" id=\"nut-food-grams\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" placeholder=\"Cantidad (ej. 150 g)\" oninput=\"autoFillFoodMacrosFromInput()\" onchange=\"autoFillFoodMacrosFromInput()\">" +
      "</div>" +

      "<div style=\"display:grid; grid-template-columns:minmax(0, 2fr) minmax(0, 1fr); gap:0.45rem; margin-bottom:0.45rem;\">" +
        "<input type=\"text\" id=\"nut-food-name\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" placeholder=\"Alimento o plato (ej. manzana, pavo, avena...)\" oninput=\"autoFillFoodMacrosFromInput()\" onchange=\"autoFillFoodMacrosFromInput()\">" +
        "<input type=\"number\" id=\"nut-food-kcal\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" placeholder=\"Kcal\" min=\"0\" step=\"1\">" +
      "</div>" +

      "<div style=\"display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:0.45rem; margin-bottom:0.6rem;\">" +
        "<input type=\"number\" id=\"nut-food-prot\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" placeholder=\"Prot (g)\" min=\"0\" step=\"0.5\">" +
        "<input type=\"number\" id=\"nut-food-carbs\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" placeholder=\"HC (g)\" min=\"0\" step=\"0.5\">" +
        "<input type=\"number\" id=\"nut-food-fat\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" placeholder=\"Grasa (g)\" min=\"0\" step=\"0.5\">" +
      "</div>" +

      "<button class=\"btn-submit\" style=\"width:100%; font-size:0.82rem;\" onclick=\"addMealFoodItem()\">➕ Añadir a " + escapeAttr(currentSlotObj.label) + "</button>" +

      "<div style=\"margin-top:0.85rem;\">" +
        "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap;\">" +
          "<span style=\"font-size:0.82rem; font-weight:700; color:var(--accent);\">Detalle de " + escapeAttr(currentSlotObj.label) + " (" + tot.bySlot[currentSlotObj.key] + " kcal)</span>" +
          (slotItems.length > 0 ? "<button class=\"inv-btn-mini\" style=\"font-size:0.68rem; color:#f87171;\" onclick=\"clearMealSlotItems('" + currentSlotObj.key + "')\">Vaciar comida</button>" : "") +
        "</div>" +
        slotItemsHtml +
      "</div>" +
    "</div>" +

    "<div class=\"card\" style=\"border-color:#60a5fa; box-sizing:border-box;\">" +
      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap; margin-bottom:0.45rem;\">" +
        "<h4 style=\"font-size:0.9rem; color:#93c5fd; margin:0;\">⚖️ Registro de Peso · " + escapeAttr(profileLabel) + "</h4>" +
        "<span style=\"font-size:0.74rem; color:var(--text-muted);\">Actual: <b>" + prof.weightKg + " kg</b>" + weightDiffSummary + "</span>" +
      "</div>" +

      "<div style=\"display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:0.45rem; margin-bottom:0.5rem;\">" +
        "<input type=\"number\" id=\"body-weight-entry-kg\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" placeholder=\"Peso (kg)\" step=\"0.1\" min=\"35\" max=\"300\" value=\"" + prof.weightKg + "\">" +
        "<input type=\"date\" id=\"body-weight-entry-date\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" value=\"" + escapeAttr(getTodayDateKey()) + "\">" +
        "<input type=\"text\" id=\"body-weight-entry-note\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" placeholder=\"Nota (opcional)\">" +
      "</div>" +

      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.45rem; flex-wrap:wrap;\">" +
        "<button class=\"btn-submit\" style=\"font-size:0.8rem;\" onclick=\"addBodyWeightEntry()\">💾 Guardar peso</button>" +
        (weightHist.length > 0 ? "<button class=\"btn-secondary\" style=\"font-size:0.72rem;\" onclick=\"clearBodyWeightHistory()\">🗑️ Borrar historial de peso</button>" : "") +
      "</div>" +

      "<div style=\"margin-top:0.7rem;\">" +
        weightHistHtml +
      "</div>" +
    "</div>";
}

/* =========================================================
   BANCO AMPLIO DE EJERCICIOS POR GRUPOS MUSCULARES
   ========================================================= */
var EXERCISE_DATABASE = {
  yo: {
    espalda: [
      { id: "ale_esp_1", name: "Remo Unilateral Apoyado con Mancuerna", tag: "Espalda / Tracción", anim: "🏋️‍♀️ Apoya mano y rodilla en banco. Espalda neutra.", desc: "4 series x 10-12 reps por lado. Control de bajada.", defaultWeight: "10-12 kg" },
      { id: "ale_esp_2", name: "Peso Muerto Rumano con Barra y Straps", tag: "Cadena Posterior", anim: "🏋️‍♀️ Agarre firme con straps. Bisagra de cadera limpia sin flexionar lumbar.", desc: "4 series x 8-10 reps.", defaultWeight: "25-35 kg" },
      { id: "ale_esp_3", name: "Remo Inclinado a 45° con Barra y Straps", tag: "Espalda Alta", anim: "🏋️‍♀️ Tracción continua llevando la barra hacia el ombligo.", desc: "4 series x 10 reps.", defaultWeight: "20-25 kg" },
      { id: "ale_esp_4", name: "Remo Doble en Suelo con Mancuernas", tag: "Tracción Casa", anim: "🧘‍♀️ Posición de flexión o cuadrupedia. Remo alterno tirando al costado.", desc: "3 series x 12 reps.", defaultWeight: "8-10 kg" },
      { id: "ale_esp_5", name: "Pull-over con Mancuerna en Esterilla", tag: "Dorsal / Expansión", anim: "🧘‍♀️ Tendida supina. Brazo semi-extendido llevando mancuerna atrás.", desc: "3 series x 12 reps.", defaultWeight: "10 kg" },
      { id: "ale_esp_6", name: "Paseo del Granjero (Farmer Carry) con Mancuernas", tag: "Agarre / Postura", anim: "🚶‍♀️ Camina con postura erguida apretando escápulas y core.", desc: "4 series x 40 segundos.", defaultWeight: "12-14 kg" },
      { id: "ale_esp_7", name: "Remo al Pecho Tipo Seal en Banco/Silla", tag: "Dorsal aislado", anim: "🏋️‍♀️ Pecho apoyado firmemente. Eleva codos hacia atrás.", desc: "3 series x 12 reps.", defaultWeight: "8-10 kg" },
      { id: "ale_esp_8", name: "Pájaros con Mancuernas para Deltoides Posterior", tag: "Espalda Alta", anim: "🧘‍♀️ Tronco inclinado adelante. Apertura lateral de codos.", desc: "3 series x 15 reps.", defaultWeight: "4-6 kg" },
      { id: "ale_esp_9", name: "Remo Renegado Alterno con Mancuernas", tag: "Espalda / Anti-Rotación", anim: "🧘‍♀️ Plancha alta apoyada en mancuernas. Rema sin girar cadera.", desc: "3 series x 8 reps/lado.", defaultWeight: "8-10 kg" },
      { id: "ale_esp_10", name: "Remo con Barra Agarre Supino y Straps", tag: "Dorsal Inferior", anim: "🏋️‍♀️ Palmas hacia arriba con straps. Tira hacia cadera baja.", desc: "4 series x 10 reps.", defaultWeight: "20-30 kg" }
    ],
    piernas: [
      { id: "ale_pie_1", name: "Sentadilla Goblet con Mancuerna o Disco", tag: "Cuádriceps / Glúteo", anim: "🦵 Peso abrazado al pecho. Bajada profunda y firme.", desc: "4 series x 10-12 reps.", defaultWeight: "12-16 kg" },
      { id: "ale_pie_2", name: "Zancadas Atrás Alternas con Mancuernas", tag: "Piernas / Estabilidad", anim: "🦵 Paso largo atrás manteniendo torso recto.", desc: "3 series x 10 reps por pierna.", defaultWeight: "8-10 kg" },
      { id: "ale_pie_3", name: "Hip Thrust / Puente de Glúteo en Suelo con Barra", tag: "Cadena Posterior", anim: "🍑 Escápulas sostenidas o suelo. Empuje potente de cadera.", desc: "4 series x 12 reps.", defaultWeight: "30-40 kg" },
      { id: "ale_pie_4", name: "Sentadilla Búlgara apoyando Pie Trasero", tag: "Unilateral Piernas", anim: "🦵 Bajada vertical suave sintiendo trabajo en glúteo.", desc: "3 series x 10 reps/pierna.", defaultWeight: "6-8 kg" },
      { id: "ale_pie_5", name: "Peso Muerto Sumo con Disco Pesado", tag: "Aductores / Glúteos", anim: "🦵 Pies abiertos 45°. Bajada vertical con espalda recta.", desc: "4 series x 10 reps.", defaultWeight: "15-20 kg" }
    ],
    pecho: [
      { id: "ale_pec_1", name: "Floor Press (Press Suelo) con Mancuernas", tag: "Pecho / Tríceps", anim: "🧘‍♀️ Tumbada en esterilla. Extensión vertical hasta bloquear codos.", desc: "4 series x 10-12 reps.", defaultWeight: "10-14 kg" },
      { id: "ale_pec_2", name: "Press Banca Inclinado con Mancuernas", tag: "Pecho Superior", anim: "🏋️‍♀️ Respaldo elevado. Empuje controlado sin forzar hombros.", desc: "3 series x 10 reps.", defaultWeight: "10-12 kg" },
      { id: "ale_pec_3", name: "Aperturas en Esterilla con Mancuernas", tag: "Pecho Aislamiento", anim: "🧘‍♀️ Brazos semi-flectados. Apertura lateral amplia.", desc: "3 series x 12-15 reps.", defaultWeight: "6-8 kg" }
    ],
    hombros: [
      { id: "ale_hom_1", name: "Press Militar Sentada con Mancuernas", tag: "Hombros / Empuje", anim: "🏋️‍♀️ Espalda pegada al respaldo. Empuje vertical controlado.", desc: "4 series x 10 reps.", defaultWeight: "8-10 kg" },
      { id: "ale_hom_2", name: "Elevaciones Laterales Estrictas", tag: "Deltoides Medio", anim: "🧘‍♀️ Subida hasta la altura de los hombros sin balanceo.", desc: "4 series x 12-15 reps.", defaultWeight: "4-6 kg" },
      { id: "ale_hom_3", name: "Press Arnold con Mancuernas", tag: "Hombros Completo", anim: "🔄 Rotación de muñeca desde agarre supino a prono.", desc: "3 series x 10 reps.", defaultWeight: "7-9 kg" }
    ],
    core: [
      { id: "ale_cor_1", name: "Bird-Dog Cruzado en Esterilla", tag: "Core Profundo", anim: "🧘‍♀️ Cuadrupedia. Extensión de brazo y pierna contraria.", desc: "3 series x 10 reps/lado. Pausa 2 seg.", defaultWeight: "Peso corporal" },
      { id: "ale_cor_2", name: "Press Pallof con Goma de Resistencia", tag: "Anti-Rotación", anim: "🔄 Tracción lateral de la banda empujando al frente.", desc: "3 series x 12 reps/lado.", defaultWeight: "Banda media" },
      { id: "ale_cor_3", name: "Plancha Abdominal Isométrica", tag: "Estabilidad Lumbar", anim: "🧘‍♀️ Apoyo en antebrazos y puntas sin hundir cadera.", desc: "3 series x 45 segundos.", defaultWeight: "Peso corporal" }
    ],
    crossfit: [
      { id: "ale_cf_1", name: "AMRAP 15' · Thrusters + Swings + Burpees Casa", tag: "WOD Funcional", anim: "🔥 10 Thrusters + 12 Swings con Mancuerna + 8 Burpees suave x 15 min.", desc: "Máximas rondas en 15 min a ritmo constante.", defaultWeight: "Mancuernas 8 kg" },
      { id: "ale_cf_2", name: "Circuito HYROX · Zancadas + Push Press + Plancha", tag: "HYROX Express", anim: "🔥 4 Rondas: 20 Zancadas con pesas + 15 Push Press + 1 min Plancha.", desc: "90s descanso entre rondas.", defaultWeight: "Mancuernas 8-10 kg" }
    ]
  },
  clara: {
    gym: {
      info: "Enfoque Clara (Gimnasio): Equipamiento completo de gimnasio, poleas, máquinas y pesos libres.",
      espalda: [
        { id: "c_gym_esp_1", name: "Jalón al Pecho en Polea Alta", tag: "Espalda / Cinto 12kg", anim: "🛡️ Tracción controlada con agarre ancho hacia el esternón.", desc: "4 series x 10-12 rep.", defaultWeight: "25-30 kg" },
        { id: "c_gym_esp_2", name: "Remo en Polea Baja Sentada", tag: "Espalda Media", anim: "🏋️‍♀️ Pecho alto, tira hacia el abdomen juntando escápulas.", desc: "4 series x 10-12 rep.", defaultWeight: "25-35 kg" },
        { id: "c_gym_esp_3", name: "Paseo del Granjero Asimétrico en Sala", tag: "Estabilidad Policial", anim: "🚶‍♀️ Mancuerna pesada en una mano, caminata firme sin inclinarte.", desc: "3 series x 30 seg/lado.", defaultWeight: "14-18 kg" }
      ],
      piernas: [
        { id: "c_gym_pie_1", name: "Extensión de Cuádriceps en Máquina", tag: "Cuádriceps", anim: "🦵 Extensión fluida hasta casi bloquear con control.", desc: "3 series x 12-15 rep.", defaultWeight: "20-30 kg" },
        { id: "c_gym_pie_2", name: "Prensa Inclinada de Piernas", tag: "Fuerza Tren Inferior", anim: "🦵 Pies al ancho de hombros, bajada controlada.", desc: "4 series x 10-12 rep.", defaultWeight: "60-90 kg" }
      ],
      pecho: [
        { id: "c_gym_pec_1", name: "Empuje en Poleas al Frente / Pecho", tag: "Pecho / Control", anim: "🛡️ Empuje equilibrado con core firme.", desc: "3 series x 12 rep.", defaultWeight: "7.5-10 kg/lado" }
      ],
      hombros: [
        { id: "c_gym_hom_1", name: "Press Hombros en Máquina o Mancuernas", tag: "Hombros", anim: "🏋️‍♀️ Espalda apoyada, empuje vertical sin arquear lumbar.", desc: "4 series x 10-12 rep.", defaultWeight: "10-16 kg" }
      ],
      core: [
        { id: "c_gym_cor_1", name: "Abdomen en Polea Alta hacia Delante", tag: "Core Cinto", anim: "🧘‍♀️ Flexión de tronco usando abdomen sin tirar de brazos.", desc: "3 series x 15 rep.", defaultWeight: "15-25 kg" },
        { id: "c_gym_cor_2", name: "Plancha Abdominal Isométrica", tag: "Faja Core", anim: "🧘‍♀️ Apoyo en antebrazos sin hundir cadera.", desc: "3 series x 45-60 seg.", defaultWeight: "Peso corporal" }
      ],
      funcional: [
        { id: "c_gym_fun_1", name: "Cinta de Correr · Ritmo Constante / Intervalos", tag: "Cardio / Resistencia", anim: "🏃‍♀️ Carrera o trote controlado manteniendo buena postura.", desc: "15-20 min o 2-3 km.", defaultWeight: "Ritmo propio" }
      ]
    },
    casa: {
      info: "Enfoque Clara (En Casa): Mancuernas ajustables, gomas elásticas, straps y esterilla.",
      espalda: [
        { id: "c_cas_esp_1", name: "Remo con Mancuernas y Straps", tag: "Protección Lumbar", anim: "🏋️‍♀️ Inclinada 45°. Straps para no agotar el agarre.", desc: "4 series x 12 rep.", defaultWeight: "8-12 kg/lado" }
      ],
      piernas: [
        { id: "c_cas_pie_1", name: "Sentadilla Búlgara en Silla o Sofá", tag: "Tren Inferior Potente", anim: "🦵 Pie trasero apoyado, bajada vertical controlada.", desc: "3 series x 10 rep/pierna.", defaultWeight: "6-10 kg" }
      ],
      pecho: [
        { id: "c_cas_pec_1", name: "Floor Press con Mancuernas en Esterilla", tag: "Pecho / Tríceps", anim: "🧘‍♀️ Bajada controlada hasta apoyar codos.", desc: "4 series x 12 rep.", defaultWeight: "8-12 kg" }
      ],
      hombros: [
        { id: "c_cas_hom_1", name: "Press Militar con Mancuernas", tag: "Hombros", anim: "🏋️‍♀️ Empuje vertical controlado sin arquear la espalda.", desc: "4 series x 10-12 rep.", defaultWeight: "7-10 kg" }
      ],
      core: [
        { id: "c_cas_cor_1", name: "Plancha Abdominal en Esterilla", tag: "Faja Core", anim: "🧘‍♀️ Antebrazos apoyados, abdomen activo.", desc: "3 series x 40-60 seg.", defaultWeight: "Peso corporal" }
      ],
      funcional: [
        { id: "c_cas_fun_1", name: "Circuito Casa · Sentadilla + Remo + Plancha", tag: "Acondicionamiento", anim: "🔥 4 rondas completas.", desc: "Descanso de 60s entre rondas.", defaultWeight: "8-10 kg" }
      ]
    }
  }
};

/* =========================================================
   REGISTRO DE CARGAS PARA EVALUACIÓN EN PROGRESOS
   ========================================================= */

function getCurrentRoutineExercisesForProgress(userKey) {
  if (userKey === "clara") {
    return getClaraGeneratedExercisesForSelectedGroups().map(function(ex) {
      return {
        id: ex.id,
        name: ex.name,
        tag: ex.tag,
        weight: (workoutUserWeights[ex.id] || ex.defaultWeight || "").trim(),
        completed: !!checkedExercises[ex.id]
      };
    });
  }

  return getGeneratedExercisesForSelectedGroups().map(function(ex) {
    return {
      id: ex.id,
      name: ex.name,
      tag: ex.tag,
      weight: (workoutUserWeights[ex.id] || ex.defaultWeight || "").trim(),
      completed: !!checkedExercises[ex.id]
    };
  });
}

function recordSessionLoadsForProgress(userKey, zoneName, statusText, dateStr) {
  var profileKey = (userKey === "clara") ? "clara" : "yo";
  var items = getCurrentRoutineExercisesForProgress(profileKey);
  var nonEmpty = items.filter(function(it) { return it.weight.length > 0; });

  var summaryText = nonEmpty.length > 0
    ? nonEmpty.map(function(it) { return it.name + ": " + it.weight; }).join(" | ")
    : "Sin carga anotada";

  if (!workoutProgressLoads[profileKey]) workoutProgressLoads[profileKey] = [];
  workoutProgressLoads[profileKey].unshift({
    id: "prog_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    date: dateStr,
    timestamp: Date.now(),
    zone: zoneName,
    status: statusText,
    summary: summaryText,
    exercises: items
  });

  if (workoutProgressLoads[profileKey].length > 100) {
    workoutProgressLoads[profileKey].length = 100;
  }

  saveWorkoutProgressLoads();
  return summaryText;
}

function getWorkoutProgressLoadsReport(userKey) {
  var profileKey = (userKey === "clara") ? "clara" : (currentUser || "yo");
  return workoutProgressLoads[profileKey] || [];
}

function deleteWorkoutProgressEntry(userKey, entryIndex) {
  var profileKey = (userKey === "clara") ? "clara" : (currentUser || "yo");
  var list = workoutProgressLoads[profileKey] || [];
  if (entryIndex >= 0 && entryIndex < list.length) {
    list.splice(entryIndex, 1);
    workoutProgressLoads[profileKey] = list;
    saveWorkoutProgressLoads();
    renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
  }
}

function clearWorkoutProgressHistory(userKey) {
  var profileKey = (userKey === "clara") ? "clara" : (currentUser || "yo");
  workoutProgressLoads[profileKey] = [];
  saveWorkoutProgressLoads();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

/* =========================================================
   GENERADOR DE 80 RUTINAS DIFERENTES POR GRUPO MUSCULAR
   ========================================================= */

var VARIANT_PACING_MODES = [
  { name: "Ritmo Controlado", note: "Bajada en 3 seg y pausa limpia arriba." },
  { name: "Volumen Progresivo", note: "Enfoque en acumular repeticiones efectivas." },
  { name: "Tensión Continua", note: "Sin bloquear articulaciones en los cambios de fase." },
  { name: "Fuerza y Firmeza", note: "Prioriza técnica sólida antes de subir peso." },
  { name: "Densidad Ligera", note: "Descansos breves de 45-60 seg manteniendo forma." }
];

function buildVariantRoutineFromList(sourceList, fallbackList, grpKey, variantNum, idPrefix) {
  var list = (Array.isArray(sourceList) && sourceList.length > 0) ? sourceList : fallbackList;
  var safeVariant = ((variantNum - 1) % ROUTINES_PER_GROUP_COUNT) + 1;
  var pacing = VARIANT_PACING_MODES[(safeVariant - 1) % VARIANT_PACING_MODES.length];
  var countToPick = Math.min(list.length, 4 + ((safeVariant + grpKey.length) % 3));
  var step = 1 + (safeVariant % Math.max(1, list.length - 1));
  var startIdx = (safeVariant * 3 + grpKey.length) % list.length;

  var picked = [];
  var usedIdx = {};
  var cursor = startIdx;
  var guard = 0;

  while (picked.length < countToPick && guard < list.length * 4) {
    var idx = cursor % list.length;
    if (!usedIdx[idx]) {
      usedIdx[idx] = true;
      var baseEx = list[idx];
      picked.push({
        id: baseEx.id + "_" + idPrefix + "_v" + safeVariant,
        name: baseEx.name + " · Variación #" + safeVariant,
        tag: baseEx.tag + " · " + pacing.name,
        anim: baseEx.anim,
        desc: baseEx.desc + " (" + pacing.note + ")",
        defaultWeight: baseEx.defaultWeight
      });
    }
    cursor += step;
    guard++;
  }

  return picked;
}

function buildVariantRoutineForGroup(grpKey, variantNum) {
  var dbYo = EXERCISE_DATABASE.yo;
  return buildVariantRoutineFromList(dbYo[grpKey], dbYo.espalda, grpKey, variantNum, "ale");
}

function getGeneratedExercisesForSelectedGroups() {
  var groupsToUse = (selectedGroups && selectedGroups.length > 0) ? selectedGroups : ["espalda"];
  var combined = [];
  for (var i = 0; i < groupsToUse.length; i++) {
    combined = combined.concat(buildVariantRoutineForGroup(groupsToUse[i], currentRoutineVariant));
  }
  return combined;
}

function generateNewDynamicRoutine() {
  currentRoutineVariant = (currentRoutineVariant % ROUTINES_PER_GROUP_COUNT) + 1;
  saveRoutineVariant();
  renderWorkoutSubmodules(document.getElementById('seccion-dinamica'));
}

function getClaraLocationPool() {
  var claraDb = EXERCISE_DATABASE.clara;
  return (currentWorkoutLocation === "casa") ? claraDb.casa : claraDb.gym;
}

function buildClaraVariantRoutineForGroup(grpKey, variantNum) {
  var locPool = getClaraLocationPool();
  var fallback = locPool.espalda || locPool.piernas || EXERCISE_DATABASE.yo.espalda;
  var sourceList = locPool[grpKey] || fallback;
  return buildVariantRoutineFromList(sourceList, fallback, grpKey, variantNum, "clara_" + currentWorkoutLocation);
}

function getClaraGeneratedExercisesForSelectedGroups() {
  var groupsToUse = (claraSelectedGroups && claraSelectedGroups.length > 0) ? claraSelectedGroups : ["espalda"];
  var combined = [];
  for (var i = 0; i < groupsToUse.length; i++) {
    combined = combined.concat(buildClaraVariantRoutineForGroup(groupsToUse[i], claraRoutineVariant));
  }
  return combined;
}

function generateClaraDynamicRoutine() {
  claraRoutineVariant = (claraRoutineVariant % ROUTINES_PER_GROUP_COUNT) + 1;
  saveClaraRoutineVariant();
  renderWorkoutSubmodules(document.getElementById('seccion-dinamica'));
}

function toggleClaraGroupSelection(groupKey) {
  var idx = claraSelectedGroups.indexOf(groupKey);
  if (idx !== -1) {
    if (claraSelectedGroups.length > 1) claraSelectedGroups.splice(idx, 1);
  } else {
    claraSelectedGroups.push(groupKey);
  }
  saveClaraSelectedGroups();
  renderWorkoutSubmodules(document.getElementById('seccion-dinamica'));
}

/* =========================================================
   COMPETICIÓN / DUELO SEMANAL Y MENSUAL (ALEJANDRA VS CLARA)
   ========================================================= */

function computeWeekWinnerLabel(yoPts, claraPts) {
  if (yoPts > claraPts) return "Ganó Alejandra";
  if (claraPts > yoPts) return "Ganó Clara";
  return "Empate";
}

function ensureWeekBucketInDuel(wkInfo) {
  if (!workoutDuelState.weeks) workoutDuelState.weeks = {};
  if (!workoutDuelState.weeks[wkInfo.key]) {
    workoutDuelState.weeks[wkInfo.key] = {
      key: wkInfo.key,
      label: wkInfo.label,
      weekNo: wkInfo.weekNo,
      year: wkInfo.year,
      monthKey: wkInfo.monthKey,
      monthLabel: wkInfo.monthLabel,
      yoPts: 0,
      claraPts: 0,
      winner: "Empate"
    };
  }
  var b = workoutDuelState.weeks[wkInfo.key];
  b.winner = computeWeekWinnerLabel(b.yoPts, b.claraPts);
  return b;
}

function buildMonthlySummaryFromWeeks() {
  var weeksObj = workoutDuelState.weeks || {};
  var keys = Object.keys(weeksObj);
  var monthsMap = {};

  for (var i = 0; i < keys.length; i++) {
    var w = weeksObj[keys[i]];
    var mKey = w.monthKey || "general";
    if (!monthsMap[mKey]) {
      monthsMap[mKey] = {
        monthKey: mKey,
        monthLabel: w.monthLabel || mKey,
        aleWins: 0,
        claraWins: 0,
        ties: 0,
        weeksCount: 0
      };
    }
    var m = monthsMap[mKey];
    m.weeksCount += 1;
    var winner = computeWeekWinnerLabel(w.yoPts, w.claraPts);
    if (winner === "Ganó Alejandra") m.aleWins += 1;
    else if (winner === "Ganó Clara") m.claraWins += 1;
    else m.ties += 1;
  }

  return Object.keys(monthsMap).sort().reverse().map(function(k) {
    var m = monthsMap[k];
    var verdict = "Empate mensual 🤝";
    if (m.aleWins > m.claraWins) verdict = "Gana el mes Alejandra 🔥";
    else if (m.claraWins > m.aleWins) verdict = "Gana el mes Clara 💪";
    return {
      monthLabel: m.monthLabel,
      aleWins: m.aleWins,
      claraWins: m.claraWins,
      ties: m.ties,
      weeksCount: m.weeksCount,
      verdict: verdict
    };
  });
}

function deleteDuelHistoryEntry(idx) {
  if (!Array.isArray(workoutDuelState.history)) return;
  if (idx < 0 || idx >= workoutDuelState.history.length) return;
  workoutDuelState.history.splice(idx, 1);
  saveWorkoutDuelState();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function clearDuelHistoryOnly() {
  workoutDuelState.history = [];
  saveWorkoutDuelState();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function renderWorkoutDuelSection() {
  var d = workoutDuelState;
  var alePins = countUserPinsStats("yo");
  var claraPins = countUserPinsStats("clara");
  var aleStreak = evaluateWeeklyStreakState("yo");
  var claraStreak = evaluateWeeklyStreakState("clara");
  var curWkInfo = getISOWeekInfo(new Date());
  var curWkBucket = ensureWeekBucketInDuel(curWkInfo);

  var leaderText = "Empate reñido 🤝";
  if (d.yoPts > d.claraPts) leaderText = "Alejandra por delante 🔥 (+" + (d.yoPts - d.claraPts) + " pts)";
  else if (d.claraPts > d.yoPts) leaderText = "Clara por delante 💪 (+" + (d.claraPts - d.yoPts) + " pts)";

  var weekKeys = Object.keys(d.weeks || {}).sort().reverse();
  var weeksHtml = weekKeys.length === 0
    ? "<p style=\"font-size:0.76rem; color:var(--text-muted); margin-top:0.4rem;\">Aún no hay semanas registradas.</p>"
    : weekKeys.slice(0, 10).map(function(wkKey) {
        var wk = d.weeks[wkKey];
        var wLabel = computeWeekWinnerLabel(wk.yoPts, wk.claraPts);
        return "<div class=\"history-item-card\" style=\"margin-bottom:0.4rem;\">" +
                 "<div class=\"history-item-top\">" +
                   "<span><b>" + escapeAttr(wk.label) + "</b> · Ale: " + wk.yoPts + " pts vs Clara: " + wk.claraPts + " pts</span>" +
                   "<span style=\"font-weight:700;\">" + escapeAttr(wLabel) + "</span>" +
                 "</div>" +
               "</div>";
      }).join("");

  var monthsList = buildMonthlySummaryFromWeeks();
  var monthsHtml = monthsList.length === 0
    ? "<p style=\"font-size:0.76rem; color:var(--text-muted); margin-top:0.4rem;\">El cierre mensual se irá acumulando con las semanas registradas.</p>"
    : monthsList.map(function(m) {
        return "<div class=\"history-item-card\" style=\"margin-bottom:0.4rem;\">" +
                 "<div class=\"history-item-top\">" +
                   "<span><b>" + escapeAttr(m.monthLabel) + "</b> (" + m.weeksCount + " sem: Ale " + m.aleWins + " · Clara " + m.claraWins + " · Empates " + m.ties + ")</span>" +
                   "<span style=\"font-weight:700;\">" + escapeAttr(m.verdict) + "</span>" +
                 "</div>" +
               "</div>";
      }).join("");

  var histHtml = d.history.length === 0
    ? "<p style=\"font-size:0.76rem; color:var(--text-muted); margin-top:0.4rem;\">Los puntos se suman automáticamente cuando registráis sesiones o completáis la racha semanal.</p>"
    : d.history.slice(0, 12).map(function(entry, idx) {
        return "<div class=\"history-item-card\" style=\"margin-bottom:0.4rem;\">" +
                 "<div class=\"history-item-top\">" +
                   "<span><b>" + escapeAttr(entry.who) + "</b> · " + escapeAttr(entry.action) + "</span>" +
                   "<span style=\"display:flex; align-items:center; gap:0.45rem;\">" +
                     "<span>+" + entry.pts + " pts · " + escapeAttr(entry.date) + "</span>" +
                     "<button class=\"inv-btn-mini\" style=\"font-size:0.68rem; color:#f87171;\" title=\"Borrar entrada\" onclick=\"deleteDuelHistoryEntry(" + idx + ")\">✕</button>" +
                   "</span>" +
                 "</div>" +
               "</div>";
      }).join("");

  return "" +
    "<div class=\"card\" style=\"margin-bottom:0.85rem; border-color:#a855f7;\">" +
      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;\">" +
        "<h3 style=\"font-size:1rem; color:var(--accent);\">⚔️ Reto de Entrenamiento · Alejandra vs Clara</h3>" +
        "<span style=\"font-size:0.76rem; font-weight:700; color:#fbbf24;\">" + leaderText + "</span>" +
      "</div>" +
      "<p style=\"font-size:0.74rem; color:var(--text-muted); margin-top:0.25rem;\">" + escapeAttr(curWkInfo.label) + " en curso · Estado actual: <b>" + escapeAttr(computeWeekWinnerLabel(curWkBucket.yoPts, curWkBucket.claraPts)) + "</b> (🟢 +20, 🟡 +15, 🔴 +12 · Racha semanal 3 días: +10 pts).</p>" +
      "<div style=\"display:grid; grid-template-columns:1fr 1fr; gap:0.65rem; margin-top:0.75rem;\">" +
        "<div style=\"padding:0.65rem; border-radius:10px; background:rgba(99,102,241,0.12); border:1px solid rgba(99,102,241,0.35);\">" +
          "<div style=\"font-size:0.8rem; color:var(--text-muted);\">Alejandra</div>" +
          "<div style=\"font-size:1.35rem; font-weight:800; color:#a5b4fc;\">" + d.yoPts + " pts</div>" +
          "<div style=\"font-size:0.74rem; color:#c7d2fe; margin-top:0.35rem;\">🏅 Pines: <b>" + alePins.total + "</b> · Racha: 🔥 <b>" + aleStreak.weeklySessions + "/" + WEEKLY_GOAL_SESSIONS + "</b> (total " + aleStreak.currentStreak + ")</div>" +
        "</div>" +
        "<div style=\"padding:0.65rem; border-radius:10px; background:rgba(236,72,153,0.12); border:1px solid rgba(236,72,153,0.35);\">" +
          "<div style=\"font-size:0.8rem; color:var(--text-muted);\">Clara</div>" +
          "<div style=\"font-size:1.35rem; font-weight:800; color:#f9a8d4;\">" + d.claraPts + " pts</div>" +
          "<div style=\"font-size:0.74rem; color:#fbcfe8; margin-top:0.35rem;\">🏅 Pines: <b>" + claraPins.total + "</b> · Racha: 🔥 <b>" + claraStreak.weeklySessions + "/" + WEEKLY_GOAL_SESSIONS + "</b> (total " + claraStreak.currentStreak + ")</div>" +
        "</div>" +
      "</div>" +
      "<div style=\"margin-top:0.75rem; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;\">" +
        "<button class=\"btn-secondary\" style=\"font-size:0.72rem;\" onclick=\"resetWorkoutStreaksOnly()\">🔥 Reiniciar racha</button>" +
        "<button class=\"btn-secondary\" style=\"font-size:0.72rem;\" onclick=\"clearDuelHistoryOnly()\">🧹 Limpiar historial</button>" +
        "<button class=\"btn-secondary\" style=\"font-size:0.72rem;\" onclick=\"resetWorkoutDuel()\">🔄 Reiniciar marcador</button>" +
      "</div>" +
    "</div>" +

    "<div class=\"card\" style=\"margin-bottom:0.85rem;\">" +
      "<h4 style=\"font-size:0.85rem; color:var(--accent);\">📅 Resultado por Semana (Lunes a Domingo)</h4>" +
      weeksHtml +
    "</div>" +

    "<div class=\"card\" style=\"margin-bottom:0.85rem;\">" +
      "<h4 style=\"font-size:0.85rem; color:var(--accent);\">🗓️ Resumen Mensual (Suma de Semanas)</h4>" +
      monthsHtml +
    "</div>" +

    "<div class=\"card\">" +
      "<h4 style=\"font-size:0.85rem; color:var(--accent);\">🏅 Registro Automático de Puntos</h4>" +
      histHtml +
    "</div>";
}

function awardAutomaticDuelPointsForSession(userKey, statusText, extraStreakBonus) {
  var whoName = (userKey === "clara") ? "Clara" : "Alejandra";
  var pts = 15;
  if (statusText.indexOf("Excelente") !== -1) pts = 20;
  else if (statusText.indexOf("Molestia") !== -1) pts = 12;

  if (extraStreakBonus) pts += 10;

  var wkInfo = getISOWeekInfo(new Date());
  var bucket = ensureWeekBucketInDuel(wkInfo);

  if (userKey === "clara") {
    workoutDuelState.claraPts += pts;
    bucket.claraPts += pts;
  } else {
    workoutDuelState.yoPts += pts;
    bucket.yoPts += pts;
  }
  bucket.winner = computeWeekWinnerLabel(bucket.yoPts, bucket.claraPts);

  var actionText = "Sesión registrada (" + statusText + ")" + (extraStreakBonus ? " + Bonificación Racha Semanal (+10)" : "");

  workoutDuelState.history.unshift({
    who: whoName,
    action: actionText,
    pts: pts,
    date: new Date().toLocaleDateString("es-ES")
  });
  saveWorkoutDuelState();
}

function resetWorkoutDuel() {
  workoutDuelState = { yoPts: 0, claraPts: 0, history: [], weeks: {} };
  saveWorkoutDuelState();
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function switchWorkoutSubTab(tabKey) {
  currentWorkoutSubTab = tabKey;
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function renderWorkoutSubNavBar(activeKey) {
  return "" +
    "<div class=\"battle-tabs\" style=\"margin-bottom:0.75rem;\">" +
      "<button class=\"battle-tab-btn " + (activeKey === "rutina" ? "active" : "") + "\" onclick=\"switchWorkoutSubTab('rutina')\">🏋️ Rutina y Pines</button>" +
      "<button class=\"battle-tab-btn " + (activeKey === "nutricion" ? "active" : "") + "\" onclick=\"switchWorkoutSubTab('nutricion')\">🧮 Calculadora y Comidas</button>" +
      "<button class=\"battle-tab-btn " + (activeKey === "duelo" ? "active" : "") + "\" onclick=\"switchWorkoutSubTab('duelo')\">⚔️ Reto</button>" +
    "</div>";
}

/* =========================================================
   RENDERIZADO PRINCIPAL DEL MÓDULO DE ENTRENAMIENTO
   ========================================================= */

function renderWorkoutSubmodules(container) {
  var host = container || document.getElementById('seccion-dinamica');
  if (!host) return;

  if (currentWorkoutSubTab === "nutricion") {
    host.innerHTML = renderWorkoutSubNavBar("nutricion") + renderNutritionAndMealsSection();
    return;
  }

  if (currentWorkoutSubTab === "duelo") {
    host.innerHTML = renderWorkoutSubNavBar("duelo") + renderWorkoutDuelSection();
    return;
  }

  if (currentUser === 'clara') {
    renderClaraWorkoutModule(host);
  } else {
    renderAlejandraWorkoutModule(host);
  }
}

/* ---------------------------------------------------------
   MÓDULO DE CLARA (SELECCIÓN DE GRUPOS + GIMNASIO / CASA)
   --------------------------------------------------------- */
function renderClaraWorkoutModule(container) {
  var streakInfo = evaluateWeeklyStreakState("clara");
  var locPool = getClaraLocationPool();
  var stats = countUserPinsStats("clara");
  var userPinMap = toggledPins.clara || {};

  var groupsInfo = [
    { key: "espalda", label: "Espalda / Tracción 🏋️‍♀️" },
    { key: "piernas", label: "Piernas & Glúteos 🦵" },
    { key: "pecho", label: "Pecho / Empuje 🧘‍♀️" },
    { key: "hombros", label: "Hombros 🛡️" },
    { key: "core", label: "Core & Protección 🧘" },
    { key: "funcional", label: "Cardio / Funcional 🔥" }
  ];

  var html = '' +
    renderWorkoutSubNavBar("rutina") +

    '<div class="battle-header-card" style="background: linear-gradient(135deg, rgba(236,72,153,0.2) 0%, rgba(99,102,241,0.2) 100%); border-color: #ec4899;">' +
      '<h3 style="font-size:1.1rem; margin-bottom:0.2rem;">Plan de Entrenamiento - Clara</h3>' +
      '<p style="font-size:0.75rem; color:var(--text-muted);">' + escapeAttr(locPool.info) + '</p>' +
    '</div>' +

    '<div class="location-toggle-bar">' +
      '<button class="loc-btn ' + (currentWorkoutLocation === 'gym' ? 'active' : '') + '" onclick="switchWorkoutLocation(\'gym\')">🏋️‍♀️ Gimnasio</button>' +
      '<button class="loc-btn ' + (currentWorkoutLocation === 'casa' ? 'active' : '') + '" onclick="switchWorkoutLocation(\'casa\')">🏠 En Casa</button>' +
    '</div>' +

    '<div class="card" style="margin-bottom:0.75rem;">' +
      '<h4 style="font-size:0.85rem; color:var(--accent); margin-bottom:0.5rem;">🎯 Selección de Grupos Musculares para Hoy</h4>' +
      '<div style="display:grid; grid-template-columns:1fr 1fr; gap:0.4rem;">';

  for (var g = 0; g < groupsInfo.length; g++) {
    var grp = groupsInfo[g];
    var isChecked = claraSelectedGroups.indexOf(grp.key) !== -1;
    html += '<label style="font-size:0.8rem; display:flex; align-items:center; gap:0.4rem; cursor:pointer;">' +
              '<input type="checkbox" ' + (isChecked ? 'checked' : '') + ' onchange="toggleClaraGroupSelection(\'' + grp.key + '\')">' +
              '<span>' + grp.label + '</span>' +
            '</label>';
  }

  html += '</div>' +
          '<button class="btn-submit" style="width:100%; margin-top:0.75rem; font-size:0.82rem;" onclick="generateClaraDynamicRoutine()">⚡ Generar Nueva Rutina Variada (Variación #' + claraRoutineVariant + ' de ' + ROUTINES_PER_GROUP_COUNT + ')</button>' +
        '</div>' +

    '<div class="rewards-card">' +
      '<div class="rewards-header">' +
        '<span id="trn-pins-counter-clara">🏆 Pines Progresivos (' + stats.total + ' / ' + PINS_TOTAL_COUNT + ' marcados)</span>' +
        '<span>Racha Semanal: 🔥 <b>' + streakInfo.weeklySessions + '/' + WEEKLY_GOAL_SESSIONS + '</b> días</span>' +
      '</div>' +
      '<p style="font-size:0.72rem; color:var(--text-muted); margin-bottom:0.4rem;">Se desbloquean automáticamente al registrar sesión o puedes marcarlos libremente.</p>' +
      '<div class="badges-row" id="trn-badges-grid-clara">';

  for (var i = 1; i <= PINS_TOTAL_COUNT; i++) {
    var pId = "pin_clara_" + i;
    var isUnlocked = !!userPinMap[pId];
    var pInfo = getMotivationalPinInfo("clara", i);
    html += '<div id="trn-pin-card-' + pId + '" class="badge-item ' + (isUnlocked ? 'unlocked' : '') + '" style="cursor:pointer;" title="' + escapeAttr(pInfo.desc) + '" onclick="togglePinDirect(\'clara\', \'' + pId + '\', ' + i + ')">' +
              '<div>💪 ' + escapeAttr(pInfo.title) + '</div>' +
              '<div style="font-size:0.65rem; opacity:0.85;">' + escapeAttr(pInfo.desc) + '</div>' +
              '<div class="trn-pin-status" style="font-size:0.65rem; opacity:0.85;">' + (isUnlocked ? '✔ Marcado (' + pInfo.label + ')' : 'Sin marcar · ' + pInfo.label) + '</div>' +
            '</div>';
  }

  html += '</div></div>';

  var generatedExercises = getClaraGeneratedExercisesForSelectedGroups();
  var locBadge = (currentWorkoutLocation === "casa") ? "En Casa" : "Gimnasio";
  html += '<div style="margin-bottom:0.5rem; font-weight:700; font-size:0.9rem;">Rutina ' + locBadge + ' · Variación #' + claraRoutineVariant + ' / ' + ROUTINES_PER_GROUP_COUNT + ' (' + generatedExercises.length + ' Ejercicios)</div>';

  for (var j = 0; j < generatedExercises.length; j++) {
    var ex = generatedExercises[j];
    var isDone = !!checkedExercises[ex.id];
    var savedW = workoutUserWeights[ex.id] || ex.defaultWeight || "";

    html += '<div class="exercise-card" style="' + (isDone ? 'opacity:0.65; border-color:#10b981;' : '') + '">' +
              '<div class="ex-header">' +
                '<div style="display:flex; align-items:center; gap:0.5rem;">' +
                  '<input type="checkbox" class="task-checkbox" ' + (isDone ? 'checked' : '') + ' onclick="toggleExerciseCheck(\'' + ex.id + '\')">' +
                  '<span class="ex-name" style="' + (isDone ? 'text-decoration:line-through;' : '') + '">' + escapeAttr(ex.name) + '</span>' +
                '</div>' +
                '<span class="ex-tag">' + escapeAttr(ex.tag) + '</span>' +
              '</div>' +
              '<div class="ex-anim">' + escapeAttr(ex.anim) + '</div>' +
              '<div class="ex-details">' + escapeAttr(ex.desc) + '</div>' +
              '<div class="ex-inputs-row" style="margin-top:0.5rem;">' +
                '<span style="font-size:0.78rem; color:var(--text-muted);">Kilos / Carga usada: </span>' +
                '<input type="text" class="ex-input" value="' + escapeAttr(savedW) + '" placeholder="Ej. 12 kg" onchange="saveExerciseUserWeight(\'' + ex.id + '\', this.value)">' +
              '</div>' +
            '</div>';
  }

  html += '<div class="feedback-box">' +
            '<h4>🏁 Finalizar y Registrar Sesión de Hoy</h4>' +
            '<p style="font-size:0.75rem; color:var(--text-muted); margin-top:0.2rem;">Registra tu sesión: guarda cargas en progreso, suma racha y desbloquea el siguiente pin.</p>' +
            '<div class="feedback-btns">' +
              '<button class="fb-btn" onclick="logWorkoutSession(\'🟢 Excelente\')">🟢 Excelente</button>' +
              '<button class="fb-btn" onclick="logWorkoutSession(\'🟡 Normal\')">🟡 Normal</button>' +
              '<button class="fb-btn" onclick="logWorkoutSession(\'🔴 Molestia\')">🔴 Molestia</button>' +
            '</div>' +
          '</div>';

  container.innerHTML = html;
}

/* ---------------------------------------------------------
   MÓDULO DE ALEJANDRA (SELECCIÓN DE GRUPOS + SIN RODILLO)
   --------------------------------------------------------- */
function renderAlejandraWorkoutModule(container) {
  var streakInfo = evaluateWeeklyStreakState("yo");
  var stats = countUserPinsStats("yo");
  var userPinMap = toggledPins.yo || {};

  var groupsInfo = [
    { key: "espalda", label: "Espalda / Tracción 🏋️‍♀️" },
    { key: "piernas", label: "Piernas & Glúteos 🦵" },
    { key: "pecho", label: "Pecho / Empuje 🧘‍♀️" },
    { key: "hombros", label: "Hombros 🛡️" },
    { key: "core", label: "Core & Protección 🧘" },
    { key: "crossfit", label: "CrossFit / HYROX Casa 🔥" }
  ];

  var html = '' +
    renderWorkoutSubNavBar("rutina") +

    '<div class="battle-header-card" style="background: linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(16,185,129,0.2) 100%); border-color: #34d399;">' +
      '<h3 style="font-size:1.1rem; margin-bottom:0.2rem;">Plan de Entrenamiento - Alejandra</h3>' +
      '<p style="font-size:0.75rem; color:var(--text-muted);">80 rutinas por grupo muscular en casa (mancuernas, barra, straps y discos). Sin rodillo.</p>' +
    '</div>' +

    '<div class="card" style="margin-bottom:0.75rem;">' +
      '<h4 style="font-size:0.85rem; color:var(--accent); margin-bottom:0.5rem;">🎯 Selección de Grupos Musculares para Hoy</h4>' +
      '<div style="display:grid; grid-template-columns:1fr 1fr; gap:0.4rem;">';

  for (var g = 0; g < groupsInfo.length; g++) {
    var grp = groupsInfo[g];
    var isChecked = selectedGroups.indexOf(grp.key) !== -1;
    html += '<label style="font-size:0.8rem; display:flex; align-items:center; gap:0.4rem; cursor:pointer;">' +
              '<input type="checkbox" ' + (isChecked ? 'checked' : '') + ' onchange="toggleGroupSelection(\'' + grp.key + '\')">' +
              '<span>' + grp.label + '</span>' +
            '</label>';
  }

  html += '</div>' +
          '<button class="btn-submit" style="width:100%; margin-top:0.75rem; font-size:0.82rem;" onclick="generateNewDynamicRoutine()">⚡ Generar Nueva Rutina Variada (Variación #' + currentRoutineVariant + ' de ' + ROUTINES_PER_GROUP_COUNT + ')</button>' +
        '</div>' +

    '<div class="rewards-card">' +
      '<div class="rewards-header">' +
        '<span id="trn-pins-counter-yo">🏆 Pines Progresivos (' + stats.total + ' / ' + PINS_TOTAL_COUNT + ' marcados)</span>' +
        '<span>Racha Semanal: 🔥 <b>' + streakInfo.weeklySessions + '/' + WEEKLY_GOAL_SESSIONS + '</b> días</span>' +
      '</div>' +
      '<p style="font-size:0.72rem; color:var(--text-muted); margin-bottom:0.4rem;">Se desbloquean automáticamente al registrar sesión o puedes marcarlos libremente.</p>' +
      '<div class="badges-row" id="trn-badges-grid-yo">';

  for (var p = 1; p <= PINS_TOTAL_COUNT; p++) {
    var pinId = "pin_ale_" + p;
    var isMarked = !!userPinMap[pinId];
    var aInfo = getMotivationalPinInfo("yo", p);
    html += '<div id="trn-pin-card-' + pinId + '" class="badge-item ' + (isMarked ? 'unlocked' : '') + '" style="cursor:pointer;" title="' + escapeAttr(aInfo.desc) + '" onclick="togglePinDirect(\'yo\', \'' + pinId + '\', ' + p + ')">' +
              '<div>🔥 ' + escapeAttr(aInfo.title) + '</div>' +
              '<div style="font-size:0.65rem; opacity:0.85;">' + escapeAttr(aInfo.desc) + '</div>' +
              '<div class="trn-pin-status" style="font-size:0.65rem; opacity:0.85;">' + (isMarked ? '✔ Marcado (' + aInfo.label + ')' : 'Sin marcar · ' + aInfo.label) + '</div>' +
            '</div>';
  }

  html += '</div></div>';

  var generatedExercises = getGeneratedExercisesForSelectedGroups();
  html += '<div style="margin-bottom:0.5rem; font-weight:700; font-size:0.9rem;">Rutina Variación #' + currentRoutineVariant + ' / ' + ROUTINES_PER_GROUP_COUNT + ' (' + generatedExercises.length + ' Ejercicios)</div>';

  for (var k = 0; k < generatedExercises.length; k++) {
    var exAle = generatedExercises[k];
    var isExDone = !!checkedExercises[exAle.id];
    var currentW = workoutUserWeights[exAle.id] || exAle.defaultWeight || "";

    html += '<div class="exercise-card" style="' + (isExDone ? 'opacity:0.65; border-color:#10b981;' : '') + '">' +
              '<div class="ex-header">' +
                '<div style="display:flex; align-items:center; gap:0.5rem;">' +
                  '<input type="checkbox" class="task-checkbox" ' + (isExDone ? 'checked' : '') + ' onclick="toggleExerciseCheck(\'' + exAle.id + '\')">' +
                  '<span class="ex-name" style="' + (isExDone ? 'text-decoration:line-through;' : '') + '">' + escapeAttr(exAle.name) + '</span>' +
                '</div>' +
                '<span class="ex-tag">' + escapeAttr(exAle.tag) + '</span>' +
              '</div>' +
              '<div class="ex-anim">' + escapeAttr(exAle.anim) + '</div>' +
              '<div class="ex-details">' + escapeAttr(exAle.desc) + '</div>' +
              '<div class="ex-inputs-row" style="margin-top:0.5rem;">' +
                '<span style="font-size:0.78rem; color:var(--text-muted);">Carga/Peso Usado: </span>' +
                '<input type="text" class="ex-input" value="' + escapeAttr(currentW) + '" placeholder="Ej. 10 kg" onchange="saveExerciseUserWeight(\'' + exAle.id + '\', this.value)">' +
              '</div>' +
            '</div>';
  }

  html += '<div class="feedback-box">' +
            '<h4>🏁 Finalizar y Registrar Sesión de Hoy</h4>' +
            '<p style="font-size:0.75rem; color:var(--text-muted); margin-top:0.2rem;">Registra tu sesión: guarda cargas en progreso, suma racha y desbloquea el siguiente pin.</p>' +
            '<div class="feedback-btns">' +
              '<button class="fb-btn" onclick="logWorkoutSession(\'🟢 Excelente\')">🟢 Excelente</button>' +
              '<button class="fb-btn" onclick="logWorkoutSession(\'🟡 Normal\')">🟡 Normal</button>' +
              '<button class="fb-btn" onclick="logWorkoutSession(\'🔴 Molestia\')">🔴 Molestia</button>' +
            '</div>' +
          '</div>';

  container.innerHTML = html;
}

/* =========================================================
   ACCIONES AUXILIARES Y MANEJO DE PINES/PESOS
   ========================================================= */

function toggleGroupSelection(groupKey) {
  var idx = selectedGroups.indexOf(groupKey);
  if (idx !== -1) {
    if (selectedGroups.length > 1) selectedGroups.splice(idx, 1);
  } else {
    selectedGroups.push(groupKey);
  }
  saveSelectedGroups();
  renderWorkoutSubmodules(document.getElementById('seccion-dinamica'));
}

function togglePinDirect(userKey, pinId, pinNum) {
  if (!toggledPins[userKey]) toggledPins[userKey] = {};
  var nextState = !toggledPins[userKey][pinId];
  toggledPins[userKey][pinId] = nextState;
  saveToggledPins();

  var cardEl = document.getElementById("trn-pin-card-" + pinId);
  if (cardEl) {
    if (nextState) cardEl.classList.add("unlocked");
    else cardEl.classList.remove("unlocked");

    var statusEl = cardEl.querySelector(".trn-pin-status");
    var info = getMotivationalPinInfo(userKey, pinNum || 1);
    if (statusEl) {
      statusEl.textContent = nextState ? ("✔ Marcado (" + info.label + ")") : ("Sin marcar · " + info.label);
    }
  }

  var stats = countUserPinsStats(userKey);
  var counterId = (userKey === "clara") ? "trn-pins-counter-clara" : "trn-pins-counter-yo";
  var counterEl = document.getElementById(counterId);
  if (counterEl) {
    counterEl.textContent = "🏆 Pines Progresivos (" + stats.total + " / " + PINS_TOTAL_COUNT + " marcados)";
  }
}

function saveExerciseUserWeight(exId, val) {
  workoutUserWeights[exId] = val;
  saveWorkoutUserWeights();
}

function toggleExerciseCheck(exId) {
  checkedExercises[exId] = !checkedExercises[exId];
  saveCheckedExercises();
  renderWorkoutSubmodules(document.getElementById('seccion-dinamica'));
}

function rotateWorkoutRoutine() {
  if (currentUser === "clara") {
    generateClaraDynamicRoutine();
    return;
  }
  generateNewDynamicRoutine();
}

function switchWorkoutLocation(loc) {
  currentWorkoutLocation = loc;
  currentSelectedZoneIdx = 0;
  renderWorkoutSubmodules(document.getElementById('seccion-dinamica'));
}

function logWorkoutSession(statusText) {
  var userLogs = workoutLogs[currentUser] || [];
  var todayStr = new Date().getDate() + "/" + (new Date().getMonth() + 1);
  var locLabel = (currentWorkoutLocation === "casa") ? "Casa" : "Gimnasio";
  var zoneLabel = currentUser === 'clara'
    ? ("Fuerza Clara (" + locLabel + ") · Var. #" + claraRoutineVariant)
    : ("Rutina Variación #" + currentRoutineVariant);

  var loadsSummary = recordSessionLoadsForProgress(currentUser, zoneLabel, statusText, todayStr);

  userLogs.unshift({
    date: todayStr,
    zone: zoneLabel,
    status: statusText,
    weight: loadsSummary,
    note: "Sesión completada · Cargas registradas: " + loadsSummary
  });

  workoutLogs[currentUser] = userLogs;

  var streakResult = registerSessionInWeeklyStreak(currentUser);
  var unlockedPinNum = unlockNextAutomaticPin(currentUser);
  awardAutomaticDuelPointsForSession(currentUser, statusText, streakResult.bonusAwarded);

  saveWorkoutState();

  var msg = "✅ ¡Sesión registrada (" + statusText + ")!\n";
  msg += "• Cargas guardadas en Progresos.\n";
  msg += "• Racha semanal: " + streakResult.state.weeklySessions + "/" + WEEKLY_GOAL_SESSIONS + " días.\n";
  if (streakResult.bonusAwarded) {
    msg += "🎉 ¡Racha semanal alcanzada! +10 pts extra en el reto.\n";
  }
  if (unlockedPinNum) {
    msg += "🏅 Pin #" + unlockedPinNum + " desbloqueado automáticamente.";
  }

  alert(msg);
  renderWorkoutSubmodules(document.getElementById('seccion-dinamica'));
}

/* Exposición global de funciones */
window.renderWorkoutSubmodules = renderWorkoutSubmodules;
window.switchWorkoutLocation = switchWorkoutLocation;
window.logWorkoutSession = logWorkoutSession;
window.toggleExerciseCheck = toggleExerciseCheck;
window.rotateWorkoutRoutine = rotateWorkoutRoutine;
window.togglePinDirect = togglePinDirect;
window.saveExerciseUserWeight = saveExerciseUserWeight;
window.toggleGroupSelection = toggleGroupSelection;
window.toggleClaraGroupSelection = toggleClaraGroupSelection;
window.generateNewDynamicRoutine = generateNewDynamicRoutine;
window.generateClaraDynamicRoutine = generateClaraDynamicRoutine;
window.switchWorkoutSubTab = switchWorkoutSubTab;
window.resetWorkoutDuel = resetWorkoutDuel;
window.deleteDuelHistoryEntry = deleteDuelHistoryEntry;
window.clearDuelHistoryOnly = clearDuelHistoryOnly;
window.resetWorkoutStreaksOnly = resetWorkoutStreaksOnly;
window.getWorkoutProgressLoadsReport = getWorkoutProgressLoadsReport;
window.deleteWorkoutProgressEntry = deleteWorkoutProgressEntry;
window.clearWorkoutProgressHistory = clearWorkoutProgressHistory;
window.setNutritionGoalMode = setNutritionGoalMode;
window.updateBodyProfileAndCalc = updateBodyProfileAndCalc;
window.recalculateAutoMaintenanceNow = recalculateAutoMaintenanceNow;
window.autoFillFoodMacrosFromInput = autoFillFoodMacrosFromInput;
window.addMealFoodItem = addMealFoodItem;
window.deleteMealFoodItem = deleteMealFoodItem;
window.clearMealSlotItems = clearMealSlotItems;
window.resetTodayMealsAndWatch = resetTodayMealsAndWatch;
window.resetUserNutritionAndProfile = resetUserNutritionAndProfile;
window.selectMealSlotFilter = selectMealSlotFilter;
window.addBodyWeightEntry = addBodyWeightEntry;
window.deleteBodyWeightEntry = deleteBodyWeightEntry;
window.clearBodyWeightHistory = clearBodyWeightHistory;