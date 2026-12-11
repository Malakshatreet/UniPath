/**
 * UniPath Admin - Companies page
 * Search + filters, add/edit company form, delete confirmation.
 */
(function () {
  "use strict";

  var A = window.UniPathAdmin;

  function initials(name) {
    return name.replace(/[^A-Za-z ]/g, "").split(/\s+/).filter(Boolean).slice(0, 2)
      .map(function (p) { return p[0].toUpperCase(); }).join("");
  }

  function renderRow(d) {
    return '<td><div class="d-flex align-items-center gap-2"><span class="up-avatar rounded-3">' + initials(d.name) + "</span><div>" +
      '<div class="fw-semibold">' + A.esc(d.name) + '</div><small class="text-secondary">' + A.esc(d.website || "—") + "</small></div></div></td>" +
      "<td>" + A.esc(d.industry) + "</td>" +
      '<td class="d-none d-md-table-cell"><i class="bi bi-geo-alt text-secondary me-1"></i>' + A.esc(d.location) + "</td>" +
      '<td class="d-none d-lg-table-cell"><div class="small">' + A.esc(d.email) + '</div><small class="text-secondary">' + A.esc(d.phone) + "</small></td>" +
      '<td class="text-center"><span class="badge rounded-pill text-bg-primary">' + A.esc(d.internships) + "</span></td>" +
      "<td>" + A.badge(d.status) + "</td>" +
      '<td class="up-actions">' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-action="edit" title="Edit" aria-label="Edit"><i class="bi bi-pencil"></i></button> ' +
      '<button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" title="Delete" aria-label="Delete"><i class="bi bi-trash"></i></button></td>';
  }

  A.crud({
    tbody: "#companiesBody",
    empty: "#companiesEmpty",
    count: "#companiesCount",
    search: "#companySearch",
    searchAttrs: ["name", "email", "location"],
    filters: [
      { el: "#industryFilter", attr: "industry" },
      { el: "#statusFilter", attr: "status" }
    ],
    reset: "#resetFilters, #emptyReset",
    entity: "Company",
    modal: "#companyFormModal",
    addBtn: "#addCompanyBtn",
    defaults: { internships: "0" },
    renderRow: renderRow,
    deleteWarning: function (row) {
      var n = parseInt(row.dataset.internships, 10) || 0;
      return n > 0 ? "This company has " + n + " internship(s) listed. They will also be removed from the platform." : "";
    }
  });
})();
