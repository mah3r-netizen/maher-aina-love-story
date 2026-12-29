// Meeting time assumption: 2026-12-22 00:00 in UTC+02:00 (Africa/Cairo default).
// Change this ISO timestamp when the actual meeting time and agreed timezone are known.
const COUNTER_START = new Date("2026-12-22T00:00:00+02:00");
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const data = window.LOVE_DATA;
function initCounter() {
  const update = () => {
    let diff = Math.max(0, Date.now() - COUNTER_START.getTime());
    const totalSeconds = Math.floor(diff / 1000),
      days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600),
      minutes = Math.floor((totalSeconds % 3600) / 60),
      seconds = totalSeconds % 60;
    $("#days").textContent = days.toLocaleString("en-US");
    $("#hours").textContent = String(hours).padStart(2, "0");
    $("#minutes").textContent = String(minutes).padStart(2, "0");
    $("#seconds").textContent = String(seconds).padStart(2, "0");
  };
  update();
  const timer = setInterval(update, 1000);
  window.addEventListener("pagehide", () => clearInterval(timer), {
    once: true,
  });
}
function renderLetter() {
  $("#letter-content").innerHTML = data.chapters
    .map(
      ([title, body]) =>
        `<article class="chapter"><h3>${title}</h3><p>${body.replace( /\n\n/g, "</p><p>" )}</p></article>`
    )
    .join("");
}
function initReasons() {
  const filter = $("#reason-filter"),
    list = $("#reason-list"),
    search = $("#reason-search");
  [...new Set(data.reasons.map((x) => x.category))].forEach((c) => {
    const o = document.createElement("option");
    o.value = c;
    o.textContent = c;
    filter.append(o);
  });
  function render() {
    const q = search.value.toLowerCase(),
      cat = filter.value;
    const matches = data.reasons
      .map((r, i) => ({ ...r, n: i + 1 }))
      .filter(
        (r) =>
          (cat === "All" || r.category === cat) &&
          `${r.text} ${r.category}`.toLowerCase().includes(q)
      );
    list.innerHTML =
      matches
        .map(
          (r) =>
            `<article class="reason-card"><b>${String(r.n).padStart( 3, "0" )} · ${r.category}</b>${r.text}</article>`
        )
        .join("") || "<p>No reasons match that search yet.</p>";
  }
  search.addEventListener("input", render);
  filter.addEventListener("change", render);
  render();
  $("#random-reason").addEventListener("click", () => {
    const r = data.reasons[Math.floor(Math.random() * data.reasons.length)];
    $("#reason-feature").textContent = r.text;
    $("#reason-feature").scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  });
}
function initSecretLetters() {
  const grid = $("#envelope-grid"),
    modal = $("#secret-modal");
  grid.innerHTML = data.secretLetters
    .map(
      (x, i) =>
        `<button class="envelope" data-index="${i}"><span>✉</span><strong>${x[0]}</strong></button>`
    )
    .join("");
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-index]");
    if (!b) return;
    const [title, body] = data.secretLetters[+b.dataset.index];
    $("#secret-title").textContent = title;
    $("#secret-body").textContent = body;
    modal.classList.remove("hidden");
  });
  modal
    .querySelector(".modal-close")
    .addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
}
function initDreams() {
  const key = "maher-aina-completed-dreams";
  let done = new Set();
  try {
    done = new Set(JSON.parse(localStorage.getItem(key) || "[]"));
  } catch (_) {}
  const list = $("#dream-list");
  list.innerHTML = data.activities
    .map(
      (x, i) =>
        `<label class="dream-item ${ done.has(i) ? "done" : "" }"><input type="checkbox" data-dream="${i}" ${ done.has(i) ? "checked" : "" }><span>${String(i + 1).padStart(2, "0")}. ${x}</span></label>`
    )
    .join("");
  function update() {
    const n = done.size;
    $("#dream-progress").textContent = `${n} of 100 completed`;
    $("#dream-progress-bar").style.width = `${n}%`;
    list
      .querySelectorAll("label")
      .forEach((el, i) => el.classList.toggle("done", done.has(i)));
  }
  list.addEventListener("change", (e) => {
    const i = Number(e.target.dataset.dream);
    if (e.target.checked) done.add(i);
    else done.delete(i);
    localStorage.setItem(key, JSON.stringify([...done]));
    update();
  });
  update();
}
function initLoveButtons() {
  const grid = $("#love-button-grid");
  grid.innerHTML = data.loveButtons
    .map(
      (x, i) =>
        `<button data-love="${i}">${String(i + 1).padStart(2, "0")}. ${ x[0] }</button>`
    )
    .join("");
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-love]");
    if (!b) return;
    const [title, message] = data.loveButtons[+b.dataset.love];
    $("#button-message").innerHTML = `<b>${title}</b><br>${message}`;
    $("#button-message").animate(
      [
        { opacity: 0.3, transform: "scale(.97)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 450 }
    );
  });
}
function initGarden() {
  const roses = $$(".rose");
  let chosen = 0;
  roses.forEach((r, i) =>
    r.addEventListener("click", () => {
      $("#rose-message").textContent = r.dataset.rose;
      chosen = i;
    })
  );
  $("#pick-rose").addEventListener("click", () => {
    chosen = Math.floor(Math.random() * roses.length);
    $("#rose-message").textContent = roses[chosen].dataset.rose;
    roses[chosen].animate(
      [
        { transform: "scale(.9)" },
        { transform: "scale(1.1)" },
        { transform: "scale(1)" },
      ],
      { duration: 450 }
    );
  });
}
function initGallery() {
  const modal = $("#photo-modal"),
    img = $("#lightbox-image");
  $$(".gallery-photo").forEach((b) =>
    b.addEventListener("click", () => {
      img.src = b.dataset.src;
      modal.classList.remove("hidden");
    })
  );
  modal
    .querySelector(".modal-close")
    .addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
}
const quiz = [
  {
    q: "Which date is our confirmed first meeting date?",
    a: ["December 22, 2026", "January 1, 2027", "December 12, 2025"],
    correct: 0,
    why: "December 22, 2026 is our special first meeting date.",
  },
  {
    q: "Which countries are part of our long-distance story?",
    a: [
      "Egypt and the Philippines",
      "Egypt and Italy",
      "Japan and the Philippines",
    ],
    correct: 0,
    why: "Maher is from Egypt, and Aina is from the Philippines.",
  },
  {
    q: "What phrase describes the beginning of our love story?",
    a: ["A lucky coincidence", "Love at First Sight", "A summer adventure"],
    correct: 1,
    why: "We describe our story as Love at First Sight.",
  },
  {
    q: "Which song is dedicated as our song?",
    a: [
      "Perfect — Ed Sheeran",
      "Photograph — Ed Sheeran",
      "All of Me — John Legend",
    ],
    correct: 0,
    why: "Our song is Perfect by Ed Sheeran.",
  },
  {
    q: "What is Aina's loving nickname in this story?",
    a: ["My Star", "My Wife", "My Sunshine"],
    correct: 1,
    why: "Aina is lovingly called My Wife.",
  },
];
function initQuiz() {
  let index = 0,
    score = 0,
    answered = false;
  const q = $("#quiz-question"),
    opts = $("#quiz-options"),
    feedback = $("#quiz-feedback"),
    next = $("#quiz-next"),
    restart = $("#quiz-restart");
  function show() {
    answered = false;
    feedback.textContent = "";
    next.classList.add("hidden");
    restart.classList.add("hidden");
    $("#quiz-progress").textContent = `QUESTION ${index + 1} OF ${quiz.length}`;
    q.textContent = quiz[index].q;
    opts.innerHTML = quiz[index].a
      .map((a, i) => `<button data-answer="${i}">${a}</button>`)
      .join("");
  }
  opts.addEventListener("click", (e) => {
    const b = e.target.closest("[data-answer]");
    if (!b || answered) return;
    answered = true;
    const right = +b.dataset.answer === quiz[index].correct;
    if (right) score++;
    opts.querySelectorAll("button").forEach((x, i) => {
      x.disabled = true;
      if (i === quiz[index].correct) x.classList.add("correct");
      else if (x === b) x.classList.add("incorrect");
    });
    feedback.textContent =
      (right ? "That's right! " : "Not quite. ") + quiz[index].why;
    next.classList.remove("hidden");
    if (index === quiz.length - 1) next.textContent = "SEE MY RESULT";
  });
  next.addEventListener("click", () => {
    if (index < quiz.length - 1) {
      index++;
      show();
    } else {
      q.textContent = `You scored ${score} out of ${quiz.length}!`;
      opts.innerHTML = "";
      feedback.textContent =
        score === 5
          ? "A perfect little score — you know the confirmed chapters of our story. ♡"
          : "Every answer is another chance to celebrate what makes our story ours. ♡";
      next.classList.add("hidden");
      restart.classList.remove("hidden");
    }
  });
  restart.addEventListener("click", () => {
    index = 0;
    score = 0;
    next.textContent = "NEXT QUESTION";
    show();
  });
  show();
}
function initDaily() {
  const key = "maher-aina-selected-day";
  function show(day) {
    day = Math.max(1, Math.min(365, Number(day) || 1));
    $("#day-picker").value = day;
    $("#daily-number").textContent = `DAY ${day} OF 365`;
    $("#daily-message").textContent = data.daily[day - 1].message;
    localStorage.setItem(key, String(day));
  }
  const todayIndex = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  const saved = Number(localStorage.getItem(key));
  show(
    saved >= 1 && saved <= 365 ? saved : Math.min(365, Math.max(1, todayIndex))
  );
  $("#day-picker").addEventListener("change", (e) => show(e.target.value));
  $("#today-message").addEventListener("click", () =>
    show(Math.min(365, Math.max(1, todayIndex)))
  );
  $("#random-daily").addEventListener("click", () =>
    show(Math.floor(Math.random() * 365) + 1)
  );
}
function initHugs() {
  const messages = {
    hug: "A warm, safe hug from Maher to Aina. Breathe in, breathe out. You are cared for. ♡",
    kiss: "A gentle kiss sent across the miles — landing softly with a thousand little hearts. 💗",
  };
  function send(type) {
    $("#hug-message").textContent = messages[type];
    const h = $("#hug-heart");
    h.classList.remove("burst");
    void h.offsetWidth;
    h.classList.add("burst");
    h.textContent = type === "hug" ? "♥" : "💋";
    for (let i = 0; i < 12; i++) {
      const s = document.createElement("span");
      s.textContent = "♡";
      s.style.cssText = `position:fixed;left:${40 + Math.random() * 20}%;top:${ 45 + Math.random() * 15 }%;z-index:80;color:#f4a9c4;font-size:${ 18 + Math.random() * 20 }px;pointer-events:none;transition:all 1s ease;`;
      document.body.append(s);
      requestAnimationFrame(() => {
        s.style.transform = `translate(${(Math.random() - 0.5) * 360}px,${ -100 - Math.random() * 180 }px) rotate(${Math.random() * 120}deg)`;
        s.style.opacity = "0";
      });
      setTimeout(() => s.remove(), 1100);
    }
  }
  $("#send-hug").addEventListener("click", () => send("hug"));
  $("#send-kiss").addEventListener("click", () => send("kiss"));
}
function initNavigation() {
  const nav = $("#navigation"),
    toggle = $("#menu-toggle");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation"
    );
  });
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
  const links = $$("#navigation a"),
    sections = links
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((a) =>
            a.classList.toggle(
              "active",
              a.getAttribute("href") === "#" + entry.target.id
            )
          );
        }
      }),
    { rootMargin: "-25% 0px -65% 0px" }
  );
  sections.forEach((s) => observer.observe(s));
}
function initLock() {
  $("#lock-button").addEventListener("click", async () => {
    await fetch("/api/lock", { method: "POST" });
    location.reload();
  });
}
function init() {
  initCounter();
  renderLetter();
  initReasons();
  initSecretLetters();
  initDreams();
  initLoveButtons();
  initGarden();
  initGallery();
  initQuiz();
  initDaily();
  initHugs();
  initNavigation();
  initLock();
}
document.addEventListener("DOMContentLoaded", () => {
  // The Worker serves the protected app only after validating the HttpOnly session cookie.
  $("#login-screen").classList.add("hidden");
  $("#cinematic").classList.remove("hidden");
  $("#cinematic").setAttribute("aria-hidden", "false");
  $("#enter-world").addEventListener("click", () => {
    $("#cinematic").classList.add("hidden");
    $("#cinematic").setAttribute("aria-hidden", "true");
    $("#site").classList.remove("hidden");
    init();
  });
});
