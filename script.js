
// ======================================
// VINAYK KUMAR — PORTFOLIO INTERACTIONS
// ======================================

const intro = document.getElementById("intro");
const enterBtn = document.getElementById("enterBtn");
const skipBtn = document.getElementById("skipIntro");
const replayBtn = document.getElementById("replayIntro");

let introClosed = false;
let introTimer;

// Automatically open website after sword animation
function startIntro() {
  introClosed = false;

  intro.classList.remove("exit");
  intro.style.display = "grid";

  clearTimeout(introTimer);

  // Sword animation completes, then website opens automatically
  introTimer = setTimeout(() => {
    closeIntro();
  }, 3200);
}

function closeIntro() {
  if (introClosed) return;

  introClosed = true;
  clearTimeout(introTimer);

  intro.classList.add("exit");

  setTimeout(() => {
    intro.style.display = "none";
  }, 1100);
}

// Start automatic intro
startIntro();

// Skip intro immediately
skipBtn.addEventListener("click", closeIntro);

// Optional manual enter button
enterBtn.addEventListener("click", closeIntro);

// Replay sword intro
replayBtn.addEventListener("click", () => {
  dropdown.hidden = true;
  startIntro();
});

// Navigation menu
const menuBtn = document.getElementById("menuBtn");
const dropdown = document.getElementById("dropdown");

menuBtn.addEventListener("click", (event) => {
  event.stopPropagation();

  dropdown.hidden = !dropdown.hidden;

  menuBtn.setAttribute(
    "aria-expanded",
    String(!dropdown.hidden)
  );
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".nav-actions")) {
    dropdown.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    dropdown.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");

    if (!introClosed) {
      closeIntro();
    }
  }
});

dropdown.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    dropdown.hidden = true;
  });
});

// Dynamic year
document.getElementById("year").textContent =
  new Date().getFullYear();

// Smooth navigation
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const target = document.querySelector(link.getAttribute("href"));

    if (target) {
      event.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  });
});
