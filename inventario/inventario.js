/* =========================================================
   MÓDULO DE INVENTARIO (TARJETAS POR ZONA + AJUSTE + BORRADO)
   ========================================================= */

var currentInvZoneFilter = "todas";

function setInvZoneFilter(zone) {
  currentInvZoneFilter = zone || "todas";
  renderInventoryModule(document.getElementById('seccion-dinamica'));
}

function defaultInventoryRestockAt(unit, name) {
  var normalizedUnit = typeof normalizeInventoryUnit === "function" ? normalizeInventoryUnit(unit) : String(unit || "ud");
  if (normalizedUnit === "kg") return 0.25;
  if (normalizedUnit === "g" || normalizedUnit === "ml") return 250;
  return /huevo/i.test(String(name || "")) ? 4 : 1;
}

function addInventoryItem() {
  var nameEl = document.getElementById('inv-new-name');
  var qtyEl = document.getElementById('inv-new-qty');
  var unitEl = document.getElementById('inv-new-unit');
  var zoneEl = document.getElementById('inv-new-zone');
  var minEl = document.getElementById('inv-new-min');
  if (!nameEl || !qtyEl) return;

  var name = nameEl.value.trim();
  var qty = parseFloat(String(qtyEl.value || "1").replace(',', '.'));
  if (!name || isNaN(qty) || qty <= 0) return;

  var unit = unitEl ? unitEl.value : "ud";
  var zone = zoneEl ? zoneEl.value : "Nevera 🧊";
  var minRaw = minEl ? String(minEl.value || "").trim() : "";
  var minQty = minRaw ? parseFloat(minRaw.replace(",", ".")) : defaultInventoryRestockAt(unit, name);
  if (!isFinite(minQty) || minQty < 0) return;

  var existing = null;
  for (var i = 0; i < inventoryData.length; i++) {
    if (String(inventoryData[i].name || "").toLowerCase() === name.toLowerCase()) {
      existing = inventoryData[i];
      break;
    }
  }

  if (existing) {
    existing.qty = Math.round(((parseFloat(existing.qty) || 0) + qty) * 1000) / 1000;
    existing.zone = zone;
    existing.unit = unit;
    existing.minQty = minQty;
  } else {
    inventoryData.unshift({
      id: "inv_" + Date.now(),
      name: name,
      qty: qty,
      unit: unit,
      zone: zone,
      minQty: minQty
    });
  }

  if (typeof saveInventory === "function") saveInventory();
  if (typeof syncLowStockInventoryToShopping === "function") syncLowStockInventoryToShopping();
  nameEl.value = "";
  qtyEl.value = "1";
  if (minEl) minEl.value = "";
  renderInventoryModule(document.getElementById('seccion-dinamica'));
}

function updateInventoryRestockThreshold(id) {
  var item = inventoryData.find(function(entry) { return entry && String(entry.id) === String(id); });
  var input = document.getElementById('inv-min-' + id);
  if (!item || !input) return;

  var raw = String(input.value || "").trim();
  var value = raw ? Number(raw.replace(",", ".")) : NaN;
  if (!isFinite(value) || value < 0) {
    alert("Indica un mínimo válido (0 desactiva el aviso automático).");
    return;
  }
  item.minQty = value;
  if (typeof saveInventory === "function") saveInventory();
  if (typeof syncLowStockInventoryToShopping === "function") syncLowStockInventoryToShopping();
  renderInventoryModule(document.getElementById('seccion-dinamica'));
}

function adjustInventoryQty(id, delta) {
  for (var i = 0; i < inventoryData.length; i++) {
    if (inventoryData[i].id === id) {
      var item = inventoryData[i];
      var unit = typeof normalizeInventoryUnit === "function"
        ? normalizeInventoryUnit(item.unit || "ud") : (item.unit || "ud");
      var actualDelta = delta;
      if ((unit === "g" || unit === "ml") && Math.abs(delta) === 1) actualDelta = delta > 0 ? 50 : -50;
      if (unit === "kg" && Math.abs(delta) === 1) actualDelta = delta > 0 ? 0.25 : -0.25;

      var nextQty = Math.round(((parseFloat(item.qty) || 0) + actualDelta) * 1000) / 1000;
      var threshold = typeof getInventoryReorderThreshold === "function"
        ? getInventoryReorderThreshold(item) : defaultInventoryRestockAt(unit, item.name);
      if (nextQty <= 0) {
        if (typeof addMissingIngredientsToShopping === "function") addMissingIngredientsToShopping([item.name]);
        inventoryData.splice(i, 1);
      } else {
        item.qty = nextQty;
        if (threshold > 0 && nextQty <= threshold && typeof addMissingIngredientsToShopping === "function") {
          addMissingIngredientsToShopping([item.name]);
        }
      }
      break;
    }
  }
  if (typeof saveInventory === "function") saveInventory();
  if (typeof syncLowStockInventoryToShopping === "function") syncLowStockInventoryToShopping();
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
    var zoneValue = zones[z];
    var label = zoneValue === "todas" ? "📦 Todo" : zoneValue;
    var activeStyle = currentInvZoneFilter === zoneValue ? 'background:var(--accent); color:white; border-color:var(--accent);' : '';
    filterHtml += '<button type="button" class="btn-secondary" style="' + activeStyle + '" onclick="setInvZoneFilter(\'' + escapeAttr(zoneValue) + '\')">' + escapeAttr(label) + '</button>';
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
      var item = filteredItems[i];
      var unit = item.unit || "ud";
      var unitLabel = " " + unit;
      var minimum = typeof getInventoryReorderThreshold === "function"
        ? getInventoryReorderThreshold(item) : defaultInventoryRestockAt(unit, item.name);
      var minimumText = minimum > 0 ? ("≤ " + minimum + " " + unit) : "aviso desactivado";
      gridHtml += '' +
        '<div class="inventory-card">' +
          '<div>' +
            '<div class="inv-name">' + escapeAttr(item.name) + '</div>' +
            '<div class="inv-qty">' + escapeAttr(item.zone || "Nevera 🧊") + ' · <b>' + item.qty + escapeAttr(unitLabel) + '</b></div>' +
            '<div style="display:flex;align-items:center;gap:.3rem;flex-wrap:wrap;margin-top:.4rem;font-size:.68rem;color:var(--text-muted);">' +
              '<label for="inv-min-' + escapeAttr(item.id) + '">Añadir a Compra al quedar en</label>' +
              '<input id="inv-min-' + escapeAttr(item.id) + '" type="number" min="0" step="any" value="' + minimum + '" aria-label="Mínimo de reposición para ' + escapeAttr(item.name) + '" style="width:68px;padding:.25rem;border:1px solid var(--border);border-radius:6px;background:var(--bg-primary);color:var(--text-main);">' +
              '<span>' + escapeAttr(unit) + '</span>' +
              '<button type="button" class="inv-btn-mini" onclick="updateInventoryRestockThreshold(\'' + escapeAttr(item.id) + '\')" title="Guardar mínimo de reposición">✓</button>' +
            '</div>' +
          '</div>' +
          '<div class="inv-actions">' +
            '<button type="button" class="inv-btn-mini" title="Restar" onclick="adjustInventoryQty(\'' + escapeAttr(item.id) + '\', -1)">−</button>' +
            '<button type="button" class="inv-btn-mini" title="Sumar" onclick="adjustInventoryQty(\'' + escapeAttr(item.id) + '\', 1)">+</button>' +
            '<button type="button" class="inv-btn-mini" title="Enviar a Compra" onclick="sendItemToShopping(\'' + escapeAttr(item.name) + '\')">🛒</button>' +
            '<button type="button" class="inv-btn-mini" title="Borrar producto" style="color:#f87171;" onclick="removeInventoryItemDirect(\'' + escapeAttr(item.id) + '\')">🗑️</button>' +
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
        '<input type="number" id="inv-new-qty" class="profile-input" value="1" min="0.01" step="any" aria-label="Cantidad">' +
        '<select id="inv-new-unit" class="profile-input" aria-label="Unidad">' +
          '<option value="ud">ud</option>' +
          '<option value="g">g</option>' +
          '<option value="kg">kg</option>' +
          '<option value="ml">ml</option>' +
        '</select>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1.4fr auto;gap:.4rem;align-items:end;">' +
        '<select id="inv-new-zone" class="profile-input" aria-label="Zona de almacenamiento">' +
          '<option value="Nevera 🧊">Nevera 🧊</option>' +
          '<option value="Despensa 🥫">Despensa 🥫</option>' +
          '<option value="Congelador ❄️">Congelador ❄️</option>' +
        '</select>' +
        '<label style="font-size:.7rem;color:var(--text-muted);">Avisar al bajar de (vacío usa el mínimo sugerido)' +
          '<input type="number" id="inv-new-min" class="profile-input" min="0" step="any" placeholder="Automático según unidad" style="margin-top:.2rem;">' +
        '</label>' +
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
window.updateInventoryRestockThreshold = updateInventoryRestockThreshold;
window.adjustInventoryQty = adjustInventoryQty;
window.removeInventoryItemDirect = removeInventoryItemDirect;
window.sendItemToShopping = sendItemToShopping;