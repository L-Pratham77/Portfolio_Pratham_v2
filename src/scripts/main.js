/* =============================================
   PORTFOLIO JAVASCRIPT
   Pratham Sharma — Interactive Portfolio
   ============================================= */

// ── Constants ──────────────────────────────────────────────
const GITHUB_USERNAME = 'L-Pratham77';
const GITHUB_API = `https://api.github.com/users/${GITHUB_USERNAME}`;
const REPOS_API = `${GITHUB_API}/repos?sort=updated&per_page=30`;

// Language color map
const LANG_COLORS = {
  Python: '#3572A5', JavaScript: '#f1e05a', TypeScript: '#2b7489',
  'C++': '#f34b7d', C: '#555555', Java: '#b07219', Go: '#00ADD8',
  Rust: '#dea584', HTML: '#e34c26', CSS: '#563d7c', Ruby: '#701516',
  Swift: '#ffac45', Kotlin: '#F18E33', Dart: '#00B4AB', Shell: '#89e051',
  Vue: '#41b883', R: '#198CE7', MATLAB: '#e16737', null: '#8b949e'
};

// ── DOM Ready ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initScrollProgress();
  initNavbar();
  initHero();
  initReveal();
  initSkillBars();
  initProjects();
  initGitHub();
  initContactForm();
  initFilterButtons();
});


// ── NAVBAR ─────────────────────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.querySelector('.nav-links');
  const links = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  });

  hamburger?.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // Active nav link on scroll
  const sections = document.querySelectorAll('section[id]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });

  sections.forEach(s => observer.observe(s));

  // Close menu on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
    });
  });
}

// ── HERO ANIMATIONS ────────────────────────────────────────
function initHero() {
  // Role rotator
  const roles = [
    'Robotics Engineer', 'AI/ML Developer', 'IoT Specialist',
    'Drone Enthusiast', 'Computer Vision Dev', 'Embedded Systems Dev',
    'Electronics Engineer'
  ];
  let roleIdx = 0;
  const roleEl = document.getElementById('role-rotator');

  if (roleEl) {
    setInterval(() => {
      roleEl.style.opacity = '0';
      roleEl.style.transform = 'translateY(-10px)';
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        roleEl.textContent = roles[roleIdx];
        roleEl.style.opacity = '1';
        roleEl.style.transform = 'translateY(0)';
      }, 300);
    }, 2500);

    roleEl.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
  }
}

// ── SCROLL REVEAL ──────────────────────────────────────────
function initReveal() {
  const reveals = document.querySelectorAll('.reveal');
  const obs = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  reveals.forEach(el => obs.observe(el));
}

// ── SKILL BARS ────────────────────────────────────────────
function initSkillBars() {
  const bars = document.querySelectorAll('.skill-bar-fill');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const w = entry.target.dataset.width;
        entry.target.style.width = w + '%';
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(bar => obs.observe(bar));
}

// ── GITHUB API ────────────────────────────────────────────
let allRepos = [];
let currentFilter = 'all';

async function initGitHub() {
  await Promise.all([fetchProfile(), fetchRepos()]);
}

async function fetchProfile() {
  try {
    const res = await fetch(GITHUB_API);
    const data = await res.json();

    const reposEl = document.querySelector('#gh-repos-count .gh-stat-num');
    const followersEl = document.querySelector('#gh-followers-count .gh-stat-num');
    const followingEl = document.querySelector('#gh-following-count .gh-stat-num');

    if (reposEl) animateCount(reposEl, data.public_repos || 0);
    if (followersEl) animateCount(followersEl, data.followers || 0);
    if (followingEl) animateCount(followingEl, data.following || 0);
  } catch (e) {
    console.warn('Could not fetch GitHub profile:', e);
  }
}

async function fetchRepos() {
  const grid = document.getElementById('gh-repos-grid');
  if (!grid) return;

  // Show skeleton cards instead of a plain spinner
  const SKELETON_COUNT = 6;
  grid.className = 'skeleton-grid';
  grid.innerHTML = Array.from({ length: SKELETON_COUNT }, () => `
    <div class="skeleton-card">
      <div class="skeleton-line title"></div>
      <div class="skeleton-line long"></div>
      <div class="skeleton-line medium"></div>
      <div class="skeleton-line short"></div>
    </div>
  `).join('');

  try {
    const res = await fetch(REPOS_API);
    if (!res.ok) throw new Error('API error');
    allRepos = await res.json();
    allRepos = allRepos.filter(r => !r.fork);

    grid.className = 'gh-repos-grid';
    grid.innerHTML = '';
    renderRepos(allRepos);
  } catch (e) {
    grid.className = 'gh-repos-grid';
    grid.innerHTML = `
      <div class="gh-loading">
        <p>⚠️ Could not load repos. <a href="https://github.com/${GITHUB_USERNAME}" target="_blank" style="color:var(--primary)">View on GitHub →</a></p>
      </div>`;
  }
}

function renderRepos(repos) {
  const grid = document.getElementById('gh-repos-grid');
  if (!grid) return;
  grid.innerHTML = '';

  if (!repos.length) {
    grid.innerHTML = `<div class="gh-loading"><p>No repositories found for this filter.</p></div>`;
    return;
  }

  repos.forEach((repo, i) => {
    const card = document.createElement('a');
    card.href = repo.html_url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.className = 'repo-card';
    card.style.animationDelay = `${i * 60}ms`;
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';

    const langColor = LANG_COLORS[repo.language] || LANG_COLORS[null];
    const updatedDate = new Date(repo.updated_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

    card.innerHTML = `
      <div class="repo-header">
        <span class="repo-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8Z"/>
          </svg>
        </span>
        <span class="repo-name">${repo.name}</span>
      </div>
      <p class="repo-desc">${repo.description || 'No description provided.'}</p>
      ${repo.homepage ? `<a href="${repo.homepage}" target="_blank" class="repo-homepage" onclick="event.stopPropagation()">🔗 Live Demo</a>` : ''}
      <div class="repo-meta">
        ${repo.language ? `
          <span class="repo-lang">
            <span class="lang-dot" style="background:${langColor}"></span>
            ${repo.language}
          </span>` : ''}
        <span class="repo-stars">⭐ ${repo.stargazers_count}</span>
        <span class="repo-forks">🍴 ${repo.forks_count}</span>
        <span class="repo-updated">${updatedDate}</span>
      </div>
    `;

    grid.appendChild(card);

    // Animate in with delay
    setTimeout(() => {
      card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, i * 60 + 50);
  });
}

// ── FILTER BUTTONS ────────────────────────────────────────
function initFilterButtons() {
  const btns = document.querySelectorAll('.gh-filter-btn');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const lang = btn.dataset.lang;
      currentFilter = lang;

      const filtered = lang === 'all'
        ? allRepos
        : allRepos.filter(r => r.language === lang);

      renderRepos(filtered);
    });
  });
}

// ── CONTACT FORM ──────────────────────────────────────────
function initContactForm() {
  const form = document.getElementById('contact-form');
  const successEl = document.getElementById('form-success');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('.submit-btn');
    btn.disabled = true;
    btn.innerHTML = '<span>Sending...</span>';

    const formData = new FormData(form);

    try {
      const response = await fetch(form.action || 'https://formspree.io/f/xkoelalp', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        btn.innerHTML = '<span>Sent! ✓</span>';
        if (successEl) {
          successEl.textContent = "✅ Message sent! I'll get back to you soon.";
          successEl.style.color = "var(--success)";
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
        successEl.style.color = "hsl(0, 85%, 65%)";
        successEl.classList.add('show');
      }
    } finally {
      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = '<span>Send Message</span><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M15.964.686a.5.5 0 0 0-.65-.65L.767 5.855H.766l-.452.18a.5.5 0 0 0-.082.887l.41.26.001.002 4.995 3.178 3.178 4.995.002.002.26.41a.5.5 0 0 0 .886-.083zm-1.833 1.89L6.637 10.07l-.215-.338a.5.5 0 0 0-.154-.154l-.338-.215 7.494-7.494 1.178-.471z"/></svg>';
      }, 5000);
    }
  });
}

// ── COUNTER ANIMATION ────────────────────────────────────
function animateCount(el, target) {
  let current = 0;
  const step = Math.ceil(target / 30);
  const timer = setInterval(() => {
    current += step;
    if (current >= target) { current = target; clearInterval(timer); }
    el.textContent = current;
  }, 40);
}

// ── SMOOTH SCROLL ─────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── CURSOR GLOW EFFECT ────────────────────────────────────
(function () {
  const cursor = document.createElement('div');
  cursor.style.cssText = `
    position: fixed; top: 0; left: 0; width: 300px; height: 300px; border-radius: 50%;
    background: radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%);
    pointer-events: none; z-index: 0; will-change: transform;
    transform: translate(-1000px, -1000px); /* start hidden */
  `;
  document.body.appendChild(cursor);
  document.addEventListener('mousemove', e => {
    cursor.style.transform = `translate3d(${e.clientX - 150}px, ${e.clientY - 150}px, 0)`;
  }, { passive: true });
})();

// ── THEME MANAGER ──────────────────────────────────────────
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (!themeToggleBtn) return;

  // Retrieve current active preference
  const savedTheme = localStorage.getItem('portfolio-theme');
  const isLight = savedTheme === 'light';

  if (isLight) {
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
  // Category Filtering
  const filterBtns = document.querySelectorAll('.projects-filter-bar .filter-btn');
  const projectCards = document.querySelectorAll('.projects-grid .project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active states
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.dataset.filter;

      projectCards.forEach(card => {
        const categories = card.dataset.category || '';
        const match = filterValue === 'all' || categories.split(' ').includes(filterValue);

        if (match) {
          card.classList.remove('hidden');
          // Restart scroll reveal animations smoothly
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1) translateY(0)';
          }, 50);
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // Dynamic Details Modal
  const modal = document.getElementById('project-modal');
  const detailsBtns = document.querySelectorAll('.project-details-btn');
  const closeBtn = document.getElementById('modal-close-btn');

  // Modal elements to populate
  const mIcon = document.getElementById('modal-icon');
  const mDate = document.getElementById('modal-date');
  const mOrg = document.getElementById('modal-org');
  const mTitle = document.getElementById('modal-title');
  const mDesc = document.getElementById('modal-desc');
  const mBullets = document.getElementById('modal-bullets');
  const mTech = document.getElementById('modal-tech');

  if (!modal) return;

  function openModal(card) {
    // Populate details from card's data attributes
    mIcon.textContent = card.dataset.detailsIcon || '💼';
    mDate.textContent = card.dataset.detailsDate || 'Date';
    mOrg.textContent = card.dataset.detailsOrg || 'Organization';
    mTitle.textContent = card.dataset.detailsTitle || 'Project Title';
    mDesc.textContent = card.dataset.detailsDesc || '';

    // Accomplishments bullets
    mBullets.innerHTML = '';
    const bulletsList = (card.dataset.detailsBullets || '').split(';');
    bulletsList.forEach(bulletText => {
      if (bulletText.trim()) {
        const li = document.createElement('li');
        li.textContent = bulletText.trim();
        mBullets.appendChild(li);
      }
    });

    // Tech tags
    mTech.innerHTML = '';
    const techList = (card.dataset.detailsTech || '').split(',');
    techList.forEach(techName => {
      if (techName.trim()) {
        const span = document.createElement('span');
        span.textContent = techName.trim();
        mTech.appendChild(span);
      }
    });

    // Animate Modal In
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Lock background scrolling
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // Restore background scrolling
  }

  detailsBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.project-card');
      if (card) openModal(card);
    });
  });

  closeBtn?.addEventListener('click', closeModal);

  // Close when clicking outside content container
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Close on Escape key press
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });
}

// ── SCROLL PROGRESS BAR ───────────────────────────────────
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct.toFixed(2) + '%';
  }, { passive: true });
}