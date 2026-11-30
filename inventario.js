/* =========================================================
   MÓDULO DE INVENTARIO (TARJETAS POR ZONA + AJUSTE + BORRADO)
   ========================================================= */

var currentInvZoneFilter = "todas";

function setInvZoneFilter(zone) {
  currentInvZoneFilter = zone || "todas";
  renderInventoryModule(document.getElementById('seccion-dinamica'));
}

function addInventoryItem() {
  var nameEl = document.getElementById('inv-new-name');
  var qtyEl = document.getElementById('inv-new-qty');
  var unitEl = document.getElementById('inv-new-unit');
  var zoneEl = document.getElementById('inv-new-zone');
  if (!nameEl || !qtyEl) return;

  var name = nameEl.value.trim();
  var qty = parseFloat(String(qtyEl.value || "1").replace(',', '.'));
  if (!name || isNaN(qty) || qty <= 0) return;

  var unit = unitEl ? unitEl.value : "ud";
  var zone = zoneEl ? zoneEl.value : "Nevera 🧊";

  var existing = null;
  for (var i = 0; i < inventoryData.length; i++) {
    if (String(inventoryData[i].name || "").toLowerCase() === name.toLowerCase()) {
      existing = inventoryData[i];
      break;
    }
  }

  if (existing) {
    existing.qty = Math.round(((parseFloat(existing.qty) || 0) + qty) * 100) / 100;
    existing.zone = zone;
    existing.unit = unit;
  } else {
    inventoryData.unshift({
      id: "inv_" + Date.now(),
      name: name,
      qty: qty,
      unit: unit,
      zone: zone
    });
  }

  if (typeof saveInventory === "function") saveInventory();
  nameEl.value = "";
  qtyEl.value = "1";
  renderInventoryModule(document.getElementById('seccion-dinamica'));
}

function adjustInventoryQty(id, delta) {
  for (var i = 0; i < inventoryData.length; i++) {
    if (inventoryData[i].id === id) {
      var item = inventoryData[i];
      var unit = item.unit || "ud";
      var actualDelta = delta;
      if (unit === "g" && Math.abs(delta) === 1) {
        actualDelta = delta > 0 ? 50 : -50;
      }
      var nextQty = Math.round(((parseFloat(item.qty) || 0) + actualDelta) * 100) / 100;
      if (nextQty <= 0) {
        inventoryData.splice(i, 1);
      } else {
        item.qty = nextQty;
      }
      break;
    }
  }
  if (typeof saveInventory === "function") saveInventory();
  renderInventoryModule(document.getElementById('seccion-dinamica'));
}

function removeInventoryItemDirect(id) {
  if (typeof deleteInventoryItem === "function") {
    deleteInventoryItem(id);
    return;
  }
  for (var i = 0; i < inventoryData.length; i++) {
    if (inventoryData[i].id === id) {
      inventoryData.splice(i, 1);
      break;
    }
  }
  if (typeof saveInventory === "function") saveInventory();
  renderInventoryModule(document.getElementById('seccion-dinamica'));
}

function sendItemToShopping(name) {
  if (typeof addMissingIngredientsToShopping === "function") {
    var added = addMissingIngredientsToShopping([name]);
    alert(added > 0 ? ("🛒 '" + name + "' añadido a la Lista de la Compra.") : ("ℹ️ '" + name + "' ya está en la Lista de la Compra."));
  }
}

function renderInventoryModule(container) {
  var host = container || document.getElementById('seccion-dinamica');
  if (!host) return;

  var zones = ["todas", "Nevera 🧊", "Despensa 🥫", "Congelador ❄️"];
  var filterHtml = '<div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-bottom:0.85rem;">';
  for (var z = 0; z < zones.length; z++) {
    var zVal = zones[z];
    var label = zVal === "todas" ? "📦 Todo" : zVal;
    var activeStyle = currentInvZoneFilter === zVal ? 'background:var(--accent); color:white; border-color:var(--accent);' : '';
    filterHtml += '<button type="button" class="btn-secondary" style="' + activeStyle + '" onclick="setInvZoneFilter(\'' + escapeAttr(zVal) + '\')">' + escapeAttr(label) + '</button>';
  }
  filterHtml += '</div>';

  var filteredItems = inventoryData.filter(function(item) {
    if (!item || (parseFloat(item.qty) || 0) <= 0) return false;
    if (currentInvZoneFilter === "todas") return true;
    return (item.zone || "Nevera 🧊") === currentInvZoneFilter;
  });

  var gridHtml = '<div class="inventory-grid">';
  if (filteredItems.length === 0) {
    gridHtml += '<p style="font-size:0.8rem; color:var(--text-muted); grid-column:1/-1;">No hay productos en este filtro.</p>';
  } else {
    for (var i = 0; i < filteredItems.length; i++) {
      var it = filteredItems[i];
      var unitLabel = it.unit ? (" " + it.unit) : "";
      gridHtml += '' +
        '<div class="inventory-card">' +
          '<div>' +
            '<div class="inv-name">' + escapeAttr(it.name) + '</div>' +
            '<div class="inv-qty">' + escapeAttr(it.zone || "Nevera 🧊") + ' · <b>' + it.qty + escapeAttr(unitLabel) + '</b></div>' +
          '</div>' +
          '<div class="inv-actions">' +
            '<button type="button" class="inv-btn-mini" title="Restar" onclick="adjustInventoryQty(\'' + escapeAttr(it.id) + '\', -1)">−</button>' +
            '<button type="button" class="inv-btn-mini" title="Sumar" onclick="adjustInventoryQty(\'' + escapeAttr(it.id) + '\', 1)">+</button>' +
            '<button type="button" class="inv-btn-mini" title="Enviar a Compra" onclick="sendItemToShopping(\'' + escapeAttr(it.name) + '\')">🛒</button>' +
            '<button type="button" class="inv-btn-mini" title="Borrar producto" style="color:#f87171;" onclick="removeInventoryItemDirect(\'' + escapeAttr(it.id) + '\')">🗑️</button>' +
          '</div>' +
        '</div>';
    }
  }
  gridHtml += '</div>';

  var html = '' +
    '<div class="card" style="margin-bottom:0.85rem;">' +
      '<h4 style="font-size:0.88rem; color:var(--accent); margin-bottom:0.55rem;">➕ Añadir o Sumar al Inventario</h4>' +
      '<div style="display:grid; grid-template-columns:1.6fr 0.7fr 0.7fr; gap:0.4rem; margin-bottom:0.45rem;">' +
        '<input type="text" id="inv-new-name" class="profile-input" placeholder="Ej. Arroz, Huevos, Avena...">' +
        '<input type="number" id="inv-new-qty" class="profile-input" value="1" min="0.5" step="any">' +
        '<select id="inv-new-unit" class="profile-input">' +
          '<option value="ud">ud</option>' +
          '<option value="g">g</option>' +
          '<option value="ml">ml</option>' +
        '</select>' +
      '</div>' +
      '<div style="display:flex; gap:0.4rem;">' +
        '<select id="inv-new-zone" class="profile-input" style="flex:1;">' +
          '<option value="Nevera 🧊">Nevera 🧊</option>' +
          '<option value="Despensa 🥫">Despensa 🥫</option>' +
          '<option value="Congelador ❄️">Congelador ❄️</option>' +
        '</select>' +
        '<button type="button" class="btn-submit" onclick="addInventoryItem()">Guardar</button>' +
      '</div>' +
    '</div>' +
    filterHtml +
    gridHtml;

  host.innerHTML = html;
}

window.renderInventoryModule = renderInventoryModule;
window.setInvZoneFilter = setInvZoneFilter;
window.addInventoryItem = addInventoryItem;
window.adjustInventoryQty = adjustInventoryQty;
window.removeInventoryItemDirect = removeInventoryItemDirect;
window.sendItemToShopping = sendItemToShopping;