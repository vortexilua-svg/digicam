/**
 * DIGITAL DECAY — MY ARCHIVE & FULLSCREEN VIEWER
 */

const ArchiveGallery = (() => {
  const archiveGrid = document.getElementById('archive-grid');
  const archiveEmpty = document.getElementById('archive-empty');
  const archiveBadge = document.getElementById('archive-badge');
  const archiveCountLabel = document.getElementById('archive-count-label');
  const lastThumbPreview = document.getElementById('last-thumb-preview');
  const lastThumbPlaceholder = document.getElementById('last-thumb-placeholder');

  // Fullscreen Viewer Elements
  const fsModal = document.getElementById('fullscreen-modal');
  const fsFilename = document.getElementById('fs-filename');
  const fsDetails = document.getElementById('fs-details');
  const fsImage = document.getElementById('fs-image');
  const fsCloseBtn = document.getElementById('fs-close-btn');
  const fsDownloadBtn = document.getElementById('fs-download-btn');
  const fsDeleteBtn = document.getElementById('fs-delete-btn');

  let activePhoto = null;

  async function refresh() {
    try {
      const photos = await DecayStorage.getAllPhotos();
      archiveBadge.textContent = photos.length;
      archiveCountLabel.textContent = `${photos.length} FILE${photos.length === 1 ? '' : 'S'}`;

      // Update camera deck thumbnail shortcut
      if (photos.length > 0) {
        lastThumbPreview.src = photos[0].dataUrl;
        lastThumbPreview.classList.remove('hidden');
        lastThumbPlaceholder.classList.add('hidden');
      } else {
        lastThumbPreview.classList.add('hidden');
        lastThumbPlaceholder.classList.remove('hidden');
      }

      archiveGrid.innerHTML = '';

      if (photos.length === 0) {
        archiveEmpty.classList.remove('hidden');
        return;
      }

      archiveEmpty.classList.add('hidden');

      photos.forEach((photo) => {
        const card = document.createElement('article');
        card.className = 'archive-card';
        card.innerHTML = `
          <div class="archive-thumb-wrap">
            <img src="${photo.dataUrl}" alt="${photo.filename}" loading="lazy" />
          </div>
          <div class="archive-meta">
            <span class="archive-fname">${photo.filename}</span>
            <span class="archive-filter">${photo.filterName}</span>
            <span class="archive-time">${photo.timestamp}</span>
          </div>
        `;
        card.addEventListener('click', () => openFullscreen(photo));
        archiveGrid.appendChild(card);
      });
    } catch (err) {
      console.error('Failed to load IndexedDB archive:', err);
    }
  }

  function openFullscreen(photo) {
    activePhoto = photo;
    fsFilename.textContent = photo.filename;
    fsDetails.textContent = `${photo.filterCategory} // ${photo.filterName} // ${photo.timestamp}`;
    fsImage.src = photo.dataUrl;
    fsModal.classList.remove('hidden');
  }

  function closeFullscreen() {
    activePhoto = null;
    fsModal.classList.add('hidden');
    fsImage.src = '';
  }

  fsCloseBtn.addEventListener('click', closeFullscreen);

  fsDownloadBtn.addEventListener('click', () => {
    if (!activePhoto) return;
    DecayStorage.triggerDownload(activePhoto.dataUrl, activePhoto.filename);
  });

  fsDeleteBtn.addEventListener('click', async () => {
    if (!activePhoto) return;
    const confirmed = window.confirm(
      `PERMANENTLY DELETE ${activePhoto.filename} FROM LOCAL ARCHIVE?`
    );
    if (!confirmed) return;

    await DecayStorage.deletePhoto(activePhoto.id);
    closeFullscreen();
    await refresh();
  });

  return {
    refresh
  };
})();
