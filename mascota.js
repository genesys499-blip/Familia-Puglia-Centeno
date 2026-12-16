/* =========================================================
   MODULO MASCOTA (ALEJANDRA Y CLARA)
   Persistencia fiable en localStorage + sync opcional en nube
   ========================================================= */

var STORAGE_KEY_MASCOTA_FINAL = "fpc_mascota_final_v4";
var MASCOTA_RECORD_TYPE = "mascota_state";

var MASCOTA_ICONS = {
  frodo: "\uD83D\uDC39",
  planta: "\uD83C\uDF31",
  recuerdo: "\uD83D\uDD4A\uFE0F",
  titas: "\u2764\uFE0F",
  mascotas: "\u2764\uFE0F"
};

function escMascota(str) {
  if (typeof escapeAttr === "function") return escapeAttr(str);
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function isSafeMascotaImageDataUrl(value) {
  if (typeof value !== "string" || value.length > 7 * 1024 * 1024) return false;
  return /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/i.test(value);
}

function getSafeMascotaImageHtml(value, altText) {
  if (!isSafeMascotaImageDataUrl(value)) return "";
  return '<img src="' + value + '" alt="' + escMascota(altText || "Foto de mascota") + '" loading="lazy" referrerpolicy="no-referrer">';
}

function validateMascotaImageFile(file, event) {
  var allowed = ["image/png", "image/jpeg", "image/webp"];
  if (!file || allowed.indexOf(String(file.type || "").toLowerCase()) === -1 || file.size > 5 * 1024 * 1024) {
    if (event && event.target) event.target.value = "";
    if (typeof window !== "undefined" && typeof window.alert === "function") {
      window.alert("La foto debe estar en PNG, JPG o WebP y no superar los 5 MB.");
    }
    return false;
  }
  return true;
}

function ensureMascotaStyles() {
  var id = "fpc-mascota-final-styles";
  var styleEl = document.getElementById(id);
  var css = [
    ".msc-hero {",
    "  background: linear-gradient(135deg, rgba(168, 85, 247, 0.22) 0%, rgba(15, 23, 42, 0.88) 100%);",
    "  border: 1px solid rgba(168, 85, 247, 0.42);",
    "  border-radius: 14px;",
    "  padding: 1rem;",
    "  margin-bottom: 0.95rem;",
    "}",
    ".msc-group {",
    "  background: rgba(15, 23, 42, 0.5);",
    "  border: 1px solid var(--border, rgba(148, 163, 184, 0.25));",
    "  border-radius: 14px;",
    "  padding: 0.85rem;",
    "  margin-bottom: 0.9rem;",
    "}",
    ".msc-group-title {",
    "  font-size: 0.75rem;",
    "  font-weight: 800;",
    "  letter-spacing: 0.05em;",
    "  text-transform: uppercase;",
    "  color: var(--text-muted, #94a3b8);",
    "  margin-bottom: 0.65rem;",
    "}",
    ".msc-grid {",
    "  display: grid;",
    "  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));",
    "  gap: 0.7rem;",
    "}",
    ".msc-card {",
    "  background: rgba(30, 41, 59, 0.78);",
    "  border: 1px solid var(--border, rgba(148, 163, 184, 0.25));",
    "  border-radius: 12px;",
    "  padding: 0.85rem;",
    "  display: flex;",
    "  flex-direction: column;",
    "  justify-content: space-between;",
    "  gap: 0.5rem;",
    "}",
    ".msc-card-head {",
    "  display: flex;",
    "  justify-content: space-between;",
    "  align-items: center;",
    "  gap: 0.5rem;",
    "}",
    ".msc-card-name {",
    "  display: inline-flex;",
    "  align-items: center;",
    "  gap: 0.45rem;",
    "  font-size: 0.95rem;",
    "  font-weight: 700;",
    "}",
    ".msc-explore {",
    "  background: none;",
    "  border: none;",
    "  color: #818cf8;",
    "  font-size: 0.78rem;",
    "  font-weight: 700;",
    "  cursor: pointer;",
    "  padding: 0;",
    "  white-space: nowrap;",
    "}",
    ".msc-explore:hover {",
    "  text-decoration: underline;",
    "}",
    ".msc-desc {",
    "  font-size: 0.78rem;",
    "  color: var(--text-muted, #94a3b8);",
    "  line-height: 1.4;",
    "}",
    ".msc-section {",
    "  background: rgba(15, 23, 42, 0.52);",
    "  border: 1px solid var(--border, rgba(148, 163, 184, 0.25));",
    "  border-radius: 12px;",
    "  padding: 0.85rem;",
    "  margin-bottom: 0.8rem;",
    "}",
    ".msc-section-title {",
    "  font-size: 0.86rem;",
    "  font-weight: 700;",
    "  color: var(--accent, #818cf8);",
    "  margin-bottom: 0.55rem;",
    "}",
    ".msc-checks {",
    "  display: grid;",
    "  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));",
    "  gap: 0.45rem;",
    "}",
    ".msc-check-item {",
    "  background: rgba(30, 41, 59, 0.7);",
    "  border: 1px solid var(--border, rgba(148, 163, 184, 0.25));",
    "  border-radius: 9px;",
    "  padding: 0.5rem 0.6rem;",
    "  display: flex;",
    "  align-items: center;",
    "  gap: 0.5rem;",
    "  cursor: pointer;",
    "}",
    ".msc-two-col {",
    "  display: grid;",
    "  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));",
    "  gap: 0.55rem;",
    "}",
    ".msc-wide-textarea {",
    "  width: 100%;",
    "  min-height: 82px;",
    "  background: rgba(0, 0, 0, 0.28);",
    "  border: 1px solid var(--border, rgba(148, 163, 184, 0.25));",
    "  color: var(--text-main, #f8fafc);",
    "  border-radius: 8px;",
    "  padding: 0.7rem;",
    "  font-size: 0.88rem;",
    "  line-height: 1.45;",
    "  resize: vertical;",
    "}",
    ".msc-note-card {",
    "  background: rgba(30, 41, 59, 0.72);",
    "  border: 1px solid var(--border, rgba(148, 163, 184, 0.25));",
    "  border-radius: 10px;",
    "  padding: 0.65rem 0.75rem;",
    "  margin-bottom: 0.5rem;",
    "}",
    ".msc-note-top {",
    "  display: flex;",
    "  justify-content: space-between;",
    "  align-items: center;",
    "  gap: 0.5rem;",
    "  flex-wrap: wrap;",
    "  margin-bottom: 0.3rem;",
    "  font-size: 0.76rem;",
    "  color: var(--text-muted, #94a3b8);",
    "}",
    ".msc-note-body {",
    "  font-size: 0.86rem;",
    "  color: var(--text-main, #f8fafc);",
    "  white-space: pre-line;",
    "  line-height: 1.4;",
    "}",
    ".msc-photo-box {",
    "  width: 100%;",
    "  height: 155px;",
    "  border-radius: 10px;",
    "  background: rgba(15, 23, 42, 0.65);",
    "  border: 1px dashed var(--border, rgba(148, 163, 184, 0.35));",
    "  display: flex;",
    "  align-items: center;",
    "  justify-content: center;",
    "  overflow: hidden;",
    "  margin-bottom: 0.55rem;",
    "  font-size: 0.78rem;",
    "  color: var(--text-muted, #94a3b8);",
    "}",
    ".msc-photo-box img {",
    "  width: 100%;",
    "  height: 100%;",
    "  object-fit: cover;",
    "}",
    ".msc-extra-row {",
    "  display: flex;",
    "  align-items: center;",
    "  gap: 0.75rem;",
    "  background: rgba(30, 41, 59, 0.72);",
    "  border: 1px solid var(--border, rgba(148, 163, 184, 0.25));",
    "  border-radius: 10px;",
    "  padding: 0.55rem 0.7rem;",
    "  margin-bottom: 0.45rem;",
    "  flex-wrap: wrap;",
    "}",
    ".msc-extra-thumb {",
    "  width: 48px;",
    "  height: 48px;",
    "  border-radius: 8px;",
    "  background: rgba(15, 23, 42, 0.75);",
    "  border: 1px solid var(--border, rgba(148, 163, 184, 0.3));",
    "  display: flex;",
    "  align-items: center;",
    "  justify-content: center;",
    "  overflow: hidden;",
    "  flex-shrink: 0;",
    "  font-size: 0.7rem;",
    "  color: var(--text-muted, #94a3b8);",
    "}",
    ".msc-extra-thumb img {",
    "  width: 100%;",
    "  height: 100%;",
    "  object-fit: cover;",
    "}",
    ".msc-extra-info {",
    "  flex: 1;",
    "  min-width: 170px;",
    "}"
  ].join("\n");

  if (!styleEl && document.head) {
    styleEl = document.createElement("style");
    styleEl.id = id;
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
  } else if (styleEl && styleEl.textContent !== css) {
    styleEl.textContent = css;
  }
}

var FRODO_DAILY_LIST = [
  { id: "d1", label: "Agua fresca y comida/semillas revisadas" },
  { id: "d2", label: "Rueda segura, limpia y sin roces" },
  { id: "d3", label: "Actividad y comportamiento normal observados" },
  { id: "d4", label: "Esquina de arena o zona de bano/aseo revisada" },
  { id: "d5", label: "Cierre seguro de tapa y ventilacion del terrario" }
];

var FRODO_MONTHLY_LIST = [
  { id: "m1", label: "Revision mensual de estado general, pelaje y peso" },
  { id: "m2", label: "Revision de casita, tuneles y accesorios de madera" },
  { id: "m3", label: "Revision de sustrato, capas y zonas humedas" },
  { id: "m4", label: "Revision de bebedero, comedero y piezas de la rueda" }
];

var SEASONS_MADRID = {
  invierno: {
    name: "Invierno (Frio - Madrid)",
    watering: "Riego espaciado: deja secar bien la capa superior del sustrato antes de volver a regar para evitar encharcamientos.",
    fertilizer: "Pausa o abono muy suave; con el frio en Madrid muchas plantas bajan su actividad.",
    climate: "Protege de corrientes frias y heladas nocturnas. En terraza con toldo verde y canizo con ventilacion, vigila los dias de mas frio."
  },
  primavera: {
    name: "Primavera (Brote activo - Madrid)",
    watering: "Aumenta ligeramente el riego conforme suben las temperaturas y hay mas horas de luz.",
    fertilizer: "Reactiva un abono suave cada 2-4 semanas segun la especie.",
    climate: "Buena luz natural sin quemar brotes tiernos; revisa crecimiento y retira hojas secas."
  },
  verano: {
    name: "Verano (Calor - Madrid)",
    watering: "Riego mas frecuente y atento a la evaporacion, sin ahogar las raices.",
    fertilizer: "Abono moderado con sustrato humedo (nunca en seco ni en horas de maximo calor).",
    climate: "Filtra el sol directo fuerte; el toldo verde y el canizo con ventilacion ayudan a suavizar la radiacion."
  },
  otono: {
    name: "Otono (Transicion - Madrid)",
    watering: "Ve reduciendo riegos poco a poco a medida que bajan las temperaturas.",
    fertilizer: "Espacia el abono y prepara las plantas para el descenso de ritmo.",
    climate: "Retira hojas secas, revisa el drenaje y adapta el cuidado al frio de Madrid."
  }
};

function getSeasonKeyMadrid() {
  var month = new Date().getMonth() + 1;
  if (month === 12 || month === 1 || month === 2) return "invierno";
  if (month >= 3 && month <= 5) return "primavera";
  if (month >= 6 && month <= 8) return "verano";
  return "otono";
}

function getTodayIsoDate() {
  var now = new Date();
  var y = now.getFullYear();
  var m = String(now.getMonth() + 1).padStart(2, "0");
  var d = String(now.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}

function getCurrentYearMonthKey() {
  var now = new Date();
  var y = now.getFullYear();
  var m = String(now.getMonth() + 1).padStart(2, "0");
  return y + "-" + m;
}

function formatDateDisplay(isoOrText) {
  if (!isoOrText) return "-";
  var parts = String(isoOrText).split("-");
  if (parts.length === 3 && parts[0].length === 4) {
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }
  return String(isoOrText);
}

function createDefaultMascotaFinal() {
  return {
    activeSection: null,
    statusMsg: "",
    updatedAt: "",
    frodo: {
      dailyDateKey: getTodayIsoDate(),
      monthlyKey: getCurrentYearMonthKey(),
      dailyChecks: {},
      monthlyChecks: {},
      cleanDate: getTodayIsoDate(),
      cleanNotes: "",
      cleanHistory: [],
      agendaDate: getTodayIsoDate(),
      agendaText: "",
      agendaItems: [],
      vetHistoryText: "",
      historyEntries: []
    },
    plants: {
      selectedSeason: getSeasonKeyMadrid(),
      lookupName: "",
      lookupType: "",
      lookupLocation: "",
      lookupLight: "",
      lookupWater: "",
      lookupSoil: "",
      lookupNotes: "",
      lookupRecords: [],
      plantsList: [
        { id: "p_1", name: "Suculenta peluda", zone: "Terraza (toldo verde y canizo con ventilacion)", waterNote: "Riego moderado cuando el sustrato este seco", feedNote: "Abono suave en epoca activa", lastWater: "-", lastFeed: "-" },
        { id: "p_2", name: "Dracaena", zone: "Interior luminoso", waterNote: "Dejar secar capa superior entre riegos", feedNote: "Abono liquido suave", lastWater: "-", lastFeed: "-" },
        { id: "p_3", name: "Palmera Areca", zone: "Luz natural sin sol directo fuerte", waterNote: "Humedad equilibrada y buen drenaje", feedNote: "Abono verde en primavera-verano", lastWater: "-", lastFeed: "-" }
      ]
    },
    recuerdo: {
      dayaPhoto: "",
      hamtiPhoto: "",
      familyMemories: []
    },
    titas: {
      bella: {
        name: "Bella",
        breed: "Pastor malinois",
        photo: "",
        owner: "",
        phone: "",
        address: "",
        vet: "",
        notes: ""
      },
      extraPets: []
    }
  };
}

function syncFrodoPeriodicResets(frodoObj) {
  var todayKey = getTodayIsoDate();
  var monthKey = getCurrentYearMonthKey();
  var changed = false;

  if (frodoObj.dailyDateKey !== todayKey) {
    frodoObj.dailyDateKey = todayKey;
    frodoObj.dailyChecks = {};
    changed = true;
  }
  if (frodoObj.monthlyKey !== monthKey) {
    frodoObj.monthlyKey = monthKey;
    frodoObj.monthlyChecks = {};
    changed = true;
  }
  return changed;
}

function normalizeMascotaState(rawObj) {
  var def = createDefaultMascotaFinal();
  if (!rawObj || typeof rawObj !== "object") return def;

  def.activeSection = (rawObj.activeSection === "frodo" || rawObj.activeSection === "plantas" || rawObj.activeSection === "recuerdo" || rawObj.activeSection === "titas")
    ? rawObj.activeSection
    : null;
  def.statusMsg = typeof rawObj.statusMsg === "string" ? rawObj.statusMsg : "";
  def.updatedAt = typeof rawObj.updatedAt === "string" ? rawObj.updatedAt : "";

  var rf = (rawObj.frodo && typeof rawObj.frodo === "object") ? rawObj.frodo : {};
  var rawEntries = Array.isArray(rf.historyEntries) ? rf.historyEntries.slice() : [];
  var legacyText = typeof rf.vetHistoryText === "string" ? rf.vetHistoryText.trim() : "";

  if (rawEntries.length === 0 && legacyText) {
    rawEntries.push({
      id: "hist_legacy_" + Date.now(),
      date: getTodayIsoDate(),
      tag: "Medicacion / Nota",
      text: legacyText
    });
  }

  def.frodo = {
    dailyDateKey: typeof rf.dailyDateKey === "string" && rf.dailyDateKey ? rf.dailyDateKey : getTodayIsoDate(),
    monthlyKey: typeof rf.monthlyKey === "string" && rf.monthlyKey ? rf.monthlyKey : getCurrentYearMonthKey(),
    dailyChecks: (rf.dailyChecks && typeof rf.dailyChecks === "object") ? Object.assign({}, rf.dailyChecks) : {},
    monthlyChecks: (rf.monthlyChecks && typeof rf.monthlyChecks === "object") ? Object.assign({}, rf.monthlyChecks) : {},
    cleanDate: typeof rf.cleanDate === "string" && rf.cleanDate ? rf.cleanDate : getTodayIsoDate(),
    cleanNotes: typeof rf.cleanNotes === "string" ? rf.cleanNotes : "",
    cleanHistory: Array.isArray(rf.cleanHistory) ? rf.cleanHistory : [],
    agendaDate: typeof rf.agendaDate === "string" && rf.agendaDate ? rf.agendaDate : getTodayIsoDate(),
    agendaText: typeof rf.agendaText === "string" ? rf.agendaText : "",
    agendaItems: Array.isArray(rf.agendaItems) ? rf.agendaItems : [],
    vetHistoryText: "",
    historyEntries: rawEntries
  };
  syncFrodoPeriodicResets(def.frodo);

  var rp = (rawObj.plants && typeof rawObj.plants === "object") ? rawObj.plants : {};
  var validSeason = (rp.selectedSeason === "invierno" || rp.selectedSeason === "primavera" || rp.selectedSeason === "verano" || rp.selectedSeason === "otono")
    ? rp.selectedSeason
    : def.plants.selectedSeason;

  def.plants = {
    selectedSeason: validSeason,
    lookupName: typeof rp.lookupName === "string" ? rp.lookupName : "",
    lookupType: typeof rp.lookupType === "string" ? rp.lookupType : "",
    lookupLocation: typeof rp.lookupLocation === "string" ? rp.lookupLocation : "",
    lookupLight: typeof rp.lookupLight === "string" ? rp.lookupLight : "",
    lookupWater: typeof rp.lookupWater === "string" ? rp.lookupWater : "",
    lookupSoil: typeof rp.lookupSoil === "string" ? rp.lookupSoil : "",
    lookupNotes: typeof rp.lookupNotes === "string" ? rp.lookupNotes : "",
    lookupRecords: Array.isArray(rp.lookupRecords) ? rp.lookupRecords : [],
    plantsList: Array.isArray(rp.plantsList) ? rp.plantsList : def.plants.plantsList
  };

  var rr = (rawObj.recuerdo && typeof rawObj.recuerdo === "object") ? rawObj.recuerdo : {};
  def.recuerdo = {
    dayaPhoto: isSafeMascotaImageDataUrl(rr.dayaPhoto) ? rr.dayaPhoto : "",
    hamtiPhoto: isSafeMascotaImageDataUrl(rr.hamtiPhoto) ? rr.hamtiPhoto : "",
    familyMemories: Array.isArray(rr.familyMemories) ? rr.familyMemories : []
  };

  var rt = (rawObj.titas && typeof rawObj.titas === "object") ? rawObj.titas : {};
  var rb = (rt.bella && typeof rt.bella === "object") ? rt.bella : {};
  def.titas = {
    bella: {
      name: "Bella",
      breed: "Pastor malinois",
      photo: isSafeMascotaImageDataUrl(rb.photo) ? rb.photo : "",
      owner: typeof rb.owner === "string" ? rb.owner : "",
      phone: typeof rb.phone === "string" ? rb.phone : "",
      address: typeof rb.address === "string" ? rb.address : "",
      vet: typeof rb.vet === "string" ? rb.vet : "",
      notes: typeof rb.notes === "string" ? rb.notes : ""
    },
    extraPets: Array.isArray(rt.extraPets) ? rt.extraPets.map(function(p) {
      var pet = p && typeof p === "object" ? p : {};
      return Object.assign({}, pet, { photo: isSafeMascotaImageDataUrl(pet.photo) ? pet.photo : "" });
    }) : []
  };

  return def;
}

function loadMascotaLocal() {
  try {
    var raw = window.localStorage.getItem(STORAGE_KEY_MASCOTA_FINAL);
    if (raw) {
      return normalizeMascotaState(JSON.parse(raw));
    }
  } catch (e) {}
  return createDefaultMascotaFinal();
}

function saveMascotaLocal(stObj) {
  try {
    window.localStorage.setItem(STORAGE_KEY_MASCOTA_FINAL, JSON.stringify(stObj));
  } catch (e) {}
}

var mascotaState = loadMascotaLocal();

function trySyncMascotaCloudQuiet(stObj) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return;
  var bridge = (typeof window !== "undefined" && typeof window.getAuthenticatedAppContext === "function")
    ? window.getAuthenticatedAppContext()
    : null;
  var client = bridge && bridge.supabaseClient ? bridge.supabaseClient
    : ((typeof window !== "undefined" && window.supabaseClient) ? window.supabaseClient : null);
  var userId = bridge && bridge.userId ? bridge.userId : null;
  var hhId = bridge && bridge.householdId ? bridge.householdId
    : ((typeof HOUSEHOLD_ID !== "undefined" && HOUSEHOLD_ID) ? HOUSEHOLD_ID : null);
  if (!client || !userId || !hhId) return;

  try {
    client.from("app_records").select("id")
      .eq("household_id", hhId).eq("record_type", MASCOTA_RECORD_TYPE)
      .eq("scope", "shared")
      .order("updated_at", { ascending: false }).limit(1).maybeSingle()
      .then(function(res) {
        if (!res || res.error) {
          if (res && res.error) console.warn("No se pudo consultar el registro de mascota:", res.error.message);
          return;
        }
        if (res.data && res.data.id) {
          client.from("app_records")
            .update({ data: stObj, scope: "shared", user_id: userId, updated_at: stObj.updatedAt || new Date().toISOString() })
            .eq("id", res.data.id)
            .eq("scope", "shared")
            .then(function(updateRes) {
              if (updateRes && updateRes.error) console.warn("No se pudo actualizar el registro de mascota:", updateRes.error.message);
            });
        } else {
          client.from("app_records")
            .insert({ household_id: hhId, user_id: userId, record_type: MASCOTA_RECORD_TYPE, scope: "shared", data: stObj, updated_at: stObj.updatedAt || new Date().toISOString() })
            .then(function(insertRes) {
              if (insertRes && insertRes.error) console.warn("No se pudo crear el registro de mascota:", insertRes.error.message);
            });
        }
      });
  } catch (e) {
    console.warn("Error sincronizando el módulo de mascota:", e);
  }
}

var mascotaCloudLoadInProgress = false;
var mascotaCloudLoadedForUser = null;

function loadMascotaFromCloud(force) {
  var bridge = (typeof window !== "undefined" && typeof window.getAuthenticatedAppContext === "function")
    ? window.getAuthenticatedAppContext() : null;
  var client = bridge && bridge.supabaseClient;
  var userId = bridge && bridge.userId;
  var hhId = bridge && bridge.householdId;
  if (!client || !userId || !hhId || mascotaCloudLoadInProgress) return Promise.resolve(false);
  if (!force && mascotaCloudLoadedForUser === userId) return Promise.resolve(false);

  mascotaCloudLoadInProgress = true;
  return client.from("app_records").select("data, updated_at")
    .eq("household_id", hhId).eq("record_type", MASCOTA_RECORD_TYPE)
    .eq("scope", "shared")
    .order("updated_at", { ascending: false }).limit(1).maybeSingle()
    .then(function(res) {
      if (res && res.error) throw res.error;
      mascotaCloudLoadedForUser = userId;
      if (!res || !res.data || !res.data.data) return false;
      var cloudState = normalizeMascotaState(res.data.data);
      var localState = loadMascotaLocal();
      var cloudTime = new Date(cloudState.updatedAt || res.data.updated_at || 0).getTime() || 0;
      var localTime = new Date(localState.updatedAt || 0).getTime() || 0;
      if (cloudTime >= localTime) {
        mascotaState = cloudState;
        saveMascotaLocal(mascotaState);
        var host = document.getElementById("seccion-dinamica");
        var title = document.getElementById("seccion-titulo");
        if (host && title && title.textContent.indexOf("Mascota") !== -1) renderMascotaModule(host);
        return true;
      }
      trySyncMascotaCloudQuiet(localState);
      return false;
    })
    .catch(function(err) {
      console.warn("No se pudo cargar Mascota desde Supabase:", err && err.message ? err.message : err);
      return false;
    })
    .finally(function() { mascotaCloudLoadInProgress = false; });
}

function persistMascota() {
  mascotaState = normalizeMascotaState(mascotaState);
  mascotaState.updatedAt = new Date().toISOString();
  saveMascotaLocal(mascotaState);
  trySyncMascotaCloudQuiet(mascotaState);
}

function redrawMascota() {
  mascotaState = normalizeMascotaState(mascotaState);
  var host = document.getElementById("seccion-dinamica");
  if (host) renderMascotaModule(host);
}

function openMascotaArea(area) {
  mascotaState = normalizeMascotaState(mascotaState);
  mascotaState.activeSection = (area === "frodo" || area === "plantas" || area === "recuerdo" || area === "titas") ? area : null;
  mascotaState.statusMsg = "";
  persistMascota();
  redrawMascota();
}

function backMascotaHub() {
  mascotaState = normalizeMascotaState(mascotaState);
  mascotaState.activeSection = null;
  mascotaState.statusMsg = "";
  persistMascota();
  redrawMascota();
}

/* --- SR. FRODO --- */
function toggleFrodoItem(group, itemId) {
  mascotaState = normalizeMascotaState(mascotaState);
  var map = mascotaState.frodo[group];
  if (!map) return;
  map[itemId] = !map[itemId];
  mascotaState.statusMsg = group === "dailyChecks"
    ? "Chequeo diario de Sr. Frodo guardado."
    : "Chequeo mensual de Sr. Frodo guardado.";
  persistMascota();
  redrawMascota();
}

function saveFrodoCleanRecord() {
  mascotaState = normalizeMascotaState(mascotaState);
  var dateEl = document.getElementById("frodo-clean-date");
  var notesEl = document.getElementById("frodo-clean-notes");
  var dVal = (dateEl && dateEl.value) ? dateEl.value : getTodayIsoDate();
  var nVal = (notesEl && notesEl.value) ? notesEl.value.trim() : "";

  mascotaState.frodo.cleanDate = dVal;
  mascotaState.frodo.cleanNotes = nVal;
  mascotaState.frodo.cleanHistory.unshift({
    id: "cl_" + Date.now(),
    date: dVal,
    note: nVal || "Limpieza de terrario registrada."
  });
  if (notesEl) notesEl.value = "";
  mascotaState.statusMsg = "Limpieza guardada para el " + formatDateDisplay(dVal) + ".";
  persistMascota();
  redrawMascota();
}

function addFrodoAgendaEntry() {
  mascotaState = normalizeMascotaState(mascotaState);
  var dateEl = document.getElementById("frodo-agenda-date");
  var textEl = document.getElementById("frodo-agenda-text");
  var dVal = (dateEl && dateEl.value) ? dateEl.value : getTodayIsoDate();
  var tVal = (textEl && textEl.value) ? textEl.value.trim() : "";
  if (!tVal) return;

  mascotaState.frodo.agendaDate = dVal;
  mascotaState.frodo.agendaText = tVal;
  mascotaState.frodo.agendaItems.push({
    id: "ag_" + Date.now(),
    date: dVal,
    text: tVal,
    done: false
  });
  if (textEl) textEl.value = "";
  mascotaState.statusMsg = "Pauta guardada en la agenda de Sr. Frodo.";
  persistMascota();
  redrawMascota();
}

function toggleFrodoAgendaItem(id) {
  mascotaState = normalizeMascotaState(mascotaState);
  var list = mascotaState.frodo.agendaItems;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      list[i].done = !list[i].done;
      break;
    }
  }
  persistMascota();
  redrawMascota();
}

function editFrodoAgendaItem(id) {
  mascotaState = normalizeMascotaState(mascotaState);
  var list = mascotaState.frodo.agendaItems;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      var nuevaTexto = prompt("Editar texto de la agenda / pauta:", list[i].text);
      if (nuevaTexto === null) return;
      var nuevaFecha = prompt("Editar fecha (AAAA-MM-DD):", list[i].date);
      if (nuevaFecha === null) return;
      if (nuevaTexto.trim() !== "") list[i].text = nuevaTexto.trim();
      if (nuevaFecha.trim() !== "") list[i].date = nuevaFecha.trim();
      mascotaState.statusMsg = "Entrada de agenda actualizada.";
      persistMascota();
      redrawMascota();
      break;
    }
  }
}

function addFrodoHistoryEntry() {
  mascotaState = normalizeMascotaState(mascotaState);
  var dateEl = document.getElementById("frodo-hist-date");
  var tagEl = document.getElementById("frodo-hist-tag");
  var txtEl = document.getElementById("frodo-vet-history");

  var dVal = (dateEl && dateEl.value) ? dateEl.value : getTodayIsoDate();
  var tagVal = (tagEl && tagEl.value) ? tagEl.value : "Medicacion";
  var tVal = (txtEl && txtEl.value) ? txtEl.value.trim() : "";
  if (!tVal) return;

  mascotaState.frodo.historyEntries.unshift({
    id: "hist_" + Date.now(),
    date: dVal,
    tag: tagVal,
    text: tVal
  });
  if (txtEl) txtEl.value = "";
  mascotaState.statusMsg = "Nueva anotacion anadida al historial.";
  persistMascota();
  redrawMascota();
}

function deleteFrodoHistoryEntry(entryId) {
  mascotaState = normalizeMascotaState(mascotaState);
  var list = mascotaState.frodo.historyEntries;
  var next = [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].id !== entryId) next.push(list[i]);
  }
  mascotaState.frodo.historyEntries = next;
  mascotaState.statusMsg = "Anotacion eliminada del historial.";
  persistMascota();
  redrawMascota();
}

/* --- PLANTAS --- */
function setPlantSeason(val) {
  mascotaState = normalizeMascotaState(mascotaState);
  if (SEASONS_MADRID[val]) {
    mascotaState.plants.selectedSeason = val;
    mascotaState.statusMsg = "Estacion fijada en " + SEASONS_MADRID[val].name + ".";
    persistMascota();
    redrawMascota();
  }
}

function savePlantLookup() {
  mascotaState = normalizeMascotaState(mascotaState);
  var pl = mascotaState.plants;

  var nameEl = document.getElementById("plant-lookup-name");
  var typeEl = document.getElementById("plant-lookup-type");
  var locEl = document.getElementById("plant-lookup-location");
  var lightEl = document.getElementById("plant-lookup-light");
  var waterEl = document.getElementById("plant-lookup-water");
  var soilEl = document.getElementById("plant-lookup-soil");
  var notesEl = document.getElementById("plant-lookup-notes");

  var nVal = nameEl ? nameEl.value.trim() : pl.lookupName;
  var tVal = typeEl ? typeEl.value.trim() : pl.lookupType;
  var lVal = locEl ? locEl.value.trim() : pl.lookupLocation;
  var liVal = lightEl ? lightEl.value.trim() : pl.lookupLight;
  var wVal = waterEl ? waterEl.value.trim() : pl.lookupWater;
  var sVal = soilEl ? soilEl.value.trim() : pl.lookupSoil;
  var noVal = notesEl ? notesEl.value.trim() : pl.lookupNotes;

  pl.lookupName = nVal;
  pl.lookupType = tVal;
  pl.lookupLocation = lVal;
  pl.lookupLight = liVal;
  pl.lookupWater = wVal;
  pl.lookupSoil = sVal;
  pl.lookupNotes = noVal;

  if (nVal || tVal || lVal || liVal || wVal || sVal || noVal) {
    pl.lookupRecords.unshift({
      id: "plr_" + Date.now(),
      name: nVal || "Planta sin nombre",
      type: tVal,
      location: lVal,
      light: liVal,
      water: wVal,
      soil: sVal,
      notes: noVal
    });
  }

  mascotaState.statusMsg = "Datos de consulta guardados.";
  persistMascota();
  redrawMascota();
}

function deletePlantLookupRecord(recId) {
  mascotaState = normalizeMascotaState(mascotaState);
  var list = mascotaState.plants.lookupRecords;
  var next = [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].id !== recId) next.push(list[i]);
  }
  mascotaState.plants.lookupRecords = next;
  mascotaState.statusMsg = "Registro eliminado.";
  persistMascota();
  redrawMascota();
}

function addPlantToGarden() {
  mascotaState = normalizeMascotaState(mascotaState);
  var nameEl = document.getElementById("plant-new-name");
  var zoneEl = document.getElementById("plant-new-zone");
  var waterEl = document.getElementById("plant-new-water");
  var feedEl = document.getElementById("plant-new-feed");
  var pName = (nameEl && nameEl.value) ? nameEl.value.trim() : "";
  if (!pName) return;

  mascotaState.plants.plantsList.push({
    id: "pl_" + Date.now(),
    name: pName,
    zone: (zoneEl && zoneEl.value.trim()) || "Casa / Terraza",
    waterNote: (waterEl && waterEl.value.trim()) || "Segun humedad del sustrato",
    feedNote: (feedEl && feedEl.value.trim()) || "Abono segun estacion",
    lastWater: "-",
    lastFeed: "-"
  });
  if (nameEl) nameEl.value = "";
  if (zoneEl) zoneEl.value = "";
  if (waterEl) waterEl.value = "";
  if (feedEl) feedEl.value = "";
  mascotaState.statusMsg = "Planta anadida a Mis plantas.";
  persistMascota();
  redrawMascota();
}

function deletePlantFromGarden(plantId) {
  mascotaState = normalizeMascotaState(mascotaState);
  var list = mascotaState.plants.plantsList;
  var next = [];
  var removedName = "planta";
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === plantId) {
      removedName = list[i].name || "planta";
    } else {
      next.push(list[i]);
    }
  }
  mascotaState.plants.plantsList = next;
  mascotaState.statusMsg = removedName + " eliminada de Mis plantas.";
  persistMascota();
  redrawMascota();
}

function markPlantCare(plantId, action) {
  mascotaState = normalizeMascotaState(mascotaState);
  var nowStr = new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit" });
  var list = mascotaState.plants.plantsList;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === plantId) {
      if (action === "water") list[i].lastWater = nowStr;
      if (action === "feed") list[i].lastFeed = nowStr;
      mascotaState.statusMsg = list[i].name + ": " + (action === "water" ? "regada hoy" : "abonada hoy") + " (" + nowStr + ").";
      break;
    }
  }
  persistMascota();
  redrawMascota();
}

/* --- RECUERDO --- */
function handleMemorialPhoto(targetPet, event) {
  mascotaState = normalizeMascotaState(mascotaState);
  var file = event && event.target && event.target.files && event.target.files[0];
  if (!file || (targetPet !== "daya" && targetPet !== "hamti") || !validateMascotaImageFile(file, event)) return;
  var reader = new FileReader();
  reader.onload = function(ev) {
    if (!ev.target || !isSafeMascotaImageDataUrl(ev.target.result)) return;
    mascotaState = normalizeMascotaState(mascotaState);
    if (targetPet === "daya") mascotaState.recuerdo.dayaPhoto = ev.target.result;
    if (targetPet === "hamti") mascotaState.recuerdo.hamtiPhoto = ev.target.result;
    mascotaState.statusMsg = "Foto guardada en la ficha de " + (targetPet === "daya" ? "Daya" : "Hamti") + ".";
    persistMascota();
    redrawMascota();
  };
  reader.readAsDataURL(file);
}

function addFamilyMemory() {
  mascotaState = normalizeMascotaState(mascotaState);
  var tellerEl = document.getElementById("mem-teller-input");
  var petEl = document.getElementById("mem-pet-select");
  var momentEl = document.getElementById("mem-moment-input");
  var textEl = document.getElementById("mem-text-input");
  var teller = (tellerEl && tellerEl.value) ? tellerEl.value.trim() : "";
  var pet = (petEl && petEl.value) ? petEl.value : "Daya";
  var moment = (momentEl && momentEl.value) ? momentEl.value.trim() : "";
  var text = (textEl && textEl.value) ? textEl.value.trim() : "";
  if (!text) return;

  mascotaState.recuerdo.familyMemories.unshift({
    id: "fm_" + Date.now(),
    teller: teller || "Familia",
    pet: pet,
    moment: moment,
    text: text
  });
  if (tellerEl) tellerEl.value = "";
  if (momentEl) momentEl.value = "";
  if (textEl) textEl.value = "";
  mascotaState.statusMsg = "Recuerdo guardado.";
  persistMascota();
  redrawMascota();
}

/* --- LAS TITAS --- */
function saveBellaData() {
  mascotaState = normalizeMascotaState(mascotaState);
  var b = mascotaState.titas.bella;
  var ownerEl = document.getElementById("bella-owner-input");
  var phoneEl = document.getElementById("bella-phone-input");
  var addrEl = document.getElementById("bella-address-input");
  var vetEl = document.getElementById("bella-vet-input");
  var notesEl = document.getElementById("bella-notes-input");

  if (ownerEl) b.owner = ownerEl.value;
  if (phoneEl) b.phone = phoneEl.value;
  if (addrEl) b.address = addrEl.value;
  if (vetEl) b.vet = vetEl.value;
  if (notesEl) b.notes = notesEl.value;
  b.breed = "Pastor malinois";

  mascotaState.statusMsg = "Datos de Bella guardados.";
  persistMascota();
  redrawMascota();
}

function handleBellaPhoto(event) {
  mascotaState = normalizeMascotaState(mascotaState);
  var file = event && event.target && event.target.files && event.target.files[0];
  if (!file || !validateMascotaImageFile(file, event)) return;
  var reader = new FileReader();
  reader.onload = function(ev) {
    if (!ev.target || !isSafeMascotaImageDataUrl(ev.target.result)) return;
    mascotaState = normalizeMascotaState(mascotaState);
    mascotaState.titas.bella.photo = ev.target.result;
    mascotaState.statusMsg = "Foto de Bella guardada.";
    persistMascota();
    redrawMascota();
  };
  reader.readAsDataURL(file);
}

var pendingExtraPetPhoto = "";

function handleExtraPetPhotoInput(event) {
  var file = event && event.target && event.target.files && event.target.files[0];
  if (!file || !validateMascotaImageFile(file, event)) return;
  var reader = new FileReader();
  reader.onload = function(ev) {
    if (!ev.target || !isSafeMascotaImageDataUrl(ev.target.result)) return;
    pendingExtraPetPhoto = ev.target.result;
    var prev = document.getElementById("extra-pet-preview");
    if (prev) prev.innerHTML = getSafeMascotaImageHtml(pendingExtraPetPhoto, "Vista previa mascota");
  };
  reader.readAsDataURL(file);
}

function addExtraTitasPet() {
  mascotaState = normalizeMascotaState(mascotaState);
  var nameEl = document.getElementById("extra-pet-name");
  var typeEl = document.getElementById("extra-pet-type");
  var ownerEl = document.getElementById("extra-pet-owner");
  var phoneEl = document.getElementById("extra-pet-phone");
  var addrEl = document.getElementById("extra-pet-address");
  var vetEl = document.getElementById("extra-pet-vet");
  var notesEl = document.getElementById("extra-pet-notes");

  var pName = (nameEl && nameEl.value) ? nameEl.value.trim() : "";
  if (!pName) return;

  mascotaState.titas.extraPets.push({
    id: "ep_" + Date.now(),
    name: pName,
    type: (typeEl && typeEl.value.trim()) || "Mascota",
    photo: pendingExtraPetPhoto || "",
    owner: (ownerEl && ownerEl.value.trim()) || "",
    phone: (phoneEl && phoneEl.value.trim()) || "",
    address: (addrEl && addrEl.value.trim()) || "",
    vet: (vetEl && vetEl.value.trim()) || "",
    notes: (notesEl && notesEl.value.trim()) || ""
  });

  pendingExtraPetPhoto = "";
  if (nameEl) nameEl.value = "";
  if (typeEl) typeEl.value = "";
  if (ownerEl) ownerEl.value = "";
  if (phoneEl) phoneEl.value = "";
  if (addrEl) addrEl.value = "";
  if (vetEl) vetEl.value = "";
  if (notesEl) notesEl.value = "";

  mascotaState.statusMsg = "Ficha de " + pName + " guardada.";
  persistMascota();
  redrawMascota();
}

function deleteExtraTitasPet(petId) {
  mascotaState = normalizeMascotaState(mascotaState);
  var list = mascotaState.titas.extraPets;
  var next = [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].id !== petId) next.push(list[i]);
  }
  mascotaState.titas.extraPets = next;
  mascotaState.statusMsg = "Ficha eliminada.";
  persistMascota();
  redrawMascota();
}

/* --- RENDERIZADORES --- */
function renderMascotaHubView() {
  return '' +
    '<div class="msc-hero">' +
      '<div style="font-size:1.08rem; font-weight:800; margin-bottom:0.25rem;">Mascota</div>' +
      '<div class="msc-desc">Selecciona cada seccion para entrar en su espacio.</div>' +
    '</div>' +

    '<div class="msc-group">' +
      '<div class="msc-group-title">Cuidados del dia a dia</div>' +
      '<div class="msc-grid">' +
        '<div class="msc-card">' +
          '<div class="msc-card-head">' +
            '<span class="msc-card-name"><span>' + MASCOTA_ICONS.frodo + '</span><span>Sr. Frodo</span></span>' +
            '<button type="button" class="msc-explore" onclick="openMascotaArea(\'frodo\')">Explorar -&gt;</button>' +
          '</div>' +
          '<div class="msc-desc">Chequeos diarios y mensuales, limpieza del terrario con calendario y observaciones, agenda de fechas e historial.</div>' +
        '</div>' +

        '<div class="msc-card">' +
          '<div class="msc-card-head">' +
            '<span class="msc-card-name"><span>' + MASCOTA_ICONS.planta + '</span><span>Plantas</span></span>' +
            '<button type="button" class="msc-explore" onclick="openMascotaArea(\'plantas\')">Explorar -&gt;</button>' +
          '</div>' +
          '<div class="msc-desc">Cuidados segun estacion en Madrid, registro y consulta de datos de plantas y mis plantas con riego y abono.</div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="msc-group">' +
      '<div class="msc-group-title">Familia y cercanos</div>' +
      '<div class="msc-grid">' +
        '<div class="msc-card">' +
          '<div class="msc-card-head">' +
            '<span class="msc-card-name"><span>' + MASCOTA_ICONS.recuerdo + '</span><span>Recuerdo</span></span>' +
            '<button type="button" class="msc-explore" onclick="openMascotaArea(\'recuerdo\')">Explorar -&gt;</button>' +
          '</div>' +
          '<div class="msc-desc">Fichas con foto de Daya y Hamti, y recuerdos contados por la familia con su nombre.</div>' +
        '</div>' +

        '<div class="msc-card">' +
          '<div class="msc-card-head">' +
            '<span class="msc-card-name"><span>' + MASCOTA_ICONS.titas + '</span><span>Las Titas</span></span>' +
            '<button type="button" class="msc-explore" onclick="openMascotaArea(\'titas\')">Explorar -&gt;</button>' +
          '</div>' +
          '<div class="msc-desc">Ficha de Bella (pastor malinois) con datos de emergencia y espacio de Mascotas con foto.</div>' +
        '</div>' +
      '</div>' +
    '</div>';
}

function renderFrodoAreaView() {
  var fr = mascotaState.frodo;

  function renderCheckGroup(title, groupKey, items, resetNote) {
    var html = "";
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var checked = !!(fr[groupKey] && fr[groupKey][it.id]);
      html += '' +
        '<label class="msc-check-item">' +
          '<input type="checkbox" class="task-checkbox" ' + (checked ? "checked" : "") + ' onchange="toggleFrodoItem(\'' + escMascota(groupKey) + "', '" + escMascota(it.id) + '\')">' +
          '<span style="font-size:0.78rem; font-weight:600; ' + (checked ? "text-decoration:line-through; opacity:0.65;" : "") + '">' + escMascota(it.label) + "</span>" +
        "</label>";
    }
    return '' +
      '<div class="msc-section">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.55rem;">' +
          '<div class="msc-section-title" style="margin:0;">' + escMascota(title) + '</div>' +
          (resetNote ? '<span class="msc-desc">' + escMascota(resetNote) + "</span>" : "") +
        "</div>" +
        '<div class="msc-checks">' + html + "</div>" +
      "</div>";
  }

  var cleanHistHtml = "";
  for (var c = 0; c < fr.cleanHistory.length; c++) {
    var ch = fr.cleanHistory[c];
    cleanHistHtml += '' +
      '<div class="history-item-card">' +
        '<div class="history-item-top"><span>' + escMascota(formatDateDisplay(ch.date)) + "</span></div>" +
        '<div class="history-item-note">' + escMascota(ch.note) + "</div>" +
      "</div>";
  }

  var agendaHtml = "";
  for (var a = 0; a < fr.agendaItems.length; a++) {
    var ag = fr.agendaItems[a];
    agendaHtml += '' +
      '<div class="task-item-card" style="margin-bottom:0.4rem;">' +
        '<label style="display:flex; align-items:center; gap:0.6rem; cursor:pointer; flex:1;">' +
          '<input type="checkbox" class="task-checkbox" ' + (ag.done ? "checked" : "") + ' onchange="toggleFrodoAgendaItem(\'' + escMascota(ag.id) + '\')">' +
          '<div class="task-info">' +
            '<span class="task-title" style="' + (ag.done ? "text-decoration:line-through; opacity:0.65;" : "") + '">' + escMascota(ag.text) + "</span>" +
            '<span class="task-pts">' + escMascota(formatDateDisplay(ag.date)) + "</span>" +
          "</div>" +
        "</label>" +
        '<button type="button" class="inv-btn-mini" onclick="editFrodoAgendaItem(\'' + escMascota(ag.id) + '\')">Editar</button>' +
      "</div>";
  }

  var historyEntriesHtml = "";
  for (var h = 0; h < fr.historyEntries.length; h++) {
    var he = fr.historyEntries[h];
    historyEntriesHtml += '' +
      '<div class="msc-note-card">' +
        '<div class="msc-note-top">' +
          '<div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap;">' +
            '<span class="ex-tag">' + escMascota(he.tag || "Anotacion") + "</span>" +
            "<span>" + escMascota(formatDateDisplay(he.date)) + "</span>" +
          "</div>" +
          '<button type="button" class="inv-btn-mini" onclick="deleteFrodoHistoryEntry(\'' + escMascota(he.id) + '\')">Borrar</button>' +
        "</div>" +
        '<div class="msc-note-body">' + escMascota(he.text) + "</div>" +
      "</div>";
  }

  return '' +
    '<button type="button" class="btn-back" onclick="backMascotaHub()">&lt;- Volver a Mascota</button>' +
    '<div class="msc-hero">' +
      '<div style="font-size:1.05rem; font-weight:800;">' + MASCOTA_ICONS.frodo + ' Sr. Frodo</div>' +
      '<div class="msc-desc">Observaciones diarias y mensuales, limpieza de terrario, agenda de fechas e historial.</div>' +
    '</div>' +

    renderCheckGroup("Observaciones y chequeo diario", "dailyChecks", FRODO_DAILY_LIST, "Se reinicia cada dia") +
    renderCheckGroup("Observaciones y chequeo mensual", "monthlyChecks", FRODO_MONTHLY_LIST, "Se reinicia cada mes") +

    '<div class="msc-section">' +
      '<div class="msc-section-title">Limpieza del terrario</div>' +
      '<div class="msc-two-col">' +
        '<div class="profile-form-group">' +
          '<label>Fecha de limpieza</label>' +
          '<input type="date" id="frodo-clean-date" class="profile-input" value="' + escMascota(fr.cleanDate || getTodayIsoDate()) + '">' +
        '</div>' +
        '<div class="profile-form-group">' +
          '<label>Observaciones (por si ves algo raro)</label>' +
          '<input type="text" id="frodo-clean-notes" class="profile-input" placeholder="Anota cualquier observacion del terrario...">' +
        '</div>' +
      '</div>' +
      '<button type="button" class="btn-submit" style="font-size:0.78rem; padding:0.45rem 0.9rem;" onclick="saveFrodoCleanRecord()">Registrar limpieza</button>' +
      (cleanHistHtml ? '<div style="margin-top:0.65rem;">' + cleanHistHtml + "</div>" : "") +
    '</div>' +

    '<div class="msc-section">' +
      '<div class="msc-section-title">Agenda y pautas</div>' +
      agendaHtml +
      '<div class="msc-two-col" style="margin-top:0.5rem;">' +
        '<div class="profile-form-group">' +
          '<label>Fecha de la pauta o cita</label>' +
          '<input type="date" id="frodo-agenda-date" class="profile-input" value="' + escMascota(fr.agendaDate || getTodayIsoDate()) + '">' +
        '</div>' +
        '<div class="profile-form-group">' +
          '<label>Pauta o anotacion</label>' +
          '<input type="text" id="frodo-agenda-text" class="profile-input" placeholder="Escribe la pauta o fecha a recordar...">' +
        '</div>' +
      '</div>' +
      '<button type="button" class="btn-secondary" onclick="addFrodoAgendaEntry()">Guardar en agenda</button>' +
    '</div>' +

    '<div class="msc-section">' +
      '<div class="msc-section-title">Historial y anotaciones</div>' +
      (historyEntriesHtml ? '<div style="margin-bottom:0.7rem;">' + historyEntriesHtml + "</div>" : "") +
      '<div class="msc-two-col">' +
        '<div class="profile-form-group">' +
          '<label>Fecha</label>' +
          '<input type="date" id="frodo-hist-date" class="profile-input" value="' + escMascota(getTodayIsoDate()) + '">' +
        '</div>' +
        '<div class="profile-form-group">' +
          '<label>Tipo de registro</label>' +
          '<select id="frodo-hist-tag" class="profile-input">' +
            '<option value="Medicacion">Medicacion</option>' +
            '<option value="Veterinario">Veterinario</option>' +
            '<option value="Anotacion">Anotacion</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
      '<textarea id="frodo-vet-history" class="msc-wide-textarea" placeholder="Escribe aqui una nueva toma de medicamento, revision veterinaria o anotacion..."></textarea>' +
      '<button type="button" class="btn-submit" style="font-size:0.78rem; padding:0.45rem 0.9rem; margin-top:0.55rem;" onclick="addFrodoHistoryEntry()">Anadir al historial</button>' +
    '</div>';
}

function renderPlantsAreaView() {
  var pl = mascotaState.plants;
  var seasonKey = SEASONS_MADRID[pl.selectedSeason] ? pl.selectedSeason : getSeasonKeyMadrid();
  var season = SEASONS_MADRID[seasonKey];

  var listHtml = '<div class="msc-grid">';
  for (var i = 0; i < pl.plantsList.length; i++) {
    var item = pl.plantsList[i];
    listHtml += '' +
      '<div class="msc-card">' +
        '<div class="msc-card-head">' +
          '<span class="msc-card-name"><span>' + MASCOTA_ICONS.planta + '</span><span>' + escMascota(item.name) + "</span></span>" +
          '<div style="display:flex; align-items:center; gap:0.35rem; flex-wrap:wrap;">' +
            '<span class="ex-tag">' + escMascota(item.zone) + "</span>" +
            '<button type="button" class="inv-btn-mini" onclick="deletePlantFromGarden(\'' + escMascota(item.id) + '\')">Borrar</button>' +
          "</div>" +
        "</div>" +
        '<div class="msc-desc">Riego: ' + escMascota(item.waterNote) + " - Abono: " + escMascota(item.feedNote) + "</div>" +
        '<div class="msc-desc" style="color:var(--text-main);">Regada: ' + escMascota(item.lastWater) + " - Abonada: " + escMascota(item.lastFeed) + "</div>" +
        '<div class="ex-inputs-row">' +
          '<button type="button" class="alt-btn" onclick="markPlantCare(\'' + escMascota(item.id) + "', 'water')\">Regada hoy</button>" +
          '<button type="button" class="alt-btn" onclick="markPlantCare(\'' + escMascota(item.id) + "', 'feed')\">Abonada hoy</button>" +
        "</div>" +
      "</div>";
  }
  listHtml += "</div>";

  var recordsHtml = "";
  for (var r = 0; r < pl.lookupRecords.length; r++) {
    var rec = pl.lookupRecords[r];
    var parts = [];
    if (rec.type) parts.push("Tipo: " + rec.type);
    if (rec.location) parts.push("Ubicacion: " + rec.location);
    if (rec.light) parts.push("Luz: " + rec.light);
    if (rec.water) parts.push("Riego: " + rec.water);
    if (rec.soil) parts.push("Sustrato: " + rec.soil);

    recordsHtml += '' +
      '<div class="msc-extra-row">' +
        '<div class="msc-extra-info">' +
          '<strong style="font-size:0.88rem;">' + escMascota(rec.name) + "</strong>" +
          (parts.length ? '<div class="msc-desc" style="margin-top:0.2rem;">' + escMascota(parts.join(" \u00b7 ")) + "</div>" : "") +
          (rec.notes ? '<div class="msc-desc" style="color:var(--text-main); margin-top:0.15rem;">Datos / notas: ' + escMascota(rec.notes) + "</div>" : "") +
        "</div>" +
        '<button type="button" class="inv-btn-mini" onclick="deletePlantLookupRecord(\'' + escMascota(rec.id) + '\')">Borrar</button>' +
      "</div>";
  }

  return '' +
    '<button type="button" class="btn-back" onclick="backMascotaHub()">&lt;- Volver a Mascota</button>' +
    '<div class="msc-hero">' +
      '<div style="font-size:1.05rem; font-weight:800;">' + MASCOTA_ICONS.planta + ' Plantas</div>' +
      '<div class="msc-desc">Cuidados segun estacion en Madrid, registro de datos de plantas y mis plantas.</div>' +
    '</div>' +

    '<div class="msc-section">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.5rem;">' +
        '<div class="msc-section-title" style="margin:0;">Cuidados segun estacion</div>' +
        '<select class="mini-select" onchange="setPlantSeason(this.value)">' +
          '<option value="invierno" ' + (seasonKey === "invierno" ? "selected" : "") + ">Invierno (Frio - Madrid)</option>" +
          '<option value="primavera" ' + (seasonKey === "primavera" ? "selected" : "") + ">Primavera (Brote activo - Madrid)</option>" +
          '<option value="verano" ' + (seasonKey === "verano" ? "selected" : "") + ">Verano (Calor - Madrid)</option>" +
          '<option value="otono" ' + (seasonKey === "otono" ? "selected" : "") + ">Otono (Transicion - Madrid)</option>" +
        "</select>" +
      '</div>' +
      '<div class="msc-desc" style="color:var(--text-main); margin-bottom:0.3rem;">Riego: ' + escMascota(season.watering) + "</div>" +
      '<div class="msc-desc" style="margin-bottom:0.3rem;">Abono: ' + escMascota(season.fertilizer) + "</div>" +
      '<div class="msc-desc">Ubicacion y clima: ' + escMascota(season.climate) + "</div>" +
    '</div>' +

    '<div class="msc-section">' +
      '<div class="msc-section-title">Consulta y registro de datos de plantas</div>' +
      (recordsHtml ? '<div style="margin-bottom:0.65rem;">' + recordsHtml + "</div>" : "") +
      '<div class="msc-two-col">' +
        '<div class="profile-form-group">' +
          '<label>Nombre de la planta</label>' +
          '<input type="text" id="plant-lookup-name" class="profile-input" value="' + escMascota(pl.lookupName) + '" placeholder="Nombre o especie...">' +
        '</div>' +
        '<div class="profile-form-group">' +
          '<label>Tipo / familia</label>' +
          '<input type="text" id="plant-lookup-type" class="profile-input" value="' + escMascota(pl.lookupType) + '" placeholder="Suculenta, interior, exterior...">' +
        '</div>' +
        '<div class="profile-form-group">' +
          '<label>Ubicacion</label>' +
          '<input type="text" id="plant-lookup-location" class="profile-input" value="' + escMascota(pl.lookupLocation) + '" placeholder="Terraza, salon, ventana...">' +
        '</div>' +
        '<div class="profile-form-group">' +
          '<label>Luz</label>' +
          '<input type="text" id="plant-lookup-light" class="profile-input" value="' + escMascota(pl.lookupLight) + '" placeholder="Luz directa, indirecta, semisombra...">' +
        '</div>' +
        '<div class="profile-form-group">' +
          '<label>Riego</label>' +
          '<input type="text" id="plant-lookup-water" class="profile-input" value="' + escMascota(pl.lookupWater) + '" placeholder="Frecuencia o criterio de riego...">' +
        '</div>' +
        '<div class="profile-form-group">' +
          '<label>Sustrato y abono</label>' +
          '<input type="text" id="plant-lookup-soil" class="profile-input" value="' + escMascota(pl.lookupSoil) + '" placeholder="Drenaje, mezcla, abono...">' +
        '</div>' +
      '</div>' +
      '<div class="profile-form-group">' +
        '<label>Otros datos y cuidados especiales</label>' +
        '<textarea id="plant-lookup-notes" class="post-input" rows="2" placeholder="Anota aqui todos los datos que quieras registrar...">' + escMascota(pl.lookupNotes) + "</textarea>" +
      '</div>' +
      '<button type="button" class="btn-submit" style="font-size:0.78rem; padding:0.45rem 0.9rem;" onclick="savePlantLookup()">Guardar datos de consulta</button>' +
    '</div>' +

    '<div class="msc-section">' +
      '<div class="msc-section-title">Mis plantas</div>' +
      listHtml +
      '<div class="msc-two-col" style="margin-top:0.65rem;">' +
        '<input type="text" id="plant-new-name" class="profile-input" placeholder="Nombre de la planta...">' +
        '<input type="text" id="plant-new-zone" class="profile-input" placeholder="Ubicacion (terraza o interior)...">' +
        '<input type="text" id="plant-new-water" class="profile-input" placeholder="Pauta de riego...">' +
        '<input type="text" id="plant-new-feed" class="profile-input" placeholder="Pauta de abono...">' +
      '</div>' +
      '<button type="button" class="btn-secondary" style="margin-top:0.5rem;" onclick="addPlantToGarden()">Anadir planta</button>' +
    '</div>';
}

function renderRecuerdoAreaView() {
  var rec = mascotaState.recuerdo;
  var memCards = "";
  for (var i = 0; i < rec.familyMemories.length; i++) {
    var m = rec.familyMemories[i];
    memCards += '' +
      '<div class="history-item-card">' +
        '<div class="history-item-top"><span>' + MASCOTA_ICONS.recuerdo + " " + escMascota(m.pet) + " - Contado por " + escMascota(m.teller) + '</span><span>' + escMascota(m.moment || "") + "</span></div>" +
        '<div class="history-item-note" style="color:var(--text-main); margin-top:0.25rem;">' + escMascota(m.text) + "</div>" +
      "</div>";
  }

  return '' +
    '<button type="button" class="btn-back" onclick="backMascotaHub()">&lt;- Volver a Mascota</button>' +
    '<div class="msc-hero">' +
      '<div style="font-size:1.05rem; font-weight:800;">' + MASCOTA_ICONS.recuerdo + ' Recuerdo</div>' +
      '<div class="msc-desc">Fichas con foto y recuerdos compartidos por la familia.</div>' +
    '</div>' +

    '<div class="msc-section">' +
      '<div class="msc-section-title">Fichas</div>' +
      '<div class="msc-two-col">' +
        '<div class="msc-card">' +
          '<div class="msc-card-name">' + MASCOTA_ICONS.recuerdo + ' Daya</div>' +
          '<div class="msc-photo-box">' +
            (getSafeMascotaImageHtml(rec.dayaPhoto, "Foto de Daya") || "Anade una foto de Daya") +
          '</div>' +
          '<label class="btn-secondary" style="text-align:center;">' + (rec.dayaPhoto ? "Cambiar foto de Daya" : "Elegir foto de Daya") + '<input type="file" accept="image/png,image/jpeg,image/webp" style="display:none;" onchange="handleMemorialPhoto(\'daya\', event)"></label>' +
        '</div>' +

        '<div class="msc-card">' +
          '<div class="msc-card-name">' + MASCOTA_ICONS.recuerdo + ' Hamti</div>' +
          '<div class="msc-photo-box">' +
            (getSafeMascotaImageHtml(rec.hamtiPhoto, "Foto de Hamti") || "Anade una foto de Hamti") +
          '</div>' +
          '<label class="btn-secondary" style="text-align:center;">' + (rec.hamtiPhoto ? "Cambiar foto de Hamti" : "Elegir foto de Hamti") + '<input type="file" accept="image/png,image/jpeg,image/webp" style="display:none;" onchange="handleMemorialPhoto(\'hamti\', event)"></label>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="msc-section">' +
      '<div class="msc-section-title">Recuerdos contados por la familia</div>' +
      memCards +
      '<div class="msc-two-col" style="margin-top:0.55rem;">' +
        '<div class="profile-form-group">' +
          '<label>Quien cuenta el recuerdo (su nombre)</label>' +
          '<input type="text" id="mem-teller-input" class="profile-input" placeholder="Nombre de quien lo cuenta...">' +
        '</div>' +
        '<div class="profile-form-group">' +
          '<label>Ficha</label>' +
          '<select id="mem-pet-select" class="profile-input">' +
            '<option value="Daya">Daya</option>' +
            '<option value="Hamti">Hamti</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
      '<div class="profile-form-group">' +
        '<label>Momento o detalle especial</label>' +
        '<input type="text" id="mem-moment-input" class="profile-input" placeholder="Ej. Un dia de paseo, una manana en casa...">' +
      '</div>' +
      '<div class="profile-form-group">' +
        '<label>Recuerdo o dedicatoria</label>' +
        '<textarea id="mem-text-input" class="post-input" rows="2" placeholder="Escribe aqui el recuerdo para que quede siempre..."></textarea>' +
      '</div>' +
      '<button type="button" class="btn-submit" style="font-size:0.78rem; padding:0.45rem 0.9rem;" onclick="addFamilyMemory()">Guardar recuerdo</button>' +
    '</div>';
}

function renderTitasAreaView() {
  var b = mascotaState.titas.bella;
  var extras = mascotaState.titas.extraPets;

  var extrasHtml = "";
  for (var i = 0; i < extras.length; i++) {
    var ep = extras[i];
    var metaBits = [];
    if (ep.owner) metaBits.push("Dueno: " + ep.owner);
    if (ep.phone) metaBits.push("Tel: " + ep.phone);
    if (ep.address) metaBits.push("Dir: " + ep.address);
    if (ep.vet) metaBits.push("Vet: " + ep.vet);

    extrasHtml += '' +
      '<div class="msc-extra-row">' +
        '<div class="msc-extra-thumb">' +
          (getSafeMascotaImageHtml(ep.photo, "Foto de " + (ep.name || "mascota")) || "Foto") +
        '</div>' +
        '<div class="msc-extra-info">' +
          '<div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap;">' +
            '<strong style="font-size:0.88rem;">' + escMascota(ep.name) + "</strong>" +
            '<span class="ex-tag">' + escMascota(ep.type) + "</span>" +
          "</div>" +
          (metaBits.length ? '<div class="msc-desc" style="margin-top:0.2rem;">' + escMascota(metaBits.join(" \u00b7 ")) + "</div>" : "") +
          (ep.notes ? '<div class="msc-desc" style="color:var(--text-main); margin-top:0.15rem;">Nota: ' + escMascota(ep.notes) + "</div>" : "") +
        "</div>" +
        '<button type="button" class="inv-btn-mini" onclick="deleteExtraTitasPet(\'' + escMascota(ep.id) + '\')">Borrar</button>' +
      "</div>";
  }

  return '' +
    '<button type="button" class="btn-back" onclick="backMascotaHub()">&lt;- Volver a Mascota</button>' +
    '<div class="msc-hero">' +
      '<div style="font-size:1.05rem; font-weight:800;">' + MASCOTA_ICONS.titas + ' Las Titas</div>' +
      '<div class="msc-desc">Ficha de Bella (pastor malinois) con datos de emergencia y espacio de Mascotas.</div>' +
    '</div>' +

    '<div class="msc-section">' +
      '<div class="msc-section-title">Ficha de Bella - Pastor malinois</div>' +
      '<div class="msc-photo-box" style="height:185px;">' +
        (getSafeMascotaImageHtml(b.photo, "Foto de Bella") || "Anade una foto de Bella") +
      '</div>' +
      '<label class="btn-secondary" style="display:inline-block; margin-bottom:0.75rem;">Subir foto de Bella<input type="file" accept="image/png,image/jpeg,image/webp" style="display:none;" onchange="handleBellaPhoto(event)"></label>' +

      '<div class="msc-two-col">' +
        '<div class="profile-form-group">' +
          '<label>Dueno</label>' +
          '<input type="text" id="bella-owner-input" class="profile-input" value="' + escMascota(b.owner) + '" placeholder="">' +
        '</div>' +
        '<div class="profile-form-group">' +
          '<label>Numero</label>' +
          '<input type="text" id="bella-phone-input" class="profile-input" value="' + escMascota(b.phone) + '" placeholder="">' +
        '</div>' +
        '<div class="profile-form-group">' +
          '<label>Direccion</label>' +
          '<input type="text" id="bella-address-input" class="profile-input" value="' + escMascota(b.address) + '" placeholder="">' +
        '</div>' +
        '<div class="profile-form-group">' +
          '<label>Veterinario</label>' +
          '<input type="text" id="bella-vet-input" class="profile-input" value="' + escMascota(b.vet) + '" placeholder="">' +
        '</div>' +
      '</div>' +

      '<div class="profile-form-group">' +
        '<label>Nota</label>' +
        '<textarea id="bella-notes-input" class="post-input" rows="2" placeholder="Anota aqui cualquier detalle o nota...">' + escMascota(b.notes) + "</textarea>" +
      '</div>' +
      '<button type="button" class="btn-submit" style="font-size:0.78rem; padding:0.45rem 0.9rem;" onclick="saveBellaData()">Guardar datos de Bella</button>' +
    '</div>' +

    '<div class="msc-section">' +
      '<div class="msc-section-title">' + MASCOTA_ICONS.mascotas + ' Mascotas</div>' +
      (extrasHtml ? '<div style="margin-bottom:0.7rem;">' + extrasHtml + "</div>" : "") +
      '<div class="msc-photo-box" id="extra-pet-preview" style="height:130px;">Foto de la mascota</div>' +
      '<label class="btn-secondary" style="display:inline-block; margin-bottom:0.65rem;">Elegir foto<input type="file" accept="image/png,image/jpeg,image/webp" style="display:none;" onchange="handleExtraPetPhotoInput(event)"></label>' +
      '<div class="msc-two-col">' +
        '<input type="text" id="extra-pet-name" class="profile-input" placeholder="Nombre de la mascota...">' +
        '<input type="text" id="extra-pet-type" class="profile-input" placeholder="Tipo o raza (ej. gato, perro)...">' +
        '<input type="text" id="extra-pet-owner" class="profile-input" placeholder="Dueno...">' +
        '<input type="text" id="extra-pet-phone" class="profile-input" placeholder="Numero...">' +
        '<input type="text" id="extra-pet-address" class="profile-input" placeholder="Direccion...">' +
        '<input type="text" id="extra-pet-vet" class="profile-input" placeholder="Veterinario...">' +
      '</div>' +
      '<div class="profile-form-group" style="margin-top:0.55rem;">' +
        '<label>Nota</label>' +
        '<textarea id="extra-pet-notes" class="post-input" rows="2" placeholder="Notas de emergencia o cuidados..."></textarea>' +
      '</div>' +
      '<button type="button" class="btn-secondary" onclick="addExtraTitasPet()">Agregar ficha con foto</button>' +
    '</div>';
}

function renderMascotaModule(container) {
  ensureMascotaStyles();
  mascotaState = loadMascotaLocal();
  loadMascotaFromCloud(false);

  var host = container || document.getElementById("seccion-dinamica");
  if (!host) return;

  var secTitle = document.getElementById("seccion-titulo");
  if (secTitle) secTitle.textContent = "Mascota";

  var area = mascotaState.activeSection;
  var body = "";
  if (area === "frodo") body = renderFrodoAreaView();
  else if (area === "plantas") body = renderPlantsAreaView();
  else if (area === "recuerdo") body = renderRecuerdoAreaView();
  else if (area === "titas") body = renderTitasAreaView();
  else body = renderMascotaHubView();

  host.innerHTML = '' +
    (mascotaState.statusMsg
      ? '<div class="save-status-note" style="margin-bottom:0.65rem;">' + escMascota(mascotaState.statusMsg) + "</div>"
      : "") +
    body;
}

window.renderMascotaModule = renderMascotaModule;
window.loadMascotaFromCloud = loadMascotaFromCloud;
window.openMascotaArea = openMascotaArea;
window.backMascotaHub = backMascotaHub;
window.toggleFrodoItem = toggleFrodoItem;
window.saveFrodoCleanRecord = saveFrodoCleanRecord;
window.addFrodoAgendaEntry = addFrodoAgendaEntry;
window.toggleFrodoAgendaItem = toggleFrodoAgendaItem;
window.editFrodoAgendaItem = editFrodoAgendaItem;
window.addFrodoHistoryEntry = addFrodoHistoryEntry;
window.deleteFrodoHistoryEntry = deleteFrodoHistoryEntry;
window.setPlantSeason = setPlantSeason;
window.savePlantLookup = savePlantLookup;
window.deletePlantLookupRecord = deletePlantLookupRecord;
window.addPlantToGarden = addPlantToGarden;
window.deletePlantFromGarden = deletePlantFromGarden;
window.markPlantCare = markPlantCare;
window.handleMemorialPhoto = handleMemorialPhoto;
window.addFamilyMemory = addFamilyMemory;
window.saveBellaData = saveBellaData;
window.handleBellaPhoto = handleBellaPhoto;
window.handleExtraPetPhotoInput = handleExtraPetPhotoInput;
window.addExtraTitasPet = addExtraTitasPet;
window.deleteExtraTitasPet = deleteExtraTitasPet;