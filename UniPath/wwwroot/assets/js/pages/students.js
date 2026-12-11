/**
 * UniPath Admin - Students page
 * Search + filters, details modal, add/edit form, suspend/activate, delete confirmation.
 */
(function () {
  "use strict";

  var A = window.UniPathAdmin;
  var MAJORS = { CS: "Computer Science", SE: "Software Engineering", CIS: "Computer Information Systems", AI: "Artificial Intelligence", CYS: "Cyber Security" };

  function initials(name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (p) { return p[0].toUpperCase(); }).join("");
  }

  function actionButtons(status) {
    var toggle = status === "suspended"
      ? '<button type="button" class="btn btn-sm btn-outline-success" data-action="toggle" title="Activate account" aria-label="Activate account"><i class="bi bi-check-circle"></i></button>'
      : '<button type="button" class="btn btn-sm btn-outline-warning" data-action="toggle" title="Suspend account" aria-label="Suspend account"><i class="bi bi-slash-circle"></i></button>';
    return '<button type="button" class="btn btn-sm btn-outline-primary" data-action="view" title="View details" aria-label="View details"><i class="bi bi-eye"></i></button> ' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-action="edit" title="Edit" aria-label="Edit"><i class="bi bi-pencil"></i></button> ' +
      toggle + " " +
      '<button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" title="Delete" aria-label="Delete"><i class="bi bi-trash"></i></button>';
  }

  function renderRow(d) {
    var team = d.team
      ? '<i class="bi bi-people-fill text-primary me-1"></i>' + A.esc(d.team)
      : '<span class="text-secondary">No team</span>';
    return '<td><div class="d-flex align-items-center gap-2"><span class="up-avatar">' + initials(d.name) + "</span><div>" +
      '<div class="fw-semibold">' + A.esc(d.name) + '</div><small class="text-secondary">' + A.esc(d.email) + "</small></div></div></td>" +
      "<td>" + A.esc(d.studentId) + "</td>" +
      '<td><span class="badge text-bg-light border">' + A.esc(d.major) + "</span></td>" +
      '<td class="d-none d-lg-table-cell">' + A.esc(d.hours) + " h &middot; " + A.esc(Number(d.gpa).toFixed(1)) + "</td>" +
      '<td class="d-none d-md-table-cell">' + team + "</td>" +
      "<td>" + A.badge(d.status) + "</td>" +
      '<td class="up-actions">' + actionButtons(d.status) + "</td>";
  }

  // ----- Details modal -----
  var viewModal = new bootstrap.Modal(document.getElementById("studentModal"));

  function showDetails(row) {
    var d = row.dataset;
    function set(id, text) { document.getElementById(id).textContent = text; }
    set("vInitials", initials(d.name));
    set("vName", d.name);
    set("vEmail", d.email);
    document.getElementById("vStatus").innerHTML = A.badge(d.status);
    set("vStudentId", d.studentId);
    set("vMajor", MAJORS[d.major] || d.major);
    set("vHours", d.hours + " credit hours");
    set("vGpa", Number(d.gpa).toFixed(2));
    set("vGradYear", d.gradYear);
    set("vTeam", d.team || "Not in a team yet");
    set("vApplications", d.applications || "0");
    var skills = (d.skills || "").split(",").filter(Boolean);
    document.getElementById("vSkills").innerHTML = skills.length
      ? skills.map(function (s) { return '<span class="up-tag">' + A.esc(s) + "</span>"; }).join("")
      : '<span class="text-secondary small">No skills added yet.</span>';
    viewModal.show();
  }

  // ----- Suspend / activate -----
  function toggleStatus(row) {
    var next = row.dataset.status === "suspended" ? "active" : "suspended";
    row.dataset.status = next;
    row.innerHTML = renderRow(row.dataset);
    A.showToast(row.dataset.name + (next === "active" ? " account activated." : " account suspended."), next === "active" ? "success" : "warning");
  }

  A.crud({
    tbody: "#studentsBody",
    empty: "#studentsEmpty",
    count: "#studentsCount",
    search: "#studentSearch",
    searchAttrs: ["name", "email", "studentId"],
    filters: [
      { el: "#majorFilter", attr: "major" },
      { el: "#teamFilter", attr: "teamStatus" },
      { el: "#statusFilter", attr: "status" }
    ],
    reset: "#resetFilters, #emptyReset",
    entity: "Student",
    modal: "#studentFormModal",
    addBtn: "#addStudentBtn",
    defaults: { team: "", teamStatus: "no-team", skills: "", applications: "0" },
    renderRow: renderRow,
    deleteWarning: function (row) {
      return row.dataset.team ? "This student is a member of the team \"" + row.dataset.team + "\". Deleting the account will remove them from the team." : "";
    },
    actions: { view: showDetails, toggle: toggleStatus }
  });
})();
