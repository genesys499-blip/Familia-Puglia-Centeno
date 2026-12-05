/* HOUSE BATTLE MODULE */
var BATTLE_ZONES = [
  { key: "cocina", label: "Cocina y despensa", icon: "🍳" },
  { key: "bano", label: "Baño y ropa", icon: "🚿" },
  { key: "orden", label: "Salón, orden y casa", icon: "🛋️" },
  { key: "extras", label: "Mascotas, plantas y extras", icon: "🐾" }
];

var BASE_TASKS_BY_PERIOD = {
  dia: [
    { id: "d1", zone: "cocina", title: "Recoger cocina y encimeras", pts: 10 },
    { id: "d2", zone: "orden", title: "Pasar aspiradora / escoba zonas comunes", pts: 15 },
    { id: "d3", zone: "extras", title: "Sacar basura o reciclar envases", pts: 10 },
    { id: "d4", zone: "orden", title: "Hacer camas y ordenar salón", pts: 10 },
    { id: "d5", zone: "extras", title: "Atender mascotas (comida, agua y arena/paseo)", pts: 15 }
  ],
  semana: [
    { id: "w1", zone: "cocina", title: "Batch Cooking semanal de tappers", pts: 30, exclusive: true },
    { id: "w2", zone: "bano", title: "Limpieza a fondo de baño", pts: 20 },
    { id: "w3", zone: "bano", title: "Cambio de sábanas y toallas", pts: 20 },
    { id: "w4", zone: "cocina", title: "Revisión de nevera y despensa", pts: 15 }
  ],
  mes: [
    { id: "m1", zone: "orden", title: "Limpieza de cristales, persianas y terraza", pts: 35 },
    { id: "m2", zone: "orden", title: "Ordenar armarios o cajones de casa", pts: 30 },
    { id: "m3", zone: "cocina", title: "Limpieza profunda de electrodomésticos", pts: 25 }
  ]
};

var EXTRA_ACTIONS_BY_ZONE = {
  cocina: [
    "Fregar platos o cargar/vaciar lavavajillas",
    "Limpiar vitrocerámica o fogones tras cocinar",
    "Limpiar migas o restos del suelo de cocina",
    "Preparar tappers o comida del día siguiente",
    "Limpiar microondas por dentro y por fuera",
    "Limpiar fregadero y escurridor",
    "Limpiar cafetera, hervidor o tostadora",
    "Revisar caducidades en nevera o despensa",
    "Pasar bayeta a botes, aceiteras y encimera",
    "Vaciar cubo orgánico y cambiar bolsa"
  ],
  bano: [
    "Limpiar grifo y lavabo de baño",
    "Recoger ropa suelta y echar al cesto",
    "Limpiar espejo del baño o entrada",
    "Reponer papel higiénico, jabón y servilletas",
    "Pasar bayeta a mampara, ducha o bañera",
    "Limpiar inodoro y revisar alfombrilla",
    "Poner o tender colada de ropa / toallas",
    "Doblar y guardar ropa limpia en su sitio",
    "Limpiar cepillos, botes y encimera del lavabo",
    "Ventilar baño y revisar humedad"
  ],
  orden: [
    "Pasar bayeta a mesa de comedor y sillas",
    "Recoger zapatos de la entrada y poner en su sitio",
    "Ordenar papeles, cartas o apuntes sobre la mesa",
    "Ventilar habitaciones y salón por la mañana",
    "Doblar mantas o cojines del sofá",
    "Pasar mopa rápida al pasillo y recibidor",
    "Ordenar cables o cargadores sueltos",
    "Ordenar estanterías o baldas visibles",
    "Pasar paño húmedo a interruptores y pomos",
    "Recoger objetos sueltos en mesa o escritorio"
  ],
  extras: [
    "Revisar agua y comida de mascotas",
    "Pulverizar agua o revisar hojas de plantas",
    "Vaciar papeleras pequeñas de la casa",
    "Revisar correo o avisos pendientes del hogar",
    "Recoger juguetes, accesorios o cosas de mascotas",
    "Revisar entrada, felpudo y zona de terraza",
    "Comprobar stock de limpieza y bolsas",
    "Limpiar comedero y bebedero de mascotas",
    "Recoger terraza o ajustar toldo/espacio exterior",
    "Dejar zona de estudio y descanso despejada"
  ]
};

function build100TasksForPeriod(periodKey) {
  var prefix = periodKey === "dia" ? "d" : (periodKey === "semana" ? "w" : "m");
  var baseList = BASE_TASKS_BY_PERIOD[periodKey] || [];
  var result = [];

  for (var i = 0; i < baseList.length; i++) {
    result.push(Object.assign({}, baseList[i]));
  }

  var periodTag = periodKey === "dia" ? "Hoy" : (periodKey === "semana" ? "Semanal" : "Mensual");
  var zoneKeys = ["cocina", "bano", "orden", "extras"];
  var idx = result.length + 1;
  var cycle = 0;

  while (result.length < 100) {
    var zKey = zoneKeys[cycle % zoneKeys.length];
    var actions = EXTRA_ACTIONS_BY_ZONE[zKey];
    var actionBase = actions[Math.floor(cycle / zoneKeys.length) % actions.length];
    var roundNum = Math.floor(cycle / (zoneKeys.length * actions.length)) + 1;
    var suffix = roundNum > 1 ? " (" + roundNum + ")" : "";
    var pts = periodKey === "dia"
      ? (10 + (cycle % 3) * 5)
      : (periodKey === "semana" ? (15 + (cycle % 3) * 5) : (20 + (cycle % 4) * 5));

    result.push({
      id: prefix + idx,
      zone: zKey,
      title: actionBase + suffix + " · " + periodTag + " #" + idx,
      pts: pts
    });

    idx++;
    cycle++;
  }

  return result;
}

var tasksByPeriod = {
  dia: build100TasksForPeriod("dia"),
  semana: build100TasksForPeriod("semana"),
  mes: build100TasksForPeriod("mes")
};

var battleSearchQuery = "";
var battleSelectedZone = "all";
var battleOpenZones = {
  cocina: true,
  bano: false,
  orden: false,
  extras: false
};
var battleShowCompleted = false;

function escBattleText(str) {
  if (typeof escapeAttr === "function") return escapeAttr(str);
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getBattleDateKeys() {
  var now = new Date();
  var y = now.getFullYear();
  var m = String(now.getMonth() + 1).padStart(2, '0');
  var d = String(now.getDate()).padStart(2, '0');
  return {
    dayKey: y + "-" + m + "-" + d,
    monthKey: y + "-" + m
  };
}

function syncBattlePeriodsWithDate(data) {
  if (!data || typeof data !== 'object') return false;
  var keys = getBattleDateKeys();
  var changed = false;

  if (!data.lastDayKey) {
    data.lastDayKey = keys.dayKey;
    changed = true;
  } else if (data.lastDayKey !== keys.dayKey) {
    data.daily = { yo: 0, clara: 0 };
    data.checkedDaily = {};
    data.lastDayKey = keys.dayKey;
    changed = true;
  }

  if (!data.lastMonthKey) {
    data.lastMonthKey = keys.monthKey;
    changed = true;
  } else if (data.lastMonthKey !== keys.monthKey) {
    data.monthly = { yo: 0, clara: 0 };
    data.checkedMonthly = {};
    data.lastMonthKey = keys.monthKey;
    changed = true;
  }

  return changed;
}

if (typeof battleData !== 'undefined') {
  if (syncBattlePeriodsWithDate(battleData) && typeof saveBattleData === 'function') {
    saveBattleData();
  }
}

function switchBattlePeriod(period) {
  currentBattlePeriod = period;
  renderHouseBattleModule(document.getElementById('seccion-dinamica'));
}

function selectBattleZone(zoneKey) {
  battleSelectedZone = zoneKey;
  if (zoneKey !== "all") {
    battleOpenZones[zoneKey] = true;
  }
  renderBattleTasksListOnly();
  refreshZoneButtonsUI();
}

function toggleBattleZoneAccordion(zoneKey) {
  battleOpenZones[zoneKey] = !battleOpenZones[zoneKey];
  renderBattleTasksListOnly();
}

function toggleBattleCompletedDrawer() {
  battleShowCompleted = !battleShowCompleted;
  renderBattleTasksListOnly();
}

function updateBattleSearch(val) {
  battleSearchQuery = String(val || "").toLowerCase().trim();
  renderBattleTasksListOnly();
}

function refreshZoneButtonsUI() {
  var btns = document.querySelectorAll('.battle-zone-pill');
  for (var i = 0; i < btns.length; i++) {
    var z = btns[i].getAttribute('data-zone');
    btns[i].classList.toggle('active', z === battleSelectedZone);
  }
}

function isTaskCompletedForCurrentUser(period, task) {
  if (task.exclusive) {
    return (battleData.claimedWeekly && battleData.claimedWeekly[task.id]) === currentUser;
  }
  var mapKey = period === 'dia' ? 'checkedDaily' : (period === 'semana' ? 'checkedWeekly' : 'checkedMonthly');
  return !!(battleData[mapKey] && battleData[mapKey][task.id + '_' + currentUser]);
}

function renderTaskCardHTML(period, task, isCompleted) {
  if (task.exclusive) {
    var owner = battleData.claimedWeekly[task.id] || null;
    var isOwner = owner === currentUser;
    var isBlockedForCurrent = owner && owner !== currentUser;
    var ownerLabel = owner === 'yo' ? 'Alejandra' : 'Clara';

    return '<div class="task-item-card ' + (isBlockedForCurrent ? 'locked-other' : '') + '">' +
      '<div style="display:flex; align-items:center; gap:0.6rem;">' +
        '<input type="checkbox" class="task-checkbox" ' + (isOwner ? 'checked' : '') + ' ' + (isBlockedForCurrent ? 'disabled' : '') + ' onchange="toggleExclusiveWeeklyTask(\'' + task.id + '\', ' + task.pts + ', this)">' +
        '<div class="task-info">' +
          '<span class="task-title" style="' + (isOwner ? 'text-decoration:line-through; opacity:0.6;' : '') + '">' + escBattleText(task.title) + '</span>' +
          '<span class="task-pts">+' + task.pts + ' pts semanales · Exclusiva semanal</span>' +
        '</div>' +
      '</div>' +
      (owner ? '<span class="task-lock-badge">🔒 Hecho por ' + ownerLabel + '</span>' : '<span class="task-lock-badge">⚡ Libre</span>') +
    '</div>';
  }

  return '<div class="task-item-card">' +
    '<div style="display:flex; align-items:center; gap:0.6rem;">' +
      '<input type="checkbox" class="task-checkbox" ' + (isCompleted ? 'checked' : '') + ' onchange="togglePeriodTask(\'' + period + '\', \'' + task.id + '\', ' + task.pts + ', this)">' +
      '<div class="task-info">' +
        '<span class="task-title" style="' + (isCompleted ? 'text-decoration:line-through; opacity:0.6;' : '') + '">' + escBattleText(task.title) + '</span>' +
        '<span class="task-pts">+' + task.pts + ' pts</span>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function renderBattleTasksListOnly() {
  var listContainer = document.getElementById('battle-tasks-list');
  if (!listContainer) return;

  var period = currentBattlePeriod;
  var rawList = tasksByPeriod[period] || [];

  var filtered = rawList.filter(function(task) {
    if (battleSelectedZone !== "all" && task.zone !== battleSelectedZone) return false;
    if (!battleSearchQuery) return true;
    var titleMatch = String(task.title || "").toLowerCase().indexOf(battleSearchQuery) !== -1;
    var zoneMatch = String(task.zone || "").toLowerCase().indexOf(battleSearchQuery) !== -1;
    return titleMatch || zoneMatch;
  });

  var pendingByZone = {
    cocina: [],
    bano: [],
    orden: [],
    extras: []
  };
  var completedTasks = [];

  for (var i = 0; i < filtered.length; i++) {
    var t = filtered[i];
    if (isTaskCompletedForCurrentUser(period, t)) {
      completedTasks.push(t);
    } else {
      var zk = pendingByZone[t.zone] ? t.zone : "extras";
      pendingByZone[zk].push(t);
    }
  }

  var totalAllCount = rawList.length;
  var totalCompletedCount = rawList.filter(function(x) { return isTaskCompletedForCurrentUser(period, x); }).length;

  var html = '' +
    '<div style="display:flex; justify-content:space-between; align-items:center; background:rgba(0,0,0,0.22); border:1px solid var(--border); border-radius:8px; padding:0.55rem 0.75rem; margin-bottom:0.65rem; font-size:0.78rem;">' +
      '<span>Progreso: <strong>' + totalCompletedCount + ' / ' + totalAllCount + '</strong> hechas</span>' +
      '<span style="color:var(--text-muted);">Pendientes: <strong>' + (totalAllCount - totalCompletedCount) + '</strong></span>' +
    '</div>';

  var zonesToRender = battleSelectedZone === "all"
    ? BATTLE_ZONES
    : BATTLE_ZONES.filter(function(z) { return z.key === battleSelectedZone; });

  var anyPendingShown = false;

  for (var zIdx = 0; zIdx < zonesToRender.length; zIdx++) {
    var zInfo = zonesToRender[zIdx];
    var zTasks = pendingByZone[zInfo.key] || [];
    if (zTasks.length === 0) continue;

    anyPendingShown = true;
    var isOpen = battleSearchQuery ? true : !!battleOpenZones[zInfo.key];

    html += '<div class="card" style="padding:0.7rem 0.85rem; margin-bottom:0.6rem;">' +
      '<div onclick="toggleBattleZoneAccordion(\'' + zInfo.key + '\')" style="display:flex; justify-content:space-between; align-items:center; cursor:pointer; user-select:none;">' +
        '<div style="display:flex; align-items:center; gap:0.5rem; font-weight:700; font-size:0.88rem;">' +
          '<span>' + zInfo.icon + '</span>' +
          '<span>' + escBattleText(zInfo.label) + '</span>' +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:0.5rem;">' +
          '<span style="font-size:0.72rem; background:rgba(255,255,255,0.07); padding:2px 7px; border-radius:10px; color:var(--text-muted);">' + zTasks.length + '</span>' +
          '<span style="font-size:0.8rem; color:var(--accent); font-weight:700;">' + (isOpen ? '▲' : '▼') + '</span>' +
        '</div>' +
      '</div>';

    if (isOpen) {
      html += '<div style="margin-top:0.6rem;">';
      for (var k = 0; k < zTasks.length; k++) {
        html += renderTaskCardHTML(period, zTasks[k], false);
      }
      html += '</div>';
    }

    html += '</div>';
  }

  if (!anyPendingShown && completedTasks.length === 0) {
    html += '<p style="font-size:0.8rem; color:var(--text-muted); padding:0.5rem 0;">No hay tareas que coincidan con el filtro o búsqueda.</p>';
  } else if (!anyPendingShown && completedTasks.length > 0 && !battleShowCompleted) {
    html += '<p style="font-size:0.8rem; color:var(--text-muted); padding:0.4rem 0;">Todas las tareas de este filtro están completadas. Ábrelas abajo si quieres revisarlas.</p>';
  }

  // Bloque plegable de tareas tachadas al final para no estorbar
  if (completedTasks.length > 0) {
    html += '<div class="card" style="padding:0.7rem 0.85rem; margin-top:0.75rem; background:rgba(16,185,129,0.06); border-color:rgba(16,185,129,0.35);">' +
      '<div onclick="toggleBattleCompletedDrawer()" style="display:flex; justify-content:space-between; align-items:center; cursor:pointer; user-select:none;">' +
        '<span style="font-weight:700; font-size:0.85rem; color:#34d399;">✅ Completadas (' + completedTasks.length + ')</span>' +
        '<span style="font-size:0.78rem; font-weight:700; color:#34d399;">' + (battleShowCompleted ? 'Ocultar ▲' : 'Ver ▼') + '</span>' +
      '</div>';

    if (battleShowCompleted) {
      html += '<div style="margin-top:0.6rem;">';
      for (var c = 0; c < completedTasks.length; c++) {
        html += renderTaskCardHTML(period, completedTasks[c], true);
      }
      html += '</div>';
    }

    html += '</div>';
  }

  listContainer.innerHTML = html;
}

function renderHouseBattleModule(container) {
  var target = container || document.getElementById('seccion-dinamica');
  if (!target) return;
  if (typeof battleData !== 'undefined') {
    syncBattlePeriodsWithDate(battleData);
  }

  var dYo = battleData.daily.yo;
  var dClara = battleData.daily.clara;
  var wYo = battleData.weekly.yo;
  var wClara = battleData.weekly.clara;
  var mYo = battleData.monthly.yo;
  var mClara = battleData.monthly.clara;

  var dailyWinYo = dYo > dClara ? '<span class="battle-win-badge">WIN 🏆</span>' : (dYo === dClara ? '<span class="battle-win-badge" style="background:#6366f1; color:#fff;">⚡ Muerte Súbita</span>' : '');
  var dailyWinClara = dClara > dYo ? '<span class="battle-win-badge">WIN 🏆</span>' : (dYo === dClara ? '<span class="battle-win-badge" style="background:#ec4899; color:#fff;">⚡ Muerte Súbita</span>' : '');

  var weeklyWinYo = wYo > wClara ? '<span class="battle-win-badge">Plan Finde 👑</span>' : '';
  var weeklyWinClara = wClara > wYo ? '<span class="battle-win-badge">Plan Finde 👑</span>' : '';

  var monthlyWinYo = mYo > mClara ? '<span class="battle-win-badge">Regalo 24 ✨</span>' : (mYo === mClara ? '<span class="battle-win-badge" style="background:#10b981; color:#fff;">🎁 Doble Regalo</span>' : '');
  var monthlyWinClara = mClara > mYo ? '<span class="battle-win-badge">Regalo 24 ✨</span>' : (mYo === mClara ? '<span class="battle-win-badge" style="background:#10b981; color:#fff;">🎁 Doble Regalo</span>' : '');

  var currentActorLabel = currentUser === 'clara' ? 'Clara' : 'Alejandra';
  var periodTotalCount = (tasksByPeriod[currentBattlePeriod] || []).length;

  var html = '' +
    '<div class="battle-header-card">' +
      '<h3 style="font-size:1.1rem; margin-bottom:0.2rem;">🏆 House Battle: Limpieza & Retos</h3>' +
      '<p style="font-size:0.74rem; color:var(--text-muted);">Día: Te amo · Semana: Plan finde · Día 24: Regalo sorpresa (empate = doble regalo)</p>' +
      '<div class="battle-score-row">' +
        '<div class="battle-user-score">' +
          '<div style="font-size:0.85rem;">Alejandra ' + dailyWinYo + ' ' + weeklyWinYo + ' ' + monthlyWinYo + '</div>' +
          '<div class="battle-score-num">Hoy ' + dYo + '</div>' +
          '<div style="font-size:0.7rem; color:var(--text-muted);">Sem ' + wYo + ' pts · Mes ' + mYo + ' pts</div>' +
        '</div>' +
        '<div style="font-size:1.2rem; font-weight:800; color:var(--text-muted);">VS</div>' +
        '<div class="battle-user-score">' +
          '<div style="font-size:0.85rem;">Clara ' + dailyWinClara + ' ' + weeklyWinClara + ' ' + monthlyWinClara + '</div>' +
          '<div class="battle-score-num" style="color:#ec4899;">Hoy ' + dClara + '</div>' +
          '<div style="font-size:0.7rem; color:var(--text-muted);">Sem ' + wClara + ' pts · Mes ' + mClara + ' pts</div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="battle-tabs">' +
      '<button class="battle-tab-btn ' + (currentBattlePeriod === 'dia' ? 'active' : '') + '" onclick="switchBattlePeriod(\'dia\')">☀️ Día (100)</button>' +
      '<button class="battle-tab-btn ' + (currentBattlePeriod === 'semana' ? 'active' : '') + '" onclick="switchBattlePeriod(\'semana\')">📅 Semana (100)</button>' +
      '<button class="battle-tab-btn ' + (currentBattlePeriod === 'mes' ? 'active' : '') + '" onclick="switchBattlePeriod(\'mes\')">🏆 Mes (100)</button>' +
    '</div>';

  if (currentBattlePeriod === 'dia') {
    html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem; gap:0.4rem; flex-wrap:wrap;">' +
              '<span style="font-size:0.82rem; font-weight:700;">Tareas Diarias (' + currentActorLabel + ' · ' + periodTotalCount + ' tareas)</span>' +
              '<button class="btn-secondary" onclick="resetHouseTasksDay()">Reseteo Diario 🧹</button>' +
            '</div>';
  } else if (currentBattlePeriod === 'semana') {
    html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem; gap:0.4rem; flex-wrap:wrap;">' +
              '<span style="font-size:0.82rem; font-weight:700;">Retos Semanales (' + currentActorLabel + ' · ' + periodTotalCount + ' tareas)</span>' +
              '<button class="btn-secondary" onclick="resetHouseTasksWeek()">Nueva Semana 🔄</button>' +
            '</div>';
  } else {
    html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem; gap:0.4rem; flex-wrap:wrap;">' +
              '<span style="font-size:0.82rem; font-weight:700;">Tareas Mensuales (' + currentActorLabel + ' · ' + periodTotalCount + ' tareas)</span>' +
              '<button class="btn-secondary" onclick="resetHouseTasksMonth()">Reiniciar Mes 🗓️</button>' +
            '</div>';
  }

  html += '' +
    '<div style="margin-bottom:0.55rem;">' +
      '<input type="text" id="battle-search-input" class="profile-input" style="width:100%;" value="' + escBattleText(battleSearchQuery) + '" placeholder="🔍 Buscar tarea en ' + (currentBattlePeriod === 'dia' ? 'Día' : (currentBattlePeriod === 'semana' ? 'Semana' : 'Mes')) + '..." oninput="updateBattleSearch(this.value)">' +
    '</div>' +
    '<div class="workout-zone-selector" style="margin-bottom:0.65rem;">' +
      '<button type="button" class="zone-btn battle-zone-pill ' + (battleSelectedZone === 'all' ? 'active' : '') + '" data-zone="all" onclick="selectBattleZone(\'all\')">✨ Todas</button>';

  for (var z = 0; z < BATTLE_ZONES.length; z++) {
    var bz = BATTLE_ZONES[z];
    html += '<button type="button" class="zone-btn battle-zone-pill ' + (battleSelectedZone === bz.key ? 'active' : '') + '" data-zone="' + bz.key + '" onclick="selectBattleZone(\'' + bz.key + '\')">' + bz.icon + ' ' + escBattleText(bz.label.split(' ')[0]) + '</button>';
  }

  html += '</div>' +
    '<div id="battle-tasks-list"></div>';

  target.innerHTML = html;
  renderBattleTasksListOnly();
}

function togglePeriodTask(period, taskId, pts, checkbox) {
  syncBattlePeriodsWithDate(battleData);
  var mapKey = period === 'dia' ? 'checkedDaily' : (period === 'semana' ? 'checkedWeekly' : 'checkedMonthly');
  var key = taskId + '_' + currentUser;

  if (checkbox.checked) {
    battleData[mapKey][key] = true;
    if (period === 'dia') {
      battleData.daily[currentUser] += pts;
      battleData.monthly[currentUser] += pts;
    } else if (period === 'semana') {
      battleData.weekly[currentUser] += pts;
      battleData.monthly[currentUser] += pts;
    } else {
      battleData.monthly[currentUser] += pts;
    }
  } else {
    delete battleData[mapKey][key];
    if (period === 'dia') {
      battleData.daily[currentUser] = Math.max(0, battleData.daily[currentUser] - pts);
      battleData.monthly[currentUser] = Math.max(0, battleData.monthly[currentUser] - pts);
    } else if (period === 'semana') {
      battleData.weekly[currentUser] = Math.max(0, battleData.weekly[currentUser] - pts);
      battleData.monthly[currentUser] = Math.max(0, battleData.monthly[currentUser] - pts);
    } else {
      battleData.monthly[currentUser] = Math.max(0, battleData.monthly[currentUser] - pts);
    }
  }

  saveBattleData();
  renderHouseBattleModule(document.getElementById('seccion-dinamica'));
}

function toggleExclusiveWeeklyTask(taskId, pts, checkbox) {
  syncBattlePeriodsWithDate(battleData);
  var owner = battleData.claimedWeekly[taskId] || null;

  if (checkbox.checked) {
    if (owner && owner !== currentUser) {
      checkbox.checked = false;
      return;
    }
    battleData.claimedWeekly[taskId] = currentUser;
    battleData.weekly[currentUser] += pts;
    battleData.monthly[currentUser] += pts;
  } else {
    if (owner === currentUser) {
      delete battleData.claimedWeekly[taskId];
      battleData.weekly[currentUser] = Math.max(0, battleData.weekly[currentUser] - pts);
      battleData.monthly[currentUser] = Math.max(0, battleData.monthly[currentUser] - pts);
    }
  }

  saveBattleData();
  renderHouseBattleModule(document.getElementById('seccion-dinamica'));
}

function resetHouseTasksDay() {
  var keys = getBattleDateKeys();
  battleData.daily = { yo: 0, clara: 0 };
  battleData.checkedDaily = {};
  battleData.lastDayKey = keys.dayKey;
  saveBattleData();
  renderHouseBattleModule(document.getElementById('seccion-dinamica'));
}

function resetHouseTasksWeek() {
  battleData.weekly = { yo: 0, clara: 0 };
  battleData.checkedWeekly = {};
  battleData.claimedWeekly = {};
  saveBattleData();
  renderHouseBattleModule(document.getElementById('seccion-dinamica'));
}

function resetHouseTasksMonth() {
  var keys = getBattleDateKeys();
  battleData.monthly = { yo: 0, clara: 0 };
  battleData.checkedMonthly = {};
  battleData.lastMonthKey = keys.monthKey;
  saveBattleData();
  renderHouseBattleModule(document.getElementById('seccion-dinamica'));
}

window.renderHouseBattleModule = renderHouseBattleModule;
window.updateBattleSearch = updateBattleSearch;
window.selectBattleZone = selectBattleZone;
window.toggleBattleZoneAccordion = toggleBattleZoneAccordion;
window.toggleBattleCompletedDrawer = toggleBattleCompletedDrawer;