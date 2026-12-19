/**
 * UniPath - shared frontend helpers for Student / Public pages.
 * Loaded after bootstrap.bundle.min.js and main.js on every UniPath page.
 * Frontend-only: no API calls, all data is dummy.
 */
(function () {
  "use strict";

  /**
   * Show a Bootstrap toast message (replaces alert()).
   * @param {string} message
   * @param {"success"|"danger"|"warning"|"info"} type
   */
  function showToast(message, type) {
    type = type || "success";
    var icons = { success: "bi-check-circle", danger: "bi-x-circle", warning: "bi-exclamation-triangle", info: "bi-info-circle" };

    var container = document.querySelector(".up-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "up-toast-container";
      document.body.appendChild(container);
    }

    var toastEl = document.createElement("div");
    toastEl.className = "toast align-items-center text-bg-" + type + " border-0 mb-2";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    toastEl.innerHTML =
      '<div class="d-flex"><div class="toast-body"><i class="bi ' + (icons[type] || icons.info) + ' me-2"></i></div>' +
      '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>';
    toastEl.querySelector(".toast-body").appendChild(document.createTextNode(message));
    container.appendChild(toastEl);

    var toast = new bootstrap.Toast(toastEl, { delay: 3500 });
    toastEl.addEventListener("hidden.bs.toast", function () { toastEl.remove(); });
    toast.show();
  }

  /**
   * Put a button into a final "done" state (e.g. Applied / Invitation Sent).
   */
  function setButtonDone(btn, html, cssClass) {
    if (!btn) return;
    btn.disabled = true;
    btn.removeAttribute("data-bs-toggle");
    btn.className = btn.className.replace(/btn-(outline-)?(primary|secondary)/g, "").trim() + " " + (cssClass || "btn-success");
    btn.innerHTML = html;
  }

  /**
   * Bootstrap form validation for every form.needs-validation.
   * Optional data-redirect="page.html" navigates after a valid submit.
   * Optional data-success="message" shows a toast after a valid submit.
   */
  function initFormValidation() {
    document.querySelectorAll("form.needs-validation").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var customOk = typeof form.upValidate === "function" ? form.upValidate() : true;
        var valid = form.checkValidity() && customOk;
        form.classList.add("was-validated");
        if (!valid) {
          var firstInvalid = form.querySelector(":invalid");
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        var submitBtn = form.querySelector('[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.dataset.original = submitBtn.innerHTML;
          submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Please wait...';
        }

        // Simulated request delay (frontend only)
        setTimeout(function () {
          if (form.dataset.success) showToast(form.dataset.success, "success");
          if (form.dataset.redirect) {
            window.location.href = form.dataset.redirect;
            return;
          }
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = submitBtn.dataset.original;
          }
          form.classList.remove("was-validated");
        }, 700);
      });
    });
  }

  /**
   * Password visibility toggle: <button data-toggle-password="#inputId">
   */
  function initPasswordToggles() {
    document.querySelectorAll("[data-toggle-password]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var input = document.querySelector(btn.getAttribute("data-toggle-password"));
        if (!input) return;
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        var icon = btn.querySelector("i");
        if (icon) {
          icon.classList.toggle("bi-eye", !show);
          icon.classList.toggle("bi-eye-slash", show);
        }
        btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initFormValidation();
    initPasswordToggles();
  });

  // Public API for page scripts
  window.UniPath = {
    showToast: showToast,
    setButtonDone: setButtonDone
  };
})();
