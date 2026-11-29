# Kaushik Sharma — GitHub-based Portfolio

A responsive, single-page developer portfolio generated from the public data of
[github.com/Kaushik420-tech](https://github.com/Kaushik420-tech).

## Run it

**Live site:** <https://kaushik420-tech.github.io/>

**Local preview (one click on Windows):** double-click `preview.bat`. It starts a
local server and opens <http://localhost:8000> in your browser. Press `Ctrl+C` in the
terminal window to stop it. Requires Node.js (no packages to install).

**Other options:**

- Double-click `index.html` to open it directly with `file://` — works too, but the live GitHub refresh may be blocked by the browser.
- Or run `node serve.js` manually and visit <http://localhost:8000>.

There is no build step or dependency install.

## What's inside

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and sections (hero, about, projects, journey, contact) |
| `styles.css` | All styling, responsive layout and animations |
| `data.js` | Snapshot of the GitHub profile, 15 public repos, skills and timeline |
| `app.js` | Rendering, filters, mobile menu, copy-email, live GitHub refresh |
| `serve.js` | Tiny zero-dependency local static server |
| `preview.bat` | Windows one-click launcher for the local server |

## Data behaviour

- Project cards, stats, bio and avatar come from the GitHub REST API.
- On load, the page attempts a **live refresh** from `api.github.com` (unauthenticated, rate-limited to 60 requests/hour per IP).
- If the API is unavailable, offline, or rate-limited, the page silently uses the snapshot in `data.js` fetched on **2026-11-30**. The "Profile data" stat shows `Live` or `Snapshot` accordingly.
- Descriptions in the snapshot are lightly curated from repository names; the live refresh keeps those curated descriptions instead of showing GitHub's empty description fields.

## Refresh the snapshot manually

```powershell
gh api user --jq '{login,name,bio,location,email,avatar_url,public_repos,followers,following,created_at}'
gh api "users/Kaushik420-tech/repos?per_page=100&sort=updated" --jq '.[] | {name,description,language,stargazers_count,forks_count,created_at,pushed_at,html_url,fork,private}'
```

Then update `data.js` with the new values.

## Customise

- Edit `SKILLS` and `JOURNEY` in `data.js` to add detail the GitHub API can't infer.
- Set `featured: true` on up to three projects in `data.js` to showcase them in the top row.
- Change colours via the CSS variables at the top of `styles.css`.
