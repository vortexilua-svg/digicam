/**
 * DIGITAL DECAY — CAMERA SYSTEM & UI CONTROLLER
 * Supports Android Chrome & iOS Safari via WebRTC getUserMedia + Canvas API.
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Navigation Elements
  const navBtns = document.querySelectorAll('.nav-btn');
  const views = document.querySelectorAll('.view-section');
  const quickArchiveBtn = document.getElementById('quick-archive-btn');

  // Camera & Canvas Elements
  const video = document.getElementById('camera-video');
  const liveCanvas = document.getElementById('live-canvas');
  const flashOverlay = document.getElementById('flash-overlay');
  const fallbackPane = document.getElementById('camera-fallback');
  const fallbackMsg = document.getElementById('fallback-message');
  const retryCameraBtn = document.getElementById('retry-camera-btn');
  const fallbackFileInput = document.getElementById('fallback-file-input');

  // OSD & Hardware Controls
  const activeFilterOsd = document.getElementById('active-filter-osd');
  const liveTimestampEl = document.getElementById('live-timestamp');
  const devTimestampEl = document.getElementById('dev-timestamp');
  const photoCounterEl = document.getElementById('photo-counter');
  const cameraModeLabel = document.getElementById('camera-mode-label');
  const timerBtn = document.getElementById('timer-btn');
  const timerValEl = document.getElementById('timer-val');
  const compareBtn = document.getElementById('compare-btn');
  const compareValEl = document.getElementById('compare-val');
  const compareBadge = document.getElementById('compare-badge');
  const timestampToggleBtn = document.getElementById('timestamp-toggle-btn');
  const stampValEl = document.getElementById('stamp-val');
  const switchCamBtn = document.getElementById('switch-cam-btn');
  const flashModeBtn = document.getElementById('flash-mode-btn');
  const flashValEl = document.getElementById('flash-val');
  const shutterBtn = document.getElementById('shutter-btn');
  const countdownDisplay = document.getElementById('countdown-display');

  // Zoom Controls
  const zoomBar = document.getElementById('zoom-control-bar');
  const zoomSlider = document.getElementById('zoom-slider');
  const zoomValEl = document.getElementById('zoom-val');

  // Filter Selector Elements
  const categoryBtns = document.querySelectorAll('.cat-btn');
  const filterStrip = document.getElementById('filter-strip');

  // Post-Capture Review Elements
  const reviewModal = document.getElementById('review-modal');
  const reviewCanvas = document.getElementById('review-canvas');
  const reviewFilenameEl = document.getElementById('review-filename');
  const reviewFilterTagEl = document.getElementById('review-filter-tag');
  const reviewFilterSelect = document.getElementById('review-filter-select');
  const retakeBtn = document.getElementById('retake-btn');
  const downloadDirectBtn = document.getElementById('download-direct-btn');
  const saveArchiveBtn = document.getElementById('save-archive-btn');

  // App State
  let mediaStream = null;
  let videoTrack = null;
  let facingMode = 'environment'; // 'environment' (rear) or 'user' (front)
  let currentCategory = 'Y2K';
  let currentFilter = SIGNATURE_FILTERS[0];
  let timerSeconds = 0; // 0, 3, 5
  let isComparingOriginal = false;
  let burnTimestamp = true;
  let flashEnabled = true;
  let isCountingDown = false;
  let animFrameId = null;

  // Captured Frame Buffer (Raw offscreen canvas so filter can be changed post-capture)
  const rawCaptureCanvas = document.createElement('canvas');
  let capturedMetadata = null;

  // ==================== CLOCK & COUNTER ====================
  function formatDigicamStamp(date = new Date()) {
    const yy = String(date.getFullYear()).slice(-2);
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `'${yy} ${mm} ${dd} ${hh}:${min}`;
  }

  function updateClocks() {
    const now = new Date();
    liveTimestampEl.textContent = formatDigicamStamp(now);
    if (devTimestampEl) {
      devTimestampEl.textContent = now.toISOString().replace('T', ' ').slice(0, 19);
    }
  }
  updateClocks();
  setInterval(updateClocks, 1000);

  function updatePhotoCounterDisplay() {
    const seq = DecayStorage.getNextSequenceNumber();
    photoCounterEl.textContent = String(seq).padStart(4, '0');
  }
  updatePhotoCounterDisplay();

  // ==================== NAVIGATION ====================
  function switchView(targetId) {
    views.forEach((v) => v.classList.toggle('active', v.id === targetId));
    navBtns.forEach((btn) => {
      const active = btn.dataset.view === targetId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (targetId === 'archive-view') {
      ArchiveGallery.refresh();
    }
  }

  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
  quickArchiveBtn.addEventListener('click', () => switchView('archive-view'));

  // ==================== FILTER UI SETUP ====================
  function populateReviewDropdown() {
    reviewFilterSelect.innerHTML = '';
    SIGNATURE_FILTERS.forEach((f) => {
      const opt = document.createElement('option');
      opt.value = f.id;
      opt.textContent = `[${f.category}] ${f.name}`;
      reviewFilterSelect.appendChild(opt);
    });
  }
  populateReviewDropdown();

  function selectFilter(filterObj) {
    currentFilter = filterObj;
    activeFilterOsd.textContent = `${filterObj.category} // ${filterObj.name}`;
    document.querySelectorAll('.filter-chip').forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.id === filterObj.id);
    });
  }

  function renderFilterStrip(category) {
    currentCategory = category;
    categoryBtns.forEach((b) => b.classList.toggle('active', b.dataset.cat === category));

    const list = FilterEngine.getFiltersByCategory(category);
    filterStrip.innerHTML = '';

    list.forEach((filter) => {
      const btn = document.createElement('button');
      btn.className = `filter-chip ${filter.id === currentFilter.id ? 'active' : ''}`;
      btn.dataset.id = filter.id;
      btn.innerHTML = `
        <span class="chip-code">${filter.code}</span>
        <span>${filter.name}</span>
      `;
      btn.addEventListener('click', () => {
        if (isComparingOriginal) toggleCompareOriginal(false);
        selectFilter(filter);
      });
      filterStrip.appendChild(btn);
    });
  }

  categoryBtns.forEach((btn) => {
    btn.addEventListener('click', () => renderFilterStrip(btn.dataset.cat));
  });
  renderFilterStrip('Y2K');

  // ==================== WEBRTC CAMERA INITIALIZATION ====================
  function stopStream() {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
      mediaStream = null;
      videoTrack = null;
    }
  }

  function setupZoomIfSupported(track) {
    if (!track || typeof track.getCapabilities !== 'function') {
      zoomBar.classList.add('hidden');
      return;
    }

    const capabilities = track.getCapabilities();
    if (capabilities && capabilities.zoom) {
      zoomSlider.min = capabilities.zoom.min || 1;
      zoomSlider.max = Math.min(capabilities.zoom.max || 4, 8);
      zoomSlider.step = capabilities.zoom.step || 0.1;
      zoomSlider.value = capabilities.zoom.min || 1;
      zoomValEl.textContent = `${Number(zoomSlider.value).toFixed(1)}x`;
      zoomBar.classList.remove('hidden');
    } else {
      zoomBar.classList.add('hidden');
    }
  }

  zoomSlider.addEventListener('input', async () => {
    const val = parseFloat(zoomSlider.value);
    zoomValEl.textContent = `${val.toFixed(1)}x`;
    if (videoTrack) {
      try {
        await videoTrack.applyConstraints({ advanced: [{ zoom: val }] });
      } catch (e) {
        console.warn('Zoom constraint rejected:', e);
      }
    }
  });

  async function initCamera() {
    stopStream();
    fallbackPane.classList.add('hidden');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      fallbackMsg.textContent =
        'Your browser does not support WebRTC getUserMedia, or the site is not opened via HTTPS / localhost.';
      fallbackPane.classList.remove('hidden');
      return;
    }

    const constraints = {
      audio: false,
      video: {
        facingMode: { ideal: facingMode },
        width: { ideal: 1920 },
        height: { ideal: 1440 }
      }
    };

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      video.srcObject = mediaStream;
      await video.play();

      videoTrack = mediaStream.getVideoTracks()[0];
      const settings = videoTrack.getSettings ? videoTrack.getSettings() : {};
      cameraModeLabel.textContent =
        settings.facingMode === 'user' || facingMode === 'user' ? 'FRONT-CCD' : 'REAR-CCD';

      setupZoomIfSupported(videoTrack);

      // Set optimized live preview resolution (keeps 60fps smooth on mobile)
      const natW = video.videoWidth || 1280;
      const natH = video.videoHeight || 960;
      const previewScale = Math.min(1, 640 / Math.max(natW, natH));
      liveCanvas.width = Math.round(natW * previewScale);
      liveCanvas.height = Math.round(natH * previewScale);

      startLiveLoop();
    } catch (err) {
      console.error('Camera access error:', err);
      fallbackMsg.textContent = `Camera sensor unavailable (${err.name}). Grant camera permission or load a local image below.`;
      fallbackPane.classList.remove('hidden');
    }
  }

  function startLiveLoop() {
    let lastRender = 0;
    const targetInterval = 1000 / 30; // Smooth 30fps cap to preserve mobile battery & thermal headroom

    function loop(now) {
      animFrameId = requestAnimationFrame(loop);
      if (now - lastRender < targetInterval) return;
      lastRender = now;

      if (video.readyState >= video.HAVE_CURRENT_DATA) {
        FilterEngine.renderFrame({
          source: video,
          targetCanvas: liveCanvas,
          filter: currentFilter,
          bypass: isComparingOriginal,
          mirror: facingMode === 'user',
          burnTimestamp: false,
          highQuality: false
        });
      }
    }
    animFrameId = requestAnimationFrame(loop);
  }

  // Fallback local image loader if user has no camera / denies permission
  fallbackFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      openReviewWithSource(img, false);
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  });

  retryCameraBtn.addEventListener('click', initCamera);

  // ==================== HARDWARE BUTTON CONTROLS ====================
  switchCamBtn.addEventListener('click', () => {
    facingMode = facingMode === 'environment' ? 'user' : 'environment';
    initCamera();
  });

  timerBtn.addEventListener('click', () => {
    timerSeconds = timerSeconds === 0 ? 3 : timerSeconds === 3 ? 5 : 0;
    timerValEl.textContent = timerSeconds === 0 ? 'OFF' : `${timerSeconds}S`;
    timerBtn.classList.toggle('active', timerSeconds > 0);
  });

  function toggleCompareOriginal(forceState) {
    isComparingOriginal = typeof forceState === 'boolean' ? forceState : !isComparingOriginal;
    compareValEl.textContent = isComparingOriginal ? 'ON' : 'OFF';
    compareBtn.classList.toggle('active', isComparingOriginal);
    compareBadge.classList.toggle('hidden', !isComparingOriginal);
  }
  compareBtn.addEventListener('click', () => toggleCompareOriginal());

  timestampToggleBtn.addEventListener('click', () => {
    burnTimestamp = !burnTimestamp;
    stampValEl.textContent = burnTimestamp ? 'ON' : 'OFF';
    timestampToggleBtn.classList.toggle('active', burnTimestamp);
  });

  flashModeBtn.addEventListener('click', () => {
    flashEnabled = !flashEnabled;
    flashValEl.textContent = flashEnabled ? 'ON' : 'OFF';
  });

  // ==================== SHUTTER & CAPTURE PIPELINE ====================
  function triggerFlashAnimation() {
    if (!flashEnabled) return;
    flashOverlay.classList.add('active');
    setTimeout(() => flashOverlay.classList.remove('active'), 160);
  }

  function playShutterBeep() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1040, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (_) {
      // Ignore if audio context blocked
    }
  }

  function capturePhotoNow() {
    if (!video || video.readyState < video.HAVE_CURRENT_DATA) return;

    triggerFlashAnimation();
    playShutterBeep();

    openReviewWithSource(video, facingMode === 'user');
  }

  function openReviewWithSource(sourceEl, isMirrored) {
    const srcW = sourceEl.videoWidth || sourceEl.naturalWidth || 1280;
    const srcH = sourceEl.videoHeight || sourceEl.naturalHeight || 960;

    // Store clean unedited capture in rawCaptureCanvas at full sensor resolution
    rawCaptureCanvas.width = srcW;
    rawCaptureCanvas.height = srcH;
    const rawCtx = rawCaptureCanvas.getContext('2d');
    rawCtx.save();
    if (isMirrored) {
      rawCtx.translate(srcW, 0);
      rawCtx.scale(-1, 1);
    }
    rawCtx.drawImage(sourceEl, 0, 0, srcW, srcH);
    rawCtx.restore();

    const seqNum = DecayStorage.getNextSequenceNumber();
    capturedMetadata = {
      filename: DecayStorage.formatFilename(seqNum),
      timestamp: formatDigicamStamp(new Date()),
      filter: currentFilter
    };

    reviewFilenameEl.textContent = capturedMetadata.filename;
    reviewFilterSelect.value = currentFilter.id;
    renderReviewPreview();
    reviewModal.classList.remove('hidden');
  }

  function renderReviewPreview() {
    if (!capturedMetadata) return;
    reviewCanvas.width = rawCaptureCanvas.width;
    reviewCanvas.height = rawCaptureCanvas.height;
    reviewFilterTagEl.textContent = capturedMetadata.filter.name.toUpperCase();

    FilterEngine.renderFrame({
      source: rawCaptureCanvas,
      targetCanvas: reviewCanvas,
      filter: capturedMetadata.filter,
      bypass: false,
      mirror: false,
      burnTimestamp: burnTimestamp,
      timestampText: capturedMetadata.timestamp,
      highQuality: true
    });
  }

  // Allow switching filter in post-capture preview without retaking photo
  reviewFilterSelect.addEventListener('change', () => {
    const chosen = FilterEngine.getFilterById(reviewFilterSelect.value);
    capturedMetadata.filter = chosen;
    selectFilter(chosen);
    renderFilterStrip(chosen.category);
    renderReviewPreview();
  });

  shutterBtn.addEventListener('click', () => {
    if (isCountingDown) return;

    if (timerSeconds === 0) {
      capturePhotoNow();
      return;
    }

    isCountingDown = true;
    let remaining = timerSeconds;
    countdownDisplay.textContent = remaining;
    countdownDisplay.classList.remove('hidden');

    const interval = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        countdownDisplay.textContent = remaining;
      } else {
        clearInterval(interval);
        countdownDisplay.classList.add('hidden');
        isCountingDown = false;
        capturePhotoNow();
      }
    }, 1000);
  });

  // Retake
  retakeBtn.addEventListener('click', () => {
    reviewModal.classList.add('hidden');
    capturedMetadata = null;
  });

  // Export JPG Helper
  function exportReviewAsJpg() {
    return new Promise((resolve) => {
      const dataUrl = reviewCanvas.toDataURL('image/jpeg', 0.92);
      reviewCanvas.toBlob(
        (blob) => resolve({ blob, dataUrl }),
        'image/jpeg',
        0.92
      );
    });
  }

  // Direct Download JPG
  downloadDirectBtn.addEventListener('click', async () => {
    if (!capturedMetadata) return;
    const { dataUrl } = await exportReviewAsJpg();
    DecayStorage.triggerDownload(dataUrl, capturedMetadata.filename);
  });

  // Save to IndexedDB Archive
  saveArchiveBtn.addEventListener('click', async () => {
    if (!capturedMetadata) return;
    saveArchiveBtn.disabled = true;
    saveArchiveBtn.textContent = 'SAVING...';

    try {
      const { blob, dataUrl } = await exportReviewAsJpg();
      await DecayStorage.savePhoto({
        blob,
        dataUrl,
        filename: capturedMetadata.filename,
        filterName: capturedMetadata.filter.name,
        filterCategory: capturedMetadata.filter.category,
        timestamp: capturedMetadata.timestamp
      });

      updatePhotoCounterDisplay();
      await ArchiveGallery.refresh();
      reviewModal.classList.add('hidden');
      capturedMetadata = null;
    } catch (err) {
      alert('Failed to save photo to local IndexedDB: ' + err.message);
    } finally {
      saveArchiveBtn.disabled = false;
      saveArchiveBtn.textContent = '✓ SAVE TO ARCHIVE';
    }
  });

  // Boot App
  await DecayStorage.openDB();
  await ArchiveGallery.refresh();
  await initCamera();
});
