/**
 * Engineering Hub – Kaggle Page Script
 * Handles document viewer modal for local DOCX reports.
 */
(function () {
  'use strict';

  const modal = document.getElementById('doc-modal');
  const modalOverlay = document.getElementById('doc-modal-overlay');
  const modalClose = document.getElementById('doc-modal-close');
  const modalTitle = document.getElementById('doc-modal-title');
  const modalContent = document.getElementById('doc-modal-content');
  const modalLoading = document.getElementById('doc-modal-loading');
  const modalDownload = document.getElementById('doc-modal-download');

  // Format filename into a readable title
  function formatTitle(filename) {
    return filename
      .replace('.docx', '')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase());
  }

  // Open the document modal
  async function openDoc(filename) {
    if (!modal) return;

    // Set title and download link (static path — works on Netlify)
    modalTitle.textContent = formatTitle(filename);
    modalDownload.href = 'Kaggle/' + filename;
    modalDownload.setAttribute('download', filename);

    // Show modal with loading state
    modalContent.innerHTML = '';
    modalLoading.style.display = 'flex';
    modal.style.display = 'flex';
    document.body.classList.add('modal-open');
    setTimeout(() => modal.classList.add('open'), 10);

    // ── Strategy 1: Client-side rendering via mammoth.js (works on Netlify) ──
    // mammoth is loaded from CDN in kaggle.html <head>
    if (window.mammoth) {
      try {
        const fileResponse = await fetch('Kaggle/' + encodeURIComponent(filename));
        if (!fileResponse.ok) throw new Error('File not found');
        const arrayBuffer = await fileResponse.arrayBuffer();
        const result = await window.mammoth.convertToHtml({ arrayBuffer });
        modalLoading.style.display = 'none';
        modalContent.innerHTML = result.value || '<p>No content found in this document.</p>';
        return; // success — stop here
      } catch (clientErr) {
        console.warn('Mammoth client-side render failed:', clientErr.message);
        // fall through to server strategy
      }
    }

    // ── Strategy 2: Express server endpoint (works when running locally) ──
    try {
      const response = await fetch('/api/document/' + encodeURIComponent(filename));
      if (!response.ok) throw new Error('Server not available');
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      modalLoading.style.display = 'none';
      modalContent.innerHTML = data.html || '<p>No content found in this document.</p>';
    } catch (err) {
      // ── Strategy 3: Graceful error with download option ──
      modalLoading.style.display = 'none';
      modalContent.innerHTML = `
        <div style="text-align:center; padding:48px 32px; font-family:var(--font-family);">
          <span class="material-symbols-outlined" style="font-size:56px; color:var(--color-primary); display:block; margin-bottom:16px; opacity:0.5;">description</span>
          <h3 style="color:var(--color-primary); font-weight:700; margin-bottom:8px;">${formatTitle(filename)}</h3>
          <p style="color:var(--color-secondary); font-size:14px; margin-bottom:8px; line-height:1.6;">
            Unable to render this document in the browser.
          </p>
          <p style="color:var(--color-secondary); font-size:13px; opacity:0.7;">
            Use the <strong>Download</strong> button above to open it.
          </p>
        </div>`;
    }
  }

  // Close the document modal
  function closeDoc() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.classList.remove('modal-open');
    setTimeout(() => {
      modal.style.display = 'none';
      modalContent.innerHTML = '';
    }, 300);
  }

  // Bind doc card clicks
  document.querySelectorAll('.doc-card').forEach(card => {
    card.addEventListener('click', () => openDoc(card.dataset.doc));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDoc(card.dataset.doc);
      }
    });
  });

  // Close triggers
  if (modalClose) modalClose.addEventListener('click', closeDoc);
  if (modalOverlay) modalOverlay.addEventListener('click', closeDoc);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeDoc();
  });

})();
