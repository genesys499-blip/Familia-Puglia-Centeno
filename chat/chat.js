/* =========================================================
   CHAT INTERNO Y EMERGENCIAS (GENESYS Y CLARA)
   - Chat interno con envio y lectura en tiempo real en Supabase
   - Modo Emergencia con avisos rapidos de 1 toque
   - Respaldo local en el dispositivo
   ========================================================= */

var CHAT_STORAGE_MSGS = "fpc_chat_mensajes_v2";
var CHAT_STORAGE_USER = "fpc_chat_perfil_v2";
var chatRealtimeChannel = null;

var CHAT_EMERGENCY_QUICK = [
  "Estoy bien, todo controlado",
  "Sin luz en casa, tengo datos moviles",
  "¿Donde estas?",
  "Voy para alla",
  "¿Necesitas que compre o traiga algo?",
  "Llamame en cuanto puedas"
];

var chatViewState = {
  user: localStorage.getItem(CHAT_STORAGE_USER) || "alejandra",
  emergency: false,
  online: typeof navigator !== "undefined" ? navigator.onLine : true,
  messages: [],
  status: ""
};

function escChatText(val) {
  if (typeof escapeAttr === "function") return escapeAttr(val);
  if (val === null || val === undefined) return "";
  return String(val)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getChatAuthenticatedContext() {
  var bridge = (typeof window !== "undefined" && typeof window.getAuthenticatedAppContext === "function")
    ? window.getAuthenticatedAppContext() : null;
  var client = (bridge && bridge.supabaseClient) || (typeof window !== "undefined" ? window.supabaseClient : null);
  var userId = (bridge && bridge.userId) || (typeof window !== "undefined" ? window.authenticatedAppUserId : null);
  var householdId = (bridge && bridge.householdId) || (typeof window !== "undefined" ? window.HOUSEHOLD_ID : null);
  if (!client || !userId || !householdId) return null;
  return { client: client, userId: userId, householdId: householdId };
}

function getChatSupabaseClient() {
  var auth = getChatAuthenticatedContext();
  return auth ? auth.client : null;
}

function formatChatHora(isoDate) {
  try {
    var d = isoDate ? new Date(isoDate) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    return d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  } catch (e) {
    return "";
  }
}

function loadLocalChatMsgs() {
  try {
    var raw = localStorage.getItem(CHAT_STORAGE_MSGS);
    if (!raw) return [];
    var parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveLocalChatMsgs() {
  try {
    localStorage.setItem(CHAT_STORAGE_MSGS, JSON.stringify(chatViewState.messages));
  } catch (e) {}
}

function mergeChatMessage(msg) {
  if (!msg || !msg.text) return false;
  var list = chatViewState.messages;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id && msg.id && list[i].id === msg.id) return false;
    if (
      list[i].sender === msg.sender &&
      list[i].text === msg.text &&
      list[i].time === msg.time
    ) {
      return false;
    }
  }
  list.push(msg);
  return true;
}

function fetchSupabaseMessages() {
  var auth = getChatAuthenticatedContext();
  if (!auth) return;
  try {
    auth.client.from("mensajes_internos")
      .select("*")
      .eq("household_id", auth.householdId)
      .order("creado_en", { ascending: true })
      .limit(100)
      .then(function(res) {
        if (!res || res.error || !Array.isArray(res.data)) return;
        var added = false;
        for (var i = 0; i < res.data.length; i++) {
          var row = res.data[i];
          var mapped = {
            id: row.id ? String(row.id) : "sb_" + i + "_" + (row.creado_en || ""),
            sender: row.remitente === "clara" ? "clara" : "alejandra",
            text: row.mensaje || "",
            time: formatChatHora(row.creado_en),
            isEmergency: !!row.es_emergencia
          };
          if (mergeChatMessage(mapped)) added = true;
        }
        if (added) {
          saveLocalChatMsgs();
          paintChatScreen();
        }
      });
  } catch (e) {}
}

function subscribeSupabaseMessages() {
  var auth = getChatAuthenticatedContext();
  if (!auth || typeof auth.client.channel !== "function" || chatRealtimeChannel) return;
  try {
    chatRealtimeChannel = auth.client
      .channel("chat_mensajes_internos_live")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "mensajes_internos", filter: "household_id=eq." + auth.householdId },
        function(payload) {
          var row = payload && payload.new ? payload.new : null;
          if (!row || row.household_id !== auth.householdId) return;
          var mapped = {
            id: row.id ? String(row.id) : "sb_" + Date.now(),
            sender: row.remitente === "clara" ? "clara" : "alejandra",
            text: row.mensaje || "",
            time: formatChatHora(row.creado_en),
            isEmergency: !!row.es_emergencia
          };
          if (mergeChatMessage(mapped)) {
            saveLocalChatMsgs();
            paintChatScreen();
          }
        }
      )
      .subscribe();
  } catch (e) {}
}

function ensureChatStyles() {
  var id = "fpc-chat-clean-styles";
  var styleEl = document.getElementById(id);
  var css = [
    ".ch-box { display: flex; flex-direction: column; height: 74vh; max-height: 680px; background: rgba(15, 23, 42, 0.58); border: 1px solid var(--border, rgba(148, 163, 184, 0.25)); border-radius: 14px; overflow: hidden; }",
    ".ch-top { padding: 0.8rem 1rem; background: rgba(30, 41, 59, 0.88); border-bottom: 1px solid var(--border, rgba(148, 163, 184, 0.25)); display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; }",
    ".ch-dot { width: 9px; height: 9px; border-radius: 50%; background: #22c55e; display: inline-block; }",
    ".ch-dot.off { background: #ef4444; }",
    ".ch-actions { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }",
    ".ch-user-btn { font-size: 0.76rem; color: var(--text-main, #f8fafc); background: rgba(15, 23, 42, 0.6); border: 1px solid var(--border, rgba(148, 163, 184, 0.25)); border-radius: 8px; padding: 0.35rem 0.65rem; cursor: default; }",
    ".ch-em-toggle { font-size: 0.76rem; font-weight: 700; padding: 0.38rem 0.75rem; border-radius: 999px; border: 1px solid rgba(239, 68, 68, 0.45); background: rgba(239, 68, 68, 0.16); color: #fecaca; cursor: pointer; }",
    ".ch-em-toggle.on { background: #ef4444; color: #ffffff; border-color: #ef4444; }",
    ".ch-em-bar { background: linear-gradient(135deg, rgba(239, 68, 68, 0.22) 0%, rgba(15, 23, 42, 0.92) 100%); border-bottom: 1px solid rgba(239, 68, 68, 0.4); padding: 0.75rem 1rem; }",
    ".ch-em-title { font-size: 0.76rem; font-weight: 800; color: #fca5a5; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 0.45rem; }",
    ".ch-em-grid { display: flex; flex-wrap: wrap; gap: 0.4rem; }",
    ".ch-em-btn { background: rgba(30, 41, 59, 0.92); border: 1px solid rgba(239, 68, 68, 0.4); color: #f8fafc; font-size: 0.76rem; padding: 0.36rem 0.65rem; border-radius: 8px; cursor: pointer; }",
    ".ch-em-btn:hover { background: rgba(239, 68, 68, 0.28); border-color: #ef4444; }",
    ".ch-log { flex: 1; padding: 0.95rem 1rem; overflow-y: auto; display: flex; flex-direction: column; gap: 0.65rem; }",
    ".ch-row { display: flex; flex-direction: column; max-width: 78%; }",
    ".ch-row.mine { align-self: flex-end; align-items: flex-end; }",
    ".ch-row.other { align-self: flex-start; align-items: flex-start; }",
    ".ch-who { font-size: 0.69rem; font-weight: 700; color: var(--text-muted, #94a3b8); margin-bottom: 0.18rem; padding: 0 0.25rem; }",
    ".ch-bubble { padding: 0.62rem 0.85rem; border-radius: 13px; font-size: 0.86rem; line-height: 1.42; word-break: break-word; }",
    ".ch-row.mine .ch-bubble { background: #4f46e5; color: #ffffff; border-bottom-right-radius: 4px; }",
    ".ch-row.other .ch-bubble { background: rgba(30, 41, 59, 0.92); border: 1px solid var(--border, rgba(148, 163, 184, 0.25)); color: #f8fafc; border-bottom-left-radius: 4px; }",
    ".ch-bubble.em { background: rgba(239, 68, 68, 0.22) !important; border: 1px solid #ef4444 !important; color: #fee2e2 !important; }",
    ".ch-meta { font-size: 0.65rem; opacity: 0.72; margin-top: 0.22rem; text-align: right; }",
    ".ch-foot { padding: 0.7rem 0.9rem; background: rgba(30, 41, 59, 0.88); border-top: 1px solid var(--border, rgba(148, 163, 184, 0.25)); display: flex; gap: 0.5rem; align-items: center; }",
    ".ch-input { flex: 1; background: rgba(15, 23, 42, 0.72); border: 1px solid var(--border, rgba(148, 163, 184, 0.25)); border-radius: 10px; color: var(--text-main, #f8fafc); padding: 0.58rem 0.8rem; font-size: 0.86rem; }",
    ".ch-send { background: #4f46e5; color: #ffffff; border: none; border-radius: 10px; padding: 0.58rem 1rem; font-size: 0.84rem; font-weight: 700; cursor: pointer; }"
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

function switchChatProfile() {
  // La identidad del chat procede de la sesión de Supabase, no de un selector manual.
  if (typeof currentUser !== "undefined") {
    chatViewState.user = currentUser === "clara" ? "clara" : "alejandra";
  }
  paintChatScreen();
}

function toggleChatEmergency() {
  chatViewState.emergency = !chatViewState.emergency;
  paintChatScreen();
}

function sendInternalChatMsg(presetText, forceEmergency) {
  var inputEl = document.getElementById("ch-msg-input");
  var msgText = typeof presetText === "string" ? presetText.trim() : (inputEl ? inputEl.value.trim() : "");
  if (!msgText) return;

  var isEm = !!forceEmergency || !!chatViewState.emergency;
  var nowIso = new Date().toISOString();
  var entry = {
    id: "m_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    sender: chatViewState.user,
    text: msgText,
    time: formatChatHora(nowIso),
    isEmergency: isEm
  };

  mergeChatMessage(entry);
  saveLocalChatMsgs();

  var auth = getChatAuthenticatedContext();
  if (auth) {
    try {
      auth.client.from("mensajes_internos")
        .insert([{
          household_id: auth.householdId,
          created_by: auth.userId,
          mensaje: entry.text,
          es_emergencia: entry.isEmergency,
          creado_en: nowIso
        }])
        .then(function(res) {
          if (res && res.error) {
            chatViewState.status = "Guardado en el dispositivo · No se pudo sincronizar el mensaje.";
          } else {
            chatViewState.status = isEm ? "Aviso de emergencia enviado." : "Mensaje enviado.";
          }
          paintChatScreen();
        });
    } catch (e) {
      chatViewState.status = "Guardado en el dispositivo.";
    }
  } else {
    chatViewState.status = "Guardado en el dispositivo · inicia sesión para sincronizar.";
  }

  if (inputEl && typeof presetText !== "string") inputEl.value = "";
  paintChatScreen();
}

function scrollChatLogDown() {
  setTimeout(function() {
    var logEl = document.getElementById("ch-log-list");
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
  }, 30);
}

function paintChatScreen(container) {
  ensureChatStyles();
  var host = container || document.getElementById("seccion-dinamica");
  if (!host) return;

  var secTitle = document.getElementById("seccion-titulo");
  if (secTitle) secTitle.textContent = "Chat Interno";

  var whoName = chatViewState.user === "clara" ? "Clara" : "Genesys";
  var bubbles = "";

  for (var i = 0; i < chatViewState.messages.length; i++) {
    var m = chatViewState.messages[i];
    var mine = m.sender === chatViewState.user;
    var label = m.sender === "clara" ? "Clara" : "Genesys";
    bubbles += '' +
      '<div class="ch-row ' + (mine ? "mine" : "other") + '">' +
        '<span class="ch-who">' + escChatText(label) + "</span>" +
        '<div class="ch-bubble ' + (m.isEmergency ? "em" : "") + '">' +
          (m.isEmergency ? "<strong>AVISO: </strong>" : "") +
          escChatText(m.text) +
          '<div class="ch-meta">' + escChatText(m.time) + "</div>" +
        "</div>" +
      "</div>";
  }

  if (!bubbles) {
    bubbles = '<div style="text-align:center; color:var(--text-muted, #94a3b8); font-size:0.82rem; margin:auto;">Sin mensajes todavia. Escribe aqui abajo o usa un aviso rapido.</div>';
  }

  var quickHtml = "";
  for (var q = 0; q < CHAT_EMERGENCY_QUICK.length; q++) {
    var qTxt = CHAT_EMERGENCY_QUICK[q];
    quickHtml += '<button type="button" class="ch-em-btn" onclick="sendInternalChatMsg(\'' + escChatText(qTxt) + '\', true)">' + escChatText(qTxt) + "</button>";
  }

  var emPanel = chatViewState.emergency
    ? '<div class="ch-em-bar"><div class="ch-em-title">Avisos rapidos de emergencia (1 toque)</div><div class="ch-em-grid">' + quickHtml + "</div></div>"
    : "";

  var connText = chatViewState.online
    ? (getChatSupabaseClient() ? "Senal activa · Supabase" : "Senal activa · Local")
    : "Sin senal · Guardado en movil";

  host.innerHTML = '' +
    (chatViewState.status
      ? '<div class="save-status-note" style="margin-bottom:0.55rem;">' + escChatText(chatViewState.status) + "</div>"
      : "") +
    '<div class="ch-box">' +
      '<div class="ch-top">' +
        '<div style="display:flex; align-items:center; gap:0.55rem;">' +
          '<span class="ch-dot ' + (chatViewState.online ? "" : "off") + '"></span>' +
          '<div>' +
            '<strong style="font-size:0.92rem;">Chat Interno</strong>' +
            '<div style="font-size:0.7rem; color:var(--text-muted, #94a3b8);">' + escChatText(connText) + "</div>" +
          "</div>" +
        "</div>" +
        '<div class="ch-actions">' +
          '<span class="ch-user-btn">Conectada: <strong>' + escChatText(whoName) + "</strong></span>" +
          '<button type="button" class="ch-em-toggle ' + (chatViewState.emergency ? "on" : "") + '" onclick="toggleChatEmergency()">' +
            (chatViewState.emergency ? "Emergencia activa" : "Modo emergencia") +
          "</button>" +
        "</div>" +
      "</div>" +
      emPanel +
      '<div class="ch-log" id="ch-log-list">' + bubbles + "</div>" +
      '<div class="ch-foot">' +
        '<input type="text" id="ch-msg-input" class="ch-input" placeholder="' + (chatViewState.emergency ? "Escribe un mensaje de emergencia..." : "Escribe un mensaje...") + '" onkeydown="if(event.key===\'Enter\') sendInternalChatMsg()">' +
        '<button type="button" class="ch-send" onclick="sendInternalChatMsg()">Enviar</button>' +
      "</div>" +
    "</div>";

  scrollChatLogDown();
}

function renderChatModule(container) {
  if (typeof currentUser !== "undefined") {
    chatViewState.user = currentUser === "clara" ? "clara" : "alejandra";
  }
  chatViewState.messages = loadLocalChatMsgs();
  chatViewState.online = typeof navigator !== "undefined" ? navigator.onLine : true;
  paintChatScreen(container);
  fetchSupabaseMessages();
  subscribeSupabaseMessages();
}

if (typeof window !== "undefined") {
  window.addEventListener("online", function() {
    chatViewState.online = true;
    paintChatScreen();
    fetchSupabaseMessages();
  });
  window.addEventListener("offline", function() {
    chatViewState.online = false;
    paintChatScreen();
  });
}

window.renderChatModule = renderChatModule;
window.sendInternalChatMsg = sendInternalChatMsg;
window.switchChatProfile = switchChatProfile;
window.toggleChatEmergency = toggleChatEmergency;