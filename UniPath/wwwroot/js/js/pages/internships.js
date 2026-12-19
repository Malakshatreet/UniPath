/**
 * UniPath - Internship Opportunities page
 * Live search + filters over the cards' data-* attributes, loading placeholder, empty state.
 */
(function () {
  "use strict";

  var search = document.getElementById("searchInput");
  var major = document.getElementById("majorFilter");
  var locationSel = document.getElementById("locationFilter");
  var eligibility = document.getElementById("eligibilityFilter");
  var openOnly = document.getElementById("openOnly");
  var grid = document.getElementById("internshipGrid");
  var loading = document.getElementById("loadingState");
  var empty = document.getElementById("emptyState");
  var count = document.getElementById("resultCount");
  var items = Array.prototype.slice.call(document.querySelectorAll(".internship-item"));

  function matches(item) {
    var d = item.dataset;
    var text = (d.title + " " + d.company + " " + d.skills).toLowerCase();
    var q = search.value.trim().toLowerCase();

    if (q && text.indexOf(q) === -1) return false;
    if (major.value && d.majors.split(" ").indexOf(major.value) === -1) return false;
    if (locationSel.value && d.location !== locationSel.value) return false;
    if (eligibility.value === "eligible" && d.eligible !== "true") return false;
    if (eligibility.value === "not-eligible" && d.eligible !== "false") return false;
    if (openOnly.checked && d.open !== "true") return false;
    return true;
  }

  function applyFilters() {
    var visible = 0;
    items.forEach(function (item) {
      var show = matches(item);
      item.hidden = !show;
      if (show) visible++;
    });
    empty.hidden = visible > 0;
    grid.hidden = visible === 0;
    count.textContent = "Showing " + visible + " of " + items.length + " opportunities";
  }

  function resetFilters() {
    search.value = "";
    major.value = "";
    locationSel.value = "";
    eligibility.value = "";
    openOnly.checked = false;
    applyFilters();
    search.focus();
  }

  [search].forEach(function (el) { el.addEventListener("input", applyFilters); });
  [major, locationSel, eligibility, openOnly].forEach(function (el) { el.addEventListener("change", applyFilters); });
  document.getElementById("resetFilters").addEventListener("click", resetFilters);
  document.getElementById("emptyReset").addEventListener("click", resetFilters);

  // Simulated loading (frontend only) - replace with real data load in the backend
  setTimeout(function () {
    loading.remove();
    applyFilters();
  }, 600);
})();
