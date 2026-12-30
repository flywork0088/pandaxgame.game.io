/* JVGC Studio · App
 *
 * Responsibilities:
 *   - Detect & persist language (en | zh)
 *   - Render interactive Hero Mosaic, Featured Game card, and 7-Game shelf
 *   - Apply i18n to [data-i18n] and [data-i18n-attr] elements
 *   - Handle thumbnail clicks, prev/next controls, keyboard navigation, and email copy
 *   - Fallback for missing icon images and missing appStoreUrl
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'jvgc-lang';
  var DEFAULT_LANG = 'en';

  var state = {
    lang: DEFAULT_LANG,
    activeIndex: 0,
    fadeTimer: null,
    copyTimer: null,
    isCopied: false
  };

  function safeGetLang() {
    try {
      var stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'en' || stored === 'zh') return stored;
    } catch (e) { /* localStorage blocked, fall through */ }
    return DEFAULT_LANG;
  }

  function safeSetLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
  }

  function t(key) {
    var dict = (window.I18N && window.I18N[state.lang]) || {};
    return dict[key] || '';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function escapeAttr(s) {
    return String(s).replace(/"/g, '&quot;');
  }

  function padIndex(n) {
    return n < 10 ? '0' + n : String(n);
  }

  /* SAFETY: innerHTML below is safe because all I18N values are hardcoded in
   * the source dictionary (assets/js/i18n.js); never accept user input here. */
  function applyI18n() {
    document.documentElement.setAttribute('lang', state.lang);
    document.title = t('meta.title');
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t('meta.description'));
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (el.id === 'copy-email-label' && state.isCopied) {
        el.innerHTML = t('contact.copied');
        return;
      }
      el.innerHTML = t(key);
    });
    /* data-i18n-attr value format: "<attribute>:<i18n.key>"; e.g. "aria-label:nav.ariaMain" */
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      var spec = el.getAttribute('data-i18n-attr');
      var idx = spec.indexOf(':');
      if (idx <= 0) return;
      var attr = spec.slice(0, idx).trim();
      var key = spec.slice(idx + 1).trim();
      el.setAttribute(attr, t(key));
    });
  }

  function syncLangButtons() {
    document.querySelectorAll('.nav__lang-btn').forEach(function (btn) {
      var on = btn.getAttribute('data-lang') === state.lang;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function setLang(lang) {
    if (lang !== 'en' && lang !== 'zh') return;
    state.lang = lang;
    safeSetLang(lang);
    syncLangButtons();
    applyI18n();
    renderHeroMosaic();
    renderFeatured(state.activeIndex);
    renderThumbs();
  }

  function renderHeroMosaic() {
    var container = document.getElementById('hero-mosaic');
    var games = window.GAMES || [];
    if (!container || !games.length) return;

    /* Map visual slots: main center = index 0 (Tile Garden Match), surrounding = 1..6 */
    var slots = [
      { idx: 1, cls: 'hero-tile--1' },
      { idx: 2, cls: 'hero-tile--2' },
      { idx: 4, cls: 'hero-tile--3' },
      { idx: 0, cls: 'hero-tile--main' },
      { idx: 3, cls: 'hero-tile--4' },
      { idx: 5, cls: 'hero-tile--5' },
      { idx: 6, cls: 'hero-tile--6' }
    ];

    container.innerHTML = '';
    slots.forEach(function (slot) {
      var g = games[slot.idx];
      if (!g) return;
      var name = g.name[state.lang];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hero-tile ' + slot.cls + (slot.idx === state.activeIndex ? ' is-selected' : '');
      btn.setAttribute('aria-label', name);
      btn.setAttribute('title', name);
      btn.style.backgroundImage = g.iconGradient;

      var img = new Image();
      img.onload = function () {
        btn.style.backgroundImage = 'url(' + g.icon + ')';
      };
      img.src = g.icon;

      btn.addEventListener('click', function () {
        selectGame(slot.idx);
        var gamesSection = document.getElementById('games');
        if (gamesSection) {
          gamesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });

      container.appendChild(btn);
    });
  }

  function renderFeatured(index) {
    var container = document.getElementById('featured');
    var card = document.getElementById('featured-card');
    if (!container) return;
    var games = window.GAMES || [];
    if (!games.length) return;
    var i = Math.max(0, Math.min(index, games.length - 1));
    state.activeIndex = i;
    var g = games[i];
    var name = g.name[state.lang];
    var tagline = g.tagline[state.lang];
    var category = g.category[state.lang];
    var pill = padIndex(i + 1) + ' / ' + padIndex(games.length) + ' · ' + category;
    var hasUrl = !!g.appStoreUrl;
    var ctaLabel = hasUrl ? t('games.cta') : t('games.ctaDisabled');
    var accent = g.accent || '#ff7a3c';

    if (card) {
      card.style.setProperty('--game-accent', accent);
    }

    var arrowIcon =
      '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
        '<path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';

    var prevSvg =
      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
        '<path d="M10 3.5L5.5 8 10 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';

    var nextSvg =
      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
        '<path d="M6 3.5L10.5 8 6 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';

    container.innerHTML =
      '<div class="featured__media">' +
        '<div class="featured__icon" id="featured-icon" style="background-image: ' + g.iconGradient + ';" role="img" aria-label="' + escapeAttr(name) + '"></div>' +
      '</div>' +
      '<div class="featured__info">' +
        '<div class="featured__meta">' +
          '<span class="featured__pill">' + escapeHtml(pill) + '</span>' +
          '<span class="featured__platform">' + escapeHtml(t('games.platform')) + '</span>' +
        '</div>' +
        '<h3 class="featured__name">' + escapeHtml(name) + '</h3>' +
        '<p class="featured__tagline">' + escapeHtml(tagline) + '</p>' +
        '<div class="featured__actions">' +
          (hasUrl
            ? '<a class="featured__cta" href="' + escapeAttr(g.appStoreUrl) + '" target="_blank" rel="noopener"><span>' + escapeHtml(ctaLabel) + '</span>' + arrowIcon + '</a>'
            : '<span class="featured__cta is-disabled" aria-disabled="true">' + escapeHtml(ctaLabel) + '</span>') +
          '<div class="featured__nav">' +
            '<button class="featured__step" type="button" id="featured-prev" aria-label="' + escapeAttr(t('games.prevAria')) + '">' + prevSvg + '</button>' +
            '<button class="featured__step" type="button" id="featured-next" aria-label="' + escapeAttr(t('games.nextAria')) + '">' + nextSvg + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var prevBtn = document.getElementById('featured-prev');
    var nextBtn = document.getElementById('featured-next');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        var nextIdx = (state.activeIndex - 1 + games.length) % games.length;
        selectGame(nextIdx);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        var nextIdx = (state.activeIndex + 1) % games.length;
        selectGame(nextIdx);
      });
    }

    /* Try to load actual icon, fallback to gradient on error */
    var icon = new Image();
    icon.onload = function () {
      var el = document.getElementById('featured-icon');
      if (el) {
        el.style.backgroundImage = 'url(' + g.icon + ')';
      }
    };
    icon.onerror = function () { /* keep gradient */ };
    icon.src = g.icon;
  }

  function renderThumbs() {
    var container = document.getElementById('thumbs');
    if (!container) return;
    var games = window.GAMES || [];
    container.innerHTML = '';

    games.forEach(function (g, idx) {
      var name = g.name[state.lang];
      var cat = g.category[state.lang];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thumb' + (idx === state.activeIndex ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === state.activeIndex ? 'true' : 'false');
      btn.setAttribute('aria-label', name);
      btn.setAttribute('data-index', String(idx));
      btn.style.setProperty('--thumb-accent', g.accent || '#ff7a3c');

      btn.innerHTML =
        '<span class="thumb__icon" style="background-image: ' + g.iconGradient + ';"></span>' +
        '<span class="thumb__body">' +
          '<span class="thumb__name">' + escapeHtml(name) + '</span>' +
          '<span class="thumb__cat">' + escapeHtml(cat) + '</span>' +
        '</span>';

      var iconEl = btn.querySelector('.thumb__icon');
      var img = new Image();
      img.onload = function () {
        if (iconEl) iconEl.style.backgroundImage = 'url(' + g.icon + ')';
      };
      img.src = g.icon;

      btn.addEventListener('click', function () {
        selectGame(idx);
      });

      btn.addEventListener('keydown', function (ev) {
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
          ev.preventDefault();
          var next = (idx + 1) % games.length;
          selectGame(next);
          var nextBtn = container.querySelector('[data-index="' + next + '"]');
          if (nextBtn) nextBtn.focus();
        } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
          ev.preventDefault();
          var prev = (idx - 1 + games.length) % games.length;
          selectGame(prev);
          var prevBtn = container.querySelector('[data-index="' + prev + '"]');
          if (prevBtn) prevBtn.focus();
        }
      });

      container.appendChild(btn);
    });
  }

  function selectGame(idx) {
    var games = window.GAMES || [];
    if (!games.length) return;
    var safeIdx = ((idx % games.length) + games.length) % games.length;
    state.activeIndex = safeIdx;

    document.querySelectorAll('.thumb').forEach(function (el, i) {
      var on = i === safeIdx;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    /* Sync hero mosaic highlight */
    renderHeroMosaic();

    /* Fade out current, then snap to new (cancellable on rapid clicks) */
    var icon = document.getElementById('featured-icon');
    var info = document.querySelector('.featured__info');
    if (icon) icon.classList.add('is-fading');
    if (info) info.classList.add('is-fading');
    if (state.fadeTimer !== null) clearTimeout(state.fadeTimer);
    state.fadeTimer = setTimeout(function () {
      renderFeatured(safeIdx);
      state.fadeTimer = null;
    }, 160);
  }

  function setupCopyEmail() {
    var btn = document.getElementById('copy-email-btn');
    var label = document.getElementById('copy-email-label');
    if (!btn || !label) return;

    btn.addEventListener('click', function () {
      var email = btn.getAttribute('data-email') || 'jvgcgame@163.com';
      var markCopied = function () {
        state.isCopied = true;
        btn.classList.add('is-copied');
        label.textContent = t('contact.copied') || 'Copied!';
        if (state.copyTimer !== null) clearTimeout(state.copyTimer);
        state.copyTimer = setTimeout(function () {
          state.isCopied = false;
          btn.classList.remove('is-copied');
          label.textContent = t('contact.copy') || 'Copy email';
          state.copyTimer = null;
        }, 2000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(markCopied).catch(function () {
          fallbackCopy(email);
          markCopied();
        });
      } else {
        fallbackCopy(email);
        markCopied();
      }
    });
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) { /* ignore */ }
  }

  function updateHeroStats() {
    var el = document.getElementById('hero-titles-count');
    if (el && Array.isArray(window.GAMES)) {
      el.textContent = String(window.GAMES.length);
    }
  }

  function init() {
    state.lang = safeGetLang();
    syncLangButtons();
    applyI18n();
    updateHeroStats();

    document.querySelectorAll('.nav__lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setLang(btn.getAttribute('data-lang'));
      });
    });

    setupCopyEmail();
    renderHeroMosaic();
    renderThumbs();
    renderFeatured(state.activeIndex);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
