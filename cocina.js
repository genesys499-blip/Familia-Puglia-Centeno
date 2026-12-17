/* =========================================================
   COCINA INTELIGENTE (INVENTARIO + EXTRAS AL COCINAR + % + COMPRA)
   - Mantiene desplegable (<select>), % disponible, barra, descontar y enviar a Compra
   - Permite añadir ingredientes del inventario a una receta para descontarlos al cocinar
   ========================================================= */

var STORAGE_KEY_KITCHEN_VIEW = "fpc_kitchen_view_select_v1";
var STORAGE_KEY_KITCHEN_MOMENT = "fpc_kitchen_moment_select_v1";
var STORAGE_KEY_KITCHEN_EXTRAS = "fpc_kitchen_recipe_extras_v1";
var STORAGE_KEY_KITCHEN_BOOK_CATEGORY = "fpc_kitchen_book_category_v1";

function loadKitchenView() {
  try {
    var saved = localStorage.getItem(STORAGE_KEY_KITCHEN_VIEW);
    if (saved === "recetario") return saved;
  } catch (e) {}
  return "inventario";
}

function loadKitchenBookCategory() {
  try {
    var saved = localStorage.getItem(STORAGE_KEY_KITCHEN_BOOK_CATEGORY);
    if (saved) return saved;
  } catch (e) {}
  return "todos";
}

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

var currentKitchenView = loadKitchenView();
var currentKitchenBookCategory = loadKitchenBookCategory();
var currentKitchenBookSearch = "";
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
  },
  {
    id: "alm_5",
    name: "Pollo tikka masala con arroz",
    moment: "almuerzo",
    bookCategory: "plato",
    servings: 2,
    prepTime: "45 min",
    style: "Plato especiado",
    ingredients: [
      { key: "pollo", label: "Pollo", deduct: 300, unit: "g" },
      { key: "yogur", label: "Yogur natural", deduct: 100, unit: "g" },
      { key: "arroz", label: "Arroz", deduct: 150, unit: "g" },
      { key: "cebolla", label: "Cebolla", deduct: 80, unit: "g" },
      { key: "tomate triturado", label: "Tomate triturado", deduct: 200, unit: "g" },
      { key: "ajo", label: "Ajo", deduct: 1, unit: "ud" },
      { key: "jengibre", label: "Jengibre", deduct: 5, unit: "g" },
      { key: "garam masala", label: "Garam masala", deduct: 8, unit: "g" }
    ],
    steps: "Mezcla el yogur con el garam masala y el jengibre, incorpora el pollo en dados y déjalo marinar 15 minutos. Cuece el arroz siguiendo el envase. Sofríe la cebolla y el ajo picados; añade el tomate y cocina 5 minutos. Incorpora el pollo marinado y cocina a fuego medio hasta que esté completamente hecho. Sirve con el arroz."
  },
  {
    id: "post_1",
    name: "Tarta casera de calabaza",
    moment: "merienda",
    bookCategory: "postre",
    servings: 8,
    prepTime: "70 min",
    style: "Postre · horno",
    ingredients: [
      { key: "calabaza", label: "Calabaza", deduct: 500, unit: "g" },
      { key: "masa quebrada", label: "Masa quebrada", deduct: 1, unit: "ud" },
      { key: "huevos", label: "Huevos", deduct: 2, unit: "ud" },
      { key: "nata", label: "Nata", deduct: 200, unit: "ml" },
      { key: "azucar", label: "Azúcar", deduct: 100, unit: "g" },
      { key: "canela", label: "Canela", deduct: 2, unit: "g" }
    ],
    steps: "Precalienta el horno a 180 °C. Pincha la masa y hornéala 10 minutos. Cuece la calabaza hasta que esté tierna y tritúrala. Bate los huevos con la nata, el azúcar y la canela; mezcla con la calabaza y vierte sobre la masa. Hornea 35–45 minutos, hasta que el centro esté cuajado. Deja enfriar antes de cortar."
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
  if (role === "seasoning") {
    if (unit === "kg") return 0.005;
    if (unit === "g" || unit === "ml") return 5;
    if (unit === "l") return 0.005;
    return 1;
  }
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

function getIngredientAvailableAmount(ingredient) {
  var matches = getMatchingInventoryItems(ingredient.key);
  var available = 0;
  var names = [];
  for (var i = 0; i < matches.length; i++) {
    var converted = convertQuantity(getInventoryQty(matches[i]), getInventoryUnit(matches[i]), ingredient.unit, ingredient.key);
    if (converted === null) continue;
    available += Math.max(0, converted);
    if (names.indexOf(matches[i].name) === -1) names.push(matches[i].name);
  }
  return { quantity: available, names: names };
}

function formatKitchenQuantity(amount, unit) {
  var value = Number(amount) || 0;
  var normalized = normalizeInventoryUnit(unit);
  if (normalized === "g" || normalized === "ml") return Math.round(value) + " " + normalized;
  var rounded = Math.round(value * 100) / 100;
  return String(rounded) + " " + normalized;
}

function isIngredientInStock(ingredient) {
  var status = getIngredientAvailableAmount(ingredient);
  return status.quantity + 0.000001 >= ingredient.deduct;
}

function evaluateRecipe(recipe) {
  var reqs = getAllRecipeIngredients(recipe);
  if (reqs.length === 0) return { pct: 0, have: [], requiredDetails: [], missing: [], missingDetails: [], extras: [], hasAny: false };
  var have = [], requiredDetails = [], missing = [], missingDetails = [], extras = [], fullyAvailable = 0, hasAny = false;

  for (var i = 0; i < reqs.length; i++) {
    var ing = reqs[i];
    var status = getIngredientAvailableAmount(ing);
    var required = Math.max(0, Number(ing.deduct) || 0);
    var enough = status.quantity + 0.000001 >= required;
    var ingredientName = status.names.length ? status.names.join(" + ") : ing.label;
    if (ing.isExtra) extras.push(ing.label);

    requiredDetails.push(ingredientName + " — " + formatKitchenQuantity(required, ing.unit));

    if (status.quantity > 0) {
      hasAny = true;
      have.push(ingredientName + ": " + formatKitchenQuantity(status.quantity, ing.unit) +
        " / " + formatKitchenQuantity(required, ing.unit));
    }

    if (enough) {
      fullyAvailable++;
    } else {
      missing.push(status.names.length ? status.names[0] : ing.label);
      var deficit = Math.max(0, required - status.quantity);
      missingDetails.push(ing.label + " (faltan " + formatKitchenQuantity(deficit, ing.unit) + ")");
    }
  }

  return {
    pct: Math.round((fullyAvailable / reqs.length) * 100),
    have: have,
    requiredDetails: requiredDetails,
    missing: missing,
    missingDetails: missingDetails,
    extras: extras,
    hasAny: hasAny
  };
}

function classifyIngredientRole(name) {
  var n = normalizeIng(name);
  if (/canela|avena|proteina|yogur|platano|banana|fresa|fruta|manzana|pera|kiwi|uva|melocoton|naranja|cacao|miel|granola|cereal|leche/.test(n)) return "sweet_breakfast";
  if (/aceite|sal|pimienta|ajo|perejil|oregano|comino|pimenton|paprika|vinagre|limon|especia|condimento|caldo/.test(n)) return "seasoning";
  if (/pollo|pavo|carne|ternera|cerdo|salmon|salmonete|atun|pescado|merluza|bacalao|tilapia|huevo|tofu|queso|gamba|langostino|marisco|garbanzo|lenteja|alubia|judia|frijol|tempeh/.test(n)) return "savory_protein";
  if (/arroz|pasta|patata|papa|pan|tortilla|quinoa|cuscus|couscous|fideo|noodle|harina|maiz|boniato|yuca/.test(n)) return "carb_base";
  if (/verdura|vegetal|espinaca|aguacate|tomate|cebolla|lechuga|zanahoria|pimiento|calabacin|brocoli|coliflor|champinon|seta|pepino|guisante|calabaza|berenjena|repollo|col|esparrago/.test(n)) return "veggie";
  return "other";
}

function estimateDynamicPrepTime(items) {
  var names = items.map(function(item) { return normalizeIng(item.name); }).join(" ");
  if (/yogur|fruta|platano|banana|fresa/.test(names) && !/huevo|pollo|pescado|carne/.test(names)) return "5 min";
  if (/avena/.test(names) && /leche/.test(names)) return "10 min";
  if (/huevo/.test(names)) return "10–15 min";
  if (/pasta/.test(names)) return "20–25 min";
  if (/arroz/.test(names)) return "25–35 min";
  if (/pescado|salmon|salmonete|merluza|bacalao|tilapia/.test(names)) return "20–25 min";
  if (/pollo|pavo|carne|ternera|cerdo/.test(names)) return "25–35 min";
  return "15–20 min";
}

function addDynamicRecipe(target, items, moment, name, style, steps, prepTime) {
  var unique = [];
  items.forEach(function(item) {
    if (item && item.name && !unique.some(function(old) {
      return normalizeIng(old.name) === normalizeIng(item.name);
    })) unique.push(item);
  });
  if (unique.length < 2) return;
  if (target.filter(function(recipe) { return recipe.moment === moment; }).length >= 6) return;

  var id = "dyn_" + moment + "_" + unique.map(function(item) {
    return normalizeIng(item.name).replace(/\s+/g, "_");
  }).join("_");
  if (target.some(function(recipe) { return recipe.id === id; })) return;
  target.push({
    id: id,
    name: name,
    moment: moment,
    style: style + " · ⚡ Con tu inventario",
    ingredients: unique.map(makeInventoryRecipeIngredient),
    steps: steps,
    prepTime: prepTime || estimateDynamicPrepTime(unique),
    isDynamic: true
  });
}

function getItemsForRole(items, role) {
  return items.filter(function(item) { return classifyIngredientRole(item.name) === role; });
}

function buildDynamicInventorySuggestions(momentFilter) {
  var items = getAvailableInventoryItems();
  if (items.length < 2) return [];

  var sweet = getItemsForRole(items, "sweet_breakfast");
  var proteins = getItemsForRole(items, "savory_protein");
  var eggs = proteins.filter(function(item) { return /huevo/i.test(normalizeIng(item.name)); });
  var mainProteins = proteins.filter(function(item) { return !/huevo/i.test(normalizeIng(item.name)); });
  var carbs = getItemsForRole(items, "carb_base");
  var vegetables = getItemsForRole(items, "veggie");
  var seasonings = getItemsForRole(items, "seasoning");
  var plainVeg = vegetables.filter(function(item) { return !/aguacate/i.test(normalizeIng(item.name)); });
  var avocado = vegetables.find(function(item) { return /aguacate/i.test(normalizeIng(item.name)); });
  var breads = carbs.filter(function(item) { return /pan|tortilla/.test(normalizeIng(item.name)); });
  var cereals = sweet.filter(function(item) { return /avena|granola|cereal/.test(normalizeIng(item.name)); });
  var dairy = sweet.filter(function(item) { return /yogur|leche/.test(normalizeIng(item.name)); });
  var fruits = sweet.filter(function(item) { return /platano|banana|fresa|fruta|manzana|pera|kiwi|uva|melocoton|naranja/.test(normalizeIng(item.name)); });
  var moments = momentFilter === "todos" ? ["desayuno", "almuerzo", "merienda", "cena"] : [momentFilter];
  var result = [];

  moments.forEach(function(moment) {
    if (moment === "desayuno") {
      eggs.forEach(function(egg, index) {
        var veg = plainVeg.length ? plainVeg[index % plainVeg.length] : null;
        var bread = breads.length ? breads[index % breads.length] : null;
        var combo = [egg];
        if (veg) combo.push(veg);
        else if (bread) combo.push(bread);
        if (avocado) combo.push(avocado);
        if (combo.length < 2 && bread) combo.push(bread);
        if (combo.length >= 2) {
          var sides = combo.slice(1).map(function(item) { return item.name; });
          addDynamicRecipe(result, combo, moment, "Revuelto de " + egg.name + " con " + sides.join(" y "),
            "Desayuno salado",
            "Corta " + sides.join(" y ") + " si hace falta y saltéalos hasta que estén tiernos. Bate " + egg.name +
              ", añádelo a la sartén y remueve a fuego medio-bajo hasta que cuaje. Sirve caliente.",
            "10–15 min");
        }
      });

      cereals.forEach(function(cereal, index) {
        var milk = dairy.find(function(item) { return /leche/.test(normalizeIng(item.name)); });
        var fruit = fruits.length ? fruits[index % fruits.length] : null;
        if (milk) {
          var combo = [cereal, milk];
          if (fruit) combo.push(fruit);
          addDynamicRecipe(result, combo, moment,
            cereal.name + " con " + milk.name + (fruit ? " y " + fruit.name : ""),
            "Desayuno · preparado en cazo",
            "Calienta " + milk.name + " a fuego bajo. Añade " + cereal.name +
              " y remueve hasta que se ablande y espese; sirve con " + (fruit ? fruit.name + " cortada por encima." : "la mezcla caliente."),
            /avena/.test(normalizeIng(cereal.name)) ? "10 min" : "5–10 min");
        }
      });

      dairy.filter(function(item) { return /yogur/.test(normalizeIng(item.name)); }).forEach(function(yogurt, index) {
        var fruit = fruits.length ? fruits[index % fruits.length] : null;
        if (!fruit) return;
        var cereal = cereals.length ? cereals[index % cereals.length] : null;
        var combo = [yogurt, fruit];
        if (cereal) combo.push(cereal);
        addDynamicRecipe(result, combo, moment,
          yogurt.name + " con " + fruit.name + (cereal ? " y " + cereal.name : ""),
          "Desayuno · sin cocción",
          "Pon " + yogurt.name + " en un bol, corta " + fruit.name +
            " y añádela. Termina con " + (cereal ? cereal.name + " por encima." : "los ingredientes al gusto."),
          "5 min");
      });
    }

    if (moment === "merienda") {
      dairy.filter(function(item) { return /yogur/.test(normalizeIng(item.name)); }).forEach(function(yogurt, index) {
        var fruit = fruits.length ? fruits[index % fruits.length] : null;
        if (!fruit) return;
        var cereal = cereals.length ? cereals[index % cereals.length] : null;
        var combo = [yogurt, fruit];
        if (cereal) combo.push(cereal);
        addDynamicRecipe(result, combo, moment,
          "Merienda de " + yogurt.name + " con " + fruit.name + (cereal ? " y " + cereal.name : ""),
          "Merienda · sin cocción",
          "Sirve " + yogurt.name + " en un bol, añade " + fruit.name +
            " cortada y termina con " + (cereal ? cereal.name + "." : "una mezcla sencilla."),
          "5 min");
      });
      if (eggs.length && breads.length) {
        addDynamicRecipe(result, [eggs[0], breads[0]], moment,
          breads[0].name + " con " + eggs[0].name, "Merienda salada",
          "Tuesta " + breads[0].name + " y acompáñalo con " + eggs[0].name +
            " revuelto o cocido. Cocina el huevo completamente.", "10–15 min");
      }
    }

    if (moment === "almuerzo" || moment === "cena") {
      var mealProteins = mainProteins.concat(eggs.slice(0, 1));
      mealProteins.forEach(function(protein, index) {
        var carb = carbs.length ? carbs[index % carbs.length] : null;
        var veg = plainVeg.length ? plainVeg[index % plainVeg.length] : null;
        var combo = [protein];
        if (carb) combo.push(carb);
        if (veg) combo.push(veg);
        else if (!carb && avocado) combo.push(avocado);
        if (combo.length < 2) return;

        var sides = combo.slice(1).map(function(item) { return item.name; });
        var isEgg = /huevo/.test(normalizeIng(protein.name));
        var carbName = carb ? normalizeIng(carb.name) : "";
        var carbSteps = carb
          ? (/arroz/.test(carbName)
              ? "Cuece " + carb.name + " siguiendo el envase. "
              : /pasta|fideo/.test(carbName)
                ? "Cuece " + carb.name + " al dente siguiendo el envase. "
                : /patata|boniato|yuca/.test(carbName)
                  ? "Corta " + carb.name + " en trozos pequeños y cuécelo hasta que esté tierno; comprueba el tiempo indicado en el envase. "
                  : "Prepara " + carb.name + " siguiendo las instrucciones del envase. ")
          : "";
        var proteinSteps = isEgg
          ? "Bate " + protein.name + " y cuájalo en sartén a fuego medio-bajo. "
          : "Cocina " + protein.name + " en sartén a fuego medio, girándolo hasta que esté completamente hecho. ";
        var vegSteps = veg
          ? "Saltea " + veg.name + " hasta que esté tierno. "
          : avocado ? "Acompaña con " + avocado.name + " cortado." : "";
        var stepText = carbSteps + proteinSteps + vegSteps + "Sirve junto y ajusta sal o especias solo si las tienes.";
        var title = protein.name + " con " + sides.join(" y ");
        if (isEgg && carb && /arroz/.test(normalizeIng(carb.name))) title = carb.name + " salteado con " + protein.name + (veg ? " y " + veg.name : "");
        addDynamicRecipe(result, combo, moment, title,
          moment === "cena" ? "Cena · con productos disponibles" : "Almuerzo · con productos disponibles",
          stepText);
      });

      if (!mealProteins.length && carbs.length && plainVeg.length) {
        carbs.forEach(function(carb, index) {
          var veg = plainVeg[index % plainVeg.length];
          addDynamicRecipe(result, [carb, veg], moment, carb.name + " con " + veg.name,
            "Plato vegetal",
            "Prepara " + carb.name + " siguiendo el envase y saltea " + veg.name +
              " hasta que esté tierno. Mezcla y cocina unos minutos más para integrar los sabores.",
            /arroz/.test(normalizeIng(carb.name)) ? "25–35 min" : "20–25 min");
        });
      }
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

  var availability = evaluateRecipe(recipe);
  if (availability.missing.length > 0) {
    alert("Todavía no se descontó nada. Para cocinar '" + recipe.name + "' falta: " +
      availability.missingDetails.join(", ") + ". Añade esos productos al inventario o a Compra y vuelve a intentarlo.");
    return;
  }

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

function isCompatibleInventoryAddition(recipe, item) {
  if (!recipe || !item) return false;
  var role = classifyIngredientRole(item.name);
  if (role === "other") return false;
  var isBreakfastOrSnack = recipe.moment === "desayuno" || recipe.moment === "merienda";
  var isEgg = /huevo/i.test(normalizeIng(item.name));
  if (role === "seasoning") {
    var seasoningName = normalizeIng(item.name);
    if (!isBreakfastOrSnack) return true;
    if (/canela|miel|cacao/.test(seasoningName)) return true;
    return (recipe.ingredients || []).some(function(ingredient) {
      return /huevo|pollo|pavo|queso/.test(normalizeIng(ingredient.key));
    });
  }
  if (!isBreakfastOrSnack) {
    return role === "savory_protein" || role === "carb_base" || role === "veggie";
  }
  if (role === "sweet_breakfast") return true;
  if (role === "carb_base") return true;
  if (role === "savory_protein") return isEgg;
  if (role === "veggie") {
    var recipeHasEgg = (recipe.ingredients || []).some(function(ingredient) {
      return /huevo/i.test(normalizeIng(ingredient.key));
    });
    return recipeHasEgg;
  }
  return false;
}

function renderIngredientPickerBox(recipeId) {
  var recipe = findRecipeById(recipeId);
  var inventoryItems = getAvailableInventoryItems();
  var extras = getRecipeExtras(recipeId);
  if (!recipe) return "";

  var compatibleItems = inventoryItems.filter(function(item) {
    var alreadyBase = (recipe.ingredients || []).some(function(ingredient) {
      return ingredientNamesMatch(ingredient.key, item.name);
    });
    return !alreadyBase && isCompatibleInventoryAddition(recipe, item);
  });

  if (compatibleItems.length === 0) {
    return '' +
      '<div style="margin-top:0.65rem; padding:0.65rem; background:rgba(0,0,0,0.28); border:1px solid var(--border); border-radius:8px; font-size:0.76rem; color:var(--text-muted);">' +
        'No hay más ingredientes compatibles en el inventario para esta receta. Los productos que no encajan no se proponen.' +
      '</div>';
  }

  var chipsHtml = '<div style="display:flex; flex-wrap:wrap; gap:0.35rem; margin-top:0.45rem;">';
  for (var i = 0; i < compatibleItems.length; i++) {
    var item = compatibleItems[i];
    var isAdded = extras.some(function(extra) { return ingredientNamesMatch(extra.key, item.name); });
    var activeStyle = isAdded
      ? 'background:rgba(16,185,129,0.22); border-color:#10b981; color:#34d399;'
      : 'background:rgba(255,255,255,0.06); border-color:var(--border); color:var(--text-main);';

    chipsHtml += '' +
      '<button type="button" class="btn-secondary" style="font-size:0.72rem; padding:0.3rem 0.55rem; ' + activeStyle + '" onclick="toggleExtraIngredientOnRecipe(\'' + escapeAttr(recipeId) + '\', \'' + escapeAttr(item.name) + '\')">' +
        (isAdded ? '✓ ' : '+ ') + escapeAttr(item.name) +
      '</button>';
  }
  chipsHtml += '</div>';

  return '' +
    '<div style="margin-top:0.65rem; padding:0.7rem; background:rgba(0,0,0,0.3); border:1px solid var(--border); border-radius:8px;">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">' +
        '<span style="font-size:0.75rem; font-weight:700; color:var(--accent);">Ingredientes compatibles que tienes disponibles:</span>' +
        '<button type="button" class="inv-btn-mini" onclick="toggleRecipeIngredientPicker(\'' + escapeAttr(recipeId) + '\')">✕</button>' +
      '</div>' +
      '<p style="font-size:0.7rem;color:var(--text-muted);margin:.35rem 0 0;">Los demás productos del inventario no se muestran porque no encajan con esta preparación.</p>' +
      chipsHtml +
    '</div>';
}

var KITCHEN_RECIPE_PREP_TIMES = {
  des_1: "15 min", des_2: "15 min", des_3: "10 min", des_4: "15 min", des_5: "5 min",
  alm_1: "30–35 min", alm_2: "25–30 min", alm_3: "25–30 min", alm_4: "50–60 min",
  mer_1: "5 min", mer_2: "10–15 min", mer_3: "5 min",
  cen_1: "20–25 min", cen_2: "15 min", cen_3: "20–25 min"
};

function getRecipePrepTime(recipe) {
  return recipe && (recipe.prepTime || KITCHEN_RECIPE_PREP_TIMES[recipe.id]) || "15–20 min";
}

function recipesUseSameInventoryIngredients(a, b) {
  if (!a || !b || a.moment !== b.moment) return false;
  var aa = Array.isArray(a.ingredients) ? a.ingredients : [];
  var bb = Array.isArray(b.ingredients) ? b.ingredients : [];
  if (aa.length !== bb.length) return false;
  return aa.every(function(ingredient) {
    return bb.some(function(other) { return ingredientNamesMatch(ingredient.key, other.key); });
  });
}

function getRecipeBookCategory(recipe) {
  if (recipe && recipe.bookCategory) return recipe.bookCategory;
  if (recipe && recipe.moment === "desayuno") return "desayuno";
  if (recipe && recipe.moment === "merienda") return "merienda";
  return "plato";
}

function getRecipeBookCategoryLabel(category) {
  if (category === "postre") return "Postre";
  if (category === "desayuno") return "Desayuno";
  if (category === "merienda") return "Merienda";
  return "Plato";
}

function getRecipeBookIngredientDetails(recipe) {
  return (recipe.ingredients || []).map(function(ingredient) {
    var unit = ingredient.unit || getIngredientDefaultUnit(ingredient.key);
    var amount = Math.max(0, Number(ingredient.deduct) || 0);
    if (unit === "g" && amount > 0 && amount < 10) amount *= getPieceWeightGrams(ingredient.key);
    return (ingredient.label || ingredient.key) + " — " + formatKitchenQuantity(amount, unit);
  });
}

function renderKitchenBookContent() {
  var recipes = KITCHEN_RECIPES_DB.filter(function(recipe) {
    return currentKitchenBookCategory === "todos" || getRecipeBookCategory(recipe) === currentKitchenBookCategory;
  });
  var html = '' +
    '<div class="card" style="margin-bottom:.75rem;">' +
      '<h4 style="color:var(--accent);">📖 Recetario</h4>' +
      '<p style="font-size:.76rem;color:var(--text-muted);">Colección para ojear, independiente de lo que tengas hoy en el inventario. Abre una receta para ver cantidades, tiempo y preparación.</p>' +
      '<input id="kitchen-book-search" class="profile-input" type="search" placeholder="Buscar plato, postre o ingrediente..." value="' + escapeAttr(currentKitchenBookSearch) + '" oninput="filterKitchenBookCards(this.value)" style="margin:.45rem 0;width:100%;">' +
      '<select class="profile-input" onchange="onKitchenBookCategoryChange(this.value)" aria-label="Filtrar recetario por categoría">' +
        '<option value="todos"' + (currentKitchenBookCategory === "todos" ? " selected" : "") + '>Todos</option>' +
        '<option value="plato"' + (currentKitchenBookCategory === "plato" ? " selected" : "") + '>Platos</option>' +
        '<option value="postre"' + (currentKitchenBookCategory === "postre" ? " selected" : "") + '>Postres</option>' +
        '<option value="desayuno"' + (currentKitchenBookCategory === "desayuno" ? " selected" : "") + '>Desayunos</option>' +
        '<option value="merienda"' + (currentKitchenBookCategory === "merienda" ? " selected" : "") + '>Meriendas</option>' +
      '</select>' +
    '</div>' +
    '<div id="kitchen-book-list">';

  recipes.forEach(function(recipe) {
    var category = getRecipeBookCategory(recipe);
    var ingredientDetails = getRecipeBookIngredientDetails(recipe);
    var searchText = normalizeIng([
      recipe.name, category, recipe.moment, recipe.steps,
      (recipe.ingredients || []).map(function(item) { return item.label || item.key; }).join(" ")
    ].join(" "));
    var servings = Number(recipe.servings) || 1;
    html += '' +
      '<details class="recipe-card kitchen-book-card" data-search="' + escapeAttr(searchText) + '" style="margin-bottom:.65rem;">' +
        '<summary style="cursor:pointer;font-weight:800;">' + escapeAttr(recipe.name) +
          '<span style="display:block;font-size:.72rem;color:var(--text-muted);font-weight:500;margin-top:.25rem;">' +
            escapeAttr(getRecipeBookCategoryLabel(category)) + ' · ⏱ ' + escapeAttr(getRecipePrepTime(recipe)) + ' · Cantidades para ' + servings + (servings === 1 ? ' ración' : ' raciones') +
          '</span>' +
        '</summary>' +
        '<div style="font-size:.78rem;margin-top:.65rem;"><b>Ingredientes y cantidades:</b><ul style="padding-left:1.15rem;margin:.35rem 0;">' +
          ingredientDetails.map(function(line) { return '<li>' + escapeAttr(line) + '</li>'; }).join("") +
        '</ul></div>' +
        '<p style="font-size:.78rem;color:var(--text-muted);line-height:1.45;"><b>Preparación:</b> ' + escapeAttr(recipe.steps) + '</p>' +
      '</details>';
  });
  html += '</div><p id="kitchen-book-no-results" style="display:none;font-size:.8rem;color:var(--text-muted);">No encuentro recetas con esa búsqueda.</p>';
  return html;
}

function filterKitchenBookCards(value) {
  currentKitchenBookSearch = String(value || "");
  var query = normalizeIng(currentKitchenBookSearch);
  var list = document.getElementById("kitchen-book-list");
  if (!list) return;
  var cards = list.querySelectorAll(".kitchen-book-card");
  var shown = 0;
  for (var i = 0; i < cards.length; i++) {
    var matches = !query || normalizeIng(cards[i].getAttribute("data-search") || "").indexOf(query) !== -1;
    cards[i].style.display = matches ? "" : "none";
    if (matches) shown++;
  }
  var empty = document.getElementById("kitchen-book-no-results");
  if (empty) empty.style.display = shown === 0 ? "" : "none";
}

function onKitchenBookCategoryChange(value) {
  currentKitchenBookCategory = value || "todos";
  try { localStorage.setItem(STORAGE_KEY_KITCHEN_BOOK_CATEGORY, currentKitchenBookCategory); } catch (e) {}
  renderKitchenModule(document.getElementById("seccion-dinamica"));
}

function onKitchenViewChange(value) {
  currentKitchenView = value === "recetario" ? "recetario" : "inventario";
  try { localStorage.setItem(STORAGE_KEY_KITCHEN_VIEW, currentKitchenView); } catch (e) {}
  renderKitchenModule(document.getElementById("seccion-dinamica"));
}

function renderKitchenModule(container) {
  var host = container || document.getElementById('seccion-dinamica');
  if (!host) return;

  if (currentKitchenView !== "recetario") syncLowStockInventoryToShopping();
  var inventoryItems = getAvailableInventoryItems();
  var html = '' +
    '<div class="card" style="margin-bottom:.85rem;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap;">' +
        '<div><h3 style="font-size:1rem;color:var(--accent);margin:0;">⚡ Cocina Inteligente</h3>' +
          '<p style="font-size:.75rem;color:var(--text-muted);margin-top:.2rem;">Recetas claras para cocinar con lo que hay o para ojear nuevas ideas.</p></div>' +
        '<div style="display:flex;gap:.4rem;flex-wrap:wrap;">' +
          '<button type="button" class="' + (currentKitchenView === "inventario" ? "btn-submit" : "btn-secondary") + '" onclick="onKitchenViewChange(\'inventario\')">🥕 Con mi inventario</button>' +
          '<button type="button" class="' + (currentKitchenView === "recetario" ? "btn-submit" : "btn-secondary") + '" onclick="onKitchenViewChange(\'recetario\')">📖 Recetario</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  if (currentKitchenView === "recetario") {
    html += renderKitchenBookContent();
    host.innerHTML = html;
    return;
  }

  var baseFiltered = KITCHEN_RECIPES_DB.filter(function(recipe) {
    return currentKitchenMoment === "todos" || recipe.moment === currentKitchenMoment;
  });
  var staticRecipes = baseFiltered.filter(function(recipe) {
    return evaluateRecipe(recipe).hasAny;
  });
  var dynamicRecipes = buildDynamicInventorySuggestions(currentKitchenMoment);
  var combinedRecipes = staticRecipes.slice();

  dynamicRecipes.forEach(function(recipe) {
    if (!combinedRecipes.some(function(existing) { return recipesUseSameInventoryIngredients(existing, recipe); })) {
      combinedRecipes.push(recipe);
    }
  });

  var list = combinedRecipes.map(function(recipe) {
    var evaluation = evaluateRecipe(recipe);
    return {
      recipe: recipe,
      pct: evaluation.pct,
      have: evaluation.have,
      requiredDetails: evaluation.requiredDetails,
      missing: evaluation.missing,
      missingDetails: evaluation.missingDetails,
      extras: evaluation.extras,
      hasAny: evaluation.hasAny
    };
  }).filter(function(item) { return item.hasAny; }).sort(function(a, b) {
    if (a.missing.length === 0 && b.missing.length > 0) return -1;
    if (b.missing.length === 0 && a.missing.length > 0) return 1;
    return b.pct - a.pct;
  });

  var readyRecipes = list.filter(function(item) { return item.missing.length === 0; });
  var partialRecipes = list.filter(function(item) { return item.missing.length > 0; });
  html += '' +
    '<div class="card" style="margin-bottom:.75rem;">' +
      '<label for="kitchen-moment-select" style="font-size:.72rem;color:var(--text-muted);font-weight:700;">Momento del día</label>' +
      '<select id="kitchen-moment-select" class="profile-input" style="padding:.42rem .6rem;font-size:.82rem;" onchange="onKitchenMomentChange(this.value)">' +
        '<option value="todos"' + (currentKitchenMoment === "todos" ? " selected" : "") + '>Todos</option>' +
        '<option value="desayuno"' + (currentKitchenMoment === "desayuno" ? " selected" : "") + '>Desayuno</option>' +
        '<option value="almuerzo"' + (currentKitchenMoment === "almuerzo" ? " selected" : "") + '>Almuerzo</option>' +
        '<option value="merienda"' + (currentKitchenMoment === "merienda" ? " selected" : "") + '>Merienda</option>' +
        '<option value="cena"' + (currentKitchenMoment === "cena" ? " selected" : "") + '>Cena</option>' +
      '</select>' +
    '</div>';

  if (inventoryItems.length === 0) {
    html += '<div class="card"><h4 style="color:var(--accent);">Tu inventario está vacío</h4>' +
      '<p style="font-size:.82rem;color:var(--text-muted);">Añade en Inventario lo que tienes en casa y Cocina preparará las propuestas con esos productos. Si quieres explorar sin depender del inventario, abre el recetario.</p></div>';
    host.innerHTML = html;
    return;
  }

  if (list.length === 0) {
    html += '<div class="card"><h4 style="color:var(--accent);">Todavía no encuentro una combinación para estos productos</h4>' +
      '<p style="font-size:.82rem;color:var(--text-muted);">Prueba a registrar los alimentos con un nombre habitual, por ejemplo “huevos”, “arroz”, “pollo” o “verduras”. También puedes ojear el recetario.</p></div>';
    host.innerHTML = html;
    return;
  }

  function appendRecipeCard(item) {
    var recipe = item.recipe;
    var haveTxt = item.have.length > 0 ? item.have.join(" · ") : "No hay ingredientes registrados";
    var amountTxt = item.requiredDetails.length > 0 ? item.requiredDetails.join(" · ") : "Sin cantidades guardadas";
    var missingTxt = item.missingDetails.length > 0 ? item.missingDetails.join(" · ") : "Tienes lo necesario";
    var extrasLine = item.extras.length > 0
      ? '<div style="font-size:.74rem;color:#34d399;margin-bottom:.35rem;"><b>Añadidos para descontar:</b> ' + escapeAttr(item.extras.join(", ")) + '</div>'
      : '';
    var pickerHtml = (activeIngredientPickerRecipeId === recipe.id) ? renderIngredientPickerBox(recipe.id) : '';
    var cookButton = item.missing.length === 0
      ? '<button class="btn-submit" style="font-size:.75rem;padding:.4rem .75rem;" onclick="cookRecipeAndDiscount(\'' + escapeAttr(recipe.id) + '\')">🍽️ Cocinar y descontar</button>'
      : '<button class="btn-secondary" type="button" disabled style="font-size:.75rem;opacity:.65;cursor:not-allowed;">⏳ Aún faltan ingredientes</button>';

    html += '' +
      '<div class="recipe-card">' +
        '<div class="recipe-header"><span class="recipe-title">' + escapeAttr(recipe.name) + '</span>' +
          '<span class="recipe-match">' + item.pct + '% disponible</span></div>' +
        '<div style="font-size:.72rem;color:var(--text-muted);margin-bottom:.35rem;">' +
          '<b>Momento:</b> ' + escapeAttr(formatMomentLabel(recipe.moment)) +
          (recipe.style ? (' · ' + escapeAttr(recipe.style)) : '') +
        '</div>' +
        '<div style="font-size:.72rem;color:var(--text-muted);margin-bottom:.45rem;"><b>⏱ Tiempo aproximado:</b> ' + escapeAttr(getRecipePrepTime(recipe)) + ' · ' + (Number(recipe.servings) || 1) + ((Number(recipe.servings) || 1) === 1 ? ' ración' : ' raciones') + '</div>' +
        '<div class="progress-bar-bg" style="margin-bottom:.55rem;"><div class="progress-bar-fill" style="width:' + item.pct + '%;"></div></div>' +
        '<div style="font-size:.76rem;margin-bottom:.3rem;"><b>Cantidades de la receta:</b> ' + escapeAttr(amountTxt) + '</div>' +
        '<div style="font-size:.76rem;margin-bottom:.3rem;"><b>En tu inventario:</b> ' + escapeAttr(haveTxt) + '</div>' +
        extrasLine +
        '<div style="font-size:.76rem;color:var(--text-muted);margin-bottom:.45rem;"><b>Falta para esta receta:</b> ' + escapeAttr(missingTxt) + '</div>' +
        '<p style="font-size:.78rem;color:var(--text-muted);line-height:1.38;margin-bottom:.6rem;">' + escapeAttr(recipe.steps) + '</p>' +
        '<div style="display:flex;gap:.45rem;flex-wrap:wrap;">' +
          cookButton +
          '<button class="btn-secondary" style="font-size:.75rem;" onclick="toggleRecipeIngredientPicker(\'' + escapeAttr(recipe.id) + '\')">➕ Añadir ingredientes</button>' +
          (item.missing.length > 0
            ? '<button class="btn-secondary" style="font-size:.75rem;" onclick="sendRecipeMissingToCompra(\'' + escapeAttr(recipe.id) + '\')">🛒 Pasar faltantes a Compra</button>'
            : '') +
        '</div>' + pickerHtml +
      '</div>';
  }

  if (readyRecipes.length > 0) {
    html += '<h4 style="font-size:.9rem;color:var(--accent);margin:.7rem 0;">🍽️ Puedes cocinar ahora</h4>';
    readyRecipes.forEach(appendRecipeCard);
  }
  if (partialRecipes.length > 0) {
    html += '<h4 style="font-size:.9rem;color:var(--text-muted);margin:1rem 0 .7rem;">🛒 Puedes completarlas con lo que falta</h4>';
    partialRecipes.forEach(appendRecipeCard);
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
window.onKitchenViewChange = onKitchenViewChange;
window.onKitchenBookCategoryChange = onKitchenBookCategoryChange;
window.filterKitchenBookCards = filterKitchenBookCards;
