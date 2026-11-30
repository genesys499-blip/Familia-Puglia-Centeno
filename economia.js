/* ECONOMY & GOALS MODULE */
function renderEconomyModule(container) {
  var person = getCurrentPersonEconomy();
  var personLabel = currentUser === 'yo' ? 'Yo' : 'Clara';

  var now = new Date();
  var currentDay = now.getDate();
  var totalDays = getDaysInMonth(String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, '0'));
  var dayPct = Math.round((currentDay / totalDays) * 100);

  var income = Math.max(0, toNumberStrict(person.monthlyIncome, 0));
  var budget = Math.max(0, toNumberStrict(person.budgetVariable, 0));
  var spentVarOnly = Math.max(0, toNumberStrict(person.spentVariable, 0));
  var hormigaSum = getPersonHormigaTotal(person);
  var fixedSum = getPersonFixedTotal(person);
  var totalMonthlySpent = fixedSum + spentVarOnly + hormigaSum;
  var remainingMargin = income - totalMonthlySpent;

  var spentPct = income > 0 ? Math.round((totalMonthlySpent / income) * 100) : (totalMonthlySpent > 0 ? 100 : 0);

  var statusClass = "green";
  var statusIcon = "🟢";
  var statusText = "Ritmo cómodo para " + personLabel + ". Disponible libre en cuenta.";

  if (income === 0 && totalMonthlySpent > 0) {
    statusClass = "red";
    statusIcon = "🔴";
    statusText = "¡Freno de mano! Tienes gastos registrados sin ingreso mensual asignado.";
  } else if (remainingMargin < 0 || spentPct > dayPct + 15 || spentPct >= 85) {
    statusClass = "red";
    statusIcon = "🔴";
    statusText = "¡Freno de mano! " + personLabel + " ha consumido casi todo su disponible mensual.";
  } else if (spentPct > dayPct || spentPct >= 70) {
    statusClass = "yellow";
    statusIcon = "🟡";
    statusText = "Atención suave: " + personLabel + " está apretando el margen respecto al día del mes.";
  }

  var yoPerson = economyData.profiles.yo;
  var claraPerson = economyData.profiles.clara;

  var totalIngresosCasa = toNumberStrict(yoPerson.monthlyIncome, 0) + toNumberStrict(claraPerson.monthlyIncome, 0);
  var totalGastosYo = getPersonFixedTotal(yoPerson) + getPersonEffectiveSpent(yoPerson);
  var totalGastosClara = getPersonFixedTotal(claraPerson) + getPersonEffectiveSpent(claraPerson);
  var totalGastosCasa = totalGastosYo + totalGastosClara;
  var disponibleTotalCasa = totalIngresosCasa - totalGastosCasa;

  var totalAhorroCasa = toNumberStrict(yoPerson.ahorroAcumulado, 0) + toNumberStrict(claraPerson.ahorroAcumulado, 0);
  var totalHuchaCasa = toNumberStrict(yoPerson.huchaImprevistos, 0) + toNumberStrict(claraPerson.huchaImprevistos, 0);

  var html = '' +
    '<div class="household-total-banner">' +
      '<div class="household-total-title">🏠 Total Conjunto de Casa (Fotografía Real Yo + Clara)</div>' +
      '<div class="household-total-grid" style="grid-template-columns: repeat(4, 1fr);">' +
        '<div class="hh-metric"><div class="hh-metric-label">Ingresos Mes</div><div class="hh-metric-val">' + totalIngresosCasa.toFixed(0) + ' €</div></div>' +
        '<div class="hh-metric"><div class="hh-metric-label">Gastos Totales</div><div class="hh-metric-val" style="color:#f472b6;">' + totalGastosCasa.toFixed(0) + ' €</div></div>' +
        '<div class="hh-metric"><div class="hh-metric-label">Disponible Libre</div><div class="hh-metric-val" style="color:#34d399;">' + disponibleTotalCasa.toFixed(0) + ' €</div></div>' +
        '<div class="hh-metric"><div class="hh-metric-label">Ahorro + Hucha</div><div class="hh-metric-val" style="color:#fbbf24;">' + (totalAhorroCasa + totalHuchaCasa).toFixed(0) + ' €</div></div>' +
      '</div>' +
      '<div style="font-size:0.7rem; color:var(--text-muted); margin-top:0.4rem;">Gastos cargados: Yo ' + totalGastosYo.toFixed(0) + ' € + Clara ' + totalGastosClara.toFixed(0) + ' € · Ahorros: Y ' + toNumberStrict(yoPerson.ahorroAcumulado, 0) + ' € + C ' + toNumberStrict(claraPerson.ahorroAcumulado, 0) + ' €</div>' +
    '</div>' +

    '<div class="traffic-light-card ' + statusClass + '">' +
      '<div class="traffic-badge">' + statusIcon + '</div>' +
      '<div>' +
        '<div style="font-weight:700; font-size:0.95rem;">Semáforo de ' + personLabel + ' (' + spentPct + '% gastado vs ' + dayPct + '% del mes)</div>' +
        '<div style="font-size:0.78rem; margin-top:0.15rem;">' + statusText + '</div>' +
        '<div style="font-size:0.78rem; margin-top:0.25rem; font-weight:600;">💰 Ingreso: ' + income.toFixed(2) + ' € | Gastado: ' + totalMonthlySpent.toFixed(2) + ' € | DISPONIBLE: <span style="color:#34d399;">' + remainingMargin.toFixed(2) + ' €</span></div>' +
        '<div style="font-size:0.7rem; color:var(--text-muted); margin-top:0.15rem;">(Desglose de ' + personLabel + ': Fijos/Envíos: ' + fixedSum.toFixed(2) + ' € · Hormiga: ' + hormigaSum.toFixed(2) + ' € · Presup. Var.: ' + budget.toFixed(0) + ' €)</div>' +
      '</div>' +
    '</div>' +

    '<div class="shift-preview-box" style="margin-bottom:0.85rem;">' +
      '<div style="font-size:0.82rem; font-weight:700; margin-bottom:0.5rem; color:#fbbf24;">⚙️ Finanzas Individuales de ' + personLabel + ' (Editable · admite 0)</div>' +
      '<div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.5rem; margin-bottom:0.5rem;">' +
        '<div><label style="font-size:0.72rem; color:var(--text-muted);">Ingreso Mes ' + personLabel + ' (€):</label><input type="number" step="0.01" id="eco-income-input" class="profile-input" value="' + toNumberStrict(person.monthlyIncome, 0) + '"></div>' +
        '<div><label style="font-size:0.72rem; color:var(--text-muted);">Presupuesto Variable ' + personLabel + ' (€):</label><input type="number" step="0.01" id="eco-budget-input" class="profile-input" value="' + toNumberStrict(person.budgetVariable, 0) + '"></div>' +
        '<div><label style="font-size:0.72rem; color:var(--text-muted);">Hucha Imprevistos ' + personLabel + ' (€):</label><input type="number" step="0.01" id="eco-hucha-input" class="profile-input" value="' + toNumberStrict(person.huchaImprevistos, 0) + '"></div>' +
        '<div><label style="font-size:0.72rem; color:var(--text-muted);">Ahorro ' + personLabel + ' (€):</label><input type="number" step="0.01" id="eco-ahorro-input" class="profile-input" value="' + toNumberStrict(person.ahorroAcumulado, 0) + '"></div>' +
      '</div>' +
      '<button class="btn-submit" style="width:100%; font-size:0.75rem; padding:0.4rem;" onclick="updateEconomyConfig()">Guardar Datos de ' + personLabel + ' 💾</button>' +
      '<div class="save-status-note" id="eco-save-msg"></div>' +
    '</div>' +

    '<div class="shift-preview-box" style="margin-bottom:0.85rem;">' +
      '<div style="font-size:0.8rem; font-weight:700; margin-bottom:0.4rem;">🐜 Gastos Hormiga de ' + personLabel + ' (' + hormigaSum.toFixed(2) + ' €)</div>' +
      '<div style="display:flex; gap:0.4rem; margin-bottom:0.5rem;">' +
        '<input type="text" id="hormiga-name" class="profile-input" style="flex:2;" placeholder="Ej. Café, Snack, Detalle...">' +
        '<input type="number" step="0.01" id="hormiga-amount" class="profile-input" style="flex:1;" placeholder="€">' +
        '<button class="btn-submit" style="font-size:0.75rem; padding:0.4rem 0.6rem;" onclick="addHormigaExpense()">Anotar 🐜</button>' +
      '</div>';

  if (person.hormigaLogs.length === 0) {
    html += '<div style="font-size:0.76rem; color:var(--text-muted);">Sin gastos hormiga registrados para ' + personLabel + '.</div>';
  } else {
    for (var h = 0; h < person.hormigaLogs.length; h++) {
      var hItem = person.hormigaLogs[h];
      html += '<div class="task-item-card" style="padding:0.45rem 0.65rem; margin-bottom:0.35rem;">' +
                '<div class="task-info">' +
                  '<span class="task-title" style="font-size:0.82rem;">' + escapeAttr(hItem.name) + ' <span style="color:var(--text-muted); font-weight:400;">(' + escapeAttr(hItem.date) + ')</span></span>' +
                  '<span class="task-pts">-' + toNumberStrict(hItem.amount, 0).toFixed(2) + ' €</span>' +
                '</div>' +
                '<button class="inv-btn-mini" onclick="removeHormigaExpense(\'' + hItem.id + '\')">🗑️</button>' +
              '</div>';
    }
  }
  html += '</div>';

  html += '<div style="margin-bottom:0.85rem;">' +
            '<h4 style="font-size:0.9rem; margin-bottom:0.4rem;">🎯 Metas y Recompensas de Ahorro (Editables)</h4>';

  var goals = economyData.savingsGoals || [];
  for (var g = 0; g < goals.length; g++) {
    var goal = goals[g];
    var safeTarget = Math.max(1, toNumberStrict(goal.target, 1));
    var safeCurrent = Math.max(0, toNumberStrict(goal.current, 0));
    var pct = Math.min(100, Math.round((safeCurrent / safeTarget) * 100));
    html += '<div class="goal-card">' +
              '<div class="goal-header">' +
                '<span class="goal-title">' + escapeAttr(goal.icon) + ' ' + escapeAttr(goal.name) + '</span>' +
                '<span class="goal-target">' + safeCurrent + ' € / ' + safeTarget + ' € (' + pct + '%)</span>' +
              '</div>' +
              '<div class="progress-bar-bg"><div class="progress-bar-fill" style="width:' + pct + '%;"></div></div>' +
              '<div style="display:flex; justify-content:space-between; align-items:center; margin-top:0.3rem;">' +
                '<span style="font-size:0.72rem; color:var(--text-muted);">Meta: ' + escapeAttr(goal.deadline) + '</span>' +
                '<div style="display:flex; gap:0.3rem;">' +
                  '<button class="inv-btn-mini" onclick="addGoalMoney(\'' + goal.id + '\')">+ Aportar €</button>' +
                  '<button class="inv-btn-mini" onclick="removeGoal(\'' + goal.id + '\')">🗑️</button>' +
                '</div>' +
              '</div>' +
            '</div>';
  }

  html += '<div style="display:flex; gap:0.4rem; margin-top:0.4rem;">' +
            '<input type="text" id="new-goal-icon" class="profile-input" style="width:45px;" placeholder="🚗">' +
            '<input type="text" id="new-goal-name" class="profile-input" style="flex:2;" placeholder="Nueva meta (Ej. Coche)...">' +
            '<input type="number" step="0.01" id="new-goal-target" class="profile-input" style="flex:1;" placeholder="Objetivo €">' +
            '<button class="btn-secondary" onclick="addSavingsGoal()">Añadir 🎯</button>' +
          '</div>' +
        '</div>';

  html += '<div style="margin-bottom:0.75rem;">' +
            '<h4 style="font-size:0.9rem; margin-bottom:0.4rem;">📋 Gastos Fijos y Envíos de ' + personLabel + ' (' + fixedSum.toFixed(2) + ' €/mes)</h4>';

  for (var i = 0; i < person.fixedExpenses.length; i++) {
    var item = person.fixedExpenses[i];
    html += '<div class="task-item-card">' +
              '<div class="task-info">' +
                '<span class="task-title">' + escapeAttr(item.name) + '</span>' +
                '<span class="task-pts">' + toNumberStrict(item.amount, 0).toFixed(2) + ' € / mes</span>' +
              '</div>' +
              '<button class="inv-btn-mini" onclick="removeFixedExpense(\'' + item.id + '\')">🗑️</button>' +
            '</div>';
  }

  html += '<div style="display:flex; gap:0.4rem; margin-top:0.4rem;">' +
            '<input type="text" id="new-fixed-name" class="profile-input" style="flex:2;" placeholder="Nuevo gasto fijo o envío a Venezuela...">' +
            '<input type="number" step="0.01" id="new-fixed-amount" class="profile-input" style="flex:1;" placeholder="€">' +
            '<button class="btn-secondary" onclick="addFixedExpense()">Añadir ➕</button>' +
          '</div>' +
        '</div>';

  container.innerHTML = html;
}

function updateEconomyConfig() {
  var person = getCurrentPersonEconomy();
  person.monthlyIncome = Math.max(0, toNumberStrict(document.getElementById('eco-income-input').value, 0));
  person.budgetVariable = Math.max(0, toNumberStrict(document.getElementById('eco-budget-input').value, 0));
  person.huchaImprevistos = Math.max(0, toNumberStrict(document.getElementById('eco-hucha-input').value, 0));
  person.ahorroAcumulado = Math.max(0, toNumberStrict(document.getElementById('eco-ahorro-input').value, 0));

  saveEconomyData();
  renderEconomyModule(document.getElementById('seccion-dinamica'));
  var msgEl = document.getElementById('eco-save-msg');
  if (msgEl) msgEl.textContent = "✔ Datos guardados (incluyendo valores en 0).";
}

function addSavingsGoal() {
  var icon = document.getElementById('new-goal-icon').value.trim() || "🎯";
  var name = document.getElementById('new-goal-name').value.trim();
  var target = toNumberStrict(document.getElementById('new-goal-target').value, NaN);

  if (!name || isNaN(target) || target <= 0) return;

  economyData.savingsGoals = economyData.savingsGoals || [];
  economyData.savingsGoals.push({
    id: "goal_" + Date.now(),
    icon: icon,
    name: name,
    target: target,
    current: 0,
    deadline: "En curso"
  });

  saveEconomyData();
  renderEconomyModule(document.getElementById('seccion-dinamica'));
}

function addGoalMoney(goalId) {
  var qty = prompt("¿Cuánto queréis aportar a esta meta de ahorro (€)?", "50");
  if (qty === null) return;
  var num = toNumberStrict(qty, NaN);
  if (isNaN(num)) return;

  for (var i = 0; i < economyData.savingsGoals.length; i++) {
    if (economyData.savingsGoals[i].id === goalId) {
      economyData.savingsGoals[i].current = Math.max(0, toNumberStrict(economyData.savingsGoals[i].current, 0) + num);
      break;
    }
  }
  saveEconomyData();
  renderEconomyModule(document.getElementById('seccion-dinamica'));
}

function removeGoal(goalId) {
  for (var i = 0; i < economyData.savingsGoals.length; i++) {
    if (economyData.savingsGoals[i].id === goalId) {
      economyData.savingsGoals.splice(i, 1);
      break;
    }
  }
  saveEconomyData();
  renderEconomyModule(document.getElementById('seccion-dinamica'));
}

function addHormigaExpense() {
  var person = getCurrentPersonEconomy();
  var nameEl = document.getElementById('hormiga-name');
  var amountEl = document.getElementById('hormiga-amount');
  if (!nameEl || !amountEl) return;

  var amt = toNumberStrict(amountEl.value, NaN);
  if (isNaN(amt) || amt <= 0) return;

  var nowStr = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' });
  person.hormigaLogs.unshift({
    id: "h_" + Date.now(),
    name: nameEl.value.trim() || "Gasto Hormiga",
    amount: amt,
    date: nowStr
  });

  saveEconomyData();
  renderEconomyModule(document.getElementById('seccion-dinamica'));
}

function removeHormigaExpense(id) {
  var person = getCurrentPersonEconomy();
  for (var i = 0; i < person.hormigaLogs.length; i++) {
    if (person.hormigaLogs[i].id === id) {
      person.hormigaLogs.splice(i, 1);
      break;
    }
  }
  saveEconomyData();
  renderEconomyModule(document.getElementById('seccion-dinamica'));
}

function addFixedExpense() {
  var person = getCurrentPersonEconomy();
  var nameEl = document.getElementById('new-fixed-name');
  var amountEl = document.getElementById('new-fixed-amount');
  if (!nameEl || !amountEl) return;

  var nameVal = nameEl.value.trim();
  var amtVal = toNumberStrict(amountEl.value, NaN);
  if (!nameVal || isNaN(amtVal) || amtVal < 0) return;

  person.fixedExpenses.push({
    id: "f_" + Date.now(),
    name: nameVal,
    amount: amtVal,
    type: "fijo"
  });

  saveEconomyData();
  renderEconomyModule(document.getElementById('seccion-dinamica'));
}

function removeFixedExpense(id) {
  var person = getCurrentPersonEconomy();
  for (var i = 0; i < person.fixedExpenses.length; i++) {
    if (person.fixedExpenses[i].id === id) {
      person.fixedExpenses.splice(i, 1);
      break;
    }
  }
  saveEconomyData();
  renderEconomyModule(document.getElementById('seccion-dinamica'));
}