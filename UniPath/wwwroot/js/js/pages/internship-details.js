/**
 * UniPath - Internship Details page
 * Loads dummy internship data by ?id= and shows the matching apply state:
 *   open      -> Apply Now (confirmation modal)
 *   pending   -> already applied, waiting for review
 *   accepted  -> application accepted
 *   ineligible-> requirements not met (button disabled)
 *   closed    -> deadline passed (button disabled)
 */
(function () {
  "use strict";

  var OK = '<i class="bi bi-check-circle-fill text-success"></i>';
  var NO = '<i class="bi bi-x-circle-fill text-danger"></i>';

  // Dummy data - matches the cards on internships.html
  var internships = {
    1: {
      title: "Frontend Developer Intern", company: "Tech Solutions Ltd.", location: "Amman", match: 92, state: "open",
      about: "Tech Solutions Ltd. is looking for a dedicated Frontend Developer Intern to join the digital product team. You will work closely with UI/UX designers and full-stack developers to build responsive, user-friendly web interfaces.",
      skills: [["HTML/CSS", 1], ["JavaScript", 1], ["Bootstrap", 0], ["Git", 1]],
      reqs: [["Major", "CS, SE, CIS", "Computer Science", 1], ["Completed Hours", "90+", "110", 1], ["Minimum GPA", "2.7", "3.2", 1]],
      deadline: "15 Dec 2026", duration: "3 Months (Full-time)", pay: "Paid Internship", seats: "4 Available",
      companyAbout: "A Jordanian software house building web and mobile products for banking, retail, and education clients.",
      industry: "Software Development", size: "50 – 200 employees", website: "techsolutions.jo"
    },
    2: {
      title: "Full Stack Trainee", company: "Digital Pioneers", location: "Irbid", match: 89, state: "accepted",
      about: "Join the engineering team to develop web applications using C# .NET Core MVC and SQL Server, from database design to deployment.",
      skills: [["C# / .NET", 1], ["SQL Server", 1], ["MVC", 1]],
      reqs: [["Major", "CS, SE, CIS", "Computer Science", 1], ["Completed Hours", "100+", "110", 1], ["Minimum GPA", "2.5", "3.2", 1]],
      deadline: "20 Dec 2026", duration: "2 Months (Full-time)", pay: "Paid Internship", seats: "2 Available",
      companyAbout: "A digital agency delivering enterprise web systems for government and private sector clients in northern Jordan.",
      industry: "IT Services", size: "20 – 50 employees", website: "digitalpioneers.jo"
    },
    3: {
      title: "AI & Data Science Intern", company: "Smart Systems Co.", location: "Amman", match: 64, state: "ineligible",
      reason: "This internship requires at least 120 completed credit hours. You currently have 110.",
      about: "Assist in data processing, model training using Python, and integrating machine learning APIs into core platforms.",
      skills: [["Python", 0], ["Machine Learning", 0], ["Pandas", 0]],
      reqs: [["Major", "AI, CS", "Computer Science", 1], ["Completed Hours", "120+", "110", 0], ["Minimum GPA", "3.0", "3.2", 1]],
      deadline: "30 Dec 2026", duration: "4 Months (Part-time)", pay: "Paid Internship", seats: "3 Available",
      companyAbout: "An AI-first company building predictive analytics and computer-vision products for the region.",
      industry: "Artificial Intelligence", size: "200+ employees", website: "smartsystems.co"
    },
    4: {
      title: "Mobile App Developer Intern", company: "AppCraft Studio", location: "Zarqa", match: 81, state: "pending",
      about: "Build cross-platform mobile features with Flutter, integrate Firebase services, and ship updates to app stores.",
      skills: [["Flutter", 0], ["Dart", 0], ["Firebase", 1]],
      reqs: [["Major", "CS, SE", "Computer Science", 1], ["Completed Hours", "90+", "110", 1], ["Minimum GPA", "2.5", "3.2", 1]],
      deadline: "10 Jan 2027", duration: "3 Months (Full-time)", pay: "Unpaid (Certificate)", seats: "5 Available",
      companyAbout: "A product studio focused on mobile apps for startups and small businesses.",
      industry: "Mobile Development", size: "10 – 20 employees", website: "appcraft.studio"
    },
    5: {
      title: "Cyber Security Trainee", company: "SecureNet Jordan", location: "Amman", match: 48, state: "ineligible",
      reason: "This internship is open to Cyber Security majors only.",
      about: "Support the SOC team in monitoring networks, analysing logs, and hardening Linux servers.",
      skills: [["Networking", 0], ["Linux", 0], ["Security", 0]],
      reqs: [["Major", "CYS", "Computer Science", 0], ["Completed Hours", "90+", "110", 1], ["Minimum GPA", "2.7", "3.2", 1]],
      deadline: "05 Jan 2027", duration: "3 Months (Full-time)", pay: "Paid Internship", seats: "2 Available",
      companyAbout: "A managed security services provider protecting financial and telecom organisations.",
      industry: "Cyber Security", size: "50 – 200 employees", website: "securenet.jo"
    },
    6: {
      title: "QA & Testing Intern", company: "Quality First Labs", location: "Remote", match: 77, state: "closed",
      about: "Write test cases, run manual and automated tests with Selenium, and report bugs for web products.",
      skills: [["Manual Testing", 1], ["Selenium", 0]],
      reqs: [["Major", "All IT majors", "Computer Science", 1], ["Completed Hours", "75+", "110", 1], ["Minimum GPA", "2.0", "3.2", 1]],
      deadline: "01 Nov 2026", duration: "2 Months (Remote)", pay: "Paid Internship", seats: "0 Available",
      companyAbout: "A software testing lab providing QA services to companies across the MENA region.",
      industry: "Quality Assurance", size: "20 – 50 employees", website: "qualityfirst.io"
    }
  };

  var id = new URLSearchParams(window.location.search).get("id") || "1";
  var data = internships[id] || internships[1];

  var applyBtn = document.getElementById("applyBtn");
  var statusAlert = document.getElementById("statusAlert");
  var viewAppsBtn = document.getElementById("viewAppsBtn");

  function setText(field, value) {
    document.querySelectorAll('[data-field="' + field + '"]').forEach(function (el) { el.textContent = value; });
  }

  function render() {
    ["title", "company", "location", "about", "deadline", "duration", "pay", "seats", "companyAbout", "industry", "size", "website"]
      .forEach(function (f) { setText(f, data[f]); });
    document.title = data.title + " - UniPath";
    document.getElementById("matchBadge").textContent = data.match + "% Match";

    document.getElementById("skillsList").innerHTML = data.skills.map(function (s) {
      return '<span class="badge skill-tag p-2 me-2 mb-2"><i class="bi ' + (s[1] ? "bi-check-circle-fill text-success" : "bi-circle text-secondary") + ' me-1"></i>' + s[0] + "</span>";
    }).join("");

    document.getElementById("requirementsTable").innerHTML = data.reqs.map(function (r) {
      return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td><td>" + r[2] + '</td><td class="text-center">' + (r[3] ? OK : NO) + "</td></tr>";
    }).join("");

    var eligible = data.state !== "ineligible";
    document.getElementById("eligibilityBadge").innerHTML = eligible
      ? '<span class="badge bg-success-subtle text-success"><i class="bi bi-check-circle me-1"></i>Eligible for Your Profile</span>'
      : '<span class="badge bg-danger-subtle text-danger"><i class="bi bi-x-circle me-1"></i>Not Eligible</span>';

    renderState(data.state);
  }

  function renderState(state) {
    viewAppsBtn.hidden = true;
    statusAlert.innerHTML = "";
    switch (state) {
      case "pending":
        UniPath.setButtonDone(applyBtn, '<i class="bi bi-hourglass-split me-1"></i>Applied – Pending Review', "btn-warning");
        statusAlert.innerHTML = '<div class="alert alert-warning small py-2"><i class="bi bi-info-circle me-1"></i>You have already applied. The company is reviewing your application.</div>';
        viewAppsBtn.hidden = false;
        break;
      case "accepted":
        UniPath.setButtonDone(applyBtn, '<i class="bi bi-check-circle me-1"></i>Application Accepted', "btn-success");
        statusAlert.innerHTML = '<div class="alert alert-success small py-2"><i class="bi bi-emoji-smile me-1"></i>Congratulations! Your application was accepted.</div>';
        viewAppsBtn.hidden = false;
        break;
      case "ineligible":
        UniPath.setButtonDone(applyBtn, '<i class="bi bi-slash-circle me-1"></i>Not Eligible to Apply', "btn-secondary");
        statusAlert.innerHTML = '<div class="alert alert-danger small py-2"><i class="bi bi-exclamation-triangle me-1"></i>' + data.reason + "</div>";
        break;
      case "closed":
        UniPath.setButtonDone(applyBtn, '<i class="bi bi-lock me-1"></i>Applications Closed', "btn-secondary");
        statusAlert.innerHTML = '<div class="alert alert-secondary small py-2"><i class="bi bi-calendar-x me-1"></i>The application deadline has passed.</div>';
        break;
    }
  }

  // Cover note character counter
  var note = document.getElementById("coverNote");
  note.addEventListener("input", function () {
    document.getElementById("noteCount").textContent = note.value.length;
  });

  // Apply confirmation submit
  document.getElementById("applyForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;

    var btn = document.getElementById("confirmApplyBtn");
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>Submitting...';

    setTimeout(function () {
      bootstrap.Modal.getInstance(document.getElementById("applyModal")).hide();
      data.state = "pending";
      renderState("pending");
      UniPath.showToast("Application submitted successfully! Track it in My Applications.", "success");
    }, 800);
  });

  render();
})();
