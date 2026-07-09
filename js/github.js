/**
 * Engineering Hub – GitHub Page Script
 * Search filtering + real client-side pagination for GitHub profile cards.
 */
(function () {
  'use strict';

  const CARDS_PER_PAGE = 3;   // 3 cards per page → max 3 pages with current data
  const MAX_PAGE_BTNS  = 3;   // never show more than 3 numbered buttons

  let currentPage = 1;

  const searchInput  = document.getElementById('github-search');
  const noResults    = document.getElementById('github-no-results');
  const allCards     = Array.from(document.querySelectorAll('#github-grid .project-card[data-name]'));
  const gridEl       = document.getElementById('github-grid');

  const paginationNav   = document.getElementById('github-pagination');
  const prevBtn         = document.getElementById('github-pagination-prev');
  const nextBtn         = document.getElementById('github-pagination-next');
  const numbersSpan     = document.getElementById('github-pagination-numbers');

  // Make the numbers span a flex row (same fix as videos pagination)
  if (numbersSpan) {
    numbersSpan.style.display    = 'inline-flex';
    numbersSpan.style.alignItems = 'center';
    numbersSpan.style.gap        = '8px';
  }

  /** Returns the subset of cards that match the current search query. */
  function getFilteredCards() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    return allCards.filter(card => {
      const name = (card.dataset.name || '').toLowerCase();
      return !query || name.includes(query);
    });
  }

  /** Show only the cards for currentPage, hide the rest. */
  function renderPage() {
    const filtered   = getFilteredCards();
    const totalPages = Math.ceil(filtered.length / CARDS_PER_PAGE);

    // Clamp page
    if (currentPage > totalPages && totalPages > 0) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const startIdx = (currentPage - 1) * CARDS_PER_PAGE;
    const pageSet  = new Set(filtered.slice(startIdx, startIdx + CARDS_PER_PAGE));

    // Show/hide every card based on whether it's in the current page slice
    allCards.forEach(card => {
      card.style.display = pageSet.has(card) ? '' : 'none';
    });

    // No results message
    if (noResults) {
      noResults.style.display = filtered.length === 0 ? 'block' : 'none';
    }

    renderPagination(filtered.length);
  }

  /** Build pagination controls based on total visible card count. */
  function renderPagination(totalCount) {
    if (!prevBtn || !nextBtn || !numbersSpan) return;

    const totalPages = Math.ceil(totalCount / CARDS_PER_PAGE);

    // Hide the whole nav if everything fits on one page
    if (paginationNav) {
      paginationNav.style.display = totalPages <= 1 ? 'none' : '';
    }

    // Prev / Next states
    prevBtn.disabled = (currentPage === 1);
    nextBtn.disabled = (currentPage === totalPages || totalPages === 0);

    // Generate numbered buttons (cap at MAX_PAGE_BTNS = 3)
    numbersSpan.innerHTML = '';

    const startPage = Math.max(1, Math.min(currentPage - Math.floor(MAX_PAGE_BTNS / 2), totalPages - MAX_PAGE_BTNS + 1));
    const endPage   = Math.min(totalPages, startPage + MAX_PAGE_BTNS - 1);

    for (let p = startPage; p <= endPage; p++) {
      const btn = document.createElement('button');
      btn.className = 'pagination-btn' + (p === currentPage ? ' active' : '');
      btn.textContent = p;
      btn.setAttribute('aria-label', `Page ${p}`);
      if (p === currentPage) btn.setAttribute('aria-current', 'page');

      btn.addEventListener('click', function () {
        currentPage = p;
        renderPage();
        if (gridEl) gridEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });

      numbersSpan.appendChild(btn);
    }
  }

  // ── Event wiring ──

  // Search — reset to page 1 on new query
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      currentPage = 1;
      renderPage();
    });
  }

  // Prev button
  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      if (currentPage > 1) {
        currentPage--;
        renderPage();
        if (gridEl) gridEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  // Next button
  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      currentPage++;
      renderPage();
      if (gridEl) gridEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // Filter chips (if ever added to GitHub page)
  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', function () {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      this.classList.add('active');
      currentPage = 1;
      renderPage();
    });
  });

  // Initial render
  renderPage();

})();
