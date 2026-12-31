/* ==========================================================================
   Portfolio Website — Vanilla JavaScript Architecture
   Single source of truth: ./data/profile.json
   No personal information is hardcoded or invented.
   Personal phone numbers and home addresses are never exposed publicly.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Configuration (Swap chat mode to 'api' when connecting a backend proxy)
     NEVER put LLM API keys in client-side JavaScript.
     ------------------------------------------------------------------------ */
  const CONFIG = {
    profileUrl: './data/profile.json',
    storageKeys: {
      theme: 'portfolio-theme',
      feedback: 'portfolio-feedback',
    },
    chat: {
      mode: 'local', // 'local' | 'api'
      apiEndpoint: '/api/chat',
      requestTimeoutMs: 12000,
    },
  };

  /* ------------------------------------------------------------------------
     Application State
     ------------------------------------------------------------------------ */
  const state = {
    profile: null,
    theme: 'light',
    skillCategory: 'all',
    experienceFilter: 'all',
    knowledgeBase: [],
    chatHistory: [],
    chatOpen: false,
    isResponding: false,
    lastFocusedElement: null,
    revealObserver: null,
    feedbackRating: 0,
    feedbackCategory: 'General',
    feedbackEntries: [],
  };

  /* ------------------------------------------------------------------------
     Inline SVG Icon Library (Consistent 24x24 outline icons, zero CDN)
     ------------------------------------------------------------------------ */
  const ICONS = {
    code: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    palette: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
    zap: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    atom: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></svg>',
    wind: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>',
    server: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><line x1="6" y1="7" x2="6.01" y2="7"/><line x1="6" y1="17" x2="6.01" y2="17"/></svg>',
    route: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>',
    network: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/></svg>',
    database: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg>',
    arrowsLR: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3L4 7l4 4"/><path d="M4 7h16"/><path d="M16 21l4-4-4-4"/><path d="M20 17H4"/></svg>',
    layout: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
    creditCard: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>',
    shoppingBag: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    utensils: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
    refresh: '<svg class="icon icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    folderCode: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><polyline points="10 13 8 15 10 17"/><polyline points="14 13 16 15 14 17"/></svg>',
    wrench: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    sparkles: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg>',
    layers: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    graduation: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    award: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>',
    mapPin: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    target: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    globe: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    mail: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    phone: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    shield: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    linkedin: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
    github: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>',
    link: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    external: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    arrowRight: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    eye: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    chevronDown: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
    download: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    images: '<svg class="icon icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    messageCircle: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  };

  /* ------------------------------------------------------------------------
     DOM Helpers
     ------------------------------------------------------------------------ */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function createEl(tag, className = '', text = null) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== null && text !== undefined) el.textContent = String(text);
    return el;
  }

  function createSvgNode(svgMarkup) {
    const template = document.createElement('template');
    template.innerHTML = svgMarkup.trim();
    return template.content.firstChild;
  }

  function getInitials(name = '') {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'PF';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function formatCategoryLabel(key) {
    const map = {
      frontend: 'Frontend',
      backend: 'Backend',
      database: 'Database',
      toolsAndLibraries: 'Tools & Libraries',
      additional: 'Additional',
    };
    return map[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
  }

  function getSkillIcon(skillName = '', category = '') {
    const lower = skillName.toLowerCase();
    if (lower.includes('html')) return ICONS.code;
    if (lower.includes('css') && !lower.includes('tailwind')) return ICONS.palette;
    if (lower.includes('tailwind')) return ICONS.wind;
    if (lower.includes('javascript')) return ICONS.zap;
    if (lower.includes('react router')) return ICONS.route;
    if (lower.includes('react')) return ICONS.atom;
    if (lower.includes('next.js') || lower.includes('nextjs')) return ICONS.layout;
    if (lower.includes('node')) return ICONS.server;
    if (lower.includes('express')) return ICONS.layers;
    if (lower.includes('rest') || lower.includes('api')) return ICONS.network;
    if (lower.includes('mongo') || lower.includes('sql') || lower.includes('database')) return ICONS.database;
    if (lower.includes('axios')) return ICONS.arrowsLR;
    if (lower.includes('stripe')) return ICONS.creditCard;

    const categoryMap = {
      frontend: ICONS.code,
      backend: ICONS.server,
      database: ICONS.database,
      toolsAndLibraries: ICONS.wrench,
      additional: ICONS.sparkles,
    };
    return categoryMap[category] || ICONS.layers;
  }

  function getProjectIcon(project = {}) {
    const text = `${project.name || ''} ${project.type || ''}`.toLowerCase();
    if (text.includes('food') || text.includes('restaurant') || text.includes('order')) {
      return ICONS.utensils;
    }
    if (text.includes('commerce') || text.includes('shop') || text.includes('store')) {
      return ICONS.shoppingBag;
    }
    if (text.includes('ai') || text.includes('chat') || text.includes('assistant')) {
      return ICONS.sparkles;
    }
    return ICONS.folderCode;
  }

  function getShortDescription(text = '', maxLen = 155) {
    const clean = String(text).trim();
    if (clean.length <= maxLen) return clean;
    const firstSentence = clean.match(/^[^.!?]+[.!?]/);
    if (firstSentence && firstSentence[0].length <= maxLen + 20) {
      return firstSentence[0].trim();
    }
    return `${clean.slice(0, maxLen).replace(/\s+\S*$/, '')}...`;
  }

  function getStatusPillClass(status = '') {
    const lower = status.toLowerCase();
    if (lower.includes('complete')) return 'pill pill-success';
    if (lower.includes('deployed')) return 'pill pill-cyan';
    if (lower.includes('progress')) return 'pill pill-cyan';
    if (lower.includes('demo')) return 'pill pill-warning';
    return 'pill pill-muted';
  }

  function normalizeExternalUrl(url) {
    if (typeof url !== 'string') return null;
    const trimmed = url.trim();
    if (!trimmed) return null;
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return null;

    const candidate = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : /^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(\/.*)?$/.test(trimmed)
        ? `https://${trimmed}`
        : null;

    if (!candidate) return null;

    try {
      const parsed = new URL(candidate);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : null;
    } catch {
      return null;
    }
  }

  function normalizeProjectImages(project = {}) {
    if (!Array.isArray(project.images)) return [];
    return project.images
      .map((entry, idx) => {
        const rawSrc = typeof entry === 'string' ? entry : entry && entry.src;
        if (typeof rawSrc !== 'string') return null;
        const trimmed = rawSrc.trim();
        if (!trimmed || /^(javascript|data|vbscript):/i.test(trimmed)) return null;
        const isRelative = /^(\.\/)?[a-zA-Z0-9_/-]+\.(png|jpe?g|webp|gif|svg)$/i.test(trimmed);
        const safeSrc = isRelative ? trimmed : normalizeExternalUrl(trimmed);
        if (!safeSrc) return null;
        const caption =
          typeof entry === 'object' && entry && entry.caption
            ? String(entry.caption).trim()
            : `Screenshot ${idx + 1}`;
        return { src: safeSrc, caption };
      })
      .filter(Boolean);
  }

  function formatTime(date = new Date()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function countSkills(technicalSkills = {}) {
    return Object.values(technicalSkills).reduce(
      (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
      0
    );
  }

  /* ------------------------------------------------------------------------
     Theme Management (Light Mode Default + Dark Mode Toggle)
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    state.theme = next;
    document.documentElement.setAttribute('data-theme', next);

    const meta = $('#theme-color-meta');
    if (meta) {
      meta.setAttribute('content', next === 'dark' ? '#080b12' : '#f8fafc');
    }

    const btn = $('#theme-toggle');
    const label = $('#theme-toggle-label');
    if (btn) {
      btn.setAttribute('aria-pressed', String(next === 'dark'));
      btn.setAttribute('aria-label', next === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    }
    if (label) {
      label.textContent = next === 'dark' ? 'Light' : 'Dark';
    }
  }

  function initTheme() {
    let saved = 'light';
    try {
      const stored = localStorage.getItem(CONFIG.storageKeys.theme);
      if (stored === 'dark' || stored === 'light') saved = stored;
    } catch {
      saved = 'light';
    }
    applyTheme(saved);
  }

  function toggleTheme() {
    const next = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(CONFIG.storageKeys.theme, next);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  /* ------------------------------------------------------------------------
     Pure Vanilla PDF 1.4 CV Generator (Zero Dependencies, Privacy-Safe)
     Excludes personal phone number and home address.
     ------------------------------------------------------------------------ */
  function sanitizePdfText(input = '') {
    return String(input)
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\u2022/g, '-')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapePdfString(str) {
    return str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }

  function wrapPdfText(text, maxChars) {
    const clean = sanitizePdfText(text);
    if (!clean) return [];
    const words = clean.split(' ');
    const lines = [];
    let current = '';

    for (const word of words) {
      if (!current) {
        current = word;
      } else if (`${current} ${word}`.length <= maxChars) {
        current += ` ${word}`;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function buildCvPdfBytes(profile) {
    const PAGE_WIDTH = 612; // US Letter pt
    const PAGE_HEIGHT = 792;
    const MARGIN_X = 48;
    const MARGIN_TOP = 54;
    const MARGIN_BOTTOM = 48;
    const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

    const pages = [];
    let cmds = [];
    let y = PAGE_HEIGHT - MARGIN_TOP;

    const newPage = () => {
      if (cmds.length) pages.push(cmds.join('\n'));
      cmds = [];
      y = PAGE_HEIGHT - MARGIN_TOP;
    };

    const ensureSpace = (needed) => {
      if (y - needed < MARGIN_BOTTOM) newPage();
    };

    const drawText = (text, font, size, colorRgb, x = MARGIN_X, yPos = y) => {
      const safe = escapePdfString(sanitizePdfText(text));
      cmds.push(
        `BT /${font} ${size} Tf ${colorRgb} rg 1 0 0 1 ${x} ${yPos.toFixed(2)} Tm (${safe}) Tj ET`
      );
    };

    const drawRule = (yPos, colorRgb = '0.31 0.27 0.90', width = 1) => {
      cmds.push(
        `q ${colorRgb} RG ${width} w ${MARGIN_X} ${yPos.toFixed(2)} m ${MARGIN_X + CONTENT_WIDTH} ${yPos.toFixed(2)} l S Q`
      );
    };

    const addSectionHeading = (title) => {
      ensureSpace(34);
      y -= 10;
      drawText(title.toUpperCase(), 'F2', 10.5, '0.31 0.27 0.90');
      y -= 6;
      drawRule(y, '0.82 0.85 0.91', 0.8);
      y -= 14;
    };

    const addWrappedParagraph = (text, font = 'F1', size = 10, color = '0.18 0.23 0.30', lineH = 14.5, indent = 0) => {
      const maxChars = Math.floor((CONTENT_WIDTH - indent) / (size * 0.52));
      const lines = wrapPdfText(text, maxChars);
      lines.forEach((line) => {
        ensureSpace(lineH);
        drawText(line, font, size, color, MARGIN_X + indent, y);
        y -= lineH;
      });
    };

    const addBullet = (text) => {
      const maxChars = Math.floor((CONTENT_WIDTH - 14) / (9.8 * 0.52));
      const lines = wrapPdfText(text, maxChars);
      lines.forEach((line, idx) => {
        ensureSpace(13.5);
        if (idx === 0) drawText('-', 'F2', 10, '0.03 0.57 0.70', MARGIN_X + 2, y);
        drawText(line, 'F1', 9.8, '0.20 0.25 0.33', MARGIN_X + 14, y);
        y -= 13.5;
      });
    };

    // Accent bar at top
    cmds.push(`q 0.31 0.27 0.90 rg 0 ${PAGE_HEIGHT - 8} ${PAGE_WIDTH} 8 re f Q`);

    // Header
    drawText(profile.name || 'Portfolio CV', 'F2', 22, '0.06 0.09 0.16');
    y -= 20;

    if (profile.headline) {
      addWrappedParagraph(profile.headline, 'F2', 10.5, '0.03 0.57 0.70', 14.5);
      y -= 2;
    }

    // Privacy-safe contact line (NO phone number, NO home address)
    const contact = profile.contact || {};
    const contactParts = [
      profile.location || null,
      contact.email || null,
      normalizeExternalUrl(contact.linkedin),
      normalizeExternalUrl(contact.github),
    ].filter(Boolean);
    if (contactParts.length) {
      addWrappedParagraph(contactParts.join('  |  '), 'F1', 9, '0.39 0.45 0.55', 13);
    }

    y -= 6;
    drawRule(y, '0.31 0.27 0.90', 1.4);
    y -= 12;

    // Summary & Career Goal
    if (profile.professionalSummary) {
      addSectionHeading('Professional Summary');
      addWrappedParagraph(profile.professionalSummary);
      y -= 4;
    }

    if (profile.careerGoal) {
      addSectionHeading('Career Objective');
      addWrappedParagraph(profile.careerGoal);
      y -= 4;
    }

    // Education
    if (Array.isArray(profile.education) && profile.education.length) {
      addSectionHeading('Education');
      profile.education.forEach((edu) => {
        ensureSpace(32);
        const titleLine = edu.institution ? `${edu.qualification} - ${edu.institution}` : edu.qualification;
        drawText(titleLine, 'F2', 10.2, '0.06 0.09 0.16');
        y -= 13.5;
        const meta = [
          edu.status,
          edu.currentSemester ? `Semester ${edu.currentSemester}` : null,
          edu.cgpa !== undefined && edu.cgpa !== null ? `CGPA: ${edu.cgpa}` : null,
          edu.completionYear ? `Completed: ${edu.completionYear}` : null,
          edu.marks ? `Marks: ${edu.marks}` : null,
        ].filter(Boolean);
        if (meta.length) {
          addWrappedParagraph(meta.join('  |  '), 'F1', 9.3, '0.39 0.45 0.55', 13);
        }
        y -= 5;
      });
    }

    // Training
    if (Array.isArray(profile.training) && profile.training.length) {
      addSectionHeading('Training & Courses');
      profile.training.forEach((t) => {
        ensureSpace(26);
        const meta = [t.duration, t.status].filter(Boolean).join(', ');
        drawText(`${t.name}${meta ? ` (${meta})` : ''}`, 'F2', 10.2, '0.06 0.09 0.16');
        y -= 13.5;
        if (t.description) addWrappedParagraph(t.description, 'F1', 9.5, '0.20 0.25 0.33', 13.5);
        y -= 5;
      });
    }

    // Technical Skills
    if (profile.technicalSkills && typeof profile.technicalSkills === 'object') {
      addSectionHeading('Technical Skills');
      Object.entries(profile.technicalSkills).forEach(([cat, items]) => {
        if (Array.isArray(items) && items.length) {
          addBullet(`${formatCategoryLabel(cat)}: ${items.join(', ')}`);
        }
      });
      y -= 4;
    }

    // Projects
    if (Array.isArray(profile.projects) && profile.projects.length) {
      addSectionHeading('Projects');
      profile.projects.forEach((proj) => {
        ensureSpace(44);
        drawText(`${proj.name}${proj.type ? ` (${proj.type})` : ''}`, 'F2', 10.4, '0.06 0.09 0.16');
        y -= 13.5;
        if (proj.description) addWrappedParagraph(proj.description, 'F1', 9.5, '0.20 0.25 0.33', 13.5);
        const stack = [...(proj.frontend || []), ...(proj.backend || []), ...(proj.database || [])];
        if (stack.length) addWrappedParagraph(`Tech Stack: ${stack.join(', ')}`, 'F2', 9.2, '0.03 0.57 0.70', 13);
        if (Array.isArray(proj.features)) {
          proj.features.forEach((f) => addBullet(f));
        }
        if (proj.projectStatus) addWrappedParagraph(`Status: ${proj.projectStatus}`, 'F1', 8.9, '0.39 0.45 0.55', 12.5);
        y -= 6;
      });
    }

    // Strengths, Interests, Hobbies, Languages
    if (Array.isArray(profile.strengths) && profile.strengths.length) {
      addSectionHeading('Strengths');
      addWrappedParagraph(profile.strengths.join('  |  '), 'F1', 9.6, '0.20 0.25 0.33', 14);
      y -= 3;
    }

    if (Array.isArray(profile.interests) && profile.interests.length) {
      addSectionHeading('Interests');
      addWrappedParagraph(profile.interests.join('  |  '), 'F1', 9.6, '0.20 0.25 0.33', 14);
      y -= 3;
    }

    if (Array.isArray(profile.hobbies) && profile.hobbies.length) {
      addSectionHeading('Hobbies');
      addWrappedParagraph(profile.hobbies.join('  |  '), 'F1', 9.6, '0.20 0.25 0.33', 14);
      y -= 3;
    }

    if (Array.isArray(profile.languages) && profile.languages.length) {
      addSectionHeading('Languages');
      addWrappedParagraph(profile.languages.join('  |  '), 'F1', 9.6, '0.20 0.25 0.33', 14);
    }

    // Footer note
    ensureSpace(22);
    y = Math.max(26, y - 10);
    drawText('Generated from verified portfolio profile data. Personal phone number omitted for privacy.', 'F1', 8, '0.50 0.55 0.65', MARGIN_X, 24);

    if (cmds.length) pages.push(cmds.join('\n'));

    // Assemble PDF objects with exact byte offsets
    const objects = [];
    const pageObjNums = [];
    const nextObj = (body) => {
      objects.push(body);
      return objects.length;
    };

    const catalogNum = nextObj(''); // placeholder 1
    const pagesNum = nextObj('');   // placeholder 2
    const fontRegularNum = nextObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    const fontBoldNum = nextObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

    pages.forEach((stream) => {
      const contentNum = nextObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      const pageNum = nextObj(
        `<< /Type /Page /Parent ${pagesNum} 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 ${fontRegularNum} 0 R /F2 ${fontBoldNum} 0 R >> >> /Contents ${contentNum} 0 R >>`
      );
      pageObjNums.push(pageNum);
    });

    objects[catalogNum - 1] = `<< /Type /Catalog /Pages ${pagesNum} 0 R >>`;
    objects[pagesNum - 1] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>`;

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach((obj, idx) => {
      offsets.push(pdf.length);
      pdf += `${idx + 1} 0 obj\n${obj}\nendobj\n`;
    });

    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogNum} 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    return new Uint8Array(Array.from(pdf, (ch) => ch.charCodeAt(0)));
  }

  function downloadCv() {
    const status = $('#cv-status');
    if (!state.profile) {
      status.textContent = 'Profile data is not loaded yet. Please try again.';
      status.hidden = false;
      return;
    }

    try {
      const pdfBytes = buildCvPdfBytes(state.profile);
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const safeName = (state.profile.name || 'Portfolio').trim().replace(/[^a-zA-Z0-9]+/g, '-');
      const fileName = `${safeName}-CV.pdf`;

      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1500);
      status.textContent = `Downloaded ${fileName} (personal phone number excluded for privacy).`;
      status.hidden = false;
    } catch (error) {
      console.error('CV generation failed:', error);
      status.textContent = 'Unable to generate CV right now. Please try again.';
      status.hidden = false;
    }
  }

  /* ------------------------------------------------------------------------
     1. Profile Loader
     ------------------------------------------------------------------------ */
  async function loadProfile() {
    const errorBanner = $('#data-error');
    const errorMsg = $('#data-error-message');

    try {
      const response = await fetch(CONFIG.profileUrl, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} while loading ${CONFIG.profileUrl}`);
      }
      const data = await response.json();
      if (!data || typeof data !== 'object' || !data.name) {
        throw new Error('Invalid profile.json structure.');
      }

      state.profile = data;
      errorBanner.hidden = true;
      renderAll(data);
      state.knowledgeBase = buildKnowledgeBase(data);
      initializeChatWelcome();
    } catch (error) {
      console.error('Profile load error:', error);
      errorMsg.textContent = `Could not load data/profile.json (${error.message}). Serve this folder with a local HTTP server (e.g., Live Server or python -m http.server) and retry.`;
      errorBanner.hidden = false;
      $('#hero-title').textContent = 'Profile Data Unavailable';
      $('#hero-location-text').textContent = 'Waiting for data/profile.json';
    }
  }

  /* ------------------------------------------------------------------------
     2. UI Renderers
     ------------------------------------------------------------------------ */
  function renderAll(profile) {
    document.title = `${profile.name} | Portfolio`;

    renderHeaderAndFooter(profile);
    renderHero(profile);
    renderAbout(profile);
    renderSkillFilters(profile);
    renderSkills(profile);
    renderExperienceFilters(profile);
    renderExperience(profile);
    renderProjects(profile);
    renderServices(profile);
    renderFaq(profile);
    renderContact(profile);
    renderChatPrompts(profile);
    observeReveals();
  }

  function renderHeaderAndFooter(profile) {
    $('#brand-initials').textContent = getInitials(profile.name);
    $('#brand-name').textContent = profile.name;
    $('#footer-name').textContent = profile.name;
    $('#footer-meta').textContent = profile.location ? `${profile.location} • Full-Stack Developer` : 'Developer Portfolio';
    $('#footer-copy').textContent = `© ${new Date().getFullYear()} ${profile.name}. Data loaded from profile.json.`;
    $('#chat-title').textContent = `Ask AI — ${profile.name}`;
    $('#chat-input').placeholder = `Ask about ${profile.name}'s skills, education, project...`;
    $('#chat-input-label').textContent = `Ask a question about ${profile.name}`;
  }

  function renderHero(profile) {
    $('#hero-title').textContent = profile.name;
    $('#hero-location-text').textContent = profile.location || 'Location not listed';

    const statusText = $('#hero-status-text');
    if (profile.careerGoal && profile.careerGoal.toLowerCase().includes('internship')) {
      statusText.textContent = 'Open to Web Development Internship';
    } else {
      statusText.textContent = 'Developer Portfolio';
    }

    const rolesEl = $('#hero-roles');
    rolesEl.innerHTML = '';
    const roles = (profile.headline || '')
      .split('|')
      .map((part) => part.trim())
      .filter(Boolean);
    roles.forEach((role, index) => {
      rolesEl.appendChild(createEl('span', 'hero-role', role));
      if (index < roles.length - 1) {
        const sep = createEl('span', 'hero-role-sep', '•');
        sep.setAttribute('aria-hidden', 'true');
        rolesEl.appendChild(sep);
      }
    });

    $('#hero-lead').textContent = profile.careerGoal || profile.professionalSummary || '';

    const snapshot = $('#hero-snapshot');
    snapshot.innerHTML = '';
    const primaryEdu = Array.isArray(profile.education) ? profile.education[0] : null;
    const activeTraining = Array.isArray(profile.training)
      ? profile.training.find((t) => (t.status || '').toLowerCase().includes('progress'))
      : null;

    const rows = [
      { key: 'name', value: profile.name },
      { key: 'location', value: profile.location || 'Not listed' },
    ];

    if (primaryEdu) {
      const eduText = primaryEdu.currentSemester
        ? `${primaryEdu.qualification} (Sem ${primaryEdu.currentSemester})`
        : primaryEdu.qualification;
      rows.push({ key: 'education', value: eduText });
      if (primaryEdu.cgpa !== undefined && primaryEdu.cgpa !== null) {
        rows.push({ key: 'cgpa', value: String(primaryEdu.cgpa) });
      }
    }

    if (activeTraining) {
      rows.push({ key: 'current_training', value: activeTraining.name });
    }

    const totalSkills = countSkills(profile.technicalSkills);
    if (totalSkills > 0) {
      rows.push({ key: 'listed_skills', value: `${totalSkills} technologies` });
    }

    if (Array.isArray(profile.languages) && profile.languages.length) {
      rows.push({ key: 'languages', value: profile.languages.join(', ') });
    }

    rows.forEach(({ key, value }) => {
      const row = createEl('div', 'snapshot-row');
      row.appendChild(createEl('span', 'snapshot-key', key));
      row.appendChild(createEl('span', 'snapshot-value', value));
      snapshot.appendChild(row);
    });
  }

  function renderAbout(profile) {
    $('#about-summary').textContent = profile.professionalSummary || 'No summary provided in profile.json.';

    const strengthsList = $('#strengths-list');
    strengthsList.innerHTML = '';
    (profile.strengths || []).forEach((item) => {
      strengthsList.appendChild(createEl('li', 'tag', item));
    });

    const interestsList = $('#interests-list');
    interestsList.innerHTML = '';
    (profile.interests || []).forEach((item) => {
      interestsList.appendChild(createEl('li', 'tag', item));
    });

    const hobbiesGroup = $('#hobbies-group');
    const hobbiesList = $('#hobbies-list');
    hobbiesList.innerHTML = '';
    const hobbies = Array.isArray(profile.hobbies) ? profile.hobbies : [];
    hobbiesGroup.hidden = hobbies.length === 0;
    hobbies.forEach((item) => {
      hobbiesList.appendChild(createEl('li', 'tag', item));
    });

    const factsEl = $('#about-facts');
    factsEl.innerHTML = '';
    const primaryEdu = Array.isArray(profile.education) ? profile.education[0] : null;
    const projectCount = Array.isArray(profile.projects) ? profile.projects.length : 0;

    const facts = [];
    if (primaryEdu) {
      facts.push({
        icon: ICONS.graduation,
        label: 'Current Degree',
        value: primaryEdu.qualification,
        sub: [
          primaryEdu.institution,
          primaryEdu.currentSemester ? `Semester ${primaryEdu.currentSemester}` : null,
          primaryEdu.status,
        ].filter(Boolean).join(' • '),
      });
      if (primaryEdu.cgpa !== undefined && primaryEdu.cgpa !== null) {
        facts.push({
          icon: ICONS.award,
          label: 'CGPA',
          value: String(primaryEdu.cgpa),
          sub: primaryEdu.institution || 'Academic standing',
        });
      }
    }

    if (profile.location) {
      facts.push({
        icon: ICONS.mapPin,
        label: 'Region',
        value: profile.location,
        sub: 'City & country',
      });
    }

    if (Array.isArray(profile.languages) && profile.languages.length) {
      facts.push({
        icon: ICONS.globe,
        label: 'Languages',
        value: profile.languages.join(' / '),
        sub: `${profile.languages.length} listed languages`,
      });
    }

    facts.push({
      icon: ICONS.code,
      label: 'Documented Skills',
      value: String(countSkills(profile.technicalSkills)),
      sub: `${Object.keys(profile.technicalSkills || {}).length} categories`,
    });

    facts.push({
      icon: ICONS.layers,
      label: 'Listed Projects',
      value: String(projectCount),
      sub: projectCount === 1 ? 'Full-stack demo project' : 'Documented projects',
    });

    facts.forEach((fact) => {
      const card = createEl('div', 'fact-card');
      const head = createEl('div', 'fact-head');
      head.appendChild(createEl('div', 'fact-label', fact.label));
      const iconBox = createEl('span', 'fact-icon');
      iconBox.appendChild(createSvgNode(fact.icon));
      head.appendChild(iconBox);
      card.appendChild(head);
      card.appendChild(createEl('div', 'fact-value', fact.value));
      card.appendChild(createEl('div', 'fact-sub', fact.sub));
      factsEl.appendChild(card);
    });
  }

  function renderSkillFilters(profile) {
    const bar = $('#skill-filters');
    bar.innerHTML = '';
    const categories = Object.keys(profile.technicalSkills || {}).filter(
      (k) => Array.isArray(profile.technicalSkills[k]) && profile.technicalSkills[k].length > 0
    );

    const tabs = [{ key: 'all', label: `All (${countSkills(profile.technicalSkills)})` }];
    categories.forEach((key) => {
      tabs.push({
        key,
        label: `${formatCategoryLabel(key)} (${profile.technicalSkills[key].length})`,
      });
    });

    tabs.forEach((tab) => {
      const btn = createEl('button', 'filter-btn', tab.label);
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(state.skillCategory === tab.key));
      btn.addEventListener('click', () => {
        state.skillCategory = tab.key;
        $$('.filter-btn', bar).forEach((el) => el.setAttribute('aria-selected', 'false'));
        btn.setAttribute('aria-selected', 'true');
        renderSkills(profile);
      });
      bar.appendChild(btn);
    });
  }

  function renderSkills(profile) {
    const grid = $('#skills-grid');
    grid.innerHTML = '';
    const tech = profile.technicalSkills || {};

    Object.entries(tech).forEach(([category, items]) => {
      if (!Array.isArray(items)) return;
      if (state.skillCategory !== 'all' && state.skillCategory !== category) return;

      items.forEach((skillName) => {
        const card = createEl('article', 'skill-card');
        const top = createEl('div', 'skill-card-top');

        const iconWrap = createEl('div', `skill-icon cat-${category}`);
        iconWrap.appendChild(createSvgNode(getSkillIcon(skillName, category)));

        const catBadge = createEl('span', 'skill-category', formatCategoryLabel(category));
        top.appendChild(iconWrap);
        top.appendChild(catBadge);

        card.appendChild(top);
        card.appendChild(createEl('h3', 'skill-name', skillName));

        const lower = skillName.toLowerCase();
        if (lower.includes('basic familiarity')) {
          card.appendChild(createEl('p', 'skill-note', 'Listed as basic familiarity'));
        } else if (lower.includes('test-mode')) {
          card.appendChild(createEl('p', 'skill-note', 'Used in demo payment integration'));
        } else {
          card.appendChild(createEl('p', 'skill-note', `${formatCategoryLabel(category)} technology`));
        }

        grid.appendChild(card);
      });
    });
  }

  function getJourneyEntries(profile) {
    const entries = [];

    if (Array.isArray(profile.experience)) {
      profile.experience.forEach((exp) => {
        entries.push({
          kind: 'work',
          typeLabel: 'Experience',
          title: exp.role || exp.title || 'Role',
          org: exp.company || exp.organization || '',
          status: exp.status || exp.period || '',
          description: exp.description || '',
          meta: [exp.location, exp.period, exp.duration].filter(Boolean),
        });
      });
    }

    if (Array.isArray(profile.training)) {
      profile.training.forEach((item) => {
        entries.push({
          kind: 'training',
          typeLabel: 'Training',
          title: item.name,
          org: item.provider || '',
          status: item.status || '',
          description: item.description || '',
          meta: [item.duration ? `Duration: ${item.duration}` : null].filter(Boolean),
        });
      });
    }

    if (Array.isArray(profile.education)) {
      profile.education.forEach((edu) => {
        const meta = [];
        if (edu.currentSemester) meta.push(`Semester ${edu.currentSemester}`);
        if (edu.cgpa !== undefined && edu.cgpa !== null) meta.push(`CGPA: ${edu.cgpa}`);
        if (edu.completionYear) meta.push(`Completed: ${edu.completionYear}`);
        if (edu.marks) meta.push(`Marks: ${edu.marks}`);

        entries.push({
          kind: 'education',
          typeLabel: 'Education',
          title: edu.qualification,
          org: edu.institution || '',
          status: edu.status || '',
          description: '',
          meta,
        });
      });
    }

    return entries;
  }

  function renderExperienceFilters(profile) {
    const bar = $('#experience-filters');
    bar.innerHTML = '';
    const entries = getJourneyEntries(profile);
    const hasWork = entries.some((e) => e.kind === 'work');

    $('#experience-eyebrow-text').textContent = hasWork ? 'Experience & Education' : 'Education & Training';
    $('#experience-subtitle').textContent = hasWork
      ? 'Work experience, hands-on training, and academic background from profile.json.'
      : 'No formal work history is listed in profile.json yet — displaying verified training and education timeline.';

    const tabs = [{ key: 'all', label: `All (${entries.length})` }];
    if (hasWork) {
      tabs.push({ key: 'work', label: `Work (${entries.filter((e) => e.kind === 'work').length})` });
    }
    const trainingCount = entries.filter((e) => e.kind === 'training').length;
    const educationCount = entries.filter((e) => e.kind === 'education').length;
    if (trainingCount) tabs.push({ key: 'training', label: `Training (${trainingCount})` });
    if (educationCount) tabs.push({ key: 'education', label: `Education (${educationCount})` });

    tabs.forEach((tab) => {
      const btn = createEl('button', 'filter-btn', tab.label);
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(state.experienceFilter === tab.key));
      btn.addEventListener('click', () => {
        state.experienceFilter = tab.key;
        $$('.filter-btn', bar).forEach((el) => el.setAttribute('aria-selected', 'false'));
        btn.setAttribute('aria-selected', 'true');
        renderExperience(profile);
      });
      bar.appendChild(btn);
    });
  }

  function renderExperience(profile) {
    const container = $('#experience-timeline');
    container.innerHTML = '';
    const entries = getJourneyEntries(profile).filter(
      (entry) => state.experienceFilter === 'all' || entry.kind === state.experienceFilter
    );

    entries.forEach((entry) => {
      const item = createEl('article', 'timeline-item card');
      item.appendChild(createEl('span', `timeline-node is-${entry.kind}`));

      const top = createEl('div', 'timeline-top');
      const badges = createEl('div', 'timeline-badges');
      badges.appendChild(
        createEl(
          'span',
          entry.kind === 'training' ? 'pill pill-cyan' : entry.kind === 'work' ? 'pill pill-success' : 'pill pill-accent',
          entry.typeLabel
        )
      );
      if (entry.status) {
        badges.appendChild(createEl('span', getStatusPillClass(entry.status), entry.status));
      }
      top.appendChild(badges);
      item.appendChild(top);

      item.appendChild(createEl('h3', 'timeline-title', entry.title));
      if (entry.org) {
        item.appendChild(createEl('p', 'timeline-org', entry.org));
      }
      if (entry.description) {
        item.appendChild(createEl('p', 'timeline-desc', entry.description));
      }
      if (entry.meta.length) {
        const metaList = createEl('ul', 'timeline-meta');
        entry.meta.forEach((m) => metaList.appendChild(createEl('li', '', m)));
        item.appendChild(metaList);
      }

      container.appendChild(item);
    });
  }

  function createLivePreview(project, liveUrl, isModal = false) {
    const shell = createEl('div', 'live-preview-shell');

    // Browser chrome header
    const bar = createEl('div', 'live-preview-bar');
    const dots = createEl('div', 'mockup-dots');
    dots.setAttribute('aria-hidden', 'true');
    dots.appendChild(createEl('span'));
    dots.appendChild(createEl('span'));
    dots.appendChild(createEl('span'));
    bar.appendChild(dots);

    const urlDisplay = createEl('span', 'live-preview-url', liveUrl);
    urlDisplay.title = liveUrl;
    bar.appendChild(urlDisplay);

    const actions = createEl('div', 'live-preview-actions');
    const reloadBtn = createEl('button', 'live-preview-icon-btn');
    reloadBtn.type = 'button';
    reloadBtn.title = 'Reload live preview';
    reloadBtn.setAttribute('aria-label', `Reload live preview of ${project.name}`);
    reloadBtn.appendChild(createSvgNode(ICONS.refresh));

    const openLink = createEl('a', 'live-preview-icon-btn');
    openLink.href = liveUrl;
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.title = 'Visit Live Website';
    openLink.setAttribute('aria-label', `Visit live website for ${project.name} in a new tab`);
    openLink.appendChild(createSvgNode(ICONS.external));

    actions.appendChild(reloadBtn);
    actions.appendChild(openLink);
    bar.appendChild(actions);
    shell.appendChild(bar);

    // Stage containing iframe, loading state, and graceful fallback
    const stage = createEl('div', `live-preview-stage${isModal ? ' is-modal' : ''}`);

    const iframe = document.createElement('iframe');
    iframe.className = 'live-preview-iframe';
    iframe.src = liveUrl;
    iframe.title = `Live preview of ${project.name}`;
    iframe.loading = isModal ? 'eager' : 'lazy';
    iframe.setAttribute('allow', 'fullscreen');
    iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');

    const loading = createEl('div', 'live-preview-loading');
    loading.appendChild(createEl('div', 'live-preview-spinner'));
    loading.appendChild(createEl('span', '', 'Loading live preview...'));

    const fallback = createEl('div', 'live-preview-fallback');
    fallback.hidden = true;
    const fbIcon = createEl('div', 'live-preview-fallback-icon');
    fbIcon.appendChild(createSvgNode(ICONS.globe));
    fallback.appendChild(fbIcon);
    fallback.appendChild(createEl('h4', '', 'Live Preview Unavailable'));
    fallback.appendChild(
      createEl(
        'p',
        '',
        'Your browser or the destination host may be blocking embedded previews. Open the live website directly in a new tab.'
      )
    );
    const fbLink = createEl('a', 'btn btn-primary btn-sm', 'Visit Live Website');
    fbLink.href = liveUrl;
    fbLink.target = '_blank';
    fbLink.rel = 'noopener noreferrer';
    fbLink.appendChild(createSvgNode(ICONS.external));
    fallback.appendChild(fbLink);

    let fallbackTimer = null;
    let frameLoaded = false;

    const showFallback = () => {
      loading.hidden = true;
      iframe.hidden = true;
      fallback.hidden = false;
    };

    const showIframe = () => {
      loading.hidden = true;
      fallback.hidden = true;
      iframe.hidden = false;
    };

    const startTimeoutCheck = () => {
      if (fallbackTimer) clearTimeout(fallbackTimer);
      frameLoaded = false;
      loading.hidden = false;
      fallback.hidden = true;
      iframe.hidden = false;
      fallbackTimer = setTimeout(() => {
        if (!frameLoaded) {
          loading.hidden = true;
        }
      }, 6500);
    };

    iframe.addEventListener('load', () => {
      frameLoaded = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      showIframe();
    });

    iframe.addEventListener('error', () => {
      if (fallbackTimer) clearTimeout(fallbackTimer);
      showFallback();
    });

    startTimeoutCheck();

    reloadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      startTimeoutCheck();
      iframe.src = liveUrl;
    });

    stage.appendChild(iframe);
    stage.appendChild(loading);
    stage.appendChild(fallback);
    shell.appendChild(stage);

    // Helpful footer with manual fallback toggle
    const footer = createEl('div', 'live-preview-footer');
    footer.appendChild(createEl('span', '', 'Interactive preview • Scroll inside to explore'));
    const toggleBtn = createEl('button', 'live-preview-fallback-toggle', 'Not loading?');
    toggleBtn.type = 'button';
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (fallback.hidden) {
        showFallback();
        toggleBtn.textContent = 'Retry preview';
      } else {
        startTimeoutCheck();
        iframe.src = liveUrl;
        toggleBtn.textContent = 'Not loading?';
      }
    });
    footer.appendChild(toggleBtn);
    shell.appendChild(footer);

    return shell;
  }

  function renderProjects(profile) {
    const grid = $('#projects-grid');
    grid.innerHTML = '';
    const projects = Array.isArray(profile.projects) ? profile.projects : [];

    if (!projects.length) {
      grid.appendChild(createEl('p', 'section-subtitle', 'No projects are currently listed in profile.json.'));
      return;
    }

    projects.forEach((project, idx) => {
      const projectImages = normalizeProjectImages(project);
      const liveUrl = normalizeExternalUrl(project.liveUrl);
      const repoUrl = normalizeExternalUrl(project.repositoryUrl);
      const hasLivePreview = Boolean(liveUrl && projectImages.length === 0);
      const isReversed = projects.length > 1 && idx % 2 === 1;

      const cardClasses = ['project-card', 'reveal', 'is-featured'];
      if (hasLivePreview) cardClasses.push('is-live-demo');
      if (isReversed) cardClasses.push('is-reversed');
      const card = createEl('article', cardClasses.join(' '));

      const preview = createEl('div', 'project-preview');

      // Project emblem with dedicated icon and short status pill
      const emblem = createEl('div', 'project-emblem');
      const iconBadge = createEl('div', `project-icon-badge${hasLivePreview ? ' is-live' : ''}`);
      iconBadge.appendChild(createSvgNode(getProjectIcon(project)));
      emblem.appendChild(iconBadge);
      if (project.projectStatus) {
        const shortStatus = project.projectStatus.split(';')[0].trim();
        emblem.appendChild(createEl('span', getStatusPillClass(project.projectStatus), shortStatus));
      }
      preview.appendChild(emblem);

      // Preview area: screenshots thumbnail > live iframe preview > fallback architecture window
      if (projectImages.length > 0) {
        const thumbBtn = createEl('button', 'project-thumb-btn');
        thumbBtn.type = 'button';
        thumbBtn.setAttribute(
          'aria-label',
          `Open ${project.name} gallery (${projectImages.length} screenshots)`
        );

        const img = document.createElement('img');
        img.className = 'project-thumb-img';
        img.src = projectImages[0].src;
        img.alt = `${project.name} — ${projectImages[0].caption}`;
        img.loading = 'lazy';
        thumbBtn.appendChild(img);

        const overlay = createEl('div', 'project-thumb-overlay');
        const counter = createEl('span', 'project-count-badge');
        counter.appendChild(createSvgNode(ICONS.images));
        counter.appendChild(document.createTextNode(`1 / ${projectImages.length}`));
        overlay.appendChild(counter);

        const cta = createEl('span', 'project-thumb-cta');
        cta.appendChild(document.createTextNode(`View all ${projectImages.length}`));
        cta.appendChild(createSvgNode(ICONS.arrowRight));
        overlay.appendChild(cta);

        thumbBtn.appendChild(overlay);
        thumbBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openProjectModal(project);
        });
        preview.appendChild(thumbBtn);
      } else if (hasLivePreview) {
        preview.appendChild(createLivePreview(project, liveUrl, false));
      } else {
        const win = createEl('div', 'mockup-window');
        const bar = createEl('div', 'mockup-bar');
        const dots = createEl('div', 'mockup-dots');
        dots.appendChild(createEl('span'));
        dots.appendChild(createEl('span'));
        dots.appendChild(createEl('span'));
        bar.appendChild(dots);
        bar.appendChild(createEl('span', 'mockup-url', project.type || 'project-overview'));
        win.appendChild(bar);

        const mockupBody = createEl('div', 'mockup-body');
        const lines = createEl('div', 'mockup-bar-lines');
        lines.appendChild(createEl('div', 'mockup-line accent'));
        lines.appendChild(createEl('div', 'mockup-line'));
        lines.appendChild(createEl('div', 'mockup-line short'));
        mockupBody.appendChild(lines);

        win.appendChild(mockupBody);
        preview.appendChild(win);
      }

      // Clicking card body opens full details (ignores inner controls & live iframe shell)
      card.addEventListener('click', (e) => {
        if (e.target.closest('button, a, .live-preview-shell, iframe')) return;
        openProjectModal(project);
      });

      const combinedTech = [
        ...(project.frontend || []),
        ...(project.backend || []),
        ...(project.database || []),
      ];
      if (combinedTech.length) {
        const previewTags = createEl('ul', 'tag-list');
        combinedTech.forEach((tech) => {
          previewTags.appendChild(createEl('li', 'tag tag-mono', tech));
        });
        preview.appendChild(previewTags);
      }

      // Content side with title, status, description, features, and dynamic actions
      const body = createEl('div', 'project-body');
      const metaTop = createEl('div', 'project-meta-top');
      if (project.type) metaTop.appendChild(createEl('span', 'pill pill-accent', project.type));
      if (project.projectStatus) {
        metaTop.appendChild(createEl('span', getStatusPillClass(project.projectStatus), project.projectStatus));
      }
      body.appendChild(metaTop);

      const titleRow = createEl('div', 'project-title-row');
      titleRow.appendChild(createEl('h3', 'project-title', project.name));
      body.appendChild(titleRow);

      if (project.description) {
        body.appendChild(createEl('p', 'project-desc', getShortDescription(project.description)));
      }

      if (Array.isArray(project.features) && project.features.length) {
        const featureWrap = createEl('div');
        featureWrap.appendChild(createEl('h4', 'mini-heading', 'Key Features'));
        const list = createEl('ul', 'project-features');
        project.features.forEach((feat) => list.appendChild(createEl('li', '', feat)));
        featureWrap.appendChild(list);
        body.appendChild(featureWrap);
      }

      const actions = createEl('div', 'project-actions');
      const detailsBtn = createEl('button', 'btn btn-primary btn-sm');
      detailsBtn.type = 'button';
      detailsBtn.appendChild(createSvgNode(ICONS.eye));
      detailsBtn.appendChild(document.createTextNode('View Details'));
      detailsBtn.addEventListener('click', () => openProjectModal(project));
      actions.appendChild(detailsBtn);

      if (liveUrl) {
        const liveLink = createEl('a', 'btn btn-accent btn-sm');
        liveLink.href = liveUrl;
        liveLink.target = '_blank';
        liveLink.rel = 'noopener noreferrer';
        liveLink.appendChild(createSvgNode(ICONS.external));
        liveLink.appendChild(document.createTextNode('Visit Live Website'));
        actions.appendChild(liveLink);
      }

      if (repoUrl) {
        const repoLink = createEl('a', 'btn btn-outline btn-sm');
        repoLink.href = repoUrl;
        repoLink.target = '_blank';
        repoLink.rel = 'noopener noreferrer';
        repoLink.appendChild(createSvgNode(ICONS.github));
        repoLink.appendChild(document.createTextNode('GitHub Repository'));
        actions.appendChild(repoLink);
      }

      const askBtn = createEl('button', 'btn btn-outline btn-sm');
      askBtn.type = 'button';
      askBtn.appendChild(createSvgNode(ICONS.messageCircle));
      askBtn.appendChild(document.createTextNode('Ask AI'));
      askBtn.addEventListener('click', () => openChatWithPrompt(`Tell me about the ${project.name} project.`));
      actions.appendChild(askBtn);

      body.appendChild(actions);

      if (!liveUrl && !repoUrl) {
        body.appendChild(createEl('p', 'project-note', 'Live demo and repository links are not yet provided in profile.json.'));
      }

      card.appendChild(preview);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function renderServices(profile) {
    const grid = $('#services-grid');
    grid.innerHTML = '';

    let items = [];
    if (Array.isArray(profile.services) && profile.services.length) {
      $('#services-eyebrow-text').textContent = 'Services';
      $('#services-subtitle').textContent = 'Services listed in profile.json.';
      items = profile.services.map((svc) => ({
        title: svc.title || svc.name,
        description: svc.description || '',
        tags: svc.tags || [],
        icon: ICONS.layers,
        prompt: `Tell me more about ${svc.title || svc.name}.`,
      }));
    } else {
      $('#services-eyebrow-text').textContent = 'Capabilities';
      $('#services-subtitle').textContent =
        'No commercial services list is defined in profile.json — below are focus areas derived directly from listed skills, training, and internship goal.';

      const tech = profile.technicalSkills || {};
      const activeTraining = Array.isArray(profile.training)
        ? profile.training.find((t) => (t.status || '').toLowerCase().includes('progress'))
        : null;

      if (Array.isArray(tech.frontend) && tech.frontend.length) {
        items.push({
          title: 'Frontend Interface Development',
          description: `Building responsive web interfaces using ${tech.frontend.join(', ')}${Array.isArray(tech.toolsAndLibraries) && tech.toolsAndLibraries.length ? `, along with ${tech.toolsAndLibraries.join(' and ')}` : ''}.`,
          tags: tech.frontend.slice(0, 4),
          icon: ICONS.code,
          prompt: 'What frontend skills do you have?',
        });
      }

      if (Array.isArray(tech.backend) && tech.backend.length) {
        items.push({
          title: 'Backend & REST API Development',
          description: `Developing server-side routes and APIs using ${tech.backend.join(', ')}${Array.isArray(tech.database) && tech.database.length ? ` connected to ${tech.database.join(', ')}` : ''}.`,
          tags: [...tech.backend, ...(tech.database || [])].slice(0, 4),
          icon: ICONS.server,
          prompt: 'What backend and database skills are listed?',
        });
      }

      if (Array.isArray(profile.projects) && profile.projects.length) {
        items.push({
          title: 'Full-Stack MERN Applications',
          description: `Hands-on experience from the ${profile.projects[0].name} covering product browsing, backend routes, data management, and Stripe test-mode payment flow.`,
          tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB'],
          icon: ICONS.layers,
          prompt: 'Tell me about your full-stack MERN experience.',
        });
      }

      if (activeTraining) {
        items.push({
          title: 'AI-Powered Web Development (Learning)',
          description: activeTraining.description || `Currently exploring AI-powered web applications through ${activeTraining.name}.`,
          tags: [activeTraining.name, activeTraining.status].filter(Boolean),
          icon: ICONS.sparkles,
          prompt: `Tell me about the ${activeTraining.name} training.`,
        });
      }
    }

    items.forEach((item) => {
      const card = createEl('article', 'service-card card reveal');
      const iconBox = createEl('div', 'service-icon');
      iconBox.appendChild(createSvgNode(item.icon));
      card.appendChild(iconBox);
      card.appendChild(createEl('h3', 'service-title', item.title));
      card.appendChild(createEl('p', 'service-desc', item.description));

      if (item.tags.length) {
        const tagList = createEl('ul', 'tag-list');
        item.tags.forEach((t) => tagList.appendChild(createEl('li', 'tag tag-mono', t)));
        card.appendChild(tagList);
      }

      const actionBtn = createEl('button', 'service-action', 'Ask AI');
      actionBtn.type = 'button';
      actionBtn.appendChild(createSvgNode(ICONS.arrowRight));
      actionBtn.addEventListener('click', () => openChatWithPrompt(item.prompt));
      card.appendChild(actionBtn);

      grid.appendChild(card);
    });
  }

  function renderFaq(profile) {
    const list = $('#faq-list');
    list.innerHTML = '';

    const primaryEdu = Array.isArray(profile.education) ? profile.education[0] : null;
    const activeTraining = Array.isArray(profile.training)
      ? profile.training.find((t) => (t.status || '').toLowerCase().includes('progress'))
      : null;
    const tech = profile.technicalSkills || {};
    const contact = profile.contact || {};

    const faqs = [
      {
        q: `Who is ${profile.name}?`,
        a: `${profile.headline}.\n\n${profile.professionalSummary || ''}`,
      },
      {
        q: 'What is the current education status?',
        a: primaryEdu
          ? `Currently pursuing ${primaryEdu.qualification} at ${primaryEdu.institution}${primaryEdu.currentSemester ? ` (Semester ${primaryEdu.currentSemester})` : ''}${primaryEdu.cgpa !== undefined && primaryEdu.cgpa !== null ? ` with a CGPA of ${primaryEdu.cgpa}` : ''}.`
          : 'Education details are listed in the Experience section.',
      },
      {
        q: 'Which technologies and tools are listed in the skill set?',
        a: Object.entries(tech)
          .filter(([, arr]) => Array.isArray(arr) && arr.length)
          .map(([cat, arr]) => `${formatCategoryLabel(cat)}: ${arr.join(', ')}`)
          .join('\n'),
      },
      {
        q: 'What projects are featured and what is their status?',
        a: Array.isArray(profile.projects) && profile.projects.length
          ? profile.projects
              .map((p) => `• ${p.name} — ${p.projectStatus || p.type || 'Listed project'}`)
              .join('\n')
          : 'See the Projects section for the status of each project.',
      },
      {
        q: 'What kind of opportunity is being sought?',
        a: profile.careerGoal || 'Please check the About section for current goals.',
      },
      {
        q: 'What AI-related training is currently in progress?',
        a: activeTraining
          ? `${activeTraining.name} (${activeTraining.status}): ${activeTraining.description || 'Details are available in the Experience section.'}`
          : 'Check the Experience & Training section for current courses.',
      },
      {
        q: 'How can I get in touch?',
        a: [
          contact.email ? `Email: ${contact.email}` : null,
          contact.phone ? `Phone: ${contact.phone}` : null,
          normalizeExternalUrl(contact.linkedin) ? `LinkedIn: ${normalizeExternalUrl(contact.linkedin)}` : null,
          normalizeExternalUrl(contact.github) ? `GitHub: ${normalizeExternalUrl(contact.github)}` : null,
        ].filter(Boolean).join('\n'),
      },
    ];

    faqs.forEach((faq, index) => {
      const item = createEl('div', `faq-item${index === 0 ? ' is-open' : ''}`);
      const btn = createEl('button', 'faq-question');
      btn.type = 'button';
      btn.id = `faq-btn-${index}`;
      btn.setAttribute('aria-expanded', String(index === 0));
      btn.setAttribute('aria-controls', `faq-panel-${index}`);

      btn.appendChild(createEl('span', '', faq.q));
      const chevron = createEl('span', 'faq-chevron');
      chevron.appendChild(createSvgNode(ICONS.chevronDown));
      btn.appendChild(chevron);

      const panel = createEl('div', 'faq-answer', faq.a);
      panel.id = `faq-panel-${index}`;
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-labelledby', `faq-btn-${index}`);
      panel.hidden = index !== 0;

      btn.addEventListener('click', () => {
        const isOpen = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!isOpen));
        panel.hidden = isOpen;
        item.classList.toggle('is-open', !isOpen);
      });

      item.appendChild(btn);
      item.appendChild(panel);
      list.appendChild(item);
    });
  }

  function renderContact(profile) {
    const info = $('#contact-info');
    info.innerHTML = '';

    info.appendChild(createEl('h3', 'card-title', 'Professional Contact'));

    const list = createEl('div', 'contact-info-list');
    const appendItem = (iconMarkup, label, value, href = null) => {
      const row = createEl('div', 'contact-item');
      const iconWrap = createEl('div', 'contact-item-icon');
      iconWrap.appendChild(createSvgNode(iconMarkup));
      row.appendChild(iconWrap);

      const content = createEl('div');
      content.appendChild(createEl('div', 'contact-item-label', label));
      if (href) {
        const link = createEl('a', 'contact-item-value', value);
        link.href = href;
        if (href.startsWith('http')) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        content.appendChild(link);
      } else {
        content.appendChild(createEl('div', 'contact-item-value', value));
      }
      row.appendChild(content);
      list.appendChild(row);
    };

    if (profile.location) {
      appendItem(ICONS.mapPin, 'Region', profile.location);
    }
    if (profile.careerGoal) {
      appendItem(ICONS.target, 'Career Goal', profile.careerGoal);
    }
    if (Array.isArray(profile.languages) && profile.languages.length) {
      appendItem(ICONS.globe, 'Languages', profile.languages.join(', '));
    }

    const contact = profile.contact || {};
    if (contact.email) {
      appendItem(ICONS.mail, 'Email', contact.email, `mailto:${contact.email}`);
    }
    if (contact.phone) {
      const sanitizedTel = String(contact.phone).replace(/[^\d+]/g, '');
      appendItem(ICONS.phone, 'Phone', contact.phone, `tel:${sanitizedTel}`);
    }
    const linkedinUrl = normalizeExternalUrl(contact.linkedin);
    if (linkedinUrl) {
      appendItem(ICONS.linkedin, 'LinkedIn', contact.linkedin, linkedinUrl);
    }
    const githubUrl = normalizeExternalUrl(contact.github);
    if (githubUrl) {
      appendItem(ICONS.github, 'GitHub', contact.github, githubUrl);
    }

    info.appendChild(list);

    const mailtoBtn = $('#mailto-draft-btn');
    const formNote = $('#contact-form-note');
    if (contact.email) {
      mailtoBtn.hidden = false;
      formNote.textContent =
        'No backend server is attached yet — validate your draft below, copy it, or open it directly in your email app.';
    } else {
      mailtoBtn.hidden = true;
      formNote.textContent =
        'Demo mode: messages are validated locally because no email endpoint is configured yet.';
    }
  }

  /* ------------------------------------------------------------------------
     3. Project Details Modal
     ------------------------------------------------------------------------ */
  function openProjectModal(project) {
    state.lastFocusedElement = document.activeElement;
    const modal = $('#project-modal');
    $('#modal-project-type').textContent = project.type || 'Project';
    $('#modal-project-title').textContent = project.name;

    const body = $('#modal-project-body');
    body.innerHTML = '';

    if (project.projectStatus) {
      body.appendChild(createEl('span', getStatusPillClass(project.projectStatus), project.projectStatus));
    }

    // Vertically scrollable image gallery inside fixed-height container
    const galleryImages = normalizeProjectImages(project);
    if (galleryImages.length > 0) {
      const total = galleryImages.length;
      const galleryWrap = createEl('div', 'gallery-wrapper');

      const header = createEl('div', 'gallery-header');
      header.appendChild(createEl('h4', 'modal-section-title', `Screenshots Gallery (${total})`));

      const meta = createEl('div', 'gallery-meta');
      meta.appendChild(createEl('span', 'gallery-hint', 'Scroll vertically to view all'));
      const liveCounter = createEl('span', 'gallery-counter', `1 / ${total}`);
      liveCounter.setAttribute('aria-live', 'polite');
      liveCounter.id = 'gallery-counter';
      meta.appendChild(liveCounter);
      header.appendChild(meta);
      galleryWrap.appendChild(header);

      const scrollBox = createEl('div', 'gallery-scroll');
      scrollBox.id = 'project-gallery-scroll';
      scrollBox.setAttribute('tabindex', '0');
      scrollBox.setAttribute('aria-label', `${project.name} screenshots gallery, ${total} images`);

      const figures = [];
      const dotButtons = [];

      galleryImages.forEach((imgItem, idx) => {
        const fig = createEl('figure', 'gallery-figure');
        fig.dataset.index = String(idx);

        const frame = createEl('div', 'gallery-img-frame');
        const img = document.createElement('img');
        img.className = 'gallery-img';
        img.src = imgItem.src;
        img.alt = `${project.name} — ${imgItem.caption} (${idx + 1} of ${total})`;
        img.loading = idx === 0 ? 'eager' : 'lazy';
        frame.appendChild(img);
        frame.appendChild(createEl('span', 'gallery-slide-badge', `${idx + 1} / ${total}`));
        fig.appendChild(frame);

        const caption = createEl('figcaption', 'gallery-caption');
        caption.appendChild(createEl('span', '', imgItem.caption));
        fig.appendChild(caption);

        figures.push(fig);
        scrollBox.appendChild(fig);
      });

      galleryWrap.appendChild(scrollBox);

      const dotsRow = createEl('div', 'gallery-dots');
      dotsRow.setAttribute('role', 'tablist');
      dotsRow.setAttribute('aria-label', 'Jump to screenshot');

      const setActiveSlide = (activeIdx) => {
        liveCounter.textContent = `${activeIdx + 1} / ${total}`;
        dotButtons.forEach((b, i) => {
          b.classList.toggle('is-active', i === activeIdx);
          b.setAttribute('aria-selected', String(i === activeIdx));
        });
      };

      galleryImages.forEach((imgItem, idx) => {
        const dot = createEl('button', `gallery-dot${idx === 0 ? ' is-active' : ''}`, String(idx + 1));
        dot.type = 'button';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-selected', String(idx === 0));
        dot.setAttribute('aria-label', `View screenshot ${idx + 1}: ${imgItem.caption}`);
        dot.addEventListener('click', () => {
          figures[idx].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          setActiveSlide(idx);
        });
        dotButtons.push(dot);
        dotsRow.appendChild(dot);
      });
      galleryWrap.appendChild(dotsRow);

      // Update live counter based on which screenshot is closest to viewport center
      let rafId = null;
      scrollBox.addEventListener(
        'scroll',
        () => {
          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            const boxRect = scrollBox.getBoundingClientRect();
            const centerY = boxRect.top + boxRect.height / 2;
            let closestIdx = 0;
            let smallestDist = Infinity;
            figures.forEach((fig, idx) => {
              const r = fig.getBoundingClientRect();
              const figCenter = r.top + r.height / 2;
              const dist = Math.abs(figCenter - centerY);
              if (dist < smallestDist) {
                smallestDist = dist;
                closestIdx = idx;
              }
            });
            setActiveSlide(closestIdx);
          });
        },
        { passive: true }
      );

      body.appendChild(galleryWrap);
    } else {
      const modalPreviewUrl = normalizeExternalUrl(project.liveUrl);
      if (modalPreviewUrl) {
        const previewWrap = createEl('div', 'gallery-wrapper');
        const pHeader = createEl('div', 'gallery-header');
        pHeader.appendChild(createEl('h4', 'modal-section-title', 'Live Website Preview'));
        previewWrap.appendChild(pHeader);
        previewWrap.appendChild(createLivePreview(project, modalPreviewUrl, true));
        body.appendChild(previewWrap);
      }
    }

    body.appendChild(createEl('p', '', project.description));

    const stackGroups = [
      { label: 'Frontend', list: project.frontend },
      { label: 'Backend', list: project.backend },
      { label: 'Database', list: project.database },
    ].filter((g) => Array.isArray(g.list) && g.list.length);

    if (stackGroups.length) {
      const stackWrap = createEl('div');
      stackWrap.appendChild(createEl('h4', 'modal-section-title', 'Technology Stack'));
      const tags = createEl('ul', 'tag-list');
      stackGroups.forEach((g) => {
        g.list.forEach((tech) => tags.appendChild(createEl('li', 'tag tag-mono', `${g.label}: ${tech}`)));
      });
      stackWrap.appendChild(tags);
      body.appendChild(stackWrap);
    }

    if (Array.isArray(project.features) && project.features.length) {
      const featWrap = createEl('div');
      featWrap.appendChild(createEl('h4', 'modal-section-title', 'Documented Features'));
      const ul = createEl('ul', 'modal-list');
      project.features.forEach((f) => ul.appendChild(createEl('li', '', f)));
      featWrap.appendChild(ul);
      body.appendChild(featWrap);
    }

    const footer = $('#modal-project-footer');
    footer.innerHTML = '';

    const askBtn = createEl('button', 'btn btn-accent btn-sm');
    askBtn.type = 'button';
    askBtn.appendChild(createSvgNode(ICONS.messageCircle));
    askBtn.appendChild(document.createTextNode('Ask AI About Project'));
    askBtn.addEventListener('click', () => {
      closeProjectModal();
      openChatWithPrompt(`Explain the tech stack and features of ${project.name}.`);
    });
    footer.appendChild(askBtn);

    const modalLiveUrl = normalizeExternalUrl(project.liveUrl);
    if (modalLiveUrl) {
      const live = createEl('a', 'btn btn-primary btn-sm');
      live.href = modalLiveUrl;
      live.target = '_blank';
      live.rel = 'noopener noreferrer';
      live.appendChild(createSvgNode(ICONS.external));
      live.appendChild(document.createTextNode('Visit Live Website'));
      footer.appendChild(live);
    }

    const modalRepoUrl = normalizeExternalUrl(project.repositoryUrl);
    if (modalRepoUrl) {
      const repo = createEl('a', 'btn btn-outline btn-sm');
      repo.href = modalRepoUrl;
      repo.target = '_blank';
      repo.rel = 'noopener noreferrer';
      repo.appendChild(createSvgNode(ICONS.github));
      repo.appendChild(document.createTextNode('GitHub Repository'));
      footer.appendChild(repo);
    }

    const closeBtn = createEl('button', 'btn btn-outline btn-sm', 'Close');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', closeProjectModal);
    footer.appendChild(closeBtn);

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#modal-close-btn').focus();
  }

  function closeProjectModal() {
    const modal = $('#project-modal');
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  /* ------------------------------------------------------------------------
     4. Feedback Section (Rating, Category, Validation, Local Persistence)
     ------------------------------------------------------------------------ */
  function loadFeedbackEntries() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKeys.feedback);
      const parsed = raw ? JSON.parse(raw) : [];
      state.feedbackEntries = Array.isArray(parsed) ? parsed : [];
    } catch {
      state.feedbackEntries = [];
    }
    renderFeedbackList();
  }

  function saveFeedbackEntries() {
    try {
      localStorage.setItem(CONFIG.storageKeys.feedback, JSON.stringify(state.feedbackEntries));
    } catch {
      // Ignore storage errors
    }
  }

  function setFeedbackRating(rating) {
    state.feedbackRating = rating;
    const labels = ['', 'Needs work', 'Fair', 'Good', 'Very good', 'Excellent'];
    $$('#star-rating .star-btn').forEach((btn) => {
      const val = Number(btn.dataset.rating);
      const active = val <= rating;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(val === rating));
    });
    $('#rating-text').textContent = rating ? `${rating}/5 — ${labels[rating]}` : 'Select a rating';
    $('#error-feedback-rating').textContent = '';
  }

  function renderFeedbackList() {
    const list = $('#feedback-list');
    const clearBtn = $('#clear-feedback-btn');
    list.innerHTML = '';

    if (!state.feedbackEntries.length) {
      clearBtn.hidden = true;
      list.appendChild(createEl('div', 'feedback-empty', 'No feedback submitted yet. Be the first to share your thoughts!'));
      return;
    }

    clearBtn.hidden = false;
    state.feedbackEntries.forEach((entry) => {
      const card = createEl('article', 'feedback-entry');
      const top = createEl('div', 'feedback-entry-top');
      top.appendChild(createEl('span', 'feedback-entry-author', entry.name || 'Anonymous'));
      top.appendChild(createEl('span', 'feedback-entry-stars', '★'.repeat(entry.rating) + '☆'.repeat(5 - entry.rating)));
      card.appendChild(top);
      card.appendChild(createEl('p', 'feedback-entry-comment', entry.comment));

      const meta = createEl('div', 'feedback-entry-meta');
      meta.appendChild(createEl('span', 'pill pill-muted', entry.category || 'General'));
      meta.appendChild(createEl('span', '', entry.date || ''));
      card.appendChild(meta);
      list.appendChild(card);
    });
  }

  function showFeedbackStatus(type, text) {
    const status = $('#feedback-status');
    status.className = `form-status is-${type}`;
    status.textContent = text;
    status.hidden = false;
  }

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const commentEl = $('#feedback-comment');
    const nameEl = $('#feedback-name');
    const commentErr = $('#error-feedback-comment');
    const ratingErr = $('#error-feedback-rating');

    commentErr.textContent = '';
    ratingErr.textContent = '';
    commentEl.classList.remove('is-invalid');

    let valid = true;
    if (!state.feedbackRating) {
      ratingErr.textContent = 'Please select a star rating.';
      valid = false;
    }
    if (commentEl.value.trim().length < 5) {
      commentErr.textContent = 'Please write at least 5 characters of feedback.';
      commentEl.classList.add('is-invalid');
      valid = false;
    }

    if (!valid) {
      showFeedbackStatus('error', 'Please add a rating and a short comment before submitting.');
      return;
    }

    const entry = {
      id: Date.now(),
      name: nameEl.value.trim() || 'Anonymous',
      rating: state.feedbackRating,
      category: state.feedbackCategory,
      comment: commentEl.value.trim(),
      date: new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }),
    };

    state.feedbackEntries.unshift(entry);
    state.feedbackEntries = state.feedbackEntries.slice(0, 20);
    saveFeedbackEntries();
    renderFeedbackList();

    nameEl.value = '';
    commentEl.value = '';
    setFeedbackRating(0);
    showFeedbackStatus('success', 'Thank you! Your feedback has been saved locally in this browser.');
  }

  /* ------------------------------------------------------------------------
     5. Personal Knowledge Base (Strictly Grounded & Privacy-Safe)
     ------------------------------------------------------------------------ */
  function buildKnowledgeBase(profile) {
    const tech = profile.technicalSkills || {};
    const edu = Array.isArray(profile.education) ? profile.education : [];
    const training = Array.isArray(profile.training) ? profile.training : [];
    const projects = Array.isArray(profile.projects) ? profile.projects : [];
    const contact = profile.contact || {};

    const formatEdu = () =>
      edu
        .map((e) => {
          const details = [
            e.institution,
            e.status,
            e.currentSemester ? `Semester ${e.currentSemester}` : null,
            e.cgpa !== undefined && e.cgpa !== null ? `CGPA ${e.cgpa}` : null,
            e.completionYear ? `Completed ${e.completionYear}` : null,
            e.marks ? `Marks: ${e.marks}` : null,
          ].filter(Boolean);
          return `• ${e.qualification}${details.length ? ` — ${details.join(', ')}` : ''}`;
        })
        .join('\n');

    const formatTraining = () =>
      training
        .map((t) => {
          const meta = [t.duration, t.status].filter(Boolean).join(', ');
          return `• ${t.name}${meta ? ` (${meta})` : ''}${t.description ? `\n  ${t.description}` : ''}`;
        })
        .join('\n');

    const formatAllSkills = () =>
      Object.entries(tech)
        .filter(([, list]) => Array.isArray(list) && list.length)
        .map(([cat, list]) => `• ${formatCategoryLabel(cat)}: ${list.join(', ')}`)
        .join('\n');

    const formatProjects = () =>
      projects
        .map((p) => {
          const lines = [`• ${p.name} (${p.type || 'Project'})`];
          if (p.description) lines.push(`  ${p.description}`);
          const stack = [...(p.frontend || []), ...(p.backend || []), ...(p.database || [])];
          if (stack.length) lines.push(`  Tech: ${stack.join(', ')}`);
          if (Array.isArray(p.features) && p.features.length) {
            lines.push(`  Features: ${p.features.join('; ')}`);
          }
          if (p.projectStatus) lines.push(`  Status: ${p.projectStatus}`);
          lines.push(`  Live URL: ${p.liveUrl || 'Not provided yet'}`);
          lines.push(`  Repository URL: ${p.repositoryUrl || 'Not provided yet'}`);
          return lines.join('\n');
        })
        .join('\n\n');

    // Dynamic contact formatter directly from profile.json
    const formatContact = () => {
      const lines = [];
      if (profile.location) lines.push(`Location: ${profile.location}`);
      if (contact.email) lines.push(`• Email: ${contact.email}`);
      if (contact.phone) lines.push(`• Phone: ${contact.phone}`);
      const linkedinUrl = normalizeExternalUrl(contact.linkedin);
      if (linkedinUrl) lines.push(`• LinkedIn: ${linkedinUrl}`);
      const githubUrl = normalizeExternalUrl(contact.github);
      if (githubUrl) lines.push(`• GitHub: ${githubUrl}`);
      return lines.join('\n');
    };

    return [
      {
        id: 'greeting',
        keywords: ['hi', 'hello', 'hey', 'salam', 'assalam', 'greetings', 'good morning', 'good evening'],
        answer: () =>
          `Hello! I'm the portfolio AI assistant for ${profile.name}. I answer strictly from data/profile.json.\n\nYou can ask about education, training, skills, projects, career goal, strengths, hobbies, languages, or contact details.`,
      },
      {
        id: 'overview',
        keywords: ['who is', 'about', 'overview', 'introduce', 'bio', 'summary', 'profile', 'background', 'tell me about zaynah', 'tell me about yourself', 'headline'],
        answer: () =>
          `${profile.name} — ${profile.headline}\nRegion: ${profile.location || 'Not listed'}\n\n${profile.professionalSummary}\n\nCareer Goal: ${profile.careerGoal || 'Not listed'}`,
      },
      {
        id: 'education',
        keywords: ['education', 'degree', 'university', 'ucp', 'college', 'pgc', 'cgpa', 'gpa', 'semester', 'matric', 'intermediate', 'pre-engineering', 'marks', 'study', 'studying', 'academic', 'qualification'],
        answer: () => `Education listed in profile.json:\n${formatEdu()}`,
      },
      {
        id: 'training',
        keywords: ['training', 'course', 'vibe engineering', 'web development course', 'learning', 'bootcamp', '6 months', 'currently learning'],
        answer: () => `Training listed in profile.json:\n${formatTraining()}`,
      },
      {
        id: 'frontend',
        keywords: ['frontend', 'front-end', 'react', 'html', 'css', 'tailwind', 'javascript', 'ui', 'react router'],
        answer: () =>
          `Frontend & UI-related skills listed:\n• Frontend: ${(tech.frontend || []).join(', ')}\n• Tools & Libraries: ${(tech.toolsAndLibraries || []).join(', ')}`,
      },
      {
        id: 'backend',
        keywords: ['backend', 'back-end', 'node', 'express', 'rest', 'api', 'database', 'mongodb', 'axios', 'next.js', 'nextjs', 'stripe'],
        answer: () =>
          `Backend, database, and additional skills listed:\n• Backend: ${(tech.backend || []).join(', ')}\n• Database: ${(tech.database || []).join(', ')}\n• Tools & Libraries: ${(tech.toolsAndLibraries || []).join(', ')}\n• Additional: ${(tech.additional || []).join(', ')}`,
      },
      {
        id: 'skills',
        keywords: ['skill', 'skills', 'tech stack', 'stack', 'technology', 'technologies', 'tools', 'programming', 'frameworks', 'mern'],
        answer: () => `Technical skills listed in profile.json:\n${formatAllSkills()}`,
      },
      {
        id: 'projects',
        keywords: ['project', 'projects', 'portfolio', 'ecommerce', 'e-commerce', 'food', 'ordering', 'restaurant', 'website', 'demo', 'built', 'features', 'github repo', 'live link', 'live url', 'repository', 'payment'],
        answer: () =>
          projects.length
            ? `Projects listed in profile.json:\n${formatProjects()}`
            : 'No projects are listed in profile.json.',
      },
      {
        id: 'experience',
        keywords: ['experience', 'work experience', 'job', 'jobs', 'employment', 'company', 'worked', 'career history', 'internship experience'],
        answer: () => {
          if (Array.isArray(profile.experience) && profile.experience.length) {
            return profile.experience.map((e) => `• ${e.role || e.title} — ${e.company || ''}`).join('\n');
          }
          return `No formal work experience is listed in profile.json yet. ${profile.name} is currently completing a BS in Computer Science and hands-on training:\n\n${formatTraining()}\n\nAnd has built a ${projects[0] ? projects[0].name : 'demo project'}.`;
        },
      },
      {
        id: 'services',
        keywords: ['service', 'services', 'hire', 'offer', 'can you help', 'help with', 'capabilities', 'focus area', 'pricing', 'rate', 'cost'],
        answer: () =>
          `No commercial services or pricing are listed in profile.json. Based strictly on her profile, ${profile.name}'s current focus areas are:\n• Frontend interfaces (${(tech.frontend || []).join(', ')})\n• Backend & REST APIs (${(tech.backend || []).join(', ')}, ${(tech.database || []).join(', ')})\n• Full-stack MERN web applications\n• Learning AI-powered web development (${training.find((t) => (t.status || '').toLowerCase().includes('progress'))?.name || 'AI workflows'})\n\nGoal: ${profile.careerGoal}`,
      },
      {
        id: 'career',
        keywords: ['goal', 'career', 'internship', 'looking for', 'seeking', 'objective', 'opportunity', 'role', 'future'],
        answer: () => `Career Goal:\n${profile.careerGoal || 'Not listed in profile.json.'}`,
      },
      {
        id: 'cv',
        keywords: ['cv', 'resume', 'download cv', 'download resume'],
        answer: () => `You can download a clean, privacy-safe PDF CV using the "Download CV" button in the Hero section at the top of the page. Personal phone numbers and home addresses are excluded.`,
      },
      {
        id: 'strengths',
        keywords: ['strength', 'strengths', 'soft skill', 'soft skills', 'traits', 'qualities', 'good at'],
        answer: () => `Listed Strengths:\n${(profile.strengths || []).map((s) => `• ${s}`).join('\n')}`,
      },
      {
        id: 'interests',
        keywords: ['interest', 'interests', 'passion', 'ai', 'artificial intelligence', 'like'],
        answer: () => `Listed Interests:\n${(profile.interests || []).map((i) => `• ${i}`).join('\n')}`,
      },
      {
        id: 'hobbies',
        keywords: ['hobby', 'hobbies', 'free time', 'spare time', 'pastime', 'reading', 'for fun'],
        answer: () =>
          Array.isArray(profile.hobbies) && profile.hobbies.length
            ? `Listed Hobbies:\n${profile.hobbies.map((h) => `• ${h}`).join('\n')}`
            : 'No hobbies are listed in profile.json.',
      },
      {
        id: 'languages',
        keywords: ['language', 'languages', 'speak', 'spoken', 'english', 'urdu'],
        answer: () => `Languages listed: ${(profile.languages || []).join(', ')}`,
      },
      {
        id: 'location',
        keywords: ['location', 'where', 'city', 'country', 'live', 'based', 'multan', 'pakistan', 'from'],
        answer: () => `General region listed in profile.json: ${profile.location || 'Not provided.'} (Home address is not publicly listed.)`,
      },
      {
        id: 'contact',
        keywords: ['contact', 'email', 'mail', 'phone', 'mobile', 'number', 'call', 'linkedin', 'github', 'reach', 'social'],
        answer: () => `Contact information from profile.json:\n${formatContact()}`,
      },
    ];
  }

  function queryLocalKnowledgeBase(rawQuery) {
    const query = rawQuery.toLowerCase().replace(/[^\w\s-]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!query) {
      return 'Please type a question about skills, education, training, projects, career goal, or public contact links.';
    }

    const matches = [];
    for (const entry of state.knowledgeBase) {
      let score = 0;
      for (const kw of entry.keywords) {
        if (kw.includes(' ')) {
          if (query.includes(kw)) score += 3;
        } else {
          const regex = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
          if (regex.test(query)) score += 2;
        }
      }
      if (score > 0) matches.push({ entry, score });
    }

    if (!matches.length) {
      return `I don't have that information in data/profile.json, and I never invent personal details.\n\nTry asking about:\n• Overview / About\n• Skills (Frontend, Backend, Database)\n• Education & Training\n• Projects\n• Career Goal, Strengths, Hobbies, or Contact Details`;
    }

    matches.sort((a, b) => b.score - a.score);
    const substantive = matches.filter((m) => m.entry.id !== 'greeting');
    const pool = substantive.length ? substantive : matches;

    const topScore = pool[0].score;
    const selected = pool.filter((m, idx) => {
      if (idx === 0) return true;
      if (idx === 1 && m.score >= 2 && m.score >= topScore - 1) {
        const pair = [pool[0].entry.id, m.entry.id];
        if (pair.includes('skills') && (pair.includes('frontend') || pair.includes('backend'))) return false;
        return true;
      }
      return false;
    });

    return selected.map((m) => m.entry.answer()).join('\n\n');
  }

  /* ------------------------------------------------------------------------
     6. Swappable Chat Service Adapter
     ------------------------------------------------------------------------ */
  const chatService = {
    async getReply(message) {
      if (CONFIG.chat.mode === 'api') {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), CONFIG.chat.requestTimeoutMs);
        try {
          const response = await fetch(CONFIG.chat.apiEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({ message, history: state.chatHistory.slice(-8) }),
          });
          if (!response.ok) throw new Error(`API returned ${response.status}`);
          const data = await response.json();
          if (data && typeof data.reply === 'string') return data.reply;
          throw new Error('Malformed API reply');
        } catch (err) {
          console.warn('Remote AI API unavailable, falling back to local KB:', err);
          return `${queryLocalKnowledgeBase(message)}\n\n(Note: Live AI backend unavailable — answered using local profile.json knowledge base.)`;
        } finally {
          clearTimeout(timeoutId);
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 280));
      return queryLocalKnowledgeBase(message);
    },
  };

  /* ------------------------------------------------------------------------
     7. AI Chat UI Controller
     ------------------------------------------------------------------------ */
  function renderChatPrompts(profile) {
    const container = $('#chat-prompts');
    container.innerHTML = '';
    const prompts = [
      'Overview',
      'Skills',
      'Education',
      'Training',
      'Projects',
      'Career Goal',
      'Strengths',
      ...(Array.isArray(profile.hobbies) && profile.hobbies.length ? ['Hobbies'] : []),
      'Contact',
    ];

    prompts.forEach((label) => {
      const chip = createEl('button', 'prompt-chip', label);
      chip.type = 'button';
      chip.addEventListener('click', () => handleChatSubmit(`Tell me about ${label}`));
      container.appendChild(chip);
    });
  }

  function initializeChatWelcome() {
    const messages = $('#chat-messages');
    messages.innerHTML = '';
    state.chatHistory = [];
    $('#chat-mode-label').textContent =
      CONFIG.chat.mode === 'api' ? 'AI Assistant (API)' : 'Local Knowledge Base';

    const name = state.profile ? state.profile.name : 'the portfolio owner';
    appendChatMessage(
      'assistant',
      `Hi! I can answer questions about ${name}'s skills, education, projects, and public contact links strictly from data/profile.json.`
    );
  }

  function appendChatMessage(role, text) {
    const messages = $('#chat-messages');
    const wrapper = createEl('div', `chat-msg is-${role}`);
    wrapper.appendChild(createEl('div', 'chat-bubble', text));
    wrapper.appendChild(createEl('span', 'chat-time', formatTime()));
    messages.appendChild(wrapper);
    messages.scrollTop = messages.scrollHeight;
  }

  function showTypingIndicator() {
    const messages = $('#chat-messages');
    const row = createEl('div', 'chat-msg is-assistant');
    row.id = 'typing-row';
    const bubble = createEl('div', 'typing-indicator');
    bubble.setAttribute('aria-label', 'Assistant is typing');
    bubble.appendChild(createEl('span'));
    bubble.appendChild(createEl('span'));
    bubble.appendChild(createEl('span'));
    row.appendChild(bubble);
    messages.appendChild(row);
    messages.scrollTop = messages.scrollHeight;
  }

  function removeTypingIndicator() {
    const row = $('#typing-row');
    if (row) row.remove();
  }

  async function handleChatSubmit(rawText) {
    const text = (rawText || '').trim();
    if (!text || state.isResponding) return;

    if (!state.profile) {
      appendChatMessage('assistant', 'Profile data has not loaded yet. Please ensure data/profile.json is reachable.');
      return;
    }

    state.isResponding = true;
    appendChatMessage('user', text);
    state.chatHistory.push({ role: 'user', content: text });

    const input = $('#chat-input');
    input.value = '';
    showTypingIndicator();

    try {
      const reply = await chatService.getReply(text);
      removeTypingIndicator();
      appendChatMessage('assistant', reply);
      state.chatHistory.push({ role: 'assistant', content: reply });
    } catch (error) {
      removeTypingIndicator();
      appendChatMessage('assistant', 'Something went wrong while generating a reply. Please try again.');
      console.error(error);
    } finally {
      state.isResponding = false;
      input.focus();
    }
  }

  function openChat() {
    state.chatOpen = true;
    const panel = $('#chat-panel');
    const fab = $('#chat-fab');
    panel.hidden = false;
    fab.classList.add('is-open');
    fab.setAttribute('aria-expanded', 'true');
    closeMobileNav();
    setTimeout(() => $('#chat-input').focus(), 40);
  }

  function closeChat() {
    state.chatOpen = false;
    const panel = $('#chat-panel');
    const fab = $('#chat-fab');
    panel.hidden = true;
    fab.classList.remove('is-open');
    fab.setAttribute('aria-expanded', 'false');
    fab.focus();
  }

  function openChatWithPrompt(promptText) {
    openChat();
    if (promptText) handleChatSubmit(promptText);
  }

  /* ------------------------------------------------------------------------
     8. Contact Form Validation, Draft Copy & Email App Trigger
     ------------------------------------------------------------------------ */
  function validateContactForm() {
    const fields = {
      name: $('#contact-name'),
      email: $('#contact-email'),
      subject: $('#contact-subject'),
      message: $('#contact-message'),
    };
    const errors = {
      name: $('#error-name'),
      email: $('#error-email'),
      subject: $('#error-subject'),
      message: $('#error-message'),
    };

    let valid = true;
    Object.keys(fields).forEach((key) => {
      fields[key].classList.remove('is-invalid');
      errors[key].textContent = '';
    });

    if (fields.name.value.trim().length < 2) {
      errors.name.textContent = 'Please enter your name (at least 2 characters).';
      fields.name.classList.add('is-invalid');
      valid = false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim())) {
      errors.email.textContent = 'Please enter a valid email address.';
      fields.email.classList.add('is-invalid');
      valid = false;
    }

    if (fields.subject.value.trim().length < 3) {
      errors.subject.textContent = 'Please enter a brief subject.';
      fields.subject.classList.add('is-invalid');
      valid = false;
    }

    if (fields.message.value.trim().length < 10) {
      errors.message.textContent = 'Please write a message of at least 10 characters.';
      fields.message.classList.add('is-invalid');
      valid = false;
    }

    return { valid, fields };
  }

  function showFormStatus(type, text) {
    const status = $('#form-status');
    status.className = `form-status is-${type}`;
    status.textContent = text;
    status.hidden = false;
  }

  function buildDraftText(fields) {
    return [
      `From: ${fields.name.value.trim()} <${fields.email.value.trim()}>`,
      `Subject: ${fields.subject.value.trim()}`,
      '',
      fields.message.value.trim(),
    ].join('\n');
  }

  /* ------------------------------------------------------------------------
     9. Navigation, Scroll Spy & Reveal Animations
     ------------------------------------------------------------------------ */
  function closeMobileNav() {
    const toggle = $('#menu-toggle');
    const nav = $('#mobile-nav');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
    nav.hidden = true;
  }

  function setupNavigation() {
    const header = $('#site-header');
    const toggle = $('#menu-toggle');
    const mobileNav = $('#mobile-nav');

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      toggle.setAttribute('aria-label', expanded ? 'Open navigation menu' : 'Close navigation menu');
      mobileNav.hidden = expanded;
    });

    $$('.mobile-nav-link', mobileNav).forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });

    window.addEventListener(
      'scroll',
      () => {
        header.classList.toggle('is-scrolled', window.scrollY > 16);
      },
      { passive: true }
    );

    const sections = $$('main section[id]');
    const navLinks = $$('.nav-link, .mobile-nav-link');
    if ('IntersectionObserver' in window) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              navLinks.forEach((link) => {
                link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
              });
            }
          });
        },
        { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
      );
      sections.forEach((section) => spy.observe(section));
    }

    $('#back-to-top').addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function observeReveals() {
    const elements = $$('.reveal:not(.is-visible)');
    if (!elements.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    if (!state.revealObserver) {
      state.revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
      );
    }

    elements.forEach((el) => state.revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     10. Event Binding & Initialization
     ------------------------------------------------------------------------ */
  function bindEvents() {
    $('#theme-toggle').addEventListener('click', toggleTheme);
    $('#download-cv-btn').addEventListener('click', downloadCv);
    $('#retry-load-btn').addEventListener('click', loadProfile);

    // Floating Ask AI icon & chat drawer
    $('#chat-fab').addEventListener('click', openChat);
    $('#chat-close-btn').addEventListener('click', closeChat);
    $('#chat-clear-btn').addEventListener('click', initializeChatWelcome);

    $('#chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      handleChatSubmit($('#chat-input').value);
    });

    // Modal closing
    $('#modal-close-btn').addEventListener('click', closeProjectModal);
    $('#project-modal').addEventListener('click', (e) => {
      if (e.target === $('#project-modal')) closeProjectModal();
    });

    // Global Escape handling
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('#project-modal').hidden) closeProjectModal();
        else if (state.chatOpen) closeChat();
        else closeMobileNav();
      }
    });

    // Contact form
    $('#contact-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const { valid } = validateContactForm();
      if (!valid) {
        showFormStatus('error', 'Please fix the highlighted fields above before continuing.');
        return;
      }
      const hasEmail = Boolean(state.profile && state.profile.contact && state.profile.contact.email);
      showFormStatus(
        'success',
        hasEmail
          ? 'Message validated successfully! Use "Open in Email App" to send it directly, or "Copy Draft" to save it.'
          : 'Message validated successfully! Demo mode is active because no email address or backend endpoint is configured yet.'
      );
    });

    $('#mailto-draft-btn').addEventListener('click', () => {
      const email = state.profile && state.profile.contact && state.profile.contact.email;
      if (!email) {
        showFormStatus('error', 'No email address is listed in data/profile.json.');
        return;
      }
      const { valid, fields } = validateContactForm();
      if (!valid) {
        showFormStatus('error', 'Please fix the highlighted fields above before opening your email app.');
        return;
      }
      const subject = encodeURIComponent(fields.subject.value.trim());
      const body = encodeURIComponent(buildDraftText(fields));
      window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
      showFormStatus('success', `Opening your email app addressed to ${email}.`);
    });

    $('#copy-draft-btn').addEventListener('click', async () => {
      const { valid, fields } = validateContactForm();
      if (!valid) {
        showFormStatus('error', 'Please complete the form fields before copying your draft.');
        return;
      }
      const draft = buildDraftText(fields);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(draft);
        } else {
          const temp = createEl('textarea');
          temp.value = draft;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          temp.remove();
        }
        showFormStatus('success', 'Draft message copied to your clipboard.');
      } catch {
        showFormStatus('error', 'Clipboard copy was blocked by the browser. Please select and copy your message manually.');
      }
    });

    // Feedback controls
    $$('#star-rating .star-btn').forEach((btn) => {
      btn.addEventListener('click', () => setFeedbackRating(Number(btn.dataset.rating)));
    });

    $$('#feedback-categories .category-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.feedbackCategory = chip.dataset.category || 'General';
        $$('#feedback-categories .category-chip').forEach((c) => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');
      });
    });

    $('#feedback-form').addEventListener('submit', handleFeedbackSubmit);

    $('#clear-feedback-btn').addEventListener('click', () => {
      state.feedbackEntries = [];
      saveFeedbackEntries();
      renderFeedbackList();
      showFeedbackStatus('success', 'Cleared locally saved feedback.');
    });
  }

  function init() {
    initTheme();
    setupNavigation();
    bindEvents();
    loadFeedbackEntries();
    observeReveals();
    loadProfile();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
