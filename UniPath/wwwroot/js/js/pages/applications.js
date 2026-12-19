/**
 * UniPath - My Applications page
 * Status tabs with counts, details modal, withdraw confirmation, empty state.
 */
(function () {
  "use strict";

  var tbody = document.getElementById("appsBody");
  var tableWrap = document.getElementById("appsTableWrap");
  var empty = document.getElementById("appsEmpty");
  var tabs = document.querySelectorAll("#statusTabs [data-status]");
  var currentStatus = "all";

  function rows() {
    return Array.prototype.slice.call(tbody.querySelectorAll("tr[data-status]"));
  }

  function updateCounts() {
    var counts = { all: 0, pending: 0, accepted: 0, rejected: 0 };
    rows().forEach(function (r) { counts.all++; counts[r.dataset.status]++; });
    Object.keys(counts).forEach(function (k) {
      document.querySelector('[data-count="' + k + '"]').textContent = counts[k];
    });
  }

  function applyFilter() {
    var visible = 0;
    rows().forEach(function (r) {
      var show = currentStatus === "all" || r.dataset.status === currentStatus;
      r.hidden = !show;
      if (show) visible++;
    });
    tableWrap.hidden = visible === 0;
    empty.hidden = visible > 0;
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.classList.remove("active"); });
      tab.classList.add("active");
      currentStatus = tab.dataset.status;
      applyFilter();
    });
  });

  // ----- Row actions -----
  var detailsModal = new bootstrap.Modal(document.getElementById("detailsModal"));
  var withdrawModal = new bootstrap.Modal(document.getElementById("withdrawModal"));
  var rowToWithdraw = null;

  tbody.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-action]");
    if (!btn) return;
    var row = btn.closest("tr");

    if (btn.dataset.action === "details") {
      document.getElementById("dTitle").textContent = row.dataset.title;
      document.getElementById("dCompany").textContent = row.dataset.company;
      document.getElementById("dDate").textContent = row.dataset.date;
      document.getElementById("dStatus").innerHTML = row.querySelector(".badge").outerHTML;
      document.getElementById("dNote").textContent = row.dataset.note;
      detailsModal.show();
    }

    if (btn.dataset.action === "withdraw") {
      rowToWithdraw = row;
      document.getElementById("wTitle").textContent = row.dataset.title;
      withdrawModal.show();
    }
  });

  document.getElementById("confirmWithdraw").addEventListener("click", function () {
    if (!rowToWithdraw) return;
    var title = rowToWithdraw.dataset.title;
    rowToWithdraw.remove();
    rowToWithdraw = null;
    withdrawModal.hide();
    updateCounts();
    applyFilter();
    UniPath.showToast("Application for " + title + " was withdrawn.", "info");
  });

  updateCounts();
  applyFilter();
})();
