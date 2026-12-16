var FPC_HOUSEHOLD_ID = "11111111-1111-1111-1111-111111111111";
var FPC_SHIFTS_KEY = "fpc_shifts_annual_2026_v1";

var SHIFT_YEARS_LIST = [
  "2026", "2027", "2028", "2029", "2030",
  "2031", "2032", "2033", "2034", "2035"
];

// Se usa exclusivamente el cliente compartido de la app; nunca se crea
// un segundo cliente con otra URL o identidad.
var fpcShiftsDb = null;

function getFpcShiftsAuthContext() {
  var bridge = (typeof window !== "undefined" && typeof window.getAuthenticatedAppContext === "function")
    ? window.getAuthenticatedAppContext() : null;
  var client = (bridge && bridge.supabaseClient) || (typeof window !== "undefined" ? window.supabaseClient : null);
  var userId = (bridge && bridge.userId) || (typeof window !== "undefined" ? window.authenticatedAppUserId : null);
  var householdId = (bridge && bridge.householdId) || (typeof window !== "undefined" ? window.HOUSEHOLD_ID : null) || FPC_HOUSEHOLD_ID;
  if (!client || !userId || !householdId) return null;
  return { client: client, userId: userId, householdId: householdId };
}

function saveShiftsState() {
  try {
    if (typeof shiftsByYear !== "undefined") {
      Object.keys(shiftsByYear).forEach(function(y) {
        fpcEnsureYearMonthsPreservingData(shiftsByYear, y);
      });
      localStorage.setItem(FPC_SHIFTS_KEY, JSON.stringify(shiftsByYear));
    }
  } catch (e) {
    console.warn("No se pudo guardar el cuadrante localmente:", e);
  }

  if (typeof refreshUserSummaryCards === "function") refreshUserSummaryCards();

  var auth = getFpcShiftsAuthContext();
  if (!auth || typeof shiftsByYear === "undefined") return;

  var nowIso = new Date().toISOString();
  auth.client.from("app_records")
    .select("id")
    .eq("household_id", auth.householdId)
    .eq("record_type", "shifts_annual")
    .order("updated_at", { ascending: false })
    .limit(1)
    .then(function(existingRes) {
      if (existingRes.error) {
        console.warn("Error consultando turnos:", existingRes.error.message);
        return;
      }

      var existing = Array.isArray(existingRes.data) && existingRes.data.length ? existingRes.data[0] : null;
      if (existing && existing.id) {
        return auth.client.from("app_records")
          .update({
            data: shiftsByYear,
            scope: "shared",
            user_id: auth.userId,
            updated_at: nowIso
          })
          .eq("id", existing.id)
          .then(function(res) {
            if (res && res.error) console.warn("No se pudo actualizar turnos:", res.error.message);
          });
      }

      return auth.client.from("app_records")
        .insert({
          household_id: auth.householdId,
          user_id: auth.userId,
          record_type: "shifts_annual",
          scope: "shared",
          data: shiftsByYear,
          updated_at: nowIso
        })
        .then(function(res) {
          if (res && res.error) console.warn("No se pudo guardar turnos:", res.error.message);
        });
    })
    .catch(function(err) {
      console.warn("Error de red al guardar turnos:", err);
    });
}
function extractCourseHoursFromEntry(entry) {
  if (!entry) return 0;
  var candidates = [entry.courseHours, entry.course_hours, entry.hours];

  for (var i = 0; i < candidates.length; i++) {
    if (candidates[i] !== undefined && candidates[i] !== null && candidates[i] !== "") {
      var num = parseFloat(String(candidates[i]).replace(",", "."));
      if (!isNaN(num) && num > 0) return num;
    }
  }

  if (entry.label) {
    var m = String(entry.label).match(/(\d+(?:[.,]\d+)?)\s*h/i);
    if (m) {
      var parsedLabelHrs = parseFloat(m[1].replace(",", "."));
      if (!isNaN(parsedLabelHrs) && parsedLabelHrs > 0) return parsedLabelHrs;
    }
  }

  return 0;
}

function isCourseEntry(entry) {
  if (!entry) return false;
  var t = String(entry.type || "").toLowerCase();
  if (t === "course" || t === "curso") return true;
  if (entry.courseTitle || entry.courseHours || entry.course_hours) return true;
  if (entry.label && /curso/i.test(String(entry.label))) return true;
  return false;
}

// Muestra el turno y el curso juntos.
function getShiftCalendarLabel(entry) {
  if (!entry) return "LIBRE";

  var baseLabel = entry.label || (entry.type === "free" ? "LIBRE" : "");
  var courseLabel = "";

  if (entry.courseTitle || entry.courseHours !== undefined || entry.course_hours !== undefined) {
    var courseHours = extractCourseHoursFromEntry(entry);
    courseLabel = (courseHours ? courseHours + "h " : "") + "CURSO";
  } else if (String(entry.type || "").toLowerCase() === "course") {
    courseLabel = entry.label || "CURSO";
  }

  if (courseLabel && baseLabel && !/curso/i.test(baseLabel)) {
    return baseLabel + " · " + courseLabel;
  }

  return courseLabel || baseLabel || "LIBRE";
}

// Cambia el turno sin borrar el curso.
function setShiftKeepingCourse(dayMap, day, newShift) {
  var previous = dayMap[day] || { type: "free", label: "LIBRE", hours: 0 };

  var updated = {
    type: newShift.type,
    label: newShift.label,
    hours: newShift.hours || 0
  };

  if (previous.courseTitle || previous.courseHours !== undefined || previous.course_hours !== undefined) {
    updated.courseTitle = previous.courseTitle || "Curso";
    updated.courseHours = extractCourseHoursFromEntry(previous);
  }

  dayMap[day] = updated;
}

function getCourseSummaryForPeriod(yearStr, monthKey) {
  var monthHours = 0;
  var yearHours = 0;

  if (typeof shiftsByYear === "undefined" || !shiftsByYear || !shiftsByYear[yearStr]) {
    return { monthHours: 0, yearHours: 0 };
  }

  var yr = shiftsByYear[yearStr];

  for (var mKey in yr) {
    if (!Object.prototype.hasOwnProperty.call(yr, mKey)) continue;

    var daysMap = yr[mKey];

    for (var dKey in daysMap) {
      if (!Object.prototype.hasOwnProperty.call(daysMap, dKey)) continue;

      var entry = daysMap[dKey];

      if (isCourseEntry(entry)) {
        var hrs = extractCourseHoursFromEntry(entry);
        yearHours += hrs;

        if (monthKey && String(mKey).toLowerCase() === String(monthKey).toLowerCase()) {
          monthHours += hrs;
        }
      }
    }
  }

  return {
    monthHours: Math.round(monthHours * 100) / 100,
    yearHours: Math.round(yearHours * 100) / 100
  };
}

/* SHIFTS CALENDAR MODULE */

function selectShiftMonth(monthKey) {
  ACTIVE_MONTH = monthKey;
  var meta = getMonthMeta(monthKey);
  shiftStatusMessage = "Viendo " + meta.name + " " + ACTIVE_YEAR + ".";
  renderShiftsCalendarModule(document.getElementById('seccion-dinamica'));
}

function renderShiftsCalendarModule(container) {
  if (typeof ensureYearMonths === "function" && typeof shiftsByYear !== "undefined") {
    ensureYearMonths(shiftsByYear, ACTIVE_YEAR);
  }

  var monthMeta = getMonthMeta(ACTIVE_MONTH);
  var mStats = getMonthStats(ACTIVE_YEAR, ACTIVE_MONTH);
  var aStats = getAnnualStats(ACTIVE_YEAR);
  var cSummary = getCourseSummaryForPeriod(ACTIVE_YEAR, ACTIVE_MONTH);
  var monthMap = getCurrentMonthMap();
  var startOffset = getStartOffsetMondayFirst(ACTIVE_YEAR, ACTIVE_MONTH);

  var yearOptionsHtml = "";

  for (var yIdx = 0; yIdx < SHIFT_YEARS_LIST.length; yIdx++) {
    var yrVal = SHIFT_YEARS_LIST[yIdx];

    yearOptionsHtml += '<option value="' + yrVal + '"' +
      (String(ACTIVE_YEAR) === yrVal ? " selected" : "") +
      '>' + yrVal + '</option>';
  }

  var html = '' +
    '<div class="calendar-header">' +
      '<h4 style="font-size:1.05rem; font-weight:700;">📅 Cuadrante ' + monthMeta.name + ' ' + ACTIVE_YEAR + '</h4>' +
      '<div class="calendar-actions">' +
        '<select id="year-selector" class="mini-select" onchange="changeShiftYear(this.value)">' +
          yearOptionsHtml +
        '</select>' +
        '<button class="btn-secondary" onclick="resetCurrentMonthToFree()">Limpiar mes</button>' +
      '</div>' +
    '</div>' +

    '<div class="month-pills">';

  for (var i = 0; i < MONTHS_INFO.length; i++) {
    var mInfo = MONTHS_INFO[i];
    var st = getMonthStats(ACTIVE_YEAR, mInfo.key);
    var cls = 'month-pill';

    if (mInfo.key === ACTIVE_MONTH) cls += ' active';
    if (st.customCount > 0) cls += ' has-data';

    html += '<button class="' + cls + '" onclick="selectShiftMonth(\'' + mInfo.key + '\')">' +
      mInfo.short + '</button>';
  }

  html += '</div>' +

    '<div class="stats-grid" style="margin-bottom:0.75rem;">' +
      '<div class="stat-box"><div class="stat-title">Horas Extra (' + monthMeta.short + ' / Año)</div><div class="stat-value" style="color:#fbbf24;">+' + mStats.extra + 'h / +' + aStats.extra + 'h</div></div>' +
      '<div class="stat-box"><div class="stat-title">Días Trabajados / Libres</div><div class="stat-value" style="color:#34d399;">' + mStats.work + ' T / ' + mStats.free + ' L</div></div>' +
      '<div class="stat-box"><div class="stat-title">Cursos (' + monthMeta.short + ' / Año)</div><div class="stat-value" style="color:#38bdf8;">' + cSummary.monthHours + 'h / ' + cSummary.yearHours + 'h</div></div>' +
    '</div>' +

    '<div class="calendar-grid">' +
      '<div class="cal-day-name">L</div><div class="cal-day-name">M</div><div class="cal-day-name">X</div><div class="cal-day-name">J</div><div class="cal-day-name">V</div><div class="cal-day-name">S</div><div class="cal-day-name">D</div>';

  for (var b = 0; b < startOffset; b++) {
    html += '<div class="cal-cell" style="background:transparent; border:none; cursor:default;"></div>';
  }

  for (var day = 1; day <= mStats.totalDays; day++) {
    var shift = monthMap[day] || { type: 'free', label: 'LIBRE', hours: 0 };
    var cellClass = 'cal-cell ';

    if (shift.type === 'work') cellClass += 'shift-work';
    else if (shift.type === 'free') cellClass += 'shift-free';
    else if (shift.type === 'extra') cellClass += 'shift-extra';
    else if (isCourseEntry(shift)) cellClass += 'shift-course';

    var titleAttr = shift.courseTitle
      ? ' title="' + shift.courseTitle.replace(/"/g, '&quot;') +
        ' (' + extractCourseHoursFromEntry(shift) + 'h)"'
      : '';

    html += '<div class="' + cellClass + '"' + titleAttr +
      ' onclick="editShiftDay(' + day + ')">' +
        '<div class="cal-day-num">' + day + '</div>' +
        '<div class="cal-tag ' + shift.type + '">' +
          getShiftCalendarLabel(shift) +
        '</div>' +
      '</div>';
  }

  html += '</div>';

  html += '<div class="shift-preview-box">' +
    '<div style="font-size:0.8rem; font-weight:700;">⚡ Relleno rápido por tramo o lista de días (' + monthMeta.name + ')</div>' +
    '<div class="shift-status-msg" id="shift-status-msg">' + shiftStatusMessage + '</div>' +
    '<div class="quick-range-row">' +
      '<span style="font-size:0.75rem; color:var(--text-muted);">Del</span>' +
      '<input type="number" min="1" max="' + mStats.totalDays + '" id="range-from" class="mini-num-input" value="1">' +
      '<span style="font-size:0.75rem; color:var(--text-muted);">al</span>' +
      '<input type="number" min="1" max="' + mStats.totalDays + '" id="range-to" class="mini-num-input" value="5">' +
      '<select id="range-shift-type" class="mini-select">' +
        '<option value="work_noche">NOCHE</option>' +
        '<option value="work_tarde">TARDE</option>' +
        '<option value="work_manana">MAÑANA</option>' +
        '<option value="free">LIBRE</option>' +
      '</select>' +
      '<button class="btn-submit" style="font-size:0.72rem; padding:0.35rem 0.65rem;" onclick="applyRangeShift()">Aplicar tramo</button>' +
    '</div>' +
    '<textarea id="shift-text-import" class="quick-import-area" rows="2" placeholder="O escribe días: 1 noche, 2 tarde, 3 libre, 4 +2h..."></textarea>' +
    '<div style="display:flex; gap:0.4rem; margin-top:0.45rem;">' +
      '<button class="btn-secondary" onclick="applyShiftTextImport()">Aplicar texto a días</button>' +
    '</div>' +
  '</div>';

  container.innerHTML = html;
}

function changeShiftYear(newYear) {
  ACTIVE_YEAR = String(newYear);

  if (typeof ensureYearMonths === "function" && typeof shiftsByYear !== "undefined") {
    ensureYearMonths(shiftsByYear, ACTIVE_YEAR);
  }

  shiftStatusMessage = "Año cambiado a " + ACTIVE_YEAR + ".";
  renderShiftsCalendarModule(document.getElementById('seccion-dinamica'));
}

function applyRangeShift() {
  var fromEl = document.getElementById('range-from');
  var toEl = document.getElementById('range-to');
  var typeEl = document.getElementById('range-shift-type');

  if (!fromEl || !toEl || !typeEl) return;

  var maxDay = getDaysInMonth(ACTIVE_YEAR, ACTIVE_MONTH);
  var startDay = Math.max(1, Math.min(maxDay, parseInt(fromEl.value, 10) || 1));
  var endDay = Math.max(1, Math.min(maxDay, parseInt(toEl.value, 10) || startDay));

  if (startDay > endDay) {
    var tmp = startDay;
    startDay = endDay;
    endDay = tmp;
  }

  var mode = typeEl.value;
  var newShift = { type: 'free', label: 'LIBRE', hours: 0 };

  if (mode === 'work_noche') newShift = { type: 'work', label: 'NOCHE', hours: 0 };
  else if (mode === 'work_tarde') newShift = { type: 'work', label: 'TARDE', hours: 0 };
  else if (mode === 'work_manana') newShift = { type: 'work', label: 'MAÑANA', hours: 0 };

  var monthMap = getCurrentMonthMap();

  for (var d = startDay; d <= endDay; d++) {
    setShiftKeepingCourse(monthMap, d, newShift);
  }

  saveShiftsState();
  renderShiftsCalendarModule(document.getElementById('seccion-dinamica'));
}

function resetCurrentMonthToFree() {
  shiftsByYear[ACTIVE_YEAR][ACTIVE_MONTH] = createMonthShifts(ACTIVE_YEAR, ACTIVE_MONTH);
  saveShiftsState();
  renderShiftsCalendarModule(document.getElementById('seccion-dinamica'));
}

function editShiftDay(day) {
  var monthMap = getCurrentMonthMap();
  var meta = getMonthMeta(ACTIVE_MONTH);
  var currentObj = monthMap[day] || { type: 'free', label: 'LIBRE', hours: 0 };
  var current = getShiftCalendarLabel(currentObj);

  var extraInfo = isCourseEntry(currentObj)
    ? "\nCurso actual: " + (currentObj.courseTitle || "Curso") +
      " (" + extractCourseHoursFromEntry(currentObj) + "h)"
    : "";

  var choice = prompt(
    "Día " + day + " de " + meta.name + " " + ACTIVE_YEAR +
    " (Actual: " + current + ")" + extraInfo + "\n\n" +
    "1. Marcar como LIBRE / Día Pedido (conservar curso)\n" +
    "2. Marcar como Turno NOCHE (conservar curso)\n" +
    "3. Marcar como Turno TARDE (conservar curso)\n" +
    "4. Registrar HORAS EXTRA (conservar curso)\n" +
    "5. Limpiar TODO el día\n" +
    "6. Añadir o modificar CURSO (sin borrar el turno)\n" +
    "7. Quitar solo el CURSO (conservar el turno)", "2"
  );

  if (choice === "1") {
    setShiftKeepingCourse(monthMap, day, { type: 'free', label: 'LIBRE', hours: 0 });

  } else if (choice === "2") {
    setShiftKeepingCourse(monthMap, day, { type: 'work', label: 'NOCHE', hours: 0 });

  } else if (choice === "3") {
    setShiftKeepingCourse(monthMap, day, { type: 'work', label: 'TARDE', hours: 0 });

  } else if (choice === "4") {
    var hrs = prompt("¿Cuántas horas extras ha realizado Clara el día " + day + "?", "2");

    if (hrs !== null && hrs.trim() !== "" && !isNaN(hrs)) {
      setShiftKeepingCourse(monthMap, day, {
        type: 'extra',
        label: '+' + hrs + 'h EXTRA',
        hours: parseFloat(hrs)
      });
    }

  } else if (choice === "5") {
    monthMap[day] = { type: 'free', label: 'LIBRE', hours: 0 };

  } else if (choice === "6") {
    var cName = prompt("Nombre o tema del curso (opcional):", currentObj.courseTitle || "Curso");
    if (cName === null) return;

    var existingHrs = extractCourseHoursFromEntry(currentObj);
    var cHrsRaw = prompt(
      "¿Cuántas horas de curso ha realizado Clara el día " + day + "?",
      existingHrs ? String(existingHrs) : "4"
    );

    if (cHrsRaw === null) return;

    var cHrs = parseFloat(String(cHrsRaw).replace(",", "."));

    if (!isNaN(cHrs) && cHrs >= 0) {
      var baseShift = currentObj;

      if (String(baseShift.type || "").toLowerCase() === "course") {
        baseShift = { type: "free", label: "LIBRE", hours: 0 };
      }

      monthMap[day] = {
        type: baseShift.type || "free",
        label: baseShift.label || "LIBRE",
        hours: baseShift.hours || 0,
        courseHours: cHrs,
        courseTitle: cName.trim() || "Curso"
      };

      shiftStatusMessage = "Curso '" + (cName.trim() || "Curso") +
        "' (" + cHrs + "h) añadido al día " + day +
        ", conservando el turno.";
    }

  } else if (choice === "7") {
    var existingShift = currentObj;

    if (String(existingShift.type || "").toLowerCase() === "course") {
      monthMap[day] = { type: "free", label: "LIBRE", hours: 0 };
    } else {
      monthMap[day] = {
        type: existingShift.type || "free",
        label: existingShift.label || "LIBRE",
        hours: existingShift.hours || 0
      };
    }

    shiftStatusMessage = "Curso eliminado. El turno del día se ha conservado.";
  }

  saveShiftsState();
  renderShiftsCalendarModule(document.getElementById('seccion-dinamica'));
}

function parseAndApplyShiftText(rawText) {
  if (!rawText || !rawText.trim()) return 0;

  var maxDay = getDaysInMonth(ACTIVE_YEAR, ACTIVE_MONTH);
  var monthMap = getCurrentMonthMap();
  var applied = 0;
  var parts = rawText.split(/[,;\n]+/);

  for (var i = 0; i < parts.length; i++) {
    var chunk = parts[i].trim().toLowerCase();
    if (!chunk) continue;

    var dayMatch = chunk.match(/\b([1-9]|[12][0-9]|3[01])\b/);
    if (!dayMatch) continue;

    var dayNum = parseInt(dayMatch[1], 10);
    if (dayNum < 1 || dayNum > maxDay) continue;

    var extraMatch = chunk.match(/\+\s*(\d+(?:[.,]\d+)?)\s*h?/i) ||
      chunk.match(/(\d+(?:[.,]\d+)?)\s*h\s*extra/i);

    if (extraMatch) {
      var hrs = parseFloat(extraMatch[1].replace(',', '.'));

      setShiftKeepingCourse(monthMap, dayNum, {
        type: 'extra',
        label: '+' + hrs + 'h EXTRA',
        hours: hrs
      });

      applied++;
      continue;
    }

    if (/\bn\b|\bnoche\b/.test(chunk)) {
      setShiftKeepingCourse(monthMap, dayNum, { type: 'work', label: 'NOCHE', hours: 0 });
      applied++;

    } else if (/\bt\b|\btarde\b/.test(chunk)) {
      setShiftKeepingCourse(monthMap, dayNum, { type: 'work', label: 'TARDE', hours: 0 });
      applied++;

    } else if (/\bm\b|\bmañana\b|\bmanana\b/.test(chunk)) {
      setShiftKeepingCourse(monthMap, dayNum, { type: 'work', label: 'MAÑANA', hours: 0 });
      applied++;

    } else if (/\bl\b|\blib\b|\b libre\b|\bpedido\b|\bdescanso\b/.test(chunk)) {
      setShiftKeepingCourse(monthMap, dayNum, { type: 'free', label: 'LIBRE', hours: 0 });
      applied++;
    }
  }

  return applied;
}

function applyShiftTextImport() {
  var box = document.getElementById('shift-text-import');
  if (!box) return;

  var count = parseAndApplyShiftText(box.value);

  if (count > 0) {
    saveShiftsState();
    renderShiftsCalendarModule(document.getElementById('seccion-dinamica'));
  }
}