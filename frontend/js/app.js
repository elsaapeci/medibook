const API = "/api"; /* Koment: Adresa bazë e API-së së backend-it. */
const TOKEN_KEY = "medibook_token"; /* Koment: Çelësi lokal ku ruhet tokeni i sesionit. */
const USER_KEY = "medibook_user"; /* Koment: Çelësi lokal ku ruhen të dhënat e përdoruesit. */

let currentUser = null; /* Koment: Përdoruesi që është aktualisht i kyçur. */
let selectedDoctorId = null; /* Koment: ID-ja e mjekut të zgjedhur për rezervim. */
let appointmentsCache = []; /* Koment: Kopja lokale e termineve të ngarkuara. */
let doctorProfileCache = null; /* Koment: Kopja lokale e profilit të mjekut. */
let currentDoctorPage = "dashboard"; /* Koment: Faqja e hapur në portalin e mjekut. */
let patientDoctorCache = []; /* Koment: Kopja lokale e listës së mjekëve. */

const $ = id => document.getElementById(id); /* Koment: Gjen elementin HTML që përputhet me ID-në. */
const token = () => localStorage.getItem(TOKEN_KEY); /* Koment: Lexon tokenin e kyçjes nga ruajtja lokale. */

function escapeHTML(value = "") { /* Koment: Shndërron karakteret speciale që të shfaqen sigurt në HTML. */
  return String(value).replace(/[&<>"']/g, char => ({ /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  })[char]); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

async function apiRequest(endpoint, options = {}) { /* Koment: Dërgon kërkesën te API-ja, përfshin sesionin dhe kthen përgjigjen. */
  const headers = { ...(options.headers || {}) }; /* Koment: Titujt HTTP që dërgohen bashkë me kërkesën. */

  if (options.body && !headers["Content-Type"]) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    headers["Content-Type"] = "application/json"; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  if (token()) headers.Authorization = `Bearer ${token()}`; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */

  const response = await fetch(`${API}${endpoint}`, { /* Koment: Përgjigjja HTTP e marrë nga serveri. */
    ...options, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    headers /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  let data = {}; /* Koment: Të dhënat e lexuara nga përgjigjja JSON. */
  try { data = await response.json(); } catch {} /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */

  if (!response.ok) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    throw new Error(data.message || data.error || "Ndodhi një gabim."); /* Koment: Ngre gabim që të kapet nga blloku thirrës. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  return data; /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function showToast(message) { /* Koment: Shfaq njoftim të përkohshëm në ndërfaqe. */
  const toast = $("toast"); /* Koment: Përgatit vlerën toast që përdoret më poshtë. */
  toast.textContent = message; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  toast.classList.add("show"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  clearTimeout(window.toastTimer); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  window.toastTimer = setTimeout(() => toast.classList.remove("show"), 3000); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function showAuth(type = "login") { /* Koment: Hap formularin e kyçjes ose regjistrimit. */
  $("authPage").classList.remove("hidden"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  $("appPage").classList.add("hidden"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  $("doctorPortal").classList.add("hidden"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  $("loginPanel").classList.toggle("hidden", type !== "login"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  $("registerPanel").classList.toggle("hidden", type !== "register"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function openAuthenticatedWorkspace() { /* Koment: Hap panelin që i përket rolit të përdoruesit. */
  $("authPage").classList.add("hidden"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  const isDoctor = currentUser.role === "doctor"; /* Koment: Përgatit vlerën isDoctor që përdoret më poshtë. */
  $("appPage").classList.toggle("hidden", isDoctor); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  $("doctorPortal").classList.toggle("hidden", !isDoctor); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */

  if (isDoctor) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    $("doctorUserName").textContent = currentUser.name || "Mjeku"; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("doctorTopbarName").textContent = currentUser.name || "Mjeku"; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("doctorGreeting").textContent = `Mirë se erdhe, ${currentUser.name || "Doktor"}!`; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("doctorUserAvatar").textContent = (currentUser.name || "M").charAt(0).toUpperCase(); /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("doctorTopbarDate").textContent = new Date().toLocaleDateString("sq-AL", { /* Koment: Përditëson tekstin që sheh përdoruesi. */
      weekday: "long", day: "numeric", month: "long" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }).toUpperCase(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    $("doctorSidebar").classList.remove("open"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
    showDoctorPage("dashboard"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } else { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showPage("dashboard"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function showPage(page) { /* Koment: Shfaq faqen e pacientit dhe ngarkon të dhënat e saj. */
  if (!currentUser) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    showAuth("login"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    return; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  document.querySelectorAll(".page-view").forEach(view => { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    view.classList.add("hidden"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  const view = $(`${page}View`); /* Koment: Përgatit vlerën view që përdoret më poshtë. */
  if (!view) page = "dashboard"; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */

  $(`${page}View`).classList.remove("hidden"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */

  document.querySelectorAll(".side-link").forEach(button => { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    button.classList.toggle("active", button.dataset.page === page); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  const titles = { /* Koment: Përgatit vlerën titles që përdoret më poshtë. */
    dashboard: "Dashboard", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    doctors: "Mjekët", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    appointments: "Terminet e mia", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    booking: "Rezervo termin", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    profile: "Profili im", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  $("topbarTitle").textContent = titles[page] || "Dashboard"; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  $("sidebar").classList.remove("open"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */

  if (page === "dashboard") loadDashboard(); /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
  if (page === "doctors") loadDoctors(); /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
  if (page === "appointments") loadAppointments(); /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function renderUser() { /* Koment: Përditëson emrin, rolin dhe të dhënat e profilit në ekran. */
  const name = currentUser.name || "Përdorues"; /* Koment: Përgatit vlerën name që përdoret më poshtë. */
  const initial = name.charAt(0).toUpperCase(); /* Koment: Përgatit vlerën initial që përdoret më poshtë. */
  const roles = { doctor: "Mjek", patient: "Pacient" }; /* Koment: Përgatit vlerën roles që përdoret më poshtë. */
  const role = roles[currentUser.role] || "Përdorues"; /* Koment: Përgatit vlerën role që përdoret më poshtë. */

  $("sidebarName").textContent = name; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  $("sidebarRole").textContent = role; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  $("userAvatar").textContent = initial; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  $("topbarUser").textContent = name; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  $("dashboardGreeting").textContent = `Përshëndetje, ${name}!`; /* Koment: Përditëson tekstin që sheh përdoruesi. */

  $("profileAvatar").textContent = initial; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  $("profileName").textContent = name; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  $("profileRole").textContent = role; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  $("profileNameDetail").textContent = name; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  $("profileEmail").textContent = currentUser.email || "-"; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  $("profileRoleDetail").textContent = role; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  if (currentUser.role === "patient") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    $("patientProfileName").value = name; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    $("patientProfileEmail").value = currentUser.email || ""; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  const dashboardAction = document.querySelector(".welcome-row [data-page]"); /* Koment: Përgatit vlerën dashboardAction që përdoret më poshtë. */
  if (currentUser.role === "doctor") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    dashboardAction.dataset.page = "appointments"; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    dashboardAction.textContent = "Shiko terminet →"; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  } else { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    dashboardAction.dataset.page = "doctors"; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    dashboardAction.textContent = "+ Rezervo termin"; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function logout() { /* Koment: Pastron sesionin dhe kthen përdoruesin te kyçja. */
  localStorage.removeItem(TOKEN_KEY); /* Koment: Heq të dhënat e sesionit nga shfletuesi. */
  localStorage.removeItem(USER_KEY); /* Koment: Heq të dhënat e sesionit nga shfletuesi. */
  currentUser = null; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  selectedDoctorId = null; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  $("sidebar").classList.remove("open"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  showAuth("login"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  showToast("Ke dalë me sukses nga llogaria."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function getAppointments(data) { /* Koment: Përcakton funksionin getAppointments për këtë veprim. */
  if (Array.isArray(data)) return data; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
  return data.appointments || []; /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function statusLabel(status) { /* Koment: Përcakton funksionin statusLabel për këtë veprim. */
  const labels = { /* Koment: Përgatit vlerën labels që përdoret më poshtë. */
    pending: "Në pritje", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    confirmed: "Konfirmuar", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    rejected: "Refuzuar", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    cancelled: "Anuluar", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    completed: "Përfunduar" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  return labels[status] || status || "Në pritje"; /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function statusClass(status) { /* Koment: Përcakton funksionin statusClass për këtë veprim. */
  return `status-${status || "pending"}`; /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function appointmentHTML(item, doctorView = false) { /* Koment: Ndërton kartelën e terminit për pacientin ose mjekun. */
  const doctor = item.doctor?.name || item.doctorName || "Mjeku"; /* Koment: Përgatit vlerën doctor që përdoret më poshtë. */
  const patient = item.patient?.name || item.patientName || "Pacienti"; /* Koment: Përgatit vlerën patient që përdoret më poshtë. */
  const date = item.date || "-"; /* Koment: Përgatit vlerën date që përdoret më poshtë. */
  const time = item.time || "-"; /* Koment: Përgatit vlerën time që përdoret më poshtë. */
  const status = item.status || "pending"; /* Koment: Përgatit vlerën status që përdoret më poshtë. */

  return /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */`
    <div class="appointment-item">
      <div>
        <strong>${ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */escapeHTML(doctorView ? patient : doctor)}</strong>
        <small>${ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */escapeHTML(date)} · ${escapeHTML(time)}</small>
        ${ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */doctorView ? `<small>Mjeku: ${escapeHTML(doctor)}</small>` : ""}
      </div>
      <div>
        <span class="status ${ /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */statusClass(status)}">${escapeHTML(statusLabel(status))}</span>
        ${ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */!doctorView && ["pending", "confirmed"].includes(status) ? `
          <button class="danger-btn" data-cancel="${ /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */escapeHTML(item._id)}">Anulo</button>
        ` : ""}
        ${ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */doctorView && status === "pending" ? `
          <button class="approve-btn" data-doctor-response="confirmed" data-appointment-id="${ /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */escapeHTML(item._id)}">Prano</button>
          <button class="danger-btn" data-doctor-response="rejected" data-appointment-id="${ /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */escapeHTML(item._id)}">Refuzo</button>
        ` : ""}
      </div>
    </div>
  `;
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

const doctorPages = { /* Koment: Përgatit vlerën doctorPages që përdoret më poshtë. */
  dashboard: { id: "doctorDashboardPage", title: "Dashboard" }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  appointments: { id: "doctorAppointmentsPage", title: "Terminet" }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  schedule: { id: "doctorSchedulePage", title: "Orari im" }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  patients: { id: "doctorPatientsPage", title: "Pacientët" }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  profile: { id: "doctorProfilePage", title: "Profili im" }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  notifications: { id: "doctorNotificationsPage", title: "Njoftimet" } /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function showDoctorPage(page) { /* Koment: Përcakton funksionin showDoctorPage për këtë veprim. */
  if (currentUser?.role !== "doctor" || !doctorPages[page]) return; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
  currentDoctorPage = page; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  document.querySelectorAll(".doctor-page").forEach(view => view.classList.add("hidden")); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  $(doctorPages[page].id).classList.remove("hidden"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  document.querySelectorAll(".doctor-nav").forEach(button => { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    button.classList.toggle("active", button.dataset.doctorPage === page); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  $("doctorTopbarTitle").textContent = doctorPages[page].title; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  $("doctorSidebar").classList.remove("open"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  loadDoctorPortalData(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function formatDoctorDate(value) { /* Koment: Përcakton funksionin formatDoctorDate për këtë veprim. */
  if (!value) return "-"; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
  const parsed = new Date(value + "T00:00:00"); /* Koment: Përgatit vlerën parsed që përdoret më poshtë. */
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString("sq-AL", { /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
    day: "numeric", month: "short", year: "numeric" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function appointmentStatusPill(status) { /* Koment: Përcakton funksionin appointmentStatusPill për këtë veprim. */
  const value = status || "pending"; /* Koment: Përgatit vlerën value që përdoret më poshtë. */
  return '<span class="doctor-status status-' + escapeHTML(value) + '">' + /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
    escapeHTML(statusLabel(value)) + "</span>"; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function doctorAppointmentHTML(item) { /* Koment: Përcakton funksionin doctorAppointmentHTML për këtë veprim. */
  const patient = item.patient || {}; /* Koment: Përgatit vlerën patient që përdoret më poshtë. */
  const name = patient.name || "Pacienti"; /* Koment: Përgatit vlerën name që përdoret më poshtë. */
  const initial = name.trim().charAt(0).toUpperCase() || "P"; /* Koment: Përgatit vlerën initial që përdoret më poshtë. */
  const status = item.status || "pending"; /* Koment: Përgatit vlerën status që përdoret më poshtë. */
  let actions = ""; /* Koment: Përgatit vlerën actions që përdoret më poshtë. */
  if (status === "pending") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    actions = '<button class="doctor-action" data-doctor-action="confirmed" data-appointment-id="' + /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      escapeHTML(item._id) + '">Prano</button><button class="doctor-action reject" data-doctor-action="rejected" data-appointment-id="' + /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      escapeHTML(item._id) + '">Refuzo</button>'; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } else if (status === "confirmed") { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    actions = '<button class="doctor-action" data-doctor-action="completed" data-appointment-id="' + /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      escapeHTML(item._id) + '">Përfundo</button>'; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  return '<article class="doctor-appointment">' + /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
    '<div class="doctor-patient-main"><span class="doctor-patient-avatar">' + escapeHTML(initial) + /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    '</span><div><strong>' + escapeHTML(name) + '</strong><small>' + /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    escapeHTML(patient.email || "Pacient MediBook") + '</small></div></div>' + /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    '<div class="doctor-appointment-time"><strong>' + escapeHTML(formatDoctorDate(item.date)) + /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    '</strong><small>' + escapeHTML(item.time || "-") + '</small></div>' + /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    '<div class="doctor-appointment-actions">' + appointmentStatusPill(status) + actions + "</div></article>"; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function renderDoctorAppointments() { /* Koment: Përcakton funksionin renderDoctorAppointments për këtë veprim. */
  const filter = $("doctorAppointmentFilter")?.value || "all"; /* Koment: Përgatit vlerën filter që përdoret më poshtë. */
  const dateFrom = $("doctorAppointmentDateFrom")?.value || ""; /* Koment: Përgatit vlerën dateFrom që përdoret më poshtë. */
  const dateTo = $("doctorAppointmentDateTo")?.value || ""; /* Koment: Përgatit vlerën dateTo që përdoret më poshtë. */
  const appointments = filter === "all" /* Koment: Përgatit vlerën appointments që përdoret më poshtë. */
    ? appointmentsCache /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    : appointmentsCache.filter(item => item.status === filter); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  const filteredAppointments = appointments.filter(item => /* Koment: Përgatit vlerën filteredAppointments që përdoret më poshtë. */
    (!dateFrom || item.date >= dateFrom) && (!dateTo || item.date <= dateTo)); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  $("doctorAppointmentsList").innerHTML = filteredAppointments.length /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
    ? filteredAppointments.map(doctorAppointmentHTML).join("") /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    : '<p class="doctor-empty">Nuk ka termine për këtë filtër.</p>'; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

  const recent = [...appointmentsCache] /* Koment: Përgatit vlerën recent që përdoret më poshtë. */
    .sort((a, b) => (a.date + " " + a.time).localeCompare(b.date + " " + b.time)) /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    .slice(0, 5); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  $("doctorDashboardAppointments").innerHTML = recent.length /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
    ? recent.map(doctorAppointmentHTML).join("") /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    : '<p class="doctor-empty">Nuk ka ende kërkesa për termine.</p>'; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function renderDoctorPatients() { /* Koment: Përcakton funksionin renderDoctorPatients për këtë veprim. */
  const patients = new Map(); /* Koment: Përgatit vlerën patients që përdoret më poshtë. */
  appointmentsCache.forEach(appointment => { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    const patient = appointment.patient; /* Koment: Përgatit vlerën patient që përdoret më poshtë. */
    if (!patient?._id) return; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    const current = patients.get(patient._id) || { patient, count: 0, lastDate: "" }; /* Koment: Përgatit vlerën current që përdoret më poshtë. */
    current.count += 1; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    if ((appointment.date || "") > current.lastDate) current.lastDate = appointment.date || ""; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    patients.set(patient._id, current); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  const rows = [...patients.values()].sort((a, b) => /* Koment: Përgatit vlerën rows që përdoret më poshtë. */
    (a.patient.name || "").localeCompare(b.patient.name || "")); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  $("doctorPatientsList").innerHTML = rows.length /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
    ? rows.map(({ patient, count, lastDate }) => { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      const name = patient.name || "Pacienti"; /* Koment: Përgatit vlerën name që përdoret më poshtë. */
      const initial = name.trim().charAt(0).toUpperCase() || "P"; /* Koment: Përgatit vlerën initial që përdoret më poshtë. */
      const countLabel = count === 1 ? "termin" : "termine"; /* Koment: Përgatit vlerën countLabel që përdoret më poshtë. */
      return '<article class="doctor-patient-card"><span class="doctor-patient-avatar">' + /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
        escapeHTML(initial) + '</span><div><strong>' + escapeHTML(name) + '</strong><small>' + /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        escapeHTML(patient.email || "-") + " · " + count + " " + countLabel + /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        '</small><small>Termini i fundit: ' + escapeHTML(formatDoctorDate(lastDate)) + /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        "</small></div></article>"; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }).join("") /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    : '<p class="doctor-empty">Pacientët shfaqen këtu pasi të dërgohet një kërkesë për termin.</p>'; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function renderDoctorNotifications() { /* Koment: Përcakton funksionin renderDoctorNotifications për këtë veprim. */
  const notifications = [...appointmentsCache] /* Koment: Përgatit vlerën notifications që përdoret më poshtë. */
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)) /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    .slice(0, 12); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  const actions = { /* Koment: Përgatit vlerën actions që përdoret më poshtë. */
    pending: "dërgoi një kërkesë për termin", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    confirmed: "ka termin të konfirmuar", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    rejected: "ka kërkesë të refuzuar", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    cancelled: "ka anuluar termin", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    completed: "ka përfunduar vizitën" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  $("doctorNotificationsList").innerHTML = notifications.length /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
    ? notifications.map(item => { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      const patient = item.patient?.name || "Pacienti"; /* Koment: Përgatit vlerën patient që përdoret më poshtë. */
      const activity = actions[item.status] || "ka përditësuar terminin"; /* Koment: Përgatit vlerën activity që përdoret më poshtë. */
      const timestamp = new Date(item.updatedAt || item.createdAt || Date.now()); /* Koment: Përgatit vlerën timestamp që përdoret më poshtë. */
      const timeLabel = Number.isNaN(timestamp.getTime()) ? "" : timestamp.toLocaleString("sq-AL", { /* Koment: Përgatit vlerën timeLabel që përdoret më poshtë. */
        dateStyle: "medium", timeStyle: "short" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
      return '<article class="doctor-notification"><span class="doctor-notification-mark">▣</span>' + /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
        '<div><strong>' + escapeHTML(patient) + " " + escapeHTML(activity) + " · " + /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        escapeHTML(formatDoctorDate(item.date)) + " " + escapeHTML(item.time || "") + /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        '</strong><small>' + escapeHTML(timeLabel) + "</small></div></article>"; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }).join("") /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    : '<p class="doctor-empty">Njoftimet e termineve do të shfaqen këtu.</p>'; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function renderDoctorProfile() { /* Koment: Përcakton funksionin renderDoctorProfile për këtë veprim. */
  if (!doctorProfileCache) return; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
  $("doctorUserSpecialty").textContent = doctorProfileCache.specialization || "Mjek"; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  const avatar = $("doctorUserAvatar"); /* Koment: Përgatit vlerën avatar që përdoret më poshtë. */
  avatar.innerHTML = doctorProfileCache.imageUrl /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
    ? '<img src="' + escapeHTML(doctorProfileCache.imageUrl) + '" alt="Foto e profilit">' /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    : escapeHTML((doctorProfileCache.name || currentUser.name || "M").charAt(0).toUpperCase()); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  $("doctorProfileName").value = doctorProfileCache.name || currentUser.name || ""; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  $("doctorProfileSpecialization").value = doctorProfileCache.specialization || ""; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  $("doctorProfileClinic").value = doctorProfileCache.clinic || ""; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  $("doctorProfileExperience").value = doctorProfileCache.experience ?? 0; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  $("doctorProfileEmail").value = currentUser.email || ""; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  $("doctorProfileDescription").value = doctorProfileCache.description || ""; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  const availableDays = new Set(doctorProfileCache.availableDays || []); /* Koment: Përgatit vlerën availableDays që përdoret më poshtë. */
  document.querySelectorAll('#doctorScheduleForm input[name="availableDays"]').forEach(input => { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    input.checked = availableDays.has(input.value); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  $("doctorWorkStart").value = doctorProfileCache.workingHours?.start || "09:00"; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  $("doctorWorkEnd").value = doctorProfileCache.workingHours?.end || "17:00"; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  $("doctorConsultationDuration").value = String(doctorProfileCache.consultationDuration || 30); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

async function loadDoctorPortalData() { /* Koment: Përcakton funksionin loadDoctorPortalData për këtë veprim. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const [appointments, profile] = await Promise.all([ /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      apiRequest("/appointments/doctor/my"), /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      apiRequest("/doctors/me/profile") /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    ]); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    appointmentsCache = getAppointments(appointments); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    doctorProfileCache = profile.doctor; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    renderDoctorProfile(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    renderDoctorAppointments(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    renderDoctorPatients(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    renderDoctorNotifications(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

    const total = appointmentsCache.length; /* Koment: Përgatit vlerën total që përdoret më poshtë. */
    const pending = appointmentsCache.filter(item => item.status === "pending").length; /* Koment: Përgatit vlerën pending që përdoret më poshtë. */
    const confirmed = appointmentsCache.filter(item => item.status === "confirmed").length; /* Koment: Përgatit vlerën confirmed që përdoret më poshtë. */
    const completed = appointmentsCache.filter(item => item.status === "completed").length; /* Koment: Përgatit vlerën completed që përdoret më poshtë. */
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10); /* Koment: Përgatit vlerën today që përdoret më poshtë. */
    const todayCount = appointmentsCache.filter(item => item.date === today && ["pending", "confirmed"].includes(item.status)).length; /* Koment: Përgatit vlerën todayCount që përdoret më poshtë. */
    $("doctorTotalCount").textContent = total; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("doctorPendingCount").textContent = pending; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("doctorConfirmedCount").textContent = confirmed; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("doctorCompletedCount").textContent = completed; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("doctorTodayCount").textContent = todayCount; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("doctorPendingBadge").textContent = pending; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("doctorPendingBadge").classList.toggle("hidden", pending === 0); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast(error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

async function loadDashboard() { /* Koment: Ngarkon statistikat dhe terminet për panelin përkatës. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const isDoctor = currentUser.role === "doctor"; /* Koment: Përgatit vlerën isDoctor që përdoret më poshtë. */
    const data = await apiRequest(isDoctor ? "/appointments/doctor/my" : "/appointments/my"); /* Koment: Të dhënat e lexuara nga përgjigjja JSON. */
    appointmentsCache = getAppointments(data); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

    const total = appointmentsCache.length; /* Koment: Përgatit vlerën total që përdoret më poshtë. */
    const pending = appointmentsCache.filter(a => a.status === "pending").length; /* Koment: Përgatit vlerën pending që përdoret më poshtë. */
    const confirmed = appointmentsCache.filter(a => a.status === "confirmed").length; /* Koment: Përgatit vlerën confirmed që përdoret më poshtë. */
    const cancelled = appointmentsCache.filter(a => a.status === "cancelled").length; /* Koment: Përgatit vlerën cancelled që përdoret më poshtë. */
    const completed = appointmentsCache.filter(a => a.status === "completed").length; /* Koment: Përgatit vlerën completed që përdoret më poshtë. */

    $("totalAppointments").textContent = total; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("pendingAppointments").textContent = pending; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("confirmedAppointments").textContent = confirmed; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("completedAppointments").textContent = completed; /* Koment: Përditëson tekstin që sheh përdoruesi. */

    const latest = appointmentsCache.slice(0, 5); /* Koment: Përgatit vlerën latest që përdoret më poshtë. */
    $("dashboardAppointmentList").innerHTML = latest.length /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
      ? latest.map(item => appointmentHTML(item, isDoctor)).join("") /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      : `<p class="empty-state">${isDoctor ? "Nuk ke termine të rezervuara." : "Ende nuk ke rezervuar termine."}</p>`; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

    const today = new Date().toISOString().slice(0, 10); /* Koment: Përgatit vlerën today që përdoret më poshtë. */
    const upcoming = appointmentsCache /* Koment: Përgatit vlerën upcoming që përdoret më poshtë. */
      .filter(item => item.date >= today && ["pending", "confirmed"].includes(item.status)) /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0]; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    $("nextAppointmentSummary").innerHTML = upcoming /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
      ? `<strong>${escapeHTML(upcoming.doctor?.name || "Mjeku")}</strong><small>${escapeHTML(upcoming.date)} · ${escapeHTML(upcoming.time)} · ${escapeHTML(statusLabel(upcoming.status))}</small>` /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      : '<strong>Nuk ke termin të ardhshëm</strong><small>Gjej një mjek dhe rezervoni vizitën.</small>'; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

    $("appointmentChart").innerHTML = /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */`
      <div class="bar-group">
        <div class="bars">
          <div class="bar blue-bar" style="height:${ /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */Math.max(5, pending / Math.max(total,1) * 100)}%"></div>
          <div class="bar green-bar" style="height:${ /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */Math.max(5, confirmed / Math.max(total,1) * 100)}%"></div>
          <div class="bar red-bar" style="height:${ /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */Math.max(5, cancelled / Math.max(total,1) * 100)}%"></div>
        </div>
        <span>Terminet</span>
      </div>`;
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast(error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

async function loadDoctors(search = "", specialization = "") { /* Koment: Kërkon mjekët dhe vizaton rezultatet me filtrat aktivë. */
  const grid = $("doctorsGrid"); /* Koment: Përgatit vlerën grid që përdoret më poshtë. */
  grid.innerHTML = '<p class="empty-state">Duke ngarkuar mjekët...</p>'; /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */

  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const params = new URLSearchParams(); /* Koment: Përgatit vlerën params që përdoret më poshtë. */
    if (search) params.set("search", search); /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    const data = await apiRequest(`/doctors?${params.toString()}`); /* Koment: Të dhënat e lexuara nga përgjigjja JSON. */
    const allDoctors = data.doctors || []; /* Koment: Përgatit vlerën allDoctors që përdoret më poshtë. */
    patientDoctorCache = allDoctors; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    const specializationFilter = $("doctorSpecializationFilter"); /* Koment: Përgatit vlerën specializationFilter që përdoret më poshtë. */
    const selectedSpecialization = specializationFilter.value; /* Koment: Përgatit vlerën selectedSpecialization që përdoret më poshtë. */
    const specializations = [...new Set(allDoctors.map(doctor => doctor.specialization).filter(Boolean))].sort(); /* Koment: Përgatit vlerën specializations që përdoret më poshtë. */
    specializationFilter.innerHTML = '<option value="">Të gjitha specializimet</option>' + /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
      specializations.map(value => `<option value="${escapeHTML(value)}">${escapeHTML(value)}</option>`).join(""); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    specializationFilter.value = specializations.includes(specialization || selectedSpecialization) /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      ? (specialization || selectedSpecialization) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      : ""; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    const activeSpecialization = specializationFilter.value; /* Koment: Përgatit vlerën activeSpecialization që përdoret më poshtë. */
    const doctors = activeSpecialization /* Koment: Përgatit vlerën doctors që përdoret më poshtë. */
      ? allDoctors.filter(doctor => doctor.specialization === activeSpecialization) /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      : allDoctors; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    $("doctorResultsCount").textContent = `${doctors.length} ${doctors.length === 1 ? "mjek i disponueshëm" : "mjekë të disponueshëm"}`; /* Koment: Përditëson tekstin që sheh përdoruesi. */

    if (!doctors.length) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      grid.innerHTML = '<p class="empty-state">Nuk u gjet asnjë mjek.</p>'; /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
      return; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    grid.innerHTML = doctors.map(doctor => /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */`
      <article class="doctor-card">
        <div class="doctor-top">
          <div class="doctor-avatar">
            ${ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */doctor.imageUrl
              ? `<img src="${escapeHTML(doctor.imageUrl)}" alt="Foto e mjekut">` /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
              : "⚕" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */}
          </div>
          <div>
            <h3>${ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */escapeHTML(doctor.name)}</h3>
            <p class="specialty">${ /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */escapeHTML(doctor.specialization)}</p>
          </div>
        </div>
        <p><strong>Klinika:</strong> ${ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */escapeHTML(doctor.clinic || "-")}</p>
        <p><strong>Përvoja:</strong> ${ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */escapeHTML(doctor.experience ?? 0)} vite</p>
        <p>${ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */escapeHTML(doctor.description || "Informacion për mjekun.")}</p>
        <button class="primary-btn" data-book="${ /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */escapeHTML(doctor._id)}" ${currentUser?.role !== "patient" ? "hidden" : ""}
          data-doctor-name="${ /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */escapeHTML(doctor.name)}">Rezervo termin →</button>
      </article>
    `).join("");
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    grid.innerHTML = `<p class="empty-state">${escapeHTML(error.message)}</p>`; /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

function bookDoctor(id, name) { /* Koment: Përcakton funksionin bookDoctor për këtë veprim. */
  if (currentUser.role !== "patient") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    showToast("Vetëm pacientët mund të rezervojnë termine."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    return; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  selectedDoctorId = id; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  $("bookingDoctor").value = name; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  const doctor = patientDoctorCache.find(item => item._id === id); /* Koment: Përgatit vlerën doctor që përdoret më poshtë. */
  const dayNames = { Monday: "E hënë", Tuesday: "E martë", Wednesday: "E mërkurë", Thursday: "E enjte", Friday: "E premte", Saturday: "E shtunë", Sunday: "E diel" }; /* Koment: Përgatit vlerën dayNames që përdoret më poshtë. */
  const schedule = $("bookingScheduleInfo"); /* Koment: Përgatit vlerën schedule që përdoret më poshtë. */
  if (doctor && schedule) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    const days = (doctor.availableDays || []).map(day => dayNames[day] || day).join(", ") || "Orari nuk është caktuar"; /* Koment: Përgatit vlerën days që përdoret më poshtë. */
    const hours = doctor.workingHours || { start: "09:00", end: "17:00" }; /* Koment: Përgatit vlerën hours që përdoret më poshtë. */
    schedule.innerHTML = '<strong>Orari i mjekut:</strong> ' + escapeHTML(days) + ' · ' + escapeHTML(hours.start || "09:00") + '–' + escapeHTML(hours.end || "17:00") + ' · Takimi ' + escapeHTML(doctor.consultationDuration || 30) + ' min'; /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
    schedule.classList.remove("hidden"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
  } else if (schedule) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    schedule.textContent = "Orari i mjekut nuk është i disponueshëm."; /* Koment: Përditëson tekstin që sheh përdoruesi. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  const today = new Date(); /* Koment: Përgatit vlerën today që përdoret më poshtë. */
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000) /* Koment: Përgatit vlerën localToday që përdoret më poshtë. */
    .toISOString().split("T")[0]; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

  $("appointmentDate").min = localToday; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  $("appointmentDate").value = ""; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  $("appointmentTime").innerHTML = '<option value="">Zgjedh fillimisht datën</option>'; /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
  $("appointmentTime").disabled = true; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  showPage("booking"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

async function loadAppointmentSlots() { /* Koment: Përcakton funksionin loadAppointmentSlots për këtë veprim. */
  const date = $("appointmentDate").value; /* Koment: Përgatit vlerën date që përdoret më poshtë. */
  const timeSelect = $("appointmentTime"); /* Koment: Përgatit vlerën timeSelect që përdoret më poshtë. */
  if (!selectedDoctorId || !date) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    timeSelect.innerHTML = '<option value="">Zgjedh fillimisht datën</option>'; /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
    timeSelect.disabled = true; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    return; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  timeSelect.innerHTML = '<option value="">Duke kërkuar oraret...</option>'; /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
  timeSelect.disabled = true; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const data = await apiRequest("/doctors/" + selectedDoctorId + "/availability?date=" + encodeURIComponent(date)); /* Koment: Të dhënat e lexuara nga përgjigjja JSON. */
    const slots = data.slots || []; /* Koment: Përgatit vlerën slots që përdoret më poshtë. */
    if (data.dayAvailable === false) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      const dayNames = { Monday: "E hënë", Tuesday: "E martë", Wednesday: "E mërkurë", Thursday: "E enjte", Friday: "E premte", Saturday: "E shtunë", Sunday: "E diel" }; /* Koment: Përgatit vlerën dayNames që përdoret më poshtë. */
      const days = (data.availableDays || []).map(day => dayNames[day] || day).join(", "); /* Koment: Përgatit vlerën days që përdoret më poshtë. */
      timeSelect.innerHTML = '<option value="">Mjeku nuk punon këtë ditë' + (days ? ' · Ditët: ' + escapeHTML(days) : '') + '</option>'; /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
    } else { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      timeSelect.innerHTML = slots.length /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
        ? '<option value="">Zgjedh orarin</option>' + slots.map(slot => '<option value="' + escapeHTML(slot) + '">' + escapeHTML(slot) + "</option>").join("") /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
        : '<option value="">Nuk ka orare të lira në këtë datë</option>'; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    timeSelect.disabled = slots.length === 0; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    timeSelect.innerHTML = '<option value="">Orari nuk mund të ngarkohet</option>'; /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
    showToast(error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

async function loadAppointments() { /* Koment: Ngarkon dhe shfaq terminet e llogarisë. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const isDoctor = currentUser.role === "doctor"; /* Koment: Përgatit vlerën isDoctor që përdoret më poshtë. */
    const data = await apiRequest(isDoctor ? "/appointments/doctor/my" : "/appointments/my"); /* Koment: Të dhënat e lexuara nga përgjigjja JSON. */
    appointmentsCache = getAppointments(data); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

    $("appointmentsList").innerHTML = appointmentsCache.length /* Koment: Përditëson përmbajtjen që shfaqet në faqe. */
      ? [...appointmentsCache].reverse().map(item => appointmentHTML(item, isDoctor)).join("") /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      : `<p class="empty-state">${isDoctor ? "Nuk ke termine të rezervuara." : "Nuk ke ende termine të rezervuara."}</p>`; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast(error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

async function cancelAppointment(id) { /* Koment: Anulon rezervimin e zgjedhur dhe rifreskon listën. */
  if (!confirm("A je i sigurt që dëshiron ta anulosh këtë termin?")) return; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */

  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    await apiRequest(`/appointments/${id}/cancel`, { method: "PATCH" }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast("Termini u anulua me sukses."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    await loadAppointments(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    await loadDashboard(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast(error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

async function respondToAppointment(id, status) { /* Koment: Përcakton funksionin respondToAppointment për këtë veprim. */
  let rejectionReason = ""; /* Koment: Përgatit vlerën rejectionReason që përdoret më poshtë. */
  if (status === "rejected") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    rejectionReason = prompt("Shkruaj arsyen e refuzimit të terminit:") || ""; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    if (!rejectionReason.trim()) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      showToast("Shkruaj një arsye për ta refuzuar terminin."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      return; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    await apiRequest(`/appointments/${id}/doctor-response`, { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      method: "PATCH", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      body: JSON.stringify({ status, rejectionReason }) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    const messages = { /* Koment: Përgatit vlerën messages që përdoret më poshtë. */
      confirmed: "Termini u pranua.", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      rejected: "Termini u refuzua.", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      completed: "Termini u shënua si i përfunduar." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    showToast(messages[status] || "Termini u përditësua."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    if (currentUser.role === "doctor") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      await loadDoctorPortalData(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } else { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      await loadAppointments(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      await loadDashboard(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast(error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// Kalimi mes kyçjes dhe regjistrimit
document.querySelectorAll("[data-auth]").forEach(button => { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  button.addEventListener("click", () => showAuth(button.dataset.auth)); /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// Navigimi nëpër faqe
document.addEventListener("click", event => { /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
  const pageButton = event.target.closest("[data-page]"); /* Koment: Përgatit vlerën pageButton që përdoret më poshtë. */
  if (pageButton) showPage(pageButton.dataset.page); /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */

  const bookButton = event.target.closest("[data-book]"); /* Koment: Përgatit vlerën bookButton që përdoret më poshtë. */
  if (bookButton) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    bookDoctor(bookButton.dataset.book, bookButton.dataset.doctorName); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  const cancelButton = event.target.closest("[data-cancel]"); /* Koment: Përgatit vlerën cancelButton që përdoret më poshtë. */
  if (cancelButton) cancelAppointment(cancelButton.dataset.cancel); /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */

  const responseButton = event.target.closest("[data-doctor-response]"); /* Koment: Përgatit vlerën responseButton që përdoret më poshtë. */
  if (responseButton) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    respondToAppointment(responseButton.dataset.appointmentId, responseButton.dataset.doctorResponse); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  const doctorAction = event.target.closest("[data-doctor-action]"); /* Koment: Përgatit vlerën doctorAction që përdoret më poshtë. */
  if (doctorAction) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    respondToAppointment(doctorAction.dataset.appointmentId, doctorAction.dataset.doctorAction); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  const doctorPageButton = event.target.closest("[data-doctor-page]"); /* Koment: Përgatit vlerën doctorPageButton që përdoret më poshtë. */
  if (doctorPageButton) showDoctorPage(doctorPageButton.dataset.doctorPage); /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */

}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// Kyçja
$("loginForm").addEventListener("submit", async event => { /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
  event.preventDefault(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

  const values = Object.fromEntries(new FormData(event.target)); /* Koment: Përgatit vlerën values që përdoret më poshtë. */

  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const data = await apiRequest("/auth/login", { /* Koment: Të dhënat e lexuara nga përgjigjja JSON. */
      method: "POST", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      body: JSON.stringify(values) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    localStorage.setItem(TOKEN_KEY, data.token); /* Koment: Ruan të dhënat e sesionit në shfletues. */
    localStorage.setItem(USER_KEY, JSON.stringify(data.user)); /* Koment: Ruan të dhënat e sesionit në shfletues. */

    currentUser = data.user; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    renderUser(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

    event.target.reset(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    openAuthenticatedWorkspace(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast("Mirë se erdhe në MediBook!"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast(error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// Regjistrimi: pas suksesit kthehet te kyçja
$("registerForm").addEventListener("submit", async event => { /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
  event.preventDefault(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

  const values = Object.fromEntries(new FormData(event.target)); /* Koment: Përgatit vlerën values që përdoret më poshtë. */

  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    await apiRequest("/auth/register", { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      method: "POST", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      body: JSON.stringify(values) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    event.target.reset(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showAuth("login"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    $("loginEmail").value = values.email; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    showToast("Llogaria u krijua! Tani kyçu me të dhënat e tua."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast(error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// Rezervimi i terminit
$("bookingForm").addEventListener("submit", async event => { /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
  event.preventDefault(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

  if (!selectedDoctorId) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    showToast("Zgjedhe fillimisht një mjek."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    return; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  const date = $("appointmentDate").value; /* Koment: Përgatit vlerën date që përdoret më poshtë. */
  const time = $("appointmentTime").value; /* Koment: Përgatit vlerën time që përdoret më poshtë. */

  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    await apiRequest("/appointments", { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      method: "POST", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      body: JSON.stringify({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        doctorId: selectedDoctorId, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        date, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        time /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    selectedDoctorId = null; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    event.target.reset(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast("Termini u rezervua me sukses!"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showPage("appointments"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast(error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

$("doctorAppointmentFilter").addEventListener("change", renderDoctorAppointments); /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
$("doctorAppointmentDateFrom").addEventListener("change", renderDoctorAppointments); /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
$("doctorAppointmentDateTo").addEventListener("change", renderDoctorAppointments); /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */

$("doctorScheduleForm").addEventListener("submit", async event => { /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
  event.preventDefault(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  const availableDays = [...new FormData(event.target).getAll("availableDays")]; /* Koment: Përgatit vlerën availableDays që përdoret më poshtë. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const result = await apiRequest("/doctors/me/profile", { /* Koment: Përgatit vlerën result që përdoret më poshtë. */
      method: "PATCH", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      body: JSON.stringify({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        availableDays, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        workingHours: { start: $("doctorWorkStart").value, end: $("doctorWorkEnd").value }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        consultationDuration: Number($("doctorConsultationDuration").value) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    doctorProfileCache = result.doctor; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    renderDoctorProfile(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast("Orari u ruajt."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast(error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

$("doctorProfileForm").addEventListener("submit", async event => { /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
  event.preventDefault(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  const values = Object.fromEntries(new FormData(event.target)); /* Koment: Përgatit vlerën values që përdoret më poshtë. */
  values.experience = Number(values.experience || 0); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const result = await apiRequest("/doctors/me/profile", { /* Koment: Përgatit vlerën result që përdoret më poshtë. */
      method: "PATCH", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      body: JSON.stringify(values) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    doctorProfileCache = result.doctor; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    currentUser.name = result.doctor.name; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    localStorage.setItem(USER_KEY, JSON.stringify(currentUser)); /* Koment: Ruan të dhënat e sesionit në shfletues. */
    $("doctorUserName").textContent = currentUser.name; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("doctorTopbarName").textContent = currentUser.name; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    $("doctorGreeting").textContent = "Mirë se erdhe, " + currentUser.name + "!"; /* Koment: Përditëson tekstin që sheh përdoruesi. */
    renderDoctorProfile(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast("Profili u ruajt."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast(error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

$("appointmentDate").addEventListener("change", loadAppointmentSlots); /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */

$("patientProfileForm").addEventListener("submit", async event => { /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
  event.preventDefault(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  const values = Object.fromEntries(new FormData(event.target)); /* Koment: Përgatit vlerën values që përdoret më poshtë. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const result = await apiRequest("/auth/me", { /* Koment: Përgatit vlerën result që përdoret më poshtë. */
      method: "PATCH", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      body: JSON.stringify(values) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    currentUser = result.user; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    localStorage.setItem(USER_KEY, JSON.stringify(currentUser)); /* Koment: Ruan të dhënat e sesionit në shfletues. */
    renderUser(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast("Profili u ruajt."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    showToast(error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// Kërkimi i mjekëve
$("searchDoctorsBtn").addEventListener("click", () => { /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
  loadDoctors($("doctorSearch").value.trim(), $("doctorSpecializationFilter").value); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

$("doctorSpecializationFilter").addEventListener("change", () => { /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
  loadDoctors($("doctorSearch").value.trim(), $("doctorSpecializationFilter").value); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

$("doctorSearch").addEventListener("keydown", event => { /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
  if (event.key === "Enter") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    event.preventDefault(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    loadDoctors(event.target.value.trim(), $("doctorSpecializationFilter").value); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// Dalja nga llogaria
$("logoutBtn").addEventListener("click", logout); /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
$("doctorLogoutBtn").addEventListener("click", logout); /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */

// Sidebar në telefon
$("menuToggle").addEventListener("click", () => { /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
  $("sidebar").classList.toggle("open"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
$("doctorMenuToggle").addEventListener("click", () => { /* Koment: Lidh këtë veprim me ngjarjen e përdoruesit. */
  $("doctorSidebar").classList.toggle("open"); /* Koment: Ndryshon klasat CSS për ta shfaqur, fshehur ose theksuar elementin. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// Inicializimi i aplikacionit
async function initializeApp() { /* Koment: Përcakton funksionin initializeApp për këtë veprim. */
  if (!token()) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    showAuth("login"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    return; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const data = await apiRequest("/auth/me"); /* Koment: Të dhënat e lexuara nga përgjigjja JSON. */
    currentUser = data.user; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

    localStorage.setItem(USER_KEY, JSON.stringify(currentUser)); /* Koment: Ruan të dhënat e sesionit në shfletues. */

    renderUser(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    openAuthenticatedWorkspace(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    localStorage.removeItem(TOKEN_KEY); /* Koment: Heq të dhënat e sesionit nga shfletuesi. */
    localStorage.removeItem(USER_KEY); /* Koment: Heq të dhënat e sesionit nga shfletuesi. */
    currentUser = null; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    showAuth("login"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

initializeApp(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
