var FPC_SUPABASE_URL = "https://wxcybaqtqsnvgnmrnjqz.supabase.co";
var FPC_SUPABASE_KEY = "sb_publishable_DZ-59H1u7lI1oTAYEH2gOA_7i-mdyi4";
var FPC_HOUSEHOLD_ID = "11111111-1111-1111-1111-111111111111";
var FPC_SHIFTS_KEY = "fpc_shifts_annual_2026_v1";

var fpcShiftsDb = (typeof supabaseClient !== "undefined" && supabaseClient)
  ? supabaseClient
  : ((window.supabase && window.supabase.createClient)
      ? window.supabase.createClient(FPC_SUPABASE_URL, FPC_SUPABASE_KEY)
      : null);

function saveShiftsState() {
  try {
    if (typeof shiftsByYear !== "undefined") {
      localStorage.setItem(FPC_SHIFTS_KEY, JSON.stringify(shiftsByYear));
    }
  } catch (e) {}

  if (typeof refreshUserSummaryCards === "function") {
    refreshUserSummaryCards();
  }

  if (!fpcShiftsDb || typeof shiftsByYear === "undefined") return;

  var nowIso = new Date().toISOString();

  fpcShiftsDb
    .from("app_records")
    .select("id")
    .eq("household_id", FPC_HOUSEHOLD_ID)
    .eq("record_type", "shifts_annual")
    .maybeSingle()
    .then(function(existingRes) {
      if (existingRes.error) {
        console.warn("Error consultando turnos:", existingRes.error.message);
        return;
      }

      if (existingRes.data && existingRes.data.id) {
        return fpcShiftsDb
          .from("app_records")
          .update({
            data: shiftsByYear,
            scope: "shared",
            updated_at: nowIso
          })
          .eq("id", existingRes.data.id)
          .then(function(updRes) {
            if (updRes.error) {
              console.warn("No se pudo actualizar en Supabase:", updRes.error.message);
            } else {
              console.log("Turnos actualizados en la nube");
            }
          });
      }

      return fpcShiftsDb
        .from("app_records")
        .insert({
          household_id: FPC_HOUSEHOLD_ID,
          record_type: "shifts_annual",
          scope: "shared",
          data: shiftsByYear,
          updated_at: nowIso
        })
        .then(function(insRes) {
          if (insRes.error) {
            console.warn("No se pudo insertar en Supabase:", insRes.error.message);
          } else {
            console.log("Turnos guardados en la nube");
          }
        });
    })
    .catch(function(err) {
      console.warn("Error de red al guardar turnos:", err);
    });
}

/* SHIFTS CALENDAR MODULE */
function selectShiftMonth(monthKey) {
  ACTIVE_MONTH = monthKey;
  var meta = getMonthMeta(monthKey);
  shiftStatusMessage = "Viendo " + meta.name + " " + ACTIVE_YEAR + ".";
  renderShiftsCalendarModule(document.getElementById('seccion-dinamica'));
}

function renderShiftsCalendarModule(container) {
  var monthMeta = getMonthMeta(ACTIVE_MONTH);
  var mStats = getMonthStats(ACTIVE_YEAR, ACTIVE_MONTH);
  var aStats = getAnnualStats(ACTIVE_YEAR);
  var monthMap = getCurrentMonthMap();
  var startOffset = getStartOffsetMondayFirst(ACTIVE_YEAR, ACTIVE_MONTH);

  var html = '' +
    '<div class="calendar-header">' +
      '<h4 style="font-size:1.05rem; font-weight:700;">📅 Cuadrante ' + monthMeta.name + ' ' + ACTIVE_YEAR + '</h4>' +
      '<div class="calendar-actions">' +
        '<select id="year-selector" class="mini-select" onchange="changeShiftYear(this.value)">' +
          '<option value="2026"' + (ACTIVE_YEAR === "2026" ? " selected" : "") + '>2026</option>' +
          '<option value="2027"' + (ACTIVE_YEAR === "2027" ? " selected" : "") + '>2027</option>' +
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
    html += '<button class="' + cls + '" onclick="selectShiftMonth(\'' + mInfo.key + '\')">' + mInfo.short + '</button>';
  }

  html += '</div>' +

    '<div class="stats-grid" style="margin-bottom:0.75rem;">' +
      '<div class="stat-box"><div class="stat-title">Horas Extra (' + monthMeta.short + ' / Año)</div><div class="stat-value" style="color:#fbbf24;">+' + mStats.extra + 'h / +' + aStats.extra + 'h</div></div>' +
      '<div class="stat-box"><div class="stat-title">Días Trabajados / Libres</div><div class="stat-value" style="color:#34d399;">' + mStats.work + ' T / ' + mStats.free + ' L</div></div>' +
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

    html += '<div class="' + cellClass + '" onclick="editShiftDay(' + day + ')">' +
              '<div class="cal-day-num">' + day + '</div>' +
              '<div class="cal-tag ' + shift.type + '">' + shift.label + '</div>' +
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
  ACTIVE_YEAR = newYear;
  ensureYearMonths(shiftsByYear, ACTIVE_YEAR);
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
  if (startDay > endDay) { var tmp = startDay; startDay = endDay; endDay = tmp; }

  var mode = typeEl.value;
  var newShift = { type: 'free', label: 'LIBRE', hours: 0 };
  if (mode === 'work_noche') newShift = { type: 'work', label: 'NOCHE', hours: 0 };
  else if (mode === 'work_tarde') newShift = { type: 'work', label: 'TARDE', hours: 0 };
  else if (mode === 'work_manana') newShift = { type: 'work', label: 'MAÑANA', hours: 0 };

  var monthMap = getCurrentMonthMap();
  for (var d = startDay; d <= endDay; d++) {
    monthMap[d] = { type: newShift.type, label: newShift.label, hours: newShift.hours };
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
  var current = monthMap[day] ? monthMap[day].label : 'LIBRE';
  var choice = prompt(
    "Día " + day + " de " + meta.name + " " + ACTIVE_YEAR + " (Actual: " + current + ")\n\n" +
    "1. Marcar como LIBRE / Día Pedido\n" +
    "2. Marcar como Turno NOCHE\n" +
    "3. Marcar como Turno TARDE\n" +
    "4. Registrar HORAS EXTRA\n" +
    "5. Limpiar día", "2"
  );

  if (choice === "1") monthMap[day] = { type: 'free', label: 'LIBRE', hours: 0 };
  else if (choice === "2") monthMap[day] = { type: 'work', label: 'NOCHE', hours: 0 };
  else if (choice === "3") monthMap[day] = { type: 'work', label: 'TARDE', hours: 0 };
  else if (choice === "4") {
    var hrs = prompt("¿Cuántas horas extras ha realizado Clara el día " + day + "?", "2");
    if (hrs && !isNaN(hrs)) monthMap[day] = { type: 'extra', label: '+' + hrs + 'h EXTRA', hours: parseFloat(hrs) };
  } else if (choice === "5") monthMap[day] = { type: 'free', label: 'LIBRE', hours: 0 };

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

    var extraMatch = chunk.match(/\+\s*(\d+(?:[.,]\d+)?)\s*h?/i) || chunk.match(/(\d+(?:[.,]\d+)?)\s*h\s*extra/i);
    if (extraMatch) {
      var hrs = parseFloat(extraMatch[1].replace(',', '.'));
      monthMap[dayNum] = { type: 'extra', label: '+' + hrs + 'h EXTRA', hours: hrs };
      applied++;
      continue;
    }

    if (/\bn\b|\bnoche\b/.test(chunk)) {
      monthMap[dayNum] = { type: 'work', label: 'NOCHE', hours: 0 };
      applied++;
    } else if (/\bt\b|\btarde\b/.test(chunk)) {
      monthMap[dayNum] = { type: 'work', label: 'TARDE', hours: 0 };
      applied++;
    } else if (/\bm\b|\bmañana\b|\bmanana\b/.test(chunk)) {
      monthMap[dayNum] = { type: 'work', label: 'MAÑANA', hours: 0 };
      applied++;
    } else if (/\bl\b|\blib\b|\b libre\b|\bpedido\b|\bdescanso\b/.test(chunk)) {
      monthMap[dayNum] = { type: 'free', label: 'LIBRE', hours: 0 };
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