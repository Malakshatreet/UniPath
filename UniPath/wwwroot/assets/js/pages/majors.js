/**
 * UniPath Admin - Majors page
 * Search + status filter, add/edit form (unique code), delete confirmation.
 */
(function () {
  "use strict";

  var A = window.UniPathAdmin;
  var tbody = document.getElementById("majorsBody");
  var form = document.getElementById("majorForm");
  var code = document.getElementById("mCode");
  var codeFeedback = document.getElementById("codeFeedback");
  var editing = null;

  function renderRow(d) {
    return '<td><span class="badge text-bg-primary">' + A.esc(d.code) + "</span></td>" +
      '<td class="fw-semibold">' + A.esc(d.name) + "</td>" +
      '<td class="d-none d-md-table-cell text-secondary">' + A.esc(d.faculty) + "</td>" +
      '<td class="text-center d-none d-sm-table-cell">' + A.esc(d.totalHours) + "</td>" +
      '<td class="text-center">' + A.esc(d.students) + "</td>" +
      '<td class="text-center d-none d-lg-table-cell">' + A.esc(d.internships) + "</td>" +
      "<td>" + A.badge(d.status) + "</td>" +
      '<td class="up-actions">' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-action="edit" title="Edit" aria-label="Edit"><i class="bi bi-pencil"></i></button> ' +
      '<button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" title="Delete" aria-label="Delete"><i class="bi bi-trash"></i></button></td>';
  }

  // Major code must be unique
  form.upValidate = function () {
    var value = code.value.trim().toUpperCase();
    var taken = Array.prototype.some.call(tbody.querySelectorAll("tr[data-id]"), function (r) {
      return r !== editing && r.dataset.code === value;
    });
    code.setCustomValidity(taken ? "taken" : "");
    codeFeedback.textContent = taken ? "This code is already used by another major." : "2–5 letters.";
  };

  code.addEventListener("input", function () {
    if (form.classList.contains("was-validated")) form.upValidate();
  });

  A.crud({
    tbody: "#majorsBody",
    empty: "#majorsEmpty",
    count: "#majorsCount",
    search: "#majorSearch",
    searchAttrs: ["code", "name"],
    filters: [{ el: "#statusFilter", attr: "status" }],
    reset: "#resetFilters, #emptyReset",
    entity: "Major",
    modal: "#majorFormModal",
    addBtn: "#addMajorBtn",
    defaults: { students: "0", internships: "0" },
    renderRow: renderRow,
    onOpenForm: function (f, row) { editing = row; },
    beforeSave: function (data) { data.code = data.code.toUpperCase(); },
    deleteWarning: function (row) {
      var n = parseInt(row.dataset.students, 10) || 0;
      return n > 0 ? n + " students are registered in this major. Move them to another major first, or mark it as Inactive instead." : "";
    }
  });
})();
