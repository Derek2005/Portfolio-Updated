// Shared by every page. Each block checks its element exists first,
// so the project pages can load this file too.

const CONTACT_EMAIL = "uvie.udjo05@gmail.com";

// "core" skills get highlighted
const skillGroups = [
  { title: "Languages", core: ["C#", "SQL", "Python"], other: ["C++", "JavaScript", "HTML", "CSS"] },
  { title: "Data", core: ["SQLite"], other: ["Database design", "Parameterized queries", "CSV export"] },
  { title: "Tools", core: ["Visual Studio", "Git"], other: ["GitHub", "VS Code", ".NET", "Windows Forms"] },
  { title: "Ways of working", core: ["Object-oriented design"], other: ["Layered architecture", "Unit testing", "Documentation"] }
];

const typedWords = ["C#", "SQL", "Python", "JavaScript", "C++"];

document.documentElement.classList.remove("no-js");


// Skills
const skillBox = document.getElementById("skillGroups");
if (skillBox) {
  skillBox.innerHTML = skillGroups.map(group => `
    <div class="skill-group reveal">
      <h3>${group.title}</h3>
      <ul>
        ${group.core.map(s => `<li class="core">${s}</li>`).join("")}
        ${group.other.map(s => `<li>${s}</li>`).join("")}
      </ul>
    </div>`).join("");
}


// Mobile menu
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

if (menuBtn && navLinks) {
  menuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", isOpen);
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
}


// Light/dark toggle. The <head> script applies the saved choice before first paint.
const themeBtn = document.getElementById("themeBtn");
if (themeBtn) {
  const root = document.documentElement;
  const current = () => root.dataset.theme
    || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const label = () => themeBtn.setAttribute("aria-label", `Switch to ${current() === "dark" ? "light" : "dark"} mode`);

  label();
  themeBtn.addEventListener("click", () => {
    root.dataset.theme = current() === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) { /* private mode */ }
    label();
  });
}


// Header shadow after scrolling
const header = document.querySelector(".site-header");
window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 10);
}, { passive: true });


// Highlight the nav link for whichever section is in view
const sections = document.querySelectorAll("main section[id]");
const menuLinks = navLinks ? navLinks.querySelectorAll('a[href^="#"]') : [];

if (menuLinks.length) {
  const sectionWatcher = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        menuLinks.forEach(link => {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" }); // a thin band across the middle of the viewport

  sections.forEach(section => sectionWatcher.observe(section));
}


// Fade in on scroll
const revealWatcher = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealWatcher.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(el => revealWatcher.observe(el));


// Typing effect in the hero
const typedEl = document.getElementById("typed");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typedEl && !reduceMotion) {
  let wordIndex = 0;
  let letterCount = typedWords[0].length;
  let deleting = true;

  function typeStep() {
    const word = typedWords[wordIndex];
    letterCount += deleting ? -1 : 1;
    typedEl.textContent = word.slice(0, letterCount);

    let delay = deleting ? 60 : 110;

    if (!deleting && letterCount === word.length) {
      deleting = true;
      delay = 1800;
    } else if (deleting && letterCount === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % typedWords.length;
      delay = 300;
    }
    setTimeout(typeStep, delay);
  }
  setTimeout(typeStep, 1800);
}


// Project filters
const filterButtons = document.querySelectorAll(".filter");
const projects = document.querySelectorAll(".project");
const noResults = document.getElementById("noResults");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach(b => {
      b.classList.toggle("active", b === button);
      b.setAttribute("aria-pressed", b === button);
    });

    let shown = 0;
    projects.forEach(card => {
      const match = filter === "all" || card.dataset.tags.split(" ").includes(filter);
      card.hidden = !match;
      if (match) shown++;
    });
    noResults.hidden = shown > 0;
  });
});


// Copy buttons. data-copy points at an element to copy; without it, copy the email.
const emailText = document.getElementById("emailText");
if (emailText) emailText.textContent = CONTACT_EMAIL;

document.querySelectorAll(".copy-btn").forEach(btn => {
  btn.addEventListener("click", async () => {
    let text = CONTACT_EMAIL;
    if (btn.dataset.copy) text = document.getElementById(btn.dataset.copy).textContent;

    const original = btn.textContent;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "Copied";
    } catch (err) {
      btn.textContent = "Press Ctrl+C"; // clipboard blocked (e.g. not https)
    }
    setTimeout(() => { btn.textContent = original; }, 1800);
  });
});


// Contact form
const form = document.getElementById("contactForm");
const statusMsg = document.getElementById("formStatus");

function checkField(id, isValid, message) {
  const input = document.getElementById(id);
  document.getElementById(id + "Error").textContent = isValid ? "" : message;
  input.classList.toggle("invalid", !isValid);
  return isValid;
}

if (form) {
  form.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const ok = [
      checkField("name", name.length > 0, "Please enter your name."),
      checkField("email", emailPattern.test(email), "Please enter a valid email address."),
      checkField("message", message.length >= 10, "Please write at least 10 characters.")
    ].every(Boolean);

    if (!ok) { statusMsg.textContent = ""; return; }

    // No backend on GitHub Pages, so hand off to the visitor's mail app.
    const subject = encodeURIComponent("Portfolio message from " + name);
    const body = encodeURIComponent(message + "\n\nFrom: " + name + " (" + email + ")");
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

    statusMsg.textContent = `Thanks, ${name}. Your email app should open now. If it doesn't, write to me at ${CONTACT_EMAIL}.`;
    form.reset();
  });
}


// Footer year
document.querySelectorAll(".year").forEach(el => { el.textContent = new Date().getFullYear(); });
