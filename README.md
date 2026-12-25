# Personal Portfolio Website

A modern, responsive personal portfolio website built with **HTML5**, **CSS3**, **vanilla JavaScript**, and **JSON**.

All personal, academic, skill, project, and public contact information is loaded dynamically from [`data/profile.json`](data/profile.json). No personal details are hardcoded or invented, and personal phone numbers and home addresses are intentionally omitted from the website, generated CV, and AI assistant.

## Structure

```text
ai-digital-twin/
├── index.html          # Semantic HTML5 layout, animated background, FAQ, feedback, modal & AI drawer
├── style.css           # Light (default) & Dark theme design system, animations, and responsive layout
├── script.js           # Dynamic JSON renderer, theme toggle, PDF CV generator, FAQ, feedback & AI chat
├── data/
│   └── profile.json    # Single source of truth for portfolio data
├── AGENTS.md           # Project guidelines and rules
└── README.md           # Documentation
```

## Key Features

1. **Light & Dark Mode Toggle** — Defaults to a clean Light Theme with a header toggle persisting preference in `localStorage`.
2. **Subtle Animated Tech Background** — GPU-composited drifting gradient orbs, subtle dot grid, and floating web/programming/AI icons (respects `prefers-reduced-motion`).
3. **Hero Section** — Large modern typography, role tags, **Download CV** button (generates a real downloadable PDF strictly from `profile.json`), **View Projects** button, and profile overview card.
4. **About Me** — Summary, strengths, areas of interest, hobbies, and icon-backed quick-fact cards.
5. **Skills** — Filterable cards with tailored icons for each technology.
6. **Professional Experience** — Timeline displaying `training` and `education` (plus optional future `experience` array).
7. **Projects** — Modern elevated cards with project icons, concise description, architecture preview, tech stack tags, and **View Details** modal.
8. **Services / Capabilities** — Focus areas derived strictly from listed skills, training, and projects (or optional future `services` array).
9. **FAQ** — Accessible accordion answering common questions from `profile.json`.
10. **Contact** — Public professional contact channels only (region, email, LinkedIn, GitHub — phone number and home address excluded), plus a validated message form with **Open in Email App** and **Copy Draft**.
11. **Feedback** — Interactive 1–5 star rating, category chips, validation, and local browser persistence.
12. **Floating Ask AI Button** — Compact floating bottom-right icon opening a grounded chat drawer powered strictly by `data/profile.json` (with a swappable adapter ready for a future `/api/chat` backend proxy).

## Running Locally

Serve the folder over HTTP so `fetch('./data/profile.json')` works cleanly:

- **VS Code Live Server:** Right-click `index.html` → *Open with Live Server*
- **Python:**
  ```bash
  python -m http.server 5500
  ```
  Then open `http://localhost:5500`.
