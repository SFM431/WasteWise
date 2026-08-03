(function() {
  "use strict";

  // ===== LEAF GENERATOR =====
  const bg = document.getElementById('leaf-bg');
  const isMobile = window.innerWidth < 768;
  const leafCount = isMobile ? 18 : 50;

  const leafSVGs = [
    `<svg viewBox="0 0 40 60" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 2 C8 12 2 30 8 48 C14 58 26 58 32 48 C38 30 32 12 20 2Z" fill="currentColor" opacity="0.9"/><path d="M20 2 L20 48" stroke="rgba(27,67,50,0.06)" stroke-width="0.5"/></svg>`,
    `<svg viewBox="0 0 50 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M25 2 C12 6 4 18 8 32 C12 40 38 40 42 32 C46 18 38 6 25 2Z" fill="currentColor" opacity="0.85"/><path d="M25 2 L25 32" stroke="rgba(27,67,50,0.05)" stroke-width="0.5"/></svg>`,
    `<svg viewBox="0 0 35 55" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17 2 C6 10 2 26 6 42 C10 52 24 52 28 42 C32 26 28 10 17 2Z" fill="currentColor" opacity="0.8"/><path d="M17 2 L17 42" stroke="rgba(27,67,50,0.04)" stroke-width="0.5"/></svg>`
  ];

  const greenShades = ['#1B4332', '#2d6a4f', '#40916C', '#52B788', '#74C69D', '#6BAF8D', '#2d5a44', '#235b3e'];

  for (let i = 0; i < leafCount; i++) {
    const leaf = document.createElement('div');
    leaf.className = 'leaf';
    const size = 16 + Math.random() * 36;
    const isBg = Math.random() > 0.7;
    const opacity = isBg ? 0.08 + Math.random() * 0.1 : 0.25 + Math.random() * 0.25;

    leaf.style.width = size + 'px';
    leaf.style.height = (size * (0.7 + Math.random() * 0.6)) + 'px';
    leaf.style.left = (Math.random() * 100) + '%';
    leaf.style.top = '-10%';
    leaf.style.setProperty('--drift', ((Math.random() - 0.5) * 120) + 'px');

    const duration = 14 + Math.random() * 14;
    const delay = Math.random() * 20;
    leaf.style.animationDuration = duration + 's';
    leaf.style.animationDelay = delay + 's';

    const rot = Math.random() * 360;
    const scale = 0.6 + Math.random() * 0.9;
    leaf.style.transform = `rotate(${rot}deg) scale(${scale})`;

    const color = greenShades[Math.floor(Math.random() * greenShades.length)];
    leaf.style.color = color;
    leaf.style.opacity = opacity;

    if (isBg) leaf.style.filter = 'blur(2.5px)';

    const svgIdx = Math.floor(Math.random() * leafSVGs.length);
    leaf.innerHTML = leafSVGs[svgIdx];

    bg.appendChild(leaf);
  }

  // ===== NAVIGATION =====
  let currentPage = 'home';
  let isLoggedIn = false;

  window.navigateTo = function(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    // Show target page
    const targetPage = document.getElementById('page-' + page);
    if (targetPage) targetPage.classList.add('active');

    // Update nav links
    document.querySelectorAll('.nav-desktop a[data-page]').forEach(link => {
      link.classList.toggle('active', link.dataset.page === page);
    });

    // Update drawer links
    document.querySelectorAll('.drawer a[data-page]').forEach(link => {
      link.style.fontWeight = link.dataset.page === page ? '900' : '700';
      link.style.color = link.dataset.page === page ? '#1B4332' : '#1A1A1A';
    });

    currentPage = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    closeDrawer();

    // Re-trigger reveal animations
    setTimeout(() => {
      document.querySelectorAll('.reveal').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight - 50) {
          el.classList.add('visible');
        }
      });
    }, 300);

    // Trigger counter animation if home page
    if (page === 'home') {
      setTimeout(animateCounters, 500);
    }
  };

  // ===== COUNTER ANIMATION =====
  function animateCounters() {
    const counters = document.querySelectorAll('.stat-card .number');
    counters.forEach(counter => {
      const target = parseInt(counter.dataset.count);
      if (!target || counter.dataset.animated) return;
      counter.dataset.animated = 'true';
      let current = 0;
      const increment = Math.ceil(target / 50);
      const interval = setInterval(() => {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(interval);
        }
        counter.textContent = current + (target > 100 ? '+' : '');
      }, 30);
    });
  }

  // ===== SCROLL REVEAL =====
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        if (entry.target.closest('.stats') || entry.target.classList.contains('stat-card')) {
          animateCounters();
        }
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ===== GUIDE FILTER =====
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', function() {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      this.classList.add('active');
      const filter = this.dataset.filter;
      document.querySelectorAll('#guideGrid .item-card').forEach(card => {
        card.style.display = (filter === 'all' || card.dataset.cat === filter) ? 'block' : 'none';
      });
    });
  });

  // ===== SEARCH =====
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      const q = this.value.toLowerCase();
      document.querySelectorAll('#guideGrid .item-card').forEach(card => {
        card.style.display = card.textContent.toLowerCase().includes(q) ? 'block' : 'none';
      });
    });
  }

  // ===== SCANNER =====
  const dropzone = document.getElementById('dropzone');
  const cameraBtn = document.getElementById('cameraBtn');
  const scanResult = document.getElementById('scanResult');

  function simulateScan() {
    const items = ['Plastic bottle', 'Banana peel', 'Newspaper', 'Battery', 'Laptop', 'Glass bottle', 'Cardboard', 'Coffee grounds'];
    document.getElementById('detectedItem').textContent = items[Math.floor(Math.random() * items.length)];
    scanResult.style.display = 'block';
    showToast('🔍 Analyzing...');
    setTimeout(() => showToast('✅ Scan complete!'), 1500);
  }

  if (dropzone) dropzone.addEventListener('click', simulateScan);
  if (cameraBtn) cameraBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    simulateScan();
  });

  // ===== AUTH =====
  window.switchAuthTab = function(tab) {
    document.querySelectorAll('.tab-switch span').forEach(el => el.classList.remove('active'));
    document.querySelector(`.tab-switch span[data-tab="${tab}"]`).classList.add('active');
    document.getElementById('loginForm').style.display = tab === 'login' ? 'block' : 'none';
    document.getElementById('signupForm').style.display = tab === 'signup' ? 'block' : 'none';
    document.getElementById('authTitle').textContent = tab === 'login' ? 'Welcome back' : 'Create your account';
  };

  window.handleLogin = function() {
    isLoggedIn = true;
    showToast('✅ Login successful! Welcome back!');
    document.querySelector('.btn-login').innerHTML = '<i class="fas fa-user-circle"></i> Profile';
    setTimeout(() => navigateTo('home'), 500);
  };

  window.handleSignup = function() {
    isLoggedIn = true;
    showToast('✅ Account created! Welcome to EcoSort!');
    document.querySelector('.btn-login').innerHTML = '<i class="fas fa-user-circle"></i> Profile';
    setTimeout(() => navigateTo('home'), 500);
  };

  // ===== TOAST =====
  window.showToast = function(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 4000);
  };

  // ===== ECOBOT =====
  document.getElementById('ecobotBtn').addEventListener('click', function() {
    const msgs = [
      '🌿 Banana peel → Wet Waste (Compost)',
      '🔋 Battery → Hazardous Waste (Special disposal)',
      '📱 Old phone → E-Waste (Recycle center)',
      '📰 Newspaper → Dry Waste (Recycle)',
      '🥫 Glass jar → Dry Waste (Recycle)'
    ];
    showToast(msgs[Math.floor(Math.random() * msgs.length)]);
  });

  // ===== MOBILE DRAWER =====
  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('drawerOverlay');

  document.getElementById('hamburgerBtn').addEventListener('click', function() {
    drawer.classList.add('open');
    overlay.classList.add('show');
  });

  document.getElementById('closeDrawer').addEventListener('click', function() {
    drawer.classList.remove('open');
    overlay.classList.remove('show');
  });

  overlay.addEventListener('click', function() {
    drawer.classList.remove('open');
    overlay.classList.remove('show');
  });

  function closeDrawer() {
    drawer.classList.remove('open');
    overlay.classList.remove('show');
  }
  window.closeDrawer = closeDrawer;

  // ===== NAV CLICKS =====
  document.querySelectorAll('.nav-desktop a[data-page], .drawer a[data-page]').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      navigateTo(this.dataset.page);
    });
  });

  // ===== LOGIN BUTTON =====
  document.querySelector('.btn-login').addEventListener('click', function() {
    if (isLoggedIn) {
      showToast('👤 Profile: EcoWarrior | 1,280 points');
    } else {
      navigateTo('auth');
    }
  });

  // ===== LANGUAGE SELECTOR =====
  document.querySelectorAll('.lang-selector').forEach(el => {
    el.addEventListener('click', function(e) {
      e.stopPropagation();
      showToast('🌍 Language switched (simulated)');
    });
  });

  // ===== INIT =====
  navigateTo('home');
})();