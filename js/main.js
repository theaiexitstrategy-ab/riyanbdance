// js/main.js
// ─────────────────────────────────────────────────────────
// Main JavaScript for riyanbdance.com recruiting page
// Loaded after config.js — relies on SITE_CONFIG & getConfig()
// ─────────────────────────────────────────────────────────

(function () {
  'use strict';

  // Helper: safe querySelector
  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return (ctx || document).querySelectorAll(sel); }

  // Helper: safe JSON parse from localStorage
  function lsJSON(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return null; }
  }

  // Helper: set text content safely
  function setText(el, txt) { if (el) el.textContent = txt; }

  // ══════════ PAGE CONFIG OVERRIDES ══════════

  function applyPageConfig() {
    var cfg = getConfig();
    var page = lsJSON('page_config');
    if (!page) return;

    // Bio text override
    if (page.bioText) {
      var bioEl = qs('.hero-desc') || qs('.about-body p');
      if (bioEl) bioEl.textContent = page.bioText;
    }

    // Ticker text override
    if (page.tickerItems && Array.isArray(page.tickerItems)) {
      var track = qs('.ticker-track');
      if (track) {
        var html = '';
        page.tickerItems.forEach(function (t) {
          html += '<span class="ticker-item">' + t + ' <span class="ticker-dot"></span></span>';
        });
        // Duplicate for infinite scroll effect
        track.innerHTML = html + html;
      }
    }

    // Stats values override (academic cards)
    if (page.stats && typeof page.stats === 'object') {
      var acadCards = qsa('.acad-card');
      var keys = Object.keys(page.stats);
      keys.forEach(function (key, i) {
        if (acadCards[i]) {
          var valEl = qs('.acad-val', acadCards[i]);
          if (valEl) valEl.textContent = page.stats[key];
        }
      });
    }

    // Recruiting status override
    if (page.recruitingStatus) {
      applyRecruitingStatus(page.recruitingStatus);
    }

    // Schools list override
    if (page.schools && Array.isArray(page.schools)) {
      renderSchoolsList(page.schools);
    }

    // Webhook URL overrides
    if (page.contactWebhookUrl) {
      cfg.contactWebhookUrl = page.contactWebhookUrl;
    }
    if (page.subscribeWebhookUrl) {
      cfg.subscribeWebhookUrl = page.subscribeWebhookUrl;
    }
  }

  // ══════════ IMAGE OVERRIDES FROM PORTAL ══════════

  function applyImageOverrides() {
    var heroB64 = localStorage.getItem('hero_image');
    var profileB64 = localStorage.getItem('profile_image');

    if (heroB64) {
      var heroImg = qs('.hero-img');
      if (heroImg) heroImg.src = heroB64;
    }

    if (profileB64) {
      var profileImg = qs('.about-photo img');
      if (profileImg) profileImg.src = profileB64;
    }
  }

  // ══════════ SCROLL REVEAL (INTERSECTION OBSERVER) ══════════

  function initScrollReveal() {
    if (!('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');

          // Stagger children with .reveal-child
          var children = entry.target.querySelectorAll('.reveal-child');
          children.forEach(function (child, idx) {
            child.style.transitionDelay = (idx * 0.1) + 's';
            child.classList.add('visible');
          });

          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    // Observe .reveal elements
    qsa('.reveal').forEach(function (el) { observer.observe(el); });

    // Also observe .fade-in elements (used in existing HTML)
    qsa('.fade-in').forEach(function (el) { observer.observe(el); });
  }

  // ══════════ FIXED NAV BEHAVIOR ══════════

  function initNavBehavior() {
    var nav = qs('nav');
    var ticker = qs('.ticker');
    if (!nav) return;

    var lastScrollY = 0;

    window.addEventListener('scroll', function () {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop;

      // Gold bottom border when ticker scrolls out of view
      if (ticker) {
        var tickerBottom = ticker.getBoundingClientRect().bottom;
        if (tickerBottom <= 0) {
          nav.classList.add('nav-scrolled');
        } else {
          nav.classList.remove('nav-scrolled');
        }
      }

      // Show/hide on scroll direction
      if (scrollY > lastScrollY && scrollY > 100) {
        nav.classList.add('nav-hidden');
      } else {
        nav.classList.remove('nav-hidden');
      }

      lastScrollY = scrollY;
    }, { passive: true });
  }

  // ══════════ HERO PARALLAX ══════════

  function initHeroParallax() {
    var heroImg = qs('.hero-img');
    if (!heroImg) return;

    window.addEventListener('scroll', function () {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop;
      var maxShift = 120;
      var shift = Math.min(scrollY * 0.3, maxShift);
      heroImg.style.transform = 'translateY(' + shift + 'px)';
    }, { passive: true });
  }

  // ══════════ PAGE VIEW COUNTER ══════════

  function initPageViewCounter() {
    var cfg = getConfig();
    if (!cfg.showPageViewCounter) return;

    var countEl = qs('#view-count');
    if (!countEl) return;

    if (!sessionStorage.getItem('visited')) {
      var views = parseInt(localStorage.getItem('page_views') || '0', 10);
      views++;
      localStorage.setItem('page_views', String(views));
      sessionStorage.setItem('visited', '1');
    }

    var views = parseInt(localStorage.getItem('page_views') || '0', 10);
    countEl.textContent = views + '+';
  }

  // ══════════ COUNTDOWN TIMER ══════════

  function initCountdownTimer() {
    var cfg = getConfig();
    if (!cfg.showCountdownTimer) return;

    var el = qs('#nli-countdown');
    if (!el) return;

    function update() {
      var target = new Date(cfg.nliSigningDate + 'T00:00:00');
      var now = new Date();
      var diff = target - now;

      if (diff <= 0) {
        el.style.display = 'none';
        return;
      }

      var days = Math.ceil(diff / (1000 * 60 * 60 * 24));
      el.textContent = days + ' day' + (days !== 1 ? 's' : '');
    }

    update();
    setInterval(update, 3600000); // Update every hour
  }

  // ══════════ COACH STICKY SIDEBAR ══════════

  function initCoachSidebar() {
    var cfg = getConfig();
    if (!cfg.showCoachSidebar) return;

    var sidebar = qs('#coach-sidebar');
    if (!sidebar) return;

    var hero = qs('.hero');
    var tab = qs('.coach-tab', sidebar);
    var panel = qs('.coach-panel', sidebar);

    // Show tab after user scrolls past hero
    window.addEventListener('scroll', function () {
      if (!hero) return;
      var heroBottom = hero.getBoundingClientRect().bottom;
      if (heroBottom <= 0) {
        sidebar.classList.add('coach-visible');
      } else {
        sidebar.classList.remove('coach-visible');
        sidebar.classList.remove('coach-expanded');
      }
    }, { passive: true });

    // Toggle expand on tab click
    if (tab) {
      tab.addEventListener('click', function (e) {
        e.stopPropagation();
        sidebar.classList.toggle('coach-expanded');
      });
    }

    // Close on click outside
    document.addEventListener('click', function (e) {
      if (sidebar.classList.contains('coach-expanded') && !sidebar.contains(e.target)) {
        sidebar.classList.remove('coach-expanded');
      }
    });
  }

  // ══════════ MOBILE HAMBURGER NAV ══════════

  function initHamburgerNav() {
    var nav = qs('nav');
    var hamburger = qs('.hamburger');
    if (!nav || !hamburger) return;

    hamburger.addEventListener('click', function (e) {
      e.stopPropagation();
      nav.classList.toggle('nav-open');
    });

    // Close on nav link click
    qsa('.nav-links a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('nav-open');
      });
    });

    // Close on overlay / outside click
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('nav-open') && !nav.contains(e.target)) {
        nav.classList.remove('nav-open');
      }
    });
  }

  // ══════════ CONTACT FORM SUBMISSION ══════════

  function initContactForm() {
    var form = qs('.cform');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var btn = qs('button[type="submit"]', form);
      var successEl = qs('#contactOk');

      // Collect field values
      var inputs = qsa('.finput, .fselect, .ftextarea', form);
      var data = {};
      inputs.forEach(function (input) {
        var label = qs('.flabel', input.closest('.fgroup'));
        var key = label ? label.textContent.trim().toLowerCase().replace(/\s+/g, '_') : 'field';
        data[key] = input.value;
      });
      data.timestamp = new Date().toISOString();

      // Disable button during submission
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Sending...';
      }

      var cfg = getConfig();
      var webhookUrl = cfg.contactWebhookUrl;

      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      .then(function (res) {
        if (res.ok) {
          // Store in localStorage
          var submissions = lsJSON('contact_submissions') || [];
          submissions.push(data);
          localStorage.setItem('contact_submissions', JSON.stringify(submissions));

          if (successEl) successEl.style.display = 'block';
          if (btn) btn.style.display = 'none';
          form.reset();
        } else {
          throw new Error('Server responded with ' + res.status);
        }
      })
      .catch(function () {
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Send Message \u2192';
          btn.style.border = '1px solid #c0392b';
        }
        // Show inline error
        if (successEl) {
          successEl.style.display = 'block';
          successEl.style.color = '#c0392b';
          successEl.textContent = '\u2717 Something went wrong. Please try again or email us directly.';
        }
      });
    });

    // Remove the old inline handler if present
    form.removeAttribute('onsubmit');
  }

  // ══════════ SUBSCRIBE FORM SUBMISSION ══════════

  function initSubscribeForm() {
    var subBtn = qs('.sub-btn');
    var emailInput = qs('#subEmail');
    var successEl = qs('#subOk');
    var formWrapper = qs('.sub-form');
    if (!subBtn || !emailInput) return;

    // Replace the old inline onclick
    subBtn.removeAttribute('onclick');

    subBtn.addEventListener('click', function (e) {
      e.preventDefault();

      var email = emailInput.value.trim();
      if (!email || email.indexOf('@') === -1) {
        emailInput.style.border = '1px solid #c0392b';
        return;
      }

      var data = {
        email: email,
        timestamp: new Date().toISOString()
      };

      subBtn.disabled = true;
      subBtn.textContent = 'Sending...';

      var cfg = getConfig();
      var webhookUrl = cfg.subscribeWebhookUrl;

      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      .then(function (res) {
        if (res.ok) {
          // Store in localStorage
          var subs = lsJSON('subscribe_submissions') || [];
          subs.push(data);
          localStorage.setItem('subscribe_submissions', JSON.stringify(subs));

          if (formWrapper) formWrapper.style.display = 'none';
          if (successEl) successEl.style.display = 'block';
        } else {
          throw new Error('Server responded with ' + res.status);
        }
      })
      .catch(function () {
        subBtn.disabled = false;
        subBtn.textContent = 'Subscribe';
        emailInput.style.border = '1px solid #c0392b';
        if (successEl) {
          successEl.style.display = 'block';
          successEl.style.color = '#c0392b';
          successEl.textContent = '\u2717 Subscription failed. Please try again.';
        }
      });
    });
  }

  // ══════════ VIDEO LIGHTBOX ══════════

  function initVideoLightbox() {
    var lightbox = qs('#video-lightbox');

    // Create lightbox container if it does not exist in the DOM
    if (!lightbox) {
      lightbox = document.createElement('div');
      lightbox.id = 'video-lightbox';
      lightbox.style.cssText = 'display:none;position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.92);align-items:center;justify-content:center;';
      lightbox.innerHTML =
        '<div class="lightbox-inner" style="position:relative;width:90%;max-width:900px;">' +
          '<button class="lightbox-close" style="position:absolute;top:-40px;right:0;background:none;border:none;color:#fff;font-size:2rem;cursor:pointer;">&times;</button>' +
          '<div class="lightbox-content" style="width:100%;aspect-ratio:16/9;background:#000;border-radius:6px;overflow:hidden;"></div>' +
        '</div>';
      document.body.appendChild(lightbox);
    }

    var contentEl = qs('.lightbox-content', lightbox);
    var closeBtn = qs('.lightbox-close', lightbox);

    function openLightbox(src) {
      if (!contentEl) return;
      contentEl.innerHTML = '';

      if (src && (src.indexOf('youtube') !== -1 || src.indexOf('vimeo') !== -1 || src.indexOf('embed') !== -1)) {
        // Iframe for embeds
        var iframe = document.createElement('iframe');
        iframe.src = src;
        iframe.style.cssText = 'width:100%;height:100%;border:none;';
        iframe.setAttribute('allowfullscreen', 'true');
        iframe.allow = 'autoplay; encrypted-media';
        contentEl.appendChild(iframe);
      } else if (src) {
        // HTML5 video
        var video = document.createElement('video');
        video.src = src;
        video.controls = true;
        video.autoplay = true;
        video.style.cssText = 'width:100%;height:100%;object-fit:contain;';
        contentEl.appendChild(video);
      }

      lightbox.style.display = 'flex';
    }

    function closeLightbox() {
      lightbox.style.display = 'none';
      if (contentEl) contentEl.innerHTML = '';
    }

    // Close handlers
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightbox.style.display === 'flex') closeLightbox();
    });

    // Retrieve stored videos from localStorage
    var storedVideos = lsJSON('videos') || [];

    // Bind film cards
    qsa('.film-card').forEach(function (card, i) {
      card.addEventListener('click', function (e) {
        e.preventDefault();

        var videoSrc = '';

        // Check data attributes first
        if (card.dataset.embed) {
          videoSrc = card.dataset.embed;
        } else if (card.dataset.video) {
          videoSrc = card.dataset.video;
        }

        // Fall back to localStorage videos array
        if (!videoSrc && storedVideos[i] && storedVideos[i].url) {
          videoSrc = storedVideos[i].url;
        }

        // Fall back to href if it looks like a real URL
        if (!videoSrc) {
          var href = card.getAttribute('href');
          if (href && href.indexOf('YOUR_') === -1 && href !== '#') {
            videoSrc = href;
          }
        }

        if (videoSrc) {
          openLightbox(videoSrc);
        }
      });
    });
  }

  // ══════════ INSTAGRAM FEED RENDERING ══════════

  function initInstagramFeed() {
    var grid = qs('#ig-grid');
    if (!grid) return;

    var posts = lsJSON('ig_posts');

    if (posts && Array.isArray(posts) && posts.length > 0) {
      var html = '';
      posts.forEach(function (post) {
        var thumb = post.thumbnail || post.image || '';
        var caption = post.caption || '';
        var link = post.link || post.permalink || '#';
        var imgContent = thumb
          ? '<img src="' + thumb + '" alt="' + caption.substring(0, 60) + '" style="width:100%;height:100%;object-fit:cover;">'
          : '<div style="width:100%;height:100%;background:var(--dark3);display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:2rem;">&#128247;</div>';

        html +=
          '<a href="' + link + '" target="_blank" rel="noopener" class="ig-card" style="display:block;aspect-ratio:1;border-radius:6px;overflow:hidden;border:1px solid var(--border);transition:border-color 0.3s;text-decoration:none;">' +
            imgContent +
          '</a>';
      });
      grid.innerHTML = html;
    } else {
      // Show placeholder "Coming Soon" cards
      var placeholders = '';
      for (var p = 0; p < 4; p++) {
        placeholders +=
          '<div class="ig-card" style="aspect-ratio:1;border-radius:6px;overflow:hidden;border:1px solid var(--border);background:var(--dark2);display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:0.78rem;letter-spacing:0.15em;text-transform:uppercase;">' +
            'Coming Soon' +
          '</div>';
      }
      grid.innerHTML = placeholders;
    }
  }

  // ══════════ SCHOOLS LIST OVERRIDE ══════════

  function renderSchoolsList(schools) {
    var grid = qs('#schools-grid') || qs('.schools-grid');
    if (!grid || !schools || !schools.length) return;

    var html = '';
    schools.forEach(function (school) {
      var name = typeof school === 'string' ? school : (school.name || '');
      var division = (typeof school === 'object' && school.division) ? school.division : '';
      var logo = (typeof school === 'object' && school.logo) ? school.logo : '';

      html +=
        '<div class="school-card" style="background:var(--dark2);border:1px solid var(--border);border-radius:6px;padding:1.2rem;text-align:center;transition:border-color 0.3s;">' +
          (logo ? '<img src="' + logo + '" alt="' + name + '" style="width:48px;height:48px;object-fit:contain;margin-bottom:0.6rem;">' : '') +
          '<div style="font-size:0.85rem;color:var(--cream);margin-bottom:0.2rem;">' + name + '</div>' +
          (division ? '<div style="font-size:0.68rem;color:var(--muted);letter-spacing:0.1em;text-transform:uppercase;">' + division + '</div>' : '') +
        '</div>';
    });
    grid.innerHTML = html;
  }

  function initSchoolsOverride() {
    var page = lsJSON('page_config');
    if (page && page.schools && Array.isArray(page.schools)) {
      renderSchoolsList(page.schools);
    }
  }

  // ══════════ RECRUITING STATUS OVERRIDE ══════════

  function applyRecruitingStatus(status) {
    var tracker = qs('.recruiting-tracker') || qs('#recruiting-tracker');
    if (!tracker) return;

    var statusMap = {
      'prospect': 0,
      'contact': 1,
      'visit': 2,
      'offer': 3,
      'committed': 3
    };

    var activeIndex = typeof status === 'number' ? status : (statusMap[status.toLowerCase()] || 0);

    var steps = qsa('.step', tracker);
    steps.forEach(function (step, i) {
      step.classList.remove('active', 'completed');
      if (i < activeIndex) {
        step.classList.add('completed');
      } else if (i === activeIndex) {
        step.classList.add('active');
      }
    });
  }

  // ══════════ PRINT MODE ══════════

  function initPrintMode() {
    var params = new URLSearchParams(window.location.search);
    if (params.get('print') === 'true') {
      document.body.classList.add('print-mode');
      setTimeout(function () {
        window.print();
      }, 800);
    }
  }

  // ══════════ INITIALIZATION ══════════

  document.addEventListener('DOMContentLoaded', function () {
    // Apply config and overrides
    applyPageConfig();
    applyImageOverrides();

    // UI features
    initScrollReveal();
    initNavBehavior();
    initHeroParallax();
    initHamburgerNav();

    // Widgets
    initPageViewCounter();
    initCountdownTimer();
    initCoachSidebar();

    // Forms
    initContactForm();
    initSubscribeForm();

    // Media
    initVideoLightbox();
    initInstagramFeed();

    // Data overrides
    initSchoolsOverride();

    // Print mode
    initPrintMode();
  });

})();
