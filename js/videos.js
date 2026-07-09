/**
 * Engineering Hub – Videos Page Script
 * Dynamically fetches, categorizes, filters, and plays videos.
 * Supports both Google Drive and YouTube sources.
 */

(function () {
  'use strict';

  // State variables
  let allVideos = [];
  let currentFilter = 'all';
  let searchQuery = '';
  let currentPage = 1;
  const VIDEOS_PER_PAGE = 9;

  // DOM elements
  const gridContainer = document.getElementById('videos-grid');
  const noResultsEl = document.getElementById('videos-no-results');
  const searchInput = document.getElementById('videos-search');
  const filterChips = document.querySelectorAll('.filter-chip');

  // Modal elements
  const modal = document.getElementById('video-modal');
  const modalOverlay = modal ? modal.querySelector('.video-modal__overlay') : null;
  const modalCloseBtn = document.getElementById('video-modal-close');
  const modalIframe = document.getElementById('modal-iframe');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalStaff = document.getElementById('modal-staff');

  // Initialize page
  async function init() {
    setupEvents();
    try {
      await fetchVideos();
    } catch (error) {
      console.error('Initialization failed:', error);
      showErrorState();
    }
  }

  /**
   * Detect whether a video is from Google Drive or YouTube.
   * Returns: 'drive' | 'youtube'
   */
  function getVideoSource(video) {
    if (video.embed_url && video.embed_url.includes('drive.google.com')) return 'drive';
    if (video.watch_url && video.watch_url.includes('drive.google.com')) return 'drive';
    return 'youtube';
  }

  /**
   * Build the correct embed URL for the modal player.
   * Google Drive already has the /preview URL in embed_url.
   * YouTube gets autoplay appended.
   */
  function buildEmbedUrl(video) {
    const source = getVideoSource(video);
    if (source === 'drive') {
      // Google Drive embed: use embed_url as-is (already ends in /preview)
      return video.embed_url || `https://drive.google.com/file/d/${video.video_id}/preview`;
    }
    // YouTube: append autoplay
    const base = video.embed_url || `https://www.youtube.com/embed/${video.video_id}`;
    return `${base}${base.includes('?') ? '&' : '?'}autoplay=1&rel=0`;
  }

  /**
   * Build a thumbnail URL.
   * Google Drive: use Drive thumbnail API (works for publicly shared files).
   * YouTube: use standard img.youtube.com API.
   */
  function buildThumbnailUrl(video) {
    if (video.thumbnail_url) return video.thumbnail_url;
    const source = getVideoSource(video);
    if (source === 'drive') {
      return `https://drive.google.com/thumbnail?id=${video.video_id}&sz=w640`;
    }
    return `https://img.youtube.com/vi/${video.video_id}/maxresdefault.jpg`;
  }

  /**
   * Build fallback thumbnail when primary fails.
   */
  function buildFallbackThumbnailUrl(video) {
    const source = getVideoSource(video);
    if (source === 'drive') {
      return `https://drive.google.com/thumbnail?id=${video.video_id}&sz=w320`;
    }
    return `https://img.youtube.com/vi/${video.video_id}/hqdefault.jpg`;
  }

  // Supabase config — anon key is safe for browser use (read-only public data)
  const SUPABASE_URL = 'https://atvpfbvigdmbtldzjdky.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0dnBmYnZpZ2RtYnRsZHpqZGt5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzOTUzNTAsImV4cCI6MjA5ODk3MTM1MH0.D-oYOXHDYGI4SXK_uY8TwEJ5nZMLAHSEyu0fyYPxmc8';

  // Fetch videos directly from Supabase REST API (works on Netlify & locally without a server)
  async function fetchVideos() {
    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/youtube_videos?select=*&order=created_at.desc`,
        {
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Supabase responded with status ${response.status}: ${errText}`);
      }

      const data = await response.json();

      // Process and categorize each video
      allVideos = data.map(video => {
        const categories = categorizeVideo(video);
        return { ...video, categories };
      });

      renderVideos();
    } catch (error) {
      console.error('Error fetching videos:', error);
      showErrorState(error.message);
    }
  }

  // Smart client-side video categorization based on title and description keywords
  function categorizeVideo(video) {
    const text = `${video.title} ${video.description || ''}`.toLowerCase();
    const categories = [];

    if (text.includes('vision') || text.includes('image') || text.includes('opencv') || text.includes('yolo') || text.includes('cnn') || text.includes('detection')) {
      categories.push('computer vision');
    }
    if (text.includes('nlp') || text.includes('natural language') || text.includes('transformer') || text.includes('llm') || text.includes('translation')) {
      categories.push('nlp');
    }
    if (text.includes('machine learning') || text.includes('neural') || text.includes('classification') || text.includes('regression') || text.includes('deep learning') || text.includes('gradient') || text.includes('big data') || text.includes('analytics') || text.includes('recommendation')) {
      categories.push('machine learning');
    }
    if (text.includes('network') || text.includes('osi') || text.includes('protocol') || text.includes('routing') || text.includes('ip') || text.includes('subnet') || text.includes('switching') || text.includes('tcp') || text.includes('udp') || text.includes('transport') || text.includes('mobile ip') || text.includes('ethernet') || text.includes('essentials')) {
      categories.push('networking');
    }
    if (text.includes('security') || text.includes('hacking') || text.includes('cyber') || text.includes('penetration') || text.includes('cryptography') || text.includes('firewall')) {
      categories.push('security');
    }
    if (text.includes('database') || text.includes('sql') || text.includes('nosql') || text.includes('postgres') || text.includes('query') || text.includes('relational') || text.includes('mongodb')) {
      categories.push('databases');
    }
    if (text.includes('web') || text.includes('html') || text.includes('css') || text.includes('react') || text.includes('javascript') || text.includes('js') || text.includes('service') || text.includes('architecture') || text.includes('wae')) {
      categories.push('web');
    }

    // Default fallback
    if (categories.length === 0) {
      categories.push('general');
    }
    return categories;
  }

  // Display error message in the grid
  function showErrorState(msg) {
    const detail = msg || 'Could not connect to Supabase.';
    if (gridContainer) {
      gridContainer.innerHTML = `
        <div class="video-error-container" style="grid-column: 1 / -1; text-align: center; padding: 64px 24px; font-family: var(--font-family);">
          <span class="material-symbols-outlined" style="font-size: 56px; color: #ea580c; margin-bottom: 20px; display:block;">cloud_off</span>
          <h3 style="color: var(--color-primary); font-weight: 700; margin-bottom: 12px; font-size: 18px;">Could Not Load Videos</h3>
          <p style="color: var(--color-secondary); font-size: 14px; max-width: 520px; margin-inline: auto; line-height: 1.6;">
            ${detail}
          </p>
          <p style="color: var(--color-secondary); font-size: 12px; margin-top: 16px; opacity: 0.7;">
            Please check your internet connection and try refreshing the page.
          </p>
        </div>
      `;
    }
  }

  // Format date string beautifully (e.g., Oct 12, 2024)
  function formatDate(dateStr) {
    if (!dateStr) return 'Recently';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return 'Recently';
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  // Filter, paginate, and render videos to DOM
  function renderVideos() {
    if (!gridContainer) return;

    // Clear skeletons or previous items
    gridContainer.innerHTML = '';

    const filtered = allVideos.filter(video => {
      const matchesSearch = searchQuery === '' ||
        video.title.toLowerCase().includes(searchQuery) ||
        (video.description && video.description.toLowerCase().includes(searchQuery)) ||
        (video.handling_staff && video.handling_staff.toLowerCase().includes(searchQuery));

      const matchesCategory = currentFilter === 'all' ||
        video.categories.includes(currentFilter.toLowerCase());

      return matchesSearch && matchesCategory;
    });

    if (filtered.length === 0) {
      if (noResultsEl) noResultsEl.style.display = 'block';
      renderPagination(0);
      return;
    }

    if (noResultsEl) noResultsEl.style.display = 'none';

    // ── Pagination slice: show only 9 videos for currentPage ──
    const totalPages = Math.ceil(filtered.length / VIDEOS_PER_PAGE);
    // Guard: if currentPage is out of range after filter change, clamp it
    if (currentPage > totalPages) currentPage = totalPages;
    const startIdx = (currentPage - 1) * VIDEOS_PER_PAGE;
    const pageVideos = filtered.slice(startIdx, startIdx + VIDEOS_PER_PAGE);

    pageVideos.forEach((video, index) => {
      const card = document.createElement('article');
      card.className = 'video-card opacity-reveal';
      card.style.animationDelay = `${index * 0.05}s`;
      card.setAttribute('data-id', video.id);

      const thumbnailUrl = buildThumbnailUrl(video);
      const fallbackUrl = buildFallbackThumbnailUrl(video);
      const dateFormatted = formatDate(video.created_at);
      const tagText = video.categories[0].toUpperCase();
      // Drive vs YouTube icon
      const sourceIcon = getVideoSource(video) === 'drive' ? 'video_file' : 'smart_display';

      card.innerHTML = `
        <div class="video-card__thumbnail">
          <img
            src="${thumbnailUrl}"
            alt="${video.title} thumbnail"
            onerror="if(this.src!=='${fallbackUrl}'){this.src='${fallbackUrl}';}else{this.style.display='none';this.parentElement.style.background='#e5e7eb';}"
            loading="lazy"
          />
          <div class="video-card__overlay"></div>
          <div class="video-card__play-btn" aria-hidden="true">
            <div class="video-card__play-icon">
              <span class="material-symbols-outlined" style="font-variation-settings:'FILL' 1;font-size:26px;">play_arrow</span>
            </div>
          </div>
          <span class="video-card__category-badge">${tagText}</span>
          <span class="video-card__source-icon" title="${getVideoSource(video) === 'drive' ? 'Google Drive Video' : 'YouTube Video'}" style="position:absolute;top:8px;right:8px;background:rgba(0,0,0,0.5);border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
            <span class="material-symbols-outlined" style="font-size:15px;color:#fff;">${sourceIcon}</span>
          </span>
        </div>
        <div class="video-card__body">
          <h3 class="video-card__title">${video.title}</h3>
          <p class="video-card__desc">${video.description || 'Department lecture recording.'}</p>
          <div class="video-card__meta">
            <span class="video-card__meta-item">
              <span class="material-symbols-outlined">calendar_month</span> ${dateFormatted}
            </span>
            ${video.handling_staff ? `
              <span class="video-card__meta-item video-card__staff-badge">
                <span class="material-symbols-outlined">person</span> ${video.handling_staff}
              </span>
            ` : ''}
          </div>
        </div>
      `;

      // Click event to trigger the premium modal player
      card.addEventListener('click', () => {
        openVideoPlayer(video);
      });

      gridContainer.appendChild(card);
    });

    // Render pagination controls based on total count
    renderPagination(filtered.length);
  }

  // Build and update the pagination nav
  function renderPagination(totalCount) {
    const prevBtn     = document.getElementById('pagination-prev');
    const nextBtn     = document.getElementById('pagination-next');
    const numbersSpan = document.getElementById('pagination-numbers');
    const paginationNav = document.getElementById('videos-pagination');

    if (!prevBtn || !nextBtn || !numbersSpan) return;

    const totalPages = Math.ceil(totalCount / VIDEOS_PER_PAGE);

    // Hide entire pagination row when there's only 1 page or no results
    if (paginationNav) {
      paginationNav.style.display = totalPages <= 1 ? 'none' : '';
    }

    // ── Prev / Next button states ──
    prevBtn.disabled = (currentPage === 1);
    nextBtn.disabled = (currentPage === totalPages || totalPages === 0);

    // ── Page number buttons ──
    numbersSpan.innerHTML = '';

    // Smart windowing: show at most 5 page buttons around the current page
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage   = Math.min(totalPages, startPage + maxVisible - 1);
    // Adjust startPage if we're near the end
    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let p = startPage; p <= endPage; p++) {
      const btn = document.createElement('button');
      btn.className = 'pagination-btn' + (p === currentPage ? ' active' : '');
      btn.textContent = p;
      btn.setAttribute('aria-label', `Page ${p}`);
      if (p === currentPage) btn.setAttribute('aria-current', 'page');

      btn.addEventListener('click', function () {
        currentPage = p;
        renderVideos();
        // Scroll grid into view smoothly
        if (gridContainer) {
          gridContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      numbersSpan.appendChild(btn);
    }
  }

  // Setup UI event listeners
  function setupEvents() {
    // Search input — reset to page 1 on new query
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        searchQuery = this.value.trim().toLowerCase();
        currentPage = 1;
        renderVideos();
      });
    }

    // Category chips — reset to page 1 on filter change
    filterChips.forEach(chip => {
      const newChip = chip.cloneNode(true);
      chip.parentNode.replaceChild(newChip, chip);

      newChip.addEventListener('click', function () {
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.dataset.filter;
        currentPage = 1;
        renderVideos();
      });
    });

    // Prev / Next buttons
    const prevBtn = document.getElementById('pagination-prev');
    const nextBtn = document.getElementById('pagination-next');

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (currentPage > 1) {
          currentPage--;
          renderVideos();
          if (gridContainer) gridContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        currentPage++;
        renderVideos();
        if (gridContainer) gridContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // Close modal triggers
    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeVideoPlayer);
    }
    if (modalOverlay) {
      modalOverlay.addEventListener('click', closeVideoPlayer);
    }

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
        closeVideoPlayer();
      }
    });
  }

  // Open premium glassmorphic Video Modal
  function openVideoPlayer(video) {
    if (!modal || !modalIframe) return;

    const embedUrl = buildEmbedUrl(video);
    modalIframe.src = embedUrl;

    // Set video details in modal
    if (modalTitle) modalTitle.textContent = video.title;
    if (modalDesc) modalDesc.textContent = video.description || 'Department lecture recording.';
    if (modalStaff) {
      if (video.handling_staff) {
        modalStaff.innerHTML = `<span class="material-symbols-outlined">person</span> Assigned Staff: ${video.handling_staff}`;
        modalStaff.style.display = 'inline-flex';
      } else {
        modalStaff.style.display = 'none';
      }
    }

    // Display modal with animation
    modal.style.display = 'flex';
    // Small timeout to allow browser layout to cycle, enabling smooth CSS transition
    setTimeout(() => {
      modal.classList.add('open');
      document.body.classList.add('modal-open');
    }, 10);
  }

  // Close Video Modal
  function closeVideoPlayer() {
    if (!modal) return;

    modal.classList.remove('open');
    document.body.classList.remove('modal-open');

    // Wait for the transition to finish before changing display and src
    setTimeout(() => {
      modal.style.display = 'none';
      if (modalIframe) modalIframe.src = ''; // Stop video audio playing in background
    }, 300);
  }

  // Run on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
