/**
 * UniPath - Admin panel helpers (dummy data only, no backend calls).
 *
 * window.UniPathAdmin = {
 *   showToast(message, type)  -> Bootstrap toast in the top-right corner
 *   badge(status)             -> HTML of a coloured status badge
 *   formatDate("2026-12-15")  -> "15 Dec 2026"
 *   esc(text)                 -> HTML-escaped text
 *   validate(form)            -> Bootstrap validation (+ optional form.upValidate hook)
 *   crud(config)              -> search / filters / add / edit / delete for a table
 * }
 *
 * Razor note: the table rows in each page are plain static HTML with data-* attributes,
 * so they map directly to an @foreach loop. renderRow() in the page scripts only exists
 * to show added/edited rows in this static demo.
 */
(function () {
  "use strict";

  // ---------- Small utilities ----------
  function esc(text) {
    var div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function formatDate(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    if (p.length !== 3) return iso;
    return p[2] + " " + MONTHS[parseInt(p[1], 10) - 1] + " " + p[0];
  }

  var BADGES = {
    open: ["success", "Open"],
    closed: ["secondary", "Closed"],
    draft: ["warning", "Draft"],
    active: ["success", "Active"],
    inactive: ["secondary", "Inactive"],
    suspended: ["danger", "Suspended"],
    pending: ["warning", "Pending"],
    accepted: ["success", "Accepted"],
    rejected: ["danger", "Rejected"]
  };

  function badge(status) {
    var b = BADGES[status] || ["secondary", status];
    return '<span class="badge text-bg-' + b[0] + '">' + esc(b[1]) + "</span>";
  }

  // ---------- Toast ----------
  function showToast(message, type) {
    type = type || "success";
    var container = document.querySelector(".up-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "up-toast-container";
      document.body.appendChild(container);
    }
    var icons = { success: "bi-check-circle-fill", danger: "bi-x-circle-fill", warning: "bi-exclamation-triangle-fill", info: "bi-info-circle-fill" };
    var el = document.createElement("div");
    el.className = "toast align-items-center text-bg-" + type + " border-0 mb-2";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.innerHTML =
      '<div class="d-flex"><div class="toast-body"><i class="bi ' + (icons[type] || icons.info) + ' me-2"></i>' + esc(message) +
      '</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>';
    container.appendChild(el);
    var toast = new bootstrap.Toast(el, { delay: 3500 });
    el.addEventListener("hidden.bs.toast", function () { el.remove(); });
    toast.show();
  }

  // ---------- Validation ----------
  function validate(form) {
    if (typeof form.upValidate === "function") form.upValidate();
    var ok = form.checkValidity();
    form.classList.add("was-validated");
    return ok;
  }

  function resetValidation(form) {
    form.classList.remove("was-validated");
    Array.prototype.forEach.call(form.elements, function (el) {
      if (el.setCustomValidity) el.setCustomValidity("");
    });
    form.querySelectorAll(".is-invalid").forEach(function (el) { el.classList.remove("is-invalid"); });
  }

  // ---------- Form <-> data object ----------
  // Field "name" attributes match the row's data-* attributes (camelCase, like dataset).
  // Checkbox groups and multiple selects are stored as comma-separated values.
  function fillForm(form, data) {
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || data[el.name] === undefined) return;
      var value = data[el.name];
      var list = value.split(",");
      if (el.type === "checkbox") el.checked = list.indexOf(el.value) > -1;
      else if (el.type === "radio") el.checked = el.value === value;
      else if (el.multiple) Array.prototype.forEach.call(el.options, function (o) { o.selected = list.indexOf(o.value) > -1; });
      else el.value = value;
    });
  }

  function readForm(form) {
    var data = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.disabled) return;
      if (el.type === "checkbox") {
        data[el.name] = data[el.name] || [];
        if (el.checked) data[el.name].push(el.value);
      } else if (el.type === "radio") {
        if (el.checked) data[el.name] = el.value;
      } else if (el.multiple) {
        data[el.name] = Array.prototype.map.call(el.selectedOptions, function (o) { return o.value; });
      } else {
        data[el.name] = el.value.trim();
      }
    });
    Object.keys(data).forEach(function (k) {
      if (Array.isArray(data[k])) data[k] = data[k].join(",");
    });
    return data;
  }

  // Bootstrap ignores hide() while a modal is still animating open,
  // so wait for "shown" in that case (e.g. a fast Enter right after opening).
  function hideModal(el) {
    var modal = bootstrap.Modal.getOrCreateInstance(el);
    if (el.dataset.upOpening === "1") {
      el.addEventListener("shown.bs.modal", function () { modal.hide(); }, { once: true });
    } else {
      modal.hide();
    }
  }

  document.addEventListener("show.bs.modal", function (e) { e.target.dataset.upOpening = "1"; });
  document.addEventListener("shown.bs.modal", function (e) { delete e.target.dataset.upOpening; });

  function flash(row) {
    row.classList.add("table-success");
    setTimeout(function () { row.classList.remove("table-success"); }, 1600);
  }

  // ---------- CRUD table ----------
  /**
   * config = {
   *   tbody: "#id",                 table body holding <tr data-id="..."> rows
   *   empty: "#id",                 empty-state element (shown when nothing matches)
   *   count: "#id",                 optional "x of y" counter
   *   search: "#id", searchAttrs: ["name", "email"],
   *   filters: [{ el: "#id", attr: "status", multi: false }],
   *   reset: "#id",                 optional button that clears search + filters
   *   entity: "Company",            used in titles and toasts
   *   nameAttr: "name",             data attribute used as the display name
   *   modal: "#id", addBtn: "#id",  add/edit modal (contains one <form class="needs-validation">)
   *   defaults: {},                 extra data for new rows (fields not in the form)
   *   renderRow: function (data) {} returns the inner HTML of a <tr>
   *   beforeSave: function (data, row) {}   optional, adjust data before rendering
   *   deleteWarning: function (row) {}      optional, returns a warning string
   *   actions: { name: function (row, button) {} }  extra [data-action] handlers
   *   onChange: function (rows) {}  called after every filter/add/edit/delete
   * }
   */
  function crud(cfg) {
    var tbody = document.querySelector(cfg.tbody);
    var emptyEl = cfg.empty ? document.querySelector(cfg.empty) : null;
    var countEl = cfg.count ? document.querySelector(cfg.count) : null;
    var searchEl = cfg.search ? document.querySelector(cfg.search) : null;
    var nameAttr = cfg.nameAttr || "name";
    var filters = (cfg.filters || []).map(function (f) {
      return { el: document.querySelector(f.el), attr: f.attr, multi: !!f.multi };
    });

    function rows() {
      return Array.prototype.slice.call(tbody.querySelectorAll("tr[data-id]"));
    }

    function apply() {
      var q = searchEl ? searchEl.value.trim().toLowerCase() : "";
      var all = rows();
      var visible = 0;
      all.forEach(function (r) {
        var ok = !q || (cfg.searchAttrs || [nameAttr]).some(function (a) {
          return (r.dataset[a] || "").toLowerCase().indexOf(q) > -1;
        });
        filters.forEach(function (f) {
          var v = f.el.value;
          if (!ok || !v) return;
          var rv = r.dataset[f.attr] || "";
          ok = f.multi ? rv.split(",").indexOf(v) > -1 : rv === v;
        });
        r.hidden = !ok;
        if (ok) visible++;
      });
      if (emptyEl) emptyEl.hidden = visible > 0;
      if (countEl) countEl.textContent = "Showing " + visible + " of " + all.length;
      if (cfg.onChange) cfg.onChange(all);
    }

    if (searchEl) searchEl.addEventListener("input", apply);
    filters.forEach(function (f) { f.el.addEventListener("change", apply); });

    if (cfg.reset) {
      document.querySelectorAll(cfg.reset).forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (searchEl) searchEl.value = "";
          filters.forEach(function (f) { f.el.value = ""; });
          apply();
        });
      });
    }

    // ----- Add / Edit modal -----
    var modalEl = cfg.modal ? document.querySelector(cfg.modal) : null;
    var modal = modalEl ? bootstrap.Modal.getOrCreateInstance(modalEl) : null;
    var form = modalEl ? modalEl.querySelector("form") : null;
    var titleEl = modalEl ? modalEl.querySelector(".modal-title") : null;
    var editingRow = null;

    function openForm(row) {
      editingRow = row || null;
      form.reset();
      resetValidation(form);
      if (row) fillForm(form, row.dataset);
      titleEl.textContent = (row ? "Edit " : "Add ") + cfg.entity;
      if (cfg.onOpenForm) cfg.onOpenForm(form, row);
      modal.show();
    }

    if (cfg.addBtn) {
      document.querySelector(cfg.addBtn).addEventListener("click", function () { openForm(null); });
    }

    if (form) {
      form.setAttribute("novalidate", "");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!validate(form)) {
          var firstInvalid = form.querySelector(":invalid");
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        var data = readForm(form);
        var row = editingRow;
        if (row) {
          data = Object.assign({}, row.dataset, data);
        } else {
          var maxId = rows().reduce(function (m, r) { return Math.max(m, parseInt(r.dataset.id, 10) || 0); }, 0);
          data = Object.assign({}, cfg.defaults || {}, data, { id: String(maxId + 1) });
          row = document.createElement("tr");
        }
        if (cfg.beforeSave) cfg.beforeSave(data, editingRow);

        Object.keys(data).forEach(function (k) { row.dataset[k] = data[k]; });
        row.innerHTML = cfg.renderRow(data);
        if (!editingRow) tbody.prepend(row);

        hideModal(modalEl);
        apply();
        flash(row);
        showToast(cfg.entity + ' "' + data[nameAttr] + '" ' + (editingRow ? "updated." : "added."));
        editingRow = null;
      });
    }

    // ----- Delete confirmation (shared #deleteModal markup) -----
    var deleteModalEl = document.getElementById("deleteModal");
    var deleteModal = deleteModalEl ? bootstrap.Modal.getOrCreateInstance(deleteModalEl) : null;
    var rowToDelete = null;

    if (deleteModalEl) {
      document.getElementById("confirmDelete").addEventListener("click", function () {
        if (!rowToDelete) return;
        var name = rowToDelete.dataset[nameAttr];
        rowToDelete.remove();
        rowToDelete = null;
        hideModal(deleteModalEl);
        apply();
        showToast(cfg.entity + ' "' + name + '" deleted.', "danger");
      });
    }

    // ----- Row buttons -----
    tbody.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-action]");
      if (!btn || !tbody.contains(btn)) return;
      var row = btn.closest("tr");
      var action = btn.dataset.action;

      if (action === "edit" && form) {
        openForm(row);
      } else if (action === "delete" && deleteModal) {
        rowToDelete = row;
        document.getElementById("deleteName").textContent = row.dataset[nameAttr];
        var warnEl = document.getElementById("deleteWarning");
        var warning = cfg.deleteWarning ? cfg.deleteWarning(row) : "";
        if (warnEl) {
          warnEl.hidden = !warning;
          warnEl.textContent = warning || "";
        }
        deleteModal.show();
      } else if (cfg.actions && cfg.actions[action]) {
        cfg.actions[action](row, btn);
        apply();
      }
    });

    apply();
    return { apply: apply, rows: rows, openForm: openForm };
  }

  // ---------- Generic forms outside CRUD modals ----------
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("form.needs-validation[data-success]").forEach(function (form) {
      form.setAttribute("novalidate", "");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!validate(form)) return;
        showToast(form.dataset.success);
        form.reset();
        resetValidation(form);
      });
    });
  });

  window.UniPathAdmin = {
    showToast: showToast,
    badge: badge,
    formatDate: formatDate,
    esc: esc,
    validate: validate,
    hideModal: hideModal,
    crud: crud
  };
})();
