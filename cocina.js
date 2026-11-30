/* =========================================================
   COCINA INTELIGENTE (INVENTARIO + EXTRAS AL COCINAR + % + COMPRA)
   - Mantiene desplegable (<select>), % disponible, barra, descontar y enviar a Compra
   - Permite añadir ingredientes del inventario a una receta para descontarlos al cocinar
   ========================================================= */

var STORAGE_KEY_KITCHEN_MOMENT = "fpc_kitchen_moment_select_v1";
var STORAGE_KEY_KITCHEN_EXTRAS = "fpc_kitchen_recipe_extras_v1";

function loadKitchenMoment() {
  try {
    var saved = localStorage.getItem(STORAGE_KEY_KITCHEN_MOMENT);
    if (saved) return saved;
  } catch (e) {}
  return "todos";
}

function loadKitchenExtras() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_KITCHEN_EXTRAS);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch (e) {}
  return {};
}

var currentKitchenMoment = loadKitchenMoment();
var recipeExtraIngredients = loadKitchenExtras();
var activeIngredientPickerRecipeId = null;

function saveKitchenExtras() {
  try {
    localStorage.setItem(STORAGE_KEY_KITCHEN_EXTRAS, JSON.stringify(recipeExtraIngredients));
  } catch (e) {}
}

var KITCHEN_RECIPES_DB = [
  /* DESAYUNO */
  {
    id: "des_1",
    name: "Tortitas Proteicas de Avena y Plátano",
    moment: "desayuno",
    style: "Dulce · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "avena", deduct: 60 },
      { key: "platano", deduct: 1 },
      { key: "huevos", deduct: 2 }
    ],
    steps: "Tritura o mezcla bien la avena, el plátano y los huevos (añade un cacito de proteína o un chorrito de leche si quieres más cremosidad). Vierte porciones en sartén antiadherente a fuego medio unos 2 min por lado hasta dorar."
  },
  {
    id: "des_2",
    name: "Revuelto Salado de Huevos con Pollo y Aguacate",
    moment: "desayuno",
    style: "Salado · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "huevos", deduct: 2 },
      { key: "pollo", deduct: 1 },
      { key: "aguacate", deduct: 1 }
    ],
    steps: "Pica el pollo cocido o a la plancha en dados pequeños. Bate los huevos con una pizca de sal y cuájalos a fuego suave removiendo; incorpora el pollo al final y sirve junto a láminas o dados de aguacate."
  },
  {
    id: "des_3",
    name: "Gachas / Porridge Cremoso de Avena",
    moment: "desayuno",
    style: "Dulce · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "avena", deduct: 70 },
      { key: "leche", deduct: 150 }
    ],
    steps: "Pon la avena y la leche en un cazo a fuego medio y remueve durante 4-6 minutos hasta que espese y quede cremosa. Retira del fuego antes de añadir proteína en polvo o canela para que no se apelmace."
  },
  {
    id: "des_4",
    name: "Tostada Integral con Huevo y Verduras",
    moment: "desayuno",
    style: "Salado · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "pan", deduct: 2 },
      { key: "huevos", deduct: 2 },
      { key: "verduras", deduct: 80 }
    ],
    steps: "Tuesta las rebanadas de pan. En una sartén con unas gotas de aceite, saltea brevemente las verduras picadas y haz el huevo a la plancha o revuelto; colócalo todo sobre la tostada."
  },
  {
    id: "des_5",
    name: "Bol Proteico con Yogur, Avena y Fruta",
    moment: "desayuno",
    style: "Dulce · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "yogur", deduct: 1 },
      { key: "avena", deduct: 40 },
      { key: "platano", deduct: 1 }
    ],
    steps: "Coloca el yogur en un bol, mezcla o espolvorea la avena (si usas copos suaves o proteína en polvo, remueve bien) y corona con el plátano en rodajas."
  },

  /* ALMUERZO */
  {
    id: "alm_1",
    name: "Arroz Integral Salteado con Pollo y Verduras",
    moment: "almuerzo",
    style: "Batch Tupper · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "arroz", deduct: 100 },
      { key: "pollo", deduct: 1 },
      { key: "verduras", deduct: 100 }
    ],
    steps: "Cuece el arroz integral y escúrrelo. Dora el pollo en trozos en sartén con un poco de aceite, suma las verduras cortadas hasta que estén tiernas y saltea todo junto con el arroz unos 3 minutos."
  },
  {
    id: "alm_2",
    name: "Pasta con Pollo y Verduras al Gusto",
    moment: "almuerzo",
    style: "Completo · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "pasta", deduct: 100 },
      { key: "pollo", deduct: 1 },
      { key: "verduras", deduct: 80 }
    ],
    steps: "Hierve la pasta en agua con sal hasta dejarla al dente. Mientras tanto, saltea el pollo troceado y las verduras; escurre la pasta y mézclala en la sartén para que tome sabor."
  },
  {
    id: "alm_3",
    name: "Arroz con Huevo, Verduras y Atún",
    moment: "almuerzo",
    style: "Exprés · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "arroz", deduct: 100 },
      { key: "huevos", deduct: 2 },
      { key: "verduras", deduct: 80 }
    ],
    steps: "Saltea las verduras con el arroz ya cocido, aparta a un lado de la sartén y cuaja los huevos revueltos; intégralo todo y añade el atún escurrido al final."
  },
  {
    id: "alm_4",
    name: "Guiso Casero de Carne con Patatas y Verduras",
    moment: "almuerzo",
    style: "Tradicional · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "carne", deduct: 150 },
      { key: "patata", deduct: 2 },
      { key: "verduras", deduct: 100 }
    ],
    steps: "Sella la carne troceada en olla, añade las verduras y la patata chascada, cubre con agua o caldo y cuece a fuego lento tapado hasta que la carne y la patata estén tiernas."
  },

  /* MERIENDA */
  {
    id: "mer_1",
    name: "Crema / Batido Espeso de Avena y Plátano",
    moment: "merienda",
    style: "Dulce · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "avena", deduct: 35 },
      { key: "platano", deduct: 1 },
      { key: "leche", deduct: 150 }
    ],
    steps: "Mezcla o tritura la avena, el plátano maduro y la leche (o bebida elegida) hasta obtener una textura homogénea; si añades proteína en polvo, mézclala al final para evitar grumos."
  },
  {
    id: "mer_2",
    name: "Tortilla Fina Rellena de Pavo o Queso",
    moment: "merienda",
    style: "Salado · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "huevos", deduct: 2 },
      { key: "pavo", deduct: 2 }
    ],
    steps: "Bate los huevos, extiéndelos en sartén antiadherente a fuego medio-bajo hasta cuajar la base, coloca las lonchas de pavo (o queso) en la mitad y dobla antes de retirar."
  },
  {
    id: "mer_3",
    name: "Yogur Cremoso con Nueces y Toque Dulce",
    moment: "merienda",
    style: "Dulce · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "yogur", deduct: 1 },
      { key: "nueces", deduct: 20 }
    ],
    steps: "Sirve el yogur bien frío en un cuenco y añade las nueces troceadas por encima; puedes rematar con canela, cacao puro o edulcorante al gusto."
  },

  /* CENA */
  {
    id: "cen_1",
    name: "Salmonete a la Plancha con Ensalada y Aguacate",
    moment: "cena",
    style: "Ligero · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "salmonete", deduct: 1 },
      { key: "verduras", deduct: 100 },
      { key: "aguacate", deduct: 1 }
    ],
    steps: "Sazona el salmonete y márcalo a la plancha unos 3-4 minutos por cada lado hasta que la piel quede crujiente; sírvelo con ensalada de verduras y aguacate aliñada con limón y aceite."
  },
  {
    id: "cen_2",
    name: "Revuelto de Huevos con Verduras y Atún",
    moment: "cena",
    style: "Rápido · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "huevos", deduct: 2 },
      { key: "verduras", deduct: 100 },
      { key: "atun", deduct: 1 }
    ],
    steps: "Saltea las verduras picadas a fuego medio, incorpora el atún escurrido un minuto y vierte los huevos batidos removiendo suavemente hasta que queden jugosos."
  },
  {
    id: "cen_3",
    name: "Pollo a la Plancha con Verduras Salteadas",
    moment: "cena",
    style: "Proteico · ⚡ Cocina Inteligente",
    ingredients: [
      { key: "pollo", deduct: 1 },
      { key: "verduras", deduct: 120 }
    ],
    steps: "Cocina la pechuga de pollo a la plancha hasta dorar por ambos lados y que quede jugosa por dentro; acompáñala de las verduras salteadas con sal, ajo o especias."
  }
];

function normalizeIng(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getAvailableInventoryItems() {
  if (typeof inventoryData === "undefined" || !Array.isArray(inventoryData)) return [];
  return inventoryData.filter(function(it) {
    return it && it.name && (parseFloat(it.qty) || 0) > 0;
  });
}

function findMatchingInventoryItem(ingKey) {
  var items = getAvailableInventoryItems();
  var kNorm = normalizeIng(ingKey);
  var kSing = kNorm.endsWith("s") && kNorm.length > 3 ? kNorm.slice(0, -1) : kNorm;

  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var iNorm = normalizeIng(it.name);
    if (iNorm.indexOf(kNorm) !== -1 || kNorm.indexOf(iNorm) !== -1 || iNorm.indexOf(kSing) !== -1) {
      return it;
    }
  }
  return null;
}

function getRecipeExtras(recipeId) {
  var arr = recipeExtraIngredients[recipeId];
  return Array.isArray(arr) ? arr : [];
}

function getAllRecipeIngredients(recipe) {
  var base = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
  var extras = getRecipeExtras(recipe.id);
  var merged = [];

  for (var i = 0; i < base.length; i++) {
    merged.push({
      key: base[i].key,
      label: base[i].key,
      deduct: base[i].deduct,
      isExtra: false
    });
  }

  for (var j = 0; j < extras.length; j++) {
    var ex = extras[j];
    var alreadyInBase = merged.some(function(m) {
      return normalizeIng(m.key) === normalizeIng(ex.key);
    });
    if (!alreadyInBase) {
      merged.push({
        key: ex.key,
        label: ex.label || ex.key,
        deduct: ex.deduct || 1,
        isExtra: true
      });
    }
  }

  return merged;
}

function evaluateRecipe(recipe) {
  var reqs = getAllRecipeIngredients(recipe);
  if (reqs.length === 0) return { pct: 100, have: [], missing: [], extras: [] };

  var have = [];
  var missing = [];
  var extras = [];

  for (var i = 0; i < reqs.length; i++) {
    var ing = reqs[i];
    if (ing.isExtra) extras.push(ing.label);
    if (findMatchingInventoryItem(ing.key)) {
      have.push(ing.label);
    } else {
      missing.push(ing.label);
    }
  }

  return {
    pct: Math.round((have.length / reqs.length) * 100),
    have: have,
    missing: missing,
    extras: extras
  };
}

function classifyIngredientRole(name) {
  var n = normalizeIng(name);
  if (n.indexOf("avena") !== -1 || n.indexOf("proteina") !== -1 || n.indexOf("yogur") !== -1 || n.indexOf("platano") !== -1 || n.indexOf("fresa") !== -1 || n.indexOf("cacao") !== -1 || n.indexOf("canela") !== -1 || n.indexOf("leche") !== -1) {
    return "sweet_breakfast";
  }
  if (n.indexOf("pollo") !== -1 || n.indexOf("pavo") !== -1 || n.indexOf("carne") !== -1 || n.indexOf("salmon") !== -1 || n.indexOf("salmonete") !== -1 || n.indexOf("atun") !== -1 || n.indexOf("huevo") !== -1) {
    return "savory_protein";
  }
  if (n.indexOf("arroz") !== -1 || n.indexOf("pasta") !== -1 || n.indexOf("patata") !== -1 || n.indexOf("pan") !== -1) {
    return "carb_base";
  }
  if (n.indexOf("verdura") !== -1 || n.indexOf("espinaca") !== -1 || n.indexOf("aguacate") !== -1 || n.indexOf("tomate") !== -1) {
    return "veggie";
  }
  return "other";
}

function buildDynamicInventorySuggestions(momentFilter) {
  var items = getAvailableInventoryItems();
  if (items.length === 0) return [];

  var sweetItems = [];
  var savoryProteins = [];
  var carbItems = [];
  var veggieItems = [];

  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var role = classifyIngredientRole(it.name);
    if (role === "sweet_breakfast") sweetItems.push(it);
    else if (role === "savory_protein") savoryProteins.push(it);
    else if (role === "carb_base") carbItems.push(it);
    else if (role === "veggie") veggieItems.push(it);
  }

  var suggestions = [];

  if (sweetItems.length >= 2 && (momentFilter === "todos" || momentFilter === "desayuno" || momentFilter === "merienda")) {
    var s1 = sweetItems[0];
    var s2 = sweetItems[1];
    var hasAvena = normalizeIng(s1.name).indexOf("avena") !== -1 || normalizeIng(s2.name).indexOf("avena") !== -1;
    var hasProt = normalizeIng(s1.name).indexOf("proteina") !== -1 || normalizeIng(s2.name).indexOf("proteina") !== -1;

    var sweetSteps = "";
    if (hasAvena && hasProt) {
      sweetSteps = "Mezcla la avena con un poco de agua o bebida hasta formar una masa/gachas y, cuando esté a tu gusto (o templada para no hacer grumos), incorpora la proteína en polvo removiendo bien; si tienes huevo o fruta, puedes añadirlos desde el botón de ingredientes para dar más cuerpo.";
    } else if (hasAvena) {
      sweetSteps = "Hidrata o cuece " + s1.name + " con " + s2.name + " a fuego suave removiendo hasta lograr una textura cremosa o de tortita/bol, ajustando el líquido según prefieras más espeso o ligero.";
    } else {
      sweetSteps = "Mezcla " + s1.name + " con " + s2.name + " en un bol o batidora hasta obtener una crema o mezcla homogénea y sírvela al momento.";
    }

    suggestions.push({
      id: "dyn_sweet_1",
      name: "Preparación Dulce de " + s1.name + " con " + s2.name,
      moment: (momentFilter === "merienda") ? "merienda" : "desayuno",
      style: "Receta Dinámica Dulce · ⚡ Cocina Inteligente",
      ingredients: [
        { key: normalizeIng(s1.name), deduct: 1 },
        { key: normalizeIng(s2.name), deduct: 1 }
      ],
      steps: sweetSteps,
      isDynamic: true
    });
  }

  if (savoryProteins.length >= 1 && (momentFilter === "todos" || momentFilter === "almuerzo" || momentFilter === "cena" || momentFilter === "desayuno")) {
    var prot = savoryProteins[0];
    var side = carbItems.length > 0 ? carbItems[0] : (veggieItems.length > 0 ? veggieItems[0] : (savoryProteins.length > 1 ? savoryProteins[1] : null));

    if (side) {
      var isCarb = carbItems.indexOf(side) !== -1;
      var savorySteps = isCarb
        ? ("Cocina " + side.name + " hasta su punto y haz " + prot.name + " a la plancha o salteado en sartén con un toque de aceite y especias; mézclalos en el plato o tupper y añade verduras si tienes a mano.")
        : ("Cocina " + prot.name + " a la plancha o en sartén y acompáñalo con " + side.name + " preparado al gusto (salteado, en ensalada o al vapor) para un plato equilibrado.");

      suggestions.push({
        id: "dyn_savory_1",
        name: prot.name + " con " + side.name,
        moment: (momentFilter === "cena") ? "cena" : "almuerzo",
        style: "Receta Dinámica Salada · ⚡ Cocina Inteligente",
        ingredients: [
          { key: normalizeIng(prot.name), deduct: 1 },
          { key: normalizeIng(side.name), deduct: 1 }
        ],
        steps: savorySteps,
        isDynamic: true
      });
    } else {
      suggestions.push({
        id: "dyn_savory_solo",
        name: prot.name + " a la Plancha / Salteado",
        moment: (momentFilter === "cena") ? "cena" : "almuerzo",
        style: "Receta Exprés · ⚡ Cocina Inteligente",
        ingredients: [
          { key: normalizeIng(prot.name), deduct: 1 }
        ],
        steps: "Cocina " + prot.name + " en sartén antiadherente o plancha a fuego medio con una pizca de sal y tus especias favoritas hasta que quede bien hecho y jugoso.",
        isDynamic: true
      });
    }
  }

  return suggestions;
}

function onKitchenMomentChange(val) {
  currentKitchenMoment = val || "todos";
  try { localStorage.setItem(STORAGE_KEY_KITCHEN_MOMENT, currentKitchenMoment); } catch (e) {}
  renderKitchenModule(document.getElementById('seccion-dinamica'));
}

function formatMomentLabel(m) {
  if (m === "desayuno") return "Desayuno";
  if (m === "almuerzo") return "Almuerzo";
  if (m === "merienda") return "Merienda";
  if (m === "cena") return "Cena";
  return "Todos";
}

function findRecipeById(recipeId) {
  for (var i = 0; i < KITCHEN_RECIPES_DB.length; i++) {
    if (KITCHEN_RECIPES_DB[i].id === recipeId) return KITCHEN_RECIPES_DB[i];
  }
  var dyn = buildDynamicInventorySuggestions(currentKitchenMoment);
  for (var j = 0; j < dyn.length; j++) {
    if (dyn[j].id === recipeId) return dyn[j];
  }
  return null;
}

function toggleRecipeIngredientPicker(recipeId) {
  if (activeIngredientPickerRecipeId === recipeId) {
    activeIngredientPickerRecipeId = null;
  } else {
    activeIngredientPickerRecipeId = recipeId;
  }
  renderKitchenModule(document.getElementById('seccion-dinamica'));
}

function toggleExtraIngredientOnRecipe(recipeId, invItemName) {
  var currentExtras = getRecipeExtras(recipeId).slice();
  var normName = normalizeIng(invItemName);
  var foundIdx = -1;

  for (var i = 0; i < currentExtras.length; i++) {
    if (normalizeIng(currentExtras[i].key) === normName) {
      foundIdx = i;
      break;
    }
  }

  if (foundIdx !== -1) {
    currentExtras.splice(foundIdx, 1);
  } else {
    currentExtras.push({
      key: normName,
      label: invItemName,
      deduct: 1
    });
  }

  recipeExtraIngredients[recipeId] = currentExtras;
  saveKitchenExtras();
  renderKitchenModule(document.getElementById('seccion-dinamica'));
}

function cookRecipeAndDiscount(recipeId) {
  var recipe = findRecipeById(recipeId);
  if (!recipe || typeof inventoryData === "undefined") return;

  var allIngs = getAllRecipeIngredients(recipe);
  var discounted = [];

  for (var i = 0; i < allIngs.length; i++) {
    var req = allIngs[i];
    var matched = findMatchingInventoryItem(req.key);
    if (matched) {
      var currentQty = parseFloat(matched.qty) || 0;
      var amountToTake = (matched.unit === "g" || matched.unit === "ml")
        ? Math.min(currentQty, req.deduct >= 10 ? req.deduct : 50)
        : Math.min(currentQty, req.deduct < 10 ? req.deduct : 1);

      var remaining = Math.round((currentQty - amountToTake) * 100) / 100;
      discounted.push(matched.name + " (-" + amountToTake + (matched.unit ? " " + matched.unit : "") + ")");

      if (remaining <= 0) {
        var idx = inventoryData.indexOf(matched);
        if (idx !== -1) inventoryData.splice(idx, 1);
      } else {
        matched.qty = remaining;
      }
    }
  }

  /* Limpia los extras añadidos de esa preparación tras cocinar y descontar */
  if (recipeExtraIngredients[recipeId]) {
    delete recipeExtraIngredients[recipeId];
    saveKitchenExtras();
  }
  if (activeIngredientPickerRecipeId === recipeId) {
    activeIngredientPickerRecipeId = null;
  }

  if (typeof saveInventory === "function") saveInventory();

  var msg = discounted.length > 0
    ? ("🍽️ '" + recipe.name + "' registrada. Descontado de inventario:\n• " + discounted.join("\n• "))
    : ("🍽️ '" + recipe.name + "' registrada.");

  alert(msg);
  renderKitchenModule(document.getElementById('seccion-dinamica'));
}

function sendRecipeMissingToCompra(recipeId) {
  var recipe = findRecipeById(recipeId);
  if (!recipe) return;

  var evalRes = evaluateRecipe(recipe);
  if (evalRes.missing.length === 0) {
    alert("✅ No te falta ningún ingrediente de '" + recipe.name + "' en tu inventario.");
    return;
  }

  var added = (typeof addMissingIngredientsToShopping === "function")
    ? addMissingIngredientsToShopping(evalRes.missing)
    : 0;

  alert("🛒 Faltantes de '" + recipe.name + "': " + evalRes.missing.join(", ") + (added > 0 ? ("\nSe añadieron " + added + " producto(s) a la Lista de la Compra.") : "\nYa estaban en tu Lista de la Compra."));
}

function renderIngredientPickerBox(recipeId) {
  var invItems = getAvailableInventoryItems();
  var extras = getRecipeExtras(recipeId);

  if (invItems.length === 0) {
    return '' +
      '<div style="margin-top:0.65rem; padding:0.65rem; background:rgba(0,0,0,0.28); border:1px solid var(--border); border-radius:8px; font-size:0.76rem; color:var(--text-muted);">' +
        'No hay ingredientes disponibles en tu inventario ahora mismo.' +
      '</div>';
  }

  var chipsHtml = '<div style="display:flex; flex-wrap:wrap; gap:0.35rem; margin-top:0.45rem;">';
  for (var i = 0; i < invItems.length; i++) {
    var it = invItems[i];
    var isAdded = extras.some(function(ex) { return normalizeIng(ex.key) === normalizeIng(it.name); });
    var activeStyle = isAdded
      ? 'background:rgba(16,185,129,0.22); border-color:#10b981; color:#34d399;'
      : 'background:rgba(255,255,255,0.06); border-color:var(--border); color:var(--text-main);';

    chipsHtml += '' +
      '<button type="button" class="btn-secondary" style="font-size:0.72rem; padding:0.3rem 0.55rem; ' + activeStyle + '" onclick="toggleExtraIngredientOnRecipe(\'' + escapeAttr(recipeId) + '\', \'' + escapeAttr(it.name) + '\')">' +
        (isAdded ? '✓ ' : '+ ') + escapeAttr(it.name) +
      '</button>';
  }
  chipsHtml += '</div>';

  return '' +
    '<div style="margin-top:0.65rem; padding:0.7rem; background:rgba(0,0,0,0.3); border:1px solid var(--border); border-radius:8px;">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">' +
        '<span style="font-size:0.75rem; font-weight:700; color:var(--accent);">Selecciona ingredientes de tu Inventario para sumar y descontar:</span>' +
        '<button type="button" class="inv-btn-mini" onclick="toggleRecipeIngredientPicker(\'' + escapeAttr(recipeId) + '\')">✕</button>' +
      '</div>' +
      chipsHtml +
    '</div>';
}

function renderKitchenModule(container) {
  var host = container || document.getElementById('seccion-dinamica');
  if (!host) return;

  var baseFiltered = KITCHEN_RECIPES_DB.filter(function(rec) {
    if (currentKitchenMoment === "todos") return true;
    return rec.moment === currentKitchenMoment;
  });

  var dynamicOnes = buildDynamicInventorySuggestions(currentKitchenMoment);
  var combinedRecipes = dynamicOnes.concat(baseFiltered);

  var list = combinedRecipes.map(function(rec) {
    var ev = evaluateRecipe(rec);
    return { recipe: rec, pct: ev.pct, have: ev.have, missing: ev.missing, extras: ev.extras };
  }).sort(function(a, b) {
    return b.pct - a.pct;
  });

  var html = '' +
    '<div class="card" style="margin-bottom:0.85rem;">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.6rem; flex-wrap:wrap;">' +
        '<div>' +
          '<h3 style="font-size:1rem; color:var(--accent); margin:0;">⚡ Cocina Inteligente</h3>' +
          '<p style="font-size:0.75rem; color:var(--text-muted); margin-top:0.2rem;">Variedad por momento del día, recetas con tu inventario, extras y % real disponible.</p>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:0.2rem; min-width:145px;">' +
          '<label for="kitchen-moment-select" style="font-size:0.7rem; color:var(--text-muted); font-weight:700;">Momento del día</label>' +
          '<select id="kitchen-moment-select" class="profile-input" style="padding:0.42rem 0.6rem; font-size:0.82rem;" onchange="onKitchenMomentChange(this.value)">' +
            '<option value="todos"' + (currentKitchenMoment === "todos" ? " selected" : "") + '>Todos</option>' +
            '<option value="desayuno"' + (currentKitchenMoment === "desayuno" ? " selected" : "") + '>Desayuno</option>' +
            '<option value="almuerzo"' + (currentKitchenMoment === "almuerzo" ? " selected" : "") + '>Almuerzo</option>' +
            '<option value="merienda"' + (currentKitchenMoment === "merienda" ? " selected" : "") + '>Merienda</option>' +
            '<option value="cena"' + (currentKitchenMoment === "cena" ? " selected" : "") + '>Cena</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
    '</div>';

  for (var i = 0; i < list.length; i++) {
    var item = list[i];
    var r = item.recipe;
    var haveTxt = item.have.length > 0 ? item.have.join(", ") : "Ninguno";
    var missingTxt = item.missing.length > 0 ? item.missing.join(", ") : "Ninguno (¡Todo disponible!)";
    var extrasLine = item.extras.length > 0
      ? '<div style="font-size:0.74rem; color:#34d399; margin-bottom:0.35rem;"><b>Añadidos para descontar:</b> ' + escapeAttr(item.extras.join(", ")) + '</div>'
      : '';

    var pickerHtml = (activeIngredientPickerRecipeId === r.id) ? renderIngredientPickerBox(r.id) : '';

    html += '' +
      '<div class="recipe-card">' +
        '<div class="recipe-header">' +
          '<span class="recipe-title">' + escapeAttr(r.name) + '</span>' +
          '<span class="recipe-match">' + item.pct + '% disponible</span>' +
        '</div>' +
        '<div style="font-size:0.72rem; color:var(--text-muted); margin-bottom:0.35rem;">' +
          '<b>Momento:</b> ' + escapeAttr(formatMomentLabel(r.moment)) +
          (r.style ? (' · <span>' + escapeAttr(r.style) + '</span>') : '') +
        '</div>' +
        '<div class="progress-bar-bg" style="margin-bottom:0.55rem;">' +
          '<div class="progress-bar-fill" style="width:' + item.pct + '%;"></div>' +
        '</div>' +
        '<div style="font-size:0.76rem; margin-bottom:0.22rem;"><b>Tienes:</b> ' + escapeAttr(haveTxt) + '</div>' +
        extrasLine +
        '<div style="font-size:0.76rem; color:var(--text-muted); margin-bottom:0.45rem;"><b>Te falta:</b> ' + escapeAttr(missingTxt) + '</div>' +
        '<p style="font-size:0.78rem; color:var(--text-muted); line-height:1.38; margin-bottom:0.6rem;">' + escapeAttr(r.steps) + '</p>' +
        '<div style="display:flex; gap:0.45rem; flex-wrap:wrap;">' +
          '<button class="btn-submit" style="font-size:0.75rem; padding:0.4rem 0.75rem;" onclick="cookRecipeAndDiscount(\'' + escapeAttr(r.id) + '\')">🍽️ Cocinar y descontar</button>' +
          '<button class="btn-secondary" style="font-size:0.75rem;" onclick="toggleRecipeIngredientPicker(\'' + escapeAttr(r.id) + '\')">➕ Añadir ingredientes</button>' +
          (item.missing.length > 0
            ? '<button class="btn-secondary" style="font-size:0.75rem;" onclick="sendRecipeMissingToCompra(\'' + escapeAttr(r.id) + '\')">🛒 Pasar faltantes a Compra</button>'
            : '') +
        '</div>' +
        pickerHtml +
      '</div>';
  }

  host.innerHTML = html;
}

window.renderKitchenModule = renderKitchenModule;
window.onKitchenMomentChange = onKitchenMomentChange;
window.toggleRecipeIngredientPicker = toggleRecipeIngredientPicker;
window.toggleExtraIngredientOnRecipe = toggleExtraIngredientOnRecipe;
window.cookRecipeAndDiscount = cookRecipeAndDiscount;
window.sendRecipeMissingToCompra = sendRecipeMissingToCompra;