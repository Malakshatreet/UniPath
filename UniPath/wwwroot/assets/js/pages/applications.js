/**
 * UniPath Admin - Applications page
 * Status tabs with counts, search + filters, review modal (applicant vs. internship
 * requirements), accept / reject with a required reason when rejecting.
 */
(function () {
  "use strict";

  var A = window.UniPathAdmin;
  var MAJORS = { CS: "Computer Science", SE: "Software Engineering", CIS: "Computer Info. Systems", AI: "Artificial Intelligence", CYS: "Cyber Security" };

  function list(v) { return (v || "").split(",").filter(Boolean); }

  function initials(name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (p) { return p[0].toUpperCase(); }).join("");
  }

  function isEligible(d) {
    return list(d.reqMajors).indexOf(d.major) > -1 &&
      Number(d.hours) >= Number(d.reqHours) &&
      Number(d.gpa) >= Number(d.reqGpa);
  }

  function renderRow(d) {
    var match = Number(d.match);
    var bar = match >= 85 ? "bg-success" : match >= 70 ? "bg-primary" : "bg-warning";
    var eligible = d.eligible === "yes"
      ? '<span class="text-success"><i class="bi bi-check-circle-fill me-1"></i>Eligible</span>'
      : '<span class="text-danger"><i class="bi bi-x-circle-fill me-1"></i>Not eligible</span>';
    var quick = d.status === "pending"
      ? ' <button type="button" class="btn btn-sm btn-outline-success" data-action="accept" title="Accept" aria-label="Accept"><i class="bi bi-check-lg"></i></button>' +
        ' <button type="button" class="btn btn-sm btn-outline-danger" data-action="reject" title="Reject" aria-label="Reject"><i class="bi bi-x-lg"></i></button>'
      : "";
    return '<td><div class="d-flex align-items-center gap-2"><span class="up-avatar">' + initials(d.student) + "</span><div>" +
      '<div class="fw-semibold">' + A.esc(d.student) + '</div><small class="text-secondary">' + A.esc(d.major) + " &middot; " +
      A.esc(d.hours) + " h &middot; GPA " + A.esc(d.gpa) + "</small></div></div></td>" +
      "<td><div>" + A.esc(d.internship) + '</div><small class="text-secondary">' + A.esc(d.company) + "</small></td>" +
      '<td class="d-none d-md-table-cell text-nowrap">' + A.formatDate(d.date) + "</td>" +
      '<td class="d-none d-lg-table-cell text-nowrap">' + eligible + "</td>" +
      '<td class="d-none d-lg-table-cell"><div class="d-flex align-items-center gap-2"><div class="progress flex-grow-1" style="height: 6px; min-width: 60px">' +
      '<div class="progress-bar ' + bar + '" style="width: ' + match + '%"></div></div><small>' + match + "%</small></div></td>" +
      "<td>" + A.badge(d.status) + "</td>" +
      '<td class="up-actions"><button type="button" class="btn btn-sm btn-outline-primary" data-action="review" title="Review" aria-label="Review"><i class="bi bi-clipboard-check"></i></button>' + quick + "</td>";
  }

  // ----- Tab counts -----
  function updateCounts(rows) {
    var c = { all: rows.length, pending: 0, accepted: 0, rejected: 0 };
    rows.forEach(function (r) { c[r.dataset.status]++; });
    Object.keys(c).forEach(function (k) {
      document.querySelector('[data-count="' + k + '"]').textContent = c[k];
    });
  }

  function setStatus(row, status, note) {
    row.dataset.status = status;
    if (note !== undefined) row.dataset.note = note;
    row.innerHTML = renderRow(row.dataset);
    var msg = { accepted: "accepted", rejected: "rejected", pending: "moved back to pending" }[status];
    A.showToast(row.dataset.student + "'s application for " + row.dataset.internship + " " + msg + ".",
      status === "accepted" ? "success" : status === "rejected" ? "danger" : "info");
  }

  // ----- Review modal -----
  var reviewModalEl = document.getElementById("reviewModal");
  var reviewModal = new bootstrap.Modal(reviewModalEl);
  var form = document.getElementById("reviewForm");
  var statusSel = document.getElementById("rStatus");
  var note = document.getElementById("rNote");
  var noteHint = document.getElementById("rNoteHint");
  var reviewingRow = null;

  function check(ok, label, detail) {
    return '<li class="d-flex align-items-start gap-2 mb-1"><i class="bi ' + (ok ? "bi-check-circle-fill text-success" : "bi-x-circle-fill text-danger") +
      ' mt-1"></i><span>' + label + ' <span class="text-secondary">' + detail + "</span></span></li>";
  }

  function updateNoteRule() {
    var rejecting = statusSel.value === "rejected";
    noteHint.textContent = rejecting ? "(required when rejecting)" : "(optional)";
    note.required = rejecting;
  }

  function openReview(row, presetStatus) {
    var d = row.dataset;
    reviewingRow = row;
    form.classList.remove("was-validated");

    function set(id, text) { document.getElementById(id).textContent = text; }
    set("rInitials", initials(d.student));
    set("rStudent", d.student);
    set("rStudentId", "ID " + d.studentId);
    set("rMajor", MAJORS[d.major] || d.major);
    set("rHours", d.hours);
    set("rGpa", d.gpa);
    set("rInternship", d.internship);
    set("rCompany", d.company);
    set("rDate", A.formatDate(d.date));
    set("rMatch", d.match + "%");

    var req = list(d.reqSkills);
    var has = list(d.studentSkills);
    document.getElementById("rStudentSkills").innerHTML = has.map(function (s) {
      var cls = req.indexOf(s) > -1 ? "up-tag bg-success-subtle text-success-emphasis" : "up-tag";
      return '<span class="' + cls + '">' + A.esc(s) + "</span>";
    }).join("") || '<span class="text-secondary small">No skills listed.</span>';

    var matched = req.filter(function (s) { return has.indexOf(s) > -1; }).length;
    document.getElementById("rChecks").innerHTML =
      check(list(d.reqMajors).indexOf(d.major) > -1, "Major", "(" + list(d.reqMajors).join(", ") + ")") +
      check(Number(d.hours) >= Number(d.reqHours), "Completed hours", "(" + d.reqHours + "+ required, has " + d.hours + ")") +
      check(Number(d.gpa) >= Number(d.reqGpa), "GPA", "(" + d.reqGpa + "+ required, has " + d.gpa + ")") +
      check(matched === req.length, "Skills", "(" + matched + " of " + req.length + " required skills)");

    document.getElementById("rEligibleWarn").hidden = isEligible(d);

    statusSel.value = presetStatus || d.status;
    note.value = d.note || "";
    updateNoteRule();
    reviewModal.show();
    if (presetStatus === "rejected") {
      reviewModalEl.addEventListener("shown.bs.modal", function () { note.focus(); }, { once: true });
    }
  }

  statusSel.addEventListener("change", updateNoteRule);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    note.value = note.value.trim();
    if (!A.validate(form) || !reviewingRow) return;
    var changed = reviewingRow.dataset.status !== statusSel.value || (reviewingRow.dataset.note || "") !== note.value;
    if (changed) setStatus(reviewingRow, statusSel.value, note.value);
    A.hideModal(reviewModalEl);
    reviewingRow = null;
    api.apply();
  });

  // ----- Table (search, filters, actions) -----
  var api = A.crud({
    tbody: "#appsBody",
    empty: "#appsEmpty",
    count: "#appsCount",
    search: "#appSearch",
    searchAttrs: ["student", "internship", "company"],
    filters: [
      { el: "#internshipFilter", attr: "internship" },
      { el: "#eligibleFilter", attr: "eligible" },
      { el: "#statusValue", attr: "status" }
    ],
    reset: "#resetFilters, #emptyReset",
    entity: "Application",
    nameAttr: "student",
    renderRow: renderRow,
    actions: {
      review: function (row) { openReview(row); },
      accept: function (row) { setStatus(row, "accepted", row.dataset.note); },
      reject: function (row) { openReview(row, "rejected"); }
    },
    onChange: updateCounts
  });

  // ----- Status tabs -----
  var tabs = document.querySelectorAll("#statusTabs [data-status]");
  var statusValue = document.getElementById("statusValue");

  function activateTab(status) {
    tabs.forEach(function (t) { t.classList.toggle("active", t.dataset.status === status); });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      statusValue.value = tab.dataset.status;
      activateTab(tab.dataset.status);
      api.apply();
    });
  });

  document.querySelectorAll("#resetFilters, #emptyReset").forEach(function (btn) {
    btn.addEventListener("click", function () { activateTab(""); });
  });
})();
