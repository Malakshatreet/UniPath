/**
 * UniPath Admin - Internships page
 * Search + filters, details modal, add/edit form with academic requirements
 * (majors, min hours, min GPA), required skills, status and deadline rules.
 */
(function () {
  "use strict";

  var A = window.UniPathAdmin;
  var MAJORS = { CS: "Computer Science", SE: "Software Engineering", CIS: "Computer Info. Systems", AI: "Artificial Intelligence", CYS: "Cyber Security" };

  function tags(list) {
    return (list || "").split(",").filter(Boolean).map(function (t) {
      return '<span class="up-tag">' + A.esc(t) + "</span>";
    }).join("");
  }

  function renderRow(d) {
    return '<td><div class="fw-semibold">' + A.esc(d.title) + '</div><small class="text-secondary"><i class="bi bi-building me-1"></i>' +
      A.esc(d.company) + " &middot; " + A.esc(d.location) + "</small></td>" +
      '<td class="d-none d-lg-table-cell"><div>' + tags(d.majors) + '</div><small class="text-secondary">' +
      A.esc(d.minHours) + "+ hours &middot; GPA " + A.esc(d.minGpa) + "+</small></td>" +
      '<td class="d-none d-xl-table-cell">' + tags(d.skills) + "</td>" +
      '<td class="text-center d-none d-md-table-cell">' + A.esc(d.seats) + "</td>" +
      '<td class="text-center d-none d-md-table-cell"><span class="badge rounded-pill text-bg-light border">' + A.esc(d.applicants) + "</span></td>" +
      '<td class="text-nowrap">' + A.formatDate(d.deadline) + "</td>" +
      "<td>" + A.badge(d.status) + "</td>" +
      '<td class="up-actions">' +
      '<button type="button" class="btn btn-sm btn-outline-primary" data-action="view" title="View details" aria-label="View details"><i class="bi bi-eye"></i></button> ' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-action="edit" title="Edit" aria-label="Edit"><i class="bi bi-pencil"></i></button> ' +
      '<button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" title="Delete" aria-label="Delete"><i class="bi bi-trash"></i></button></td>';
  }

  // ----- Summary boxes -----
  function updateStats(rows) {
    var s = { open: 0, closed: 0, draft: 0, applicants: 0 };
    rows.forEach(function (r) {
      s[r.dataset.status] = (s[r.dataset.status] || 0) + 1;
      s.applicants += parseInt(r.dataset.applicants, 10) || 0;
    });
    Object.keys(s).forEach(function (k) {
      var el = document.querySelector('[data-stat="' + k + '"]');
      if (el) el.textContent = s[k];
    });
  }

  // ----- Details modal -----
  var viewModal = new bootstrap.Modal(document.getElementById("internshipModal"));

  function showDetails(row) {
    var d = row.dataset;
    function set(id, text) { document.getElementById(id).textContent = text; }
    set("internshipModalLabel", d.title);
    set("vCompany", d.company);
    document.getElementById("vBadges").innerHTML = A.badge(d.status) +
      '<span class="badge text-bg-light border">' + A.esc(d.type) + "</span>" +
      '<span class="badge text-bg-light border">' + A.esc(d.paid) + "</span>";
    set("vDescription", d.description);
    set("vLocation", d.location);
    set("vType", d.type);
    set("vDuration", d.duration);
    set("vPaid", d.paid);
    set("vSeats", d.seats);
    set("vDeadline", A.formatDate(d.deadline));
    set("vMajors", d.majors.split(",").map(function (m) { return MAJORS[m] || m; }).join(", "));
    set("vMinHours", d.minHours + " hours");
    set("vMinGpa", d.minGpa);
    document.getElementById("vSkills").innerHTML = tags(d.skills);
    set("vApplicants", d.applicants);
    viewModal.show();
  }

  // ----- Extra validation: checkbox groups + deadline rule -----
  var form = document.getElementById("internshipForm");
  var deadline = document.getElementById("iDeadline");
  var deadlineFeedback = document.getElementById("deadlineFeedback");

  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function checkGroup(groupId, feedbackId) {
    var group = document.getElementById(groupId);
    var boxes = group.querySelectorAll('input[type="checkbox"]');
    var any = Array.prototype.some.call(boxes, function (b) { return b.checked; });
    boxes[0].setCustomValidity(any ? "" : "required");
    group.classList.toggle("is-invalid", !any);
    document.getElementById(feedbackId).classList.toggle("d-block", !any);
  }

  form.upValidate = function () {
    checkGroup("majorsGroup", "majorsFeedback");
    checkGroup("skillsGroup", "skillsFeedback");

    var status = document.getElementById("iStatus").value;
    deadline.setCustomValidity("");
    deadlineFeedback.textContent = "Please choose a deadline.";
    if (deadline.value && status === "open" && deadline.value < today()) {
      deadline.setCustomValidity("past");
      deadlineFeedback.textContent = "An open internship needs a deadline today or later.";
    }
  };

  // Re-check live after the first submit attempt
  form.addEventListener("change", function () {
    if (form.classList.contains("was-validated")) form.upValidate();
  });

  A.crud({
    tbody: "#internshipsBody",
    empty: "#internshipsEmpty",
    count: "#internshipsCount",
    search: "#internshipSearch",
    searchAttrs: ["title", "company"],
    filters: [
      { el: "#companyFilter", attr: "company" },
      { el: "#majorFilter", attr: "majors", multi: true },
      { el: "#statusFilter", attr: "status" }
    ],
    reset: "#resetFilters, #emptyReset",
    entity: "Internship",
    nameAttr: "title",
    modal: "#internshipFormModal",
    addBtn: "#addInternshipBtn",
    defaults: { applicants: "0" },
    renderRow: renderRow,
    onOpenForm: function () {
      ["majorsGroup", "skillsGroup"].forEach(function (id) { document.getElementById(id).classList.remove("is-invalid"); });
      ["majorsFeedback", "skillsFeedback"].forEach(function (id) { document.getElementById(id).classList.remove("d-block"); });
    },
    deleteWarning: function (row) {
      var n = parseInt(row.dataset.applicants, 10) || 0;
      return n > 0 ? n + " student application(s) are linked to this internship and will be removed." : "";
    },
    actions: { view: showDetails },
    onChange: updateStats
  });
})();
