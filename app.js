/* ============================================================
   Portfolio interactions + optional live GitHub sync
   ============================================================ */

const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);

const LANGUAGE_COLORS = {
  C: "#5a8cdd",
  Java: "#e76f00",
  HTML: "#e34c26",
  CSS: "#563d7c",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
};

const ICONS = {
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.3 6.9 1-5 4.8 1.2 6.9L12 17.8 5.9 21l1.2-6.9-5-4.8 6.9-1L12 2Z"/></svg>',
  fork: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><path d="M6 7v10M18 7v3a4 4 0 0 1-4 4H8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  folder: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>',
};

let currentFilter = "all";

/* ---------- Static profile rendering ---------- */
function renderProfile() {
  $("#avatar").src = PROFILE.avatar;
  $("#avatarSmall").src = PROFILE.avatar;
  $("#profileBio").textContent = PROFILE.bio;
  $("#locationText").textContent = PROFILE.location;
  $("#joinedYear").textContent = PROFILE.joined.slice(0, 4);
  $("#statRepos").textContent = PROFILE.publicRepos;
  $("#statReposHero").textContent = PROFILE.publicRepos;
  $("#statFollowers").textContent = PROFILE.followers;
  $("#statFollowing").textContent = PROFILE.following;
  $("#emailLink").href = `mailto:${PROFILE.email}`;
  $("#footerYear").textContent = new Date().getFullYear();

  const languages = new Set(
    PROJECTS.map((p) => p.language).filter((l) => l && !["Other"].includes(l))
  );
  $("#statLanguages").textContent = languages.size;

  $("#skillList").innerHTML = SKILLS.map(
    (skill) => `<span class="skill">${escapeHtml(skill)}</span>`
  ).join("");
}

/* ---------- Project cards ---------- */
function projectCard(project, index = 0, featured = false) {
  const lang = project.language || "—";
  const color = LANGUAGE_COLORS[lang] || "#64748b";
  const date = project.updated
    ? new Date(project.updated).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "";
  const tags = (project.tags || [])
    .slice(0, 3)
    .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join("");

  return `
    <article class="card card-enter" style="animation-delay:${Math.min(index * 45, 400)}ms">
      <div class="card-top-row">
        <span class="folder-icon">${ICONS.folder}</span>
        <div style="display:flex;align-items:center;gap:8px">
          ${project.fork ? '<span class="fork-flag">fork</span>' : ""}
          <span class="lang-badge"><span class="lang-dot" style="--dot-color:${color}"></span>${escapeHtml(lang)}</span>
        </div>
      </div>
      <h3>${escapeHtml(project.name)}</h3>
      <p>${escapeHtml(project.description || "No description provided — explore the code on GitHub.")}</p>
      <div class="tag-row">${tags}</div>
      <div class="card-foot">
        <div class="card-meta">
          <span title="Stars">${ICONS.star}${project.stars || 0}</span>
          <span title="Forks">${ICONS.fork}${project.forks || 0}</span>
          ${date ? `<span title="Last updated">${date}</span>` : ""}
        </div>
        <a class="card-link" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(project.name)} on GitHub">
          Code ${ICONS.arrow}
        </a>
      </div>
    </article>`;
}

function renderProjects() {
  const featured = PROJECTS.filter((p) => p.featured).slice(0, 3);
  $("#featuredGrid").innerHTML = featured.map((p, i) => projectCard(p, i, true)).join("");
  $("#repoCount").textContent = PROJECTS.length;
  renderFiltered();
}

function renderFiltered() {
  const webLangs = ["HTML", "CSS", "JavaScript", "TypeScript", "Vue", "Svelte"];
  const filtered = PROJECTS.filter((p) => {
    if (currentFilter === "all") return true;
    if (currentFilter === "web") {
      return webLangs.includes(p.language) || (p.tags || []).some((t) => ["React", "HTML", "CSS"].includes(t));
    }
    if (currentFilter === "other") {
      return !["C", "Java"].includes(p.language) && !webLangs.includes(p.language) && !(p.tags || []).some((t) => ["React", "HTML", "CSS"].includes(t));
    }
    return p.language === currentFilter;
  });
  $("#projectsGrid").innerHTML = filtered.length
    ? filtered.map((p, i) => projectCard(p, i)).join("")
    : `<p style="color:var(--muted)">No repositories in this category.</p>`;

  document.querySelectorAll(".card-link svg").forEach((svg) => {
    svg.setAttribute("stroke-width", "2");
  });
}

/* ---------- Timeline ---------- */
function renderTimeline() {
  $("#timeline").innerHTML = JOURNEY.map(
    (item) => `
      <div class="timeline-item reveal">
        <span class="timeline-date">${escapeHtml(item.date)}</span>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.text)}</p>
      </div>`
  ).join("");
}

/* ---------- UI interactions ---------- */
function setupInteractions() {
  // Reveal on scroll
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i * 35, 200)}ms`;
    observer.observe(el);
  });

  // Filters
  $("#filters").addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (!button) return;
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("is-active", b === button));
    currentFilter = button.dataset.filter;
    renderFiltered();
  });

  // Mobile menu
  const toggle = $("#menuToggle");
  const nav = $("#navLinks");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      nav.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  // Copy email
  $("#copyEmail").addEventListener("click", async () => {
    const label = $("#copyLabel");
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(PROFILE.email);
      } else {
        const input = document.createElement("textarea");
        input.value = PROFILE.email;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }
      label.textContent = "Copied!";
      setTimeout(() => (label.textContent = "Copy email"), 2000);
    } catch {
      label.textContent = "Copy failed";
      setTimeout(() => (label.textContent = "Copy email"), 2000);
    }
  });
}

/* ---------- Optional live GitHub refresh ---------- */
async function syncWithGitHub() {
  const headers = { Accept: "application/vnd.github+json" };
  const [userResponse, reposResponse] = await Promise.all([
    fetch("https://api.github.com/users/Kaushik420-tech", { headers }),
    fetch("https://api.github.com/users/Kaushik420-tech/repos?per_page=100&sort=updated", { headers }),
  ]);
  if (!userResponse.ok || !reposResponse.ok) throw new Error("GitHub API unavailable");

  const [user, repos] = await Promise.all([userResponse.json(), reposResponse.json()]);
  const curated = new Map(PROJECTS.map((p) => [p.name, p]));

  const fresh = repos
    .filter((repo) => !repo.private && repo.owner.login === PROFILE.login)
    .map((repo) => {
      const old = curated.get(repo.name) || {};
      return {
        name: repo.name,
        description: old.description || repo.description || "",
        language: repo.language || old.language || null,
        tags: old.tags || (repo.language ? [repo.language] : []),
        stars: repo.stargazers_count || 0,
        forks: repo.forks_count || 0,
        created: (repo.created_at || "").slice(0, 10),
        updated: (repo.pushed_at || repo.updated_at || "").slice(0, 10),
        url: repo.html_url,
        featured: !!old.featured,
        fork: !!repo.fork,
      };
    });

  if (!fresh.length) throw new Error("No public repos returned");

  // Mutate in place so other functions keep the same reference.
  PROJECTS.splice(0, PROJECTS.length, ...fresh);

  const languages = new Set(fresh.map((p) => p.language).filter(Boolean));
  $("#statRepos").textContent = user.public_repos;
  $("#statReposHero").textContent = user.public_repos;
  $("#statFollowers").textContent = user.followers;
  $("#statFollowing").textContent = user.following;
  $("#statLanguages").textContent = languages.size;
  if (user.bio) $("#profileBio").textContent = user.bio;
  if (user.location) $("#locationText").textContent = user.location;
  if (user.avatar_url) {
    $("#avatar").src = user.avatar_url;
    $("#avatarSmall").src = user.avatar_url;
  }

  const synced = $("#syncState");
  synced.textContent = "Live";
  synced.title = `Refreshed from GitHub at ${new Date().toLocaleTimeString()}`;
  renderProjects();
}

/* ---------- Boot ---------- */
renderProfile();
renderProjects();
renderTimeline();
setupInteractions();
syncWithGitHub().catch(() => {
  // Offline, rate-limited, or opened in a restricted browser: snapshot stays visible.
  $("#syncState").title = "Data snapshot fetched from GitHub on 2026-11-30";
});
