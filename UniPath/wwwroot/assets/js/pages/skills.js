/**
 * UniPath Admin - Skills page
 * Search + category filter, add/edit form (unique name), delete confirmation.
 */
(function () {
  "use strict";

  var A = window.UniPathAdmin;
  var TOTAL_STUDENTS = 248;
  var tbody = document.getElementById("skillsBody");
  var form = document.getElementById("skillForm");
  var nameInput = document.getElementById("sName");
  var nameFeedback = document.getElementById("skillNameFeedback");
  var editing = null;

  function renderRow(d) {
    var pct = Math.round((Number(d.students) || 0) * 100 / TOTAL_STUDENTS);
    return '<td class="fw-semibold">' + A.esc(d.name) + "</td>" +
      '<td><span class="up-tag">' + A.esc(d.category) + "</span></td>" +
      '<td><div class="d-flex align-items-center gap-2"><div class="progress flex-grow-1 d-none d-sm-flex" style="height: 6px; min-width: 80px">' +
      '<div class="progress-bar" style="width: ' + pct + '%"></div></div><small class="text-nowrap">' + A.esc(d.students) + " students</small></div></td>" +
      '<td class="text-center d-none d-md-table-cell">' + A.esc(d.internships) + "</td>" +
      '<td class="up-actions">' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-action="edit" title="Edit" aria-label="Edit"><i class="bi bi-pencil"></i></button> ' +
      '<button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" title="Delete" aria-label="Delete"><i class="bi bi-trash"></i></button></td>';
  }

  // Skill names must be unique (case-insensitive)
  form.upValidate = function () {
    var value = nameInput.value.trim().toLowerCase();
    var taken = value && Array.prototype.some.call(tbody.querySelectorAll("tr[data-id]"), function (r) {
      return r !== editing && r.dataset.name.toLowerCase() === value;
    });
    nameInput.setCustomValidity(taken ? "taken" : "");
    nameFeedback.textContent = taken ? "This skill already exists." : "Please enter a skill name.";
  };

  nameInput.addEventListener("input", function () {
    if (form.classList.contains("was-validated")) form.upValidate();
  });

  A.crud({
    tbody: "#skillsBody",
    empty: "#skillsEmpty",
    count: "#skillsCount",
    search: "#skillSearch",
    searchAttrs: ["name", "category"],
    filters: [{ el: "#categoryFilter", attr: "category" }],
    reset: "#resetFilters, #emptyReset",
    entity: "Skill",
    modal: "#skillFormModal",
    addBtn: "#addSkillBtn",
    defaults: { students: "0", internships: "0" },
    renderRow: renderRow,
    onOpenForm: function (f, row) { editing = row; },
    deleteWarning: function (row) {
      var n = parseInt(row.dataset.internships, 10) || 0;
      return n > 0 ? n + " internship(s) require this skill. It will be removed from their requirements." : "";
    }
  });
})();
