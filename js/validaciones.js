function normalizeEmail(value) {
  return value.trim().toLowerCase();
}
function emailValid(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
function passwordValid(value) {
  return value.length >= 8;
}
function formValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}
function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
