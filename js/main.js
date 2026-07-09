/**
 * Engineering Hub – Shared JavaScript
 * Handles: drawer open/close, search, filter chips, scroll header shadow.
 * All functions are modular and reusable across every page.
 */

(function () {
  'use strict';

  /* =====================================================
     DRAWER MANAGEMENT
     Works on every page. Opens from left, overlay closes it,
     ESC closes it, body scroll locks while open.
  ===================================================== */

  const drawer       = document.getElementById('site-drawer');
  const overlay      = document.getElementById('drawer-overlay');
  const closeBtnId   = document.getElementById('drawer-close-btn');
  const openBtnId    = document.getElementById('drawer-open-btn');
  const openBtnId2   = document.getElementById('drawer-open-btn-2'); // menu trigger in content

  let drawerOpen = false;

  function openDrawer() {
    if (!drawer || !overlay) return;
    drawer.classList.add('open');
    overlay.classList.add('visible');
    document.body.classList.add('drawer-open');
    drawerOpen = true;

    // Update ARIA
    if (openBtnId) openBtnId.setAttribute('aria-expanded', 'true');
    if (openBtnId2) openBtnId2.setAttribute('aria-expanded', 'true');

    // Focus first nav item for accessibility
    const firstNavItem = drawer.querySelector('.drawer__nav-item');
    if (firstNavItem) firstNavItem.focus();
  }

  function closeDrawer() {
    if (!drawer || !overlay) return;
    drawer.classList.remove('open');
    overlay.classList.remove('visible');
    document.body.classList.remove('drawer-open');
    drawerOpen = false;

    // Update ARIA
    if (openBtnId) openBtnId.setAttribute('aria-expanded', 'false');
    if (openBtnId2) openBtnId2.setAttribute('aria-expanded', 'false');
  }

  // Bind open buttons
  if (openBtnId) openBtnId.addEventListener('click', openDrawer);
  if (openBtnId2) openBtnId2.addEventListener('click', openDrawer);

  // Bind close button inside drawer
  if (closeBtnId) closeBtnId.addEventListener('click', closeDrawer);

  // Overlay click closes drawer
  if (overlay) overlay.addEventListener('click', closeDrawer);

  // ESC key closes drawer
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawerOpen) {
      closeDrawer();
    }
  });

  // Trap focus inside drawer when open (basic a11y)
  if (drawer) {
    drawer.addEventListener('keydown', function (e) {
      if (!drawerOpen) return;
      const focusable = drawer.querySelectorAll(
        'a, button, [tabindex]:not([tabindex="-1"])'
      );
      const first = focusable[0];
      const last  = focusable[focusable.length - 1];
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    });
  }

  /* =====================================================
     HEADER SCROLL SHADOW
     Adds a shadow class when user scrolls past 20px.
  ===================================================== */

  const header = document.getElementById('main-header');

  if (header) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }, { passive: true });
  }

  /* =====================================================
     SEARCH FUNCTIONALITY
     Generic search: pass search input ID, grid ID, no-results ID.
  ===================================================== */

  function initSearch(searchId, gridId, noResultsId, titleSelector) {
    const searchEl    = document.getElementById(searchId);
    const gridEl      = document.getElementById(gridId);
    const noResultsEl = document.getElementById(noResultsId);

    if (!searchEl || !gridEl) return;

    searchEl.addEventListener('input', function () {
      const query = this.value.trim().toLowerCase();
      const cards = gridEl.querySelectorAll('[class*="-card"]');
      let visibleCount = 0;

      cards.forEach(function (card) {
        const titleEl = card.querySelector(titleSelector || 'h3');
        const descEl  = card.querySelector('p');
        const titleText = titleEl ? titleEl.textContent.toLowerCase() : '';
        const descText  = descEl  ? descEl.textContent.toLowerCase()  : '';

        const matches = query === '' || titleText.includes(query) || descText.includes(query);

        card.style.display = matches ? '' : 'none';
        if (matches) visibleCount++;
      });

      if (noResultsEl) {
        noResultsEl.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    });
  }

  /* =====================================================
     FILTER CHIPS FUNCTIONALITY
     Works with data-filter attributes on chip buttons.
     Cards are matched against the text content of their tags.
  ===================================================== */

  function initFilterChips(chipsContainerSelector, gridId, tagSelector) {
    const chipsContainer = document.querySelector(chipsContainerSelector);
    const gridEl         = document.getElementById(gridId);

    if (!chipsContainer || !gridEl) return;

    const chips = chipsContainer.querySelectorAll('.filter-chip');

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        // Deactivate all chips
        chips.forEach(function (c) { c.classList.remove('active'); });
        // Activate clicked chip
        this.classList.add('active');

        const filter = this.dataset.filter;
        const cards  = gridEl.querySelectorAll('[class*="-card"]');

        cards.forEach(function (card) {
          if (filter === 'all') {
            card.style.display = '';
            return;
          }
          // Match against tags or title
          const tags  = card.querySelectorAll(tagSelector || '[class*="tag"]');
          const title = card.querySelector('h3');
          let matches = false;

          tags.forEach(function (tag) {
            if (tag.textContent.toLowerCase().includes(filter.toLowerCase())) {
              matches = true;
            }
          });

          if (title && title.textContent.toLowerCase().includes(filter.toLowerCase())) {
            matches = true;
          }

          card.style.display = matches ? '' : 'none';
        });
      });
    });
  }

  /* =====================================================
     PAGE-SPECIFIC INIT
     Detect which page we're on and init relevant features.
  ===================================================== */

  const page = document.body.dataset.page;

  if (page === 'videos') {
    initSearch('videos-search', 'videos-grid', 'videos-no-results', 'h3');
    initFilterChips('[role="group"][aria-label="Category filters"]', 'videos-grid', 'h3');
  }

  if (page === 'kaggle') {
    initSearch('kaggle-search', 'kaggle-grid', 'kaggle-no-results', 'h3');
    initFilterChips('[role="group"][aria-label="Category filters"]', 'kaggle-grid', 'h3');
  }

  if (page === 'github') {
    initSearch('github-search', 'github-grid', 'github-no-results', 'h3');
    initFilterChips('[role="group"][aria-label="Category filters"]', 'github-grid', '.project-card__tag--primary, .project-card__tag--secondary');
  }

  /* =====================================================
     PAGINATION BUTTONS (visual only — demo state)
  ===================================================== */

  const paginationBtns = document.querySelectorAll('.pagination-btn:not([aria-label="Previous page"]):not([aria-label="Next page"])');

  paginationBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      paginationBtns.forEach(function (b) {
        b.classList.remove('active');
        b.removeAttribute('aria-current');
      });
      this.classList.add('active');
      this.setAttribute('aria-current', 'page');
    });
  });

})();
