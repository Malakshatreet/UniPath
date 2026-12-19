/**
 * UniPath - Team Formation page
 * Role filter with empty state + invitation modal that switches the card to "Invitation Sent".
 */
(function () {
  "use strict";

  // ----- Role filter -----
  var filterButtons = document.querySelectorAll("#roleFilter [data-role]");
  var candidates = document.querySelectorAll(".candidate-item");
  var empty = document.getElementById("candidateEmpty");

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterButtons.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var role = btn.dataset.role;
      var visible = 0;
      candidates.forEach(function (c) {
        var show = role === "all" || c.dataset.role === role;
        c.hidden = !show;
        if (show) visible++;
      });
      empty.hidden = visible > 0;
    });
  });

  // ----- Invitation modal -----
  var modalEl = document.getElementById("inviteModal");
  var currentBtn = null;

  modalEl.addEventListener("show.bs.modal", function (e) {
    currentBtn = e.relatedTarget;
    document.getElementById("inviteName").textContent = currentBtn ? currentBtn.dataset.name : "this student";
    document.getElementById("inviteMessage").value = "";
  });

  document.getElementById("confirmInvite").addEventListener("click", function () {
    var confirmBtn = this;
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>Sending...';

    setTimeout(function () {
      bootstrap.Modal.getInstance(modalEl).hide();
      confirmBtn.disabled = false;
      confirmBtn.textContent = "Send Invitation";
      if (currentBtn) {
        UniPath.setButtonDone(currentBtn, '<i class="bi bi-check2-circle me-1"></i>Invitation Sent – Awaiting Reply', "btn-success");
        UniPath.showToast("Invitation sent to " + currentBtn.dataset.name + ".", "success");
      }
    }, 700);
  });
})();
