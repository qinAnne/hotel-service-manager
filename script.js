"use strict";

const STORAGE_KEYS = {
  users: "hsm_users",
  requests: "hsm_requests",
  session: "hsm_session"
};

const USERS = [
  { id: "host-204", username: "host204", password: "hotel204", name: "Host pokoj 204", role: "host", room: "204" },
  { id: "host-305", username: "host305", password: "hotel305", name: "Host pokoj 305", role: "host", room: "305" },
  { id: "employee-cleaning", username: "pokojova", password: "uklid123", name: "Pokojská", role: "employee", department: "Úklid" },
  { id: "employee-wellness", username: "wellness", password: "wellness123", name: "Pracovník wellness", role: "employee", department: "Wellness" },
  { id: "employee-maintenance", username: "udrzba", password: "udrzba123", name: "Pracovník údržby", role: "employee", department: "Údržba" }
];

const SERVICE_SUBTYPES = {
  "Úklid": ["Požadavek na úklid pokoje", "Doplnění vybavení"],
  "Wellness": ["Masáž", "Sauna", "Bazén"],
  "Technická závada": ["Voda", "Elektrika", "Klimatizace", "Přístupová karta"]
};

let currentUser = null;
let employeeFilter = "all";

function getStored(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error("Nelze načíst data z localStorage.", error);
    return fallback;
  }
}

function setStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Nelze uložit data do localStorage.", error);
  }
}

function initializeData() {
  if (!getStored(STORAGE_KEYS.users, null)) {
    setStored(STORAGE_KEYS.users, USERS);
  }
  if (!getStored(STORAGE_KEYS.requests, null)) {
    setStored(STORAGE_KEYS.requests, []);
  }
}

function getUsers() {
  return getStored(STORAGE_KEYS.users, USERS);
}

function getRequests() {
  return getStored(STORAGE_KEYS.requests, []);
}

function saveRequests(requests) {
  setStored(STORAGE_KEYS.requests, requests);
}

function getSessionUser() {
  const userId = sessionStorage.getItem(STORAGE_KEYS.session);
  if (!userId) return null;
  return getUsers().find((user) => user.id === userId) || null;
}

function setSessionUser(user) {
  if (user) {
    sessionStorage.setItem(STORAGE_KEYS.session, user.id);
  } else {
    sessionStorage.removeItem(STORAGE_KEYS.session);
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return new Intl.DateTimeFormat("cs-CZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

function determineAssignment(serviceType, urgent) {
  let department = "";
  if (serviceType === "Úklid") department = "Úklid";
  if (serviceType === "Wellness") department = "Wellness";
  if (serviceType === "Technická závada") department = "Údržba";

  return {
    department,
    priority: urgent ? "Vysoká" : "Běžná"
  };
}

function createRequestId() {
  if (window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID();
  }
  return "REQ-" + Date.now() + "-" + Math.random().toString(16).slice(2);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("visible"), 2800);
}

function switchToScreen(user) {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("host-screen").classList.add("hidden");
  document.getElementById("employee-screen").classList.add("hidden");

  if (user.role === "host") {
    document.getElementById("host-screen").classList.remove("hidden");
    document.getElementById("host-name").textContent = user.name;
    document.getElementById("host-room").textContent = "Pokoj " + user.room;
    document.getElementById("host-avatar").textContent = user.room;
    showHostView("overview");
  } else {
    document.getElementById("employee-screen").classList.remove("hidden");
    document.getElementById("employee-name").textContent = user.name;
    document.getElementById("employee-department").textContent = "Oddělení " + user.department;
    document.getElementById("employee-avatar").textContent = user.name.charAt(0);
    employeeFilter = "all";
    setActiveEmployeeFilter();
    renderEmployeeRequests();
  }
}

function login(username, password) {
  const user = getUsers().find((item) =>
    item.username === username.trim() &&
    item.password === password
  );

  if (!user) {
    document.getElementById("login-error").textContent = "Neplatné uživatelské jméno nebo heslo.";
    return;
  }

  currentUser = user;
  setSessionUser(user);
  document.getElementById("login-error").textContent = "";
  document.getElementById("login-form").reset();
  switchToScreen(user);
}

function logout() {
  currentUser = null;
  setSessionUser(null);
  document.getElementById("login-screen").classList.remove("hidden");
  document.getElementById("host-screen").classList.add("hidden");
  document.getElementById("employee-screen").classList.add("hidden");
  document.getElementById("username").focus();
}

function showHostView(viewName) {
  document.getElementById("host-overview").classList.toggle("hidden", viewName !== "overview");
  document.getElementById("host-create").classList.toggle("hidden", viewName !== "create");
  document.getElementById("host-title").textContent =
    viewName === "overview" ? "Přehled požadavků" : "Nový požadavek";

  document.querySelectorAll("[data-host-view]").forEach((button) => {
    const isNav = button.classList.contains("nav-item");
    if (isNav) button.classList.toggle("active", button.dataset.hostView === viewName);
  });

  if (viewName === "overview") renderHostRequests();
  if (viewName === "create") {
    document.getElementById("request-error").textContent = "";
  }
}

function statusClass(status) {
  if (status === "Nový") return "badge-new";
  if (status === "V řešení") return "badge-progress";
  if (status === "Vyřízený") return "badge-done";
  if (status === "Nedostupný") return "badge-unavailable";
  return "";
}

function renderHostRequests() {
  const list = document.getElementById("host-request-list");
  const requests = getRequests()
    .filter((request) => request.guestId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (!requests.length) {
    list.innerHTML = `
      <div class="empty-state">
        <strong>Zatím nemáte žádné požadavky</strong>
        Pomocí tlačítka „Nový požadavek“ můžete odeslat první žádost.
      </div>`;
    return;
  }

  list.innerHTML = requests.map((request) => `
    <article class="request-card">
      <div class="request-card-header">
        <div>
          <h3>${escapeHtml(request.serviceType)} – ${escapeHtml(request.serviceSubtype)}</h3>
          <div class="request-meta">
            <span>Pokoj <strong>${escapeHtml(request.room)}</strong></span>
            <span>Oddělení <strong>${escapeHtml(request.department)}</strong></span>
            <span>Vytvořeno <strong>${formatDate(request.createdAt)}</strong></span>
            ${request.completedAt ? `<span>Ukončeno <strong>${formatDate(request.completedAt)}</strong></span>` : ""}
          </div>
        </div>
        <div class="badges">
          <span class="badge ${request.priority === "Vysoká" ? "badge-high" : "badge-normal"}">${escapeHtml(request.priority)} priorita</span>
          <span class="badge ${statusClass(request.status)}">${escapeHtml(request.status)}</span>
        </div>
      </div>
      <p class="request-description">${escapeHtml(request.description)}</p>
      ${request.result ? `
        <div class="request-result">
          <strong>Výsledek vyřízení:</strong> ${escapeHtml(request.result)}
        </div>` : ""}
    </article>
  `).join("");
}

function updateSubtypeOptions() {
  const type = document.getElementById("service-type").value;
  const subtype = document.getElementById("service-subtype");
  subtype.innerHTML = '<option value="">Vyberte podtyp služby</option>';

  (SERVICE_SUBTYPES[type] || []).forEach((option) => {
    const element = document.createElement("option");
    element.value = option;
    element.textContent = option;
    subtype.appendChild(element);
  });
}

function validateAndCreateRequest(event) {
  event.preventDefault();

  const serviceType = document.getElementById("service-type").value;
  const serviceSubtype = document.getElementById("service-subtype").value;
  const description = document.getElementById("request-description").value.trim();
  const urgent = document.getElementById("urgent").checked;
  const errorElement = document.getElementById("request-error");

  if (!serviceType || !serviceSubtype) {
    errorElement.textContent = "Vyberte typ i podtyp služby.";
    return;
  }
  if (!description) {
    errorElement.textContent = "Popis požadavku nesmí být prázdný.";
    document.getElementById("request-description").focus();
    return;
  }
  if (description.length > 500) {
    errorElement.textContent = "Popis požadavku nesmí být delší než 500 znaků.";
    return;
  }

  const assignment = determineAssignment(serviceType, urgent);
  if (!assignment.department) {
    errorElement.textContent = "Pro tuto službu nelze určit odpovědné oddělení.";
    return;
  }

  const now = new Date().toISOString();
  const request = {
    id: createRequestId(),
    guestId: currentUser.id,
    assigneeId: null,
    room: currentUser.room,
    serviceType,
    serviceSubtype,
    description,
    urgent,
    priority: assignment.priority,
    department: assignment.department,
    status: "Nový",
    createdAt: now,
    completedAt: null,
    result: ""
  };

  const requests = getRequests();
  requests.push(request);
  saveRequests(requests);

  document.getElementById("request-form").reset();
  document.getElementById("service-subtype").innerHTML =
    '<option value="">Nejprve vyberte typ služby</option>';
  document.getElementById("character-count").textContent = "0 / 500";
  errorElement.textContent = "";
  showToast("Požadavek byl odeslán.");
  showHostView("overview");
}

function setActiveEmployeeFilter() {
  document.querySelectorAll("[data-employee-filter]").forEach((button) => {
    button.classList.toggle("active", button.dataset.employeeFilter === employeeFilter);
  });
}

function renderEmployeeRequests() {
  const allDepartmentRequests = getRequests()
    .filter((request) => request.department === currentUser.department)
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority === "Vysoká" ? -1 : 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  let requests = allDepartmentRequests;
  if (employeeFilter === "new") requests = allDepartmentRequests.filter((request) => request.status === "Nový");
  if (employeeFilter === "inProgress") requests = allDepartmentRequests.filter((request) => request.status === "V řešení");

  const newCount = allDepartmentRequests.filter((request) => request.status === "Nový").length;
  const progressCount = allDepartmentRequests.filter((request) => request.status === "V řešení").length;
  const closedCount = allDepartmentRequests.filter((request) =>
    request.status === "Vyřízený" || request.status === "Nedostupný"
  ).length;

  document.getElementById("employee-summary").innerHTML = `
    <div class="summary-card"><small>Nové</small><strong>${newCount}</strong></div>
    <div class="summary-card"><small>V řešení</small><strong>${progressCount}</strong></div>
    <div class="summary-card"><small>Ukončené</small><strong>${closedCount}</strong></div>`;

  const list = document.getElementById("employee-request-list");
  if (!requests.length) {
    list.innerHTML = `
      <div class="empty-state">
        <strong>Žádné požadavky k zobrazení</strong>
        V tomto filtru nejsou žádné požadavky oddělení ${escapeHtml(currentUser.department)}.
      </div>`;
    return;
  }

  list.innerHTML = requests.map((request) => {
    let actions = "";

    if (request.status === "Nový") {
      actions = `<button class="button button-primary" type="button" data-request-action="take" data-request-id="${escapeHtml(request.id)}">Převzít požadavek</button>`;
    } else if (request.status === "V řešení" && request.assigneeId === currentUser.id) {
      if (request.department === "Wellness") {
        actions = `
          <div class="wellness-unavailable">
            <input type="text" maxlength="300" placeholder="Důvod nedostupnosti"
              aria-label="Důvod nedostupnosti" data-unavailable-reason="${escapeHtml(request.id)}">
            <button class="button danger-button" type="button" data-request-action="unavailable" data-request-id="${escapeHtml(request.id)}">Označit nedostupné</button>
            <button class="button button-primary" type="button" data-request-action="complete" data-request-id="${escapeHtml(request.id)}">Služba dostupná – vyřídit</button>
          </div>`;
      } else {
        actions = `<button class="button button-primary" type="button" data-request-action="complete" data-request-id="${escapeHtml(request.id)}">Označit jako vyřízené</button>`;
      }
    }

    return `
      <article class="request-card">
        <div class="request-card-header">
          <div>
            <h3>${escapeHtml(request.serviceType)} – ${escapeHtml(request.serviceSubtype)}</h3>
            <div class="request-meta">
              <span>Pokoj <strong>${escapeHtml(request.room)}</strong></span>
              <span>Vytvořeno <strong>${formatDate(request.createdAt)}</strong></span>
              ${request.assigneeId ? `<span>Řešitel <strong>${escapeHtml(getUserName(request.assigneeId))}</strong></span>` : ""}
              ${request.completedAt ? `<span>Ukončeno <strong>${formatDate(request.completedAt)}</strong></span>` : ""}
            </div>
          </div>
          <div class="badges">
            <span class="badge ${request.priority === "Vysoká" ? "badge-high" : "badge-normal"}">${escapeHtml(request.priority)} priorita</span>
            <span class="badge ${statusClass(request.status)}">${escapeHtml(request.status)}</span>
          </div>
        </div>
        <p class="request-description">${escapeHtml(request.description)}</p>
        ${request.result ? `<div class="request-result"><strong>Výsledek:</strong> ${escapeHtml(request.result)}</div>` : ""}
        ${actions ? `<div class="employee-actions">${actions}</div>` : ""}
      </article>`;
  }).join("");
}

function getUserName(userId) {
  const user = getUsers().find((item) => item.id === userId);
  return user ? user.name : "Neznámý řešitel";
}

function takeRequest(requestId) {
  const requests = getRequests();
  const request = requests.find((item) => item.id === requestId);

  if (!request) {
    showToast("Požadavek nebyl nalezen.");
    return;
  }
  if (request.department !== currentUser.department) {
    showToast("Požadavek patří jinému oddělení.");
    return;
  }
  if (request.status !== "Nový") {
    showToast("Požadavek již není v stavu Nový.");
    return;
  }

  request.status = "V řešení";
  request.assigneeId = currentUser.id;
  saveRequests(requests);
  renderEmployeeRequests();
  showToast("Požadavek byl převzat.");
}

function completeRequest(requestId) {
  const requests = getRequests();
  const request = requests.find((item) => item.id === requestId);

  if (!request) {
    showToast("Požadavek nebyl nalezen.");
    return;
  }
  if (request.status !== "V řešení") {
    showToast("Požadavek musí být nejprve v řešení.");
    return;
  }
  if (request.assigneeId !== currentUser.id) {
    showToast("Požadavek může dokončit pouze jeho řešitel.");
    return;
  }

  const now = new Date().toISOString();
  request.status = "Vyřízený";
  request.completedAt = now;
  if (request.department === "Úklid") {
    request.result = "Úklid nebo doplnění vybavení bylo provedeno.";
  } else if (request.department === "Wellness") {
    request.result = "Požadovaná wellness služba byla dostupná a vyřízená.";
  } else {
    request.result = "Technická závada byla odstraněna.";
  }

  saveRequests(requests);
  renderEmployeeRequests();
  showToast("Požadavek byl vyřízen.");
}

function markUnavailable(requestId) {
  const reasonInput = Array.from(document.querySelectorAll("[data-unavailable-reason]"))
    .find((input) => input.dataset.unavailableReason === requestId);
  const reason = reasonInput ? reasonInput.value.trim() : "";
  if (!reason) {
    showToast("U nedostupné wellness služby je nutné uvést důvod.");
    if (reasonInput) reasonInput.focus();
    return;
  }
  if (reason.length > 300) {
    showToast("Důvod nesmí být delší než 300 znaků.");
    return;
  }

  const requests = getRequests();
  const request = requests.find((item) => item.id === requestId);
  if (!request) {
    showToast("Požadavek nebyl nalezen.");
    return;
  }
  if (request.status !== "V řešení" || request.assigneeId !== currentUser.id) {
    showToast("Požadavek může označit pouze jeho řešitel ve stavu V řešení.");
    return;
  }
  if (request.department !== "Wellness") {
    showToast("Stav Nedostupný je určen pouze pro wellness.");
    return;
  }

  request.status = "Nedostupný";
  request.completedAt = new Date().toISOString();
  request.result = "Služba není dostupná. Důvod: " + reason;
  saveRequests(requests);
  renderEmployeeRequests();
  showToast("Nedostupnost byla zaznamenána.");
}

document.getElementById("login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  login(
    document.getElementById("username").value,
    document.getElementById("password").value
  );
});

document.querySelectorAll(".demo-account").forEach((button) => {
  button.addEventListener("click", () => {
    document.getElementById("username").value = button.dataset.username;
    document.getElementById("password").value = button.dataset.password;
    document.getElementById("login-error").textContent = "";
  });
});

document.querySelectorAll("[data-action='logout']").forEach((button) => {
  button.addEventListener("click", logout);
});

document.querySelectorAll("[data-host-view]").forEach((button) => {
  button.addEventListener("click", () => showHostView(button.dataset.hostView));
});

document.querySelectorAll("[data-employee-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    employeeFilter = button.dataset.employeeFilter;
    setActiveEmployeeFilter();
    renderEmployeeRequests();
  });
});

document.getElementById("service-type").addEventListener("change", updateSubtypeOptions);
document.getElementById("request-form").addEventListener("submit", validateAndCreateRequest);
document.getElementById("request-description").addEventListener("input", (event) => {
  document.getElementById("character-count").textContent =
    event.target.value.length + " / 500";
  document.getElementById("description-error").textContent =
    event.target.value.trim() ? "" : "";
});

document.getElementById("employee-request-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-request-action]");
  if (!button) return;

  const action = button.dataset.requestAction;
  const requestId = button.dataset.requestId;
  if (action === "take") takeRequest(requestId);
  if (action === "complete") completeRequest(requestId);
  if (action === "unavailable") markUnavailable(requestId);
});

initializeData();
currentUser = getSessionUser();
if (currentUser) {
  switchToScreen(currentUser);
} else {
  document.getElementById("login-screen").classList.remove("hidden");
}
