// Estado persistente local y sesión por pestaña. No es autenticación de producción.
const $ = (id) => document.getElementById(id),
  esc = escapeHTML,
  page = document.body.dataset.page;
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem("edu_" + key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) =>
  localStorage.setItem("edu_" + key, JSON.stringify(value));
for (const [key, data] of [
  ["users", demoUsers],
  ["jobs", demoJobs],
  ["applications", []],
])
  if (localStorage.getItem("edu_" + key) === null) save(key, data);
const users = () => read("users", []),
  jobs = () => read("jobs", []),
  apps = () => read("applications", []);
const me = users().find((u) => u.id === sessionStorage.getItem("edu_session"));
const roleNames = {
  estudiante: "Estudiante",
  empresa: "Empresa",
  admin: "Administrador",
};
const uid = () =>
  globalThis.crypto?.randomUUID?.() ??
  Date.now().toString(36) + Math.random().toString(36).slice(2);
const manage = (j) =>
  me && (me.role === "admin" || (me.role === "empresa" && j.owner === me.id));
const routeRoles = {
  dashboard: ["estudiante", "empresa", "admin"],
  postulaciones: ["estudiante", "empresa", "admin"],
  gestion: ["empresa", "admin"],
  usuarios: ["admin"],
};
function alertMsg(message, type = "success") {
  $("notice").innerHTML =
    `<div class="alert alert-${type} alert-dismissible mt-3" role="alert">${esc(message)}<button class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button></div>`;
}
function link(href, text) {
  return `<a class="nav-link ${page === href ? "active" : ""}" ${page === href ? 'aria-current="page"' : ""} href="${href}.html">${text}</a>`;
}
function layout() {
  let nav =
    link("index", "Inicio") +
    link("vacantes", "Estadías") +
    link("externas", "API externa");
  if (me) {
    nav += link("dashboard", "Panel") + link("postulaciones", "Postulaciones");
    if (me.role !== "estudiante") nav += link("gestion", "Gestionar");
    if (me.role === "admin") nav += link("usuarios", "Usuarios");
  }
  $("header").innerHTML =
    `<nav class="navbar navbar-expand-lg" aria-label="Navegación principal"><div class="container"><a class="brand" href="index.html"><img src="img/logo.svg" alt="Logo EduConecta"><span>Edu<span>Conecta</span></span></a><button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu" aria-controls="navMenu" aria-expanded="false" aria-label="Abrir menú"><span class="navbar-toggler-icon"></span></button><div class="collapse navbar-collapse" id="navMenu"><div class="navbar-nav ms-auto gap-lg-2">${nav}</div><div class="d-flex gap-2 ms-lg-3 flex-wrap">${me ? `<button class="btn btn-outline-primary" id="logout">Salir</button>` : `<a class="btn btn-outline-primary" href="login.html">Entrar</a><a class="btn btn-primary" href="registro.html">Registrarse</a>`}</div></div></div></nav>`;
  $("footer").innerHTML =
    `<div class="container d-flex justify-content-between gap-3 flex-wrap"><div><strong>EduConecta</strong><div class="small">Proyecto académico · UTL · 2026</div></div><div class="small">Prototipo no oficial · Datos locales ficticios<br><a href="vacantes.html">Estadías</a> · <a href="externas.html">Fuente externa</a></div></div>`;
  $("logout")?.addEventListener("click", () => {
    sessionStorage.removeItem("edu_session");
    location.href = "index.html";
  });
}
function modal(title, body, action = "") {
  $("modalTitle").textContent = title;
  $("modalBody").innerHTML = body;
  $("modalActions").innerHTML =
    action +
    '<button class="btn btn-outline-secondary" data-bs-dismiss="modal">Cerrar</button>';
  bootstrap.Modal.getOrCreateInstance($("detailModal")).show();
}
function jobCard(j) {
  return `<div class="col-md-6 col-lg-4"><article class="card job"><div class="d-flex align-items-center gap-3"><span class="square" aria-hidden="true">${esc(
    j.company
      .split(" ")
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
  )}</span><div><strong>${esc(j.company)}</strong><div class="small muted">Vacante demo</div></div></div><h3>${esc(j.title)}</h3><p class="small mb-2">${esc(j.location)} · ${esc(j.mode)}</p><div class="mb-3"><span class="tag">${esc(j.career)}</span></div><p class="small">${esc(j.description)}</p><button class="btn btn-outline-primary mt-auto" data-detail="${esc(j.id)}">Ver detalles →</button></article></div>`;
}
function showFeatured() {
  if ($("featured"))
    $("featured").innerHTML =
      jobs()
        .filter((j) => j.status === "Abierta")
        .slice(0, 3)
        .map(jobCard)
        .join("") || "<p>Sin vacantes abiertas.</p>";
}
function showDetail(id) {
  let j = jobs().find((x) => x.id === id);
  if (!j || j.status !== "Abierta") return;
  const already =
    me && apps().some((a) => a.jobId === id && a.userId === me.id);
  modal(
    j.title,
    `<p><strong>${esc(j.company)}</strong> · ${esc(j.location)} · ${esc(j.mode)}</p><p class="detail">${esc(j.description)}</p><p class="tag">${esc(j.career)}</p><p class="small muted">Vacante de demostración.</p>`,
    !me
      ? '<a class="btn btn-primary" href="login.html">Iniciar sesión para postularme</a>'
      : me.role === "estudiante"
        ? `<button class="btn btn-primary" data-apply="${esc(id)}" ${already ? "disabled" : ""}>${already ? "Ya te postulaste" : "Postularme"}</button>`
        : "",
  );
}
function apply(id) {
  const j = jobs().find((x) => x.id === id && x.status === "Abierta");
  if (
    !me ||
    me.role !== "estudiante" ||
    !j ||
    apps().some((a) => a.userId === me.id && a.jobId === id)
  )
    return;
  save("applications", [
    ...apps(),
    { id: uid(), jobId: id, userId: me.id, status: "Pendiente" },
  ]);
  bootstrap.Modal.getInstance($("detailModal")).hide();
  alertMsg(
    "Tu postulación se registró. Puedes consultar su estado en Postulaciones.",
  );
}
function login() {
  let form = $("loginForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let f = formValues(form),
      u = users().find(
        (u) => u.email === normalizeEmail(f.email) && u.password === f.password,
      );
    if (!u) return alertMsg("Correo o contraseña incorrectos.", "danger");
    sessionStorage.setItem("edu_session", u.id);
    location.href = "dashboard.html";
  });
  document.querySelectorAll("[data-demo]").forEach((b) =>
    b.addEventListener("click", () => {
      let u = demoUsers.find((u) => u.role === b.dataset.demo);
      form.email.value = u.email;
      form.password.value = u.password;
    }),
  );
}
function register() {
  let form = $("registerForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let f = formValues(form),
      email = normalizeEmail(f.email);
    if (
      !emailValid(email) ||
      !passwordValid(f.password) ||
      f.password !== f.confirm ||
      !f.name.trim() ||
      !f.career.trim() ||
      !["estudiante", "empresa"].includes(f.role)
    )
      return alertMsg(
        "Revisa los campos y la coincidencia de contraseñas.",
        "danger",
      );
    if (users().some((u) => u.email === email))
      return alertMsg("Ese correo ya está registrado.", "danger");
    let u = {
      id: uid(),
      name: f.name.trim(),
      email,
      password: f.password,
      role: f.role,
      career: f.career.trim(),
    };
    save("users", [...users(), u]);
    sessionStorage.setItem("edu_session", u.id);
    location.href = "dashboard.html";
  });
}
function visibleApps() {
  return apps().filter(
    (a) =>
      me.role === "admin" ||
      (me.role === "estudiante"
        ? a.userId === me.id
        : jobs().some((j) => j.id === a.jobId && j.owner === me.id)),
  );
}
function dashboard() {
  $("greeting").textContent = "Hola, " + me.name;
  $("roleText").textContent =
    "Panel de " +
    roleNames[me.role] +
    " · Gestiona tu actividad en EduConecta.";
  let stats = [
    ["Vacantes abiertas", jobs().filter((j) => j.status === "Abierta").length],
    ["Postulaciones", visibleApps().length],
    me.role === "admin"
      ? ["Usuarios", users().length]
      : me.role === "empresa"
        ? ["Mis vacantes", jobs().filter(manage).length]
        : [
            "Aceptadas",
            visibleApps().filter((a) => a.status === "Aceptada").length,
          ],
  ];
  $("stats").innerHTML = stats
    .map(
      ([label, n]) =>
        `<div class="col-md-4"><div class="card stat"><span class="muted">${label}</span><strong>${n}</strong></div></div>`,
    )
    .join("");
  $("actions").innerHTML =
    '<a class="btn btn-primary" href="vacantes.html">Explorar vacantes</a><a class="btn btn-outline-primary" href="postulaciones.html">Ver postulaciones</a>' +
    (me.role !== "estudiante"
      ? '<a class="btn btn-outline-primary" href="gestion.html">Gestionar vacantes</a>'
      : "") +
    (me.role === "admin"
      ? '<a class="btn btn-outline-primary" href="usuarios.html">Ver usuarios</a>'
      : "");
  showFeatured();
}
function vacancies() {
  const career = $("career");
  [...new Set(jobs().map((j) => j.career))]
    .sort()
    .forEach((c) => career.add(new Option(c, c)));
  function render() {
    let q = $("search").value.toLowerCase().trim(),
      c = career.value,
      m = $("mode").value;
    let found = jobs().filter(
      (j) =>
        j.status === "Abierta" &&
        (!q ||
          [j.title, j.company, j.location]
            .join(" ")
            .toLowerCase()
            .includes(q)) &&
        (!c || j.career === c) &&
        (!m || j.mode === m),
    );
    $("resultCount").textContent = found.length + " resultados";
    $("jobs").innerHTML =
      found.map(jobCard).join("") ||
      '<p class="muted">No se encontraron vacantes.</p>';
  }
  ["search", "career", "mode"].forEach((id) =>
    $(id).addEventListener("input", render),
  );
  render();
}
function manageRender() {
  $("manageRows").innerHTML =
    jobs()
      .filter(manage)
      .map(
        (j) =>
          `<tr><td>${esc(j.title)}</td><td>${esc(j.company)}</td><td><span class="tag">${esc(j.status)}</span></td><td><div class="d-flex gap-2 flex-wrap"><button class="btn btn-outline-primary" data-edit="${esc(j.id)}">Editar</button><button class="btn btn-outline-danger" data-delete="${esc(j.id)}">Eliminar</button></div></td></tr>`,
      )
      .join("") || '<tr><td colspan="4">Sin publicaciones.</td></tr>';
}
function resetForm() {
  $("jobForm").reset();
  $("jobId").value = "";
  $("formTitle").textContent = "Nueva vacante";
}
function management() {
  let form = $("jobForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let f = formValues(form);
    for (let key of ["title", "company", "career", "location", "description"]) {
      f[key] = f[key].trim();
      if (!f[key]) return alertMsg("Completa los campos.", "danger");
    }
    let all = jobs(),
      old = all.find((j) => j.id === f.id);
    if (f.id && (!old || !manage(old))) return;
    let j = { ...f, id: old?.id ?? uid(), owner: old?.owner ?? me.id };
    save("jobs", old ? all.map((x) => (x.id === old.id ? j : x)) : [...all, j]);
    resetForm();
    manageRender();
    alertMsg(old ? "Vacante actualizada." : "Vacante publicada.");
  });
  $("cancelEdit").addEventListener("click", resetForm);
  manageRender();
}
function editJob(id) {
  let j = jobs().find((j) => j.id === id);
  if (!j || !manage(j)) return;
  for (let k of [
    "id",
    "title",
    "company",
    "career",
    "location",
    "mode",
    "description",
    "status",
  ])
    $("jobForm").elements.namedItem(k).value = j[k];
  $("formTitle").textContent = "Editar vacante";
  $("title").focus();
  $("jobForm").scrollIntoView({ block: "center" });
}
function deleteJob(id) {
  let j = jobs().find((j) => j.id === id);
  if (!j || !manage(j)) return;
  modal(
    "Eliminar vacante",
    `<p>¿Eliminar ${esc(j.title)} y sus postulaciones? Esta acción no se puede deshacer.</p>`,
    `<button class="btn btn-danger" data-confirmdelete="${esc(id)}">Confirmar eliminación</button>`,
  );
}
function applicationRender() {
  $("applicationIntro").textContent =
    me.role === "estudiante"
      ? "Consulta el estado de tus postulaciones."
      : "Revisa candidaturas y actualiza su estado.";
  let list = visibleApps();
  $("applicationEmpty").textContent = list.length
    ? ""
    : "Aún no hay postulaciones.";
  $("applicationRows").innerHTML = list
    .map(
      (a) =>
        `<tr><td>${esc(jobs().find((j) => j.id === a.jobId)?.title || "Vacante eliminada")}</td><td>${esc(users().find((u) => u.id === a.userId)?.name || "Usuario eliminado")}</td><td><span class="tag">${esc(a.status)}</span></td><td>${me.role === "estudiante" ? `<button class="btn btn-outline-danger" data-withdraw="${esc(a.id)}">Retirar</button>` : `<select class="form-select" aria-label="Estado de postulación" data-appstatus="${esc(a.id)}">${["Pendiente", "En revisión", "Aceptada", "Rechazada"].map((s) => `<option ${a.status === s ? "selected" : ""}>${s}</option>`).join("")}</select>`}</td></tr>`,
    )
    .join("");
}
function userRender() {
  $("userRows").innerHTML = users()
    .map(
      (u) =>
        `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(roleNames[u.role])}</td><td>${u.id === me.id || u.id === "u3" ? '<span class="muted">Protegido</span>' : `<button class="btn btn-outline-danger" data-userdelete="${esc(u.id)}">Eliminar</button>`}</td></tr>`,
    )
    .join("");
}
// API externa: GET y JSON, sin mezclar los datos de terceros con las estadías locales.
let remoteJobs = [];
function apiRender() {
  let q = $("apiSearch").value.toLowerCase().trim();
  let rows = remoteJobs.filter((j) =>
    [j.title, j.company_name, j.location].join(" ").toLowerCase().includes(q),
  );
  $("apiJobs").innerHTML =
    rows
      .slice(0, 60)
      .map((j) => {
        let url;
        try {
          let u = new URL(j.url);
          if (["https:", "http:"].includes(u.protocol)) url = u.href;
        } catch {}
        return `<div class="col-md-6 col-lg-4"><article class="card job"><span class="tag align-self-start">Arbeitnow · Externa</span><h3>${esc(j.title)}</h3><p>${esc(j.company_name)} · ${esc(j.location || "Sin ubicación")}</p><p class="small">${j.remote ? "Remoto" : "Ver modalidad en origen"}</p>${url ? `<a class="btn btn-outline-primary mt-auto" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Ver oferta original ↗</a>` : ""}</article></div>`;
      })
      .join("") ||
    (remoteJobs.length ? "<p>Sin resultados para tu búsqueda.</p>" : "");
}
async function loadApi() {
  let b = $("refreshApi"),
    status = $("apiStatus");
  b.disabled = true;
  status.className = "alert alert-info";
  status.textContent = "Consultando API externa…";
  try {
    let res = await fetch(API_URL, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) throw Error("HTTP " + res.status);
    let json = await res.json();
    if (!Array.isArray(json.data)) throw Error("Formato inesperado");
    remoteJobs = json.data;
    save("apiCache", { date: new Date().toISOString(), data: remoteJobs });
    status.className = "alert alert-success";
    status.textContent = `Consulta GET exitosa · ${remoteJobs.length} ofertas de Arbeitnow. Se muestran hasta 60 coincidencias.`;
  } catch {
    let cache = read("apiCache", null);
    remoteJobs = cache?.data ?? [];
    status.className = "alert alert-warning";
    status.textContent = cache
      ? `No fue posible consultar la API. Se muestran datos guardados el ${new Date(cache.date).toLocaleString("es-MX")}.`
      : "No fue posible consultar la API. Revisa tu conexión y vuelve a intentarlo. Las estadías locales siguen disponibles.";
  } finally {
    b.disabled = false;
    apiRender();
  }
}
function external() {
  $("refreshApi").addEventListener("click", loadApi);
  $("apiSearch").addEventListener("input", apiRender);
}
// Delegación de eventos para botones creados dinámicamente mediante DOM.
document.addEventListener("click", (e) => {
  let b = e.target.closest("button");
  if (!b) return;
  let d = b.dataset;
  if (d.detail) showDetail(d.detail);
  if (d.apply) apply(d.apply);
  if (d.edit && page === "gestion") editJob(d.edit);
  if (d.delete && page === "gestion") deleteJob(d.delete);
  if (d.confirmdelete && page === "gestion") {
    let j = jobs().find((x) => x.id === d.confirmdelete);
    if (j && manage(j)) {
      save(
        "jobs",
        jobs().filter((x) => x.id !== j.id),
      );
      save(
        "applications",
        apps().filter((a) => a.jobId !== j.id),
      );
      bootstrap.Modal.getInstance($("detailModal")).hide();
      resetForm();
      manageRender();
      alertMsg("Vacante eliminada.");
    }
  }
  if (d.withdraw && me?.role === "estudiante" && page === "postulaciones") {
    save(
      "applications",
      apps().filter((a) => !(a.id === d.withdraw && a.userId === me.id)),
    );
    applicationRender();
    alertMsg("Postulación retirada.");
  }
  if (
    d.userdelete &&
    me?.role === "admin" &&
    page === "usuarios" &&
    d.userdelete !== me.id &&
    d.userdelete !== "u3"
  ) {
    modal(
      "Eliminar usuario",
      "<p>Se eliminará la cuenta, sus vacantes y postulaciones.</p>",
      `<button class="btn btn-danger" data-confirmuser="${esc(d.userdelete)}">Confirmar</button>`,
    );
  }
  if (
    d.confirmuser &&
    me?.role === "admin" &&
    page === "usuarios" &&
    d.confirmuser !== me.id &&
    d.confirmuser !== "u3"
  ) {
    let id = d.confirmuser,
      owned = jobs()
        .filter((j) => j.owner === id)
        .map((j) => j.id);
    save(
      "users",
      users().filter((u) => u.id !== id),
    );
    save(
      "jobs",
      jobs().filter((j) => j.owner !== id),
    );
    save(
      "applications",
      apps().filter((a) => a.userId !== id && !owned.includes(a.jobId)),
    );
    bootstrap.Modal.getInstance($("detailModal")).hide();
    userRender();
    alertMsg("Usuario eliminado.");
  }
});
document.addEventListener("change", (e) => {
  let id = e.target.dataset.appstatus;
  if (
    id &&
    page === "postulaciones" &&
    me &&
    me.role !== "estudiante" &&
    visibleApps().some((a) => a.id === id) &&
    ["Pendiente", "En revisión", "Aceptada", "Rechazada"].includes(
      e.target.value,
    )
  ) {
    save(
      "applications",
      apps().map((a) => (a.id === id ? { ...a, status: e.target.value } : a)),
    );
    applicationRender();
    alertMsg("Estado actualizado.");
  }
});
if (routeRoles[page] && !me) {
  location.replace("login.html");
} else if (routeRoles[page] && !routeRoles[page].includes(me.role)) {
  location.replace("dashboard.html");
} else {
  layout();
  (
    ({
      index: showFeatured,
      login,
      registro: register,
      dashboard,
      vacantes: vacancies,
      gestion: management,
      postulaciones: applicationRender,
      externas: external,
      usuarios: userRender,
    })[page] || (() => {})
  )();
}
