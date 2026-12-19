/**
 * UniPath - My Profile page
 * Skill chips with levels (add / remove) + custom validation for skills and roles.
 */
(function () {
  "use strict";

  // Dummy data (would come from the server model in Razor)
  var skills = [
    { name: "C# / .NET", level: "Advanced" },
    { name: "SQL Server", level: "Intermediate" },
    { name: "HTML/CSS", level: "Advanced" },
    { name: "JavaScript", level: "Intermediate" },
    { name: "Git", level: "Intermediate" }
  ];

  var list = document.getElementById("skillList");
  var empty = document.getElementById("skillEmpty");
  var nameInput = document.getElementById("skillName");
  var levelSelect = document.getElementById("skillLevel");
  var skillError = document.getElementById("skillError");
  var levelColors = { Beginner: "text-secondary", Intermediate: "text-primary", Advanced: "text-success" };

  function render() {
    list.innerHTML = "";
    skills.forEach(function (s, i) {
      var chip = document.createElement("span");
      chip.className = "skill-chip";
      chip.innerHTML =
        '<span class="fw-semibold"></span><span class="level ' + levelColors[s.level] + '">• ' + s.level + '</span>' +
        '<button type="button" class="btn-remove" aria-label="Remove skill" data-index="' + i + '"><i class="bi bi-x-lg"></i></button>';
      chip.querySelector(".fw-semibold").textContent = s.name;
      list.appendChild(chip);
    });
    empty.hidden = skills.length > 0;
  }

  function showSkillError(msg) {
    skillError.textContent = msg;
    skillError.hidden = !msg;
    nameInput.classList.toggle("is-invalid", !!msg);
  }

  function addSkill() {
    var name = nameInput.value.trim();
    if (!name) return showSkillError("Please type a skill name.");
    var exists = skills.some(function (s) { return s.name.toLowerCase() === name.toLowerCase(); });
    if (exists) return showSkillError("This skill is already in your list.");
    skills.push({ name: name, level: levelSelect.value });
    nameInput.value = "";
    showSkillError("");
    render();
  }

  document.getElementById("addSkillBtn").addEventListener("click", addSkill);
  nameInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); addSkill(); }
  });
  list.addEventListener("click", function (e) {
    var btn = e.target.closest(".btn-remove");
    if (!btn) return;
    skills.splice(Number(btn.dataset.index), 1);
    render();
  });

  // Extra validation hooked into UniPath form validation (see unipath.js)
  document.getElementById("profileForm").upValidate = function () {
    var roleChecked = document.querySelectorAll("#roleGroup input:checked").length > 0;
    document.getElementById("roleError").hidden = roleChecked;
    if (skills.length === 0) showSkillError("Add at least one skill.");
    return roleChecked && skills.length > 0;
  };

  render();
})();
