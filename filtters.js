/**
 * DIGITAL DECAY — SIGNATURE FILTER ENGINE
 * 20 handcrafted presets across Y2K, Alternative Rock, Goth, and Black Metal.
 * Combines CSS/Canvas hardware pre-filtering with pixel-level Highlights, Shadows,
 * Temperature, Color Grading, Vignette, and Film/CCD Grain.
 */

const SIGNATURE_FILTERS = [
  // ==================== Y2K ====================
  {
    id: 'y2k-metallic-dream',
    category: 'Y2K',
    name: 'Metallic Dream',
    code: 'Y2K-01',
    contrast: 1.18,
    saturation: 0.82,
    exposure: 1.08,
    temperature: -14,
    highlights: 22,
    shadows: 10,
    grain: 14,
    vignette: 0.32,
    blur: 0.45,
    grading: { r: 210, g: 222, b: 238, amount: 0.16, tint: 'cool-silver' }
  },
  {
    id: 'y2k-cyber-silver',
    category: 'Y2K',
    name: 'Cyber Silver',
    code: 'Y2K-02',
    contrast: 1.32,
    saturation: 0.45,
    exposure: 1.05,
    temperature: -22,
    highlights: 28,
    shadows: -8,
    grain: 18,
    vignette: 0.38,
    blur: 0.2,
    grading: { r: 195, g: 215, b: 235, amount: 0.22, tint: 'chrome' }
  },
  {
    id: 'y2k-digital-pink',
    category: 'Y2K',
    name: 'Digital Pink',
    code: 'Y2K-03',
    contrast: 1.14,
    saturation: 1.25,
    exposure: 1.1,
    temperature: 12,
    highlights: 18,
    shadows: 12,
    grain: 15,
    vignette: 0.28,
    blur: 0.5,
    grading: { r: 245, g: 165, b: 205, amount: 0.18, tint: 'magenta-ccd' }
  },
  {
    id: 'y2k-chrome-memories',
    category: 'Y2K',
    name: 'Chrome Memories',
    code: 'Y2K-04',
    contrast: 1.26,
    saturation: 0.65,
    exposure: 1.02,
    temperature: -8,
    highlights: 25,
    shadows: 6,
    grain: 20,
    vignette: 0.42,
    blur: 0.35,
    grading: { r: 215, g: 215, b: 225, amount: 0.15, tint: 'liquid-metal' }
  },
  {
    id: 'y2k-2000s-ccd',
    category: 'Y2K',
    name: '2000s CCD',
    code: 'Y2K-05',
    contrast: 1.22,
    saturation: 1.15,
    exposure: 1.06,
    temperature: -10,
    highlights: 20,
    shadows: -5,
    grain: 22,
    vignette: 0.35,
    blur: 0.25,
    grading: { r: 190, g: 225, b: 220, amount: 0.14, tint: 'cyan-ccd' }
  },

  // ==================== ALTERNATIVE ROCK ====================
  {
    id: 'alt-indie-sleaze',
    category: 'ALTERNATIVE ROCK',
    name: 'Indie Sleaze',
    code: 'ALT-01',
    contrast: 1.38,
    saturation: 1.12,
    exposure: 1.12,
    temperature: 14,
    highlights: 30,
    shadows: -18,
    grain: 28,
    vignette: 0.52,
    blur: 0.15,
    grading: { r: 235, g: 210, b: 165, amount: 0.16, tint: 'strobe-amber' }
  },
  {
    id: 'alt-dirty-flash',
    category: 'ALTERNATIVE ROCK',
    name: 'Dirty Flash',
    code: 'ALT-02',
    contrast: 1.45,
    saturation: 0.85,
    exposure: 1.18,
    temperature: 8,
    highlights: 36,
    shadows: -25,
    grain: 32,
    vignette: 0.62,
    blur: 0.1,
    grading: { r: 220, g: 225, b: 195, amount: 0.15, tint: 'harsh-xenon' }
  },
  {
    id: 'alt-underground-gig',
    category: 'ALTERNATIVE ROCK',
    name: 'Underground Gig',
    code: 'ALT-03',
    contrast: 1.35,
    saturation: 1.18,
    exposure: 0.94,
    temperature: 18,
    highlights: 16,
    shadows: -22,
    grain: 34,
    vignette: 0.58,
    blur: 0.3,
    grading: { r: 195, g: 75, b: 85, amount: 0.2, tint: 'stage-crimson' }
  },
  {
    id: 'alt-vintage-grunge',
    category: 'ALTERNATIVE ROCK',
    name: 'Vintage Grunge',
    code: 'ALT-04',
    contrast: 1.24,
    saturation: 0.72,
    exposure: 0.96,
    temperature: 16,
    highlights: -6,
    shadows: 14,
    grain: 30,
    vignette: 0.48,
    blur: 0.3,
    grading: { r: 195, g: 188, b: 152, amount: 0.22, tint: 'olive-tape' }
  },
  {
    id: 'alt-raw-snapshot',
    category: 'ALTERNATIVE ROCK',
    name: 'Raw Snapshot',
    code: 'ALT-05',
    contrast: 1.28,
    saturation: 0.92,
    exposure: 1.03,
    temperature: 6,
    highlights: 15,
    shadows: -10,
    grain: 25,
    vignette: 0.4,
    blur: 0.0,
    grading: { r: 215, g: 205, b: 190, amount: 0.12, tint: 'disposable' }
  },

  // ==================== GOTH ====================
  {
    id: 'goth-gothic-romance',
    category: 'GOTH',
    name: 'Gothic Romance',
    code: 'GTH-01',
    contrast: 1.34,
    saturation: 0.68,
    exposure: 0.92,
    temperature: -12,
    highlights: 10,
    shadows: -20,
    grain: 20,
    vignette: 0.62,
    blur: 0.4,
    grading: { r: 145, g: 45, b: 62, amount: 0.22, tint: 'blood-velvet' }
  },
  {
    id: 'goth-dark-velvet',
    category: 'GOTH',
    name: 'Dark Velvet',
    code: 'GTH-02',
    contrast: 1.4,
    saturation: 0.78,
    exposure: 0.88,
    temperature: -8,
    highlights: 8,
    shadows: -26,
    grain: 22,
    vignette: 0.66,
    blur: 0.35,
    grading: { r: 120, g: 38, b: 58, amount: 0.25, tint: 'burgundy-shadow' }
  },
  {
    id: 'goth-cold-cemetery',
    category: 'GOTH',
    name: 'Cold Cemetery',
    code: 'GTH-03',
    contrast: 1.28,
    saturation: 0.42,
    exposure: 0.94,
    temperature: -26,
    highlights: 12,
    shadows: -14,
    grain: 24,
    vignette: 0.56,
    blur: 0.3,
    grading: { r: 155, g: 185, b: 195, amount: 0.22, tint: 'stone-mist' }
  },
  {
    id: 'goth-midnight-blue',
    category: 'GOTH',
    name: 'Midnight Blue',
    code: 'GTH-04',
    contrast: 1.36,
    saturation: 0.75,
    exposure: 0.86,
    temperature: -30,
    highlights: 14,
    shadows: -22,
    grain: 22,
    vignette: 0.64,
    blur: 0.25,
    grading: { r: 65, g: 95, b: 165, amount: 0.26, tint: 'nocturne' }
  },
  {
    id: 'goth-victorian-noir',
    category: 'GOTH',
    name: 'Victorian Noir',
    code: 'GTH-05',
    contrast: 1.44,
    saturation: 0.22,
    exposure: 0.9,
    temperature: 10,
    highlights: 16,
    shadows: -24,
    grain: 28,
    vignette: 0.7,
    blur: 0.45,
    grading: { r: 185, g: 170, b: 155, amount: 0.2, tint: 'daguerreotype' }
  },

  // ==================== BLACK METAL ====================
  {
    id: 'bm-norwegian-winter',
    category: 'BLACK METAL',
    name: 'Norwegian Winter',
    code: 'BM-01',
    contrast: 1.68,
    saturation: 0.08,
    exposure: 1.04,
    temperature: -28,
    highlights: 32,
    shadows: -34,
    grain: 38,
    vignette: 0.68,
    blur: 0.2,
    grading: { r: 185, g: 205, b: 225, amount: 0.18, tint: 'frost-kvlt' }
  },
  {
    id: 'bm-raw-monochrome',
    category: 'BLACK METAL',
    name: 'Raw Monochrome',
    code: 'BM-02',
    contrast: 1.85,
    saturation: 0.0,
    exposure: 0.98,
    temperature: 0,
    highlights: 35,
    shadows: -42,
    grain: 45,
    vignette: 0.72,
    blur: 0.15,
    grading: { r: 210, g: 210, b: 210, amount: 0.08, tint: 'xerox-zine' }
  },
  {
    id: 'bm-dark-forest',
    category: 'BLACK METAL',
    name: 'Dark Forest',
    code: 'BM-03',
    contrast: 1.54,
    saturation: 0.26,
    exposure: 0.85,
    temperature: -16,
    highlights: 12,
    shadows: -36,
    grain: 36,
    vignette: 0.74,
    blur: 0.35,
    grading: { r: 110, g: 135, b: 120, amount: 0.2, tint: 'pine-abyss' }
  },
  {
    id: 'bm-atmospheric-black',
    category: 'BLACK METAL',
    name: 'Atmospheric Black',
    code: 'BM-04',
    contrast: 1.48,
    saturation: 0.14,
    exposure: 0.88,
    temperature: -18,
    highlights: 20,
    shadows: -28,
    grain: 34,
    vignette: 0.68,
    blur: 0.65,
    grading: { r: 165, g: 175, b: 195, amount: 0.18, tint: 'fog-veil' }
  },
  {
    id: 'bm-underground-darkness',
    category: 'BLACK METAL',
    name: 'Underground Darkness',
    code: 'BM-05',
    contrast: 1.92,
    saturation: 0.0,
    exposure: 0.82,
    temperature: -6,
    highlights: 28,
    shadows: -48,
    grain: 48,
    vignette: 0.8,
    blur: 0.25,
    grading: { r: 180, g: 180, b: 185, amount: 0.1, tint: 'necro-void' }
  }
];

const FilterEngine = (() => {
  // Pre-generate repeatable grain noise buffer for smooth 60fps mobile rendering
  const NOISE_SIZE = 256;
  const noiseBuffer = new Int16Array(NOISE_SIZE * NOISE_SIZE);
  for (let i = 0; i < noiseBuffer.length; i++) {
    noiseBuffer[i] = Math.floor((Math.random() - 0.5) * 255);
  }

  function getFilterById(id) {
    return SIGNATURE_FILTERS.find((f) => f.id === id) || SIGNATURE_FILTERS[0];
  }

  function getFiltersByCategory(category) {
    return SIGNATURE_FILTERS.filter((f) => f.category === category);
  }

  /**
   * Renders source (HTMLVideoElement, HTMLCanvasElement, or HTMLImageElement)
   * onto targetCanvas with full multi-stage filter pipeline.
   *
   * @param {Object} options
   * @param {HTMLElement} options.source - video/image/canvas
   * @param {HTMLCanvasElement} options.targetCanvas
   * @param {Object} options.filter - preset from SIGNATURE_FILTERS
   * @param {boolean} options.bypass - true to render original unedited frame
   * @param {boolean} options.mirror - true for front-facing camera mirror
   * @param {boolean} options.burnTimestamp - burn Y2K orange date stamp onto pixels
   * @param {string} options.timestampText - formatted timestamp string
   * @param {boolean} options.highQuality - true for capture/export, false for fast live preview
   */
  function renderFrame({
    source,
    targetCanvas,
    filter,
    bypass = false,
    mirror = false,
    burnTimestamp = false,
    timestampText = '',
    highQuality = false
  }) {
    const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });
    const w = targetCanvas.width;
    const h = targetCanvas.height;
    if (!w || !h) return;

    ctx.save();

    // 1. Hardware-accelerated base pass (Exposure, Contrast, Saturation, Soft Bloom Blur)
    if (!bypass && filter) {
      const blurPx = highQuality ? filter.blur * 1.4 : filter.blur * 0.8;
      ctx.filter = `brightness(${filter.exposure}) contrast(${filter.contrast}) saturate(${filter.saturation}) blur(${blurPx}px)`;
    } else {
      ctx.filter = 'none';
    }

    if (mirror) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }

    // Center-crop source to match target aspect ratio cleanly
    const srcW = source.videoWidth || source.naturalWidth || source.width;
    const srcH = source.videoHeight || source.naturalHeight || source.height;
    if (srcW && srcH) {
      const targetRatio = w / h;
      const srcRatio = srcW / srcH;
      let sx = 0, sy = 0, sWidth = srcW, sHeight = srcH;

      if (srcRatio > targetRatio) {
        sWidth = srcH * targetRatio;
        sx = (srcW - sWidth) / 2;
      } else {
        sHeight = srcW / targetRatio;
        sy = (srcH - sHeight) / 2;
      }
      ctx.drawImage(source, sx, sy, sWidth, sHeight, 0, 0, w, h);
    }
    ctx.restore();

    // 2. Pixel-level grading pass (Temperature, Highlights, Shadows, Color Grading, Grain)
    if (!bypass && filter) {
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;

      const temp = filter.temperature * 0.65;
      const hiBoost = filter.highlights / 100;
      const shBoost = filter.shadows / 100;
      const gradeAmt = filter.grading.amount;
      const gr = filter.grading.r;
      const gg = filter.grading.g;
      const gb = filter.grading.b;
      const grainStrength = filter.grain * (highQuality ? 1.15 : 0.9);
      const frameJitter = Math.floor(Math.random() * NOISE_SIZE);

      for (let y = 0; y < h; y++) {
        const noiseRow = ((y + frameJitter) & (NOISE_SIZE - 1)) * NOISE_SIZE;
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) << 2;
          let r = data[idx];
          let g = data[idx + 1];
          let b = data[idx + 2];

          // Temperature shift
          r += temp;
          b -= temp;

          // Luminance estimation for Highlights & Shadows curves
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          if (lum > 0.55 && hiBoost !== 0) {
            const factor = (lum - 0.55) * 2.2 * hiBoost * 65;
            r += factor;
            g += factor;
            b += factor;
          } else if (lum < 0.45 && shBoost !== 0) {
            const factor = (0.45 - lum) * 2.2 * shBoost * 65;
            r += factor;
            g += factor;
            b += factor;
          }

          // Split/Wash Color Grading
          r = r * (1 - gradeAmt) + gr * gradeAmt;
          g = g * (1 - gradeAmt) + gg * gradeAmt;
          b = b * (1 - gradeAmt) + gb * gradeAmt;

          // CCD / Film Grain
          if (grainStrength > 0) {
            const nIdx = noiseRow + ((x + frameJitter) & (NOISE_SIZE - 1));
            const grainVal = (noiseBuffer[nIdx] * grainStrength) / 100;
            r += grainVal;
            g += grainVal;
            b += grainVal;
          }

          data[idx] = r < 0 ? 0 : r > 255 ? 255 : r;
          data[idx + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
          data[idx + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
        }
      }

      ctx.putImageData(imgData, 0, 0);

      // 3. Optical Vignette Pass
      if (filter.vignette > 0) {
        const cx = w / 2;
        const cy = h / 2;
        const outerRadius = Math.hypot(cx, cy);
        const grad = ctx.createRadialGradient(cx, cy, outerRadius * 0.32, cx, cy, outerRadius);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, `rgba(4,4,4,${Math.min(0.92, filter.vignette)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
    }

    // 4. Optional Burned-in 2005 Digicam Date Stamp (for saved/downloaded JPGs)
    if (burnTimestamp && timestampText) {
      const fontSize = Math.max(16, Math.round(h * 0.036));
      ctx.save();
      ctx.font = `bold ${fontSize}px "Share Tech Mono", monospace`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      const padX = Math.round(w * 0.035);
      const padY = Math.round(h * 0.035);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillText(timestampText, w - padX + 2, h - padY + 2);

      ctx.fillStyle = '#ff9838';
      ctx.fillText(timestampText, w - padX, h - padY);
      ctx.restore();
    }
  }

  return {
    getFilterById,
    getFiltersByCategory,
    renderFrame
  };
})();
