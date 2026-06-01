// ==================== Canvas 转盘 ====================
const Roulette = (() => {
  const TWO_PI = Math.PI * 2;

  // Color mapping for categories
  function getColor(category) {
    const cat = CATEGORIES[category];
    return cat ? cat.color : '#888888';
  }

  class RouletteWheel {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.places = [];
      this.rotation = -Math.PI / 2; // start with pointer at top
      this.targetRotation = this.rotation;
      this.spinning = false;
      this.animId = null;
      this.onComplete = null;

      // Sizes (will be recalculated on draw)
      this.cx = canvas.width / 2;
      this.cy = canvas.height / 2;
      this.radius = Math.min(this.cx, this.cy) - 12;

      this._resize();
      window.addEventListener('resize', () => this._resize());
    }

    _resize() {
      const dpr = window.devicePixelRatio || 1;
      const rect = this.canvas.getBoundingClientRect();
      this.canvas.width = rect.width * dpr;
      this.canvas.height = rect.height * dpr;
      this.cx = this.canvas.width / 2;
      this.cy = this.canvas.height / 2;
      this.radius = Math.min(this.cx, this.cy) - 12;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.draw();
    }

    setPlaces(places) {
      // Shuffle so same-category items aren't clustered
      this.places = this._shuffle([...places]);
      if (!this.spinning) {
        this.draw();
      }
    }

    _shuffle(arr) {
      // Fisher-Yates shuffle
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    // ---- Drawing ----
    draw(rotationOverride) {
      const ctx = this.ctx;
      const rot = rotationOverride !== undefined ? rotationOverride : this.rotation;
      const { cx, cy, radius } = this;
      const w = this.canvas.width / (window.devicePixelRatio || 1);
      const h = this.canvas.height / (window.devicePixelRatio || 1);

      ctx.clearRect(0, 0, w, h);

      if (this.places.length === 0) {
        // Empty state
        ctx.fillStyle = '#555';
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, TWO_PI);
        ctx.fill();
        ctx.fillStyle = '#aaa';
        ctx.font = '16px "Microsoft YaHei", "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('请添加地点', cx, cy);
        return;
      }

      const sliceAngle = TWO_PI / this.places.length;

      // Draw outer ring shadow
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, TWO_PI);
      ctx.fillStyle = '#2c2c2c';
      ctx.fill();
      ctx.restore();

      // Draw sectors
      for (let i = 0; i < this.places.length; i++) {
        const startAngle = rot + i * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        // Sector fill
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startAngle, endAngle);
        ctx.closePath();

        const color = getColor(this.places[i].category);
        ctx.fillStyle = (i % 2 === 0) ? color : this._adjustColor(color, 0.15);
        ctx.fill();

        // Sector border
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Text
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${Math.max(11, Math.min(16, radius / this.places.length * 2.2))}px "Microsoft YaHei", "PingFang SC", sans-serif`;
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 3;
        const textRadius = radius * 0.72;
        // Truncate long names
        let text = this.places[i].name;
        if (text.length > 4 && this.places.length > 8) {
          text = text.substring(0, 4) + '..';
        }
        ctx.fillText(text, textRadius, 0);
        ctx.restore();
      }

      // Center circle
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.18, 0, TWO_PI);
      const grad = ctx.createRadialGradient(cx - 5, cy - 5, 0, cx, cy, radius * 0.18);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, '#cccccc');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Draw pointer (fixed at bottom)
      this._drawPointer(cx, cy, radius);
    }

    _drawPointer(cx, cy, radius) {
      const ctx = this.ctx;
      const pw = 28; // pointer width
      const ph = 32; // pointer height
      const gap = 10; // gap from wheel edge

      ctx.save();
      ctx.translate(cx, cy + radius - gap);

      // Outer glow
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 10;

      // Main pointer shape — chevron pointing up toward wheel center
      ctx.beginPath();
      ctx.moveTo(0, -ph * 0.6);  // tip (near wheel edge, pointing up)
      ctx.lineTo(pw / 2, ph * 0.4);   // right corner
      ctx.lineTo(pw / 5, ph * 0.15);  // inner right
      ctx.lineTo(0, ph * 0.55);       // bottom point
      ctx.lineTo(-pw / 5, ph * 0.15); // inner left
      ctx.lineTo(-pw / 2, ph * 0.4);  // left corner
      ctx.closePath();

      // Gradient fill
      const grad = ctx.createLinearGradient(0, -ph * 0.6, 0, ph * 0.55);
      grad.addColorStop(0, '#FFE44D');
      grad.addColorStop(0.5, '#FFD700');
      grad.addColorStop(1, '#FF8C00');
      ctx.fillStyle = grad;
      ctx.fill();

      // Border
      ctx.strokeStyle = 'rgba(180,100,0,0.8)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Inner highlight line
      ctx.beginPath();
      ctx.moveTo(0, -ph * 0.45);
      ctx.lineTo(0, ph * 0.25);
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();

      // Draw a small decorative circle behind the pointer
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy + radius - gap, 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fill();
      ctx.restore();
    }

    _adjustColor(hex, amount) {
      let r, g, b;
      if (hex.startsWith('#')) {
        const num = parseInt(hex.slice(1), 16);
        r = (num >> 16) & 0xff;
        g = (num >> 8) & 0xff;
        b = num & 0xff;
      } else {
        return hex;
      }
      r = Math.min(255, Math.round(r + (255 - r) * amount));
      g = Math.min(255, Math.round(g + (255 - g) * amount));
      b = Math.min(255, Math.round(b + (255 - b) * amount));
      return `rgb(${r},${g},${b})`;
    }

    // ---- Animation ----
    // Start spinning at a constant speed, wait for manual stop
    spin() {
      if (this.spinning) return;
      if (this.places.length === 0) return;

      this.spinning = true;
      this._stopping = false;
      this._stopStartTime = 0;

      // Constant angular velocity (radians per second) — ~1.5 full rotations per second
      const SPEED = TWO_PI * 1.5;
      let lastTime = 0; // will be set on first frame

      const animate = () => {
        if (!this.spinning) return;

        const now = performance.now();
        if (lastTime === 0) lastTime = now;
        let dt = (now - lastTime) / 1000;
        lastTime = now;

        // Safety clamp: ignore huge time gaps (e.g. tab backgrounded)
        if (dt <= 0 || dt > 0.5) dt = 0.016;

        if (!this._stopping) {
          // Constant speed spin
          this.rotation += SPEED * dt;
          this.draw();
          this.animId = requestAnimationFrame(animate);
        } else {
          // Deceleration phase — ease out over ~2 seconds
          const elapsed = (now - this._stopStartTime) / 1000;
          const decelDuration = 2.0;
          const progress = Math.min(1, elapsed / decelDuration);

          // Ease out (cubic)
          const eased = 1 - Math.pow(1 - progress, 3);
          const currentSpeed = SPEED * (1 - eased);
          this.rotation += currentSpeed * dt;
          this.draw();

          if (progress < 1) {
            this.animId = requestAnimationFrame(animate);
          } else {
            // Ensure we land cleanly
            this.spinning = false;
            this._stopping = false;
            this.animId = null;
            this.rotation = this.rotation % TWO_PI;
            this.draw();
            const cb = this.onComplete;
            this.onComplete = null;
            if (cb) {
              cb(this._getSelectedIndex());
            }
          }
        }
      };

      this.animId = requestAnimationFrame(animate);
    }

    // Trigger a graceful stop with deceleration
    stop(callback) {
      if (!this.spinning || this._stopping) return;
      this._stopping = true;
      this._stopStartTime = performance.now();
      this.onComplete = callback;
    }

    // Immediate stop (no animation), resets state
    abort() {
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
      this.spinning = false;
      this._stopping = false;
      this.onComplete = null;
    }

    _getSelectedIndex() {
      if (this.places.length === 0) return -1;

      const sliceAngle = TWO_PI / this.places.length;
      // Pointer is at top (-PI/2), so we figure out which sector is there
      // Normalize rotation to [0, TWO_PI)
      let rot = this.rotation % TWO_PI;
      if (rot < 0) rot += TWO_PI;

      // The angle pointing UP is -PI/2 in our system
      // That corresponds to angle 0 (3 o'clock) in standard math
      // We need to map: pointer at top → which sector?
      // In our draw: sector i spans [rotation + i*slice, rotation + (i+1)*slice]
      // Pointer at bottom is angle PI/2
      const pointerAngle = (Math.PI / 2) % TWO_PI;

      // Find which sector contains this angle
      for (let i = 0; i < this.places.length; i++) {
        const start = (rot + i * sliceAngle) % TWO_PI;
        const end = (rot + (i + 1) * sliceAngle) % TWO_PI;

        if (start < end) {
          if (pointerAngle >= start && pointerAngle < end) return i;
        } else {
          // Sector wraps around 0
          if (pointerAngle >= start || pointerAngle < end) return i;
        }
      }

      // Fallback: last sector
      return this.places.length - 1;
    }

  }

  return { RouletteWheel };
})();
