/* =========================================================
   MÓDULO ENTRENAMIENTO (GENESYS & CLARA)
   - Catálogo unificado de 6 grupos x 30 ejercicios con indicaciones generales
     de técnica. No sustituye una valoración médica o fisioterapéutica.
   - Adaptación automática a tu material en casa (mancuernas, barra, straps,
     discos y gomas; sin rodillo) cuando entrenas tú.
   - Botón de variación sin engaños y muñecos anatómicos animados.
   - Explicaciones claras, cortas y directas cuidando espalda y cinto.
   - Confirmación si se intenta registrar una 2ª sesión en el mismo día.
   - Calculadora de calorías/macros, autocompletado, registro de peso y 300 pines.
   - Sincronización unificada del reto, pines y rachas en Supabase entre dispositivos.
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
var STORAGE_KEY_WORKOUT_SUBTAB = "fpc_workout_active_subtab_v1";

var PINS_TOTAL_COUNT = 300;
var ROUTINES_PER_GROUP_COUNT = 30;
var WEEKLY_GOAL_SESSIONS = 3;
function loadWorkoutSubTab() {
  try {
    var saved = localStorage.getItem(STORAGE_KEY_WORKOUT_SUBTAB);
    if (saved === "rutina" || saved === "nutricion" || saved === "duelo") return saved;
  } catch (e) {}
  return "rutina";
}
var currentWorkoutSubTab = loadWorkoutSubTab(); // "rutina" | "nutricion" | "duelo"
var activeMealSlotFilter = "desayuno";
var isSyncingWorkoutDuel = false;
var isSyncingWorkoutPins = false;
var isSyncingWorkoutStreaks = false;

/* =========================================================
   ESTADO Y GESTIÓN DE DATOS EN LOCALSTORAGE Y SUPABASE
   ========================================================= */

function normalizeDuelState(rawObj) {
  var base = { yoPts: 0, claraPts: 0, history: [], weeks: {}, updatedAt: 0 };
  if (!rawObj || typeof rawObj !== "object") return base;

  var weeksClean = {};
  if (rawObj.weeks && typeof rawObj.weeks === "object") {
    Object.keys(rawObj.weeks).forEach(function(k) {
      var w = rawObj.weeks[k];
      if (w && typeof w === "object") {
        weeksClean[k] = {
          key: w.key || k,
          label: w.label || k,
          weekNo: Number(w.weekNo) || 0,
          year: Number(w.year) || new Date().getFullYear(),
          monthKey: w.monthKey || "general",
          monthLabel: w.monthLabel || w.monthKey || "General",
          yoPts: Number(w.yoPts) || 0,
          claraPts: Number(w.claraPts) || 0,
          winner: w.winner || "Empate"
        };
      }
    });
  }

  return {
    yoPts: Number(rawObj.yoPts) || 0,
    claraPts: Number(rawObj.claraPts) || 0,
    history: Array.isArray(rawObj.history) ? rawObj.history : [],
    weeks: weeksClean,
    updatedAt: Number(rawObj.updatedAt) || 0
  };
}

function mergeDuelStates(stateA, stateB) {
  var a = normalizeDuelState(stateA);
  var b = normalizeDuelState(stateB);

  var mergedWeeks = {};
  var allWeekKeys = Object.keys(a.weeks).concat(Object.keys(b.weeks));
  for (var i = 0; i < allWeekKeys.length; i++) {
    var wkKey = allWeekKeys[i];
    var wa = a.weeks[wkKey];
    var wb = b.weeks[wkKey];
    if (wa && wb) {
      var yPts = Math.max(Number(wa.yoPts) || 0, Number(wb.yoPts) || 0);
      var cPts = Math.max(Number(wa.claraPts) || 0, Number(wb.claraPts) || 0);
      mergedWeeks[wkKey] = {
        key: wa.key || wb.key || wkKey,
        label: wa.label || wb.label || wkKey,
        weekNo: wa.weekNo || wb.weekNo || 0,
        year: wa.year || wb.year || new Date().getFullYear(),
        monthKey: wa.monthKey || wb.monthKey || "general",
        monthLabel: wa.monthLabel || wb.monthLabel || "General",
        yoPts: yPts,
        claraPts: cPts,
        winner: computeWeekWinnerLabel(yPts, cPts)
      };
    } else if (wa) {
      mergedWeeks[wkKey] = wa;
    } else if (wb) {
      mergedWeeks[wkKey] = wb;
    }
  }

  var sumWeeksYo = 0;
  var sumWeeksClara = 0;
  Object.keys(mergedWeeks).forEach(function(k) {
    sumWeeksYo += Number(mergedWeeks[k].yoPts) || 0;
    sumWeeksClara += Number(mergedWeeks[k].claraPts) || 0;
  });

  var finalYo = Math.max(a.yoPts, b.yoPts, sumWeeksYo);
  var finalClara = Math.max(a.claraPts, b.claraPts, sumWeeksClara);

  var seenHist = {};
  var combinedHist = [];
  var rawList = (a.history || []).concat(b.history || []);
  for (var h = 0; h < rawList.length; h++) {
    var item = rawList[h];
    if (!item) continue;
    var sig = item.id || ((item.who || "") + "|" + (item.action || "") + "|" + (item.pts || 0) + "|" + (item.date || ""));
    if (!seenHist[sig]) {
      seenHist[sig] = true;
      combinedHist.push(item);
    }
  }

  return {
    yoPts: finalYo,
    claraPts: finalClara,
    history: combinedHist.slice(0, 100),
    weeks: mergedWeeks,
    updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0, Date.now())
  };
}

function normalizePinsState(rawObj) {
  var base = { yo: {}, clara: {}, updatedAt: 0 };
  if (!rawObj || typeof rawObj !== "object") return base;

  var yoClean = {};
  var claraClean = {};
  if (rawObj.yo && typeof rawObj.yo === "object") {
    Object.keys(rawObj.yo).forEach(function(k) {
      if (rawObj.yo[k]) yoClean[k] = true;
    });
  }
  if (rawObj.clara && typeof rawObj.clara === "object") {
    Object.keys(rawObj.clara).forEach(function(k) {
      if (rawObj.clara[k]) claraClean[k] = true;
    });
  }

  return {
    yo: yoClean,
    clara: claraClean,
    updatedAt: Number(rawObj.updatedAt) || 0
  };
}

function mergePinsStates(stateA, stateB) {
  var a = normalizePinsState(stateA);
  var b = normalizePinsState(stateB);
  var mergedYo = {};
  var mergedClara = {};

  Object.keys(a.yo).forEach(function(k) { if (a.yo[k]) mergedYo[k] = true; });
  Object.keys(b.yo).forEach(function(k) { if (b.yo[k]) mergedYo[k] = true; });

  Object.keys(a.clara).forEach(function(k) { if (a.clara[k]) mergedClara[k] = true; });
  Object.keys(b.clara).forEach(function(k) { if (b.clara[k]) mergedClara[k] = true; });

  return {
    yo: mergedYo,
    clara: mergedClara,
    updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0, Date.now())
  };
}

function normalizeSingleStreakEntry(rawEntry, fallbackWkKey) {
  var e = (rawEntry && typeof rawEntry === "object") ? rawEntry : {};
  return {
    currentStreak: Math.max(0, Number(e.currentStreak) || 0),
    currentWeekKey: e.currentWeekKey || fallbackWkKey,
    weeklySessions: Math.max(0, Number(e.weeklySessions) || 0),
    goalBonusAwarded: !!e.goalBonusAwarded,
    updatedAt: Number(e.updatedAt) || 0
  };
}

function normalizeStreakTrackerState(rawObj) {
  var nowWk = getISOWeekKey(new Date());
  var base = {
    yo: normalizeSingleStreakEntry(null, nowWk),
    clara: normalizeSingleStreakEntry(null, nowWk),
    updatedAt: 0
  };
  if (!rawObj || typeof rawObj !== "object") return base;

  return {
    yo: normalizeSingleStreakEntry(rawObj.yo, nowWk),
    clara: normalizeSingleStreakEntry(rawObj.clara, nowWk),
    updatedAt: Number(rawObj.updatedAt) || 0
  };
}

function mergeSingleStreakEntry(a, b) {
  var nowWk = getISOWeekKey(new Date());
  var ea = normalizeSingleStreakEntry(a, nowWk);
  var eb = normalizeSingleStreakEntry(b, nowWk);

  var sameWeek = (ea.currentWeekKey === eb.currentWeekKey);
  var chosenWeekKey = nowWk;
  if (sameWeek) {
    chosenWeekKey = ea.currentWeekKey || nowWk;
  } else {
    chosenWeekKey = ((eb.updatedAt || 0) >= (ea.updatedAt || 0)) ? eb.currentWeekKey : ea.currentWeekKey;
  }

  var weeklySess = sameWeek
    ? Math.max(ea.weeklySessions, eb.weeklySessions)
    : (((eb.updatedAt || 0) >= (ea.updatedAt || 0)) ? eb.weeklySessions : ea.weeklySessions);

  return {
    currentStreak: Math.max(ea.currentStreak, eb.currentStreak),
    currentWeekKey: chosenWeekKey,
    weeklySessions: weeklySess,
    goalBonusAwarded: !!(ea.goalBonusAwarded || eb.goalBonusAwarded || weeklySess >= WEEKLY_GOAL_SESSIONS),
    updatedAt: Math.max(ea.updatedAt || 0, eb.updatedAt || 0, Date.now())
  };
}

function mergeStreakTrackerStates(stateA, stateB) {
  var a = normalizeStreakTrackerState(stateA);
  var b = normalizeStreakTrackerState(stateB);
  return {
    yo: mergeSingleStreakEntry(a.yo, b.yo),
    clara: mergeSingleStreakEntry(a.clara, b.clara),
    updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0, Date.now())
  };
}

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
  var localParsed = normalizePinsState(null);
  try {
    var raw = localStorage.getItem(STORAGE_KEY_WORKOUT_PINS);
    if (raw) localParsed = normalizePinsState(JSON.parse(raw));
  } catch (e) {}

  setTimeout(function() {
    syncWorkoutPinsFromCloud(true);
  }, 60);

  return localParsed;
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

function getWorkoutReadContext() {
  try { return getWorkoutAuthenticatedContext(); } catch (e) { return null; }
}

function isWorkoutSectionCurrentlyOpen() {
  if (typeof window !== "undefined" && typeof window.getCurrentAppSectionName === "function") {
    return window.getCurrentAppSectionName() === "Entrenamiento";
  }
  if (typeof window !== "undefined" && window.currentAppSectionName !== undefined) {
    return window.currentAppSectionName === "Entrenamiento";
  }
  var sectionTab = document.getElementById("tab-seccion");
  var sectionTitle = document.getElementById("seccion-titulo");
  return !!(sectionTab && sectionTab.classList.contains("show") && sectionTitle &&
    /^Entrenamiento(?:\s|\()/i.test(sectionTitle.textContent || ""));
}

function renderWorkoutSubmodulesIfActive() {
  if (!isWorkoutSectionCurrentlyOpen()) return;
  var sectionTab = document.getElementById("tab-seccion");
  var host = document.getElementById("seccion-dinamica");
  if (!sectionTab || !sectionTab.classList.contains("show") || !host) return;
  renderWorkoutSubmodules(host);
}

function syncWorkoutDuelFromCloud(forceRender) {
  var auth = getWorkoutReadContext();
  if (!auth) return;
  var houseId = auth.householdId;

  auth.client
    .from('app_records')
    .select('data, updated_at')
    .eq('household_id', houseId)
    .eq('record_type', 'workout_duel')
    .eq('scope', 'shared')
    .order('updated_at', { ascending: false })
    .limit(1)
    .then(function(res) {
      if (res.error || !Array.isArray(res.data) || res.data.length === 0) return;

      // La fila más reciente es la versión canónica. No combinar filas antiguas:
      // eso recuperaba puntos e historiales que el usuario ya había corregido.
      workoutDuelState = normalizeDuelState(res.data[0] && res.data[0].data ? res.data[0].data : null);
      try {
        localStorage.setItem(STORAGE_KEY_WORKOUT_DUEL, JSON.stringify(workoutDuelState));
      } catch (e) {}

      if (forceRender) {
        renderWorkoutSubmodulesIfActive();
      }
    })
    .catch(function(err) {
      console.warn('Error cargando duelo de la nube:', err);
    });
}

function syncWorkoutPinsFromCloud(forceRender) {
  var auth = getWorkoutReadContext();
  if (!auth) return;
  var houseId = auth.householdId;

  auth.client
    .from('app_records')
    .select('data, updated_at')
    .eq('household_id', houseId)
    .eq('record_type', 'workout_pins')
    .eq('scope', 'shared')
    .order('updated_at', { ascending: false })
    .limit(1)
    .then(function(res) {
      if (res.error || !Array.isArray(res.data) || res.data.length === 0) return;

      // Evita que una copia antigua de la nube vuelva a marcar pines borrados.
      toggledPins = normalizePinsState(res.data[0] && res.data[0].data ? res.data[0].data : null);
      try {
        localStorage.setItem(STORAGE_KEY_WORKOUT_PINS, JSON.stringify(toggledPins));
      } catch (e) {}

      if (forceRender) {
        renderWorkoutSubmodulesIfActive();
      }
    })
    .catch(function(err) {
      console.warn('Error cargando pines de la nube:', err);
    });
}

function syncWorkoutStreaksFromCloud(forceRender) {
  var auth = getWorkoutReadContext();
  if (!auth) return;
  var houseId = auth.householdId;

  auth.client
    .from('app_records')
    .select('data, updated_at')
    .eq('household_id', houseId)
    .eq('record_type', 'workout_streaks')
    .eq('scope', 'shared')
    .order('updated_at', { ascending: false })
    .limit(1)
    .then(function(res) {
      if (res.error || !Array.isArray(res.data) || res.data.length === 0) return;

      streakTracker = normalizeStreakTrackerState(res.data[0] && res.data[0].data ? res.data[0].data : null);
      try {
        localStorage.setItem(STORAGE_KEY_WORKOUT_STREAK_TRACKER, JSON.stringify(streakTracker));
      } catch (e) {}

      if (forceRender) {
        renderWorkoutSubmodulesIfActive();
      }
    })
    .catch(function(err) {
      console.warn('Error cargando rachas de la nube:', err);
    });
}

function syncAllWorkoutCloud(forceRender) {
  syncWorkoutDuelFromCloud(false);
  syncWorkoutPinsFromCloud(false);
  syncWorkoutStreaksFromCloud(!!forceRender);
}

function loadWorkoutDuelState() {
  var localParsed = normalizeDuelState(null);
  try {
    var raw = localStorage.getItem(STORAGE_KEY_WORKOUT_DUEL);
    if (raw) {
      localParsed = normalizeDuelState(JSON.parse(raw));
    }
  } catch (e) {}

  setTimeout(function() {
    syncWorkoutDuelFromCloud(true);
  }, 50);

  return localParsed;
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

var checkedExercises = {}; // Las marcas son temporales: una sesión nueva comienza limpia.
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

function getWorkoutAuthenticatedContext() {
  var bridge = (typeof window !== "undefined" && typeof window.getAuthenticatedAppContext === "function")
    ? window.getAuthenticatedAppContext()
    : null;
  var client = (bridge && bridge.supabaseClient) || (typeof window !== "undefined" ? window.supabaseClient : null);
  var userId = (bridge && bridge.userId) || (typeof window !== "undefined" && window.authenticatedAppUserId) ||
    (typeof window !== "undefined" && window.currentAuthUser && window.currentAuthUser.id) || null;
  var householdId = (bridge && bridge.householdId) || (typeof window !== "undefined" && window.HOUSEHOLD_ID) || null;
  var profileKey = (bridge && bridge.profileKey) || (typeof window !== "undefined" && window.currentUser) || null;

  if (!client) throw new Error("No está disponible la conexión con Supabase.");
  if (!userId) throw new Error("No hay una sesión autenticada de Supabase. Cierra sesión e inicia sesión de nuevo.");
  if (!householdId) throw new Error("No se ha podido identificar el hogar de la aplicación.");
  return { client: client, userId: userId, householdId: householdId, profileKey: profileKey };
}

var workoutPrivateCloudQueues = {};

function readWorkoutPrivateLocalCache(storageKey, userId) {
  try {
    var raw = localStorage.getItem(storageKey + "_" + userId);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return null;
}

function readWorkoutLegacyProfile(storageKey, profileKey) {
  try {
    var raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    var parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && parsed[profileKey] !== undefined
      ? parsed[profileKey] : null;
  } catch (e) { return null; }
}

function removeWorkoutLegacyProfile(storageKey, profileKey) {
  try {
    var raw = localStorage.getItem(storageKey);
    if (!raw) return;
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;
    delete parsed[profileKey];
    if (!parsed.yo && !parsed.clara) localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, JSON.stringify(parsed));
  } catch (e) {}
}

function normalizePrivateBodyProfile(raw, profileKey) {
  var result = Object.assign(defaultBodyProfile(profileKey), raw && typeof raw === "object" ? raw : {});
  if (!Array.isArray(result.weightHistory)) result.weightHistory = [];
  if (!ACTIVITY_FACTORS[result.activity]) result.activity = "moderado";
  if (typeof result.autoCalcMaintenance !== "boolean") result.autoCalcMaintenance = true;
  if (result.calorieSex !== "male" && result.calorieSex !== "female") result.calorieSex = "female";
  return result;
}

function normalizePrivateNutritionLog(raw) {
  return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
}

function persistWorkoutPersonalCloudRecord(recordType, recordData) {
  var auth = getWorkoutAuthenticatedContext();
  if (auth.profileKey !== "yo" && auth.profileKey !== "clara") {
    return Promise.reject(new Error("No se ha podido validar el perfil privado."));
  }
  var snapshot = JSON.parse(JSON.stringify(recordData));
  var previous = workoutPrivateCloudQueues[recordType] || Promise.resolve();
  var next = previous.catch(function() {}).then(function() {
    var nowIso = new Date().toISOString();
    return auth.client.from("app_records").select("id")
      .eq("household_id", auth.householdId)
      .eq("record_type", recordType)
      .eq("scope", "personal")
      .eq("user_id", auth.userId)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(function(existingRes) {
        if (existingRes.error) throw existingRes.error;
        if (existingRes.data && existingRes.data.id) {
          return auth.client.from("app_records")
            .update({ data: snapshot, scope: "personal", user_id: auth.userId, updated_at: nowIso })
            .eq("id", existingRes.data.id)
            .eq("scope", "personal")
            .eq("user_id", auth.userId)
            .select("id")
            .maybeSingle()
            .then(function(updateRes) {
              if (updateRes.error) throw updateRes.error;
              if (!updateRes.data || !updateRes.data.id) throw new Error("Supabase no confirmó el registro privado.");
              return updateRes.data;
            });
        }
        return auth.client.from("app_records")
          .insert({
            household_id: auth.householdId,
            user_id: auth.userId,
            record_type: recordType,
            scope: "personal",
            data: snapshot,
            created_at: nowIso,
            updated_at: nowIso
          })
          .select("id")
          .single()
          .then(function(insertRes) {
            if (insertRes.error) throw insertRes.error;
            return insertRes.data;
          });
      });
  });
  workoutPrivateCloudQueues[recordType] = next;
  return next;
}

async function loadWorkoutPrivateRecordsForAuthenticatedUser() {
  var auth = getWorkoutAuthenticatedContext();
  var profileKey = auth.profileKey;
  if (profileKey !== "yo" && profileKey !== "clara") return false;

  var localBody = readWorkoutPrivateLocalCache(STORAGE_KEY_BODY_PROFILE_LOG, auth.userId);
  if (!localBody) localBody = readWorkoutLegacyProfile(STORAGE_KEY_BODY_PROFILE_LOG, profileKey);
  var localNutrition = readWorkoutPrivateLocalCache(STORAGE_KEY_NUTRITION_LOG, auth.userId);
  if (!localNutrition) localNutrition = readWorkoutLegacyProfile(STORAGE_KEY_NUTRITION_LOG, profileKey);

  // Solo mantenemos en memoria el perfil de la cuenta autenticada.
  bodyProfileLog = { yo: defaultBodyProfile("yo"), clara: defaultBodyProfile("clara") };
  nutritionLog = { yo: {}, clara: {} };
  bodyProfileLog[profileKey] = normalizePrivateBodyProfile(localBody, profileKey);
  nutritionLog[profileKey] = normalizePrivateNutritionLog(localNutrition);

  var bodyQuery = auth.client.from("app_records").select("data, updated_at")
    .eq("household_id", auth.householdId).eq("user_id", auth.userId)
    .eq("record_type", "workout_body_profile").eq("scope", "personal")
    .order("updated_at", { ascending: false }).limit(1).maybeSingle();
  var nutritionQuery = auth.client.from("app_records").select("data, updated_at")
    .eq("household_id", auth.householdId).eq("user_id", auth.userId)
    .eq("record_type", "workout_nutrition_log").eq("scope", "personal")
    .order("updated_at", { ascending: false }).limit(1).maybeSingle();

  var results = await Promise.all([bodyQuery, nutritionQuery]);
  var bodyRow = results[0];
  var nutritionRow = results[1];
  if (bodyRow.error || nutritionRow.error) {
    console.warn("No se pudieron cargar algunos datos personales desde la nube; se conserva la caché local.", bodyRow.error || nutritionRow.error);
    return false;
  }

  if (bodyRow.data && bodyRow.data.data) {
    bodyProfileLog[profileKey] = normalizePrivateBodyProfile(bodyRow.data.data, profileKey);
  } else if (localBody) {
    await persistWorkoutPersonalCloudRecord("workout_body_profile", bodyProfileLog[profileKey]);
  }

  if (nutritionRow.data && nutritionRow.data.data) {
    nutritionLog[profileKey] = normalizePrivateNutritionLog(nutritionRow.data.data);
  } else if (localNutrition) {
    await persistWorkoutPersonalCloudRecord("workout_nutrition_log", nutritionLog[profileKey]);
  }

  try {
    localStorage.setItem(STORAGE_KEY_BODY_PROFILE_LOG + "_" + auth.userId, JSON.stringify(bodyProfileLog[profileKey]));
    localStorage.setItem(STORAGE_KEY_NUTRITION_LOG + "_" + auth.userId, JSON.stringify(nutritionLog[profileKey]));
  } catch (e) {}

  // Eliminamos del formato antiguo compartido solo el perfil ya migrado a su
  // fila personal con RLS; la otra cuenta conserva su migración pendiente.
  if (bodyRow.data || localBody) removeWorkoutLegacyProfile(STORAGE_KEY_BODY_PROFILE_LOG, profileKey);
  if (nutritionRow.data || localNutrition) removeWorkoutLegacyProfile(STORAGE_KEY_NUTRITION_LOG, profileKey);
  return true;
}

function clearWorkoutPrivateDataForLogout() {
  bodyProfileLog = { yo: defaultBodyProfile("yo"), clara: defaultBodyProfile("clara") };
  nutritionLog = { yo: {}, clara: {} };
}

function persistWorkoutCloudRecord(recordType, recordData, skipCloudMerge, mergeFn) {
  var auth = getWorkoutAuthenticatedContext();
  var nowIso = new Date().toISOString();

  return auth.client
    .from("app_records")
    .select("id, data")
    .eq("household_id", auth.householdId)
    .eq("record_type", recordType)
    .eq("scope", "shared")
    .order("updated_at", { ascending: false })
    .limit(1)
    .then(function(existingRes) {
      if (existingRes.error) throw existingRes.error;

      var existingRow = (existingRes.data && existingRes.data.length > 0) ? existingRes.data[0] : null;
      var payloadToSave = skipCloudMerge
        ? recordData
        : mergeFn(existingRow && existingRow.data ? existingRow.data : null, recordData);

      if (existingRow && existingRow.id) {
        return auth.client
          .from("app_records")
          .update({
            data: payloadToSave,
            scope: "shared",
            user_id: auth.userId,
            updated_at: nowIso
          })
          .eq("id", existingRow.id)
          .select("id")
          .maybeSingle()
          .then(function(updateRes) {
            if (updateRes.error) throw updateRes.error;
            if (!updateRes.data || !updateRes.data.id) {
              throw new Error("Supabase no confirmó la actualización del registro " + recordType + ".");
            }
            return { data: payloadToSave, id: updateRes.data.id, inserted: false };
          });
      }

      return auth.client
        .from("app_records")
        .insert({
          household_id: auth.householdId,
          user_id: auth.userId,
          record_type: recordType,
          scope: "shared",
          data: payloadToSave,
          created_at: nowIso,
          updated_at: nowIso
        })
        .select("id")
        .single()
        .then(function(insertRes) {
          if (insertRes.error) throw insertRes.error;
          if (!insertRes.data || !insertRes.data.id) {
            throw new Error("Supabase no confirmó la inserción del registro " + recordType + ".");
          }
          return { data: payloadToSave, id: insertRes.data.id, inserted: true };
        });
    });
}

function cloneWorkoutState(value) {
  return JSON.parse(JSON.stringify(value));
}

function saveToggledPins(skipCloudMerge, strict) {
  toggledPins = normalizePinsState(toggledPins);
  toggledPins.updatedAt = Date.now();

  if (!window.supabaseClient) {
    try { localStorage.setItem(STORAGE_KEY_WORKOUT_PINS, JSON.stringify(toggledPins)); } catch (e) {}
    if (strict) return Promise.reject(new Error("No hay conexión con Supabase para guardar los pines."));
    return Promise.resolve({ localOnly: true });
  }
  if (isSyncingWorkoutPins) {
    if (strict) return Promise.reject(new Error("Ya hay una sincronización de pines en curso. Inténtalo de nuevo."));
    return Promise.resolve({ syncing: true });
  }

  isSyncingWorkoutPins = true;
  return persistWorkoutCloudRecord("workout_pins", toggledPins, !!skipCloudMerge, mergePinsStates)
    .then(function(result) {
      toggledPins = normalizePinsState(result.data);
      try { localStorage.setItem(STORAGE_KEY_WORKOUT_PINS, JSON.stringify(toggledPins)); } catch (e) {}
      return result;
    })
    .catch(function(err) {
      console.warn("Error guardando pines en Supabase:", err);
      if (strict) throw err;
      return { error: err };
    })
    .finally(function() {
      isSyncingWorkoutPins = false;
    });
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

function saveWorkoutDuelState(skipCloudMerge, strict) {
  workoutDuelState = normalizeDuelState(workoutDuelState);
  workoutDuelState.updatedAt = Date.now();

  if (!window.supabaseClient) {
    try { localStorage.setItem(STORAGE_KEY_WORKOUT_DUEL, JSON.stringify(workoutDuelState)); } catch (e) {}
    if (strict) return Promise.reject(new Error("No hay conexión con Supabase para guardar el reto."));
    return Promise.resolve({ localOnly: true });
  }
  if (isSyncingWorkoutDuel) {
    if (strict) return Promise.reject(new Error("Ya hay una sincronización del reto en curso. Inténtalo de nuevo."));
    return Promise.resolve({ syncing: true });
  }

  isSyncingWorkoutDuel = true;
  return persistWorkoutCloudRecord("workout_duel", workoutDuelState, !!skipCloudMerge, mergeDuelStates)
    .then(function(result) {
      workoutDuelState = normalizeDuelState(result.data);
      try { localStorage.setItem(STORAGE_KEY_WORKOUT_DUEL, JSON.stringify(workoutDuelState)); } catch (e) {}
      return result;
    })
    .catch(function(err) {
      console.warn("Error guardando duelo en Supabase:", err);
      if (strict) throw err;
      return { error: err };
    })
    .finally(function() {
      isSyncingWorkoutDuel = false;
    });
}

function saveWorkoutProgressLoads() {
  try { localStorage.setItem(STORAGE_KEY_WORKOUT_PROGRESS_LOADS, JSON.stringify(workoutProgressLoads)); } catch (e) {}
}

/* =========================================================
   MUÑECOS ANATÓMICOS ANIMADOS ESTILO LYFTA / ENTRENAMIENTO EN CASA
   ========================================================= */

var FPC_EXERCISE_FIGURE_COUNTER = 0;

function getExerciseVisualAnimationSVG(exType, exName, exTag, exDescription) {
  var label = normalizeSpanishText(exName || "");
  var tag = normalizeSpanishText(exTag || "");
  var desc = normalizeSpanishText(exDescription || "");
  FPC_EXERCISE_FIGURE_COUNTER += 1;
  var uid = "fpc3d" + FPC_EXERCISE_FIGURE_COUNTER;
  var key = "";
  var rules = [
    { key: "deadbug", re: /dead bug|bicho muerto/, title: "Dead Bug · extensión contralateral", muscles: "Transverso abdominal, recto abdominal y oblicuos.", cue: "Extiende el brazo y la pierna contrarios sin despegar la zona lumbar.", accent: "#fb7185" },
    { key: "vacuum", re: /vacio abdominal|stomach vacuum|control de faja profunda|respiracion diafragmatica/, title: "Vacío abdominal · control del transverso", muscles: "Transverso abdominal y musculatura profunda de la faja.", cue: "Exhala y recoge suavemente el abdomen; evita forzar la apnea.", accent: "#fb7185" },
    { key: "bird_dog", re: /bird.?dog|perro de caza/, title: "Bird-Dog · estabilidad cruzada", muscles: "Multífidos, transverso abdominal y glúteo mayor.", cue: "Alarga brazo y pierna contrarios manteniendo la pelvis quieta.", accent: "#fb7185" },
    { key: "mobility", re: /thread the needle|rotacion toracica en cuadrupedia/, title: "Rotación torácica · movilidad en cuadrupedia", muscles: "Columna torácica, hombro y musculatura estabilizadora.", cue: "Rota desde el tronco con la pelvis estable y sin forzar el cuello.", accent: "#fb7185" },
    { key: "pallof", re: /pallof|anti.?rotacion/, title: "Press Pallof · resistencia a la rotación", muscles: "Oblicuos, transverso abdominal y glúteo medio.", cue: "Empuja la banda al frente sin girar el tronco.", accent: "#fb7185" },
    { key: "crawl", re: /bear crawl|gateo del oso|crab walk|caminata del cangrejo|bear hold|cuadrupedia.*rodillas/, title: "Gateo · coordinación en cuadrupedia", muscles: "Hombros, abdomen, glúteos y cuádriceps.", cue: "Avanza con apoyos alternos manteniendo la pelvis estable.", accent: "#fb7185" },
    { key: "mountain_climber", re: /mountain climber|escalador/, title: "Mountain Climber · rodillas al pecho", muscles: "Abdominales, flexores de cadera y hombros.", cue: "Alterna las rodillas sin hundir la zona lumbar.", accent: "#fb7185" },
    { key: "plank", re: /plancha|plank|body saw|shoulder tap/, title: "Plancha · estabilidad del tronco", muscles: "Abdominales, glúteos y estabilizadores del hombro.", cue: "Mantén cabeza, tronco y pelvis alineados.", accent: "#fb7185" },
    { key: "burpee", re: /burpee/, title: "Burpee adaptado · suelo y vuelta a la posición", muscles: "Piernas, glúteos, pecho y hombros.", cue: "Apoya las manos, lleva los pies atrás con control y vuelve a incorporarte.", accent: "#fb7185" },
    { key: "dip", re: /dip machine|fondos en maquina|fondos entre barras|fondos en paralelas/, title: "Fondos · extensión de codo", muscles: "Tríceps, pectoral y deltoides anterior.", cue: "Desciende flexionando los codos y empuja sin encoger los hombros.", accent: "#fb7185" },
    { key: "pushup", re: /flexiones|flexion de brazos|push.?up|lagartija|fondos en suelo|fondos entre sillas/, title: "Flexión · empuje horizontal", muscles: "Pectoral, tríceps y deltoides anterior.", cue: "Baja el pecho con el cuerpo alineado y empuja el suelo.", accent: "#fb7185" },
    { key: "chest_press", re: /press.*pecho|press inclinado|press declinado|chest press|apertura|peck.?deck|cruce de polea|press svend|floor fly/, title: "Press de pecho · empuje horizontal", muscles: "Pectoral mayor, tríceps y deltoides anterior.", cue: "Lleva las manos al frente a la altura del pecho; no hacia arriba.", accent: "#fb7185" },
    { key: "pullover", re: /pull.?over|pullover/, title: "Pull-over · extensión de hombro", muscles: "Dorsal ancho, pectoral y serrato anterior.", cue: "Lleva los brazos en arco sobre la cabeza y vuelve con control.", accent: "#fb7185" },
    { key: "overhead_press", re: /press militar|press de hombro|shoulder press|arnold|landmine|push press|clean.?and.?press|cargada y empuje|thruster/, title: "Press vertical · empuje sobre la cabeza", muscles: "Deltoides, tríceps y zona media.", cue: "Empuja sobre la cabeza manteniendo las costillas controladas.", accent: "#fb7185" },
    { key: "lateral_hold", re: /sostenimiento isometrico lateral/, title: "Sostenimiento lateral · hombros estables", muscles: "Deltoides medio y estabilizadores escapulares.", cue: "Mantén los brazos a la altura de los hombros sin elevarlos hacia las orejas.", accent: "#fb7185" },
    { key: "lateral_raise", re: /elevacion.*lateral|lateral raise|vuelos laterales|elevacion.*frontal|front raise|elevaciones en .y.|elevaciones en .w.|scaption|circulos de brazos|press cubano|w.?press/, title: "Elevación · control del hombro", muscles: "Deltoides y estabilizadores escapulares.", cue: "Eleva los brazos sin impulso y controla la bajada.", accent: "#fb7185" },
    { key: "wall_slide", re: /wall slide|deslizamiento.*pared|antebrazos en pared/, title: "Deslizamiento en pared · control escapular", muscles: "Serrato anterior, trapecio inferior y deltoides.", cue: "Desliza los brazos por la pared sin arquear la espalda.", accent: "#fb7185" },
    { key: "cuff", re: /rotacion externa|rotacion interna|manguito|rotator|band.*pull.?apart|pajaros|reverse fly|rear delt/, title: "Rotación y apertura · control escapular", muscles: "Manguito rotador, deltoides posterior y romboides.", cue: "Mueve el hombro con el codo controlado y sin girar el tronco.", accent: "#fb7185" },
    { key: "triceps", re: /triceps|press frances|extension.*codo|extension de brazo/, title: "Extensión · trabajo de tríceps", muscles: "Tríceps braquial.", cue: "Extiende el codo manteniendo estable el brazo.", accent: "#fb7185" },
    { key: "leg_curl", re: /curl femoral|leg curl/, title: "Curl femoral · flexión de rodilla", muscles: "Isquiotibiales y glúteos.", cue: "Flexiona la rodilla sin levantar la pelvis y vuelve despacio.", accent: "#fb7185" },
    { key: "calf_raise", re: /pantorrilla|calf raise|elevacion de talones|gemelos/, title: "Elevación de talones · extensión de tobillo", muscles: "Gemelos y sóleo.", cue: "Eleva el talón con apoyo estable y baja de forma controlada.", accent: "#fb7185" },
    { key: "hip_abduction", re: /abduccion de cadera|aduccion de cadera|abductores|aductores/, title: "Cadera · apertura y cierre de piernas", muscles: "Glúteo medio y musculatura aductora.", cue: "Mueve la pierna desde la cadera sin girar el tronco.", accent: "#fb7185" },
    { key: "leg_machine", re: /extension.*cuadriceps|leg extension/, title: "Extensión de rodilla · cuádriceps", muscles: "Cuádriceps.", cue: "Extiende la rodilla con control y vuelve despacio.", accent: "#fb7185" },
    { key: "biceps", re: /curl|biceps|supinacion de antebrazo/, title: "Curl · flexión controlada del codo", muscles: "Bíceps y musculatura flexora del antebrazo.", cue: "Flexiona el codo sin balancear el tronco.", accent: "#fb7185" },
    { key: "straight_pulldown", re: /brazos rectos.*(pulldown|jalon|banda)|pulldown.*brazos rectos|jalon.*brazos rectos/, title: "Pulldown con brazos rectos · extensión de hombro", muscles: "Dorsal ancho, redondo mayor y tríceps como estabilizador.", cue: "Lleva la banda o barra desde arriba hasta los muslos con los codos casi extendidos.", accent: "#fb7185" },
    { key: "pulldown", re: /jalon|pulldown|pull.?down|dominada|traccion descendente|ski erg|skierg/, title: "Tracción vertical · espalda", muscles: "Dorsal ancho, bíceps y musculatura escapular.", cue: "Lleva los codos hacia las costillas y controla el regreso.", accent: "#fb7185" },
    { key: "row", re: /remo|row|face pull|remo alto|encogimiento|retraccion escapular|arrastre de toalla|arrastre/, title: "Remo · tracción horizontal", muscles: "Dorsal ancho, romboides y deltoides posterior.", cue: "Lleva los codos atrás y junta las escápulas sin encorvarte.", accent: "#fb7185" },
    { key: "snatch", re: /snatch|arrancada unilateral/, title: "Arrancada ligera · extensión y recepción", muscles: "Glúteos, hombros y musculatura estabilizadora.", cue: "Extiende la cadera y guía la carga cerca del cuerpo.", accent: "#fb7185" },
    { key: "hinge", re: /peso muerto|deadlift|bisagra|rumano|romanian|good morning/, title: "Bisagra · extensión de cadera", muscles: "Glúteos, isquiotibiales y espalda estabilizadora.", cue: "Lleva la cadera atrás con la espalda neutra y la carga cerca.", accent: "#fb7185" },
    { key: "lunge", re: /zancada|lunge|split squat|sentadilla bulgara|step.?up/, title: "Zancada y paso lateral · apoyo estable", muscles: "Glúteos y cuádriceps de la pierna de apoyo.", cue: "Mantén el pie y la rodilla alineados mientras cambias el apoyo.", accent: "#fb7185" },
    { key: "leg_press", re: /prensa de piernas|leg press/, title: "Prensa de piernas · empuje de plataforma", muscles: "Cuádriceps y glúteo mayor.", cue: "Extiende las piernas sin bloquear las rodillas y controla el regreso.", accent: "#fb7185" },
    { key: "wall_sit", re: /wall sit|sentadilla isometrica en pared/, title: "Wall Sit · sentadilla isométrica", muscles: "Cuádriceps, glúteos y zona media.", cue: "Mantén la espalda apoyada y las rodillas alineadas con los pies.", accent: "#fb7185" },
    { key: "squat", re: /sentadilla|squat|wall ball/, title: "Sentadilla · flexión de cadera y rodillas", muscles: "Cuádriceps, glúteos e isquiotibiales.", cue: "Baja entre las caderas y mantén las rodillas alineadas.", accent: "#fb7185" },
    { key: "bridge", re: /puente de gluteo|glute bridge|hip thrust|patada de gluteo|frog pump/, title: "Puente · extensión de cadera", muscles: "Glúteo mayor e isquiotibiales.", cue: "Eleva la pelvis apretando glúteos sin arquear la espalda.", accent: "#fb7185" },
    { key: "jumping_jack", re: /jumping jack|step jack/, title: "Step Jack · apertura alterna", muscles: "Deltoides, glúteos y abductores de cadera.", cue: "Abre un pie cada vez y coordina los brazos sin impacto.", accent: "#fb7185" },
    { key: "high_knee", re: /high knee|rodillas altas|marcha rapida/, title: "Marcha alta · rodillas alternas", muscles: "Flexores de cadera, cuádriceps y zona media.", cue: "Eleva una rodilla cada vez manteniendo el tronco erguido.", accent: "#fb7185" },
    { key: "skater", re: /skater|patinador|monster walk|caminata lateral con banda/, title: "Patinador lateral · apoyo unilateral", muscles: "Glúteos, cuádriceps y abductores.", cue: "Desplázate de lado con pasos controlados y rodilla alineada.", accent: "#fb7185" },
    { key: "boxing", re: /shadow boxing|boxeo de sombra|golpes de velocidad|band punches/, title: "Golpeo · rotación controlada", muscles: "Hombros, brazos y zona media.", cue: "Alterna golpes sin bloquear el codo ni girar bruscamente.", accent: "#fb7185" },
    { key: "wall_drive", re: /wall drive|empujar pared|empuje de trineo/, title: "Empuje inclinado · fuerza de piernas", muscles: "Glúteos, cuádriceps, hombros y core.", cue: "Inclina el cuerpo como una pieza y empuja desde las piernas.", accent: "#fb7185" },
    { key: "floor_transition", re: /transicion.*suelo|levantarse del suelo/, title: "Transición suelo a de pie · control del tronco", muscles: "Piernas, glúteos y estabilizadores abdominales.", cue: "Apóyate y levántate sin impulso lumbar.", accent: "#fb7185" },
    { key: "pulldown", re: /jalon|pulldown|pull.?down|dominada|traccion descendente|ski erg/, title: "Tracción vertical · espalda", muscles: "Dorsal ancho, bíceps y musculatura escapular.", cue: "Lleva los codos hacia las costillas y controla el regreso.", accent: "#fb7185" },
    { key: "carry", re: /paseo|carry|caminar|farmer|suitcase/, title: "Transporte · marcha estable", muscles: "Agarre, trapecio y musculatura estabilizadora del tronco.", cue: "Camina erguida, con pasos controlados y sin inclinarte.", accent: "#fb7185" }
  ];
  for (var ri = 0; ri < rules.length; ri++) {
    if (rules[ri].re.test(label)) { key = rules[ri].key; break; }
  }
  if (!key) {
    if (exType === "pull") key = "row";
    else if (exType === "press") key = "chest_press";
    else if (exType === "leg") key = "squat";
    else if (exType === "core") key = "plank";
    else key = "carry";
  }
  var d = rules.filter(function(item) { return item.key === key; })[0] || rules[0];
  var skin = "url(#" + uid + "skin)";
  var body = "";
  var gear = "";
  var muscle = "";
  var floor = '<line x1="10" y1="101" x2="158" y2="101" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>';
  var front = '<ellipse cx="84" cy="15" rx="7" ry="8" fill="' + skin + '"/><path d="M78 14 Q78 5 86 7 Q93 9 91 17 Q87 12 78 14Z M91 13 Q99 15 96 23 Q94 21 92 20Z" fill="#332a2b"/>' +
    '<path d="M70 29 Q76 25 84 28 Q92 25 98 29 Q103 33 104 43 L98 59 Q94 66 97 71 L92 78 L76 78 L71 71 Q74 65 70 59 L64 43 Q65 34 70 29Z" fill="' + skin + '" stroke="#fff1e8" stroke-opacity=".48" stroke-width="1"/>' +
    '<path d="M70 34 Q77 30 83 33 L83 46 Q76 48 71 44Z M85 33 Q92 30 99 34 L98 44 Q92 48 85 46Z" fill="url(#' + uid + 'top)" stroke="#dbeafe" stroke-opacity=".28"/>' +
    '<path d="M75 64 Q84 67 94 64 L98 78 Q84 82 70 78Z" fill="url(#' + uid + 'shorts)" stroke="#dbeafe" stroke-opacity=".28"/>' +
    '<path d="M73 77 Q70 82 71 88 L69 97 Q69 100 73 100 Q76 100 77 97 L80 88 Q82 83 82 79 M86 79 Q87 84 89 89 L91 97 Q92 100 96 99 Q99 98 97 95 L95 86 Q94 81 96 77" fill="' + skin + '" stroke="#fff1e8" stroke-opacity=".24" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M68 33 Q62 39 63 47 L66 54 Q68 57 71 55 L72 51 L70 43 M100 33 Q106 39 105 47 L102 54 Q100 57 97 55 L96 51 L98 43" fill="' + skin + '" stroke="#fff1e8" stroke-opacity=".24" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>';
  var back = '<ellipse cx="84" cy="15" rx="7" ry="8" fill="' + skin + '"/><path d="M78 14 Q78 5 86 7 Q93 9 91 17 Q87 12 78 14Z M91 13 Q99 15 96 23 Q94 21 92 20Z" fill="#332a2b"/>' +
    '<path d="M70 29 Q76 25 84 28 Q92 25 98 29 Q103 33 104 43 L98 59 Q94 66 97 71 L92 78 L76 78 L71 71 Q74 65 70 59 L64 43 Q65 34 70 29Z" fill="' + skin + '" stroke="#fff1e8" stroke-opacity=".48" stroke-width="1"/>' +
    '<path d="M69 34 Q84 29 99 34 L97 57 Q84 64 71 57Z" fill="url(#' + uid + 'top)" stroke="#dbeafe" stroke-opacity=".28"/>' +
    '<path d="M75 64 Q84 67 94 64 L98 78 Q84 82 70 78Z" fill="url(#' + uid + 'shorts)" stroke="#dbeafe" stroke-opacity=".28"/>' +
    '<path d="M73 77 Q70 82 71 88 L69 97 Q69 100 73 100 Q76 100 77 97 L80 88 Q82 83 82 79 M86 79 Q87 84 89 89 L91 97 Q92 100 96 99 Q99 98 97 95 L95 86 Q94 81 96 77" fill="' + skin + '" stroke="#fff1e8" stroke-opacity=".24" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M68 33 Q62 39 63 47 L66 54 Q68 57 71 55 L72 51 L70 43 M100 33 Q106 39 105 47 L102 54 Q100 57 97 55 L96 51 L98 43" fill="' + skin + '" stroke="#fff1e8" stroke-opacity=".24" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>';
  var chestGlow = '<path d="M71 36 Q76 32 82 35 Q84 38 82 45 Q77 47 72 44Z M86 35 Q92 32 97 36 L96 44 Q91 47 86 45 Q84 38 86 35Z" fill="url(#' + uid + 'active)" opacity=".86"/>';
  var backGlow = '<path d="M69 37 Q73 33 79 35 L80 54 Q76 58 71 54Z M89 35 Q95 33 99 37 L97 54 Q92 58 88 54Z" fill="url(#' + uid + 'active)" opacity=".82"/>';
  var shoulderGlow = '<path d="M65 34 Q68 30 72 33 Q75 37 71 41 Q67 42 65 38Z M96 33 Q100 30 103 34 L103 38 Q100 42 96 41 Q93 37 96 33Z" fill="url(#' + uid + 'active)" opacity=".82"/>';
  var armGlow = '<path d="M64 39 Q68 38 69 42 L71 50 Q70 54 67 54 L64 48Z M99 42 Q100 38 104 39 L104 48 L101 54 Q98 54 97 50Z" fill="url(#' + uid + 'active)" opacity=".82"/>';
  var absGlow = '<path d="M76 48 Q84 46 92 48 L90 64 Q84 67 78 64Z" fill="url(#' + uid + 'active)" opacity=".78"/>';
  var legGlow = '<path d="M72 78 Q77 77 80 80 L77 91 Q75 95 71 94 L70 88Z M88 80 Q91 77 96 78 L97 88 L94 94 Q90 95 89 91Z" fill="url(#' + uid + 'active)" opacity=".8"/>';
  var gluteGlow = '<path d="M71 65 Q77 62 83 66 L82 74 Q77 77 72 73Z M85 66 Q91 62 97 65 L96 73 Q91 77 86 74Z" fill="url(#' + uid + 'active)" opacity=".8"/>';
  var keyFigures =  var keyFigures = {
    chest_press: function() {
      gear = '<path d="M43 40 L43 81 M37 42 L49 42 M43 77 L111 77" fill="none" stroke="#64748b" stroke-width="4" stroke-linecap="round"/><rect x="106" y="34" width="5" height="22" rx="2" fill="#94a3b8"/>';
      body = '<path d="M51 17 Q44 18 44 26 Q45 32 52 33 Q59 31 58 25 Q58 18 51 17Z" fill="' + skin + '"/><path d="M46 24 Q47 15 55 18 Q61 20 57 28 Q53 24 46 24Z" fill="#332a2b"/>' +
        '<path d="M51 33 Q59 34 65 39 L74 55 L69 66 L54 62 L49 45Z" fill="' + skin + '" stroke="#fff1e8" stroke-opacity=".45"/><path d="M53 36 L65 41 L70 55 L58 58 L51 46Z" fill="url(#' + uid + 'top)"/>' +
        '<path d="M56 59 Q66 59 72 63 L76 70 L63 75 L52 68Z" fill="url(#' + uid + 'shorts)"/>' +
        '<path d="M59 68 Q71 68 87 70 L101 74 L98 80 L71 78 L57 75 M62 70 L77 79 L83 88 L82 98 M76 70 L88 78 L101 79 L102 97" fill="none" stroke="' + skin + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M61 39 Q70 40 77 40 L99 40 M63 45 Q73 46 79 46 L99 46" fill="none" stroke="' + skin + '" stroke-width="6" stroke-linecap="round"><animate attributeName="d" values="M61 39 Q70 40 77 40 L99 40 M63 45 Q73 46 79 46 L99 46;M61 39 Q70 40 77 36 L99 35 M63 45 Q73 46 79 48 L99 48;M61 39 Q70 40 77 40 L99 40 M63 45 Q73 46 79 46 L99 46" dur="2s" repeatCount="indefinite"/></path><path d="M97 38 L104 38 M97 48 L104 48" stroke="#fbbf24" stroke-width="3"/>';
      muscle = '<path d="M56 39 Q61 37 66 41 L69 52 L59 51Z" fill="url(#' + uid + 'active)" opacity=".8"/>';
      return "Press de pecho · empuje horizontal sentado";
    },
    pushup: function()
    pushup: function() {
      gear = /declinad/.test(label) ? '<path d="M137 72 L160 72 L160 98 L137 98Z" fill="#475569"/><path d="M139 76 L158 76" stroke="#94a3b8" stroke-width="2"/>' : '';
      body = '<circle cx="27" cy="39" r="7" fill="' + skin + '"/><path d="M21 37 Q22 29 30 32 Q35 35 33 41 Q28 37 21 37Z" fill="#332a2b"/>' +
        '<path d="M34 41 Q54 40 74 48 Q93 56 113 55 L143 49 Q150 48 153 51 Q149 56 140 58 L112 64 Q91 66 72 58 L44 52Z" fill="' + skin + '" stroke="#fff1e8" stroke-opacity=".38" stroke-width="1"/>' +
        '<path d="M41 43 Q57 43 75 50 Q91 56 111 57 L119 58 L111 62 Q90 63 71 56 L45 50Z" fill="url(#' + uid + 'top)"/>' +
        '<path d="M48 51 Q55 54 62 55 L49 62 L38 69 L34 66 L43 57Z M52 52 Q61 55 70 57 L61 65 L52 73 L48 69 L56 59Z" fill="' + skin + '" stroke="#fff1e8" stroke-opacity=".28" stroke-width=".7" stroke-linejoin="round"><animate attributeName="d" values="M48 51 Q55 54 62 55 L49 62 L38 69 L34 66 L43 57Z M52 52 Q61 55 70 57 L61 65 L52 73 L48 69 L56 59Z;M48 51 Q55 54 62 55 L51 66 L46 76 L42 73 L45 61Z M52 52 Q61 55 70 57 L61 65 L52 73 L48 69 L56 59Z;M48 51 Q55 54 62 55 L49 62 L38 69 L34 66 L43 57Z M52 52 Q61 55 70 57 L61 65 L52 73 L48 69 L56 59Z" dur="2s" repeatCount="indefinite"/></path>' +
        '<path d="M68 57 Q86 62 105 62 L128 71 L149 73 M78 59 Q92 64 105 64 L121 76 L143 79" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M43 50 Q50 51 57 54" stroke="url(#' + uid + 'active)" stroke-width="5" stroke-linecap="round" opacity=".8"/>';
      muscle = '<path d="M48 45 Q58 45 68 50 L64 55 Q55 53 47 51Z" fill="url(#' + uid + 'active)" opacity=".75"/>';
      return "Flexión · cuerpo alineado y descenso del pecho";
    },
    straight_pulldown: function() {
      gear = '<path d="M72 10 L121 10 M121 10 L121 30" stroke="#94a3b8" stroke-width="4"/><path d="M91 33 L121 33" stroke="#fbbf24" stroke-width="3"/>';
      body = '<circle cx="62" cy="28" r="7" fill="' + skin + '"/><path d="M56 26 Q57 18 65 21 Q70 24 68 31 Q62 26 56 26Z" fill="#332a2b"/>' +
        '<path d="M67 35 Q77 36 85 45 L99 59 L91 67 L76 58 L64 49Z" fill="' + skin + '" stroke="#fff1e8" stroke-opacity=".4"/><path d="M68 37 L78 41 L92 57 L85 60 L73 49Z" fill="url(#' + uid + 'top)"/>' +
        '<path d="M91 63 L104 68 L106 77 L92 81 L82 73Z" fill="url(#' + uid + 'shorts)"/><path d="M88 77 L81 87 L77 98 M101 77 L108 87 L111 98" stroke="' + skin + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M70 39 Q83 39 94 43 L111 57 M74 43 Q87 43 98 48 L116 61" fill="none" stroke="' + skin + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M70 39 Q83 39 94 43 L111 57 M74 43 Q87 43 98 48 L116 61;M70 39 Q83 44 94 52 L111 67 M74 43 Q87 48 98 57 L116 71;M70 39 Q83 39 94 43 L111 57 M74 43 Q87 43 98 48 L116 61" dur="2s" repeatCount="indefinite"/></path>';
      muscle = backGlow + shoulderGlow;
      return "Pulldown con brazos rectos · hombros hacia las caderas";
    },
    biceps: function() {
      body = front + '<path d="M64 34 L58 44 L59 50 M104 34 L110 44 L109 50" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round"><animate attributeName="d" values="M64 34 L56 48 L56 61 M104 34 L112 48 L112 61;M64 34 L58 44 L59 50 M104 34 L110 44 L109 50;M64 34 L56 48 L56 61 M104 34 L112 48 L112 61" dur="1.8s" repeatCount="indefinite"/></path><circle cx="59" cy="50" r="4" fill="#fbbf24"/><circle cx="109" cy="50" r="4" fill="#fbbf24"/>';
      muscle = armGlow;
      return "Curl · flexión controlada del codo";
    },
    triceps: function() {
      body = front + '<path d="M64 34 L61 22 L62 12 M104 34 L107 22 L106 12" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round"><animate attributeName="d" values="M64 34 L60 22 L58 35 M104 34 L108 22 L110 35;M64 34 L61 22 L62 12 M104 34 L107 22 L106 12;M64 34 L60 22 L58 35 M104 34 L108 22 L110 35" dur="2s" repeatCount="indefinite"/></path>';
      muscle = armGlow;
      return "Extensión · tríceps";
    },
    row: function() {
      gear = '<path d="M28 66 L127 66 L137 91 L42 91Z" fill="#475569" opacity=".9"/><path d="M38 91 L34 100 M128 91 L132 100" stroke="#94a3b8" stroke-width="4"/>';
      body = '<circle cx="34" cy="29" r="7" fill="' + skin + '"/><path d="M28 27 Q29 19 37 22 Q42 25 40 32 Q35 28 28 27Z" fill="#332a2b"/>' +
        '<path d="M40 33 Q55 34 73 44 L96 50 Q106 52 112 57 L107 64 Q96 60 88 59 L66 54 L48 47Z" fill="' + skin + '" stroke="#fff1e8" stroke-opacity=".4" stroke-width="1"/>' +
        '<path d="M44 36 Q57 38 73 47 L91 51 L84 57 L65 51 L48 45Z" fill="url(#' + uid + 'top)"/>' +
        '<path d="M102 57 Q116 56 132 55 L144 59 L142 64 L125 65 L109 64Z M111 61 L132 65 L144 75" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M53 42 Q47 50 51 58 L63 61 M60 44 Q65 52 74 54 L82 54" fill="none" stroke="' + skin + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M53 42 Q47 50 51 58 L63 61 M60 44 Q65 52 74 54 L82 54;M53 42 Q51 47 60 48 L72 48 M60 44 Q67 48 77 49 L86 50;M53 42 Q47 50 51 58 L63 61 M60 44 Q65 52 74 54 L82 54" dur="2s" repeatCount="indefinite"/></path>' +
        '<circle cx="62" cy="61" r="3" fill="#fbbf24"/><circle cx="82" cy="54" r="3" fill="#fbbf24"/>';
      muscle = '<path d="M48 38 Q56 37 62 42 L69 47 L63 51 Q55 47 48 45Z" fill="url(#' + uid + 'active)" opacity=".8"/>';
      return "Remo inclinado · codos hacia atrás";
    },
    pulldown:
    pulldown: function() {
      gear = '<path d="M43 10 L126 10" stroke="#94a3b8" stroke-width="4"/><path d="M43 10 L43 99 M43 43 L63 43" stroke="#64748b" stroke-width="3"/><path d="M55 75 L120 75" stroke="#64748b" stroke-width="4"/><path d="M60 75 L60 96 M113 75 L113 96" stroke="#64748b" stroke-width="3"/>';
      body = '<circle cx="84" cy="22" r="7" fill="' + skin + '"/><path d="M78 20 Q79 12 87 15 Q92 18 90 25 Q84 20 78 20Z" fill="#332a2b"/>' +
        '<path d="M76 30 Q84 27 92 30 L97 51 Q94 59 91 66 L77 66 Q74 58 71 51Z" fill="' + skin + '" stroke="#fff1e8" stroke-opacity=".42"/><path d="M76 33 Q84 30 92 33 L94 50 Q84 55 74 50Z" fill="url(#' + uid + 'top)"/>' +
        '<path d="M77 64 L92 64 L94 73 Q84 77 75 73Z" fill="url(#' + uid + 'shorts)"/><path d="M78 72 L74 82 L72 95 M90 72 L94 82 L96 95" stroke="' + skin + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M74 34 Q68 27 64 21 L61 14 M94 34 Q100 27 104 21 L107 14" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M74 34 Q68 27 64 21 L61 14 M94 34 Q100 27 104 21 L107 14;M74 34 Q68 40 68 48 L68 54 M94 34 Q100 40 100 48 L100 54;M74 34 Q68 27 64 21 L61 14 M94 34 Q100 27 104 21 L107 14" dur="2s" repeatCount="indefinite"/></path><path d="M58 14 L110 14" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>';
      muscle = backGlow + shoulderGlow;
      return "Jalón al pecho · tracción vertical sentado";
    },
    squat:
    squat: function() {
      body = front + '<path d="M73 78 L68 88 L71 99 M82 79 L78 89 L78 99 M90 79 L94 89 L94 99 M97 78 L103 88 L101 99" fill="none" stroke="' + skin + '" stroke-width="8" stroke-linecap="round"><animate attributeName="d" values="M73 78 L68 88 L71 99 M82 79 L78 89 L78 99 M90 79 L94 89 L94 99 M97 78 L103 88 L101 99;M72 76 L65 83 L75 92 M81 77 L74 84 L78 92 M91 77 L98 84 L94 92 M98 76 L105 83 L96 92;M73 78 L68 88 L71 99 M82 79 L78 89 L78 99 M90 79 L94 89 L94 99 M97 78 L103 88 L101 99" dur="2.2s" repeatCount="indefinite"/></path><path d="M65 98 L77 98 M91 98 L104 98" stroke="#e2e8f0" stroke-width="3"/>';
      muscle = legGlow + gluteGlow;
      return "Sentadilla · cadera y rodillas flexionan";
    },
    hinge: function() {
      body = '<circle cx="98" cy="24" r="7" fill="' + skin + '" stroke="#f8fafc" stroke-opacity=".45"/><path d="M94 21 Q95 13 103 17 L105 24Z" fill="#252b38"/><path d="M94 31 L74 49 L60 68" fill="none" stroke="' + skin + '" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M94 31 L75 49 L61 68;M94 31 L66 45 L49 58;M94 31 L75 49 L61 68" dur="2.2s" repeatCount="indefinite"/></path><path d="M91 34 L74 50 L61 68" fill="none" stroke="url(#' + uid + 'top)" stroke-width="9" stroke-linecap="round"/><path d="M61 68 L74 84 L70 99 M61 68 L94 82 L103 99" fill="none" stroke="' + skin + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M59 57 L57 76 M65 57 L63 76" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>';
      muscle = gluteGlow + legGlow;
      return "Peso muerto · bisagra de cadera con espalda neutra";
    },
    lunge: function() {
      body = front + '<path d="M72 77 L64 87 L57 98 M81 79 L82 89 L82 99 M91 79 L94 87 L104 96 M98 77 L105 85 L115 85" fill="none" stroke="' + skin + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M72 77 L64 87 L57 98 M81 79 L82 89 L82 99 M91 79 L94 87 L104 96 M98 77 L105 85 L115 85;M72 77 L66 85 L73 92 M81 79 L77 88 L69 97 M91 79 L97 87 L106 96 M98 77 L108 84 L118 84;M72 77 L64 87 L57 98 M81 79 L82 89 L82 99 M91 79 L94 87 L104 96 M98 77 L105 85 L115 85" dur="2s" repeatCount="indefinite"/></path>';
      muscle = legGlow + gluteGlow;
      return "Zancada · baja manteniendo el equilibrio";
    },
    bridge: function() {
      body = '<circle cx="26" cy="73" r="7" fill="' + skin + '" stroke="#f8fafc" stroke-opacity=".45"/><path d="M21 70 Q22 62 30 66 L33 73Z" fill="#252b38"/><path d="M34 75 L70 75 L98 61 L113 65" fill="none" stroke="' + skin + '" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M34 75 L70 75 L98 61 L113 65;M34 75 L70 62 L98 45 L113 65;M34 75 L70 75 L98 61 L113 65" dur="2s" repeatCount="indefinite"/></path><path d="M97 61 L119 79 L139 98 M70 75 L82 86 L82 98" fill="none" stroke="' + skin + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>';
      muscle = '<ellipse cx="84" cy="66" rx="13" ry="7" fill="url(#' + uid + 'active)"><animate attributeName="cy" values="72;53;72" dur="2s" repeatCount="indefinite"/></ellipse>';
      return "Puente · extensión de cadera";
    },
    leg_machine: function() {
      gear = '<path d="M48 54 L48 94 M48 62 L72 62" stroke="#94a3b8" stroke-width="4"/><rect x="47" y="88" width="37" height="5" rx="2" fill="#64748b"/>';
      body = '<circle cx="82" cy="19" r="7" fill="' + skin + '" stroke="#f8fafc" stroke-opacity=".45"/><path d="M77 16 Q78 8 86 12 L89 19Z" fill="#252b38"/><path d="M82 27 L82 56" stroke="' + skin + '" stroke-width="14" stroke-linecap="round"/><path d="M72 31 Q82 27 92 31 L91 52 L73 52Z" fill="url(#' + uid + 'top)"/><path d="M74 54 L91 54 L91 63 L74 63Z" fill="url(#' + uid + 'shorts)"/><path d="M77 62 L64 76 L53 76 M87 62 L105 72 L127 72" fill="none" stroke="' + skin + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M77 62 L64 76 L53 76 M87 62 L105 72 L127 72;M77 62 L64 76 L53 76 M87 62 L110 80 L132 80;M77 62 L64 76 L53 76 M87 62 L105 72 L127 72" dur="2s" repeatCount="indefinite"/></path>';
      muscle = legGlow;
      return "Pierna · recorrido controlado de rodilla o tobillo";
    },
    plank: function() {
      body = '<circle cx="27" cy="50" r="7" fill="' + skin + '" stroke="#f8fafc" stroke-opacity=".45"/><path d="M22 46 Q23 38 31 42 L34 49Z" fill="#252b38"/><path d="M35 52 L104 57 L133 74" fill="none" stroke="' + skin + '" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M43 50 L101 56" stroke="url(#' + uid + 'top)" stroke-width="9" stroke-linecap="round"/><path d="M54 54 L46 74 L32 97 M53 54 L63 75 L65 97 M104 57 L123 76 L145 95" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M56 48 Q70 45 84 51 L81 61 Q67 62 56 58Z" fill="url(#' + uid + 'active)"/>';
      return "Plancha · cuerpo alineado y abdomen activo";
    },
    deadbug: function() {
      body = '<circle cx="25" cy="75" r="7" fill="' + skin + '" stroke="#f8fafc" stroke-opacity=".45"/><path d="M20 71 Q21 63 29 67 L32 74Z" fill="#252b38"/><path d="M34 76 L91 76" stroke="url(#' + uid + 'top)" stroke-width="14" stroke-linecap="round"/><path d="M51 75 L50 45 M91 76 L111 55 L128 55" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M51 75 L50 45 M91 76 L111 55 L128 55;M51 75 L24 50 M91 76 L113 88 L145 93;M51 75 L50 45 M91 76 L111 55 L128 55" dur="2.4s" repeatCount="indefinite"/></path><path d="M91 76 L111 56 L117 39 M91 76 L111 88 L138 89" fill="none" stroke="' + skin + '" stroke-width="8" stroke-linecap="round"/><ellipse cx="69" cy="76" rx="10" ry="6" fill="url(#' + uid + 'active)"/>';
      return "Dead Bug · brazo y pierna contrarios";
    },
    bird_dog: function() {
      body = '<circle cx="42" cy="46" r="7" fill="' + skin + '" stroke="#f8fafc" stroke-opacity=".45"/><path d="M37 42 Q38 34 46 38 L49 45Z" fill="#252b38"/><path d="M49 51 L103 59" stroke="url(#' + uid + 'top)" stroke-width="14" stroke-linecap="round"/><path d="M58 54 L43 74 L42 97 M97 58 L106 78 L106 97 M54 51 L31 34 L14 34 M102 59 L124 45 L151 42" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M58 54 L43 74 L42 97 M97 58 L106 78 L106 97 M54 51 L31 34 L14 34 M102 59 L124 45 L151 42;M58 54 L43 74 L42 97 M97 58 L106 78 L106 97 M54 51 L43 70 L48 93 M102 59 L118 80 L133 94;M58 54 L43 74 L42 97 M97 58 L106 78 L106 97 M54 51 L31 34 L14 34 M102 59 L124 45 L151 42" dur="2.2s" repeatCount="indefinite"/></path>';
      muscle = '<ellipse cx="78" cy="57" rx="11" ry="6" fill="url(#' + uid + 'active)"/>';
      return "Bird-Dog · extensión cruzada";
    },
    vacuum: function() {
      gear = '<path d="M54 96 L54 76 L112 76 L112 96 M59 77 L59 96 M107 77 L107 96" stroke="#64748b" stroke-width="4" fill="none"/>';
      body = '<circle cx="83" cy="18" r="7" fill="' + skin + '" stroke="#f8fafc" stroke-opacity=".45"/><path d="M78 15 Q79 7 87 11 L90 18Z" fill="#252b38"/><path d="M83 26 L83 36" stroke="' + skin + '" stroke-width="5"/><path d="M68 35 Q83 29 98 35 L96 70 Q83 77 70 70Z" fill="' + skin + '" stroke="#f8fafc" stroke-opacity=".45"/><path d="M69 43 Q83 47 97 43 L95 68 Q83 73 71 68Z" fill="url(#' + uid + 'top)"/><path d="M72 49 Q83 53 94 49 L92 65 Q83 69 74 65Z" fill="url(#' + uid + 'active)"><animate attributeName="d" values="M69 49 Q83 55 97 49 L95 68 Q83 74 71 68Z;M73 50 Q83 51 93 50 L92 65 Q83 68 74 65Z;M69 49 Q83 55 97 49 L95 68 Q83 74 71 68Z" dur="2.8s" repeatCount="indefinite"/></path><path d="M70 40 L59 54 L68 61 M96 40 L107 54 L98 61 M72 70 L66 84 L80 88 M94 70 L100 84 L86 88" fill="none" stroke="' + skin + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
      return "Vacío abdominal · respiración y faja profunda";
    },
    carry: function() {
      body = front + '<path d="M64 34 L59 50 L58 62 M104 34 L109 50 L110 62" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round"/><path d="M53 62 L63 62 M105 62 L115 62" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>';
      muscle = absGlow + shoulderGlow;
      return "Transporte · postura erguida y estable";
    }
  };
  if (key === "plank" && /pallof|anti.?rotacion/.test(label)) key = "pallof";
  keyFigures.straight_pulldown = keyFigures.straight_pulldown || keyFigures.pulldown;
  keyFigures.mobility = function() {
    body = '<circle cx="42" cy="46" r="7" fill="' + skin + '"/><path d="M37 42 Q38 34 46 38 L49 45Z" fill="#252b38"/><path d="M49 51 L102 59" stroke="url(#' + uid + 'top)" stroke-width="14" stroke-linecap="round"/><path d="M57 54 L44 74 L42 97 M97 58 L107 77 L108 97 M54 51 L40 68 L48 78 M102 59 L122 73 L139 84" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M57 54 L44 74 L42 97 M97 58 L107 77 L108 97 M54 51 L40 68 L48 78 M102 59 L122 73 L139 84;M57 54 L44 74 L42 97 M97 58 L107 77 L108 97 M54 51 L72 62 L91 68 M102 59 L122 73 L139 84;M57 54 L44 74 L42 97 M97 58 L107 77 L108 97 M54 51 L40 68 L48 78 M102 59 L122 73 L139 84" dur="2.4s" repeatCount="indefinite"/></path>';
    muscle = backGlow; return "Thread the Needle · rotación torácica";
  };
  keyFigures.leg_curl = function() {
    body = '<circle cx="28" cy="67" r="7" fill="' + skin + '"/><path d="M23 63 Q24 55 32 59 L35 66Z" fill="#252b38"/><path d="M36 70 L81 70 L104 64" stroke="url(#' + uid + 'top)" stroke-width="14" stroke-linecap="round"/><path d="M39 72 L40 88 L48 97 M104 64 L126 73 L145 73" fill="none" stroke="' + skin + '" stroke-width="8" stroke-linecap="round"/><path d="M104 64 L125 75 L144 75" stroke="' + skin + '" stroke-width="8" fill="none" stroke-linecap="round"><animate attributeName="d" values="M104 64 L125 75 L144 75;M104 64 L121 84 L136 89;M104 64 L125 75 L144 75" dur="2s" repeatCount="indefinite"/></path>';
    muscle = '<ellipse cx="112" cy="66" rx="14" ry="6" fill="url(#' + uid + 'active)"/>'; return "Curl femoral · flexión de rodilla";
  };
  keyFigures.calf_raise = function() {
    body = front + '<path d="M72 78 L72 91 L72 97 M82 78 L82 91 L82 97 M91 78 L91 91 L91 97 M99 78 L99 91 L99 97" fill="none" stroke="' + skin + '" stroke-width="8" stroke-linecap="round"><animate attributeName="d" values="M72 78 L72 91 L72 97 M82 78 L82 91 L82 97 M91 78 L91 91 L91 97 M99 78 L99 91 L99 97;M72 78 L72 88 L76 93 M82 78 L82 88 L86 93 M91 78 L91 88 L87 93 M99 78 L99 88 L95 93;M72 78 L72 91 L72 97 M82 78 L82 91 L82 97 M91 78 L91 91 L91 97 M99 78 L99 91 L99 97" dur="1.8s" repeatCount="indefinite"/></path>';
    muscle = legGlow; return "Elevación de talones · subida y bajada";
  };
  keyFigures.hip_abduction = function() {
    body = '<circle cx="38" cy="58" r="7" fill="' + skin + '"/><path d="M33 54 Q34 46 42 50 L45 57Z" fill="#252b38"/><path d="M45 62 L82 67 L104 70" stroke="url(#' + uid + 'top)" stroke-width="14" stroke-linecap="round"/><path d="M48 64 L41 83 L31 96 M102 70 L123 83 L145 87" stroke="' + skin + '" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M101 70 L125 61 L148 55" stroke="' + skin + '" stroke-width="8" fill="none" stroke-linecap="round"><animate attributeName="d" values="M101 70 L123 83 L145 87;M101 70 L125 61 L148 55;M101 70 L123 83 L145 87" dur="2s" repeatCount="indefinite"/></path>';
    muscle = gluteGlow; return "Abducción de cadera · pierna lateral";
  };
  keyFigures.wall_sit = function() {
    gear = '<line x1="128" y1="8" x2="128" y2="100" stroke="#94a3b8" stroke-width="4"/>';
    body = '<circle cx="89" cy="23" r="7" fill="' + skin + '"/><path d="M84 20 Q85 12 93 16 L96 23Z" fill="#252b38"/><path d="M88 31 L88 55" stroke="url(#' + uid + 'top)" stroke-width="14" stroke-linecap="round"/><path d="M79 55 L98 55 L98 66 L79 66Z" fill="url(#' + uid + 'shorts)"/><path d="M82 65 L105 76 L106 94 L86 94 M95 65 L75 76 L74 94 L90 94" fill="none" stroke="' + skin + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>';
    muscle = legGlow + gluteGlow; return "Wall Sit · posición isométrica";
  };
  keyFigures.lateral_hold = function() {
    body = front + '<path d="M64 34 L54 38 L46 40 M104 34 L114 38 L122 40" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round"/><circle cx="46" cy="40" r="4" fill="#fbbf24"/><circle cx="122" cy="40" r="4" fill="#fbbf24"/>';
    muscle = shoulderGlow; return "Sostenimiento lateral · posición isométrica";
  };
  keyFigures.pullover = function() {
    body = '<circle cx="27" cy="69" r="7" fill="' + skin + '"/><path d="M22 65 Q23 57 31 61 L34 68Z" fill="#252b38"/><path d="M35 72 L86 75 L111 65" stroke="' + skin + '" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M37 72 L86 75" stroke="url(#' + uid + 'top)" stroke-width="9" stroke-linecap="round"/><path d="M50 72 L44 96 M109 67 L130 84 L145 97" stroke="' + skin + '" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M50 72 L44 45 L58 25" stroke="' + skin + '" stroke-width="7" fill="none" stroke-linecap="round"><animate attributeName="d" values="M50 72 L44 45 L58 25;M50 72 L72 53 L92 45;M50 72 L44 45 L58 25" dur="2.3s" repeatCount="indefinite"/></path><circle cx="58" cy="25" r="4" fill="#fbbf24"/>';
    muscle = backGlow + chestGlow; return "Pull-over · arco controlado de hombro";
  };
  keyFigures.dip = function() {
    gear = '<path d="M45 37 L45 88 M123 37 L123 88 M45 43 L59 43 M109 43 L123 43" stroke="#94a3b8" stroke-width="3"/>';
    body = front + '<path d="M64 35 L58 47 L59 57 M104 35 L110 47 L109 57" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round"><animate attributeName="d" values="M64 35 L58 47 L59 57 M104 35 L110 47 L109 57;M64 35 L60 42 L61 49 M104 35 L108 42 L107 49;M64 35 L58 47 L59 57 M104 35 L110 47 L109 57" dur="2s" repeatCount="indefinite"/></path>';
    muscle = chestGlow + armGlow; return "Fondos · empuje con codos flexionados";
  };
  keyFigures.wall_slide = function() {
    gear = '<line x1="128" y1="8" x2="128" y2="101" stroke="#94a3b8" stroke-width="4"/>';
    body = front + '<path d="M64 34 L55 45 L55 57 M104 34 L113 45 L113 57" stroke="' + skin + '" stroke-width="7" fill="none" stroke-linecap="round"><animate attributeName="d" values="M64 34 L55 45 L55 57 M104 34 L113 45 L113 57;M64 34 L64 18 L67 9 M104 34 L104 18 L101 9;M64 34 L55 45 L55 57 M104 34 L113 45 L113 57" dur="2.3s" repeatCount="indefinite"/></path>';
    muscle = shoulderGlow + backGlow; return "Wall Slide · brazos de W a Y";
  };
  keyFigures.cuff = function() {
    body = front + '<path d="M64 35 L56 42 L56 53 M104 35 L112 42 L112 53" stroke="' + skin + '" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M56 53 L68 53 M112 53 L100 53" stroke="' + skin + '" stroke-width="6" fill="none" stroke-linecap="round"><animate attributeName="d" values="M56 53 L68 53 M112 53 L100 53;M56 53 L56 42 M112 53 L112 42;M56 53 L68 53 M112 53 L100 53" dur="2s" repeatCount="indefinite"/></path>';
    muscle = shoulderGlow + armGlow; return "Manguito rotador · rotación con codo estable";
  };
  keyFigures.leg_press = function() {
    gear = '<path d="M34 28 L34 92 M27 31 L45 31 M27 92 L45 92" stroke="#94a3b8" stroke-width="4"/><path d="M115 33 L151 21 L154 25 L122 42" fill="#64748b"/>';
    body = '<circle cx="70" cy="31" r="7" fill="' + skin + '"/><path d="M65 28 Q66 20 74 24 L77 31Z" fill="#252b38"/><path d="M75 38 L93 56 L117 58" stroke="' + skin + '" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M78 40 L95 55" stroke="url(#' + uid + 'top)" stroke-width="9" stroke-linecap="round"/><path d="M91 56 L74 74 L61 83 M91 56 L112 66 L139 37" stroke="' + skin + '" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M91 56 L74 74 L61 83 M91 56 L112 66 L139 37;M91 56 L72 72 L55 72 M91 56 L114 65 L146 21;M91 56 L74 74 L61 83 M91 56 L112 66 L139 37" dur="2.2s" repeatCount="indefinite"/></path>';
    muscle = legGlow + gluteGlow; return "Prensa · empuje de la plataforma";
  };
  keyFigures.mountain_climber = function() {
    body = '<circle cx="27" cy="48" r="7" fill="' + skin + '"/><path d="M22 44 Q23 36 31 40 L34 47Z" fill="#252b38"/><path d="M35 51 L104 58 L132 77" stroke="' + skin + '" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M42 49 L101 57" stroke="url(#' + uid + 'top)" stroke-width="9" stroke-linecap="round"/><path d="M47 54 L40 75 L30 97 M52 54 L59 74 L66 97 M100 58 L116 74 L130 93 M102 58 L87 69 L71 74" stroke="' + skin + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M47 54 L40 75 L30 97 M52 54 L59 74 L66 97 M100 58 L116 74 L130 93 M102 58 L87 69 L71 74;M47 54 L40 75 L30 97 M52 54 L59 74 L66 97 M100 58 L100 70 L87 76 M102 58 L87 69 L71 74;M47 54 L40 75 L30 97 M52 54 L59 74 L66 97 M100 58 L116 74 L130 93 M102 58 L87 69 L71 74" dur="1.3s" repeatCount="indefinite"/></path>';
    muscle = absGlow + shoulderGlow; return "Mountain Climber · rodillas alternas";
  };
  keyFigures.crawl = function() {
    body = '<circle cx="41" cy="44" r="7" fill="' + skin + '"/><path d="M36 40 Q37 32 45 36 L48 43Z" fill="#252b38"/><path d="M49 49 L102 56" stroke="url(#' + uid + 'top)" stroke-width="13" stroke-linecap="round"/><path d="M55 51 L44 72 L36 94 M59 52 L67 72 L73 94 M100 56 L111 72 L115 94 M101 56 L126 68 L144 80" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M55 51 L44 72 L36 94 M59 52 L67 72 L73 94 M100 56 L111 72 L115 94 M101 56 L126 68 L144 80;M55 51 L44 72 L36 94 M59 52 L67 72 L73 94 M100 56 L105 68 L97 90 M101 56 L126 68 L144 80;M55 51 L44 72 L36 94 M59 52 L67 72 L73 94 M100 56 L111 72 L115 94 M101 56 L126 68 L144 80" dur="1.8s" repeatCount="indefinite"/></path>';
    muscle = absGlow + shoulderGlow; return "Gateo · apoyos alternos en cuadrupedia";
  };
  keyFigures.burpee = function() {
    body = '<circle cx="83" cy="30" r="7" fill="' + skin + '"/><path d="M78 27 Q79 19 87 23 L90 30Z" fill="#252b38"/><path d="M83 38 L83 59" stroke="url(#' + uid + 'top)" stroke-width="13" stroke-linecap="round"/><path d="M77 58 L66 71 L56 76 M89 58 L100 71 L110 76 M77 58 L67 80 L64 98 M89 58 L100 80 L103 98" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M77 58 L66 71 L56 76 M89 58 L100 71 L110 76 M77 58 L67 80 L64 98 M89 58 L100 80 L103 98;M77 58 L68 74 L53 92 M89 58 L99 74 L114 92 M77 58 L67 80 L64 98 M89 58 L100 80 L103 98;M77 58 L66 71 L56 76 M89 58 L100 71 L110 76 M77 58 L67 80 L64 98 M89 58 L100 80 L103 98" dur="2.4s" repeatCount="indefinite"/></path>';
    muscle = legGlow + chestGlow; return "Burpee adaptado · agáchate y vuelve a subir";
  };
  keyFigures.boxing = function() {
    body = front + '<path d="M64 35 L57 42 L48 38 M104 35 L112 42 L125 37" stroke="' + skin + '" stroke-width="7" fill="none" stroke-linecap="round"><animate attributeName="d" values="M64 35 L57 42 L48 38 M104 35 L112 42 L125 37;M64 35 L56 43 L39 42 M104 35 L114 42 L132 42;M64 35 L57 42 L48 38 M104 35 L112 42 L125 37" dur="1.2s" repeatCount="indefinite"/></path>';
    muscle = shoulderGlow + armGlow + absGlow; return "Boxeo de sombra · golpes alternos";
  };
  keyFigures.jumping_jack = function() {
    body = front + '<path d="M64 34 L54 25 L43 18 M104 34 L114 25 L125 18 M73 78 L62 85 L53 96 M96 78 L107 85 L116 96" stroke="' + skin + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M64 34 L62 43 L61 52 M104 34 L106 43 L107 52 M73 78 L77 88 L79 99 M96 78 L93 88 L91 99;M64 34 L54 25 L43 18 M104 34 L114 25 L125 18 M73 78 L62 85 L53 96 M96 78 L107 85 L116 96;M64 34 L62 43 L61 52 M104 34 L106 43 L107 52 M73 78 L77 88 L79 99 M96 78 L93 88 L91 99" dur="1.5s" repeatCount="indefinite"/></path>';
    muscle = shoulderGlow + legGlow; return "Step Jack · apertura sin salto";
  };
  keyFigures.high_knee = function() {
    body = front + '<path d="M73 78 L69 87 L70 98 M82 78 L81 87 L79 98 M91 78 L101 85 L98 98 M97 77 L102 84 L106 90" stroke="' + skin + '" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M73 78 L69 87 L70 98 M82 78 L81 87 L79 98 M91 78 L101 85 L98 98 M97 77 L102 84 L106 90;M73 78 L66 84 L72 91 M82 78 L80 87 L79 98 M91 78 L100 85 L98 98 M97 77 L103 83 L109 89;M73 78 L69 87 L70 98 M82 78 L81 87 L79 98 M91 78 L101 85 L98 98 M97 77 L102 84 L106 90" dur="1.1s" repeatCount="indefinite"/></path>';
    muscle = legGlow; return "Marcha alta · rodillas alternas";
  };
  keyFigures.skater = function() {
    body = front + '<path d="M72 78 L63 87 L53 97 M82 79 L78 90 L77 99 M91 78 L101 85 L113 87 M97 77 L108 83 L121 84" stroke="' + skin + '" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M72 78 L63 87 L53 97 M82 79 L78 90 L77 99 M91 78 L101 85 L113 87 M97 77 L108 83 L121 84;M72 78 L66 86 L78 92 M82 79 L77 89 L74 99 M91 78 L101 85 L119 87 M97 77 L108 82 L126 82;M72 78 L63 87 L53 97 M82 79 L78 90 L77 99 M91 78 L101 85 L113 87 M97 77 L108 83 L121 84" dur="1.6s" repeatCount="indefinite"/></path>';
    muscle = legGlow + gluteGlow; return "Patinador · paso lateral sin salto";
  };
  keyFigures.snatch = function() {
    body = front + '<path d="M64 35 L61 47 L62 60 M104 35 L108 23 L111 10" stroke="' + skin + '" stroke-width="7" fill="none" stroke-linecap="round"><animate attributeName="d" values="M64 35 L60 45 L55 58 M104 35 L108 23 L111 10;M64 35 L61 47 L62 60 M104 35 L108 23 L111 10;M64 35 L60 45 L55 58 M104 35 L108 23 L111 10" dur="2s" repeatCount="indefinite"/></path><circle cx="111" cy="10" r="5" fill="#fbbf24"/>';
    muscle = legGlow + gluteGlow + shoulderGlow; return "Arrancada ligera · extensión de cadera y brazo";
  };
  keyFigures.floor_transition = function() {
    body = '<circle cx="42" cy="76" r="7" fill="' + skin + '"/><path d="M37 72 Q38 64 46 68 L49 75Z" fill="#252b38"/><path d="M50 78 L70 84 L82 67" stroke="' + skin + '" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M79 67 L91 48 L93 29" stroke="' + skin + '" stroke-width="14" fill="none" stroke-linecap="round"><animate attributeName="d" values="M79 67 L91 48 L93 29;M79 67 L84 72 L82 92;M79 67 L91 48 L93 29" dur="2.3s" repeatCount="indefinite"/></path><path d="M55 80 L47 96 M70 84 L76 98" stroke="' + skin + '" stroke-width="8" stroke-linecap="round"/>';
    muscle = legGlow + absGlow; return "Transición suelo a de pie · apoyo controlado";
  };
  keyFigures.wall_drive = function() {
    gear = '<line x1="145" y1="12" x2="145" y2="100" stroke="#94a3b8" stroke-width="5"/>';
    body = '<circle cx="92" cy="29" r="7" fill="' + skin + '"/><path d="M87 26 Q88 18 96 22 L99 29Z" fill="#252b38"/><path d="M88 37 L67 56 L55 71" stroke="' + skin + '" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M86 39 L68 56" stroke="url(#' + uid + 'top)" stroke-width="9" stroke-linecap="round"/><path d="M55 71 L72 83 L68 99 M55 71 L37 86 L27 98 M69 51 L108 39 L143 39" stroke="' + skin + '" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    muscle = gluteGlow + legGlow + shoulderGlow; return "Empuje inclinado · fuerza desde las piernas";
  };
  keyFigures.loaded_drag = function() {
    body = '<circle cx="54" cy="30" r="7" fill="' + skin + '"/><path d="M49 27 Q50 19 58 23 L61 30Z" fill="#252b38"/><path d="M57 38 L75 62 L104 67" stroke="' + skin + '" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M59 40 L78 62" stroke="url(#' + uid + 'top)" stroke-width="9" stroke-linecap="round"/><path d="M103 67 L113 84 L124 98 M103 67 L87 84 L79 98 M71 48 L58 63 L45 70" stroke="' + skin + '" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M71 48 L56 58 L45 64;M71 48 L63 61 L57 69;M71 48 L56 58 L45 64" dur="2s" repeatCount="indefinite"/></path><path d="M45 70 L30 83" stroke="#fbbf24" stroke-width="3" stroke-dasharray="3 2"/>';
    muscle = backGlow + armGlow; return "Arrastre · tracción con el tronco estable";
  };
  keyFigures.wall_slide = keyFigures.wall_slide || keyFigures.lateral_raise;
  keyFigures.cuff = keyFigures.cuff || keyFigures.lateral_raise;
  keyFigures.pullover = keyFigures.pullover || keyFigures.pulldown;
  keyFigures.leg_press = keyFigures.leg_press || keyFigures.leg_machine;
  keyFigures.mountain_climber = keyFigures.mountain_climber || keyFigures.plank;
  keyFigures.crawl = keyFigures.crawl || keyFigures.bird_dog;
  keyFigures.burpee = keyFigures.burpee || keyFigures.pushup;
  keyFigures.boxing = keyFigures.boxing || keyFigures.carry;
  keyFigures.jumping_jack = keyFigures.jumping_jack || keyFigures.lateral_raise;
  keyFigures.high_knee = keyFigures.high_knee || keyFigures.lunge;
  keyFigures.skater = keyFigures.skater || keyFigures.lunge;
  keyFigures.snatch = keyFigures.snatch || keyFigures.overhead_press;
  keyFigures.floor_transition = keyFigures.floor_transition || keyFigures.squat;
  keyFigures.wall_drive = keyFigures.wall_drive || keyFigures.pushup;
  keyFigures.loaded_drag = keyFigures.loaded_drag || keyFigures.row;
  var figureBuilder = keyFigures[key];
  if (!figureBuilder) figureBuilder = keyFigures.carry;
  var movementTitle = figureBuilder();
  if (key === "pallof") {
    gear = '<rect x="12" y="42" width="5" height="22" rx="2" fill="#64748b"/><path d="M17 51 L59 51" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3"/>';
    body = front + '<path d="M64 37 L53 48 L37 50 M104 37 L94 48 L80 50" fill="none" stroke="' + skin + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" values="M64 37 L58 49 L55 52 M104 37 L94 48 L80 50;M64 37 L53 48 L37 50 M104 37 L94 48 L80 50;M64 37 L58 49 L55 52 M104 37 L94 48 L80 50" dur="2s" repeatCount="indefinite"/></path><circle cx="37" cy="50" r="3" fill="#fbbf24"/>';
    muscle = absGlow;
    movementTitle = "Press Pallof · resistencia a la rotación";
  }
  if (key === "hinge") body = body + gluteGlow + legGlow;
  if (key === "squat" || key === "lunge") body = body + legGlow + gluteGlow;
  if (key === "row" || key === "pulldown") muscle = muscle + backGlow + shoulderGlow;
  if (key === "chest_press" || key === "pushup") muscle = muscle + chestGlow + shoulderGlow;
  if (key === "overhead_press" || key === "lateral_raise" || key === "biceps" || key === "triceps") muscle = muscle + shoulderGlow + armGlow;
  if (key === "plank" || key === "deadbug" || key === "bird_dog" || key === "vacuum" || key === "pallof") muscle = muscle + absGlow;
  if (key === "bridge") muscle = muscle + gluteGlow;
  if (key === "leg_machine") muscle = muscle + legGlow;
  var svg = '<defs>' +
    '<linearGradient id="' + uid + 'skin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff7ed"/><stop offset=".28" stop-color="#dbe4ef"/><stop offset=".62" stop-color="#8795a7"/><stop offset="1" stop-color="#f8fafc"/></linearGradient>' +
    '<linearGradient id="' + uid + 'top" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#64748b"/><stop offset=".45" stop-color="#273449"/><stop offset="1" stop-color="#111827"/></linearGradient>' +
    '<linearGradient id="' + uid + 'shorts" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#475569"/><stop offset=".55" stop-color="#1e293b"/><stop offset="1" stop-color="#0f172a"/></linearGradient>' +
    '<radialGradient id="' + uid + 'active"><stop stop-color="#fb7185"/><stop offset=".65" stop-color="#ef4444"/><stop offset="1" stop-color="#991b1b"/></radialGradient>' +
    '<filter id="' + uid + 'shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter></defs>' +
    '<rect x="1" y="1" width="166" height="110" rx="10" fill="#0f172a"/>' +
    '<ellipse cx="84" cy="102" rx="48" ry="4" fill="#020617" opacity=".65" filter="url(#' + uid + 'shadow)"/>' +
    floor + gear + body + muscle +
    '<path d="M16 19 L24 19 M20 15 L20 23" stroke="#f8fafc" stroke-opacity=".4" stroke-width="1"/>';
  var muscleText = d.muscles;
  if (tag && /espalda|dorsal|romboide|trapecio/.test(tag)) muscleText = "Dorsal ancho, trapecio y musculatura escapular.";
  else if (tag && /hombro|deltoide/.test(tag)) muscleText = "Deltoides y estabilizadores del hombro.";
  else if (tag && /pecho|pectoral/.test(tag)) muscleText = "Pectoral mayor, tríceps y deltoides anterior.";
  else if (tag && /biceps/.test(tag)) muscleText = "Bíceps braquial y flexores del antebrazo.";
  else if (tag && /triceps/.test(tag)) muscleText = "Tríceps braquial.";
  else if (tag && /pierna|cuadriceps|gluteo|femoral|gemelo/.test(tag)) muscleText = "Glúteos, cuádriceps e isquiotibiales según el movimiento.";
  else if (tag && /core|abdomen|oblicuo/.test(tag)) muscleText = "Transverso abdominal, recto y oblicuos.";
  return '' +
    '<div style="display:flex;align-items:center;gap:.7rem;flex-wrap:wrap;width:100%;">' +
      '<svg width="176" height="118" viewBox="0 0 168 112" role="img" aria-label="Ilustración de ejercicio: ' + escapeAttr(movementTitle) + '" xmlns="http://www.w3.org/2000/svg" style="flex:0 0 176px;background:#0f172a;border:1px solid rgba(148,163,184,.3);border-radius:11px;">' + svg + '</svg>' +
      '<div style="font-size:.72rem;color:var(--text-muted);line-height:1.32;flex:1;min-width:170px;">' +
        '<b style="display:block;color:' + d.accent + ';margin-bottom:3px;">' + escapeAttr(movementTitle) + '</b>' +
        '<div><b style="color:var(--text-main);">Músculos:</b> ' + escapeAttr(muscleText) + '</div>' +
        '<div style="margin-top:3px;"><b style="color:var(--text-main);">Cómo hacerlo:</b> ' + escapeAttr(d.cue) + '</div>' +
        '<div style="font-size:.63rem;margin-top:3px;opacity:.8;">Figura femenina ilustrada; la zona activa aparece resaltada.</div>' +
      '</div>' +
    '</div>';
}

var MOTIVATIONAL_PIN_THEMES = {
  yo: [
    { title: "Chispa encendida", desc: "Hoy cuentas y sumas. Cada serie en casa construye tu versión más fuerte." },
    { title: "Sin excusas en casa", desc: "No hace falta un gimnasio enorme cuando tienes constancia y cabeza." },
    { title: "Agarre de acero", desc: "Mancuernas, barra, discos, gomas y straps listos: tu fuerza crece hoy." },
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
  var map = (toggledPins && toggledPins[userKey]) ? toggledPins[userKey] : {};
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

function unlockNextAutomaticPin(userKey, deferCloudSave) {
  toggledPins = normalizePinsState(toggledPins);
  if (!toggledPins[userKey]) toggledPins[userKey] = {};
  var prefix = (userKey === "clara") ? "pin_clara_" : "pin_ale_";
  for (var i = 1; i <= PINS_TOTAL_COUNT; i++) {
    var pId = prefix + i;
    if (!toggledPins[userKey][pId]) {
      toggledPins[userKey][pId] = true;
      if (!deferCloudSave) saveToggledPins(false);
      return i;
    }
  }
  if (!deferCloudSave) saveToggledPins(false);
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
  var localParsed = normalizeStreakTrackerState(null);
  try {
    var raw = localStorage.getItem(STORAGE_KEY_WORKOUT_STREAK_TRACKER);
    if (raw) localParsed = normalizeStreakTrackerState(JSON.parse(raw));
  } catch (e) {}

  setTimeout(function() {
    syncWorkoutStreaksFromCloud(true);
  }, 70);

  return localParsed;
}

var streakTracker = loadWorkoutStreakTracker();

function saveWorkoutStreakTracker(skipCloudMerge, strict) {
  streakTracker = normalizeStreakTrackerState(streakTracker);
  streakTracker.updatedAt = Date.now();

  if (!window.supabaseClient) {
    try { localStorage.setItem(STORAGE_KEY_WORKOUT_STREAK_TRACKER, JSON.stringify(streakTracker)); } catch (e) {}
    if (strict) return Promise.reject(new Error("No hay conexión con Supabase para guardar las rachas."));
    return Promise.resolve({ localOnly: true });
  }
  if (isSyncingWorkoutStreaks) {
    if (strict) return Promise.reject(new Error("Ya hay una sincronización de rachas en curso. Inténtalo de nuevo."));
    return Promise.resolve({ syncing: true });
  }

  isSyncingWorkoutStreaks = true;
  return persistWorkoutCloudRecord("workout_streaks", streakTracker, !!skipCloudMerge, mergeStreakTrackerStates)
    .then(function(result) {
      streakTracker = normalizeStreakTrackerState(result.data);
      try { localStorage.setItem(STORAGE_KEY_WORKOUT_STREAK_TRACKER, JSON.stringify(streakTracker)); } catch (e) {}
      return result;
    })
    .catch(function(err) {
      console.warn("Error guardando rachas en Supabase:", err);
      if (strict) throw err;
      return { error: err };
    })
    .finally(function() {
      isSyncingWorkoutStreaks = false;
    });
}

function evaluateWeeklyStreakState(userKey, deferCloudSave) {
  var profileKey = (userKey === "clara") ? "clara" : "yo";
  var nowWk = getISOWeekKey(new Date());
  streakTracker = normalizeStreakTrackerState(streakTracker);
  var state = streakTracker[profileKey];

  if (state.currentWeekKey !== nowWk) {
    if (state.weeklySessions < WEEKLY_GOAL_SESSIONS) state.currentStreak = 0;
    state.currentWeekKey = nowWk;
    state.weeklySessions = 0;
    state.goalBonusAwarded = false;
    state.updatedAt = Date.now();
    if (!deferCloudSave) saveWorkoutStreakTracker(false);
  }
  return state;
}

function registerSessionInWeeklyStreak(userKey, deferCloudSave) {
  var profileKey = (userKey === "clara") ? "clara" : "yo";
  var state = evaluateWeeklyStreakState(profileKey, !!deferCloudSave);

  state.weeklySessions += 1;
  state.currentStreak += 1;
  state.updatedAt = Date.now();

  var bonusAwarded = false;
  if (state.weeklySessions >= WEEKLY_GOAL_SESSIONS && !state.goalBonusAwarded) {
    state.goalBonusAwarded = true;
    bonusAwarded = true;
  }

  if (!deferCloudSave) saveWorkoutStreakTracker(false);
  return { state: state, bonusAwarded: bonusAwarded };
}

function resetWorkoutStreaksOnly() {
  if (!window.confirm("Se reiniciarán las rachas semanales de Genesys y Clara. Los puntos y pines no se borrarán. ¿Continuar?")) return;
  var nowWk = getISOWeekKey(new Date());
  streakTracker = {
    yo: { currentStreak: 0, currentWeekKey: nowWk, weeklySessions: 0, goalBonusAwarded: false, updatedAt: Date.now() },
    clara: { currentStreak: 0, currentWeekKey: nowWk, weeklySessions: 0, goalBonusAwarded: false, updatedAt: Date.now() },
    updatedAt: Date.now()
  };
  saveWorkoutStreakTracker(true);
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

/* =========================================================
   PERFIL CORPORAL, MANTENIMIENTO Y NUTRICIÓN
   ========================================================= */

var MEAL_SLOTS = [
  { key: "desayuno", label: "Desayuno ☀️" },
  { key: "almuerzo", label: "Almuerzo 🍽️" },
  { key: "merienda", label: "Merienda 🍎" },
  { key: "cena", label: "Cena 🌙" }
];

var GOAL_MODES = {
  mantenimiento: { label: "Mantenimiento", deltaKcal: 0, desc: "Objetivo diario calculado con tus datos actuales." },
  perdida: { label: "Pérdida de grasa", deltaKcal: -400, desc: "Objetivo diario orientado a reducir grasa de forma gradual." },
  masa: { label: "Subir masa muscular", deltaKcal: 300, desc: "Objetivo diario orientado a ganar masa muscular progresivamente." }
};

function formatWorkoutKcal(value) {
  var rounded = Math.round(Number(value) || 0);
  try { return new Intl.NumberFormat("es-ES").format(rounded); }
  catch (e) { return String(rounded); }
}

var ACTIVITY_FACTORS = {
  sedentario: { label: "Sedentario (poco movimiento)", factor: 1.2 },
  ligero: { label: "Actividad ligera (1-3 días/sem)", factor: 1.375 },
  moderado: { label: "Actividad moderada (3-5 días/sem)", factor: 1.55 },
  alto: { label: "Actividad alta (6-7 días/sem)", factor: 1.725 }
};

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
  { keywords: ["queso fresco", "queso de burgos", "burgos"], label: "Queso fresco", kcal: 98, protein: 11.5, carbs: 3.4, fat: 4.3 },
  { keywords: ["queso crema", "cream cheese", "untar"], label: "Queso crema (referencia genérica)", kcal: 342, protein: 5.9, carbs: 4.1, fat: 34.2 },
  { keywords: ["leche", "leche semidesnatada", "leche desnatada"], label: "Leche", kcal: 46, protein: 3.3, carbs: 4.8, fat: 1.5 },
  { keywords: ["proteina", "proteína", "whey"], label: "Proteína en polvo", kcal: 380, protein: 78.0, carbs: 7.0, fat: 4.5 },
  { keywords: ["aceite", "aove", "aceite de oliva"], label: "Aceite de oliva virgen extra", kcal: 884, protein: 0.0, carbs: 0.0, fat: 100.0 },
  { keywords: ["aguacate"], label: "Aguacate", kcal: 160, protein: 2.0, carbs: 8.5, fat: 14.7 },
  { keywords: ["acai", "pulpa de acai", "acaí"], label: "Pulpa de açaí sin azúcar (referencia genérica)", kcal: 70, protein: 1.0, carbs: 4.0, fat: 5.0 },
  { keywords: ["almendra", "almendras", "nueces", "frutos secos"], label: "Frutos secos", kcal: 580, protein: 20.0, carbs: 8.0, fat: 50.0 },
  { keywords: ["berenjena", "berenjenas"], label: "Berenjena cruda (referencia genérica)", kcal: 25, protein: 1.0, carbs: 5.9, fat: 0.2 },
  { keywords: ["tomate", "tomates"], label: "Tomate crudo", kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2 },
  { keywords: ["pepino"], label: "Pepino crudo", kcal: 15, protein: 0.7, carbs: 3.6, fat: 0.1 },
  { keywords: ["zanahoria"], label: "Zanahoria cruda", kcal: 41, protein: 0.9, carbs: 9.6, fat: 0.2 },
  { keywords: ["queso curado"], label: "Queso curado (referencia genérica)", kcal: 400, protein: 25.0, carbs: 1.5, fat: 33.0 },
  { keywords: ["queso semicurado"], label: "Queso semicurado (referencia genérica)", kcal: 370, protein: 25.0, carbs: 1.5, fat: 29.0 },
  { keywords: ["queso mozzarella", "mozzarella"], label: "Mozzarella (referencia genérica)", kcal: 280, protein: 18.0, carbs: 2.2, fat: 22.0 },
  { keywords: ["queso edam", "edam"], label: "Queso Edam (referencia genérica)", kcal: 357, protein: 25.0, carbs: 1.4, fat: 27.0 },
  { keywords: ["brocoli", "brócoli", "verdura", "verduras", "ensalada", "calabacin", "calabacín"], label: "Verduras / Hortalizas", kcal: 32, protein: 2.2, carbs: 4.5, fat: 0.4 },
  { keywords: ["lentejas", "garbanzos", "alubias", "legumbres"], label: "Legumbre cocida", kcal: 116, protein: 7.8, carbs: 19.5, fat: 0.6 }
];

function normalizeSpanishText(str) {
  return String(str || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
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
      // Coincidencia por frase completa, no por fragmentos dentro de otra palabra.
      var escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      var boundary = new RegExp("(^|[^a-z0-9])" + escaped + "([^a-z0-9]|$)", "i");
      if (boundary.test(norm)) return entry;
    }
  }
  return null;
}

function calculateMifflinMaintenance(weightKg, heightCm, ageYears, activityKey, calorieSex) {
  var w = Math.max(35, Number(weightKg) || 70);
  var h = Math.max(120, Number(heightCm) || 165);
  var a = Math.max(14, Number(ageYears) || 30);
  var actObj = ACTIVITY_FACTORS[activityKey] || ACTIVITY_FACTORS.moderado;
  // Mifflin–St Jeor: la constante depende del sexo usado por la ecuación.
  var sexConstant = calorieSex === "male" ? 5 : -161;
  var bmr = (10 * w) + (6.25 * h) - (5 * a) + sexConstant;
  var tdee = Math.round((bmr * actObj.factor) / 10) * 10;
  return Math.max(1100, tdee);
}

function loadBodyProfileLog() {
  // Los perfiles privados se hidratan después de validar la sesión, desde
  // su caché individual y su registro personal protegido por RLS.
  return { yo: defaultBodyProfile("yo"), clara: defaultBodyProfile("clara") };
}

function defaultBodyProfile(userKey) {
  // Valores neutros de inicio: los datos corporales reales se introducen
  // dentro de la sesión de cada usuario y no quedan publicados en el código.
  var weight = 70;
  var height = 165;
  var age = 30;
  var activity = "moderado";
  return {
    weightKg: weight,
    heightCm: height,
    age: age,
    activity: activity,
    calorieSex: "female",
    autoCalcMaintenance: true,
    customMaintenance: calculateMifflinMaintenance(weight, height, age, activity, "female"),
    weightHistory: []
  };
}

var bodyProfileLog = loadBodyProfileLog();
function saveBodyProfileLog() {
  var auth;
  try { auth = getWorkoutAuthenticatedContext(); } catch (e) { return; }
  var profileKey = auth.profileKey;
  if (profileKey !== "yo" && profileKey !== "clara") return;
  var data = bodyProfileLog[profileKey] || defaultBodyProfile(profileKey);
  try { localStorage.setItem(STORAGE_KEY_BODY_PROFILE_LOG + "_" + auth.userId, JSON.stringify(data)); } catch (e) {}
  persistWorkoutPersonalCloudRecord("workout_body_profile", data).catch(function(err) {
    console.warn("No se pudo sincronizar el perfil corporal privado:", err && err.message ? err.message : err);
  });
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
    meals: { desayuno: [], almuerzo: [], merienda: [], cena: [] }
  };
}

function loadNutritionLog() {
  // La alimentación se carga por cuenta tras autenticar; no precargamos
  // el registro de la otra persona desde una clave local compartida.
  return { yo: {}, clara: {} };
}

var nutritionLog = loadNutritionLog();

function saveNutritionLog() {
  var auth;
  try { auth = getWorkoutAuthenticatedContext(); } catch (e) { return; }
  var profileKey = auth.profileKey;
  if (profileKey !== "yo" && profileKey !== "clara") return;
  var data = nutritionLog[profileKey] || {};
  try { localStorage.setItem(STORAGE_KEY_NUTRITION_LOG + "_" + auth.userId, JSON.stringify(data)); } catch (e) {}
  persistWorkoutPersonalCloudRecord("workout_nutrition_log", data).catch(function(err) {
    console.warn("No se pudo sincronizar el registro nutricional privado:", err && err.message ? err.message : err);
  });
}

function getEffectiveMaintenanceForUser(userKey) {
  var prof = getUserBodyProfile(userKey);
  if (prof.autoCalcMaintenance) {
    return calculateMifflinMaintenance(prof.weightKg, prof.heightCm, prof.age, prof.activity, prof.calorieSex);
  }
  return Math.max(800, Number(prof.customMaintenance) || calculateMifflinMaintenance(prof.weightKg, prof.heightCm, prof.age, prof.activity, prof.calorieSex));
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
  var totalKcal = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0;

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
    diffVsTarget: Math.round(totalKcal - targetKcal),
    netVsWatch: Math.round(totalKcal - watchKcal)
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
  var aEl = document.getElementById("nut-age-input");  var actEl = document.getElementById("nut-activity-select");
  var sexEl = document.getElementById("nut-calorie-sex-select");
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
  if (sexEl && (sexEl.value === "male" || sexEl.value === "female")) prof.calorieSex = sexEl.value;
  if (actEl && ACTIVITY_FACTORS[actEl.value]) prof.activity = actEl.value;

  if (fromManualMaintInput && maintEl) {
    var mManual = parseInt(maintEl.value, 10);
    if (!isNaN(mManual) && mManual >= 800 && mManual <= 6000) {
      prof.autoCalcMaintenance = false;
      prof.customMaintenance = mManual;
    }
  } else {
    // Cada cambio de peso, altura, edad o actividad reactiva el cálculo automático.
    // El mantenimiento manual solo se conserva si se edita expresamente ese campo.
    prof.autoCalcMaintenance = true;
    prof.customMaintenance = calculateMifflinMaintenance(prof.weightKg, prof.heightCm, prof.age, prof.activity, prof.calorieSex);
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
  prof.customMaintenance = calculateMifflinMaintenance(prof.weightKg, prof.heightCm, prof.age, prof.activity, prof.calorieSex);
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
    if (hintEl) hintEl.textContent = normalizeSpanishText(foodText).trim() === "queso"
      ? "Hay muchos tipos de queso y sus valores cambian mucho. Especifica fresco, curado, semicurado, mozzarella, Edam, etc., o busca el producto exacto."
      : "Escribe un alimento (ej. berenjena, manzana, pavo, avena, arroz, huevo...) y gramos: se autocompletará y podrás editarlo.";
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


var openFoodFactsResults = [];

function selectOpenFoodFactsProduct(index) {
  var product = openFoodFactsResults[index];
  if (!product) return;
  var n = product.nutriments || {};
  var kcal100 = Number(n["energy-kcal_100g"]);
  if (!isFinite(kcal100) && isFinite(Number(n.energy_100g))) kcal100 = Number(n.energy_100g) / 4.184;
  var p100 = Number(n.proteins_100g), c100 = Number(n.carbohydrates_100g), f100 = Number(n.fat_100g);
  if (![kcal100, p100, c100, f100].every(function(v) { return isFinite(v) && v >= 0; })) {
    var hint = document.getElementById("nut-autofill-hint");
    if (hint) hint.textContent = "Este producto no tiene todos los valores nutricionales necesarios. Introduce los datos de su etiqueta.";
    return;
  }
  var gramsEl = document.getElementById("nut-food-grams");
  var grams = extractGramsValue(gramsEl ? gramsEl.value : "", "");
  var factor = grams / 100;
  var set = function(id, value, digits) {
    var el = document.getElementById(id);
    if (el) el.value = String(Math.round(value * factor * Math.pow(10, digits)) / Math.pow(10, digits));
  };
  set("nut-food-kcal", kcal100, 0);
  set("nut-food-prot", p100, 1);
  set("nut-food-carbs", c100, 1);
  set("nut-food-fat", f100, 1);
  var nameEl = document.getElementById("nut-food-name");
  var label = [product.product_name, product.brands].filter(Boolean).join(" · ");
  if (nameEl && product.product_name) nameEl.value = product.product_name;
  var hint = document.getElementById("nut-autofill-hint");
  if (hint) hint.textContent = "Open Food Facts · " + label + " · valores por 100 g ajustados a " + grams + " g. Datos colaborativos: comprueba la etiqueta del envase.";
  var results = document.getElementById("nut-food-search-results");
  if (results) results.innerHTML = "";
}

async function searchFoodDatabase() {
  var nameEl = document.getElementById("nut-food-name");
  var hint = document.getElementById("nut-autofill-hint");
  var resultsEl = document.getElementById("nut-food-search-results");
  var query = nameEl ? nameEl.value.trim() : "";
  if (!query) {
    if (hint) hint.textContent = "Escribe el nombre de un alimento o producto para buscarlo.";
    return;
  }
  if (hint) hint.textContent = "Buscando en Open Food Facts…";
  if (resultsEl) resultsEl.innerHTML = "";
  try {
    var url = "https://world.openfoodfacts.org/cgi/search.pl?search_terms=" +
      encodeURIComponent(query) + "&search_simple=1&action=process&json=1&page_size=12&fields=product_name,brands,nutriments,quantity,code";
    var response = await fetch(url, { headers: { "Accept": "application/json" } });
    if (!response.ok) throw new Error("HTTP " + response.status);
    var data = await response.json();
    openFoodFactsResults = (data.products || []).filter(function(p) {
      var n = p.nutriments || {};
      var kcal = Number(n["energy-kcal_100g"]);
      if (!isFinite(kcal) && isFinite(Number(n.energy_100g))) kcal = Number(n.energy_100g) / 4.184;
      return p.product_name && isFinite(kcal) && isFinite(Number(n.proteins_100g)) &&
        isFinite(Number(n.carbohydrates_100g)) && isFinite(Number(n.fat_100g));
    }).slice(0, 8);
    if (!openFoodFactsResults.length) {
      if (hint) hint.textContent = "No he encontrado productos con información nutricional completa. No voy a inventar valores: introduce los de la etiqueta.";
      return;
    }
    if (hint) hint.textContent = "Selecciona el producto exacto. Comprueba siempre los datos del envase.";
    if (resultsEl) {
      resultsEl.innerHTML = openFoodFactsResults.map(function(p, i) {
        var title = [p.product_name, p.brands].filter(Boolean).join(" · ");
        return '<button type="button" class="inv-btn-mini" style="display:block;width:100%;text-align:left;margin:0.25rem 0;padding:0.5rem;" onclick="selectOpenFoodFactsProduct(' + i + ')">' +
          escapeAttr(title) + ' · ' + escapeAttr(p.quantity || "Cantidad no indicada") + '</button>';
      }).join("");
    }
  } catch (err) {
    if (hint) hint.textContent = "No se pudo consultar Open Food Facts ahora. Comprueba la conexión o introduce los datos de la etiqueta.";
    console.warn("Error consultando Open Food Facts:", err);
  }
}


var nutritionOcrLoadingPromise = null;

function loadNutritionOcrLibrary() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (nutritionOcrLoadingPromise) return nutritionOcrLoadingPromise;
  nutritionOcrLoadingPromise = new Promise(function(resolve, reject) {
    var script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
    script.onload = function() {
      if (window.Tesseract) resolve(window.Tesseract);
      else reject(new Error("No se pudo iniciar el lector OCR."));
    };
    script.onerror = function() {
      nutritionOcrLoadingPromise = null;
      reject(new Error("No se pudo descargar el lector OCR."));
    };
    document.head.appendChild(script);
  });
  return nutritionOcrLoadingPromise;
}

function extractNutritionValuesFromOcrText(textValue) {
  var lines = String(textValue || "").split(/\r?\n/).map(function(x) {
    return normalizeSpanishText(x).replace(/\s+/g, " ").trim();
  }).filter(Boolean);
  function findValue(pattern, unit) {
    for (var i = 0; i < lines.length; i++) {
      if (!pattern.test(lines[i])) continue;
      var line = lines[i] + " " + (lines[i + 1] || "");
      var re = unit === "kcal" ? /(\d+(?:[.,]\d+)?)\s*kcal\b/i : /(\d+(?:[.,]\d+)?)\s*g\b/i;
      var match = line.match(re);
      if (match) return parseFloat(match[1].replace(",", "."));
    }
    return null;
  }
  return {
    kcal: findValue(/energia|valor energetico|kcal/, "kcal"),
    protein: findValue(/proteinas?/, "g"),
    carbs: findValue(/hidratos|carbohidratos/, "g"),
    fat: findValue(/grasas?/, "g")
  };
}

async function readNutritionLabelPhoto(input) {
  var file = input && input.files ? input.files[0] : null;
  var hint = document.getElementById("nut-autofill-hint");
  if (!file) return;
  if (!/^image\//.test(file.type || "")) {
    if (hint) hint.textContent = "Selecciona una fotografía en formato de imagen.";
    return;
  }
  if (hint) hint.textContent = "Leyendo la etiqueta de la fotografía… Puede tardar unos segundos.";
  try {
    var Tesseract = await loadNutritionOcrLibrary();
    var result = await Tesseract.recognize(file, "spa");
    var values = extractNutritionValuesFromOcrText(result && result.data ? result.data.text : "");
    var fields = [["nut-food-kcal", values.kcal], ["nut-food-prot", values.protein], ["nut-food-carbs", values.carbs], ["nut-food-fat", values.fat]];
    var filled = 0;
    fields.forEach(function(pair) {
      var el = document.getElementById(pair[0]);
      if (el && pair[1] !== null && isFinite(pair[1])) { el.value = String(pair[1]); filled++; }
    });
    if (hint) hint.textContent = filled === 4
      ? "He leído los cuatro valores. Comprueba que correspondan a 100 g/ml y revisa la etiqueta antes de añadir el alimento."
      : "He podido leer " + filled + " de 4 valores. Completa o corrige manualmente los campos usando la etiqueta; no se añadirán datos inventados.";
  } catch (err) {
    console.warn("Error leyendo etiqueta nutricional:", err);
    if (hint) hint.textContent = "No se pudo leer la fotografía. Puedes introducir manualmente los valores de la etiqueta.";
  } finally { input.value = ""; }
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

  if (isNaN(kcalVal)) kcalVal = match ? Math.round(match.kcal * (gramsNum / 100)) : 0;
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
    prof.customMaintenance = calculateMifflinMaintenance(prof.weightKg, prof.heightCm, prof.age, prof.activity, prof.calorieSex);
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
      prof.customMaintenance = calculateMifflinMaintenance(prof.weightKg, prof.heightCm, prof.age, prof.activity, prof.calorieSex);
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
  var profileLabel = (currentUser === "clara") ? "Clara" : "Genesys";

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

  var goalKcalForMode = function(modeKey) {
    var mode = GOAL_MODES[modeKey] || GOAL_MODES.mantenimiento;
    return Math.max(900, tot.baseMaint + mode.deltaKcal);
  };
  var modeButtonsHtml = "" +
    "<button class=\"loc-btn " + (dayRec.goalMode === "mantenimiento" ? "active" : "") + "\" onclick=\"setNutritionGoalMode('mantenimiento')\">⚖️ Mantenimiento · " + formatWorkoutKcal(goalKcalForMode("mantenimiento")) + " kcal</button>" +
    "<button class=\"loc-btn " + (dayRec.goalMode === "perdida" ? "active" : "") + "\" onclick=\"setNutritionGoalMode('perdida')\">🔥 Pérdida de grasa · " + formatWorkoutKcal(goalKcalForMode("perdida")) + " kcal</button>" +
    "<button class=\"loc-btn " + (dayRec.goalMode === "masa" ? "active" : "") + "\" onclick=\"setNutritionGoalMode('masa')\">💪 Subir masa muscular · " + formatWorkoutKcal(goalKcalForMode("masa")) + " kcal</button>";

  var calorieSexOptionsHtml = "<option value=\"female\"" + (prof.calorieSex === "female" ? " selected" : "") + ">Femenina</option>" +
    "<option value=\"male\"" + (prof.calorieSex === "male" ? " selected" : "") + ">Masculina</option>";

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
  var slotItemsHtml = slotItems.length === 0
    ? "<p style=\"font-size:0.76rem; color:var(--text-muted); margin-top:0.4rem;\">Aún no has registrado nada en " + escapeAttr(currentSlotObj.label) + " hoy.</p>"
    : slotItems.map(function(it) {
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
        "<div style=\"display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:0.45rem; margin-bottom:0.45rem;\">" +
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
          "<div class=\"profile-form-group\" style=\"margin:0; min-width:0;\">" +
            "<label style=\"font-size:0.7rem;\">Fórmula de gasto:</label>" +
            "<select id=\"nut-calorie-sex-select\" class=\"mini-select\" style=\"width:100%; min-width:0; box-sizing:border-box;\" onchange=\"updateBodyProfileAndCalc(false)\">" + calorieSexOptionsHtml + "</select>" +
          "</div>" +
        "</div>" +
        "<div class=\"profile-form-group\" style=\"margin:0; min-width:0;\">" +
          "<label style=\"font-size:0.7rem;\">Nivel de actividad:</label>" +
          "<select id=\"nut-activity-select\" class=\"mini-select\" style=\"width:100%; min-width:0; box-sizing:border-box;\" onchange=\"updateBodyProfileAndCalc(false)\">" +
            activityOptionsHtml +
          "</select>" +
        "</div>" +
      "</div>" +

      "<div class=\"location-toggle-bar\" style=\"margin-top:0.65rem; margin-bottom:0.35rem;\">" + modeButtonsHtml + "</div>" +
      "<p style=\"font-size:0.7rem;color:var(--text-muted);margin-bottom:0.75rem;\">Cada opción muestra tu objetivo diario final. Se actualiza al cambiar tu peso, estatura, edad, actividad o fórmula de gasto.</p>" +

      "<div style=\"display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.55rem; margin-bottom:0.75rem;\">" +
        "<div class=\"profile-form-group\" style=\"margin:0; min-width:0;\">" +
          "<label style=\"font-size:0.74rem;\">Mantenimiento estimado (kcal):</label>" +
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

      "<div style=\"display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.45rem; margin-bottom:0.7rem;\">" + mealSummaryCards + "</div>" +

      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.45rem; flex-wrap:wrap;\">" +
        "<button class=\"btn-secondary\" style=\"font-size:0.72rem;\" onclick=\"resetTodayMealsAndWatch()\">🧹 Reiniciar comidas y reloj de hoy</button>" +
        "<button class=\"btn-secondary\" style=\"font-size:0.72rem;\" onclick=\"resetUserNutritionAndProfile()\">🔄 Reiniciar todo este perfil</button>" +
      "</div>" +
    "</div>" +

    "<div class=\"card\" style=\"margin-bottom:0.85rem; border-color:#fbbf24; box-sizing:border-box;\">" +
      "<h4 style=\"font-size:0.9rem; color:#fbbf24; margin-bottom:0.35rem;\">🍽️ Registrar Comida y Sumar al Cálculo</h4>" +
      "<p id=\"nut-autofill-hint\" style=\"font-size:0.72rem; color:var(--text-muted); margin-bottom:0.55rem;\">Escribe un alimento (ej. manzana, pavo, avena, arroz, huevo...) y gramos: se autocompletará y podrás editarlo.</p>" +

      "<div style=\"display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.45rem; margin-bottom:0.45rem;\">" +
        "<select id=\"nut-meal-slot\" class=\"mini-select\" style=\"width:100%; min-width:0; box-sizing:border-box;\" onchange=\"selectMealSlotFilter(this.value)\">" + slotSelectOptions + "</select>" +
        "<input type=\"text\" id=\"nut-food-grams\" class=\"profile-input\" style=\"width:100%; min-width:0; box-sizing:border-box;\" placeholder=\"Cantidad (ej. 150 g)\" oninput=\"autoFillFoodMacrosFromInput()\" onchange=\"autoFillFoodMacrosFromInput()\">" +
      "</div>" +

      "<div style=\"display:grid;grid-template-columns:minmax(0,1fr);gap:0.45rem;margin-bottom:0.45rem;\">" +
        "<input type=\"text\" id=\"nut-food-name\" class=\"profile-input\" style=\"width:100%;min-width:0;box-sizing:border-box;\" placeholder=\"Alimento o plato (ej. berenjena, queso fresco, avena...)\" oninput=\"autoFillFoodMacrosFromInput()\" onchange=\"autoFillFoodMacrosFromInput()\">" +
        "<div style=\"display:grid;grid-template-columns:1fr 1fr;gap:0.45rem;\">" +
          "<button type=\"button\" class=\"inv-btn-mini\" style=\"width:100%;padding:0.55rem;\" onclick=\"searchFoodDatabase()\">🔎 Buscar en Open Food Facts</button>" +
          "<label for=\"nut-label-photo\" class=\"inv-btn-mini\" style=\"display:block;text-align:center;width:100%;padding:0.55rem;cursor:pointer;\">📷 Leer etiqueta con foto</label>" +
        "</div>" +
        "<input id=\"nut-label-photo\" type=\"file\" accept=\"image/*\" capture=\"environment\" style=\"display:none;\" onchange=\"readNutritionLabelPhoto(this)\">" +
        "<div id=\"nut-food-search-results\" style=\"margin-bottom:0.25rem;\"></div>" +
        "<input type=\"number\" id=\"nut-food-kcal\" class=\"profile-input\" style=\"width:100%;min-width:0;box-sizing:border-box;\" placeholder=\"Kcal\" min=\"0\" step=\"1\">" +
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

      "<div style=\"margin-top:0.7rem;\">" + weightHistHtml + "</div>" +
    "</div>";
}

/* =========================================================
   CATÁLOGO UNIFICADO DE 6 GRUPOS x 30 EJERCICIOS
   CON ADAPTACIÓN AUTOMÁTICA A TU MATERIAL EN CASA (SIN RODILLO)
   ========================================================= */

var UNIFIED_EXERCISE_CATALOG = {
  espalda: [
    { name: "Remo sentado en máquina con apoyo al pecho (agarre neutro)", tag: "Espalda / Tracción", exType: "pull", desc: "Inicio: Pecho apoyado, agarre neutro firme.\nEjecución: Tira atrás juntando escápulas y vuelve sin tirones.\nEspalda: Apoyo frontal que descarga zona lumbar.", claraWeight: "25-35 kg", homeName: "Remo con mancuernas y straps (agarre neutro)", homeDesc: "Inicio: Torso inclinado 45° con straps y mancuernas.\nEjecución: Tira hacia costillas juntando escápulas con control.\nEspalda: Columna neutra y abdomen firme sin balanceo.", homeWeight: "10-14 kg/lado" },
    { name: "Remo sentado en máquina con apoyo al pecho (agarre prono ancho)", tag: "Espalda / Tracción", exType: "pull", desc: "Inicio: Pecho en apoyo, agarre prono ancho.\nEjecución: Abre codos hacia atrás activando espalda alta.\nEspalda: Zona lumbar protegida por el apoyo.", claraWeight: "25-35 kg", homeName: "Remo inclinado a 45° con barra y straps (agarre prono)", homeDesc: "Inicio: Pies ancho de caderas, barra con straps.\nEjecución: Lleva la barra hacia la zona baja del pecho/abdomen.\nEspalda: Espalda recta y mirada neutra al suelo.", homeWeight: "20-30 kg" },
    { name: "Jalón al pecho en polea alta con barra ancha", tag: "Dorsal / Postura", exType: "pull", desc: "Inicio: Sentada con sujeción en muslos, barra ancha.\nEjecución: Baja la barra hacia la parte alta del pecho.\nEspalda: No te tumbes atrás; mantén pecho abierto.", claraWeight: "25-32 kg", homeName: "Jalón con goma elástica alta o remo alto con banda", homeDesc: "Inicio: Banda fijada en punto alto o puerta.\nEjecución: Tira hacia el pecho/hombros llevando codos abajo.\nEspalda: Abdomen activo sin arquear la lumbar.", homeWeight: "Banda media/fuerte" },
    { name: "Jalón al pecho en polea alta con agarre estrecho (triángulo)", tag: "Dorsal / Agarre", exType: "pull", desc: "Inicio: Agarre en triángulo en polea alta.\nEjecución: Tira hacia el esternón con codos cerca del cuerpo.\nEspalda: Postura erguida y control en la subida.", claraWeight: "25-35 kg", homeName: "Remo con banda elástica sentado (agarre estrecho)", homeDesc: "Inicio: Sentada en esterilla con banda alrededor de pies o ancla.\nEjecución: Tira del agarre al abdomen apretando escápulas.\nEspalda: Mantén torso erguido sin encorvar.", homeWeight: "Banda fuerte" },
    { name: "Jalón al pecho supino (palmas hacia ti) en polea", tag: "Dorsal / Bíceps", exType: "pull", desc: "Inicio: Palmas mirando hacia ti en polea alta.\nEjecución: Tira abajo pegando codos a los costados.\nEspalda: Columna estable sin balanceo.", claraWeight: "25-32 kg", homeName: "Remo con barra agarre supino y straps", homeDesc: "Inicio: Agarre supino con straps asegurados.\nEjecución: Tira hacia la zona baja del abdomen controlando.\nEspalda: Mantén tronco firme a 45°.", homeWeight: "20-30 kg" },
    { name: "Jalón unilateral en polea alta (un brazo a la vez)", tag: "Tracción Unilateral", exType: "pull", desc: "Inicio: Sujeta el agarre con una mano en polea alta.\nEjecución: Tira del codo hacia la cadera del mismo lado.\nEspalda: Evita inclinarte lateralmente.", claraWeight: "12-18 kg", homeName: "Remo unilateral apoyado con mancuerna y strap", homeDesc: "Inicio: Una mano y rodilla apoyadas en banco/silla.\nEjecución: Tira del codo hacia la cadera con control.\nEspalda: Columna neutra sin rotar la cintura.", homeWeight: "10-14 kg" },
    { name: "Remo invertido bajo mesa o barra baja (piernas flexionadas, casa)", tag: "Tracción Casa", exType: "pull", desc: "Inicio: Cuerpo bajo superficie/barra firme, rodillas dobladas.\nEjecución: Tira del pecho hacia el borde manteniendo cuerpo alineado.\nEspalda: Glúteos y abdomen firmes para no hundir cadera.", claraWeight: "Peso corporal", homeName: "Remo con mancuernas en apoyo inclinado en casa", homeDesc: "Inicio: Inclinada adelante con mancuernas y straps.\nEjecución: Tira de codos atrás apretando escápulas 1 seg.\nEspalda: Espalda neutra sin tirones.", homeWeight: "10-12 kg" },
    { name: "Remo invertido con piernas estiradas (casa)", tag: "Tracción Progresiva", exType: "pull", desc: "Inicio: Cuerpo recto con talones apoyados.\nEjecución: Sube el pecho hacia el apoyo juntando escápulas.\nEspalda: Mantén línea recta de cabeza a talones.", claraWeight: "Peso corporal", homeName: "Remo Pendlay controlado desde el suelo con barra", homeDesc: "Inicio: Barra en el suelo, espalda neutra y paralela.\nEjecución: Tira hacia el pecho y apoya con control cada rep.\nEspalda: Reajusta postura antes de cada repetición.", homeWeight: "20-28 kg" },
    { name: "Pull-over en polea alta con cuerda", tag: "Dorsal / Chaleco", exType: "pull", desc: "Inicio: De pie o ligera bisagra, cuerda en polea alta.\nEjecución: Baja la cuerda en arco hasta los muslos con codos firmes.\nEspalda: Abdomen apretado para proteger la lumbar.", claraWeight: "15-22 kg", homeName: "Pull-over con mancuerna o disco en esterilla", homeDesc: "Inicio: Tumbada boca arriba, peso vertical sobre el pecho.\nEjecución: Lleva el peso atrás con codos semi-fijos y vuelve.\nEspalda: Zona lumbar apoyada plana contra el suelo.", homeWeight: "10-14 kg" },
    { name: "Pull-over en máquina Nautilus", tag: "Dorsal / Expansión", exType: "pull", desc: "Inicio: Espalda y codos ajustados en la máquina.\nEjecución: Empuja hacia abajo con codos guiando el recorrido.\nEspalda: Mantén el cinturón/apoyo bien ajustado.", claraWeight: "20-35 kg", homeName: "Pull-over con banda elástica tumbada o de pie", homeDesc: "Inicio: Banda anclada arriba o sujeta con ambas manos.\nEjecución: Lleva brazos en arco hacia las caderas.\nEspalda: Core firme sin arquear la espalda.", homeWeight: "Banda media/fuerte" },
    { name: "Face Pulls en polea alta (agarre cuerda)", tag: "Postura / Escápulas", exType: "pull", desc: "Inicio: Cuerda a altura de pecho/ojos.\nEjecución: Tira hacia los ojos separando y rotando manos atrás.\nEspalda: Junta escápulas sin arquear zona lumbar.", claraWeight: "12-20 kg", homeName: "Face Pulls con banda elástica en casa", homeDesc: "Inicio: Banda fijada a altura de pecho/ojos.\nEjecución: Tira hacia la cara abriendo manos hacia atrás.\nEspalda: Abdomen activo, sin tirar con el cuello.", homeWeight: "Banda ligera/media" },
    { name: "Face Pulls con banda elástica anclada a puerta (casa)", tag: "Postura / Escápulas", exType: "pull", desc: "Inicio: Banda anclada firme en puerta.\nEjecución: Tira hacia la altura de la cara separando extremos.\nEspalda: Mantén costillas abajo y postura estable.", claraWeight: "Banda media", homeName: "Pájaros inclinada con mancuernas ligeras (deltoides posterior)", homeDesc: "Inicio: Inclinada adelante con mancuernas a los lados.\nEjecución: Abre brazos hacia los lados guiando con codos.\nEspalda: Espalda plana sin balancear el torso.", homeWeight: "4-6 kg" },
    { name: "Remo a un brazo apoyando mano y rodilla en banco (mancuerna/garrafa)", tag: "Espalda Unilateral", exType: "pull", desc: "Inicio: Mano y rodilla apoyadas, peso colgando.\nEjecución: Tira del codo hacia la cadera con control.\nEspalda: Columna neutra sin rotar la cintura.", claraWeight: "10-16 kg", homeName: "Remo a un brazo apoyando mano en banco/silla con mancuerna", homeDesc: "Inicio: Apoyo firme de mano y pie retrasado.\nEjecución: Lleva la mancuerna hacia la cadera sin girar hombro.\nEspalda: Zona lumbar estable y neutra.", homeWeight: "10-14 kg" },
    { name: "Remo Seal (acostado boca abajo en banco elevado con mancuernas)", tag: "Espalda Sin Lumbar", exType: "pull", desc: "Inicio: Pecho y abdomen apoyados en banco elevado.\nEjecución: Tira de las mancuernas hacia las costillas.\nEspalda: Descarga total de la zona lumbar.", claraWeight: "10-14 kg/lado", homeName: "Remo al pecho apoyada sobre respaldo inclinado/silla", homeDesc: "Inicio: Pecho apoyado en respaldo firme.\nEjecución: Sube codos hacia atrás apretando escápulas.\nEspalda: Sin impulso ni carga lumbar.", homeWeight: "8-12 kg" },
    { name: "Remo en polea baja sentado manteniendo pecho erguido (sin balanceo)", tag: "Espalda Media", exType: "pull", desc: "Inicio: Sentada con ligera flexión de rodillas.\nEjecución: Tira al abdomen manteniendo torso firme.\nEspalda: Evita inclinarte adelante y atrás.", claraWeight: "25-35 kg", homeName: "Remo con barra o mancuernas de pie (sin balanceo)", homeDesc: "Inicio: Ligera inclinación del tronco, abdomen firme.\nEjecución: Tira hacia el ombligo controlando la bajada.\nEspalda: Espalda bloqueada en posición neutra.", homeWeight: "20-28 kg" },
    { name: "Remo con banda elástica sentado en el suelo con piernas estiradas (casa)", tag: "Tracción / Postura", exType: "pull", desc: "Inicio: Sentada con piernas extendidas y banda en pies.\nEjecución: Tira atrás juntando escápulas.\nEspalda: Crece con la coronilla sin redondear hombros.", claraWeight: "Banda media", homeName: "Remo con banda elástica o mancuernas sentado en silla", homeDesc: "Inicio: Sentada al borde de una silla con espalda recta.\nEjecución: Tira hacia atrás llevando codos a costillas.\nEspalda: Postura estable sin encorvar.", homeWeight: "Banda / 8-10 kg" },
    { name: "Remo en posición de plancha alta alternando brazos / Renegade Row ligero (casa)", tag: "Espalda / Anti-Rotación", exType: "pull", desc: "Inicio: Plancha alta con apoyo firme y pies separados.\nEjecución: Alterna tirar de un brazo al costado sin girar cadera.\nEspalda: Cadera paralela al suelo y core apretado.", claraWeight: "6-10 kg", homeName: "Remo alterno en cuadrupedia / plancha con mancuernas", homeDesc: "Inicio: Apoyo firme de manos sobre mancuernas o suelo.\nEjecución: Rema con un brazo sin que rote la pelvis.\nEspalda: Zona lumbar firme y sin hundirse.", homeWeight: "8-10 kg" },
    { name: "Dominadas asistidas en máquina (Gravitron)", tag: "Tracción Vertical", exType: "pull", desc: "Inicio: Apoyo en plataforma con contrapeso ajustado.\nEjecución: Tira arriba llevando el pecho hacia el agarre.\nEspalda: Baja lento manteniendo escápulas controladas.", claraWeight: "Contrapeso -25 kg", homeName: "Retracción escapular y jalón con banda elástica alta", homeDesc: "Inicio: Banda fijada en punto alto, brazos extendidos.\nEjecución: Baja hombros y tira hacia el pecho con control.\nEspalda: Sin arquear la columna.", homeWeight: "Banda fuerte" },
    { name: "Dominadas excéntricas (solo bajada lenta desde silla, casa)", tag: "Control Excéntrico", exType: "pull", desc: "Inicio: Arriba con ayuda de apoyo/silla.\nEjecución: Baja en 3-5 segundos controlando toda la caída.\nEspalda: Mantén tensión en espalda y abdomen.", claraWeight: "Peso corporal", homeName: "Remo excéntrico lento con barra o mancuernas (3-4 seg)", homeDesc: "Inicio: Barra o mancuernas arriba tras el tirón.\nEjecución: Baja el peso en 3-4 segundos frenando el movimiento.\nEspalda: Espalda neutra en toda la bajada.", homeWeight: "20-25 kg" },
    { name: "Dominadas australianas con toalla enganchada en puerta (casa)", tag: "Tracción Horizontal", exType: "pull", desc: "Inicio: Sujeción firme con pies adelantados.\nEjecución: Tira del pecho hacia las manos manteniendo cuerpo recto.\nEspalda: Glúteos y abdomen firmes.", claraWeight: "Peso corporal", homeName: "Remo con mancuernas y straps (agarre neutro cerrado)", homeDesc: "Inicio: Inclinada 45° con straps y mancuernas.\nEjecución: Tira hacia la cadera con codos pegados.\nEspalda: Columna neutra sin balanceo.", homeWeight: "10-14 kg" },
    { name: "Encogimientos de trapecio en máquina de pecho/hombros sentada", tag: "Trapecio / Chaleco", exType: "pull", desc: "Inicio: Sentada erguida sujetando asas.\nEjecución: Sube hombros hacia orejas sin doblar codos.\nEspalda: Espalda apoyada y estable.", claraWeight: "20-35 kg", homeName: "Encogimientos de trapecio con barra y straps", homeDesc: "Inicio: De pie con barra al frente y straps puestos.\nEjecución: Eleva hombros hacia las orejas con brazos rectos.\nEspalda: Tronco erguido sin inclinarse.", homeWeight: "30-40 kg" },
    { name: "Encogimientos de trapecio con mancuernas sentado en banco (casa)", tag: "Trapecio / Cuello", exType: "pull", desc: "Inicio: Sentada con mancuernas a los lados.\nEjecución: Sube hombros y pausa 1 segundo arriba.\nEspalda: Postura recta sin sacar pecho en exceso.", claraWeight: "10-14 kg/lado", homeName: "Encogimientos con mancuernas de pie con pausa", homeDesc: "Inicio: Mancuernas a los lados, pies ancho de cadera.\nEjecución: Sube hombros y aguanta 1 segundo arriba.\nEspalda: Abdomen firme y hombros relajados al bajar.", homeWeight: "12-16 kg/lado" },
    { name: "Deslizamientos de pared / Wall Slides para escapulas (casa)", tag: "Movilidad Escapular", exType: "pull", desc: "Inicio: Espalda, glúteos y cabeza cerca de la pared, antebrazos en ella.\nEjecución: Desliza brazos hacia arriba sin despegar zona lumbar.\nEspalda: Mantén lumbar pegada o neutra sin arquear.", claraWeight: "Peso corporal", homeName: "Deslizamientos en pared con banda en muñecas (casa)", homeDesc: "Inicio: Antebrazos en pared con banda elástica.\nEjecución: Sube y baja manteniendo ligera tensión lateral.\nEspalda: Costillas abajo y zona lumbar estable.", homeWeight: "Banda ligera" },
    { name: "Retracción escapular colgado de barra / Scapular Pull-ups (casa)", tag: "Estabilidad Escapular", exType: "pull", desc: "Inicio: Brazos extendidos con apoyo/agarre.\nEjecución: Lleva hombros abajo y atrás sin doblar codos.\nEspalda: Sin balanceos bruscos.", claraWeight: "Peso corporal", homeName: "Retracción escapular con banda elástica o mancuernas ligeras", homeDesc: "Inicio: Inclinada ligera o de pie con banda/pesas ligeras.\nEjecución: Junta escápulas atrás y abajo con brazos firmes.\nEspalda: Sin encoger el cuello.", homeWeight: "Banda / 4-6 kg" },
    { name: "Remo alto en polea con cuerda hacia el cuello (sentado o de rodillas)", tag: "Espalda Alta / Hombro", exType: "pull", desc: "Inicio: Polea ajustada, cuerda sujeta con ambas manos.\nEjecución: Tira hacia el cuello/barbilla abriendo codos.\nEspalda: Core firme para no arquear la espalda.", claraWeight: "15-22 kg", homeName: "Remo al mentón / alto con mancuernas o barra", homeDesc: "Inicio: Peso frente a los muslos, pies al ancho de cadera.\nEjecución: Sube el peso guiando con los codos hacia fuera.\nEspalda: Tronco recto sin balanceos.", homeWeight: "8-12 kg" },
    { name: "Pulldown con brazos rectos en polea con barra", tag: "Dorsal Aislamiento", exType: "pull", desc: "Inicio: De pie con ligera bisagra, barra en polea alta.\nEjecución: Lleva la barra hacia los muslos con codos casi rectos.\nEspalda: Abdomen apretado y espalda neutra.", claraWeight: "15-25 kg", homeName: "Pulldown con brazos rectos con banda elástica alta", homeDesc: "Inicio: Banda fijada en punto alto, ligera bisagra de cadera.\nEjecución: Baja la banda hacia los muslos manteniendo brazos firmes.\nEspalda: Zona lumbar neutra sin redondear.", homeWeight: "Banda media/fuerte" },
    { name: "Pulldown con brazos rectos usando banda elástica alta (casa)", tag: "Dorsal Casa", exType: "pull", desc: "Inicio: Banda anclada arriba, brazos extendidos al frente.\nEjecución: Tira hacia abajo hasta los muslos sintiendo dorsal.\nEspalda: Mantén la cadera estable.", claraWeight: "Banda media", homeName: "Pull-over con mancuerna en suelo con control de dorsal", homeDesc: "Inicio: Tumbada en esterilla con mancuerna arriba.\nEjecución: Lleva atrás y vuelve con foco en el dorsal.\nEspalda: Lumbar pegada al suelo.", homeWeight: "10 kg" },
    { name: "Elevaciones en 'Y' boca abajo en el suelo / Prone Y-Raises (casa)", tag: "Trapecio Inferior", exType: "pull", desc: "Inicio: Boca abajo en esterilla, pulgares hacia arriba.\nEjecución: Eleva brazos formando una 'Y' sin forzar cuello.\nEspalda: Baja la cabeza y evita arquear la zona lumbar.", claraWeight: "Peso corporal / 1-2 kg", homeName: "Elevaciones en 'Y' en esterilla con discos o mancuernas ligeras", homeDesc: "Inicio: Boca abajo en esterilla con carga muy ligera.\nEjecución: Eleva brazos en diagonal hacia delante con pausa.\nEspalda: Glúteos suaves y lumbar sin forzar.", homeWeight: "1-3 kg" },
    { name: "Elevaciones en 'W' boca abajo en el suelo / Prone W-Raises (casa)", tag: "Manguito / Postura", exType: "pull", desc: "Inicio: Boca abajo, codos flexionados en forma de 'W'.\nEjecución: Despega codos y antebrazos juntando escápulas.\nEspalda: Movimiento controlado sin tirones.", claraWeight: "Peso corporal", homeName: "Elevaciones en 'W' en esterilla con control escapular", homeDesc: "Inicio: Boca abajo sobre esterilla, codos a los lados.\nEjecución: Rota y junta escápulas apretando 1 segundo.\nEspalda: Sin arquear ni forzar cuello.", homeWeight: "Peso corporal / 2 kg" },
    { name: "Curl de bíceps en banco Scott en máquina (asistencia de tracción/agarre)", tag: "Bíceps / Agarre", exType: "pull", desc: "Inicio: Brazos apoyados en el atril Scott.\nEjecución: Flexiona codos sin despegar los brazos del apoyo.\nEspalda: Espalda estable y sin balanceos.", claraWeight: "15-25 kg", homeName: "Curl de bíceps con barra o mancuernas y straps si toca", homeDesc: "Inicio: De pie o sentada con codos cerca del cuerpo.\nEjecución: Sube el peso y baja lento en 3 segundos.\nEspalda: Tronco firme sin impulsarte.", homeWeight: "10-16 kg" }
  ],
  pecho: [
    { name: "Press de pecho sentado en máquina convergente", tag: "Pecho / Empuje", exType: "press", desc: "Inicio: Asiento ajustado a altura de pecho.\nEjecución: Empuja al frente y vuelve controlando el peso.\nEspalda: Espalda apoyada en el respaldo.", claraWeight: "20-35 kg", homeName: "Floor Press con mancuernas en esterilla (agarre neutro)", homeDesc: "Inicio: Tumbada en esterilla, codos a 45° del torso.\nEjecución: Empuja las mancuernas arriba y baja hasta tocar codos.\nEspalda: Zona lumbar apoyada plana en el suelo.", homeWeight: "10-14 kg" },
    { name: "Press de pecho sentado en máquina horizontal estándar", tag: "Pecho / Estabilidad", exType: "press", desc: "Inicio: Manos a altura del pecho.\nEjecución: Empuja hasta extender sin bloquear brusco.\nEspalda: Escápulas estables en el respaldo.", claraWeight: "20-35 kg", homeName: "Floor Press con barra en suelo (agarre medio)", homeDesc: "Inicio: Tumbada en esterilla con barra sobre el pecho.\nEjecución: Empuja arriba y baja hasta apoyar tríceps en suelo.\nEspalda: Lumbar neutra sin despegarse.", homeWeight: "20-30 kg" },
    { name: "Press inclinado sentado en máquina", tag: "Pecho Superior", exType: "press", desc: "Inicio: Respaldo inclinado, asas a altura de clavícula/pecho alto.\nEjecución: Empuja hacia arriba y adelante con control.\nEspalda: Apoyo firme sin arquear lumbar.", claraWeight: "15-30 kg", homeName: "Press inclinado con mancuernas (apoyo inclinado en casa)", homeDesc: "Inicio: Respaldo inclinado 30-45° con mancuernas.\nEjecución: Empuja hacia arriba controlando la bajada.\nEspalda: Escápulas firmes contra el respaldo.", homeWeight: "10-12 kg" },
    { name: "Press declinado sentado en máquina", tag: "Pecho Inferior", exType: "press", desc: "Inicio: Asiento y agarres ajustados.\nEjecución: Empuja al frente/abajo manteniendo postura.\nEspalda: Espalda bien apoyada.", claraWeight: "20-35 kg", homeName: "Floor Press con cadera elevada o apertura en esterilla", homeDesc: "Inicio: Tumbada en esterilla con pesas a los lados.\nEjecución: Empuja y junta suavemente arriba sin chocar.\nEspalda: Zona lumbar pegada al suelo.", homeWeight: "10-14 kg" },
    { name: "Aperturas en máquina Peck-Deck", tag: "Pecho Aislamiento", exType: "press", desc: "Inicio: Codos o almohadillas a altura del pecho.\nEjecución: Junta al frente sintiendo el pectoral.\nEspalda: Mantén torso estable sin despegar hombros.", claraWeight: "15-25 kg", homeName: "Aperturas en esterilla con mancuernas (Floor Flyes)", homeDesc: "Inicio: Tumbada en suelo con mancuernas arriba.\nEjecución: Abre brazos con codos semi-doblados y vuelve.\nEspalda: Controla el recorrido sin forzar hombros.", homeWeight: "6-8 kg" },
    { name: "Cruce de poleas a la altura del pecho (un pie adelante para estabilidad)", tag: "Pecho / Control", exType: "press", desc: "Inicio: Un pie adelante, poleas a media altura.\nEjecución: Lleva las manos al frente juntando con control.\nEspalda: Core firme para mantener el equilibrio.", claraWeight: "7.5-12.5 kg/lado", homeName: "Press de pecho con banda elástica de pie (un pie adelante)", homeDesc: "Inicio: Banda fijada detrás a altura de pecho.\nEjecución: Empuja al frente extendiendo brazos con control.\nEspalda: Abdomen apretado sin inclinar el tronco.", homeWeight: "Banda media/fuerte" },
    { name: "Cruce de poleas de abajo hacia arriba (pecho superior)", tag: "Pecho Superior / Polea", exType: "press", desc: "Inicio: Poleas bajas, paso adelante.\nEjecución: Sube en arco hacia el frente del pecho.\nEspalda: Evita arquear zona lumbar al subir.", claraWeight: "7.5-10 kg/lado", homeName: "Press en diagonal ascendente con mancuernas en esterilla", homeDesc: "Inicio: Tumbada o semi-incorporada con mancuernas.\nEjecución: Empuja en ligera diagonal hacia arriba.\nEspalda: Columna estable y protegida.", homeWeight: "8-12 kg" },
    { name: "Cruce de poleas de arriba hacia abajo (pecho inferior)", tag: "Pecho Inferior / Polea", exType: "press", desc: "Inicio: Poleas altas, ligera inclinación del torso.\nEjecución: Lleva las manos hacia abajo y al centro.\nEspalda: Mantén la espalda neutra.", claraWeight: "10-15 kg/lado", homeName: "Pull-over / empuje controlado en esterilla con mancuerna", homeDesc: "Inicio: Tumbada en esterilla sujetando mancuerna.\nEjecución: Empuja y lleva hacia el pecho con control.\nEspalda: Lumbar pegada al suelo.", homeWeight: "10 kg" },
    { name: "Press de pecho unilateral en polea de pie (simulación de contención)", tag: "Contención / Estabilidad", exType: "press", desc: "Inicio: De pie con polea a altura del pecho, un brazo.\nEjecución: Empuja al frente resistiendo la rotación del cuerpo.\nEspalda: Core bloqueado sin girar caderas.", claraWeight: "7.5-12.5 kg", homeName: "Floor Press unilateral con mancuerna en esterilla", homeDesc: "Inicio: Tumbada en esterilla con una mancuerna.\nEjecución: Empuja verticalmente manteniendo torso estable.\nEspalda: Lumbar plana contra la esterilla.", homeWeight: "8-12 kg" },
    { name: "Flexiones de brazos tradicionales / Push-ups (casa)", tag: "Empuje Corporal", exType: "press", desc: "Inicio: Manos bajo hombros, cuerpo en línea recta.\nEjecución: Baja el pecho y empuja arriba manteniendo bloque.\nEspalda: No dejes caer la cadera ni arquear lumbar.", claraWeight: "Peso corporal", homeName: "Flexiones inclinadas con manos en superficie firme (casa)", homeDesc: "Inicio: Manos en borde firme y cuerpo en plancha.\nEjecución: Baja el pecho hacia el borde y empuja arriba.\nEspalda: Cuerpo alineado sin que caiga la cadera.", homeWeight: "Peso corporal" },
    { name: "Flexiones inclinadas con manos apoyadas en mesa o banco (casa)", tag: "Empuje Adaptado", exType: "press", desc: "Inicio: Manos apoyadas en superficie estable.\nEjecución: Baja controlado y empuja manteniendo línea.\nEspalda: Sin hundir cadera ni forzar hombros.", claraWeight: "Peso corporal", homeName: "Flexiones inclinadas controladas con pausa abajo", homeDesc: "Inicio: Manos en apoyo elevado, cuerpo recto.\nEjecución: Pausa 1 segundo abajo y empuja fuerte.\nEspalda: Abdomen apretado todo el recorrido.", homeWeight: "Peso corporal" },
    { name: "Flexiones declinadas con pies en escalón bajo (casa)", tag: "Pecho Superior Casa", exType: "press", desc: "Inicio: Pies en escalón bajo, manos en el suelo.\nEjecución: Baja con control y empuja arriba.\nEspalda: Mantén el core firme para no arquear.", claraWeight: "Peso corporal", homeName: "Press inclinado con mancuernas en esterilla/apoyo", homeDesc: "Inicio: Tronco ligeramente elevado con mancuernas.\nEjecución: Empuja hacia arriba con control.\nEspalda: Espalda protegida y estable.", homeWeight: "8-12 kg" },
    { name: "Flexiones con agarre cerrado / Diamante (casa)", tag: "Tríceps / Pecho", exType: "press", desc: "Inicio: Manos juntas bajo el pecho.\nEjecución: Baja manteniendo codos cerca del cuerpo.\nEspalda: Cuerpo recto sin dejar caer cadera.", claraWeight: "Peso corporal", homeName: "Press con agarre neutro cerrado en esterilla (mancuernas)", homeDesc: "Inicio: Mancuernas con palmas enfrentadas en esterilla.\nEjecución: Empuja arriba pegando codos al costado.\nEspalda: Lumbar pegada al suelo.", homeWeight: "10-12 kg" },
    { name: "Flexiones con agarre ancho (casa)", tag: "Pecho / Empuje", exType: "press", desc: "Inicio: Manos más abiertas que los hombros.\nEjecución: Baja controlado y empuja arriba.\nEspalda: Mantén cadera alineada sin hundirse.", claraWeight: "Peso corporal", homeName: "Aperturas con banda elástica detrás de la espalda (casa)", homeDesc: "Inicio: Banda pasada por la espalda, manos al frente.\nEjecución: Abre y junta al frente controlando el retorno.\nEspalda: Postura erguida y estable.", homeWeight: "Banda media" },
    { name: "Flexiones excéntricas (bajada en 4 segundos, casa)", tag: "Control Excéntrico", exType: "press", desc: "Inicio: Posición de flexión en suelo o apoyo.\nEjecución: Baja en 4 segundos y sube firme.\nEspalda: Core apretado para no perder la línea.", claraWeight: "Peso corporal", homeName: "Floor Press con bajada lenta en 3-4 seg con mancuernas", homeDesc: "Inicio: Mancuernas arriba sobre el pecho.\nEjecución: Baja en 3-4 segundos hasta tocar codos.\nEspalda: Zona lumbar apoyada plana.", homeWeight: "10-14 kg" },
    { name: "Flexiones con pausa de 2 segundos abajo (casa)", tag: "Fuerza Isométrica", exType: "press", desc: "Inicio: Baja hasta la posición inferior.\nEjecución: Aguanta 2 segundos sin tocar el suelo y sube.\nEspalda: Sin perder tensión abdominal.", claraWeight: "Peso corporal", homeName: "Floor Press con pausa de 2 seg arriba o abajo", homeDesc: "Inicio: Mancuernas o barra en esterilla.\nEjecución: Pausa 2 segundos sin rebote y empuja.\nEspalda: Columna neutra y estable.", homeWeight: "10-14 kg" },
    { name: "Flexiones con banda elástica cruzada por la espalda (casa)", tag: "Resistencia Variable", exType: "press", desc: "Inicio: Banda cruzada por la espalda y sujeta en manos.\nEjecución: Empuja arriba venciendo la tensión de la goma.\nEspalda: Mantén cadera firme sin arquear.", claraWeight: "Banda media", homeName: "Press con banda elástica o mancuernas con ritmo continuo", homeDesc: "Inicio: Posición estable con mancuernas o banda.\nEjecución: Empuja a ritmo constante sin bloquear brusco.\nEspalda: Core firme protegiendo lumbar.", homeWeight: "10-12 kg / Banda" },
    { name: "Flexiones escapulares / Scapular Push-ups (casa)", tag: "Estabilidad Escapular", exType: "press", desc: "Inicio: Plancha alta con brazos extendidos.\nEjecución: Junta y separa escápulas sin doblar codos.\nEspalda: Cadera quieta y abdomen firme.", claraWeight: "Peso corporal", homeName: "Retracción y protracción escapular en cuadrupedia/apoyo", homeDesc: "Inicio: Apoyo de manos firmes, codos estirados.\nEjecución: Mueve solo las escápulas con control.\nEspalda: Zona lumbar neutra sin hundirse.", homeWeight: "Peso corporal" },
    { name: "Flexiones con deslizamiento de una mano / Archer Push-ups asistidas (casa)", tag: "Empuje Unilateral", exType: "press", desc: "Inicio: Manos separadas, desliza una hacia el lado.\nEjecución: Carga un poco más un lado y vuelve al centro.\nEspalda: Mantén la pelvis nivelada.", claraWeight: "Peso corporal", homeName: "Floor Press alterno con mancuernas en esterilla", homeDesc: "Inicio: Una mancuerna arriba y otra abajo en esterilla.\nEjecución: Alterna el empuje manteniendo tensión.\nEspalda: Lumbar pegada al suelo.", homeWeight: "8-12 kg" },
    { name: "Press de pecho en el suelo con mancuernas / Floor Press (casa)", tag: "Pecho Sin Lumbar", exType: "press", desc: "Inicio: Tumbada en suelo, rodillas flexionadas.\nEjecución: Empuja verticalmente y baja hasta apoyar codos.\nEspalda: Zona lumbar protegida en el suelo.", claraWeight: "8-14 kg/lado", homeName: "Floor Press con mancuernas en esterilla", homeDesc: "Inicio: Tumbada en esterilla, codos a 45°.\nEjecución: Empuja arriba y baja controlado al suelo.\nEspalda: Lumbar neutra y apoyada.", homeWeight: "10-14 kg" },
    { name: "Press de pecho en el suelo unilateral con mancuerna o garrafa (casa)", tag: "Empuje / Core", exType: "press", desc: "Inicio: Tumbada en suelo con peso en una mano.\nEjecución: Empuja arriba sin que rote el torso.\nEspalda: Abdomen apretado y lumbar estable.", claraWeight: "8-12 kg", homeName: "Floor Press unilateral con mancuerna o disco", homeDesc: "Inicio: Tumbada en esterilla con un peso.\nEjecución: Empuja de forma vertical y controlada.\nEspalda: Sin girar la cadera ni arquear.", homeWeight: "8-12 kg" },
    { name: "Press Svend de pie apretando dos discos o un libro grueso (casa)", tag: "Aducción Pectoral", exType: "press", desc: "Inicio: De pie apretando dos discos/pesos frente al pecho.\nEjecución: Empuja al frente sin dejar de apretar hacia dentro.\nEspalda: Torso erguido y core firme.", claraWeight: "5-10 kg", homeName: "Press Svend apretando dos discos o mancuernas al pecho", homeDesc: "Inicio: Dos discos o mancuernas presionados entre manos.\nEjecución: Empuja al frente manteniendo presión constante.\nEspalda: Espalda recta sin arquear.", homeWeight: "5-10 kg" },
    { name: "Aperturas en el suelo con mancuernas / Floor Flyes (casa)", tag: "Pectoral / Control", exType: "press", desc: "Inicio: Tumbada en suelo con mancuernas arriba.\nEjecución: Abre brazos hasta rozar suelo con codos.\nEspalda: Evita tirones en hombro y lumbar.", claraWeight: "6-10 kg/lado", homeName: "Aperturas en esterilla con mancuernas", homeDesc: "Inicio: Tumbada en esterilla con pesas arriba.\nEjecución: Abre lateralmente con ligera flexión de codo.\nEspalda: Zona lumbar apoyada.", homeWeight: "6-8 kg" },
    { name: "Aperturas con banda elástica anclada detrás de la espalda (casa)", tag: "Pectoral / Goma", exType: "press", desc: "Inicio: Banda fijada detrás, manos al frente.\nEjecución: Junta las manos al frente controlando la vuelta.\nEspalda: Mantén costillas abajo y postura estable.", claraWeight: "Banda media", homeName: "Aperturas con banda elástica o press con goma", homeDesc: "Inicio: Banda anclada a altura de pecho.\nEjecución: Lleva brazos al frente apretando pectoral.\nEspalda: Abdomen firme y postura recta.", homeWeight: "Banda media" },
    { name: "Press de pecho con banda elástica de pie (casa)", tag: "Empuje Funcional", exType: "press", desc: "Inicio: Banda detrás, un pie adelantado.\nEjecución: Empuja al frente y vuelve despacio.\nEspalda: Core firme sin balanceo.", claraWeight: "Banda media/fuerte", homeName: "Press de pecho con banda elástica de pie", homeDesc: "Inicio: Banda fijada detrás, posición firme.\nEjecución: Empuja al frente con control.\nEspalda: Espalda neutra sin arquear.", homeWeight: "Banda media/fuerte" },
    { name: "Fondos en máquina sentada (Dip Machine)", tag: "Pecho / Tríceps", exType: "press", desc: "Inicio: Asiento y agarres ajustados.\nEjecución: Empuja hacia abajo extendiendo codos sin bloquear.\nEspalda: Espalda apoyada y estable.", claraWeight: "20-35 kg", homeName: "Press francés / extensión con mancuerna en esterilla", homeDesc: "Inicio: Tumbada en esterilla con mancuerna.\nEjecución: Extiende codos arriba con control.\nEspalda: Zona lumbar apoyada.", homeWeight: "8-12 kg" },
    { name: "Fondos entre sillas o bancos con pies apoyados en el suelo (casa)", tag: "Tríceps / Empuje", exType: "press", desc: "Inicio: Manos en apoyo firme, talones o pies en suelo.\nEjecución: Baja hasta 90° en codos y sube sin forzar hombros.\nEspalda: Mantén la espalda cerca del apoyo sin encorvar.", claraWeight: "Peso corporal", homeName: "Extensión de tríceps con mancuerna o barra en casa", homeDesc: "Inicio: Sentada o tumbada con carga controlada.\nEjecución: Extiende y flexiona codos sin mover hombros.\nEspalda: Postura neutra y estable.", homeWeight: "8-12 kg" },
    { name: "Extensión de tríceps en polea alta con cuerda (apoyo de empuje)", tag: "Tríceps / Polea", exType: "press", desc: "Inicio: Codos pegados a los costados, cuerda arriba.\nEjecución: Extiende abajo abriendo ligeramente la cuerda.\nEspalda: Tronco estable sin inclinar.", claraWeight: "12-20 kg", homeName: "Extensión de tríceps con banda elástica o mancuerna", homeDesc: "Inicio: Banda fijada arriba o mancuerna.\nEjecución: Extiende codos manteniendo postura firme.\nEspalda: Abdomen activo sin arquear.", homeWeight: "Banda / 8-10 kg" },
    { name: "Extensión de tríceps en polea con barra recta", tag: "Tríceps / Fuerza", exType: "press", desc: "Inicio: Agarre en barra en polea alta.\nEjecución: Empuja abajo controlando el retorno.\nEspalda: Mantén postura firme.", claraWeight: "15-25 kg", homeName: "Press cerrado con barra en suelo (enfoque tríceps)", homeDesc: "Inicio: Tumbada en esterilla, manos al ancho de hombros.\nEjecución: Baja codos pegados al cuerpo y empuja arriba.\nEspalda: Lumbar apoyada plana.", homeWeight: "18-25 kg" },
    { name: "Press francés acostado en el suelo con mancuernas (casa)", tag: "Tríceps Casa", exType: "press", desc: "Inicio: Tumbada en suelo con mancuernas arriba.\nEjecución: Lleva las pesas hacia las sienes/frente y extiende.\nEspalda: Zona lumbar apoyada sin arquear.", claraWeight: "6-10 kg/lado", homeName: "Press francés con mancuernas o disco en esterilla", homeDesc: "Inicio: Tumbada en esterilla, brazos extendidos.\nEjecución: Baja pesas hacia lados de cabeza y extiende.\nEspalda: Lumbar pegada al suelo.", homeWeight: "7-10 kg" }
  ],
  core: [
    { name: "Plancha abdominal frontal sobre antebrazos (casa)", tag: "Core Profundo", exType: "core", desc: "Inicio: Antebrazos bajo hombros y puntas de pies.\nEjecución: Aprieta glúteos y abdomen manteniendo línea recta.\nEspalda: No dejes caer la cadera.", claraWeight: "20-45 seg", homeName: "Plancha abdominal frontal sobre antebrazos", homeDesc: "Inicio: Antebrazos en esterilla y apoyos firmes.\nEjecución: Mantén línea recta activando abdomen y glúteos.\nEspalda: Evita que caiga o suba la cadera.", homeWeight: "20-45 seg" },
    { name: "Plancha abdominal alta sobre manos (casa)", tag: "Estabilidad Core", exType: "core", desc: "Inicio: Manos bajo hombros en plancha.\nEjecución: Sostén el cuerpo firme respirando suave.\nEspalda: Zona lumbar neutra sin hundirse.", claraWeight: "20-45 seg", homeName: "Plancha abdominal alta sobre manos", homeDesc: "Inicio: Manos bajo hombros, cuerpo alineado.\nEjecución: Mantén core firme sin dejar caer la pelvis.\nEspalda: Espalda plana y estable.", homeWeight: "20-45 seg" },
    { name: "Plancha RKC (contracción máxima de glúteos y abdomen por 15 seg, casa)", tag: "Tensión Máxima", exType: "core", desc: "Inicio: Posición de plancha.\nEjecución: Tira codos hacia pies y aprieta glúteos a tope 15 seg.\nEspalda: Máxima protección lumbar sin arquear.", claraWeight: "3 x 15 seg", homeName: "Plancha RKC con contracción firme de core y glúteos", homeDesc: "Inicio: Antebrazos en esterilla.\nEjecución: Genera tensión máxima de abdomen y glúteos 15 seg.\nEspalda: Columna neutra bloqueada.", homeWeight: "3 x 15 seg" },
    { name: "Plancha con toque alterno de hombros / Shoulder Taps (casa)", tag: "Anti-Rotación", exType: "core", desc: "Inicio: Plancha alta con pies algo separados.\nEjecución: Toca el hombro opuesto sin mover la cadera.\nEspalda: Cadera paralela al suelo.", claraWeight: "12-20 toques", homeName: "Plancha con toque alterno de hombros", homeDesc: "Inicio: Plancha alta, pies separados para base.\nEjecución: Toca hombro contrario despacio sin balancear.\nEspalda: Cadera firme y sin rotar.", homeWeight: "12-20 toques" },
    { name: "Plancha con alcance frontal de brazos / Plank Reach (casa)", tag: "Anti-Rotación", exType: "core", desc: "Inicio: Plancha alta o sobre antebrazos.\nEjecución: Estira un brazo al frente sin que caiga la cadera.\nEspalda: Core firme evitando torsión lumbar.", claraWeight: "8-12/lado", homeName: "Plancha con alcance frontal de brazo en esterilla", homeDesc: "Inicio: Apoyo firme en esterilla.\nEjecución: Alarga un brazo al frente y vuelve con control.\nEspalda: Cadera quieta sin hundirse.", homeWeight: "8-12/lado" },
    { name: "Plancha con deslizamiento de pies hacia atrás y adelante / Body Saw (casa)", tag: "Core Avanzado", exType: "core", desc: "Inicio: Antebrazos en esterilla o deslizador.\nEjecución: Pequeño deslizamiento atrás y adelante con control.\nEspalda: Nunca dejes que caiga la zona lumbar.", claraWeight: "8-12 reps", homeName: "Plancha con desplazamiento suave de cuerpo en esterilla", homeDesc: "Inicio: Antebrazos en esterilla.\nEjecución: Desplaza ligeramente adelante y atrás sin perder línea.\nEspalda: Zona lumbar neutra todo el tiempo.", homeWeight: "8-12 reps" },
    { name: "Plancha lateral sobre antebrazo con rodillas flexionadas (casa)", tag: "Oblicuos Seguros", exType: "core", desc: "Inicio: Apoyo lateral en antebrazo y rodillas.\nEjecución: Eleva cadera alineando tronco y muslos.\nEspalda: Evita que caiga la cadera hacia el suelo.", claraWeight: "20-35 seg/lado", homeName: "Plancha lateral sobre antebrazo con rodillas flexionadas", homeDesc: "Inicio: Apoyo lateral en antebrazo y rodillas en esterilla.\nEjecución: Sube la cadera y mantén alineación lateral.\nEspalda: Sin caer ni girar el torso.", homeWeight: "20-35 seg/lado" },
    { name: "Plancha lateral completa sobre antebrazo (casa)", tag: "Estabilidad Lateral", exType: "core", desc: "Inicio: Apoyo en antebrazo y borde de pies.\nEjecución: Mantén cadera arriba formando línea recta.\nEspalda: Sin hundir la cadera.", claraWeight: "20-40 seg/lado", homeName: "Plancha lateral completa sobre antebrazo", homeDesc: "Inicio: Antebrazo bajo hombro y pies apoyados.\nEjecución: Eleva cadera y sostén postura estable.\nEspalda: Tronco alineado sin caída lateral.", homeWeight: "20-40 seg/lado" },
    { name: "Plancha lateral con abducción de pierna superior (casa)", tag: "Glúteo Medio / Core", exType: "core", desc: "Inicio: Plancha lateral estable.\nEjecución: Sube la pierna de arriba sin mover el tronco.\nEspalda: Cadera y columna alineadas.", claraWeight: "8-12/lado", homeName: "Plancha lateral con elevación de pierna superior", homeDesc: "Inicio: Posición de plancha lateral.\nEjecución: Eleva pierna superior despacio y baja.\nEspalda: Sin perder estabilidad de cadera.", homeWeight: "8-12/lado" },
    { name: "Plancha lateral estrella (casa)", tag: "Equilibrio / Core", exType: "core", desc: "Inicio: Plancha lateral firme.\nEjecución: Eleva pierna superior y brazo superior a la vez.\nEspalda: Control lento sin balanceos.", claraWeight: "15-25 seg/lado", homeName: "Plancha lateral con apertura de brazo o rodilla", homeDesc: "Inicio: Plancha lateral controlada.\nEjecución: Abre brazo o pierna manteniendo equilibrio.\nEspalda: Core firme protegiendo la columna.", homeWeight: "15-25 seg/lado" },
    { name: "Dead Bug / Bicho muerto clásico (casa)", tag: "Control Lumbar", exType: "core", desc: "Inicio: Boca arriba, brazos arriba y rodillas a 90°.\nEjecución: Baja brazo y pierna contrarios despacio.\nEspalda: Zona lumbar pegada al suelo en todo momento.", claraWeight: "8-12/lado", homeName: "Dead Bug clásico en esterilla", homeDesc: "Inicio: Tumbada boca arriba, brazos arriba y rodillas a 90°.\nEjecución: Extiende brazo y pierna opuestos lentamente.\nEspalda: Lumbar pegada a la esterilla sin arquear.", homeWeight: "8-12/lado" },
    { name: "Dead Bug con presión de manos contra pelota o cojín en rodillas (casa)", tag: "Core Profundo", exType: "core", desc: "Inicio: Boca arriba presionando cojín/pelota entre manos y rodillas.\nEjecución: Extiende brazo y pierna opuestos sin perder presión.\nEspalda: Lumbar firme contra el suelo.", claraWeight: "8-12/lado", homeName: "Dead Bug presionando cojín o disco ligero entre manos y rodillas", homeDesc: "Inicio: Tumbada boca arriba con apoyo entre manos y rodillas.\nEjecución: Alterna extender extremidades manteniendo presión.\nEspalda: Zona lumbar pegada al suelo.", homeWeight: "8-12/lado" },
    { name: "Dead Bug sosteniendo banda elástica tensa sobre el pecho (casa)", tag: "Tensión Core", exType: "core", desc: "Inicio: Boca arriba sujetando banda tensa con ambas manos.\nEjecución: Extiende piernas alternas manteniendo tensión en banda.\nEspalda: Sin despegar la zona lumbar.", claraWeight: "8-12/lado", homeName: "Dead Bug con banda elástica o mancuerna ligera sobre pecho", homeDesc: "Inicio: Tumbada boca arriba con banda/peso ligero.\nEjecución: Mueve piernas controladas manteniendo brazos firmes.\nEspalda: Lumbar apoyada en esterilla.", homeWeight: "8-12/lado" },
    { name: "Dead Bug solo movimiento de piernas (casa)", tag: "Control Pélvico", exType: "core", desc: "Inicio: Boca arriba, rodillas a 90°, manos en abdomen.\nEjecución: Baja un talón hacia el suelo sin arquear lumbar.\nEspalda: Control total de la pelvis.", claraWeight: "10-14/lado", homeName: "Dead Bug solo movimiento de piernas con control lumbar", homeDesc: "Inicio: Boca arriba, manos sobre el abdomen.\nEjecución: Baja una pierna despacio y sube sin perder apoyo.\nEspalda: Lumbar pegada al suelo.", homeWeight: "10-14/lado" },
    { name: "Bird-Dog / Perro de caza clásico en cuadrupedia (casa)", tag: "Estabilidad Lumbar", exType: "core", desc: "Inicio: Manos bajo hombros y rodillas bajo caderas.\nEjecución: Estira brazo y pierna opuestos formando línea.\nEspalda: Evita girar cadera o hundir zona lumbar.", claraWeight: "8-12/lado", homeName: "Bird-Dog clásico en esterilla", homeDesc: "Inicio: Cuadrupedia sobre esterilla.\nEjecución: Estira brazo y pierna contrarios con pausa.\nEspalda: Cadera quieta y columna neutra.", homeWeight: "8-12/lado" },
    { name: "Bird-Dog con pausa isométrica de 3 segundos arriba (casa)", tag: "Control Postural", exType: "core", desc: "Inicio: Extiende brazo y pierna opuestos.\nEjecución: Pausa 3 segundos arriba manteniendo equilibrio.\nEspalda: Sin arquear ni rotar la cintura.", claraWeight: "6-10/lado", homeName: "Bird-Dog con pausa de 3 segundos en extensión", homeDesc: "Inicio: Cuadrupedia estable.\nEjecución: Sostén 3 segundos arriba en cada repetición.\nEspalda: Zona lumbar neutra sin hundirse.", homeWeight: "6-10/lado" },
    { name: "Bird-Dog dibujando pequeños cuadrados con mano y pie extendidos (casa)", tag: "Estabilidad Fina", exType: "core", desc: "Inicio: Brazo y pierna extendidos en el aire.\nEjecución: Traza pequeños círculos o cuadrados con control.\nEspalda: Core firme sin mover el tronco.", claraWeight: "6-8/lado", homeName: "Bird-Dog con pequeños movimientos controlados arriba", homeDesc: "Inicio: Extremidad extendida en línea con el tronco.\nEjecución: Realiza pequeños trazos controlados sin balanceo.\nEspalda: Espalda neutra y firme.", homeWeight: "6-8/lado" },
    { name: "Press Pallof estático con polea (sostener 20 segundos por lado)", tag: "Anti-Rotación", exType: "core", desc: "Inicio: De lado a la polea, manos al esternón.\nEjecución: Empuja al frente y aguanta 20 seg resistiendo giro.\nEspalda: Tronco recto sin rotar.", claraWeight: "20 seg/lado", homeName: "Press Pallof estático con banda elástica en casa", homeDesc: "Inicio: De lado a la banda fijada, manos al pecho.\nEjecución: Empuja al frente y sostén 15-20 seg sin girar.\nEspalda: Core bloqueado y postura firme.", homeWeight: "15-20 seg/lado" },
    { name: "Press Pallof dinámico con banda elástica en casa", tag: "Anti-Rotación", exType: "core", desc: "Inicio: Banda anclada a altura de pecho.\nEjecución: Empuja manos al frente y vuelve al pecho con control.\nEspalda: Evita que la banda te gire el tronco.", claraWeight: "10-12/lado", homeName: "Press Pallof dinámico con banda elástica", homeDesc: "Inicio: Posición lateral estable frente a la banda.\nEjecución: Extiende brazos al frente y recoge despacio.\nEspalda: Tronco estable sin rotaciones.", homeWeight: "10-12/lado" },
    { name: "Press Pallof vertical (subir y bajar brazos frente al pecho con banda)", tag: "Core / Hombro", exType: "core", desc: "Inicio: Brazos extendidos al frente con banda.\nEjecución: Sube y baja ligeramente sin perder alineación.\nEspalda: Abdomen apretado sin arquear lumbar.", claraWeight: "8-12/lado", homeName: "Press Pallof vertical con banda elástica", homeDesc: "Inicio: Banda tensa al frente a altura de pecho.\nEjecución: Sube y baja brazos controlando la tensión.\nEspalda: Costillas abajo y zona lumbar neutra.", homeWeight: "8-12/lado" },
    { name: "Press Pallof en posición de media rodilla / Half-Kneeling", tag: "Estabilidad Pélvica", exType: "core", desc: "Inicio: Una rodilla en el suelo y otra pierna adelantada.\nEjecución: Empuja al frente manteniendo pelvis y torso firmes.\nEspalda: Glúteo trasero apretado para proteger lumbar.", claraWeight: "8-12/lado", homeName: "Press Pallof en media rodilla con banda elástica", homeDesc: "Inicio: Posición de media rodilla estable.\nEjecución: Empuja al frente resistiendo la tracción lateral.\nEspalda: Tronco erguido sin inclinarse.", homeWeight: "8-12/lado" },
    { name: "Curl-up de McGill (elevación mínima de cabeza y hombros con una pierna flexionada, casa)", tag: "Core Seguro", exType: "core", desc: "Inicio: Tumbada, una pierna estirada y otra flexionada.\nEjecución: Levanta ligeramente cabeza y hombros sin tirar de cuello.\nEspalda: Respeto total a la curvatura lumbar.", claraWeight: "8-12/lado", homeName: "Curl-up de McGill en esterilla", homeDesc: "Inicio: Una pierna estirada y otra rodilla flexionada.\nEjecución: Eleva cabeza y hombros unos centímetros con control.\nEspalda: Sin flexión forzada de la columna lumbar.", homeWeight: "8-12/lado" },
    { name: "Respiración diafragmática con activación de transverso abdominal tumbado (casa)", tag: "Faja Profunda", exType: "core", desc: "Inicio: Tumbada boca arriba con rodillas flexionadas.\nEjecución: Inhala expandiendo costillas y exhala activando faja.\nEspalda: Lumbar relajada y neutra.", claraWeight: "8-10 respiraciones", homeName: "Respiración diafragmática y activación de transverso", homeDesc: "Inicio: Tumbada cómoda en esterilla.\nEjecución: Coordina respiración profunda con faja abdominal.\nEspalda: Descarga postural y control respiratorio.", homeWeight: "8-10 respiraciones" },
    { name: "Vacío abdominal / Stomach Vacuum sentado o tumbado (casa)", tag: "Transverso", exType: "core", desc: "Inicio: Sentada o tumbada con postura neutra.\nEjecución: Suelta el aire y lleva el ombligo suavemente adentro.\nEspalda: Sin encorvar ni forzar respiración.", claraWeight: "5 x 10-15 seg", homeName: "Vacío abdominal / control de faja profunda", homeDesc: "Inicio: Postura neutra sentada o tumbada.\nEjecución: Exhala y activa suavemente la faja abdominal.\nEspalda: Columna neutra y controlada.", homeWeight: "5 x 10-15 seg" },
    { name: "Puente de glúteo con marcha alterna / Glute Bridge March (casa)", tag: "Estabilidad Pélvica", exType: "core", desc: "Inicio: Cadera arriba en puente de glúteo.\nEjecución: Alterna levantar un pie sin que baje la cadera.\nEspalda: Evita arquear lumbar arriba.", claraWeight: "8-12/lado", homeName: "Puente de glúteo con marcha alterna en esterilla", homeDesc: "Inicio: Puente de glúteo sostenido arriba.\nEjecución: Alterna elevar un pie sin que caiga la pelvis.\nEspalda: Glúteos y core firmes.", homeWeight: "8-12/lado" },
    { name: "Sostenimiento en cuadrupedia con rodillas a 2 cm del suelo / Bear Hold (casa)", tag: "Core / Hombros", exType: "core", desc: "Inicio: Manos bajo hombros, rodillas bajo caderas.\nEjecución: Despega rodillas 2 cm y sostén sin subir cadera.\nEspalda: Espalda plana y estable.", claraWeight: "15-30 seg", homeName: "Bear Hold (cuadrupedia con rodillas a 2 cm del suelo)", homeDesc: "Inicio: Apoyo de manos y puntas de pies.\nEjecución: Sostén rodillas a 2 cm manteniendo espalda plana.\nEspalda: Abdomen firme sin arquear.", homeWeight: "15-30 seg" },
    { name: "Rotación torácica en cuadrupedia / Thread the Needle (movilidad segura, casa)", tag: "Movilidad Torácica", exType: "core", desc: "Inicio: En cuadrupedia.\nEjecución: Pasa un brazo por debajo del otro y abre suave.\nEspalda: Gira desde el pecho/torácica sin forzar lumbar.", claraWeight: "6-8/lado", homeName: "Rotación torácica en cuadrupedia (Thread the Needle)", homeDesc: "Inicio: Posición de cuadrupedia en esterilla.\nEjecución: Desliza un brazo bajo el pecho y abre suave.\nEspalda: Movilidad dorsal sin forzar la zona lumbar.", homeWeight: "6-8/lado" },
    { name: "Abducción de cadera tumbado de lado / Clamshells (estabilidad pélvica, casa)", tag: "Glúteo Medio", exType: "core", desc: "Inicio: Tumbada de lado con rodillas flexionadas y pies juntos.\nEjecución: Abre la rodilla superior sin rotar la cadera.\nEspalda: Cadera estable sin balancear atrás.", claraWeight: "12-15/lado", homeName: "Clamshells con o sin banda elástica en muslos", homeDesc: "Inicio: Tumbada de lado, rodillas flexionadas.\nEjecución: Separa la rodilla superior manteniendo pies juntos.\nEspalda: Pelvis estable y neutra.", homeWeight: "12-15/lado" },
    { name: "Paseo de maleta estático / Suitcase Hold (sostener peso a un lado sin inclinarse, casa)", tag: "Anti-Inclinación", exType: "core", desc: "Inicio: De pie sosteniendo un peso en una mano.\nEjecución: Mantente totalmente erguida sin inclinarte al peso.\nEspalda: Faja lateral activa protegiendo la columna.", claraWeight: "20-30 seg/lado", homeName: "Suitcase Hold con mancuerna o disco a un lado", homeDesc: "Inicio: De pie con mancuerna o disco en una mano.\nEjecución: Sostén postura recta sin ladear el torso.\nEspalda: Core firme y columna alineada.", homeWeight: "10-16 kg" },
    { name: "Antirrotación en polea alta con brazos estirados / Chop isométrico", tag: "Core Operativo", exType: "core", desc: "Inicio: Polea alta, brazos extendidos al frente.\nEjecución: Sostén o tira diagonal controlando la rotación.\nEspalda: Abdomen apretado para proteger lumbar.", claraWeight: "10-15 kg", homeName: "Chop / sujeción diagonal con banda elástica o disco", homeDesc: "Inicio: Postura firme con banda o disco ligero.\nEjecución: Mantén tensión diagonal controlando el tronco.\nEspalda: Zona lumbar estable y sin tirones.", homeWeight: "Banda / 5-8 kg" }
  ],
  piernas: [
    { name: "Prensa de piernas horizontal en máquina (pies al centro)", tag: "Piernas / Sin Lumbar", exType: "leg", desc: "Inicio: Pies al centro de la plataforma.\nEjecución: Baja hasta 90° en rodillas y empuja sin bloquear.\nEspalda: Espalda y cadera pegadas al respaldo.", claraWeight: "60-90 kg", homeName: "Sentadilla Goblet con mancuerna o disco al pecho", homeDesc: "Inicio: Peso pegado al pecho, pies ancho de hombros.\nEjecución: Baja flexionando caderas y rodillas con control.\nEspalda: Pecho alto y columna neutra.", homeWeight: "12-18 kg" },
    { name: "Prensa de piernas horizontal (pies altos para énfasis en glúteo)", tag: "Glúteo / Femoral", exType: "leg", desc: "Inicio: Pies colocados más arriba en la plataforma.\nEjecución: Baja con control y empuja con talones.\nEspalda: Cadera pegada al asiento sin despegarse.", claraWeight: "60-100 kg", homeName: "Sentadilla Sumo con mancuerna o disco", homeDesc: "Inicio: Pies más abiertos que hombros, puntas hacia fuera.\nEjecución: Baja verticalmente y sube apretando glúteos.\nEspalda: Tronco erguido y espalda neutra.", homeWeight: "14-20 kg" },
    { name: "Prensa de piernas unilateral en máquina (una pierna a la vez)", tag: "Piernas Unilateral", exType: "leg", desc: "Inicio: Un pie apoyado en el centro de la plataforma.\nEjecución: Baja controlada y empuja con firmeza.\nEspalda: Mantén la pelvis nivelada sin girarse.", claraWeight: "35-55 kg", homeName: "Zancadas atrás alternas con mancuernas", homeDesc: "Inicio: De pie con mancuernas a los lados.\nEjecución: Da un paso atrás bajando rodilla con control.\nEspalda: Torso recto sin inclinarte adelante.", homeWeight: "8-12 kg" },
    { name: "Extensión de cuádriceps en máquina sentada (ambas piernas)", tag: "Cuádriceps", exType: "leg", desc: "Inicio: Espalda apoyada y rodillo sobre empeines/tobillos.\nEjecución: Extiende piernas y baja lento en 3 segundos.\nEspalda: Sin carga axial en la columna.", claraWeight: "20-35 kg", homeName: "Sentadilla a silla / Box Squat controlada (sin rebote)", homeDesc: "Inicio: Pies ancho de hombros frente a silla o banco.\nEjecución: Toca suavemente el asiento y sube con control.\nEspalda: Espalda neutra sin dejar caer el peso.", homeWeight: "10-16 kg" },
    { name: "Extensión de cuádriceps unilateral en máquina", tag: "Cuádriceps / Equilibrio", exType: "leg", desc: "Inicio: Ajuste cómodo en máquina de extensiones.\nEjecución: Extiende una pierna con control y baja lento.\nEspalda: Espalda apoyada en el respaldo.", claraWeight: "12-22 kg", homeName: "Sentadilla Split estática / Split Squat", homeDesc: "Inicio: Un pie delante y otro atrás en posición fija.\nEjecución: Baja verticalmente y sube empujando con talón.\nEspalda: Torso vertical y estable.", homeWeight: "8-12 kg" },
    { name: "Curl femoral sentado en máquina", tag: "Isquiotibiales", exType: "leg", desc: "Inicio: Rodillo ajustado sobre parte baja de pierna.\nEjecución: Flexiona abajo apretando femorales y vuelve lento.\nEspalda: Espalda apoyada y estable.", claraWeight: "20-35 kg", homeName: "Peso muerto rumano con barra y straps", homeDesc: "Inicio: Pies al ancho de caderas, barra con straps.\nEjecución: Lleva cadera atrás hasta media espinilla y sube.\nEspalda: Barra pegada a piernas y lumbar neutra.", homeWeight: "25-35 kg" },
    { name: "Curl femoral tumbado en máquina (manteniendo abdomen apretado)", tag: "Femoral / Core", exType: "leg", desc: "Inicio: Tumbada boca abajo, rodillo sobre talones.\nEjecución: Lleva talones a glúteos sin subir la cadera.\nEspalda: Abdomen apretado para no arquear lumbar.", claraWeight: "20-30 kg", homeName: "Peso muerto rumano con mancuernas y straps", homeDesc: "Inicio: Mancuernas frente a muslos, ligera flexión rodilla.\nEjecución: Bisagra de cadera atrás sintiendo femorales.\nEspalda: Columna neutra en todo momento.", homeWeight: "12-16 kg/lado" },
    { name: "Curl femoral de pie unilateral en máquina", tag: "Femoral Unilateral", exType: "leg", desc: "Inicio: Apoyo frontal en máquina, una pierna en rodillo.\nEjecución: Flexiona la rodilla llevando talón atrás.\nEspalda: Abdomen firme sin arquear la espalda.", claraWeight: "10-20 kg", homeName: "Peso muerto rumano unilateral con mancuerna", homeDesc: "Inicio: Apoyo en una pierna con mancuerna.\nEjecución: Lleva cadera atrás manteniendo equilibrio y control.\nEspalda: Espalda neutra sin redondear.", homeWeight: "8-12 kg" },
    { name: "Máquina de abducción de cadera sentada (glúteo medio)", tag: "Glúteo Medio", exType: "leg", desc: "Inicio: Piernas en almohadillas, espalda apoyada.\nEjecución: Abre piernas hacia fuera con control y cierra lento.\nEspalda: Espalda apoyada sin balanceos.", claraWeight: "25-45 kg", homeName: "Caminata lateral con banda elástica en tobillos (Monster Walk)", homeDesc: "Inicio: Banda en tobillos o muslos, ligera flexión.\nEjecución: Da pasos laterales manteniendo tensión en la banda.\nEspalda: Torso erguido y estable.", homeWeight: "Banda media/fuerte" },
    { name: "Máquina de aducción de cadera sentada (parte interna del muslo)", tag: "Aductores", exType: "leg", desc: "Inicio: Piernas separadas en almohadillas.\nEjecución: Junta las piernas hacia dentro con control.\nEspalda: Espalda apoyada en el respaldo.", claraWeight: "25-45 kg", homeName: "Sentadilla sumo con pausa abajo (enfoque aductor/glúteo)", homeDesc: "Inicio: Pies abiertos, puntas hacia fuera.\nEjecución: Baja y pausa 1 segundo abajo antes de subir.\nEspalda: Pecho alto y columna neutra.", homeWeight: "14-18 kg" },
    { name: "Patada de glúteo en máquina multicadera", tag: "Glúteo / Cadera", exType: "leg", desc: "Inicio: Apoyo firme en máquina multicadera.\nEjecución: Extiende la pierna hacia atrás apretando glúteo.\nEspalda: Evita arquear la zona lumbar al extender.", claraWeight: "15-25 kg", homeName: "Puente de glúteo en esterilla a dos piernas", homeDesc: "Inicio: Tumbada boca arriba, rodillas flexionadas.\nEjecución: Sube cadera apretando glúteos arriba 1 seg.\nEspalda: Sin hiperextender zona lumbar.", homeWeight: "Peso corporal / 10-20 kg" },
    { name: "Patada de glúteo en polea baja con tobillera", tag: "Glúteo / Polea", exType: "leg", desc: "Inicio: Tobillera en polea baja, manos sujetas.\nEjecución: Lleva la pierna atrás sin arquear la espalda.\nEspalda: Abdomen apretado para proteger lumbar.", claraWeight: "10-18 kg", homeName: "Puente de glúteo unilateral (Single-Leg Glute Bridge)", homeDesc: "Inicio: Una pierna apoyada y otra elevada o flexionada.\nEjecución: Empuja con talón subiendo cadera con control.\nEspalda: Pelvis nivelada sin arquear lumbar.", homeWeight: "Peso corporal" },
    { name: "Sentadilla Búlgara con peso corporal (casa)", tag: "Piernas / Estabilidad", exType: "leg", desc: "Inicio: Empeine trasero apoyado en banco/silla baja.\nEjecución: Baja verticalmente y sube empujando con talón.\nEspalda: Torso estable y rodilla alineada.", claraWeight: "Peso corporal", homeName: "Sentadilla Búlgara con pie trasero en apoyo", homeDesc: "Inicio: Pie trasero apoyado en banco o silla.\nEjecución: Baja controlado y sube con fuerza en pierna delantera.\nEspalda: Postura firme y alineada.", homeWeight: "Peso corporal / 6-10 kg" },
    { name: "Sentadilla Búlgara con mancuernas ligeras a los lados (casa)", tag: "Piernas / Fuerza", exType: "leg", desc: "Inicio: Mancuernas a los lados, pie trasero apoyado.\nEjecución: Baja con control manteniendo el pecho erguido.\nEspalda: Sin inclinarte excesivamente adelante.", claraWeight: "6-10 kg/lado", homeName: "Sentadilla Búlgara con mancuernas o barra ligera", homeDesc: "Inicio: Posición de búlgara con carga controlada.\nEjecución: Baja verticalmente y sube sin perder equilibrio.\nEspalda: Columna neutra.", homeWeight: "8-12 kg" },
    { name: "Sentadilla Split estática / Split Squat (casa)", tag: "Piernas / Control", exType: "leg", desc: "Inicio: Pies separados en línea de zancada.\nEjecución: Baja y sube de forma vertical y constante.\nEspalda: Torso recto y estable.", claraWeight: "Peso corporal / 8 kg", homeName: "Sentadilla Split estática con mancuernas", homeDesc: "Inicio: Un pie adelante y otro atrás.\nEjecución: Baja rodilla trasera y sube empujando con talón.\nEspalda: Espalda recta y abdomen activo.", homeWeight: "8-12 kg" },
    { name: "Zancadas hacia atrás / Reverse Lunges (casa)", tag: "Glúteo / Rodilla Amable", exType: "leg", desc: "Inicio: De pie con postura equilibrada.\nEjecución: Da un paso atrás bajando con control.\nEspalda: Torso vertical sin inclinarse.", claraWeight: "Peso corporal / 10 kg", homeName: "Zancadas hacia atrás alternas con mancuernas", homeDesc: "Inicio: Mancuernas a los lados.\nEjecución: Paso atrás, baja controlada y vuelve al centro.\nEspalda: Torso recto en todo el movimiento.", homeWeight: "8-12 kg" },
    { name: "Zancadas laterales / Side Lunges sin bajar excesivamente la cadera (casa)", tag: "Aductor / Lateral", exType: "leg", desc: "Inicio: Pies juntos, da un paso lateral amplio.\nEjecución: Flexiona la rodilla del lado que se mueve y vuelve.\nEspalda: Pecho alto sin redondear espalda.", claraWeight: "Peso corporal / 8 kg", homeName: "Zancadas laterales con mancuerna o disco", homeDesc: "Inicio: Pies separados, peso al pecho o a los lados.\nEjecución: Desplaza peso a un lado manteniendo el otro pie firme.\nEspalda: Pecho alto y espalda neutra.", homeWeight: "8-12 kg" },
    { name: "Puente de glúteo en el suelo a dos piernas (casa)", tag: "Glúteo / Cadera", exType: "leg", desc: "Inicio: Tumbada boca arriba, pies apoyados.\nEjecución: Sube cadera apretando glúteos 1 segundo arriba.\nEspalda: Sin arquear la zona lumbar.", claraWeight: "Peso corporal / 15 kg", homeName: "Puente de glúteo en esterilla con barra o disco", homeDesc: "Inicio: Barra o disco sobre la cadera en esterilla.\nEjecución: Empuja con talones hasta alinear cadera y rodillas.\nEspalda: Glúteos firmes arriba sin hiperextender lumbar.", homeWeight: "20-40 kg" },
    { name: "Puente de glúteo unilateral / Single-Leg Glute Bridge (casa)", tag: "Glúteo Unilateral", exType: "leg", desc: "Inicio: Una pierna apoyada y otra elevada.\nEjecución: Sube con el talón de apoyo manteniendo cadera recta.\nEspalda: Sin rotar ni arquear lumbar.", claraWeight: "10-15/lado", homeName: "Puente de glúteo unilateral en esterilla", homeDesc: "Inicio: Apoyo en un pie, otro extendido o flexionado.\nEjecución: Sube la cadera controlando que no caiga un lado.\nEspalda: Zona lumbar neutra.", homeWeight: "10-12/lado" },
    { name: "Puente de glúteo con pies elevados sobre silla o sofá (casa)", tag: "Glúteo / Femoral", exType: "leg", desc: "Inicio: Talones apoyados en silla/sofá, espalda en suelo.\nEjecución: Eleva la cadera apretando glúteos arriba.\nEspalda: Controla la bajada sin golpear la cadera.", claraWeight: "12-15 reps", homeName: "Puente de glúteo con pies elevados sobre apoyo", homeDesc: "Inicio: Talones sobre superficie firme, hombros en suelo.\nEjecución: Sube cadera y pausa 1 segundo arriba.\nEspalda: Abdomen firme sin forzar lumbar.", homeWeight: "12-15 reps" },
    { name: "Puente de glúteo con banda elástica arriba de las rodillas (casa)", tag: "Glúteo / Abducción", exType: "leg", desc: "Inicio: Banda elástica justo encima de las rodillas.\nEjecución: Sube cadera abriendo suavemente rodillas afuera.\nEspalda: Sin arquear la zona lumbar.", claraWeight: "Banda media", homeName: "Puente de glúteo con banda elástica en rodillas", homeDesc: "Inicio: Banda por encima de rodillas en esterilla.\nEjecución: Eleva cadera manteniendo tensión suave hacia fuera.\nEspalda: Lumbar neutra y controlada.", homeWeight: "Banda media" },
    { name: "Puente de rana / Frog Pumps en el suelo (casa)", tag: "Glúteo Alto", exType: "leg", desc: "Inicio: Tumbada, plantas de pies juntas y rodillas abiertas.\nEjecución: Sube la cadera con recorridos cortos y firmes.\nEspalda: Sin arquear lumbar arriba.", claraWeight: "15-20 reps", homeName: "Frog Pumps en esterilla con o sin disco", homeDesc: "Inicio: Plantas de pies juntas, rodillas abiertas.\nEjecución: Sube cadera apretando glúteos arriba.\nEspalda: Evita hiperextender la zona lumbar.", homeWeight: "15-20 reps" },
    { name: "Sentadilla isométrica apoyado en la pared / Wall Sit (casa)", tag: "Resistencia Piernas", exType: "leg", desc: "Inicio: Espalda apoyada en pared, rodillas a 90° o cómodo.\nEjecución: Aguanta la posición respirando de forma constante.\nEspalda: Espalda apoyada y estable.", claraWeight: "25-45 seg", homeName: "Wall Sit isométrico en pared (con o sin disco)", homeDesc: "Inicio: Espalda apoyada en pared y muslos activos.\nEjecución: Sostén el ángulo cómodo sin encoger hombros.\nEspalda: Apoyo estable en la pared.", homeWeight: "25-45 seg" },
    { name: "Wall Sit con elevación alterna de talones (casa)", tag: "Piernas / Gemelo", exType: "leg", desc: "Inicio: En posición de sentadilla en pared.\nEjecución: Alterna subir un talón y otro con control.\nEspalda: Mantén postura firme.", claraWeight: "10-16 reps", homeName: "Wall Sit con elevación de talones", homeDesc: "Inicio: Apoyada en pared en posición isométrica.\nEjecución: Sube y baja talones controlando el equilibrio.\nEspalda: Core activo y postura estable.", homeWeight: "10-16 reps" },
    { name: "Sentadilla Goblet con mancuerna o garrafa ligera pegada al pecho (casa)", tag: "Piernas / Core", exType: "leg", desc: "Inicio: Peso pegado al pecho, pies ancho de hombros.\nEjecución: Baja flexionando caderas y rodillas y sube firme.\nEspalda: Pecho alto y columna neutra.", claraWeight: "10-16 kg", homeName: "Sentadilla Goblet con mancuerna o disco", homeDesc: "Inicio: Mancuerna o disco pegado al esternón.\nEjecución: Baja con control y sube empujando con talones.\nEspalda: Espalda recta y abdomen activo.", homeWeight: "12-18 kg" },
    { name: "Sentadilla a caja o silla / Box Squat controlada (sin rebote, casa)", tag: "Control Sentadilla", exType: "leg", desc: "Inicio: Silla/banco detrás, pies ancho de hombros.\nEjecución: Baja hasta tocar suave y sube sin rebotar.\nEspalda: Espalda neutra sin redondear.", claraWeight: "Peso corporal / 10 kg", homeName: "Box Squat con barra o mancuernas (sin rebote)", homeDesc: "Inicio: Apoyo detrás a altura cómoda.\nEjecución: Toca el apoyo suavemente y sube con firmeza.\nEspalda: Columna neutra durante toda la serie.", homeWeight: "15-30 kg" },
    { name: "Deslizamiento de talones en el suelo con toalla / Hamstring Curls (casa)", tag: "Femoral Casa", exType: "leg", desc: "Inicio: Tumbada boca arriba, talones sobre toalla/suelo.\nEjecución: Desliza talones acercándolos a glúteos y extiende.\nEspalda: Cadera elevada o estable sin arquear lumbar.", claraWeight: "10-12 reps", homeName: "Peso muerto rumano lento con mancuernas o barra", homeDesc: "Inicio: Carga frente a muslos, pies ancho de cadera.\nEjecución: Lleva cadera atrás sintiendo femorales y sube.\nEspalda: Espalda neutra y protegida.", homeWeight: "15-30 kg" },
    { name: "Elevación de talones sentado en máquina (sóleo)", tag: "Sóleo / Tobillo", exType: "leg", desc: "Inicio: Rodillas bajo almohadillas, puntas en apoyo.\nEjecución: Sube talones y pausa 1 segundo arriba.\nEspalda: Espalda recta y estable.", claraWeight: "20-35 kg", homeName: "Elevación de talones sentada con disco o mancuerna", homeDesc: "Inicio: Sentada con peso sobre los muslos.\nEjecución: Eleva talones al máximo y baja despacio.\nEspalda: Torso erguido.", homeWeight: "10-16 kg" },
    { name: "Elevación de talones de pie en escalón a una pierna (gemelos, casa)", tag: "Gemelos Unilateral", exType: "leg", desc: "Inicio: Apoyo en un pie sobre escalón o suelo.\nEjecución: Sube talón arriba y baja lento estirando suave.\nEspalda: Mantén el equilibrio sin inclinar el tronco.", claraWeight: "10-15/lado", homeName: "Elevación de talones de pie con mancuerna", homeDesc: "Inicio: De pie con mancuerna en una mano para equilibrio.\nEjecución: Sube a puntillas y baja controlado.\nEspalda: Postura erguida y estable.", homeWeight: "8-14 kg" },
    { name: "Caminata lateral con banda elástica en tobillos / Monster Walk (casa)", tag: "Glúteo / Cadera", exType: "leg", desc: "Inicio: Banda en tobillos o rodillas, ligera semiflexión.\nEjecución: Camina lateral manteniendo tensión en la banda.\nEspalda: Torso firme sin balancear.", claraWeight: "Banda media", homeName: "Caminata lateral con banda elástica en tobillos", homeDesc: "Inicio: Banda elástica en tobillos, ligera flexión.\nEjecución: Pasos laterales firmes manteniendo tensión.\nEspalda: Cadera y espalda estables.", homeWeight: "Banda media/fuerte" }
  ],
  hombros: [
    { name: "Press de hombros sentado en máquina convergente con respaldo", tag: "Hombros / Empuje", exType: "press", desc: "Inicio: Asiento ajustado a altura de hombros.\nEjecución: Empuja arriba sin arquear la zona lumbar.\nEspalda: Espalda bien apoyada en el respaldo.", claraWeight: "12-25 kg", homeName: "Press militar sentada con mancuernas", homeDesc: "Inicio: Sentada con mancuernas a altura de orejas.\nEjecución: Empuja verticalmente y baja controlado.\nEspalda: Abdomen apretado para no arquear lumbar.", homeWeight: "8-12 kg" },
    { name: "Press de hombros en máquina multipower sentado con banco a 85 grados", tag: "Hombros / Guiado", exType: "press", desc: "Inicio: Banco a 85°, barra a altura de barbilla/hombros.\nEjecución: Empuja arriba y baja controlado.\nEspalda: Espalda pegada al respaldo.", claraWeight: "15-30 kg", homeName: "Press militar de pie o sentada con barra/mancuernas", homeDesc: "Inicio: Postura firme, peso a altura de hombros.\nEjecución: Empuja arriba sin encoger el cuello.\nEspalda: Core firme para evitar arqueo lumbar.", homeWeight: "10-20 kg" },
    { name: "Press Landmine unilateral de rodillas (gimnasio)", tag: "Hombro / Core", exType: "press", desc: "Inicio: De rodillas, extremo de barra a altura de hombro.\nEjecución: Empuja en diagonal hacia arriba y adelante.\nEspalda: Glúteos y abdomen firmes.", claraWeight: "10-20 kg", homeName: "Press Landmine unilateral en esquina de pared/suelo", homeDesc: "Inicio: Extremo de barra apoyado en esquina, de pie o rodillas.\nEjecución: Empuja en diagonal arriba con control.\nEspalda: Abdomen apretado y postura estable.", homeWeight: "12-18 kg" },
    { name: "Press Landmine unilateral de pie con abdomen bloqueado (gimnasio)", tag: "Fuerza Funcional", exType: "press", desc: "Inicio: De pie con pies firmes y barra a un lado.\nEjecución: Empuja arriba en diagonal sin arquear lumbar.\nEspalda: Abdomen bloqueado todo el recorrido.", claraWeight: "12-22 kg", homeName: "Press militar unilateral con mancuerna de pie", homeDesc: "Inicio: De pie, mancuerna a altura de hombro.\nEjecución: Empuja arriba manteniendo el tronco recto.\nEspalda: Core firme sin inclinarte atrás.", homeWeight: "8-12 kg" },
    { name: "Press Arnold sentado en banco con respaldo usando mancuernas ligeras (casa)", tag: "Hombro Completo", exType: "press", desc: "Inicio: Mancuernas frente al pecho con palmas hacia ti.\nEjecución: Rota y empuja arriba girando hacia fuera.\nEspalda: Respaldo firme sin arquear la espalda.", claraWeight: "6-10 kg/lado", homeName: "Press Arnold con mancuernas", homeDesc: "Inicio: Palmas hacia ti frente al pecho.\nEjecución: Empuja girando muñecas hacia fuera arriba.\nEspalda: Movimiento fluido y controlado.", homeWeight: "7-10 kg" },
    { name: "Press de hombros unilateral sentado con mancuerna o garrafa (casa)", tag: "Hombro Unilateral", exType: "press", desc: "Inicio: Sentada con peso en una mano a altura de hombro.\nEjecución: Empuja arriba sin ladear el torso.\nEspalda: Abdomen firme y espalda neutra.", claraWeight: "6-10 kg", homeName: "Press de hombros unilateral con mancuerna", homeDesc: "Inicio: Sentada o de pie con una mancuerna.\nEjecución: Empuja verticalmente manteniendo el torso recto.\nEspalda: Sin inclinarse lateralmente.", homeWeight: "8-11 kg" },
    { name: "Elevaciones laterales en máquina sentada", tag: "Deltoides Medio", exType: "press", desc: "Inicio: Almohadillas apoyadas en parte externa de brazos.\nEjecución: Sube lateralmente hasta altura de hombros.\nEspalda: Espalda apoyada sin balanceos.", claraWeight: "10-20 kg", homeName: "Elevaciones laterales estrictas con mancuernas", homeDesc: "Inicio: Mancuernas a los lados, ligera flexión de codo.\nEjecución: Sube lateralmente hasta altura de hombros.\nEspalda: Sin balancear el tronco.", homeWeight: "4-6 kg" },
    { name: "Elevaciones laterales con mancuernas sentado (casa)", tag: "Deltoides Medio", exType: "press", desc: "Inicio: Sentada con mancuernas a los lados.\nEjecución: Eleva brazos hacia los lados sin impulso.\nEspalda: Torso estable y controlado.", claraWeight: "4-7 kg/lado", homeName: "Elevaciones laterales sentada con mancuernas", homeDesc: "Inicio: Sentada con pesas a los lados.\nEjecución: Sube hasta altura de hombro y baja lento.\nEspalda: Postura firme sin impulso.", homeWeight: "4-6 kg" },
    { name: "Elevaciones laterales con banda elástica pisada (casa)", tag: "Deltoides / Goma", exType: "press", desc: "Inicio: Banda pisada con uno o ambos pies.\nEjecución: Abre brazos hacia los lados controlando el retorno.\nEspalda: Mantén postura erguida.", claraWeight: "Banda ligera/media", homeName: "Elevaciones laterales con banda elástica", homeDesc: "Inicio: Banda pisada con firmeza.\nEjecución: Eleva brazos hasta altura de hombros.\nEspalda: Core firme sin inclinar.", homeWeight: "Banda ligera/media" },
    { name: "Elevaciones laterales en polea baja unilateral", tag: "Tensión Constante", exType: "press", desc: "Inicio: Polea baja a un lado, sujeción firme.\nEjecución: Eleva el brazo lateralmente hasta altura de hombro.\nEspalda: Sin inclinar el tronco hacia el lado opuesto.", claraWeight: "3-7.5 kg", homeName: "Elevaciones laterales con pausa de 1 seg arriba", homeDesc: "Inicio: Mancuernas ligeras a los lados.\nEjecución: Pausa 1 segundo arriba y baja en 3 seg.\nEspalda: Sin balanceo del cuerpo.", homeWeight: "4-5 kg" },
    { name: "Elevaciones frontales con mancuernas sentado (casa)", tag: "Deltoides Anterior", exType: "press", desc: "Inicio: Sentada con mancuernas frente a muslos.\nEjecución: Sube un brazo al frente hasta altura de hombro.\nEspalda: Sin inclinarte atrás al subir.", claraWeight: "4-7 kg/lado", homeName: "Elevaciones frontales alternas con mancuernas", homeDesc: "Inicio: Mancuernas delante de los muslos.\nEjecución: Eleva un brazo al frente con control.\nEspalda: Torso quieto sin balanceo.", homeWeight: "4-6 kg" },
    { name: "Elevaciones frontales en polea baja con cuerda", tag: "Deltoides Anterior", exType: "press", desc: "Inicio: Cuerda sujeta con ambas manos en polea baja.\nEjecución: Sube al frente hasta altura de hombros.\nEspalda: Core firme para no arquear lumbar.", claraWeight: "5-12 kg", homeName: "Elevaciones frontales con disco o mancuernas", homeDesc: "Inicio: Peso frente a los muslos.\nEjecución: Sube hasta altura de hombro y baja lento.\nEspalda: Espalda recta y estable.", homeWeight: "5-8 kg" },
    { name: "Elevaciones frontales con banda elástica sentado (casa)", tag: "Deltoides / Banda", exType: "press", desc: "Inicio: Sentada pisando la banda.\nEjecución: Sube brazos al frente con control.\nEspalda: Postura erguida.", claraWeight: "Banda ligera/media", homeName: "Elevaciones frontales con banda elástica", homeDesc: "Inicio: Banda pisada, manos al frente.\nEjecución: Eleva al frente sin tirar de cuello.\nEspalda: Tronco estable.", homeWeight: "Banda ligera/media" },
    { name: "Pájaros en máquina Peck-Deck invertida (Reverse Fly)", tag: "Deltoides Posterior", exType: "pull", desc: "Inicio: Pecho apoyado en respaldo, agarres a altura de hombro.\nEjecución: Abre hacia atrás juntando escápulas.\nEspalda: Apoyo frontal que protege la lumbar.", claraWeight: "12-25 kg", homeName: "Pájaros con mancuernas inclinada con apoyo", homeDesc: "Inicio: Inclinada adelante con apoyo o postura firme.\nEjecución: Abre brazos hacia los lados con codos suaves.\nEspalda: Espalda neutra sin tirones.", homeWeight: "4-6 kg" },
    { name: "Pájaros apoyado con el pecho en banco inclinado o respaldo de silla (casa)", tag: "Posterior Sin Lumbar", exType: "pull", desc: "Inicio: Pecho apoyado en respaldo, pesas colgando.\nEjecución: Abre brazos hacia los lados guiando con codos.\nEspalda: Descarga lumbar por el apoyo en el pecho.", claraWeight: "4-7 kg/lado", homeName: "Pájaros apoyando pecho en respaldo o silla", homeDesc: "Inicio: Pecho apoyado, mancuernas colgando.\nEjecución: Eleva lateralmente sintiendo hombro posterior.\nEspalda: Zona lumbar descargada y estable.", homeWeight: "4-6 kg" },
    { name: "Pájaros con banda elástica a la altura del pecho / Band Pull-Aparts (casa)", tag: "Postura / Posterior", exType: "pull", desc: "Inicio: Brazos extendidos al frente sujetando banda.\nEjecución: Separa la banda hacia los lados juntando escápulas.\nEspalda: Costillas abajo sin arquear lumbar.", claraWeight: "Banda ligera/media", homeName: "Band Pull-Aparts con banda elástica", homeDesc: "Inicio: Banda sujeta al frente a altura de pecho.\nEjecución: Abre brazos hacia los lados apretando escápulas.\nEspalda: Postura erguida sin arquear espalda.", homeWeight: "Banda ligera/media" },
    { name: "Remo al mentón en polea baja con cuerda (agarre ancho)", tag: "Hombro / Trapecio", exType: "pull", desc: "Inicio: Agarre ancho en cuerda desde polea baja.\nEjecución: Tira hacia arriba con codos por encima de manos.\nEspalda: Core firme sin balanceo.", claraWeight: "10-18 kg", homeName: "Remo al mentón con mancuernas (agarre cómodo)", homeDesc: "Inicio: Mancuernas frente a los muslos.\nEjecución: Sube guiando con codos hasta altura de pecho/clavícula.\nEspalda: Tronco recto sin balanceo.", homeWeight: "7-10 kg" },
    { name: "Remo al mentón con banda elástica pisada (casa)", tag: "Hombro / Banda", exType: "pull", desc: "Inicio: Banda pisada, manos al frente.\nEjecución: Sube codos hacia fuera sin forzar muñecas.\nEspalda: Mantén el tronco recto.", claraWeight: "Banda media", homeName: "Remo alto con banda elástica o mancuernas ligeras", homeDesc: "Inicio: Posición firme con banda o mancuernas.\nEjecución: Sube codos con control sin encoger cuello.\nEspalda: Espalda estable.", homeWeight: "Banda / 6-8 kg" },
    { name: "Rotación externa de hombro con codo pegado usando banda (casa)", tag: "Manguito Rotador", exType: "pull", desc: "Inicio: Codo pegado al costado a 90°, banda tensa.\nEjecución: Rota el antebrazo hacia fuera con control.\nEspalda: Postura erguida sin girar el torso.", claraWeight: "Banda ligera", homeName: "Rotación externa de hombro con banda o mancuerna ligera", homeDesc: "Inicio: Codo pegado al costado, antebrazo en ángulo recto.\nEjecución: Rota suavemente hacia fuera sin despegar codo.\nEspalda: Tronco estable.", homeWeight: "Banda / 1-3 kg" },
    { name: "Rotación interna de hombro con banda elástica (casa)", tag: "Estabilidad Hombro", exType: "pull", desc: "Inicio: Codo pegado al costado, banda tirando hacia fuera.\nEjecución: Lleva el antebrazo hacia dentro con control.\nEspalda: Mantén el tronco recto.", claraWeight: "Banda ligera", homeName: "Rotación interna de hombro con banda elástica", homeDesc: "Inicio: Codo pegado al cuerpo con banda tensa.\nEjecución: Lleva mano hacia el abdomen despacio.\nEspalda: Postura firme.", homeWeight: "Banda ligera" },
    { name: "Rotación externa a 90 grados con banda elástica (casa)", tag: "Hombro / Postura", exType: "pull", desc: "Inicio: Brazo elevado a 90° en abducción.\nEjecución: Rota el antebrazo hacia arriba y atrás con control.\nEspalda: Sin arquear zona lumbar.", claraWeight: "Banda ligera", homeName: "Rotación externa a 90° con banda elástica", homeDesc: "Inicio: Brazo elevado a altura de hombro.\nEjecución: Rota suavemente manteniendo el hombro estable.\nEspalda: Costillas abajo y core firme.", homeWeight: "Banda ligera" },
    { name: "Press Cubano sentado con mancuernas muy ligeras (casa)", tag: "Movilidad / Hombro", exType: "press", desc: "Inicio: Mancuernas muy ligeras en posición de remo alto.\nEjecución: Rota arriba y empuja suavemente con control.\nEspalda: Espalda recta y sin forzar.", claraWeight: "2-4 kg/lado", homeName: "Press Cubano con mancuernas muy ligeras", homeDesc: "Inicio: Carga muy ligera con codos altos.\nEjecución: Rota hacia arriba y empuja de forma suave.\nEspalda: Postura erguida.", homeWeight: "2-4 kg" },
    { name: "Elevación en 'V' (Scaption) sentado con mancuernas (casa)", tag: "Plano Escapular", exType: "press", desc: "Inicio: Mancuernas a los lados, ligera proyección adelante.\nEjecución: Sube en diagonal formando una 'V' hasta hombro.\nEspalda: Sin balanceos ni arquear espalda.", claraWeight: "4-6 kg/lado", homeName: "Elevación en 'V' (Scaption) con mancuernas", homeDesc: "Inicio: Brazos en ligera diagonal al frente (30-45°).\nEjecución: Eleva hasta altura de hombro con control.\nEspalda: Tronco estable.", homeWeight: "4-6 kg" },
    { name: "Círculos de brazos controlados / Arm Circles con peso ligero (casa)", tag: "Resistencia / Hombro", exType: "press", desc: "Inicio: Brazos extendidos a los lados con peso ligero.\nEjecución: Haz círculos pequeños y controlados.\nEspalda: Mantén postura firme sin encoger hombros.", claraWeight: "1-3 kg", homeName: "Círculos de brazos controlados con carga ligera", homeDesc: "Inicio: Brazos a altura de hombro con carga ligera.\nEjecución: Círculos pequeños y fluidos ambos sentidos.\nEspalda: Core activo.", homeWeight: "1-3 kg" },
    { name: "Sostenimiento isométrico lateral con mancuernas o botellas de agua (casa)", tag: "Resistencia Isométrica", exType: "press", desc: "Inicio: Brazos elevados a los lados a altura cómoda.\nEjecución: Mantén la posición sin subir hombros a orejas.\nEspalda: Abdomen activo y postura neutra.", claraWeight: "2-5 kg", homeName: "Sostenimiento isométrico lateral con mancuernas", homeDesc: "Inicio: Brazos a la altura del hombro.\nEjecución: Sostén isométrico respirando con control.\nEspalda: Espalda neutra.", homeWeight: "3-5 kg" },
    { name: "Press de hombros con banda elástica en posición de media rodilla (casa)", tag: "Hombro / Core", exType: "press", desc: "Inicio: Media rodilla pisando o anclando la banda.\nEjecución: Empuja arriba manteniendo pelvis estable.\nEspalda: Glúteo trasero firme para proteger lumbar.", claraWeight: "Banda media", homeName: "Press de hombros con banda elástica", homeDesc: "Inicio: Postura estable con banda elástica.\nEjecución: Empuja arriba con control y baja lento.\nEspalda: Core firme sin arquear.", homeWeight: "Banda media" },
    { name: "W-Press con mancuernas ligeras sentado (casa)", tag: "Escápulas / Hombro", exType: "press", desc: "Inicio: Codos pegados a costillas, manos hacia fuera en 'W'.\nEjecución: Rota y empuja arriba manteniendo control.\nEspalda: Espalda recta y sin arquear.", claraWeight: "3-6 kg/lado", homeName: "W-Press con mancuernas ligeras", homeDesc: "Inicio: Posición en 'W' con mancuernas ligeras.\nEjecución: Sube rotando y extendiendo con control.\nEspalda: Postura estable.", homeWeight: "3-6 kg" },
    { name: "Elevación posterior unilateral en polea baja sin agarre", tag: "Deltoides Posterior", exType: "pull", desc: "Inicio: De lado a la polea baja, ligera inclinación.\nEjecución: Lleva el brazo atrás y arriba con control.\nEspalda: Abdomen firme para proteger lumbar.", claraWeight: "3-7 kg", homeName: "Pájaros unilaterales con mancuerna ligera", homeDesc: "Inicio: Postura estable con ligera inclinación.\nEjecución: Eleva el brazo hacia atrás/afuera con control.\nEspalda: Columna neutra.", homeWeight: "4-6 kg" },
    { name: "Deslizamiento de antebrazos en pared con banda en muñecas (casa)", tag: "Estabilidad / Hombro", exType: "press", desc: "Inicio: Antebrazos en pared con banda entre muñecas.\nEjecución: Desliza arriba y abajo manteniendo tensión.\nEspalda: Costillas abajo sin arquear lumbar.", claraWeight: "Banda ligera", homeName: "Deslizamiento de antebrazos en pared con banda", homeDesc: "Inicio: Banda en muñecas apoyando antebrazos.\nEjecución: Sube y baja manteniendo tensión suave.\nEspalda: Lumbar neutra.", homeWeight: "Banda ligera" },
    { name: "Flexiones Pike suaves con rodillas apoyadas / Pike Push-ups modificadas (casa)", tag: "Empuje Hombro", exType: "press", desc: "Inicio: Rodillas apoyadas, cadera elevada en 'V' suave.\nEjecución: Baja la cabeza hacia el suelo y empuja arriba.\nEspalda: Sin forzar cuello ni arquear lumbar.", claraWeight: "Peso corporal", homeName: "Press militar con mancuernas o barra ligera", homeDesc: "Inicio: Peso a altura de hombros, postura firme.\nEjecución: Empuja arriba con control y baja lento.\nEspalda: Abdomen firme sin arquear.", homeWeight: "8-15 kg" }
  ],
  crossfit: [
    { name: "Paseo del granjero bilateral / Farmer's Carry con garrafas o mancuernas (casa)", tag: "Transporte / Agarre", exType: "other", desc: "Inicio: Peso en cada mano, postura erguida.\nEjecución: Camina a pasos cortos y firmes sin balancear.\nEspalda: Hombros atrás y core apretado.", claraWeight: "12-18 kg/lado", homeName: "Paseo del granjero bilateral con mancuernas o discos", homeDesc: "Inicio: Mancuernas o discos en ambas manos.\nEjecución: Camina recto y firme con pasos controlados.\nEspalda: Hombros estables y abdomen apretado.", homeWeight: "12-16 kg/lado" },
    { name: "Paseo del granjero unilateral / Suitcase Carry (caminar recto sin ladearse, casa)", tag: "Anti-Inclinación", exType: "other", desc: "Inicio: Peso en una sola mano.\nEjecución: Camina recto sin inclinarte hacia el peso.\nEspalda: Faja lateral firme protegiendo la columna.", claraWeight: "12-18 kg", homeName: "Suitcase Carry (paseo unilateral con mancuerna)", homeDesc: "Inicio: Mancuerna en una mano a los lados.\nEjecución: Camina en línea recta sin ladear el tronco.\nEspalda: Core firme y columna alineada.", homeWeight: "12-16 kg" },
    { name: "Transporte frontal / Front Rack Carry con dos mancuernas o mochila al pecho (casa)", tag: "Resistencia Core", exType: "leg", desc: "Inicio: Carga al frente del pecho/hombros.\nEjecución: Camina con ritmo constante respirando.\nEspalda: No dejes que caiga el pecho ni arquee lumbar.", claraWeight: "10-16 kg", homeName: "Transporte frontal con mancuernas o disco al pecho", homeDesc: "Inicio: Peso sostenido al frente a altura de pecho.\nEjecución: Camina controlado manteniendo el pecho alto.\nEspalda: Abdomen apretado sin arquear.", homeWeight: "10-16 kg" },
    { name: "Transporte de abrazo / Bear Hug Carry con saco o mochila pesada (casa)", tag: "Fuerza Táctica", exType: "leg", desc: "Inicio: Carga abrazada firmemente al pecho.\nEjecución: Camina a paso firme manteniendo postura.\nEspalda: Espalda estable y core firme.", claraWeight: "12-20 kg", homeName: "Bear Hug Carry con disco o mochila cargada", homeDesc: "Inicio: Disco o mochila abrazada firmemente al pecho.\nEjecución: Camina de forma constante sin perder postura.\nEspalda: Columna neutra.", homeWeight: "12-20 kg" },
    { name: "Subidas rápidas a escalón o banco bajo / Step-ups (casa)", tag: "Cardio / Piernas", exType: "leg", desc: "Inicio: Escalón o banco bajo estable.\nEjecución: Sube apoyando toda la planta y baja con control.\nEspalda: Torso erguido sin impulsarte con la espalda.", claraWeight: "15-25 reps", homeName: "Step-ups controlados a escalón o apoyo bajo", homeDesc: "Inicio: Escalón o banco estable frente a ti.\nEjecución: Sube apoyando todo el pie y baja controlado.\nEspalda: Torso firme y estable.", homeWeight: "15-25 reps" },
    { name: "Step-ups laterales alternos en escalón bajo (casa)", tag: "Agilidad Lateral", exType: "leg", desc: "Inicio: Lateral al escalón o apoyo bajo.\nEjecución: Sube lateralmente y baja con control.\nEspalda: Postura equilibrada sin tirones.", claraWeight: "12-16/lado", homeName: "Step-ups laterales alternos con control", homeDesc: "Inicio: Apoyo lateral bajo y firme.\nEjecución: Sube y baja alternando lados sin perder ritmo.\nEspalda: Core activo.", homeWeight: "12-16/lado" },
    { name: "Step-ups cargando garrafas a los lados (simulando carga táctica, casa)", tag: "Resistencia Carga", exType: "leg", desc: "Inicio: Cargas a los lados, escalón bajo.\nEjecución: Sube y baja con ritmo estable sin balanceos.\nEspalda: Espalda neutra y abdomen apretado.", claraWeight: "8-12 kg/lado", homeName: "Step-ups cargando mancuernas a los lados", homeDesc: "Inicio: Mancuernas a los lados frente al apoyo.\nEjecución: Sube y baja manteniendo torso erguido.\nEspalda: Columna neutra.", homeWeight: "8-12 kg" },
    { name: "Mountain Climbers lentos y controlados sin rebote de cadera (casa)", tag: "Core / Cardio Bajo Impacto", exType: "core", desc: "Inicio: Plancha alta con manos firmes.\nEjecución: Lleva rodillas al pecho de forma lenta y controlada.\nEspalda: Evita que suba o caiga la cadera.", claraWeight: "20-30 seg", homeName: "Mountain Climbers lentos y controlados en esterilla", homeDesc: "Inicio: Posición de plancha alta.\nEjecución: Lleva rodillas adelante despacio sin rebotar.\nEspalda: Cadera alineada y core firme.", homeWeight: "20-30 seg" },
    { name: "Mountain Climbers cruzados hacia el codo opuesto (casa)", tag: "Oblicuos / Ritmo", exType: "core", desc: "Inicio: Plancha alta firme.\nEjecución: Lleva rodilla hacia el codo contrario con control.\nEspalda: Sin perder estabilidad de hombros y lumbar.", claraWeight: "16-24 reps", homeName: "Mountain Climbers cruzados controlados", homeDesc: "Inicio: Plancha alta estable.\nEjecución: Cruza rodilla hacia el codo opuesto despacio.\nEspalda: Abdomen apretado sin hundir lumbar.", homeWeight: "16-24 reps" },
    { name: "Bear Crawl / Gateo del oso hacia adelante (rodillas a ras del suelo, casa)", tag: "Coordinación / Core", exType: "core", desc: "Inicio: Cuadrupedia con rodillas a 2 cm del suelo.\nEjecución: Avanza coordinando mano y pie opuestos.\nEspalda: Mantén espalda plana sin que suba la cadera.", claraWeight: "15-25 seg", homeName: "Bear Crawl hacia adelante (rodillas a ras del suelo)", homeDesc: "Inicio: Cuadrupedia, rodillas apenas despegadas.\nEjecución: Avanza coordinando brazo y pierna opuestos.\nEspalda: Espalda plana y controlada.", homeWeight: "15-25 seg" },
    { name: "Bear Crawl hacia atrás (casa)", tag: "Control / Hombros", exType: "core", desc: "Inicio: Posición de gateo del oso.\nEjecución: Retrocede despacio manteniendo core firme.\nEspalda: Sin arquear ni hundir zona lumbar.", claraWeight: "15-25 seg", homeName: "Bear Crawl hacia atrás controlado", homeDesc: "Inicio: Cuadrupedia con rodillas bajas.\nEjecución: Retrocede con pasos cortos y firmes.\nEspalda: Core activo y lumbar neutra.", homeWeight: "15-25 seg" },
    { name: "Bear Crawl lateral (casa)", tag: "Estabilidad Lateral", exType: "core", desc: "Inicio: Posición de oso.\nEjecución: Desplázate lateralmente con pasos cortos.\nEspalda: Cadera y espalda estables.", claraWeight: "15-25 seg", homeName: "Bear Crawl lateral en esterilla", homeDesc: "Inicio: Cuadrupedia con rodillas a ras.\nEjecución: Camina lateralmente manteniendo control.\nEspalda: Tronco estable.", homeWeight: "15-25 seg" },
    { name: "Crab Walk / Caminata del cangrejo (casa)", tag: "Tríceps / Glúteo", exType: "leg", desc: "Inicio: Sentada con manos atrás y cadera elevada.\nEjecución: Camina hacia delante o atrás con control.\nEspalda: Evita hiperextender la zona lumbar.", claraWeight: "20-30 seg", homeName: "Puente de glúteo con marcha o elevación alterna", homeDesc: "Inicio: Tumbada boca arriba en puente de glúteo.\nEjecución: Alterna elevar pies sin perder altura de cadera.\nEspalda: Sin forzar lumbar.", homeWeight: "20-30 seg" },
    { name: "Thrusters ligeros con mancuernas o botellas (sentadilla a silla + empuje, casa)", tag: "Metabólico / Total", exType: "leg", desc: "Inicio: Mancuernas/pesos ligeros a altura de hombros.\nEjecución: Baja en sentadilla controlada y empuja arriba al subir.\nEspalda: Mantén abdomen firme para no arquear lumbar.", claraWeight: "6-10 kg/lado", homeName: "Thrusters ligeros con mancuernas o barra ligera", homeDesc: "Inicio: Peso a altura de hombros, pies ancho de cadera.\nEjecución: Sentadilla controlada y empuje arriba fluido.\nEspalda: Core apretado sin arquear.", homeWeight: "8-12 kg" },
    { name: "Wall Balls modificados con balón medicinal o almohadón pesado contra pared (casa)", tag: "Cardio / Piernas", exType: "leg", desc: "Inicio: Sujeta el peso/balón al frente.\nEjecución: Baja en sentadilla y sube extendiendo brazos.\nEspalda: Espalda neutra y ritmo controlado.", claraWeight: "12-20 reps", homeName: "Sentadilla Goblet + empuje frontal con disco o mancuerna", homeDesc: "Inicio: Disco o mancuerna al frente.\nEjecución: Sentadilla controlada y empuje al frente/arriba.\nEspalda: Columna neutra.", homeWeight: "10-15 reps" },
    { name: "Burpee modificado sin salto ni impacto (bajar paso a paso a plancha y subir, casa)", tag: "Acondicionamiento Sin Impacto", exType: "core", desc: "Inicio: De pie con espacio libre.\nEjecución: Apoya manos, lleva pies atrás paso a paso y sube.\nEspalda: Sin impacto ni caída brusca de cadera.", claraWeight: "8-12 reps", homeName: "Burpee modificado sin salto (paso a paso a plancha)", homeDesc: "Inicio: De pie, manos al suelo con control.\nEjecución: Lleva pies atrás uno a uno a plancha y vuelve.\nEspalda: Cadera alineada sin caer.", homeWeight: "8-12 reps" },
    { name: "Burpee elevado apoyando manos en sofá o silla (casa)", tag: "Cardio Adaptado", exType: "press", desc: "Inicio: Manos apoyadas en superficie firme y estable.\nEjecución: Lleva pies atrás a plancha, vuelve y ponte de pie.\nEspalda: Mantén cuerpo firme sin hundir cadera.", claraWeight: "10-15 reps", homeName: "Burpee elevado apoyando manos en superficie firme", homeDesc: "Inicio: Manos en apoyo firme y estable.\nEjecución: Transición a plancha y regreso sin impacto.\nEspalda: Core firme todo el gesto.", homeWeight: "10-15 reps" },
    { name: "Shadow Boxing / Boxeo de sombra rápido con pesas de 0.5 kg o botellas (casa)", tag: "Ritmo / Hombros", exType: "press", desc: "Inicio: Guardia cómoda, rodillas ligeramente flexionadas.\nEjecución: Lanza combinaciones rápidas y controladas.\nEspalda: Evita tirones bruscos de espalda o cuello.", claraWeight: "30-45 seg", homeName: "Shadow Boxing con cargas ligeras o sin peso", homeDesc: "Inicio: Guardia estable con ligera flexión.\nEjecución: Combinaciones rápidas y controladas.\nEspalda: Tronco firme y ágil.", homeWeight: "30-45 seg" },
    { name: "Golpes de velocidad con banda elástica anclada detrás / Band Punches (casa)", tag: "Velocidad / Empuje", exType: "press", desc: "Inicio: Banda fijada detrás, manos al frente.\nEjecución: Lanza empujes rápidos alternos con control.\nEspalda: Core firme para mantener estabilidad.", claraWeight: "20-30 seg", homeName: "Band Punches con banda elástica", homeDesc: "Inicio: Banda fijada detrás, posición atlética.\nEjecución: Empujes rápidos y controlados alternos.\nEspalda: Abdomen apretado.", homeWeight: "20-30 seg" },
    { name: "Remo rápido con banda elástica en intervalos de 30 segundos (simulación SkiErg/Row, casa)", tag: "Cardio / Tracción", exType: "pull", desc: "Inicio: Banda sujeta, postura firme.\nEjecución: Tracciona a ritmo vivo durante 30 segundos.\nEspalda: Mantén espalda neutra sin balancear.", claraWeight: "30 seg trabajo", homeName: "Remo con banda elástica en intervalos de 30 seg", homeDesc: "Inicio: Banda fijada al frente, ligera bisagra.\nEjecución: Intervalos de 30 seg tirando con ritmo y control.\nEspalda: Espalda neutra.", homeWeight: "30 seg trabajo" },
    { name: "Simulación de SkiErg de rodillas con banda elástica anclada arriba (casa)", tag: "Resistencia Tracción", exType: "pull", desc: "Inicio: De rodillas frente a banda fijada arriba.\nEjecución: Tira de brazos hacia abajo activando dorsal/core.\nEspalda: Abdomen apretado sin arquear zona lumbar.", claraWeight: "20-30 seg", homeName: "Tracción descendente con banda elástica o mancuernas", homeDesc: "Inicio: Postura firme y estable.\nEjecución: Lleva brazos abajo con ritmo constante.\nEspalda: Zona lumbar neutra.", homeWeight: "20-30 seg" },
    { name: "Empuje de trineo simulado / Wall Drive (empujar pared con máxima fuerza y piernas activas, casa)", tag: "Fuerza / Piernas", exType: "leg", desc: "Inicio: Antebrazos o manos contra pared firme, cuerpo inclinado.\nEjecución: Empuja la pared con piernas y core activados.\nEspalda: Línea recta sin hundir ni arquear lumbar.", claraWeight: "3 x 15-20 seg", homeName: "Wall Drive (empuje isométrico contra pared)", homeDesc: "Inicio: Apoyo firme contra pared, piernas activas.\nEjecución: Empuja con fuerza controlada manteniendo alineación.\nEspalda: Core bloqueado y espalda neutra.", homeWeight: "3 x 15-20 seg" },
    { name: "Arrastre de toalla cargada con libros o garrafas por el suelo (casa)", tag: "Arrastre / Agarre", exType: "pull", desc: "Inicio: Carga sobre toalla en suelo liso.\nEjecución: Tira o arrastra con pasos firmes y controlados.\nEspalda: Mantén espalda neutra y pierna activa.", claraWeight: "10-15 kg", homeName: "Arrastre de carga con toalla o paseo del granjero", homeDesc: "Inicio: Carga estable en suelo o manos.\nEjecución: Avanza con tracción firme y postura controlada.\nEspalda: Zona lumbar protegida.", homeWeight: "10-15 kg" },
    { name: "Jumping Jacks sin impacto / Step Jacks (abriendo un pie a la vez, casa)", tag: "Cardio Sin Impacto", exType: "leg", desc: "Inicio: De pie con postura cómoda.\nEjecución: Abre un pie a un lado y sube brazos, luego al otro.\nEspalda: Sin salto para proteger articulaciones y columna.", claraWeight: "30-45 seg", homeName: "Step Jacks (sin impacto)", homeDesc: "Inicio: De pie, ritmo coordinado.\nEjecución: Alterna pasos laterales con movimiento de brazos.\nEspalda: Sin impacto ni tirones.", homeWeight: "30-45 seg" },
    { name: "Marcha rápida con rodillas altas en el sitio sin saltar / High Knee March (casa)", tag: "Ritmo / Cadera", exType: "leg", desc: "Inicio: De pie con postura erguida.\nEjecución: Sube rodillas alternas a buen ritmo sin saltar.\nEspalda: Core firme sin inclinarte atrás.", claraWeight: "30-45 seg", homeName: "High Knee March (marcha rápida sin salto)", homeDesc: "Inicio: De pie, abdomen activo.\nEjecución: Eleva rodillas alternas con ritmo y control.\nEspalda: Postura erguida.", homeWeight: "30-45 seg" },
    { name: "Patinadores sin salto / Step Skaters amplios y rápidos (casa)", tag: "Lateral / Resistencia", exType: "leg", desc: "Inicio: Espacio lateral libre.\nEjecución: Da pasos amplios y rápidos sin dar saltos.\nEspalda: Controla la bajada sin redondear espalda.", claraWeight: "30-45 seg", homeName: "Step Skaters (pasos laterales amplios sin salto)", homeDesc: "Inicio: Posición cómoda con espacio lateral.\nEjecución: Desplazamientos amplios y controlados a buen ritmo.\nEspalda: Pecho alto y estable.", homeWeight: "30-45 seg" },
    { name: "Arrancada unilateral desde silla / Elevated Dumbbell Snatch ligero sin bajar al suelo (casa)", tag: "Potencia Controlada", exType: "leg", desc: "Inicio: Mancuerna ligera a altura de rodilla/silla.\nEjecución: Extiende piernas y lleva el peso arriba con control.\nEspalda: Evita bajar al suelo y mantén lumbar neutra.", claraWeight: "5-8 kg", homeName: "Snatch / tirón controlado con mancuerna ligera", homeDesc: "Inicio: Mancuerna ligera a altura media.\nEjecución: Extiende cadera y sube con control sin tirones.\nEspalda: Espalda neutra.", homeWeight: "6-9 kg" },
    { name: "Cargada y empuje / Clean & Press ligero desde altura de rodillas con mancuernas (casa)", tag: "Coordinación Total", exType: "press", desc: "Inicio: Mancuernas a altura de rodillas/muslos.\nEjecución: Lleva a hombros y empuja arriba con control.\nEspalda: Abdomen apretado para proteger lumbar.", claraWeight: "6-10 kg/lado", homeName: "Clean & Press ligero con mancuernas o barra", homeDesc: "Inicio: Peso desde altura de rodillas/muslos.\nEjecución: Lleva a hombros y empuja arriba con fluidez.\nEspalda: Columna neutra y core firme.", homeWeight: "8-14 kg" },
    { name: "Plancha con arrastre de objeto de un lado a otro / Plank Pull-Through (casa)", tag: "Core / Anti-Rotación", exType: "core", desc: "Inicio: Plancha alta con peso o mancuerna a un lado.\nEjecución: Pasa el objeto al otro lado con la mano opuesta.\nEspalda: Cadera firme sin que rote la cintura.", claraWeight: "6-10 kg", homeName: "Plank Pull-Through en esterilla", homeDesc: "Inicio: Plancha alta con mancuerna o disco al lado.\nEjecución: Pasa el peso al otro lado sin girar cadera.\nEspalda: Zona lumbar estable.", homeWeight: "6-10 kg" },
    { name: "Circuito de transición táctico: levantarse del suelo desde posición tumbada sin usar impulso lumbar (5 veces por lado, casa)", tag: "Movilidad Táctica", exType: "core", desc: "Inicio: Tumbada en el suelo.\nEjecución: Apoya lado/pierna y ponte de pie con control.\nEspalda: Evita tirones o impulsos bruscos de lumbar.", claraWeight: "5/lado", homeName: "Transición controlada del suelo a pie (5 reps/lado)", homeDesc: "Inicio: Tumbada en esterilla.\nEjecución: Incorporación controlada apoyando extremidades.\nEspalda: Sin impulso brusco de zona lumbar.", homeWeight: "5/lado" }
  ]
};

function getExerciseForUser(grpKey, index, forHomeUser) {
  var list = UNIFIED_EXERCISE_CATALOG[grpKey] || UNIFIED_EXERCISE_CATALOG.espalda;
  var base = list[index % list.length];
  var idSuffix = "_" + grpKey + "_" + (index + 1);

  if (forHomeUser) {
    return {
      id: "home" + idSuffix,
      name: base.homeName || base.name,
      tag: base.tag + " · Casa",
      exType: base.exType || "other",
      desc: base.homeDesc || base.desc,
      defaultWeight: base.homeWeight || base.claraWeight || "8-12 kg"
    };
  }

  return {
    id: "clara" + idSuffix,
    name: base.name,
    tag: base.tag,
    exType: base.exType || "other",
    desc: base.desc,
    defaultWeight: base.claraWeight || "10-15 kg"
  };
}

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

  saveWorkoutProgressLoads();  return summaryText;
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
   GENERADOR DE VARIACIONES DE EJERCICIOS (30 POR GRUPO)
   ========================================================= */

var VARIANT_PACING_MODES = [
  { name: "Ritmo Controlado", note: "Bajada en 3 seg y pausa limpia arriba." },
  { name: "Volumen Progresivo", note: "Enfoque en acumular repeticiones efectivas." },
  { name: "Tensión Continua", note: "Sin bloquear articulaciones en los cambios de fase." },
  { name: "Fuerza y Firmeza", note: "Prioriza técnica sólida antes de subir peso." },
  { name: "Densidad Ligera", note: "Descansos breves de 45-60 seg manteniendo forma." }
];

function buildVariantRoutineForGroup(grpKey, variantNum, forHomeUser) {
  var list = UNIFIED_EXERCISE_CATALOG[grpKey] || UNIFIED_EXERCISE_CATALOG.espalda;
  var safeVariant = ((variantNum - 1) % ROUTINES_PER_GROUP_COUNT) + 1;
  var pacing = VARIANT_PACING_MODES[(safeVariant - 1) % VARIANT_PACING_MODES.length];
  var countToPick = 5 + ((safeVariant + grpKey.length) % 2);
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
      var baseEx = getExerciseForUser(grpKey, idx, !!forHomeUser);
      picked.push({
        id: baseEx.id + "_v" + safeVariant,
        name: baseEx.name,
        tag: baseEx.tag + " · " + pacing.name,
        exType: baseEx.exType || "other",
        desc: baseEx.desc + "\nRitmo: " + pacing.note,
        defaultWeight: baseEx.defaultWeight
      });
    }
    cursor += step;
    guard++;
  }

  return picked;
}

function getGeneratedExercisesForSelectedGroups() {
  var groupsToUse = (selectedGroups && selectedGroups.length > 0) ? selectedGroups : ["espalda"];
  var combined = [];
  for (var i = 0; i < groupsToUse.length; i++) {
    combined = combined.concat(buildVariantRoutineForGroup(groupsToUse[i], currentRoutineVariant, true));
  }
  return combined;
}

function resetCurrentRoutineChecks() {
  checkedExercises = {};
  saveCheckedExercises();
}

function generateNewDynamicRoutine() {
  resetCurrentRoutineChecks();
  currentRoutineVariant = (currentRoutineVariant % ROUTINES_PER_GROUP_COUNT) + 1;
  saveRoutineVariant();
  renderWorkoutSubmodules(document.getElementById('seccion-dinamica'));
}

function getClaraLocationPool() {
  if (currentWorkoutLocation === "casa") {
    return { info: "Enfoque Clara (En Casa): Adaptación con mancuernas, gomas, discos y esterilla cuidando lumbar y zona operada." };
  }
  return { info: "Enfoque Clara (Gimnasio): Catálogo unificado de 30 ejercicios por grupo con enfoque operativo y protección lumbar." };
}

function getClaraGeneratedExercisesForSelectedGroups() {
  var groupsToUse = (claraSelectedGroups && claraSelectedGroups.length > 0) ? claraSelectedGroups : ["espalda"];
  var forHome = (currentWorkoutLocation === "casa");
  var combined = [];
  for (var i = 0; i < groupsToUse.length; i++) {
    combined = combined.concat(buildVariantRoutineForGroup(groupsToUse[i], claraRoutineVariant, forHome));
  }
  return combined;
}

function generateClaraDynamicRoutine() {
  resetCurrentRoutineChecks();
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
  resetCurrentRoutineChecks();
  saveClaraSelectedGroups();
  renderWorkoutSubmodules(document.getElementById('seccion-dinamica'));
}

/* =========================================================
   COMPETICIÓN / DUELO SEMANAL Y MENSUAL (GENESYS VS CLARA)
   ========================================================= */

function computeWeekWinnerLabel(yoPts, claraPts) {
  if (yoPts > claraPts) return "Ganó Genesys";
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
    // Las semanas creadas al abrir el reto sin entrenamientos no cuentan como empate.
    if ((Number(w.yoPts) || 0) <= 0 && (Number(w.claraPts) || 0) <= 0) continue;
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
    if (winner === "Ganó Genesys") m.aleWins += 1;
    else if (winner === "Ganó Clara") m.claraWins += 1;
    else m.ties += 1;
  }

  return Object.keys(monthsMap).sort().reverse().map(function(k) {
    var m = monthsMap[k];
    var verdict = "Empate mensual 🤝";
    if (m.aleWins > m.claraWins) verdict = "Gana el mes Genesys 🔥";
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
  var entry = workoutDuelState.history[idx];
  if (!entry) return;
  var whoLabel = entry.who || "este perfil";
  var points = Math.max(0, Number(entry.pts) || 0);
  if (!window.confirm("Se eliminará este registro de " + whoLabel + " y se descontarán sus " + points + " puntos del marcador y de la semana correspondiente. ¿Continuar?")) return;

  var key = entry.who === "Clara" ? "clara" : "yo";
  workoutDuelState[key === "clara" ? "claraPts" : "yoPts"] = Math.max(0, (Number(workoutDuelState[key === "clara" ? "claraPts" : "yoPts"]) || 0) - points);

  var weekKey = entry.weekKey || "";
  if (!weekKey && entry.dateKey && /^\d{4}-\d{2}-\d{2}$/.test(entry.dateKey)) {
    var dateBits = entry.dateKey.split("-");
    weekKey = getISOWeekInfo(new Date(Number(dateBits[0]), Number(dateBits[1]) - 1, Number(dateBits[2]))).key;
  }
  if (!weekKey) {
    var dateParts = String(entry.date || "").split("/");
    if (dateParts.length === 3) {
      var entryDate = new Date(Number(dateParts[2]), Number(dateParts[1]) - 1, Number(dateParts[0]));
      if (!isNaN(entryDate.getTime())) weekKey = getISOWeekInfo(entryDate).key;
    }
  }
  var bucket = weekKey && workoutDuelState.weeks ? workoutDuelState.weeks[weekKey] : null;
  if (bucket) {
    var field = key === "clara" ? "claraPts" : "yoPts";
    bucket[field] = Math.max(0, (Number(bucket[field]) || 0) - points);
    bucket.winner = computeWeekWinnerLabel(bucket.yoPts, bucket.claraPts);
  }

  workoutDuelState.history.splice(idx, 1);
  saveWorkoutDuelState(true);
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function clearDuelHistoryOnly() {
  if (!window.confirm("Se borrarán solo las líneas del historial. Los puntos totales y los resultados semanales/mensuales NO cambiarán. ¿Continuar?")) return;
  workoutDuelState.history = [];
  saveWorkoutDuelState(true);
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
  var totalPinsCombined = alePins.total + claraPins.total;
  var totalStreakCombined = aleStreak.currentStreak + claraStreak.currentStreak;

  var leaderText = "Empate reñido 🤝";
  if (d.yoPts > d.claraPts) leaderText = "Genesys por delante 🔥 (+" + (d.yoPts - d.claraPts) + " pts)";
  else if (d.claraPts > d.yoPts) leaderText = "Clara por delante 💪 (+" + (d.claraPts - d.yoPts) + " pts)";

  var weekKeys = Object.keys(d.weeks || {}).filter(function(wkKey) {
    var wk = d.weeks[wkKey] || {};
    return (Number(wk.yoPts) || 0) > 0 || (Number(wk.claraPts) || 0) > 0;
  }).sort().reverse();
  var weeksHtml = weekKeys.length === 0
    ? "<p style=\"font-size:0.76rem; color:var(--text-muted); margin-top:0.4rem;\">Aún no hay semanas con sesiones puntuadas.</p>"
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
    ? "<p style=\"font-size:0.76rem; color:var(--text-muted); margin-top:0.4rem;\">Los puntos se suman automáticamente en Supabase al registrar entrenos.</p>"
    : d.history.slice(0, 12).map(function(entry, idx) {
        return "<div class=\"history-item-card\" style=\"margin-bottom:0.4rem;\">" +
                 "<div class=\"history-item-top\">" +
                   "<span><b>" + escapeAttr(entry.who) + "</b> · " + escapeAttr(entry.action) + "</span>" +
                   "<span style=\"display:flex; align-items:center; gap:0.45rem;\">" +
                     "<span>+" + entry.pts + " pts · " + escapeAttr(entry.date) + "</span>" +
                     "<button class=\"inv-btn-mini\" style=\"font-size:0.68rem; color:#f87171;\" title=\"Eliminar registro y descontar puntos\" onclick=\"deleteDuelHistoryEntry(" + idx + ")\">✕</button>" +
                   "</span>" +
                 "</div>" +
               "</div>";
      }).join("");

  return "" +
    "<div class=\"card\" style=\"margin-bottom:0.85rem; border-color:#a855f7;\">" +
      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;\">" +
        "<h3 style=\"font-size:1rem; color:var(--accent);\">⚔️ Reto de Entrenamiento · Genesys vs Clara</h3>" +
        "<span style=\"font-size:0.76rem; font-weight:700; color:#fbbf24;\">" + leaderText + "</span>" +
      "</div>" +
      "<p style=\"font-size:0.74rem; color:var(--text-muted); margin-top:0.25rem;\">" + escapeAttr(curWkInfo.label) + " en curso · Estado actual: <b>" + escapeAttr(computeWeekWinnerLabel(curWkBucket.yoPts, curWkBucket.claraPts)) + "</b> · Total Pines: <b>" + totalPinsCombined + "</b> · Rachas sumadas: <b>" + totalStreakCombined + "</b>.</p>" +
      "<div style=\"display:grid; grid-template-columns:1fr 1fr; gap:0.65rem; margin-top:0.75rem;\">" +
        "<div style=\"padding:0.65rem; border-radius:10px; background:rgba(99,102,241,0.12); border:1px solid rgba(99,102,241,0.35);\">" +
          "<div style=\"font-size:0.8rem; color:var(--text-muted);\">Genesys</div>" +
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
        "<button class=\"btn-secondary\" style=\"font-size:0.72rem;\" onclick=\"syncAllWorkoutCloud(true)\">🔄 Sincronizar nube</button>" +
        "<button class=\"btn-secondary\" style=\"font-size:0.72rem;\" onclick=\"resetWorkoutStreaksOnly()\">🔥 Reiniciar racha</button>" +
        "<button class=\"btn-secondary\" style=\"font-size:0.72rem;\" onclick=\"clearDuelHistoryOnly()\">🧹 Borrar solo historial</button>" +
        "<button class=\"btn-secondary\" style=\"font-size:0.72rem;\" onclick=\"resetWorkoutDuel()\">🔄 Borrar reto completo</button>" +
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

function awardAutomaticDuelPointsForSession(userKey, statusText, deferCloudSave) {
  var whoName = (userKey === "clara") ? "Clara" : "Genesys";
  var pts = 15;
  if (statusText.indexOf("Excelente") !== -1) pts = 20;
  else if (statusText.indexOf("Molestia") !== -1) pts = 10;

  var wkInfo = getISOWeekInfo(new Date());
  var bucket = ensureWeekBucketInDuel(wkInfo);

  if (userKey === "clara") {
    workoutDuelState.claraPts = (Number(workoutDuelState.claraPts) || 0) + pts;
    bucket.claraPts = (Number(bucket.claraPts) || 0) + pts;
  } else {
    workoutDuelState.yoPts = (Number(workoutDuelState.yoPts) || 0) + pts;
    bucket.yoPts = (Number(bucket.yoPts) || 0) + pts;
  }
  bucket.winner = computeWeekWinnerLabel(bucket.yoPts, bucket.claraPts);

  var now = new Date();
  workoutDuelState.history.unshift({
    id: "duel_" + userKey + "_" + now.getTime(),
    who: whoName,
    userKey: userKey,
    action: "Sesión registrada (" + statusText + ")",
    pts: pts,
    date: now.toLocaleDateString("es-ES"),
    dateKey: getTodayDateKey(),
    weekKey: wkInfo.key
  });
  if (!deferCloudSave) saveWorkoutDuelState(false);
  return pts;
}

function resetWorkoutDuel() {
  if (!window.confirm("Esto borrará el marcador, los resultados semanales y el historial del reto de ambos perfiles. ¿Continuar?")) return;
  workoutDuelState = { yoPts: 0, claraPts: 0, history: [], weeks: {}, updatedAt: Date.now() };
  saveWorkoutDuelState(true);
  renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
}

function switchWorkoutSubTab(tabKey) {
  if (tabKey !== "rutina" && tabKey !== "nutricion" && tabKey !== "duelo") return;
  currentWorkoutSubTab = tabKey;
  try { localStorage.setItem(STORAGE_KEY_WORKOUT_SUBTAB, tabKey); } catch (e) {}
  if (tabKey === "duelo") {
    syncAllWorkoutCloud(true);
  }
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

  syncAllWorkoutCloud(false);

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
    renderGenesysWorkoutModule(host);
  }
}

/* ---------------------------------------------------------
   MÓDULO DE CLARA (CATÁLOGO DE 30 x GRUPO + GIMNASIO / CASA)
   --------------------------------------------------------- */
function renderClaraWorkoutModule(container) {
  var streakInfo = evaluateWeeklyStreakState("clara");
  var locPool = getClaraLocationPool();
  var stats = countUserPinsStats("clara");
  var userPinMap = (toggledPins && toggledPins.clara) ? toggledPins.clara : {};

  var groupsInfo = [
    { key: "espalda", label: "Espalda / Tracción (30)" },
    { key: "pecho", label: "Pecho / Empuje (30)" },
    { key: "core", label: "Core & Protección (30)" },
    { key: "piernas", label: "Piernas & Glúteos (30)" },
    { key: "hombros", label: "Hombros (30)" },
    { key: "crossfit", label: "CrossFit / HYROX Casa (30)" }
  ];

  var html = '' +
    renderWorkoutSubNavBar("rutina") +

    '<div class="battle-header-card" style="background: linear-gradient(135deg, rgba(236,72,153,0.2) 0%, rgba(99,102,241,0.2) 100%); border-color: #ec4899;">' +
      '<h3 style="font-size:1.1rem; margin-bottom:0.2rem;">Plan de Entrenamiento - Clara</h3>' +
      '<p style="font-size:0.75rem; color:var(--text-muted);">' + escapeAttr(locPool.info) + '</p>' +
      '<p style="font-size:0.72rem; color:var(--text-muted); margin-top:0.3rem;">Rutina orientativa, no rehabilitación. Confirma con tu fisioterapeuta o traumatólogo qué movimientos y cargas son adecuados para ti.</p>' +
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
          '<button class="btn-submit" style="width:100%; margin-top:0.75rem; font-size:0.82rem;" onclick="generateClaraDynamicRoutine()">⚡ Variación / Cambiar ejercicios</button>' +
        '</div>' +

    '<div class="rewards-card">' +
      '<div class="rewards-header">' +
        '<span id="trn-pins-counter-clara">🏆 Pines Progresivos (' + stats.total + ' / ' + PINS_TOTAL_COUNT + ' marcados)</span>' +
        '<span>Racha Semanal: 🔥 <b>' + streakInfo.weeklySessions + '/' + WEEKLY_GOAL_SESSIONS + '</b> días · Total: <b>' + streakInfo.currentStreak + '</b></span>' +
      '</div>' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap; margin-bottom:0.4rem;">' +
        '<p style="font-size:0.72rem; color:var(--text-muted); margin:0;">Se desbloquean automáticamente al registrar sesión o puedes marcarlos libremente.</p>' +
        '<button class="inv-btn-mini" style="font-size:0.7rem;" onclick="syncAllWorkoutCloud(true)">🔄 Sincronizar nube</button>' +
      '</div>' +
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
  html += '<div style="margin-bottom:0.5rem; font-weight:700; font-size:0.9rem;">Rutina ' + locBadge + ' (' + generatedExercises.length + ' ejercicios)</div>';

  for (var j = 0; j < generatedExercises.length; j++) {
    var ex = generatedExercises[j];
    var isDone = !!checkedExercises[ex.id];
    var savedW = workoutUserWeights[ex.id] || ex.defaultWeight || "";
    var svgAnim = getExerciseVisualAnimationSVG(ex.exType || "other", ex.name, ex.tag, ex.desc);

    html += '<div class="exercise-card" style="' + (isDone ? 'opacity:0.65; border-color:#10b981;' : '') + '">' +
              '<div class="ex-header">' +
                '<div style="display:flex; align-items:center; gap:0.5rem;">' +
                  '<input type="checkbox" class="task-checkbox" ' + (isDone ? 'checked' : '') + ' onclick="toggleExerciseCheck(\'' + ex.id + '\')">' +
                  '<span class="ex-name" style="' + (isDone ? 'text-decoration:line-through;' : '') + '">' + escapeAttr(ex.name) + '</span>' +
                '</div>' +
                '<span class="ex-tag">' + escapeAttr(ex.tag) + '</span>' +
              '</div>' +
              '<div class="ex-anim" style="padding:0.4rem; min-height:98px;">' + svgAnim + '</div>' +
              '<div class="ex-details" style="white-space:pre-line; line-height:1.45;">' + escapeAttr(ex.desc) + '</div>' +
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
   MÓDULO DE GENESYS (MISMO CATÁLOGO DE 30 x GRUPO ADAPTADO A CASA)
   --------------------------------------------------------- */
function renderGenesysWorkoutModule(container) {
  var streakInfo = evaluateWeeklyStreakState("yo");
  var stats = countUserPinsStats("yo");
  var userPinMap = (toggledPins && toggledPins.yo) ? toggledPins.yo : {};

  var groupsInfo = [
    { key: "espalda", label: "Espalda / Tracción (30)" },
    { key: "pecho", label: "Pecho / Empuje (30)" },
    { key: "core", label: "Core & Protección (30)" },
    { key: "piernas", label: "Piernas & Glúteos (30)" },
    { key: "hombros", label: "Hombros (30)" },
    { key: "crossfit", label: "CrossFit / HYROX Casa (30)" }
  ];

  var html = '' +
    renderWorkoutSubNavBar("rutina") +

    '<div class="battle-header-card" style="background: linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(16,185,129,0.2) 100%); border-color: #34d399;">' +
      '<h3 style="font-size:1.1rem; margin-bottom:0.2rem;">Plan de Entrenamiento - Genesys</h3>' +
      '<p style="font-size:0.75rem; color:var(--text-muted);">Catálogo orientativo adaptado al material de casa. No es rehabilitación ni garantiza que cada ejercicio sea adecuado para tu espalda; valida los movimientos con tu profesional sanitario.</p>' +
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
          '<button class="btn-submit" style="width:100%; margin-top:0.75rem; font-size:0.82rem;" onclick="generateNewDynamicRoutine()">⚡ Variación / Cambiar ejercicios</button>' +
        '</div>' +

    '<div class="rewards-card">' +
      '<div class="rewards-header">' +
        '<span id="trn-pins-counter-yo">🏆 Pines Progresivos (' + stats.total + ' / ' + PINS_TOTAL_COUNT + ' marcados)</span>' +
        '<span>Racha Semanal: 🔥 <b>' + streakInfo.weeklySessions + '/' + WEEKLY_GOAL_SESSIONS + '</b> días · Total: <b>' + streakInfo.currentStreak + '</b></span>' +
      '</div>' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap; margin-bottom:0.4rem;">' +
        '<p style="font-size:0.72rem; color:var(--text-muted); margin:0;">Se desbloquean automáticamente al registrar sesión o puedes marcarlos libremente.</p>' +
        '<button class="inv-btn-mini" style="font-size:0.7rem;" onclick="syncAllWorkoutCloud(true)">🔄 Sincronizar nube</button>' +
      '</div>' +
      '<div class="badges-row" id="trn-badges-grid-yo">';

  for (var i = 1; i <= PINS_TOTAL_COUNT; i++) {
    var pId = "pin_ale_" + i;
    var isUnlocked = !!userPinMap[pId];
    var pInfo = getMotivationalPinInfo("yo", i);
    html += '<div id="trn-pin-card-' + pId + '" class="badge-item ' + (isUnlocked ? 'unlocked' : '') + '" style="cursor:pointer;" title="' + escapeAttr(pInfo.desc) + '" onclick="togglePinDirect(\'yo\', \'' + pId + '\', ' + i + ')">' +
              '<div>🔥 ' + escapeAttr(pInfo.title) + '</div>' +
              '<div style="font-size:0.65rem; opacity:0.85;">' + escapeAttr(pInfo.desc) + '</div>' +
              '<div class="trn-pin-status" style="font-size:0.65rem; opacity:0.85;">' + (isUnlocked ? '✔ Marcado (' + pInfo.label + ')' : 'Sin marcar · ' + pInfo.label) + '</div>' +
            '</div>';
  }

  html += '</div></div>';

  var generatedExercises = getGeneratedExercisesForSelectedGroups();
  html += '<div style="margin-bottom:0.5rem; font-weight:700; font-size:0.9rem;">Rutina en Casa (' + generatedExercises.length + ' ejercicios)</div>';

  for (var j = 0; j < generatedExercises.length; j++) {
    var ex = generatedExercises[j];
    var isDone = !!checkedExercises[ex.id];
    var savedW = workoutUserWeights[ex.id] || ex.defaultWeight || "";
    var svgAnim = getExerciseVisualAnimationSVG(ex.exType || "other", ex.name, ex.tag, ex.desc);

    html += '<div class="exercise-card" style="' + (isDone ? 'opacity:0.65; border-color:#10b981;' : '') + '">' +
              '<div class="ex-header">' +
                '<div style="display:flex; align-items:center; gap:0.5rem;">' +
                  '<input type="checkbox" class="task-checkbox" ' + (isDone ? 'checked' : '') + ' onclick="toggleExerciseCheck(\'' + ex.id + '\')">' +
                  '<span class="ex-name" style="' + (isDone ? 'text-decoration:line-through;' : '') + '">' + escapeAttr(ex.name) + '</span>' +
                '</div>' +
                '<span class="ex-tag">' + escapeAttr(ex.tag) + '</span>' +
              '</div>' +
              '<div class="ex-anim" style="padding:0.4rem; min-height:98px;">' + svgAnim + '</div>' +
              '<div class="ex-details" style="white-space:pre-line; line-height:1.45;">' + escapeAttr(ex.desc) + '</div>' +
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

/* =========================================================
   ACCIONES INTERACTIVAS DE ENTRENAMIENTO
   ========================================================= */

function toggleExerciseCheck(exId) {
  checkedExercises[exId] = !checkedExercises[exId];
  saveCheckedExercises();
  renderWorkoutSubmodules(document.getElementById('seccion-dinamica'));
}

function saveExerciseUserWeight(exId, val) {
  workoutUserWeights[exId] = val;
  saveWorkoutUserWeights();
}

function togglePinDirect(userKey, pinId, num) {
  var profileKey = (userKey === "clara") ? "clara" : "yo";
  toggledPins = normalizePinsState(toggledPins);
  if (!toggledPins[profileKey]) toggledPins[profileKey] = {};

  var nextState = !toggledPins[profileKey][pinId];
  if (nextState) toggledPins[profileKey][pinId] = true;
  else delete toggledPins[profileKey][pinId];

  saveToggledPins(true);

  var cardEl = document.getElementById("trn-pin-card-" + pinId);
  var pInfo = getMotivationalPinInfo(profileKey, num || 1);
  if (cardEl) {
    if (nextState) cardEl.classList.add("unlocked");
    else cardEl.classList.remove("unlocked");
    var statusEl = cardEl.querySelector(".trn-pin-status");
    if (statusEl) {
      statusEl.textContent = nextState ? ("✔ Marcado (" + pInfo.label + ")") : ("Sin marcar · " + pInfo.label);
    }
  }

  var stats = countUserPinsStats(profileKey);
  var counterId = (profileKey === "clara") ? "trn-pins-counter-clara" : "trn-pins-counter-yo";
  var counterEl = document.getElementById(counterId);
  if (counterEl) {
    counterEl.textContent = "🏆 Pines Progresivos (" + stats.total + " / " + PINS_TOTAL_COUNT + " marcados)";
  }
}

function toggleGroupSelection(groupKey) {
  var idx = selectedGroups.indexOf(groupKey);
  if (idx !== -1) {
    if (selectedGroups.length > 1) selectedGroups.splice(idx, 1);
  } else {
    selectedGroups.push(groupKey);
  }
  resetCurrentRoutineChecks();
  saveSelectedGroups();
  renderWorkoutSubmodules(document.getElementById('seccion-dinamica'));
}

function switchWorkoutLocation(loc) {
  if (currentWorkoutLocation !== loc) resetCurrentRoutineChecks();
  currentWorkoutLocation = loc;
  renderWorkoutSubmodules(document.getElementById('seccion-dinamica'));
}

function getActiveWorkoutUserKey() {
  var context = (typeof window !== "undefined" && typeof window.getAuthenticatedAppContext === "function")
    ? window.getAuthenticatedAppContext()
    : null;
  var key = (context && context.profileKey) || ((typeof window !== "undefined") ? window.currentUser : null);
  return key === "clara" ? "clara" : "yo";
}

var isRegisteringWorkoutSession = false;

function hasSessionLoggedTodayForCurrentUser(userKey) {
  var todayKey = getTodayDateKey();
  var profileKey = (userKey === "clara") ? "clara" : "yo";
  var duelHistory = (workoutDuelState && Array.isArray(workoutDuelState.history)) ? workoutDuelState.history : [];
  for (var i = 0; i < duelHistory.length; i++) {
    var duelItem = duelHistory[i];
    if (duelItem && duelItem.userKey === profileKey && duelItem.dateKey === todayKey) return true;
  }
  if (typeof historyData !== "undefined" && Array.isArray(historyData)) {
    var todayStr = new Date().toLocaleDateString("es-ES");
    for (var j = 0; j < historyData.length; j++) {
      var item = historyData[j];
      if (item && (item.user === profileKey || item.profileKey === profileKey) &&
          (item.date === todayStr || item.dateKey === todayKey)) return true;
    }
  }
  return false;
}

async function logWorkoutSession(statusText) {
  if (isRegisteringWorkoutSession) {
    alert("La sesión se está registrando. Espera a que termine para evitar un doble registro.");
    return;
  }

  var profileKey = getActiveWorkoutUserKey();
  var whoLabel = profileKey === "clara" ? "Clara" : "Genesys";
  var authContext;
  try {
    authContext = getWorkoutAuthenticatedContext();
    if (authContext.profileKey && authContext.profileKey !== profileKey) {
      throw new Error("El perfil visible no coincide con la cuenta autenticada. Cierra sesión y vuelve a entrar con el perfil correcto.");
    }
  } catch (authErr) {
    alert("No se puede registrar el entrenamiento: " + authErr.message);
    return;
  }

  if (hasSessionLoggedTodayForCurrentUser(profileKey)) {
    var ok = window.confirm(whoLabel + " ya tiene una sesión registrada hoy. ¿Confirmas que quieres registrar una segunda sesión de entrenamiento hoy?");
    if (!ok) return;
  }

  isRegisteringWorkoutSession = true;
  var buttons = document.querySelectorAll(".feedback-btns button");
  buttons.forEach(function(btn) { btn.disabled = true; });

  var previous = {
    streakTracker: cloneWorkoutState(streakTracker),
    toggledPins: cloneWorkoutState(toggledPins),
    workoutDuelState: cloneWorkoutState(workoutDuelState),
    workoutProgressLoads: cloneWorkoutState(workoutProgressLoads),
    checkedExercises: cloneWorkoutState(checkedExercises)
  };
  var cloudSaved = [];
  var dateStr = new Date().toLocaleDateString("es-ES");
  var dateKey = getTodayDateKey();
  var zoneName = (profileKey === "clara")
    ? ((currentWorkoutLocation === "casa") ? "En Casa (Clara)" : "Gimnasio (Clara)")
    : "En Casa (Genesys)";

  try {
    var loadsSummary = recordSessionLoadsForProgress(profileKey, zoneName, statusText, dateStr);
    var streakRes = registerSessionInWeeklyStreak(profileKey, true);
    var unlockedPinNum = unlockNextAutomaticPin(profileKey, true);
    var pointsAwarded = awardAutomaticDuelPointsForSession(profileKey, statusText, true);

    // Cada escritura se espera y se confirma. La política RLS exige user_id = auth.uid().
    await saveWorkoutStreakTracker(false, true);
    cloudSaved.push("streaks");
    await saveToggledPins(false, true);
    cloudSaved.push("pins");
    await saveWorkoutDuelState(false, true);
    cloudSaved.push("duel");

    // Historial general es accesorio: el historial del reto ya contiene la sesión.
    if (typeof historyData !== "undefined" && Array.isArray(historyData)) {
      historyData.unshift({
        id: "workout_" + profileKey + "_" + dateKey + "_" + Date.now(),
        user: profileKey,
        date: dateStr,
        dateKey: dateKey,
        title: "Sesión Entreno · " + zoneName + " (" + statusText + ")",
        details: "Racha semanal: " + streakRes.state.weeklySessions + "/" + WEEKLY_GOAL_SESSIONS +
          " (total " + streakRes.state.currentStreak + ") · " + pointsAwarded + " puntos" +
          (unlockedPinNum ? " · Pin #" + unlockedPinNum + " desbloqueado" : "") +
          (loadsSummary && loadsSummary !== "Sin carga anotada" ? " · Cargas: " + loadsSummary : "")
      });
      if (typeof saveHistoryData === "function") saveHistoryData();
    }

    // Solo se limpian las marcas después de confirmar las tres escrituras en Supabase.
    checkedExercises = {};
    saveCheckedExercises();

    if (typeof renderHistory === "function") renderHistory();
    if (typeof renderProgressSection === "function") renderProgressSection();
    renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
    alert("Sesión de " + whoLabel + " guardada y confirmada en la nube. Se han sumado " + pointsAwarded + " puntos a su marcador.");
  } catch (err) {
    console.error("Error registrando la sesión de entrenamiento:", err);

    // Si alguna escritura anterior ya se confirmó y otra falló, intentamos revertir
    // esas filas a la instantánea anterior antes de informar del fallo.
    try {
      for (var i = cloudSaved.length - 1; i >= 0; i--) {
        var savedType = cloudSaved[i];
        if (savedType === "duel") {
          workoutDuelState = cloneWorkoutState(previous.workoutDuelState);
          await saveWorkoutDuelState(true, true);
        } else if (savedType === "pins") {
          toggledPins = cloneWorkoutState(previous.toggledPins);
          await saveToggledPins(true, true);
        } else if (savedType === "streaks") {
          streakTracker = cloneWorkoutState(previous.streakTracker);
          await saveWorkoutStreakTracker(true, true);
        }
      }
    } catch (rollbackErr) {
      console.error("No se pudo completar la reversión de la sesión en Supabase:", rollbackErr);
    }

    streakTracker = previous.streakTracker;
    toggledPins = previous.toggledPins;
    workoutDuelState = previous.workoutDuelState;
    workoutProgressLoads = previous.workoutProgressLoads;
    checkedExercises = previous.checkedExercises;
    try { localStorage.setItem(STORAGE_KEY_WORKOUT_STREAK_TRACKER, JSON.stringify(streakTracker)); } catch (e) {}
    try { localStorage.setItem(STORAGE_KEY_WORKOUT_PINS, JSON.stringify(toggledPins)); } catch (e) {}
    try { localStorage.setItem(STORAGE_KEY_WORKOUT_DUEL, JSON.stringify(workoutDuelState)); } catch (e) {}
    try { localStorage.setItem(STORAGE_KEY_WORKOUT_PROGRESS_LOADS, JSON.stringify(workoutProgressLoads)); } catch (e) {}
    saveCheckedExercises();

    var detail = err && err.message ? err.message : String(err || "Error desconocido");
    alert("No se ha guardado la sesión en la nube. No se han sumado puntos y se conservan los ejercicios marcados. Detalle: " + detail);
    renderWorkoutSubmodules(document.getElementById("seccion-dinamica"));
  } finally {
    isRegisteringWorkoutSession = false;
    document.querySelectorAll(".feedback-btns button").forEach(function(btn) { btn.disabled = false; });
  }
}