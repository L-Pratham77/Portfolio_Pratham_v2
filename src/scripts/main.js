/* =============================================
   PORTFOLIO JAVASCRIPT
   Pratham Sharma — Interactive Portfolio
   ============================================= */

// ── Constants ──────────────────────────────────────────────
const GITHUB_USERNAME = 'L-Pratham77';
const GITHUB_API = `https://api.github.com/users/${GITHUB_USERNAME}`;
const REPOS_API = `${GITHUB_API}/repos?sort=updated&per_page=100&type=owner`;
const GH_CACHE_KEY = 'gh_portfolio_cache_L-Pratham77_v2';
const GH_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const INITIAL_VISIBLE_REPOS = 6;

// Language color map
const LANG_COLORS = {
  Python: '#3572A5',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Astro: '#ff5d01',
  'C++': '#f34b7d',
  C: '#555555',
  Java: '#b07219',
  Go: '#00ADD8',
  Rust: '#dea584',
  HTML: '#e34c26',
  CSS: '#663399',
  Vue: '#41b883',
  Shell: '#89e051',
  R: '#198CE7',
  MATLAB: '#e16737',
  'Jupyter Notebook': '#DA5B0B',
  Other: '#8b949e'
};

// Verified snapshot fallback in case GitHub API rate-limits unauthenticated visitors
const FALLBACK_PROFILE = {
  login: 'L-Pratham77',
  name: 'Pratham Sharma',
  public_repos: 60,
  followers: 0,
  following: 0,
  avatar_url: 'https://avatars.githubusercontent.com/u/68536590?v=4'
};

const FALLBACK_REPOS = [
  {
    name: 'Portfolio_Pratham_V5',
    language: 'TypeScript',
    description: 'Latest TypeScript iteration of Pratham Sharma personal engineering portfolio.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-11-27T10:07:27Z',
    homepage: 'https://109pratham77.tech/',
    html_url: 'https://github.com/L-Pratham77/Portfolio_Pratham_V5',
    fork: false
  },
  {
    name: 'ADB1',
    language: 'Python',
    description: 'Python automation and device-bridge tooling.',
    stargazers_count: 1,
    forks_count: 0,
    updated_at: '2026-11-24T05:35:17Z',
    homepage: null,
    html_url: 'https://github.com/L-Pratham77/ADB1',
    fork: false
  },
  {
    name: 'Portfolio_Pratham_v2',
    language: 'Astro',
    description: 'Fast Astro-powered portfolio showcasing robotics, embedded systems, and AI projects.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-06-01T18:58:49Z',
    homepage: 'https://109pratham77.tech/',
    html_url: 'https://github.com/L-Pratham77/Portfolio_Pratham_v2',
    fork: false
  },
  {
    name: 'StockLedgerV1',
    language: 'JavaScript',
    description: 'Interactive web-based stock & inventory ledger application.',
    stargazers_count: 1,
    forks_count: 1,
    updated_at: '2025-10-20T12:54:57Z',
    homepage: 'https://l-pratham77.github.io/StockLedgerV1/',
    html_url: 'https://github.com/L-Pratham77/StockLedgerV1',
    fork: false
  },
  {
    name: 'EMR-Integration1',
    language: 'Python',
    description: 'Python backend integration prototype for Electronic Medical Records.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2025-09-09T11:51:07Z',
    homepage: null,
    html_url: 'https://github.com/L-Pratham77/EMR-Integration1',
    fork: false
  },
  {
    name: 'AI-agent_Fliper-Connect',
    language: 'JavaScript',
    description: 'AI meeting agent built for the Fliper-Connect hackathon.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2025-07-26T16:51:07Z',
    homepage: null,
    html_url: 'https://github.com/L-Pratham77/AI-agent_Fliper-Connect',
    fork: false
  },
  {
    name: 'portfolio_project_git',
    language: 'JavaScript',
    description: 'Projects extractor from GitHub API for portfolio showcases.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2025-02-06T21:30:55Z',
    homepage: null,
    html_url: 'https://github.com/L-Pratham77/portfolio_project_git',
    fork: false
  },
  {
    name: 'qr-menue',
    language: 'Vue',
    description: 'Vue-based digital QR menu application.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2024-10-05T18:16:22Z',
    homepage: null,
    html_url: 'https://github.com/L-Pratham77/qr-menue',
    fork: false
  },
  {
    name: 'CoinRush',
    language: 'JavaScript',
    description: 'Interactive browser-based Coin Rush arcade game.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2024-10-06T11:31:43Z',
    homepage: null,
    html_url: 'https://github.com/L-Pratham77/CoinRush',
    fork: false
  }
];

// ── DOM Ready ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initScrollProgress();
  initNavbar();
  initHero();
  initReveal();
  initProjects();
  initGitHub();
  initContactForm();
});

// ── NAVBAR ─────────────────────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.querySelector('.nav-links');
  const links = document.querySelectorAll('.nav-link');

  const onScroll = () => {
    navbar?.classList.toggle('scrolled', window.scrollY > 30);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  hamburger?.addEventListener('click', () => {
    const isOpen = navLinks?.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });

  // Active nav link on scroll
  const sections = document.querySelectorAll('section[id]');
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(l => l.classList.remove('active'));
          const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
          if (active) active.classList.add('active');
        }
      });
    },
    { rootMargin: '-35% 0px -50% 0px' }
  );

  sections.forEach(s => observer.observe(s));

  // Close mobile menu on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      navLinks?.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
    });
  });
}

// ── HERO ANIMATIONS ────────────────────────────────────────
function initHero() {
  // Typing animation for name on page load
  const nameEl = document.getElementById('typed-name');
  const cursorEl = document.getElementById('typing-cursor');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (nameEl && !prefersReducedMotion) {
    const fullName = nameEl.dataset.fullName || nameEl.textContent.trim();
    nameEl.textContent = '';
    cursorEl?.classList.add('is-typing');

    let charIdx = 0;
    const typeNextChar = () => {
      if (charIdx < fullName.length) {
        const ch = fullName[charIdx];
        nameEl.textContent += ch;
        charIdx += 1;
        // Slight natural pause at spaces and varied keystroke timing
        const delay = ch === ' ' ? 170 : 75 + Math.floor(Math.random() * 45);
        setTimeout(typeNextChar, delay);
      } else {
        cursorEl?.classList.remove('is-typing');
      }
    };

    setTimeout(typeNextChar, 220);
  } else if (cursorEl && prefersReducedMotion) {
    cursorEl.style.display = 'none';
  }

  const roles = [
    'Robotics Engineer',
    'Embedded Systems Dev',
    'AI/ML & Vision Engineer',
    'Control Systems Engineer',
    'Quantum ML Researcher',
    'Electronics Engineer'
  ];
  let roleIdx = 0;
  const roleEl = document.getElementById('role-rotator');

  if (roleEl) {
    roleEl.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    setInterval(() => {
      roleEl.style.opacity = '0';
      roleEl.style.transform = 'translateY(-10px)';
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        roleEl.textContent = roles[roleIdx];
        roleEl.style.opacity = '1';
        roleEl.style.transform = 'translateY(0)';
      }, 300);
    }, 2600);
  }
}

// ── SCROLL REVEAL ──────────────────────────────────────────
function initReveal() {
  const reveals = document.querySelectorAll('.reveal');
  const obs = new IntersectionObserver(
    entries => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), i * 60);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  reveals.forEach(el => obs.observe(el));
}

// ── GITHUB API & INTERACTIVE REPO EXPLORER ─────────────────
let allRepos = [];
let currentLang = 'all';
let currentSearch = '';
let currentSort = 'updated';
let showAllRepos = false;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readGitHubCache() {
  try {
    const raw = sessionStorage.getItem(GH_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.ts < GH_CACHE_TTL_MS && Array.isArray(parsed.repos) && parsed.profile) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeGitHubCache(profile, repos) {
  try {
    sessionStorage.setItem(GH_CACHE_KEY, JSON.stringify({ ts: Date.now(), profile, repos }));
  } catch {
    // ignore quota errors
  }
}

async function initGitHub() {
  const grid = document.getElementById('gh-repos-grid');
  if (!grid) return;

  // Bind search, sort, and load-more controls once
  const searchInput = document.getElementById('gh-search');
  const sortSelect = document.getElementById('gh-sort');
  const loadMoreBtn = document.getElementById('gh-load-more');

  searchInput?.addEventListener('input', e => {
    currentSearch = e.target.value.trim().toLowerCase();
    showAllRepos = false;
    updateRepoDisplay();
  });

  sortSelect?.addEventListener('change', e => {
    currentSort = e.target.value;
    updateRepoDisplay();
  });

  loadMoreBtn?.addEventListener('click', () => {
    showAllRepos = !showAllRepos;
    updateRepoDisplay();
  });

  // Show skeleton cards while loading
  grid.className = 'skeleton-grid';
  grid.innerHTML = Array.from({ length: 6 }, () => `
    <div class="skeleton-card">
      <div class="skeleton-line title"></div>
      <div class="skeleton-line long"></div>
      <div class="skeleton-line medium"></div>
      <div class="skeleton-line short"></div>
    </div>
  `).join('');

  // Check session cache first to avoid hammering GitHub's 60 req/hr limit
  const cached = readGitHubCache();
  if (cached) {
    applyGitHubData(cached.profile, cached.repos, 'Live Sync');
    return;
  }

  try {
    const [profileRes, reposRes] = await Promise.all([
      fetch(GITHUB_API, { headers: { Accept: 'application/vnd.github+json' } }),
      fetch(REPOS_API, { headers: { Accept: 'application/vnd.github+json' } })
    ]);

    if (!profileRes.ok || !reposRes.ok) {
      throw new Error(`GitHub API returned ${profileRes.status}/${reposRes.status}`);
    }

    const [profileData, reposData] = await Promise.all([profileRes.json(), reposRes.json()]);
    if (!Array.isArray(reposData)) throw new Error('Unexpected repos payload');

    const ownRepos = reposData.filter(r => !r.fork);
    writeGitHubCache(profileData, ownRepos);
    applyGitHubData(profileData, ownRepos, 'Live Sync');
  } catch (err) {
    console.warn('GitHub API unavailable or rate-limited; using verified snapshot:', err);
    applyGitHubData(FALLBACK_PROFILE, FALLBACK_REPOS, 'Cached Snapshot');
  }
}

function applyGitHubData(profile, repos, statusLabel) {
  allRepos = repos;

  const statusPill = document.getElementById('gh-status-pill');
  if (statusPill) {
    statusPill.textContent = statusLabel;
    statusPill.classList.toggle('is-fallback', statusLabel !== 'Live Sync');
  }

  // Update profile stats
  const reposEl = document.querySelector('#gh-repos-count .gh-stat-num');
  const starsEl = document.querySelector('#gh-stars-count .gh-stat-num');
  const langsEl = document.querySelector('#gh-langs-count .gh-stat-num');
  const heroReposEl = document.getElementById('hero-repos-stat');

  const totalRepos = profile.public_repos ?? repos.length;
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const langCounts = computeLanguageCounts(repos);
  const uniqueLangCount = Object.keys(langCounts).length;

  if (reposEl) animateCount(reposEl, totalRepos);
  if (starsEl) animateCount(starsEl, totalStars);
  if (langsEl) animateCount(langsEl, uniqueLangCount);
  if (heroReposEl && totalRepos > 0) heroReposEl.textContent = `${totalRepos}+`;

  renderLanguageBreakdown(langCounts);
  renderLanguageFilters(langCounts, repos.length);
  updateRepoDisplay();
}

function computeLanguageCounts(repos) {
  const counts = {};
  repos.forEach(r => {
    if (r.language) {
      counts[r.language] = (counts[r.language] || 0) + 1;
    }
  });
  return counts;
}

function renderLanguageBreakdown(langCounts) {
  const barEl = document.getElementById('gh-lang-bar');
  const legendEl = document.getElementById('gh-lang-legend');
  if (!barEl || !legendEl) return;

  const entries = Object.entries(langCounts).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, c]) => sum + c, 0);
  if (!total) return;

  const topEntries = entries.slice(0, 6);
  const otherCount = entries.slice(6).reduce((sum, [, c]) => sum + c, 0);
  if (otherCount > 0) topEntries.push(['Other', otherCount]);

  barEl.innerHTML = topEntries
    .map(([lang, count]) => {
      const pct = ((count / total) * 100).toFixed(1);
      const color = LANG_COLORS[lang] || LANG_COLORS.Other;
      return `<span class="gh-lang-segment" style="width:${pct}%;background:${color};" title="${escapeHtml(lang)}: ${pct}%"></span>`;
    })
    .join('');

  legendEl.innerHTML = topEntries
    .map(([lang, count]) => {
      const pct = Math.round((count / total) * 100);
      const color = LANG_COLORS[lang] || LANG_COLORS.Other;
      return `
        <span class="gh-lang-legend-item">
          <span class="lang-dot" style="background:${color}"></span>
          <span class="gh-lang-name">${escapeHtml(lang)}</span>
          <span class="gh-lang-pct">${pct}%</span>
        </span>
      `;
    })
    .join('');
}

function renderLanguageFilters(langCounts, totalCount) {
  const container = document.getElementById('gh-filters');
  if (!container) return;

  const sortedLangs = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7);

  const buttonsHtml = [
    `<button class="gh-filter-btn active" data-lang="all" type="button">All <span class="gh-filter-count">${totalCount}</span></button>`,
    ...sortedLangs.map(([lang, count]) =>
      `<button class="gh-filter-btn" data-lang="${escapeHtml(lang)}" type="button">${escapeHtml(lang)} <span class="gh-filter-count">${count}</span></button>`
    )
  ].join('');

  container.innerHTML = buttonsHtml;

  container.querySelectorAll('.gh-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.gh-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentLang = btn.dataset.lang || 'all';
      showAllRepos = false;
      updateRepoDisplay();
    });
  });
}

function getFilteredSortedRepos() {
  let list = allRepos.filter(repo => {
    const langMatch = currentLang === 'all' || repo.language === currentLang;
    if (!langMatch) return false;
    if (!currentSearch) return true;
    const hay = `${repo.name || ''} ${repo.description || ''} ${repo.language || ''}`.toLowerCase();
    return hay.includes(currentSearch);
  });

  if (currentSort === 'stars') {
    list = [...list].sort(
      (a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0) || new Date(b.updated_at) - new Date(a.updated_at)
    );
  } else if (currentSort === 'name') {
    list = [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  } else {
    list = [...list].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  }

  return list;
}

function updateRepoDisplay() {
  const grid = document.getElementById('gh-repos-grid');
  const footerActions = document.getElementById('gh-footer-actions');
  const loadMoreBtn = document.getElementById('gh-load-more');
  if (!grid) return;

  const filtered = getFilteredSortedRepos();
  const visible = showAllRepos ? filtered : filtered.slice(0, INITIAL_VISIBLE_REPOS);

  grid.className = 'gh-repos-grid';
  renderRepos(visible);

  if (footerActions && loadMoreBtn) {
    if (filtered.length > INITIAL_VISIBLE_REPOS) {
      footerActions.style.display = 'flex';
      loadMoreBtn.textContent = showAllRepos
        ? 'Show Fewer Repositories'
        : `Show All ${filtered.length} Repositories`;
    } else {
      footerActions.style.display = 'none';
    }
  }
}

function renderRepos(repos) {
  const grid = document.getElementById('gh-repos-grid');
  if (!grid) return;
  grid.innerHTML = '';

  if (!repos.length) {
    grid.innerHTML = `<div class="gh-loading"><p>No matching repositories found.</p></div>`;
    return;
  }

  repos.forEach((repo, i) => {
    const card = document.createElement('article');
    card.className = 'repo-card';
    card.style.opacity = '0';
    card.style.transform = 'translateY(16px)';

    const langColor = LANG_COLORS[repo.language] || LANG_COLORS.Other;
    const updatedDate = repo.updated_at
      ? new Date(repo.updated_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
      : '';
    const safeName = escapeHtml(repo.name);
    const safeUrl = escapeHtml(repo.html_url);
    const hasCustomDesc = Boolean(repo.description && repo.description.trim());
    const descText = hasCustomDesc
      ? escapeHtml(repo.description.trim())
      : `Open-source ${escapeHtml(repo.language || 'project')} repository on GitHub.`;

    const homepageUrl = repo.homepage && /^https?:\/\//i.test(repo.homepage) ? escapeHtml(repo.homepage) : '';

    card.innerHTML = `
      <div class="repo-header">
        <div class="repo-title-group">
          <span class="repo-icon" aria-hidden="true">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
              <path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8Z"/>
            </svg>
          </span>
          <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="repo-name">${safeName}</a>
        </div>
        <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="repo-ext-icon" aria-label="Open ${safeName} on GitHub">↗</a>
      </div>
      <p class="repo-desc ${hasCustomDesc ? '' : 'repo-desc-muted'}">${descText}</p>
      <div class="repo-footer">
        <div class="repo-meta">
          ${repo.language ? `
            <span class="repo-lang">
              <span class="lang-dot" style="background:${langColor}"></span>
              ${escapeHtml(repo.language)}
            </span>` : ''}
          <span class="repo-stars" title="Stars">⭐ ${repo.stargazers_count || 0}</span>
          <span class="repo-forks" title="Forks">🍴 ${repo.forks_count || 0}</span>
          <span class="repo-updated">${updatedDate}</span>
        </div>
        ${homepageUrl ? `<a href="${homepageUrl}" target="_blank" rel="noopener noreferrer" class="repo-homepage">🔗 Live Demo ↗</a>` : ''}
      </div>
    `;

    grid.appendChild(card);

    setTimeout(() => {
      card.style.transition = 'opacity 0.35s ease, transform 0.35s ease, border-color 0.2s ease, box-shadow 0.2s ease';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, Math.min(i, 8) * 45 + 30);
  });
}

// ── CONTACT FORM ──────────────────────────────────────────
function initContactForm() {
  const form = document.getElementById('contact-form');
  const successEl = document.getElementById('form-success');

  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('.submit-btn');
    if (!btn) return;
    btn.disabled = true;
    btn.innerHTML = '<span>Sending...</span>';

    const formData = new FormData(form);

    try {
      const response = await fetch(form.action || 'https://formspree.io/f/xkoelalp', {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' }
      });

      if (response.ok) {
        btn.innerHTML = '<span>Sent! ✓</span>';
        if (successEl) {
          successEl.textContent = "✅ Message sent! I'll get back to you soon.";
          successEl.style.color = 'var(--success)';
          successEl.classList.add('show');
        }
        form.reset();
      } else {
        const data = await response.json();
        throw new Error(data.errors ? data.errors.map(err => err.message).join(', ') : 'Failed to submit form.');
      }
    } catch (error) {
      console.error('Formspree error:', error);
      btn.innerHTML = '<span>Error! ❌</span>';
      if (successEl) {
        successEl.textContent = `❌ Oops! ${error.message || 'Something went wrong.'}`;
        successEl.style.color = 'hsl(0, 85%, 65%)';
        successEl.classList.add('show');
      }
    } finally {
      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML =
          '<span>Send Message</span><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M15.964.686a.5.5 0 0 0-.65-.65L.767 5.855H.766l-.452.18a.5.5 0 0 0-.082.887l.41.26.001.002 4.995 3.178 3.178 4.995.002.002.26.41a.5.5 0 0 0 .886-.083zm-1.833 1.89L6.637 10.07l-.215-.338a.5.5 0 0 0-.154-.154l-.338-.215 7.494-7.494 1.178-.471z"/></svg>';
      }, 5000);
    }
  });
}

// ── COUNTER ANIMATION ────────────────────────────────────
function animateCount(el, target) {
  const num = Number(target) || 0;
  if (num === 0) {
    el.textContent = '0';
    return;
  }
  let current = 0;
  const step = Math.max(1, Math.ceil(num / 28));
  const timer = setInterval(() => {
    current += step;
    if (current >= num) {
      current = num;
      clearInterval(timer);
    }
    el.textContent = String(current);
  }, 35);
}

// ── SMOOTH SCROLL ─────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── CURSOR GLOW EFFECT ────────────────────────────────────
(function () {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const cursor = document.createElement('div');
  cursor.style.cssText = `
    position: fixed; top: 0; left: 0; width: 320px; height: 320px; border-radius: 50%;
    background: radial-gradient(circle, rgba(0, 122, 255, 0.08) 0%, transparent 70%);
    pointer-events: none; z-index: 0; will-change: transform;
    transform: translate(-1000px, -1000px);
  `;
  document.body.appendChild(cursor);
  document.addEventListener(
    'mousemove',
    e => {
      cursor.style.transform = `translate3d(${e.clientX - 160}px, ${e.clientY - 160}px, 0)`;
    },
    { passive: true }
  );
})();

// ── THEME MANAGER ──────────────────────────────────────────
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (!themeToggleBtn) return;

  const savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'light') {
    document.documentElement.classList.add('light-theme');
  } else {
    document.documentElement.classList.remove('light-theme');
  }

  themeToggleBtn.addEventListener('click', () => {
    const isNowLight = document.documentElement.classList.toggle('light-theme');
    localStorage.setItem('portfolio-theme', isNowLight ? 'light' : 'dark');
  });
}

// ── PROJECTS MANAGER (FILTER & DETAILS MODAL) ────────────────
function initProjects() {
  const filterBtns = document.querySelectorAll('.projects-filter-bar .filter-btn');
  const projectCards = document.querySelectorAll('.projects-grid .project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.dataset.filter;

      projectCards.forEach(card => {
        const categories = (card.dataset.category || '').split(' ');
        const match = filterValue === 'all' || categories.includes(filterValue);

        if (match) {
          card.classList.remove('hidden');
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1) translateY(0)';
          }, 40);
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // Dynamic Details Modal
  const modal = document.getElementById('project-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  if (!modal) return;

  const mMediaWrap = document.getElementById('modal-media-wrap');
  const mImage = document.getElementById('modal-image');
  const mIcon = document.getElementById('modal-icon');
  const mDate = document.getElementById('modal-date');
  const mOrg = document.getElementById('modal-org');
  const mTitle = document.getElementById('modal-title');
  const mDesc = document.getElementById('modal-desc');
  const mBullets = document.getElementById('modal-bullets');
  const mTech = document.getElementById('modal-tech');
  const mActions = document.getElementById('modal-actions');
  const mExtLink = document.getElementById('modal-ext-link');

  function openModal(card) {
    if (mImage && mMediaWrap) {
      const imgSrc = card.dataset.detailsImage;
      if (imgSrc) {
        mImage.src = imgSrc;
        mImage.alt = card.dataset.detailsTitle || 'Project preview';
        mMediaWrap.style.display = 'block';
      } else {
        mMediaWrap.style.display = 'none';
      }
    }

    if (mIcon) mIcon.textContent = card.dataset.detailsIcon || '💼';
    if (mDate) mDate.textContent = card.dataset.detailsDate || '';
    if (mOrg) mOrg.textContent = card.dataset.detailsOrg || '';
    if (mTitle) mTitle.textContent = card.dataset.detailsTitle || 'Project Title';
    if (mDesc) mDesc.textContent = card.dataset.detailsDesc || '';

    if (mBullets) {
      mBullets.innerHTML = '';
      (card.dataset.detailsBullets || '').split(';').forEach(bulletText => {
        if (bulletText.trim()) {
          const li = document.createElement('li');
          li.textContent = bulletText.trim();
          mBullets.appendChild(li);
        }
      });
    }

    if (mTech) {
      mTech.innerHTML = '';
      (card.dataset.detailsTech || '').split(',').forEach(techName => {
        if (techName.trim()) {
          const span = document.createElement('span');
          span.textContent = techName.trim();
          mTech.appendChild(span);
        }
      });
    }

    if (mActions && mExtLink) {
      const link = card.dataset.detailsLink;
      if (link) {
        mExtLink.href = link;
        mExtLink.textContent = card.dataset.detailsLinkLabel || 'View Project ↗';
        mActions.style.display = 'block';
      } else {
        mActions.style.display = 'none';
      }
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.project-details-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const card = btn.closest('.project-card');
      if (card) openModal(card);
    });
  });

  document.querySelectorAll('.project-media').forEach(media => {
    media.addEventListener('click', () => {
      const card = media.closest('.project-card');
      if (card) openModal(card);
    });
    media.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const card = media.closest('.project-card');
        if (card) openModal(card);
      }
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', e => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });
}

// ── SCROLL PROGRESS BAR ───────────────────────────────────
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;
  window.addEventListener(
    'scroll',
    () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = `${pct.toFixed(2)}%`;
    },
    { passive: true }
  );
}
