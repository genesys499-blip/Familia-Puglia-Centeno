/* =========================================================
   TURNOS ANUALES - FAMILIA PUGLIA CENTENO
   Seis opciones: libre, noche, tarde, horas extra, cursos y limpiar.
   Los turnos, extras y cursos se guardan por separado.
========================================================= */

var FPC_HOUSEHOLD_ID = "11111111-1111-1111-1111-111111111111";
var FPC_SHIFTS_KEY = "fpc_shifts_annual_2026_v1";

// El cliente principal se crea en index.html después de cargar este módulo.
// Se obtiene de forma diferida para no conectar por error a otro proyecto Supabase.
function getFpcShiftsAuthContext() {
  var bridge = (typeof window !== "undefined" && typeof window.getAuthenticatedAppContext === "function")
    ? window.getAuthenticatedAppContext()
    : null;
  var client = bridge && bridge.supabaseClient ? bridge.supabaseClient
    : ((typeof window !== "undefined" && window.supabaseClient) ? window.supabaseClient : null);
  var userId = bridge && bridge.userId ? bridge.userId : null;
  var householdId = bridge && bridge.householdId ? bridge.householdId : FPC_HOUSEHOLD_ID;
  if (!client || !userId || !householdId) return null;
  return { client: client, userId: userId, householdId: householdId };
}

function getFpcShiftsStorageKey(authContext) {
  return authContext && authContext.userId ? FPC_SHIFTS_KEY + "_" + authContext.userId : null;
}

var SHIFT_YEARS_LIST = ["2026", "2027", "2028", "2029", "2030", "2031", "2032", "2033", "2034", "2035"];
var FPC_TARDE_HOURS = 8.5;
var FPC_NOCHE_HOURS = 9;
var fpcOriginalShiftData = null;

// Capturamos la copia local antes de que el index antiguo la normalice y borre campos.
try {
  var fpcNativeGetItem = Storage.prototype.getItem;
  Storage.prototype.getItem = function(key) {
    var value = fpcNativeGetItem.call(this, key);
    if (key === FPC_SHIFTS_KEY && value) fpcOriginalShiftData = value;
    return value;
  };
} catch (e) {}



/* -------------------- NORMALIZACIÓN -------------------- */

function fpcNumber(value) {
  var n = parseFloat(String(value == null ? "" : value).replace(",", "."));
  return isNaN(n) || !isFinite(n) ? 0 : n;
}

function normalizeShiftEntry(entry) {
  function emptyShift() {
    return { type: "free", label: "LIBRE", hours: 0, shiftHours: 0, extraHours: 0 };
  }

  if (!entry || typeof entry !== "object") return emptyShift();

  var oldType = String(entry.type || "free").toLowerCase();
  var legacyCourse = oldType === "course" || oldType === "curso";
  var legacyExtra = oldType === "extra";
  var isWork = oldType === "work" || oldType === "shift" || oldType === "turno" ||
    oldType === "noche" || oldType === "night" || oldType === "tarde" ||
    oldType === "afternoon";
  var label = String(entry.label || (isWork ? "TURNO" : "LIBRE"));
  if (oldType === "noche" || oldType === "night") label = "NOCHE";
  if (oldType === "tarde" || oldType === "afternoon") label = "TARDE";
  var shiftHours = fpcNumber(entry.shiftHours);

  if (!shiftHours && isWork) {
    if (/noche|night/i.test(label)) shiftHours = FPC_NOCHE_HOURS;
    else if (/tarde|afternoon/i.test(label)) shiftHours = FPC_TARDE_HOURS;
  }

  var extraHours = fpcNumber(entry.extraHours);
  if (!extraHours && legacyExtra) extraHours = fpcNumber(entry.hours);

  var courseTitle = String(entry.courseTitle || "").trim();
  var rawCourseHours = entry.courseHours;
  if (rawCourseHours === undefined || rawCourseHours === null || rawCourseHours === "") {
    rawCourseHours = entry.course_hours;
  }
  if (legacyCourse) {
    if (!courseTitle) {
      var legacyLabel = String(entry.label || "").trim();
      courseTitle = /^(libre|curso|course)$/i.test(legacyLabel) ? "" : legacyLabel;
    }
    if (rawCourseHours === undefined || rawCourseHours === null || rawCourseHours === "") {
      rawCourseHours = entry.hours;
    }
  }

  var parsedCourseHours = Math.max(0, fpcNumber(rawCourseHours));
  if (!courseTitle && parsedCourseHours > 0) courseTitle = "Curso";
  var genericEmptyCourse = /^(curso|course)$/i.test(courseTitle) && parsedCourseHours === 0;
  var hasCourse = !!courseTitle && !genericEmptyCourse;

  // Cada fecha representa una sola categoría. Los registros antiguos podían
  // acumular turno, curso y extras; se conserva el dato principal y se limpia
  // cualquier campo residual para que la tarjeta y sus totales coincidan.
  if (isWork) {
    return {
      type: "work",
      label: label || "TURNO",
      hours: 0,
      shiftHours: shiftHours,
      extraHours: 0
    };
  }

  if (hasCourse) {
    return {
      type: "free",
      label: "LIBRE",
      hours: 0,
      shiftHours: 0,
      extraHours: 0,
      courseTitle: courseTitle,
      courseHours: parsedCourseHours
    };
  }

  if (legacyExtra || extraHours > 0) {
    var cleanExtra = Math.max(0, extraHours);
    return {
      type: "free",
      label: "LIBRE",
      hours: cleanExtra,
      shiftHours: 0,
      extraHours: cleanExtra
    };
  }

  return emptyShift();
}

function extractCourseHoursFromEntry(entry) {
  var normalized = normalizeShiftEntry(entry);
  return normalized.courseHours || 0;
}

function isCourseEntry(entry) {
  return !!normalizeShiftEntry(entry).courseTitle;
}

function getShiftCalendarLabel(entry) {
  var e = normalizeShiftEntry(entry);
  if (e.type === "work") return e.label || "TURNO";
  if (e.courseTitle) return (e.courseHours > 0 ? e.courseHours + "h " : "") + "CURSO";
  if (e.extraHours > 0) return "+" + e.extraHours + "h EXTRA";
  return "LIBRE";
}

// Cambiar el turno conserva las horas extras y el curso.
function setShiftKeepingCourse(dayMap, day, newShift) {
  var isWork = newShift.type === "work";
  dayMap[day] = isWork
    ? {
        type: "work",
        label: newShift.label || "TURNO",
        hours: 0,
        shiftHours: fpcNumber(newShift.shiftHours),
        extraHours: 0
      }
    : {
        type: "free",
        label: "LIBRE",
        hours: 0,
        shiftHours: 0,
        extraHours: 0
      };
}

function fpcSetExtraHours(dayMap, day, hours) {
  var extra = Math.max(0, fpcNumber(hours));
  dayMap[day] = {
    type: "free",
    label: "LIBRE",
    hours: extra,
    shiftHours: 0,
    extraHours: extra
  };
}

function fpcSetCourse(dayMap, day, title, hours) {
  var courseHours = Math.max(0, fpcNumber(hours));
  dayMap[day] = {
    type: "free",
    label: "LIBRE",
    hours: 0,
    shiftHours: 0,
    extraHours: 0,
    courseTitle: title || "Curso",
    courseHours: courseHours
  };
}

/* -------------------- CONSERVAR DATOS DE LOS DÍAS -------------------- */

// El index principal tenía una normalización que descartaba courseTitle/courseHours.
// Esta versión conserva todos los datos del día.
function fpcEnsureYearMonthsPreservingData(store, yearStr) {
  if (!store[yearStr] || typeof store[yearStr] !== "object") {
    store[yearStr] = {};
  }

  var monthList = (typeof MONTHS_INFO !== "undefined" && MONTHS_INFO.length)
    ? MONTHS_INFO
    : Array.from({ length: 12 }, function(_, i) {
        return { key: String(i + 1).padStart(2, "0") };
      });

  monthList.forEach(function(monthInfo) {
    var monthKey = monthInfo.key;
    var total = (typeof getDaysInMonth === "function")
      ? getDaysInMonth(yearStr, monthKey)
      : new Date(parseInt(yearStr, 10), parseInt(monthKey, 10), 0).getDate();

    var oldMap = store[yearStr][monthKey] || {};
    var newMap = {};

    for (var d = 1; d <= total; d++) {
      newMap[d] = normalizeShiftEntry(oldMap[d]);
    }

    store[yearStr][monthKey] = newMap;
  });
}

// Reparamos la función antigua del index después de cargar todos los scripts.
document.addEventListener("DOMContentLoaded", function() {

  // Recuperamos los datos de cursos y extras de la copia local anterior.
  if (fpcOriginalShiftData && typeof shiftsByYear !== "undefined") {
    try {
      var originalStore = JSON.parse(fpcOriginalShiftData);

      Object.keys(originalStore || {}).forEach(function(y) {
        Object.keys(originalStore[y] || {}).forEach(function(m) {
          Object.keys(originalStore[y][m] || {}).forEach(function(d) {
            var oldEntry = originalStore[y][m][d];

            if (!oldEntry || typeof oldEntry !== "object") return;

            var oldNormalized = normalizeShiftEntry(oldEntry);

            if (oldNormalized.courseTitle || oldNormalized.extraHours > 0) {
              if (!shiftsByYear[y]) shiftsByYear[y] = {};
              if (!shiftsByYear[y][m]) shiftsByYear[y][m] = {};

              var currentEntry = normalizeShiftEntry(shiftsByYear[y][m][d]);

              if (oldNormalized.courseTitle) {
                currentEntry.courseTitle = oldNormalized.courseTitle;
                currentEntry.courseHours = oldNormalized.courseHours || 0;
              }

              if (oldNormalized.extraHours > 0) {
                currentEntry.extraHours = oldNormalized.extraHours;
                currentEntry.hours = oldNormalized.extraHours;
              }

              shiftsByYear[y][m][d] = currentEntry;
            }
          });
        });
      });
    } catch (e) {
      console.warn("No se pudieron recuperar algunos datos antiguos del cuadrante:", e);
    }
  }

  if (typeof window.ensureYearMonths === "function") {
    window.ensureYearMonths = function(store, yearStr) {
      fpcEnsureYearMonthsPreservingData(store, String(yearStr));
    };
  }

  if (typeof window.getCurrentMonthMap === "function") {
    window.getCurrentMonthMap = function() {
      fpcEnsureYearMonthsPreservingData(shiftsByYear, String(ACTIVE_YEAR));
      return shiftsByYear[ACTIVE_YEAR][ACTIVE_MONTH];
    };
  }

  // El index principal declara otra versión de saveShiftsState; instalamos la nuestra.
  window.saveShiftsState = saveShiftsState;

  if (typeof shiftsByYear !== "undefined") {
    Object.keys(shiftsByYear).forEach(function(y) {
      fpcEnsureYearMonthsPreservingData(shiftsByYear, y);
    });

    fpcEnsureYearMonthsPreservingData(shiftsByYear, String(ACTIVE_YEAR));

    try {
      var authAtInit = getFpcShiftsAuthContext();
      var cacheKeyAtInit = getFpcShiftsStorageKey(authAtInit);
      if (cacheKeyAtInit) localStorage.setItem(cacheKeyAtInit, JSON.stringify(shiftsByYear));
    } catch (e) {}
  }
});


/* -------------------- ESTADÍSTICAS -------------------- */

function fpcGetMonthStats(yearStr, monthKey) {
  var totalDays = getDaysInMonth(yearStr, monthKey);
  var map = (shiftsByYear[yearStr] && shiftsByYear[yearStr][monthKey]) || {};

  var work = 0;
  var free = 0;
  var extra = 0;
  var shiftHours = 0;
  var customCount = 0;

  for (var d = 1; d <= totalDays; d++) {
    var e = normalizeShiftEntry(map[d]);

    extra += e.extraHours;

    if (e.type === "work") {
      work++;
      shiftHours += e.shiftHours ||
        (/noche/i.test(e.label) ? FPC_NOCHE_HOURS :
        (/tarde/i.test(e.label) ? FPC_TARDE_HOURS : 0));
    } else if (e.extraHours > 0) {
      work++;
    } else {
      free++;
    }

    if (e.type === "work" || e.extraHours > 0 || e.courseTitle) {
      customCount++;
    }
  }

  return {
    totalDays: totalDays,
    work: work,
    free: free,
    extra: extra,
    shiftHours: shiftHours,
    customCount: customCount
  };
}

function fpcGetAnnualStats(yearStr) {
  var total = { work: 0, free: 0, extra: 0, shiftHours: 0 };

  for (var i = 0; i < MONTHS_INFO.length; i++) {
    var s = fpcGetMonthStats(yearStr, MONTHS_INFO[i].key);
    total.work += s.work;
    total.free += s.free;
    total.extra += s.extra;
    total.shiftHours += s.shiftHours;
  }

  return total;
}

function getCourseSummaryForPeriod(yearStr, monthKey) {
  var monthHours = 0;
  var yearHours = 0;
  var yearMap = shiftsByYear && shiftsByYear[yearStr] ? shiftsByYear[yearStr] : {};

  Object.keys(yearMap).forEach(function(mKey) {
    var days = yearMap[mKey] || {};

    Object.keys(days).forEach(function(day) {
      var e = normalizeShiftEntry(days[day]);

      if (e.courseTitle) {
        yearHours += e.courseHours || 0;

        if (String(mKey) === String(monthKey)) {
          monthHours += e.courseHours || 0;
        }
      }
    });
  });

  return {
    monthHours: Math.round(monthHours * 100) / 100,
    yearHours: Math.round(yearHours * 100) / 100
  };
}


/* -------------------- GUARDADO -------------------- */

function saveShiftsState() {
  var auth = getFpcShiftsAuthContext();
  try {
    if (typeof shiftsByYear !== "undefined") {
      Object.keys(shiftsByYear).forEach(function(y) {
        fpcEnsureYearMonthsPreservingData(shiftsByYear, y);
      });

      var cacheKey = getFpcShiftsStorageKey(auth);
      if (cacheKey) localStorage.setItem(cacheKey, JSON.stringify(shiftsByYear));
    }
  } catch (e) {
    console.warn("No se pudo guardar el cuadrante localmente:", e);
  }

  if (typeof refreshUserSummaryCards === "function") {
    refreshUserSummaryCards();
  }

  if (!auth || typeof shiftsByYear === "undefined") return;

  var nowIso = new Date().toISOString();

  auth.client.from("app_records").select("id")
    .eq("household_id", auth.householdId)
    .eq("record_type", "shifts_annual")
    .eq("scope", "personal")
    .eq("user_id", auth.userId)
    .maybeSingle()
    .then(function(existingRes) {
      if (existingRes.error) {
        console.warn("Error consultando turnos:", existingRes.error.message);
        return;
      }

      if (existingRes.data && existingRes.data.id) {
        return auth.client.from("app_records")
          .update({
            data: shiftsByYear,
            scope: "personal",
            user_id: auth.userId,
            updated_at: nowIso
          })
          .eq("id", existingRes.data.id)
          .eq("scope", "personal")
          .eq("user_id", auth.userId)
          .then(function(res) {
            if (res.error) {
              console.warn("No se pudo actualizar en Supabase:", res.error.message);
            }
          });
      }

      return auth.client.from("app_records")
        .insert({
          household_id: auth.householdId,
          user_id: auth.userId,
          record_type: "shifts_annual",
          scope: "personal",
          data: shiftsByYear,
          updated_at: nowIso
        })
        .then(function(res) {
          if (res.error) {
            console.warn("No se pudo insertar en Supabase:", res.error.message);
          }
        });
    })
    .catch(function(err) {
      console.warn("Error de red al guardar turnos:", err);
    });
}


/* -------------------- CALENDARIO -------------------- */

function selectShiftMonth(monthKey) {
  ACTIVE_MONTH = monthKey;

  var meta = getMonthMeta(monthKey);
  shiftStatusMessage = "Viendo " + meta.name + " " + ACTIVE_YEAR + ".";

  renderShiftsCalendarModule(document.getElementById("seccion-dinamica"));
}

function renderShiftsCalendarModule(container) {
  if (!container) return;

  fpcEnsureYearMonthsPreservingData(shiftsByYear, String(ACTIVE_YEAR));

  var monthMeta = getMonthMeta(ACTIVE_MONTH);
  var mStats = fpcGetMonthStats(ACTIVE_YEAR, ACTIVE_MONTH);
  var aStats = fpcGetAnnualStats(ACTIVE_YEAR);
  var cSummary = getCourseSummaryForPeriod(ACTIVE_YEAR, ACTIVE_MONTH);
  var monthMap = shiftsByYear[ACTIVE_YEAR][ACTIVE_MONTH];
  var startOffset = getStartOffsetMondayFirst(ACTIVE_YEAR, ACTIVE_MONTH);
  var yearOptionsHtml = "";

  SHIFT_YEARS_LIST.forEach(function(y) {
    yearOptionsHtml += '<option value="' + y + '"' +
      (String(ACTIVE_YEAR) === y ? " selected" : "") +
      ">" + y + "</option>";
  });

  var html =
    '<div class="calendar-header">' +
      '<h4 style="font-size:1.05rem;font-weight:700;">📅 Cuadrante ' +
        monthMeta.name + " " + ACTIVE_YEAR +
      "</h4>" +
      '<div class="calendar-actions">' +
        '<select id="year-selector" class="mini-select" onchange="changeShiftYear(this.value)">' +
          yearOptionsHtml +
        "</select>" +
        '<button class="btn-secondary" onclick="resetCurrentMonthToFree()">Limpiar mes</button>' +
      "</div>" +
    "</div>" +
    '<div class="month-pills">';

  MONTHS_INFO.forEach(function(m) {
    var st = fpcGetMonthStats(ACTIVE_YEAR, m.key);
    var cls = "month-pill" +
      (m.key === ACTIVE_MONTH ? " active" : "") +
      (st.customCount > 0 ? " has-data" : "");

    html +=
      '<button class="' + cls + '" onclick="selectShiftMonth(\'' +
      m.key + '\')">' + m.short + "</button>";
  });

  html +=
    '</div><div class="stats-grid" style="margin-bottom:0.75rem;">' +

      '<div class="stat-box">' +
        '<div class="stat-title">Horas Extra (' + monthMeta.short + ' / Año)</div>' +
        '<div class="stat-value" style="color:#fbbf24;">+' +
          mStats.extra + 'h / +' + aStats.extra + 'h' +
        "</div>" +
      "</div>" +

      '<div class="stat-box">' +
        '<div class="stat-title">Días Trabajados / Libres</div>' +
        '<div class="stat-value" style="color:#34d399;">' +
          mStats.work + ' T / ' + mStats.free + ' L' +
        "</div>" +
      "</div>" +

      '<div class="stat-box">' +
        '<div class="stat-title">Horas de Turnos (' + monthMeta.short + ' / Año)</div>' +
        '<div class="stat-value" style="color:#c084fc;">' +
          mStats.shiftHours + 'h / ' + aStats.shiftHours + 'h' +
        "</div>" +
      "</div>" +

      '<div class="stat-box">' +
        '<div class="stat-title">Cursos (' + monthMeta.short + ' / Año)</div>' +
        '<div class="stat-value" style="color:#38bdf8;">' +
          cSummary.monthHours + 'h / ' + cSummary.yearHours + 'h' +
        "</div>" +
      "</div>" +

    "</div>" +

    '<div class="calendar-grid">' +
      '<div class="cal-day-name">L</div>' +
      '<div class="cal-day-name">M</div>' +
      '<div class="cal-day-name">X</div>' +
      '<div class="cal-day-name">J</div>' +
      '<div class="cal-day-name">V</div>' +
      '<div class="cal-day-name">S</div>' +
      '<div class="cal-day-name">D</div>';

  for (var b = 0; b < startOffset; b++) {
    html += '<div class="cal-cell" style="background:transparent;border:none;cursor:default;"></div>';
  }

  for (var day = 1; day <= mStats.totalDays; day++) {
    var shift = normalizeShiftEntry(monthMap[day]);
    var cellClass = "cal-cell " + (shift.type === "work" ? "shift-work" : "shift-free");

    if (shift.extraHours > 0) cellClass += " shift-extra";
    if (shift.courseTitle) cellClass += " shift-course";

    var title = [];

    if (shift.courseTitle) {
      title.push(shift.courseTitle + " (" + shift.courseHours + "h)");
    }

    if (shift.type === "work") {
      title.push("Turno: " + shift.shiftHours + "h");
    }

    if (shift.extraHours) {
      title.push("Horas extra: " + shift.extraHours + "h");
    }

    var titleAttr = title.length
      ? ' title="' + title.join(" | ").replace(/"/g, "&quot;") + '"'
      : "";

    html +=
      '<div class="' + cellClass + '"' + titleAttr +
      ' role="button" tabindex="0" aria-label="Editar turno del día ' + day + ' de ' + escapeAttr(monthMeta.name) + '" onclick="editShiftDay(' + day + ')" onkeydown="if(event.keyCode===13||event.keyCode===32){event.preventDefault();editShiftDay(' + day + ')}">' +
        '<div class="cal-day-num">' + day + "</div>" +
        '<div class="cal-tag ' + shift.type + '">' +
          getShiftCalendarLabel(shift) +
        "</div>" +
      "</div>";
  }

  html += "</div>";

  html +=
    '<div class="shift-preview-box">' +
      '<div style="font-size:0.8rem;font-weight:700;">⚡ Relleno rápido por tramo (' +
        monthMeta.name +
      ")</div>" +
      '<div class="shift-status-msg" id="shift-status-msg">' +
        (shiftStatusMessage || "") +
      "</div>" +

      '<div class="quick-range-row">' +
        '<span style="font-size:0.75rem;color:var(--text-muted);">Del</span>' +
        '<input type="number" min="1" max="' + mStats.totalDays +
          '" id="range-from" class="mini-num-input" value="1">' +
        '<span style="font-size:0.75rem;color:var(--text-muted);">al</span>' +
        '<input type="number" min="1" max="' + mStats.totalDays +
          '" id="range-to" class="mini-num-input" value="5">' +

        '<select id="range-shift-type" class="mini-select">' +
          '<option value="work_noche">NOCHE</option>' +
          '<option value="work_tarde">TARDE</option>' +
          '<option value="free">LIBRE</option>' +
        "</select>" +

        '<button class="btn-submit" style="font-size:0.72rem;padding:0.35rem 0.65rem;" onclick="applyRangeShift()">' +
          "Aplicar tramo" +
        "</button>" +
      "</div>" +

      '<textarea id="shift-text-import" class="quick-import-area" rows="2" placeholder="Ejemplo: 1 noche, 2 tarde, 3 libre"></textarea>' +

      '<div style="display:flex;gap:0.4rem;margin-top:0.45rem;">' +
        '<button class="btn-secondary" onclick="applyShiftTextImport()">Aplicar texto a días</button>' +
      "</div>" +
    "</div>";

  container.innerHTML = html;
}

function changeShiftYear(newYear) {
  ACTIVE_YEAR = String(newYear);
  fpcEnsureYearMonthsPreservingData(shiftsByYear, ACTIVE_YEAR);
  shiftStatusMessage = "Año cambiado a " + ACTIVE_YEAR + ".";
  renderShiftsCalendarModule(document.getElementById("seccion-dinamica"));
}


/* -------------------- RELLENO POR TRAMOS -------------------- */

function applyRangeShift() {
  var fromEl = document.getElementById("range-from");
  var toEl = document.getElementById("range-to");
  var typeEl = document.getElementById("range-shift-type");

  if (!fromEl || !toEl || !typeEl) return;

  var maxDay = getDaysInMonth(ACTIVE_YEAR, ACTIVE_MONTH);
  var start = Math.max(1, Math.min(maxDay, parseInt(fromEl.value, 10) || 1));
  var end = Math.max(1, Math.min(maxDay, parseInt(toEl.value, 10) || start));

  if (start > end) {
    var tmp = start;
    start = end;
    end = tmp;
  }

  var mode = typeEl.value;

  var shift = mode === "work_noche"
    ? { type: "work", label: "NOCHE", shiftHours: FPC_NOCHE_HOURS }
    : mode === "work_tarde"
      ? { type: "work", label: "TARDE", shiftHours: FPC_TARDE_HOURS }
      : { type: "free", label: "LIBRE", shiftHours: 0 };

  var map = shiftsByYear[ACTIVE_YEAR][ACTIVE_MONTH];

  for (var d = start; d <= end; d++) {
    setShiftKeepingCourse(map, d, shift);
  }

  saveShiftsState();
  renderShiftsCalendarModule(document.getElementById("seccion-dinamica"));
}


/* -------------------- LIMPIAR MES -------------------- */

function resetCurrentMonthToFree() {
  if (!confirm("¿Quieres limpiar todos los turnos, cursos y horas extras de este mes?")) {
    return;
  }

  var total = getDaysInMonth(ACTIVE_YEAR, ACTIVE_MONTH);
  var map = {};

  for (var d = 1; d <= total; d++) {
    map[d] = {
      type: "free",
      label: "LIBRE",
      hours: 0,
      shiftHours: 0,
      extraHours: 0
    };
  }

  shiftsByYear[ACTIVE_YEAR][ACTIVE_MONTH] = map;

  saveShiftsState();
  renderShiftsCalendarModule(document.getElementById("seccion-dinamica"));
}


/* -------------------- EDITAR UN DÍA: UNA SOLA OPCIÓN -------------------- */

function closeShiftDayEditor() {
  var editor = document.getElementById("shift-day-editor");
  if (!editor) return;
  document.body.style.overflow = editor.getAttribute("data-previous-overflow") || "";
  editor.remove();
}

function updateShiftDayEditorFields() {
  var typeEl = document.getElementById("shift-day-editor-type");
  var extraFields = document.getElementById("shift-day-editor-extra-fields");
  var courseFields = document.getElementById("shift-day-editor-course-fields");
  if (!typeEl) return;
  if (extraFields) extraFields.style.display = typeEl.value === "extra" ? "block" : "none";
  if (courseFields) courseFields.style.display = typeEl.value === "curso" ? "block" : "none";
}

function editShiftDay(day) {
  var yearMap = shiftsByYear[ACTIVE_YEAR];
  if (!yearMap || !yearMap[ACTIVE_MONTH]) {
    alert("No se pudo cargar el cuadrante de Clara. Vuelve a abrir Turnos e inténtalo otra vez.");
    return;
  }

  var map = yearMap[ACTIVE_MONTH];
  var current = normalizeShiftEntry(map[day]);
  var month = getMonthMeta(ACTIVE_MONTH);
  var selectedType = current.type === "work"
    ? (/tarde/i.test(current.label) ? "tarde" : "noche")
    : current.courseTitle ? "curso"
      : current.extraHours > 0 ? "extra" : "free";
  var overlay = document.createElement("div");
  var safeCourseTitle = typeof escapeAttr === "function"
    ? escapeAttr(current.courseTitle || "")
    : String(current.courseTitle || "").replace(/["'<>]/g, "");

  overlay.id = "shift-day-editor";
  overlay.setAttribute("role", "presentation");
  overlay.setAttribute("data-previous-overflow", document.body.style.overflow || "");
  overlay.style.cssText = "position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:1rem;background:rgba(2,6,23,.78);";
  overlay.innerHTML =
    '<div role="dialog" aria-modal="true" aria-labelledby="shift-day-editor-title" style="width:100%;max-width:520px;max-height:90vh;overflow:auto;padding:1rem;border:1px solid var(--border);border-radius:14px;background:var(--bg-card);color:var(--text-main);box-shadow:0 20px 60px rgba(0,0,0,.4);">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-bottom:.75rem;">' +
        '<h3 id="shift-day-editor-title" style="font-size:1rem;margin:0;">Editar día ' + day + ' · ' + month.name + ' ' + ACTIVE_YEAR + '</h3>' +
        '<button type="button" class="btn-secondary" aria-label="Cerrar edición" onclick="closeShiftDayEditor()" style="padding:.35rem .65rem;">✕</button>' +
      '</div>' +
      '<label for="shift-day-editor-type" style="display:block;margin:.65rem 0 .3rem;font-size:.82rem;font-weight:700;">Qué tendrá este día</label>' +
      '<select id="shift-day-editor-type" class="mini-select" onchange="updateShiftDayEditorFields()" style="width:100%;box-sizing:border-box;">' +
        '<option value="free"' + (selectedType === "free" ? " selected" : "") + '>Día libre</option>' +
        '<option value="noche"' + (selectedType === "noche" ? " selected" : "") + '>Turno de noche (21:45–06:45)</option>' +
        '<option value="tarde"' + (selectedType === "tarde" ? " selected" : "") + '>Turno de tarde (14:00–22:30)</option>' +
        '<option value="curso"' + (selectedType === "curso" ? " selected" : "") + '>Curso</option>' +
        '<option value="extra"' + (selectedType === "extra" ? " selected" : "") + '>Horas extra</option>' +
      '</select>' +
      '<div id="shift-day-editor-extra-fields" style="display:' + (selectedType === "extra" ? "block" : "none") + ';">' +
        '<label for="shift-day-editor-extra" style="display:block;margin:.7rem 0 .3rem;font-size:.82rem;font-weight:700;">Horas extra</label>' +
        '<input id="shift-day-editor-extra" class="profile-input" type="number" min="0.25" step="0.25" inputmode="decimal" value="' + (current.extraHours || "") + '" placeholder="Ej. 4" style="width:100%;box-sizing:border-box;">' +
      '</div>' +
      '<div id="shift-day-editor-course-fields" style="display:' + (selectedType === "curso" ? "block" : "none") + ';">' +
        '<label for="shift-day-editor-course-title" style="display:block;margin:.7rem 0 .3rem;font-size:.82rem;font-weight:700;">Nombre del curso</label>' +
        '<input id="shift-day-editor-course-title" class="profile-input" type="text" maxlength="100" value="' + safeCourseTitle + '" placeholder="Nombre del curso" style="width:100%;box-sizing:border-box;">' +
        '<label for="shift-day-editor-course-hours" style="display:block;margin:.7rem 0 .3rem;font-size:.82rem;font-weight:700;">Horas de curso</label>' +
        '<input id="shift-day-editor-course-hours" class="profile-input" type="number" min="0" step="0.25" inputmode="decimal" value="' + (current.courseTitle ? current.courseHours : "") + '" placeholder="Ej. 5" style="width:100%;box-sizing:border-box;">' +
      '</div>' +
      '<div id="shift-day-editor-error" role="alert" style="min-height:1.2rem;margin-top:.45rem;color:#f87171;font-size:.78rem;"></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-top:.55rem;">' +
        '<button type="button" class="btn-secondary" onclick="closeShiftDayEditor()">Cancelar</button>' +
        '<button type="button" class="btn-secondary" style="color:#f87171;" onclick="clearShiftDayFromEditor(' + day + ')">Limpiar día</button>' +
        '<button type="button" class="btn-submit" style="grid-column:1/-1;width:100%;" onclick="saveShiftDayFromEditor(' + day + ')">Guardar cambios</button>' +
      '</div>' +
    '</div>';

  overlay.addEventListener("click", function(event) {
    if (event.target === overlay) closeShiftDayEditor();
  });
  overlay.addEventListener("keydown", function(event) {
    if (event.key === "Escape") closeShiftDayEditor();
  });

  document.body.appendChild(overlay);
  document.body.style.overflow = "hidden";
}

function saveShiftDayFromEditor(day) {
  var map = shiftsByYear[ACTIVE_YEAR] && shiftsByYear[ACTIVE_YEAR][ACTIVE_MONTH];
  if (!map || !map[day]) return;

  var errorBox = document.getElementById("shift-day-editor-error");
  var typeEl = document.getElementById("shift-day-editor-type");
  if (!errorBox || !typeEl) return;

  var updated;
  if (typeEl.value === "noche") {
    updated = {
      type: "work",
      label: "NOCHE",
      hours: 0,
      shiftHours: FPC_NOCHE_HOURS,
      extraHours: 0
    };
  } else if (typeEl.value === "tarde") {
    updated = {
      type: "work",
      label: "TARDE",
      hours: 0,
      shiftHours: FPC_TARDE_HOURS,
      extraHours: 0
    };
  } else if (typeEl.value === "curso") {
    var courseTitleEl = document.getElementById("shift-day-editor-course-title");
    var courseHoursEl = document.getElementById("shift-day-editor-course-hours");
    var courseTitle = courseTitleEl ? String(courseTitleEl.value || "").trim() : "";
    var courseHoursRaw = courseHoursEl ? String(courseHoursEl.value || "").trim() : "";
    var courseHours = courseHoursRaw ? Number(courseHoursRaw.replace(",", ".")) : NaN;
    if (!courseTitle) {
      errorBox.textContent = "Escribe el nombre del curso.";
      return;
    }
    if (!courseHoursRaw || !isFinite(courseHours) || courseHours < 0) {
      errorBox.textContent = "Indica cuántas horas duró el curso.";
      return;
    }
    updated = {
      type: "free",
      label: "LIBRE",
      hours: 0,
      shiftHours: 0,
      extraHours: 0,
      courseTitle: courseTitle,
      courseHours: courseHours
    };
  } else if (typeEl.value === "extra") {
    var extraEl = document.getElementById("shift-day-editor-extra");
    var extraRaw = extraEl ? String(extraEl.value || "").trim() : "";
    var extraHours = extraRaw ? Number(extraRaw.replace(",", ".")) : NaN;
    if (!extraRaw || !isFinite(extraHours) || extraHours <= 0) {
      errorBox.textContent = "Indica una cantidad de horas extra mayor que 0.";
      return;
    }
    updated = {
      type: "free",
      label: "LIBRE",
      hours: extraHours,
      shiftHours: 0,
      extraHours: extraHours
    };
  } else {
    updated = {
      type: "free",
      label: "LIBRE",
      hours: 0,
      shiftHours: 0,
      extraHours: 0
    };
  }

  map[day] = updated;
  shiftStatusMessage = typeEl.value === "noche" || typeEl.value === "tarde"
    ? "Turno guardado para el día " + day + "."
    : typeEl.value === "curso"
      ? "Curso guardado para el día " + day + "."
      : typeEl.value === "extra"
        ? "Horas extra guardadas para el día " + day + "."
        : "Día " + day + " marcado como libre.";

  saveShiftsState();
  closeShiftDayEditor();
  renderShiftsCalendarModule(document.getElementById("seccion-dinamica"));
}

function clearShiftDayFromEditor(day) {
  var map = shiftsByYear[ACTIVE_YEAR] && shiftsByYear[ACTIVE_YEAR][ACTIVE_MONTH];
  if (!map || !map[day]) return;

  map[day] = {
    type: "free",
    label: "LIBRE",
    hours: 0,
    shiftHours: 0,
    extraHours: 0
  };
  shiftStatusMessage = "Día " + day + " limpiado.";
  saveShiftsState();
  closeShiftDayEditor();
  renderShiftsCalendarModule(document.getElementById("seccion-dinamica"));
}

/* -------------------- IMPORTACIÓN RÁPIDA -------------------- */

function parseAndApplyShiftText(rawText) {
  if (!rawText || !rawText.trim()) return 0;

  var maxDay = getDaysInMonth(ACTIVE_YEAR, ACTIVE_MONTH);
  var map = shiftsByYear[ACTIVE_YEAR][ACTIVE_MONTH];
  var parts = rawText.split(/[,;\n]+/);
  var applied = 0;

  parts.forEach(function(part) {
    var chunk = part.trim().toLowerCase();
    var match = chunk.match(/\b([1-9]|[12][0-9]|3[01])\b/);

    if (!match) return;

    var day = parseInt(match[1], 10);

    if (day < 1 || day > maxDay) return;

    if (/\bn\b|noche/.test(chunk)) {
      setShiftKeepingCourse(map, day, {
        type: "work",
        label: "NOCHE",
        shiftHours: FPC_NOCHE_HOURS
      });
    }

    else if (/\bt\b|tarde/.test(chunk)) {
      setShiftKeepingCourse(map, day, {
        type: "work",
        label: "TARDE",
        shiftHours: FPC_TARDE_HOURS
      });
    }

    else if (/\bl\b|libre|descanso|pedido/.test(chunk)) {
      setShiftKeepingCourse(map, day, {
        type: "free",
        label: "LIBRE",
        shiftHours: 0
      });
    }

    else {
      return;
    }

    applied++;
  });

  return applied;
}

function applyShiftTextImport() {
  var box = document.getElementById("shift-text-import");

  if (!box) return;

  var count = parseAndApplyShiftText(box.value);

  if (count > 0) {
    shiftStatusMessage = count + " día(s) actualizados.";
    saveShiftsState();
    renderShiftsCalendarModule(document.getElementById("seccion-dinamica"));
  } else {
    alert("No se reconocieron días. Usa formatos como: 1 noche, 2 tarde, 3 libre.");
  }
}