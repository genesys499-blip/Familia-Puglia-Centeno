/* HOUSE BATTLE MODULE */
var tasksByPeriod = {
  dia: [
    { id: "d1", title: "Recoger cocina y encimeras", pts: 10 },
    { id: "d2", title: "Pasar aspiradora / escoba zonas comunes", pts: 15 },
    { id: "d3", title: "Sacar basura o reciclar envases", pts: 10 },
    { id: "d4", title: "Hacer camas y ordenar salón", pts: 10 },
    { id: "d5", title: "Atender mascotas (comida, agua y arena/paseo)", pts: 15 }
  ],
  semana: [
    { id: "w1", title: "Batch Cooking semanal de tappers", pts: 30, exclusive: true },
    { id: "w2", title: "Limpieza a fondo de baño", pts: 20 },
    { id: "w3", title: "Cambio de sábanas y toallas", pts: 20 },
    { id: "w4", title: "Revisión de nevera y despensa", pts: 15 }
  ],
  mes: [
    { id: "m1", title: "Limpieza de cristales, persianas y terraza", pts: 35 },
    { id: "m2", title: "Ordenar armarios o cajones de casa", pts: 30 },
    { id: "m3", title: "Limpieza profunda de electrodomésticos", pts: 25 }
  ]
};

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

  var html = '' +
    '<div class="battle-header-card">' +
      '<h3 style="font-size:1.1rem; margin-bottom:0.2rem;">🏆 House Battle: Limpieza & Retos</h3>' +
      '<p style="font-size:0.74rem; color:var(--text-muted);">Día: Te amo · Semana: Plan finde · Día 24: Regalo sorpresa (empate = doble regalo)</p>' +
      '<div class="battle-score-row">' +
        '<div class="battle-user-score">' +
          '<div style="font-size:0.85rem;">Yo ' + dailyWinYo + ' ' + weeklyWinYo + ' ' + monthlyWinYo + '</div>' +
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
      '<button class="battle-tab-btn ' + (currentBattlePeriod === 'dia' ? 'active' : '') + '" onclick="switchBattlePeriod(\'dia\')">☀️ Día</button>' +
      '<button class="battle-tab-btn ' + (currentBattlePeriod === 'semana' ? 'active' : '') + '" onclick="switchBattlePeriod(\'semana\')">📅 Semana</button>' +
      '<button class="battle-tab-btn ' + (currentBattlePeriod === 'mes' ? 'active' : '') + '" onclick="switchBattlePeriod(\'mes\')">🏆 Mes (Día 24)</button>' +
    '</div>';

  var list = tasksByPeriod[currentBattlePeriod] || [];

  if (currentBattlePeriod === 'dia') {
    html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.6rem;">' +
              '<span style="font-size:0.85rem; font-weight:700;">Tareas Diarias (' + (currentUser === 'yo' ? 'Yo' : 'Clara') + ')</span>' +
              '<button class="btn-secondary" onclick="resetHouseTasksDay()">Reseteo Diario 🧹</button>' +
            '</div>';
  } else if (currentBattlePeriod === 'semana') {
    html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.6rem;">' +
              '<span style="font-size:0.85rem; font-weight:700;">Retos Semanales (Batch Cooking exclusivo)</span>' +
              '<button class="btn-secondary" onclick="resetHouseTasksWeek()">Nueva Semana 🔄</button>' +
            '</div>';
  } else {
    html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.6rem;">' +
              '<span style="font-size:0.85rem; font-weight:700;">Tareas Mensuales (Corte Día 24)</span>' +
              '<button class="btn-secondary" onclick="resetHouseTasksMonth()">Reiniciar Mes 🗓️</button>' +
            '</div>';
  }

  for (var i = 0; i < list.length; i++) {
    var task = list[i];

    if (task.exclusive) {
      var owner = battleData.claimedWeekly[task.id] || null;
      var isOwner = owner === currentUser;
      var isBlockedForCurrent = owner && owner !== currentUser;
      var ownerLabel = owner === 'yo' ? 'Yo' : 'Clara';

      html += '<div class="task-item-card ' + (isBlockedForCurrent ? 'locked-other' : '') + '">' +
                '<div style="display:flex; align-items:center; gap:0.6rem;">' +
                  '<input type="checkbox" class="task-checkbox" ' + (isOwner ? 'checked' : '') + ' ' + (isBlockedForCurrent ? 'disabled' : '') + ' onchange="toggleExclusiveWeeklyTask(\'' + task.id + '\', ' + task.pts + ', this)">' +
                  '<div class="task-info">' +
                    '<span class="task-title" style="' + (isOwner ? 'text-decoration:line-through; opacity:0.75;' : '') + '">' + escBattleText(task.title) + '</span>' +
                    '<span class="task-pts">+' + task.pts + ' pts semanales · Exclusiva semanal</span>' +
                  '</div>' +
                '</div>' +
                (owner ? '<span class="task-lock-badge">🔒 Hecho por ' + ownerLabel + '</span>' : '<span class="task-lock-badge">⚡ Libre</span>') +
              '</div>';
    } else {
      var mapKey = currentBattlePeriod === 'dia' ? 'checkedDaily' : (currentBattlePeriod === 'semana' ? 'checkedWeekly' : 'checkedMonthly');
      var isChecked = battleData[mapKey][task.id + '_' + currentUser] ? true : false;

      html += '<div class="task-item-card">' +
                '<div style="display:flex; align-items:center; gap:0.6rem;">' +
                  '<input type="checkbox" class="task-checkbox" ' + (isChecked ? 'checked' : '') + ' onchange="togglePeriodTask(\'' + currentBattlePeriod + '\', \'' + task.id + '\', ' + task.pts + ', this)">' +
                  '<div class="task-info">' +
                    '<span class="task-title" style="' + (isChecked ? 'text-decoration:line-through; opacity:0.6;' : '') + '">' + escBattleText(task.title) + '</span>' +
                    '<span class="task-pts">+' + task.pts + ' pts</span>' +
                  '</div>' +
                '</div>' +
              '</div>';
    }
  }

  target.innerHTML = html;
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