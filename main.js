// ===== 공통: 헤더, 모바일 메뉴, 스크롤 등장 =====
const header = document.querySelector(".header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

document.querySelector(".menu-btn")?.addEventListener("click", () => {
  document.body.classList.toggle("menu-open");
});
document.querySelectorAll(".nav a").forEach((a) =>
  a.addEventListener("click", () => document.body.classList.remove("menu-open"))
);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        revealObserver.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 }
);
const observeReveals = () =>
  document.querySelectorAll(".reveal:not(.visible)").forEach((el) => revealObserver.observe(el));

// ===== 프로젝트 카드 =====
const escapeHTML = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function cardHTML(p, i) {
  return `
    <button class="card reveal" data-id="${p.id}" style="transition-delay:${(i % 3) * 80}ms" aria-label="${escapeHTML(p.title)} 상세 보기">
      <div class="card-thumb"><img src="${p.image}" alt="" loading="lazy" onerror="this.remove()"></div>
      <div class="card-body">
        <div class="card-meta"><span class="cat">${escapeHTML(p.category)}</span><span>${p.year}</span></div>
        <h3>${escapeHTML(p.title)}</h3>
        <p>${escapeHTML(p.summary)}</p>
        <div class="chips">${p.stack.slice(0, 3).map((s) => `<span class="chip">${escapeHTML(s)}</span>`).join("")}</div>
      </div>
    </button>`;
}

function renderProjects(container, list) {
  container.innerHTML = list.map(cardHTML).join("");
  container.querySelectorAll(".card").forEach((card) =>
    card.addEventListener("click", () => openModal(card.dataset.id, card))
  );
  observeReveals();
}

// ===== 상세 팝업(모달) =====
const modal = document.querySelector(".modal");
let lastFocus = null;

function openModal(id, trigger) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p || !modal) return;
  lastFocus = trigger;
  const links = [];
  if (p.links.demo) links.push(`<a class="btn btn-primary" href="${p.links.demo}" target="_blank" rel="noopener">라이브 데모 ↗</a>`);
  if (p.links.github) links.push(`<a class="btn btn-ghost" href="${p.links.github}" target="_blank" rel="noopener">GitHub 코드 ↗</a>`);

  modal.querySelector(".modal-content").innerHTML = `
    <div class="modal-img"><img src="${p.image}" alt="${escapeHTML(p.title)} 대표 이미지" onerror="this.remove()"></div>
    <div class="modal-body">
      <div class="card-meta"><span class="cat">${escapeHTML(p.category)}</span><span>${p.year}</span></div>
      <h2 id="modal-title">${escapeHTML(p.title)}</h2>
      <p>${escapeHTML(p.description)}</p>
      <h4>주요 기능</h4>
      <ul>${p.highlights.map((h) => `<li>${escapeHTML(h)}</li>`).join("")}</ul>
      <h4>사용 기술</h4>
      <div class="chips">${p.stack.map((s) => `<span class="chip">${escapeHTML(s)}</span>`).join("")}</div>
      <div class="modal-links">${links.join("")}</div>
    </div>`;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  modal.querySelector(".modal-close").focus();
}

function closeModal() {
  if (!modal?.classList.contains("open")) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
  lastFocus?.focus();
}

modal?.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]")) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
  if (e.key === "Tab" && modal?.classList.contains("open")) {
    const f = modal.querySelectorAll("button, a[href]");
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

// ===== 페이지별 렌더링 =====
const featuredGrid = document.querySelector("#featured-grid");
if (featuredGrid) renderProjects(featuredGrid, PROJECTS.filter((p) => p.featured).slice(0, 3));

const allGrid = document.querySelector("#all-grid");
if (allGrid) renderProjects(allGrid, PROJECTS);

// ===== 홈: 타이핑 효과 =====
const typing = document.querySelector(".typing");
if (typing) {
  const words = JSON.parse(typing.dataset.words);
  let w = 0, c = 0, del = false;
  const tick = () => {
    const word = words[w];
    typing.textContent = word.slice(0, c);
    if (!del && c === word.length) { del = true; return setTimeout(tick, 1600); }
    if (del && c === 0) { del = false; w = (w + 1) % words.length; }
    c += del ? -1 : 1;
    setTimeout(tick, del ? 45 : 90);
  };
  tick();
}

// ===== 홈: 이메일 복사 =====
const toast = document.querySelector(".copy-toast");
document.querySelector("[data-copy]")?.addEventListener("click", async (e) => {
  const email = e.currentTarget.dataset.copy;
  try {
    await navigator.clipboard.writeText(email);
    toast.textContent = "이메일 주소를 복사했어요";
  } catch {
    toast.textContent = email;
  }
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
});

document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
observeReveals();
