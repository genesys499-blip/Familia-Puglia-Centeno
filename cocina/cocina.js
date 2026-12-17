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
      { key: "verduras", deduct: 80 },
      { key: "atun", deduct: 1 }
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
  return String(text || "").toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

function canonicalIngWord(word) {
  var w = String(word || "");
  if (w.length > 3 && /s$/.test(w)) w = w.slice(0, -1);
  var aliases = { banana: "platano", banano: "platano", yogurt: "yogur",
    papa: "patata", verduras: "verdura", vegetales: "verdura",
    garbanzos: "garbanzo", lentejas: "lenteja", judias: "judia",
    alubias: "judia", frijoles: "judia", setas: "hongo", champinon: "hongo" };
  return aliases[w] || w;
}

function ingredientNamesMatch(a, b) {
  var aa = normalizeIng(a).split(" ").filter(Boolean).map(canonicalIngWord);
  var bb = normalizeIng(b).split(" ").filter(Boolean).map(canonicalIngWord);
  if (!aa.length || !bb.length) return false;
  return aa.every(function(word) { return bb.indexOf(word) !== -1; }) ||
    bb.every(function(word) { return aa.indexOf(word) !== -1; });
}

function normalizeInventoryUnit(unit) {
  var value = normalizeIng(unit);
  if (/^(kg|kilo|kilos|kilogramo|kilogramos)$/.test(value)) return "kg";
  if (/^(g|gr|gramo|gramos)$/.test(value)) return "g";
  if (/^(ml|mililitro|mililitros)$/.test(value)) return "ml";
  if (/^(l|lt|litro|litros)$/.test(value)) return "l";
  return "ud";
}

function inferInventoryUnit(name) {
  var n = normalizeIng(name);
  if (/arroz|verdura|vegetal|pasta|avena|carne|nuez|fruto seco/.test(n)) return "kg";
  if (/leche|bebida|caldo|zumo|jugo/.test(n)) return "l";
  return "ud";
}

function getInventoryUnit(item) {
  return normalizeInventoryUnit(item && item.unit ? item.unit : inferInventoryUnit(item && item.name));
}

function getIngredientDefaultUnit(name) {
  var n = normalizeIng(name);
  if (/leche|bebida|caldo|zumo|jugo/.test(n)) return "ml";
  if (/huevo|platano|banana|aguacate|pan|yogur|salmonete|atun|pavo|patata|queso/.test(n)) return "ud";
  return "g";
}

function getPieceWeightGrams(name) {
  var n = normalizeIng(name);
  if (/huevo/.test(n)) return 50;
  if (/platano|banana/.test(n)) return 120;
  if (/aguacate/.test(n)) return 150;
  if (/pollo|pavo|carne|salmonete|pescado|atun|tofu/.test(n)) return 150;
  if (/patata/.test(n)) return 180;
  if (/pan/.test(n)) return 40;
  if (/yogur|queso/.test(n)) return 125;
  return 100;
}

function convertQuantity(quantity, fromUnit, toUnit, ingredientName) {
  var amount = Number(quantity);
  if (!isFinite(amount)) return null;
  var from = normalizeInventoryUnit(fromUnit), to = normalizeInventoryUnit(toUnit);
  if (from === to) return amount;
  var weight = ["g", "kg"];
  if (weight.indexOf(from) >= 0 && weight.indexOf(to) >= 0) {
    var grams = from === "kg" ? amount * 1000 : amount;
    return to === "kg" ? grams / 1000 : grams;
  }
  var volume = ["ml", "l"];
  if (volume.indexOf(from) >= 0 && volume.indexOf(to) >= 0) {
    var ml = from === "l" ? amount * 1000 : amount;
    return to === "l" ? ml / 1000 : ml;
  }
  if (from === "ud" && weight.indexOf(to) >= 0) {
    var pieceGrams = amount * getPieceWeightGrams(ingredientName);
    return to === "kg" ? pieceGrams / 1000 : pieceGrams;
  }
  if (weight.indexOf(from) >= 0 && to === "ud") {
    var totalGrams = from === "kg" ? amount * 1000 : amount;
    return totalGrams / getPieceWeightGrams(ingredientName);
  }
  if (from === "ud" && volume.indexOf(to) >= 0) {
    var pieceMl = amount * getPieceWeightGrams(ingredientName);
    return to === "l" ? pieceMl / 1000 : pieceMl;
  }
  if (volume.indexOf(from) >= 0 && to === "ud") {
    var totalMl = from === "l" ? amount * 1000 : amount;
    return totalMl / getPieceWeightGrams(ingredientName);
  }
  return null;
}

function getInventoryQty(item) {
  return Math.max(0, Number(String(item && item.qty || 0).replace(",", ".")) || 0);
}

function getAvailableInventoryItems() {
  if (typeof inventoryData === "undefined" || !Array.isArray(inventoryData)) return [];
  return inventoryData.filter(function(item) { return item && item.name && getInventoryQty(item) > 0; });
}

function getMatchingInventoryItems(key) {
  return getAvailableInventoryItems().filter(function(item) {
    return ingredientNamesMatch(key, item.name);
  }).sort(function(a, b) {
    return normalizeIng(a.name) === normalizeIng(key) ? -1 :
      normalizeIng(b.name) === normalizeIng(key) ? 1 : 0;
  });
}

function findMatchingInventoryItem(key) {
  var matches = getMatchingInventoryItems(key);
  return matches.length ? matches[0] : null;
}

function getRecipeExtras(recipeId) {
  var arr = recipeExtraIngredients[recipeId];
  return Array.isArray(arr) ? arr : [];
}

function defaultPortionForItem(item, role) {
  var unit = getInventoryUnit(item);
  if (unit === "kg") return role === "savory_protein" ? 0.15 : role === "sweet_breakfast" ? 0.05 : 0.1;
  if (unit === "g") return role === "savory_protein" ? 150 : role === "sweet_breakfast" ? 50 : 100;
  if (unit === "l") return 0.15;
  if (unit === "ml") return 150;
  return /huevo/i.test(normalizeIng(item && item.name)) ? 2 : 1;
}

function makeInventoryRecipeIngredient(item) {
  return {
    key: item.name, label: item.name,
    deduct: defaultPortionForItem(item, classifyIngredientRole(item.name)),
    unit: getInventoryUnit(item), isExtra: false
  };
}

function getAllRecipeIngredients(recipe) {
  var base = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
  var extras = getRecipeExtras(recipe.id);
  var merged = [];

  for (var i = 0; i < base.length; i++) {
    var unit = base[i].unit || getIngredientDefaultUnit(base[i].key);
    var amount = Number(base[i].deduct) || 1;
    if (unit === "g" && amount > 0 && amount < 10) amount *= getPieceWeightGrams(base[i].key);
    merged.push({ key: base[i].key, label: base[i].label || base[i].key, deduct: amount, unit: unit, isExtra: false });
  }

  for (var j = 0; j < extras.length; j++) {
    var extra = extras[j];
    var item = findMatchingInventoryItem(extra.key);
    var alreadyInBase = merged.some(function(ingredient) { return ingredientNamesMatch(ingredient.key, extra.key); });
    if (!alreadyInBase) {
      merged.push({
        key: extra.key, label: extra.label || extra.key,
        deduct: extra.unit ? (Number(extra.deduct) || 1) : item
          ? defaultPortionForItem(item, classifyIngredientRole(item.name)) : (Number(extra.deduct) || 1),
        unit: extra.unit || (item ? getInventoryUnit(item) : getIngredientDefaultUnit(extra.key)),
        isExtra: true
      });
    }
  }
  return merged;
}

function isIngredientInStock(ingredient) {
  var matches = getMatchingInventoryItems(ingredient.key);
  var available = 0;
  for (var i = 0; i < matches.length; i++) {
    var converted = convertQuantity(getInventoryQty(matches[i]), getInventoryUnit(matches[i]), ingredient.unit, ingredient.key);
    if (converted !== null) available += Math.max(0, converted);
  }
  return available + 0.000001 >= ingredient.deduct;
}

function evaluateRecipe(recipe) {
  var reqs = getAllRecipeIngredients(recipe);
  if (reqs.length === 0) return { pct: 100, have: [], missing: [], extras: [] };
  var have = [], missing = [], extras = [];
  for (var i = 0; i < reqs.length; i++) {
    var ing = reqs[i];
    if (ing.isExtra) extras.push(ing.label);
    if (isIngredientInStock(ing)) have.push(ing.label);
    else missing.push(ing.label);
  }
  return { pct: Math.round((have.length / reqs.length) * 100), have: have, missing: missing, extras: extras };
}

function classifyIngredientRole(name) {
  var n = normalizeIng(name);
  if (/avena|proteina|yogur|platano|banana|fresa|fruta|cacao|canela|leche|miel|granola|cereal/.test(n)) return "sweet_breakfast";
  if (/pollo|pavo|carne|ternera|cerdo|salmon|salmonete|atun|pescado|huevo|tofu|queso|garbanzo|lenteja|alubia|judia|frijol/.test(n)) return "savory_protein";
  if (/arroz|pasta|patata|papa|pan|tortilla|quinoa|cuscus|couscous|fideo|noodle|harina|maiz/.test(n)) return "carb_base";
  if (/verdura|vegetal|espinaca|aguacate|tomate|cebolla|lechuga|zanahoria|pimiento|calabacin|brocoli|coliflor|champinon|seta|pepino|guisante/.test(n)) return "veggie";
  return "other";
}

function addDynamicRecipe(target, items, moment, name, style, steps) {
  var unique = [];
  items.forEach(function(item) {
    if (item && item.name && !unique.some(function(old) { return ingredientNamesMatch(old.name, item.name); })) unique.push(item);
  });
  if (!unique.length) return;
  var id = "dyn_" + moment + "_" + unique.map(function(item) {
    return normalizeIng(item.name).replace(/\s+/g, "_");
  }).join("_");
  if (target.some(function(recipe) { return recipe.id === id; })) return;
  target.push({
    id: id, name: name, moment: moment, style: style + " · ⚡ Con tu inventario",
    ingredients: unique.map(makeInventoryRecipeIngredient), steps: steps, isDynamic: true
  });
}

function getItemsForRole(items, role) {
  return items.filter(function(item) { return classifyIngredientRole(item.name) === role; });
}

function buildDynamicInventorySuggestions(momentFilter) {
  var items = getAvailableInventoryItems();
  if (!items.length) return [];
  var sweet = getItemsForRole(items, "sweet_breakfast");
  var proteins = getItemsForRole(items, "savory_protein");
  var carbs = getItemsForRole(items, "carb_base");
  var vegetables = getItemsForRole(items, "veggie");
  var eggs = proteins.filter(function(item) { return /huevo/i.test(normalizeIng(item.name)); });
  var bread = carbs.filter(function(item) { return /pan|tortilla/i.test(normalizeIng(item.name)); });
  var avocados = vegetables.filter(function(item) { return /aguacate/i.test(normalizeIng(item.name)); });
  var plainVeg = vegetables.filter(function(item) { return !/aguacate/i.test(normalizeIng(item.name)); });
  var moments = momentFilter === "todos" ? ["desayuno", "almuerzo", "merienda", "cena"] : [momentFilter];
  var result = [];

  moments.forEach(function(moment) {
    if (moment === "desayuno") {
      sweet.forEach(function(main, index) {
        var side = sweet.length > 1 ? sweet[(index + 1) % sweet.length] : null;
        if (side && ingredientNamesMatch(main.name, side.name)) side = null;
        var combo = side ? [main, side] : [main];
        addDynamicRecipe(result, combo, moment, combo.map(function(it) { return it.name; }).join(" con "),
          "Desayuno personalizable", /avena|cereal|granola/i.test(normalizeIng(main.name))
            ? "Prepara " + main.name + " con " + (side ? side.name : "agua o leche") + " hasta obtener la textura que prefieras."
            : "Combina " + combo.map(function(it) { return it.name; }).join(" con ") + " y sirve al momento.");
      });
      eggs.forEach(function(item) {
        var combo = [item];
        if (plainVeg.length) combo.push(plainVeg[0]);
        if (avocados.length) combo.push(avocados[0]);
        else if (bread.length) combo.push(bread[0]);
        var sides = combo.slice(1).map(function(it) { return it.name; });
        addDynamicRecipe(result, combo, moment, "Huevos con " + (sides.length ? sides.join(" y ") : "acompañamiento"),
          "Desayuno salado", sides.length
            ? "Saltea " + sides.join(" y ") + " si necesita cocción; añade los huevos batidos y cocina hasta que cuajen."
            : "Prepara los huevos revueltos o en tortilla a fuego medio-bajo hasta que cuajen.");
      });
      if (!sweet.length && !eggs.length && bread.length && proteins.length) {
        addDynamicRecipe(result, [proteins[0], bread[0]], moment, bread[0].name + " con " + proteins[0].name,
          "Desayuno salado", "Prepara " + proteins[0].name + " según el producto y sírvelo con " + bread[0].name + ".");
      }
    }

    if (moment === "almuerzo" && proteins.length) {
      proteins.forEach(function(protein, index) {
        var carb = carbs.length ? carbs[index % carbs.length] : null;
        var veg = vegetables.length ? vegetables[index % vegetables.length] : null;
        var combo = [protein];
        if (carb) combo.push(carb);
        if (veg) combo.push(veg);
        var sides = combo.slice(1).map(function(it) { return it.name; });
        var isEgg = /huevo/i.test(normalizeIng(protein.name));
        var title = isEgg
          ? (carb ? carb.name + " salteado con huevo" : "Huevos con " + (veg ? veg.name : "guarnición"))
          : protein.name + (sides.length ? " con " + sides.join(" y ") : " a la plancha");
        var steps = isEgg
          ? "Prepara " + (carb ? carb.name : "la guarnición") + (veg ? " con " + veg.name : "") + "; añade los huevos y cocina hasta que cuajen."
          : "Cocina " + protein.name + " hasta que esté hecho. Prepara " + (sides.length ? sides.join(" y ") : "la guarnición") + " y sirve junto.";
        addDynamicRecipe(result, combo, moment, title, "Almuerzo equilibrado", steps);
      });
    }

    if (moment === "almuerzo" && !proteins.length && carbs.length && vegetables.length) {
      carbs.forEach(function(carb, index) {
        var veg = vegetables[index % vegetables.length];
        addDynamicRecipe(result, [carb, veg], moment, carb.name + " con " + veg.name, "Almuerzo vegetal",
          "Prepara " + carb.name + " según el producto y acompáñalo con " + veg.name + ".");
      });
    }

    if (moment === "merienda") {
      if (sweet.length) {
        sweet.forEach(function(main, index) {
          var side = sweet.length > 1 ? sweet[(index + 1) % sweet.length] : null;
          if (side && ingredientNamesMatch(main.name, side.name)) side = null;
          var combo = side ? [main, side] : [main];
          addDynamicRecipe(result, combo, moment, combo.map(function(it) { return it.name; }).join(" con "),
            "Merienda sencilla", "Combina " + combo.map(function(it) { return it.name; }).join(" con ") + " y sirve; si requiere preparación, sigue su envase.");
        });
      } else if (eggs.length && (avocados.length || plainVeg.length)) {
        var side = avocados[0] || plainVeg[0];
        addDynamicRecipe(result, [eggs[0], side], moment, "Bocado de huevo con " + side.name,
          "Merienda salada", "Cuece o cocina el huevo hasta que esté hecho y sírvelo con " + side.name + ".");
      }
    }

    if (moment === "cena" && proteins.length) {
      proteins.forEach(function(protein, index) {
        var veg = vegetables.length ? vegetables[index % vegetables.length] : null;
        var combo = veg ? [protein, veg] : [protein];
        var isEgg = /huevo/i.test(normalizeIng(protein.name));
        addDynamicRecipe(result, combo, moment, protein.name + (veg ? " con " + veg.name : " a la plancha"),
          "Cena sencilla", isEgg
            ? "Cocina " + (veg ? veg.name : "la guarnición") + " y añade los huevos, removiendo hasta que cuajen."
            : "Cocina " + protein.name + " hasta que esté hecho y acompáñalo con " + (veg ? veg.name : "una guarnición disponible") + ".");
      });
    }
  });
  return result;
}

function getInventoryReorderThreshold(item) {
  if (!item) return 0;
  if (item.minQty !== undefined && item.minQty !== null && String(item.minQty).trim() !== "") {
    var saved = Number(String(item.minQty).replace(",", "."));
    if (isFinite(saved)) return Math.max(0, saved);
  }
  var unit = getInventoryUnit(item);
  if (unit === "kg") return 0.25;
  if (unit === "g" || unit === "ml") return 250;
  if (/huevo/i.test(normalizeIng(item.name))) return 4;
  return 1;
}

function sameShoppingIngredientName(a, b) {
  var aa = normalizeIng(a).split(" ").filter(Boolean).map(canonicalIngWord).sort();
  var bb = normalizeIng(b).split(" ").filter(Boolean).map(canonicalIngWord).sort();
  return aa.length > 0 && aa.length === bb.length && aa.join(" ") === bb.join(" ");
}

function addMissingIngredientsToShopping(names) {
  if (!Array.isArray(names) || typeof shoppingList === "undefined" || !Array.isArray(shoppingList)) return 0;
  var added = 0;
  var stamp = Date.now();
  names.forEach(function(raw) {
    var name = String(raw || "").trim();
    if (!name) return;
    if (shoppingList.some(function(item) { return item && sameShoppingIngredientName(item.name, name); })) return;
    shoppingList.unshift({ id: "s_kitchen_" + stamp + "_" + added, name: name, bought: false });
    added++;
  });
  if (added > 0) {
    if (typeof saveShoppingList === "function") saveShoppingList();
    if (typeof renderShoppingList === "function") renderShoppingList();
  }
  return added;
}

function syncLowStockInventoryToShopping() {
  if (typeof inventoryData === "undefined" || !Array.isArray(inventoryData)) return 0;
  var low = inventoryData.filter(function(item) {
    var threshold = getInventoryReorderThreshold(item);
    return item && item.name && threshold > 0 && getInventoryQty(item) <= threshold;
  }).map(function(item) { return item.name; });
  return addMissingIngredientsToShopping(low);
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
  var matchedItem = findMatchingInventoryItem(invItemName);
  var itemName = matchedItem ? matchedItem.name : String(invItemName || "").trim();
  var foundIdx = -1;

  for (var i = 0; i < currentExtras.length; i++) {
    if (ingredientNamesMatch(currentExtras[i].key, itemName)) {
      foundIdx = i;
      break;
    }
  }

  if (foundIdx !== -1) {
    currentExtras.splice(foundIdx, 1);
  } else if (matchedItem) {
    currentExtras.push(makeInventoryRecipeIngredient(matchedItem));
  }

  recipeExtraIngredients[recipeId] = currentExtras;
  saveKitchenExtras();
  renderKitchenModule(document.getElementById('seccion-dinamica'));
}

function cookRecipeAndDiscount(recipeId) {
  var recipe = findRecipeById(recipeId);
  if (!recipe || typeof inventoryData === "undefined") return;

  var allIngredients = getAllRecipeIngredients(recipe);
  var discounted = [];
  var lowStockNames = [];

  for (var i = 0; i < allIngredients.length; i++) {
    var requirement = allIngredients[i];
    var remainingNeed = requirement.deduct;
    var matches = getMatchingInventoryItems(requirement.key);

    for (var j = 0; j < matches.length && remainingNeed > 0.000001; j++) {
      var item = matches[j];
      var inventoryUnit = getInventoryUnit(item);
      var availableForRecipe = convertQuantity(getInventoryQty(item), inventoryUnit, requirement.unit, requirement.key);
      if (availableForRecipe === null) availableForRecipe = getInventoryQty(item);
      if (availableForRecipe <= 0) continue;

      var takenForRecipe = Math.min(availableForRecipe, remainingNeed);
      var takenFromInventory = convertQuantity(takenForRecipe, requirement.unit, inventoryUnit, requirement.key);
      if (takenFromInventory === null) takenFromInventory = takenForRecipe;
      takenFromInventory = Math.min(getInventoryQty(item), takenFromInventory);

      var remainingQty = Math.round((getInventoryQty(item) - takenFromInventory) * 1000) / 1000;
      remainingNeed -= takenForRecipe;
      discounted.push(item.name + " (-" + takenFromInventory + (item.unit ? " " + item.unit : "") + ")");

      if (remainingQty <= 0) {
        lowStockNames.push(item.name);
        var itemIndex = inventoryData.indexOf(item);
        if (itemIndex !== -1) inventoryData.splice(itemIndex, 1);
      } else {
        item.qty = remainingQty;
        if (getInventoryReorderThreshold(item) > 0 && remainingQty <= getInventoryReorderThreshold(item)) {
          lowStockNames.push(item.name);
        }
      }
    }
  }

  if (recipeExtraIngredients[recipeId]) {
    delete recipeExtraIngredients[recipeId];
    saveKitchenExtras();
  }
  if (activeIngredientPickerRecipeId === recipeId) activeIngredientPickerRecipeId = null;

  var restockAdded = addMissingIngredientsToShopping(lowStockNames);
  if (typeof saveInventory === "function") saveInventory();
  syncLowStockInventoryToShopping();

  var message = discounted.length > 0
    ? ("🍽️ '" + recipe.name + "' registrada. Descontado de inventario:\n• " + discounted.join("\n• "))
    : ("🍽️ '" + recipe.name + "' registrada.");
  if (restockAdded > 0) {
    message += "\n\n🛒 Stock bajo añadido a la Lista de la Compra: " +
      lowStockNames.filter(function(name, index) {
        return lowStockNames.indexOf(name) === index;
      }).join(", ") + ".";
  }

  alert(message);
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
        '<span style="font-size:0.75rem; font-weight:700; color:var(--accent);">Puedes sumar cualquier producto disponible del Inventario para esta receta:</span>' +
        '<button type="button" class="inv-btn-mini" onclick="toggleRecipeIngredientPicker(\'' + escapeAttr(recipeId) + '\')">✕</button>' +
      '</div>' +
      chipsHtml +
    '</div>';
}

function renderKitchenModule(container) {
  var host = container || document.getElementById('seccion-dinamica');
  if (!host) return;

  syncLowStockInventoryToShopping();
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
          '<p style="font-size:0.75rem; color:var(--text-muted); margin-top:0.2rem;">Recetas según la comida y los productos que tienes. Puedes sumar otros ingredientes del inventario y se descuentan al cocinar.</p>' +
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
window.addMissingIngredientsToShopping = addMissingIngredientsToShopping;
window.syncLowStockInventoryToShopping = syncLowStockInventoryToShopping;
window.getInventoryReorderThreshold = getInventoryReorderThreshold;