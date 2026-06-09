
/**
 * Threadora — Cross Stitch Designer (image → grid)
 */
const ThreadoraCrossStitch = (function () {
  const MAX_SIZE = 48;
  const PALETTE = [
    '#F8D7DA', '#E9B7B7', '#DCCCF5', '#BFD8C1', '#F4E7DA',
    '#D8B26E', '#8C6E63', '#FFFFFF', '#5D4E47', '#C0392B',
    '#2980B9', '#27AE60', '#F39C12', '#9B59B6', '#1ABC9C'
  ];

  function render(root) {
    if (!root) return;

    root.innerHTML = `
      <div class="card">
        <p style="margin-bottom:12px">Upload an image to convert it into a cross stitch pattern with thread colors and stitch count.</p>
        <label class="upload-zone" id="cs-upload-zone">
          <span style="font-size:2rem">📷</span>
          <strong>Tap to upload image</strong>
          <span style="font-size:0.85rem;color:var(--text-light)">JPG, PNG — works best with simple shapes</span>
          <input type="file" id="cs-file" accept="image/*">
        </label>
        <div style="margin-top:16px">
          <label>Grid size (stitches)</label>
          <input type="range" id="cs-size" min="16" max="64" value="32" style="width:100%;margin:8px 0">
          <span id="cs-size-label">32 × 32</span>
        </div>
      </div>
      <div id="cs-output" class="hidden">
        <div class="card">
          <h3 class="card-title">Pattern Stats</h3>
          <p id="cs-stats"></p>
        </div>
        <div class="crossstitch-grid-wrap">
          <div id="cs-grid" class="crossstitch-grid"></div>
        </div>
        <div class="card">
          <h4 class="card-title">Thread Colors</h4>
          <div id="cs-legend" class="color-legend"></div>
        </div>
        <button type="button" class="btn btn-primary btn-block" id="cs-download">📥 Download Pattern Data</button>
      </div>
      <canvas id="cs-canvas" class="hidden" width="64" height="64"></canvas>`;

    const zone = root.querySelector('#cs-upload-zone');
    const fileInput = root.querySelector('#cs-file');
    const sizeSlider = root.querySelector('#cs-size');
    const sizeLabel = root.querySelector('#cs-size-label');
    let currentPattern = null;

    zone?.addEventListener('click', () => fileInput?.click());
    zone?.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('dragover'); });
    zone?.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone?.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('dragover');
      if (e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]);
    });

    sizeSlider?.addEventListener('input', () => {
      sizeLabel.textContent = `${sizeSlider.value} × ${sizeSlider.value}`;
      if (currentPattern?.imageData) regenerate(currentPattern.imageData, parseInt(sizeSlider.value, 10));
    });

    fileInput?.addEventListener('change', () => {
      if (fileInput.files[0]) processFile(fileInput.files[0]);
    });

    function processFile(file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.getElementById('cs-canvas');
          const ctx = canvas.getContext('2d');
          const size = parseInt(sizeSlider.value, 10);
          canvas.width = size;
          canvas.height = size;
          ctx.drawImage(img, 0, 0, size, size);
          const imageData = ctx.getImageData(0, 0, size, size);
          currentPattern = { imageData };
          regenerate(imageData, size);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    function colorDistance(a, b) {
      return Math.sqrt((a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2);
    }

    function nearestPalette(r, g, b) {
      let best = PALETTE[0];
      let bestD = Infinity;
      PALETTE.forEach((hex) => {
        const R = parseInt(hex.slice(1,3), 16);
        const G = parseInt(hex.slice(3,5), 16);
        const B = parseInt(hex.slice(5,7), 16);
        const d = colorDistance([r,g,b], [R,G,B]);
        if (d < bestD) { bestD = d; best = hex; }
      });
      return best;
    }

    function regenerate(imageData, size) {
      const { data, width, height } = imageData;
      const grid = [];
      const colorCount = {};

      for (let y = 0; y < height; y++) {
        const row = [];
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          const hex = nearestPalette(data[i], data[i+1], data[i+2]);
          row.push(hex);
          colorCount[hex] = (colorCount[hex] || 0) + 1;
        }
        grid.push(row);
      }

      currentPattern = { grid, colorCount, size };
      displayPattern(grid, colorCount, size);
    }

    function displayPattern(grid, colorCount, size) {
      const output = root.querySelector('#cs-output');
      const gridEl = root.querySelector('#cs-grid');
      const stats = root.querySelector('#cs-stats');
      const legend = root.querySelector('#cs-legend');

      output?.classList.remove('hidden');
      const totalStitches = size * size;
      const colors = Object.keys(colorCount).length;
      stats.innerHTML = `<strong>${totalStitches}</strong> total stitches · <strong>${colors}</strong> thread colors · Grid: <strong>${size}×${size}</strong>`;

      gridEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
      gridEl.innerHTML = grid.flat().map((c) =>
        `<div class="crossstitch-cell" style="background:${c}" title="${c}"></div>`
      ).join('');

      const sorted = Object.entries(colorCount).sort((a, b) => b[1] - a[1]);
      legend.innerHTML = sorted.map(([hex, count], i) => `
        <div class="color-swatch">
          <span style="background:${hex}"></span>
          <span>DMC ${i + 1}: ${count} sts</span>
        </div>`).join('');

      root.querySelector('#cs-download')?.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(currentPattern, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'crossstitch-pattern.json';
        a.click();
        ThreadoraApp.showToast('Pattern saved!');
      }, { once: true });
    }
  }

  return { render };
})();
df174df857e2f7c611ffee223659f82a230b668b
