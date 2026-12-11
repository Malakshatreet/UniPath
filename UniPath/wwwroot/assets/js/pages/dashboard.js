/**
 * UniPath Admin - Dashboard charts (ApexCharts, dummy data).
 * Razor note: replace the arrays below with values serialized from the ViewModel.
 */
(function () {
  "use strict";

  if (typeof ApexCharts === "undefined") return;

  var months = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
  var submitted = [4, 7, 9, 13, 21, 24];
  var accepted = [1, 2, 3, 3, 5, 5];

  var majors = ["Computer Science", "Software Engineering", "Computer Info. Systems", "Artificial Intelligence", "Cyber Security"];
  var majorCounts = [86, 64, 42, 31, 25];

  function mode() {
    return document.documentElement.getAttribute("data-bs-theme") === "dark" ? "dark" : "light";
  }

  var base = {
    chart: { background: "transparent", toolbar: { show: false }, fontFamily: "inherit" },
    theme: { mode: mode() }
  };

  var applicationsChart = new ApexCharts(document.querySelector("#applicationsChart"), Object.assign({}, base, {
    chart: Object.assign({}, base.chart, { type: "area", height: 300 }),
    series: [
      { name: "Submitted", data: submitted },
      { name: "Accepted", data: accepted }
    ],
    colors: ["#0d6efd", "#198754"],
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 2 },
    fill: { type: "gradient", gradient: { opacityFrom: 0.35, opacityTo: 0.05 } },
    xaxis: { categories: months },
    yaxis: { min: 0, forceNiceScale: true },
    legend: { position: "top", horizontalAlign: "right" },
    tooltip: { y: { formatter: function (v) { return v + " applications"; } } }
  }));

  var majorsChart = new ApexCharts(document.querySelector("#majorsChart"), Object.assign({}, base, {
    chart: Object.assign({}, base.chart, { type: "donut", height: 300 }),
    series: majorCounts,
    labels: majors,
    colors: ["#0d6efd", "#20c997", "#ffc107", "#6f42c1", "#dc3545"],
    legend: { position: "bottom" },
    dataLabels: { enabled: false },
    plotOptions: { pie: { donut: { size: "65%", labels: { show: true, total: { show: true, label: "Students" } } } } }
  }));

  applicationsChart.render();
  majorsChart.render();

  // Keep charts readable when the admin switches light / dark mode.
  new MutationObserver(function () {
    var m = mode();
    applicationsChart.updateOptions({ theme: { mode: m } }, false, false);
    majorsChart.updateOptions({ theme: { mode: m } }, false, false);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-bs-theme"] });
})();
