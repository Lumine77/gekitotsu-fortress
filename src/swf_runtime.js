// Native HTML5 Canvas 2D SWF DisplayList, Vector Renderer, Audio & Exact Hitbox Runtime
// 100% faithful runtime for Gekitotsu Yosai (激突要塞！ v1.3)

export const Event = {
  ENTER_FRAME: 'enterFrame',
};

export const MouseEvent = {
  MOUSE_DOWN: 'mouseDown',
  MOUSE_UP: 'mouseUp',
  MOUSE_OVER: 'mouseOver',
  MOUSE_OUT: 'mouseOut',
  MOUSE_MOVE: 'mouseMove',
  MOUSE_WHEEL: 'mouseWheel',
};

export const KeyboardEvent = {
  KEY_DOWN: 'keyDown',
  KEY_UP: 'keyUp',
};

export const Keyboard = {
  SHIFT: 16,
};

export const StageQuality = {
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
};

export class ColorTransform {
  constructor(rm = 1, gm = 1, bm = 1, am = 1, ro = 0, go = 0, bo = 0, ao = 0) {
    this.redMultiplier = rm;
    this.greenMultiplier = gm;
    this.blueMultiplier = bm;
    this.alphaMultiplier = am;
    this.redOffset = ro;
    this.greenOffset = go;
    this.blueOffset = bo;
    this.alphaOffset = ao;
  }
}

// 2D affine matrix: [a, b, c, d, tx, ty]
// x' = a*x + c*y + tx, y' = b*x + d*y + ty
export function mulMat(m1, m2) {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

export function invertPoint(m, wx, wy) {
  const det = m[0] * m[3] - m[1] * m[2];
  if (Math.abs(det) < 1e-9) return null;
  const dx = wx - m[4];
  const dy = wy - m[5];
  return [
    (m[3] * dx - m[2] * dy) / det,
    (-m[1] * dx + m[0] * dy) / det,
  ];
}

export function transformBounds(m, b) {
  const x0 = b[0], y0 = b[1], x1 = b[2], y1 = b[3];
  const p0x = m[0] * x0 + m[2] * y0 + m[4];
  const p0y = m[1] * x0 + m[3] * y0 + m[5];
  const p1x = m[0] * x1 + m[2] * y0 + m[4];
  const p1y = m[1] * x1 + m[3] * y0 + m[5];
  const p2x = m[0] * x0 + m[2] * y1 + m[4];
  const p2y = m[1] * x0 + m[3] * y1 + m[5];
  const p3x = m[0] * x1 + m[2] * y1 + m[4];
  const p3y = m[1] * x1 + m[3] * y1 + m[5];
  return [
    Math.min(p0x, p1x, p2x, p3x),
    Math.min(p0y, p1y, p2y, p3y),
    Math.max(p0x, p1x, p2x, p3x),
    Math.max(p0y, p1y, p2y, p3y),
  ];
}

export function decomposeMatrix(m) {
  const [a, b, c, d, tx, ty] = m;
  const sx = Math.hypot(a, b);
  let sy = Math.hypot(c, d);
  if (a * d - b * c < 0) sy = -sy;
  const rot = Math.atan2(b, a) * (180 / Math.PI);
  return { x: tx, y: ty, scaleX: sx, scaleY: sy, rotation: rot };
}

const IDENTITY = [1, 0, 0, 1, 0, 0];

// Global runtime context (set once initialized)
export let RT = null;

export class SWFRuntime {
  constructor(canvas, overlayEl) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.overlayEl = overlayEl;

    // Dedicated offscreen 1x1 context for ultra-fast Path2D hitTestPoint
    const hitCanvas = document.createElement('canvas');
    hitCanvas.width = 1;
    hitCanvas.height = 1;
    this.hitCtx = hitCanvas.getContext('2d');

    this.assets = null;
    this.compiledShapes = new Map();
    this.bitmaps = new Map();
    this.patterns = new Map();

    // Audio
    this.audioCtx = null;
    this.soundBuffers = new Map();
    this.soundLoading = new Map();
    this.audioUnlocked = false;
    this.soundManifest = {};

    // Stage
    this.stage = new Stage(this);
    this.root = null;

    // Event registries
    this.enterFrameListeners = [];
    this.hoveredTarget = null;
    this.activeEditTexts = new Set();

    // Custom mouse cursor visibility
    this.mouseHidden = false;

    RT = this;
  }

  async loadAssets(assetsOrUrl, soundBaseUrl = 'assets/sounds/', embeddedSounds = null) {
    if (typeof assetsOrUrl === 'string') {
      const resp = await fetch(assetsOrUrl);
      this.assets = await resp.json();
    } else {
      this.assets = assetsOrUrl;
    }

    // Load all 7 bitmaps
    const bmpEntries = Object.entries(this.assets.bitmaps || {});
    await Promise.all(bmpEntries.map(([bid, uri]) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.bitmaps.set(Number(bid), img);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = uri;
    })));

    // Precompile all 618 shapes to Path2D
    for (const [cidStr, sh] of Object.entries(this.assets.shapes)) {
      const cid = Number(cidStr);
      const layers = [];
      for (const lay of sh.layers) {
        const fills = lay.f.map((f) => ({
          s: f.s,
          path: new Path2D(f.p),
        }));
        const strokes = lay.l.map((l) => ({
          s: l.s,
          path: new Path2D(l.p),
        }));
        layers.push({ fills, strokes });
      }
      this.compiledShapes.set(cid, {
        bounds: sh.b,
        layers,
      });
    }

    // Prepare sound manifest
    this.soundBaseUrl = soundBaseUrl;
    this.embeddedSounds = embeddedSounds;
  }

  unlockAudio() {
    if (!this.audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.audioCtx = new AC();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    if (!this.audioUnlocked && this.audioCtx) {
      this.audioUnlocked = true;
      this.preloadAllSounds();
    }
  }

  preloadAllSounds() {
    if (!this.assets || !this.assets.symbols) return;
    for (const sym of Object.keys(this.assets.symbols)) {
      if (sym.startsWith('WAV_')) {
        this.loadSound(sym);
      }
    }
  }

  async loadSound(name) {
    if (this.soundBuffers.has(name) || this.soundLoading.has(name) || !this.audioCtx) return;
    const p = (async () => {
      try {
        let arrayBuf;
        if (this.embeddedSounds && this.embeddedSounds[name]) {
          const b64 = this.embeddedSounds[name].split(',')[1];
          const bin = atob(b64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          arrayBuf = bytes.buffer;
        } else {
          // ADPCM extracted as .wav, MP3 as .mp3
          const ext = (name === 'WAV_DORA' || name === 'WAV_TOBI_BOMB') ? '.wav' : '.mp3';
          const resp = await fetch(this.soundBaseUrl + name + ext);
          arrayBuf = await resp.arrayBuffer();
        }
        const buf = await this.audioCtx.decodeAudioData(arrayBuf);
        this.soundBuffers.set(name, buf);
      } catch (_e) {
        // Ignore audio decode error in headless/muted environments
      }
    })();
    this.soundLoading.set(name, p);
  }

  playSound(name, volume = 0.3) {
    if (!this.audioCtx) this.unlockAudio();
    if (!this.audioCtx) return;
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    const buf = this.soundBuffers.get(name);
    if (!buf) {
      this.loadSound(name);
      return;
    }
    try {
      const src = this.audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = this.audioCtx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.audioCtx.destination);
      src.start(0);
    } catch (_e) {}
  }

  getSymbolId(name) {
    return this.assets.symbols[name];
  }

  getSpriteDef(cid) {
    return this.assets.sprites[String(cid)];
  }

  getShapeDef(cid) {
    return this.compiledShapes.get(cid);
  }

  getEditTextDef(cid) {
    return this.assets.texts[String(cid)];
  }

  getFrameScripts(cid) {
    return this.assets.frameScripts[String(cid)] || null;
  }

  createDisplayByCid(cid) {
    const sp = this.getSpriteDef(cid);
    if (sp) return new MovieClip(cid);
    const sh = this.getShapeDef(cid);
    if (sh) return new ShapeObject(cid);
    const tx = this.getEditTextDef(cid);
    if (tx) return new EditTextObject(cid);
    return new Sprite();
  }

  // Register ENTER_FRAME listener (deduplicated per target+fn)
  addEnterFrame(target, fn) {
    for (const entry of this.enterFrameListeners) {
      if (entry.target === target && entry.fn === fn) return;
    }
    this.enterFrameListeners.push({ target, fn, alive: true });
  }

  removeEnterFrame(target, fn) {
    for (const entry of this.enterFrameListeners) {
      if (entry.target === target && entry.fn === fn) {
        entry.alive = false;
      }
    }
  }

  tickEnterFrame() {
    // Snapshot so listeners added/removed mid-tick behave cleanly like Flash
    const snapshot = this.enterFrameListeners.slice();
    for (let i = 0; i < snapshot.length; i++) {
      const entry = snapshot[i];
      if (entry.alive) {
        entry.fn.call(entry.target, { type: Event.ENTER_FRAME, target: entry.target });
      }
    }
    // Compact dead listeners
    let w = 0;
    for (let i = 0; i < this.enterFrameListeners.length; i++) {
      if (this.enterFrameListeners[i].alive) {
        this.enterFrameListeners[w++] = this.enterFrameListeners[i];
      }
    }
    this.enterFrameListeners.length = w;
  }

  _applyQuality(q) {
    this._quality = q;
    const baseDpr = Math.min(window.devicePixelRatio || 1, 2);
    if (q === StageQuality.HIGH) {
      this._dpr = baseDpr;
      this.ctx.imageSmoothingEnabled = true;
    } else if (q === StageQuality.MEDIUM) {
      this._dpr = 1;
      this.ctx.imageSmoothingEnabled = true;
    } else {
      this._dpr = 1;
      this.ctx.imageSmoothingEnabled = false;
    }
    const targetW = Math.round(640 * this._dpr);
    const targetH = Math.round(480 * this._dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
  }

  render() {
    const ctx = this.ctx;
    const dpr = this._dpr || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = this._quality !== StageQuality.LOW;
    // Stage background color #00CCFF (from SetBackgroundColor tag!)
    ctx.fillStyle = '#00CCFF';
    ctx.fillRect(0, 0, 640, 480);

    // Track visible edit texts this frame
    const seenTexts = new Set();
    if (this.root) {
      this.root._render(ctx, IDENTITY, 1.0, false, seenTexts);
    }

    // Hide any detached/invisible EditText overlays, remove orphaned DOM nodes
    for (const et of Array.from(this.activeEditTexts)) {
      if (!seenTexts.has(et)) {
        if (!et._isAttachedToRoot()) {
          et._destroyOverlay();
        } else {
          et._setOverlayVisible(false);
        }
      }
    }
  }

  // Find topmost visible DisplayObject with at least one mouse listener of the given types
  hitTestMouseTarget(sx, sy) {
    if (!this.root) return null;
    return this.root._hitTestMouse(sx, sy, IDENTITY);
  }

  setupInputListeners() {
    const getStageCoords = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      return [
        ((clientX - rect.left) / rect.width) * 640,
        ((clientY - rect.top) / rect.height) * 480,
      ];
    };

    const handleMove = (clientX, clientY) => {
      const [sx, sy] = getStageCoords(clientX, clientY);
      this.stage.mouseX = sx;
      this.stage.mouseY = sy;

      // Update hover target (MOUSE_OUT / MOUSE_OVER)
      const hit = this.hitTestMouseTarget(sx, sy);
      if (hit !== this.hoveredTarget) {
        const prev = this.hoveredTarget;
        this.hoveredTarget = hit;
        if (prev) prev._dispatch(MouseEvent.MOUSE_OUT, { type: MouseEvent.MOUSE_OUT, target: prev });
        if (hit) hit._dispatch(MouseEvent.MOUSE_OVER, { type: MouseEvent.MOUSE_OVER, target: hit });
      }
      this.stage._dispatch(MouseEvent.MOUSE_MOVE, {
        type: MouseEvent.MOUSE_MOVE,
        target: this.stage,
        updateAfterEvent() {},
      });
    };

    const handleDown = (clientX, clientY) => {
      this.unlockAudio();
      const [sx, sy] = getStageCoords(clientX, clientY);
      this.stage.mouseX = sx;
      this.stage.mouseY = sy;

      // Stage MOUSE_DOWN runs (like Flash capture/bubble)
      const hit = this.hitTestMouseTarget(sx, sy);
      if (hit !== this.hoveredTarget) {
        const prev = this.hoveredTarget;
        this.hoveredTarget = hit;
        if (prev) prev._dispatch(MouseEvent.MOUSE_OUT, { type: MouseEvent.MOUSE_OUT, target: prev });
        if (hit) hit._dispatch(MouseEvent.MOUSE_OVER, { type: MouseEvent.MOUSE_OVER, target: hit });
      }
      if (hit) {
        hit._dispatch(MouseEvent.MOUSE_DOWN, { type: MouseEvent.MOUSE_DOWN, target: hit });
      }
      this.stage._dispatch(MouseEvent.MOUSE_DOWN, { type: MouseEvent.MOUSE_DOWN, target: this.stage });
    };

    const handleUp = (clientX, clientY) => {
      const [sx, sy] = getStageCoords(clientX, clientY);
      this.stage.mouseX = sx;
      this.stage.mouseY = sy;
      const hit = this.hitTestMouseTarget(sx, sy);
      if (hit) {
        hit._dispatch(MouseEvent.MOUSE_UP, { type: MouseEvent.MOUSE_UP, target: hit });
      }
      this.stage._dispatch(MouseEvent.MOUSE_UP, { type: MouseEvent.MOUSE_UP, target: this.stage });
    };

    this.canvas.addEventListener('pointermove', (e) => {
      handleMove(e.clientX, e.clientY);
    });
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      handleDown(e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', (e) => {
      if (e.button !== 0) return;
      handleUp(e.clientX, e.clientY);
    });
    window.addEventListener('pointermove', (e) => {
      if (e.target !== this.canvas) {
        handleMove(e.clientX, e.clientY);
      }
    });

    // Keyboard events (Shift snap, A/Z/Up/Down zoom)
    window.addEventListener('keydown', (e) => {
      // Do not intercept typing inside password textarea
      if (document.activeElement && document.activeElement.tagName === 'TEXTAREA') return;
      this.stage._dispatch(KeyboardEvent.KEY_DOWN, {
        type: KeyboardEvent.KEY_DOWN,
        keyCode: e.keyCode,
        key: e.key,
      });
    });
    window.addEventListener('keyup', (e) => {
      this.stage._dispatch(KeyboardEvent.KEY_UP, {
        type: KeyboardEvent.KEY_UP,
        keyCode: e.keyCode,
        key: e.key,
      });
    });

    // Wheel zoom in manual mode (extra nice: also map mouse wheel smoothly when in manual mode)
    this.canvas.addEventListener('wheel', (e) => {
      if (this.root && this.root.game_mode === 'main' && this.root.view_mode === 0) {
        e.preventDefault();
        this.root.wrk_wheel = e.deltaY < 0 ? 3 : -3;
      }
    }, { passive: false });
  }

  startLoop() {
    let lastTime = performance.now();
    let accum = 0;

    const loop = (now) => {
      const dt = Math.min(now - lastTime, 100);
      lastTime = now;

      const fps = this.stage.frameRate;
      if (fps > 60) {
        // Fast-forward mode (stage.frameRate = 1200 in original Flash)
        // Run 4 simulation steps per animation frame (~240 ticks/sec = 8x speed)
        const steps = 4;
        for (let s = 0; s < steps; s++) {
          this.tickEnterFrame();
          // Stop fast-forwarding early if game_mode switched away from 'main'
          if (this.stage.frameRate <= 60) break;
        }
        accum = 0;
      } else {
        const stepMs = 1000 / Math.max(1, fps);
        accum += dt;
        let safety = 0;
        while (accum >= stepMs && safety < 3) {
          this.tickEnterFrame();
          accum -= stepMs;
          safety++;
        }
        if (accum > stepMs * 2) accum = 0;
      }

      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

export class SoundWrapper {
  constructor(symName) {
    this.symName = symName;
  }
  play(_startTime = 0, _loops = 0, trans = null) {
    const vol = trans ? trans.volume : 0.3;
    RT.playSound(this.symName, vol);
  }
}

export class Stage {
  constructor(rt) {
    this.rt = rt;
    this.mouseX = 0;
    this.mouseY = 0;
    this.frameRate = 30;
    this._quality = StageQuality.HIGH;
    this._listeners = new Map();
  }
  get quality() { return this._quality; }
  set quality(q) {
    this._quality = q;
    this.rt._applyQuality(q);
  }
  addEventListener(type, fn) {
    if (type === Event.ENTER_FRAME) {
      this.rt.addEnterFrame(this, fn);
      return;
    }
    let arr = this._listeners.get(type);
    if (!arr) { arr = []; this._listeners.set(type, arr); }
    if (!arr.includes(fn)) arr.push(fn);
  }
  removeEventListener(type, fn) {
    if (type === Event.ENTER_FRAME) {
      this.rt.removeEnterFrame(this, fn);
      return;
    }
    const arr = this._listeners.get(type);
    if (!arr) return;
    const idx = arr.indexOf(fn);
    if (idx >= 0) arr.splice(idx, 1);
  }
  _dispatch(type, evt) {
    const arr = this._listeners.get(type);
    if (!arr || !arr.length) return;
    const snap = arr.slice();
    for (let i = 0; i < snap.length; i++) {
      snap[i](evt);
    }
  }
}

export class DisplayObject {
  constructor() {
    this._x = 0;
    this._y = 0;
    this._scaleX = 1;
    this._scaleY = 1;
    this._rotation = 0;
    this._rawMatrix = null; // Used for PlaceObject2 matrices until mutated by AS3
    this._matDirty = true;
    this._localMat = IDENTITY;

    this.alpha = 1;
    this.visible = true;
    this.parent = null;
    this._maskObj = null;
    this._isMask = false;
    this.name = '';
    this.mouseEnabled = true;
    this.cacheAsBitmap = false;
    this.transform = { colorTransform: null };
    this._cxAlpha = 1; // From PlaceObject2 cxform
    this._listeners = new Map();
  }

  get mask() { return this._maskObj; }
  set mask(m) {
    if (this._maskObj) this._maskObj._isMask = false;
    this._maskObj = m;
    if (m) m._isMask = true;
  }

  get x() { return this._x; }
  set x(v) { this._x = v; this._rawMatrix = null; this._matDirty = true; }
  get y() { return this._y; }
  set y(v) { this._y = v; this._rawMatrix = null; this._matDirty = true; }
  get scaleX() { return this._scaleX; }
  set scaleX(v) { this._scaleX = v; this._rawMatrix = null; this._matDirty = true; }
  get scaleY() { return this._scaleY; }
  set scaleY(v) { this._scaleY = v; this._rawMatrix = null; this._matDirty = true; }
  get rotation() { return this._rotation; }
  set rotation(v) { this._rotation = v; this._rawMatrix = null; this._matDirty = true; }

  _setPlaceMatrix(m) {
    this._rawMatrix = m;
    const d = decomposeMatrix(m);
    this._x = d.x;
    this._y = d.y;
    this._scaleX = d.scaleX;
    this._scaleY = d.scaleY;
    this._rotation = d.rotation;
    this._localMat = m;
    this._matDirty = false;
  }

  getLocalMatrix() {
    if (this._rawMatrix) return this._rawMatrix;
    if (this._matDirty) {
      if (this._rotation === 0) {
        this._localMat = [this._scaleX, 0, 0, this._scaleY, this._x, this._y];
      } else {
        const rad = (this._rotation * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        this._localMat = [
          cos * this._scaleX,
          sin * this._scaleX,
          -sin * this._scaleY,
          cos * this._scaleY,
          this._x,
          this._y,
        ];
      }
      this._matDirty = false;
    }
    return this._localMat;
  }

  getWorldMatrix() {
    let m = this.getLocalMatrix();
    let p = this.parent;
    while (p) {
      m = mulMat(p.getLocalMatrix(), m);
      p = p.parent;
    }
    return m;
  }

  _getLocalBounds() {
    return null;
  }

  get width() {
    const b = this._getLocalBounds();
    if (!b) return 0;
    const tb = transformBounds(this.getLocalMatrix(), b);
    return tb[2] - tb[0];
  }
  set width(v) {
    const b = this._getLocalBounds();
    if (!b) return;
    const bw = b[2] - b[0];
    if (bw > 0) this.scaleX = v / bw;
  }
  get height() {
    const b = this._getLocalBounds();
    if (!b) return 0;
    const tb = transformBounds(this.getLocalMatrix(), b);
    return tb[3] - tb[1];
  }
  set height(v) {
    const b = this._getLocalBounds();
    if (!b) return;
    const bh = b[3] - b[1];
    if (bh > 0) this.scaleY = v / bh;
  }

  get root() { return RT.root; }
  get stage() { return RT.stage; }

  addEventListener(type, fn) {
    if (type === Event.ENTER_FRAME) {
      RT.addEnterFrame(this, fn);
      return;
    }
    let arr = this._listeners.get(type);
    if (!arr) { arr = []; this._listeners.set(type, arr); }
    if (!arr.includes(fn)) arr.push(fn);
  }

  removeEventListener(type, fn) {
    if (type === Event.ENTER_FRAME) {
      RT.removeEnterFrame(this, fn);
      return;
    }
    const arr = this._listeners.get(type);
    if (!arr) return;
    const idx = arr.indexOf(fn);
    if (idx >= 0) arr.splice(idx, 1);
  }

  _hasMouseListeners() {
    const m = this._listeners;
    return (
      (m.get(MouseEvent.MOUSE_DOWN)?.length > 0) ||
      (m.get(MouseEvent.MOUSE_UP)?.length > 0) ||
      (m.get(MouseEvent.MOUSE_OVER)?.length > 0) ||
      (m.get(MouseEvent.MOUSE_OUT)?.length > 0)
    );
  }

  _dispatch(type, evt) {
    const arr = this._listeners.get(type);
    if (!arr || !arr.length) return;
    const snap = arr.slice();
    for (let i = 0; i < snap.length; i++) {
      snap[i].call(this, evt);
    }
  }

  hitTestPoint(wx, wy, shapeFlag = true) {
    const worldMat = this.getWorldMatrix();
    return this._hitTestLocal(wx, wy, worldMat, shapeFlag);
  }

  _hitTestLocal(_wx, _wy, _worldMat, _shapeFlag) {
    return false;
  }

  _render(_ctx, _parentMat, _parentAlpha, _silhouetteBlack, _seenTexts) {}
  _hitTestMouse(_sx, _sy, _parentMat) { return null; }
}

export class ShapeObject extends DisplayObject {
  constructor(cid) {
    super();
    this.cid = cid;
    this.shapeDef = RT.getShapeDef(cid);
  }

  _getLocalBounds() {
    return this.shapeDef ? this.shapeDef.bounds : null;
  }

  _hitTestLocal(wx, wy, worldMat, shapeFlag) {
    const sh = this.shapeDef;
    if (!sh) return false;
    const pt = invertPoint(worldMat, wx, wy);
    if (!pt) return false;
    const [lx, ly] = pt;
    const b = sh.bounds;
    if (lx < b[0] - 1 || lx > b[2] + 1 || ly < b[1] - 1 || ly > b[3] + 1) return false;
    if (!shapeFlag) return true;

    const hctx = RT.hitCtx;
    hctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < sh.layers.length; i++) {
      const lay = sh.layers[i];
      for (let j = 0; j < lay.fills.length; j++) {
        if (hctx.isPointInPath(lay.fills[j].path, lx, ly, 'evenodd')) return true;
      }
      for (let j = 0; j < lay.strokes.length; j++) {
        const st = lay.strokes[j];
        hctx.lineWidth = Math.max(st.s.w, 1);
        hctx.lineCap = st.s.cap || 'round';
        hctx.lineJoin = st.s.join || 'round';
        if (hctx.isPointInStroke(st.path, lx, ly)) return true;
      }
    }
    return false;
  }

  _applyClipPath(ctx, mat) {
    const sh = this.shapeDef;
    if (!sh) return;
    ctx.transform(mat[0], mat[1], mat[2], mat[3], mat[4], mat[5]);
    for (const lay of sh.layers) {
      for (const f of lay.fills) {
        ctx.clip(f.path, 'evenodd');
        return;
      }
    }
  }

  _render(ctx, parentMat, parentAlpha, silhouetteBlack, _seenTexts) {
    if (!this.visible || this._isMask) return;
    const alpha = parentAlpha * this.alpha * this._cxAlpha;
    if (alpha <= 0.001) return;
    const sh = this.shapeDef;
    if (!sh) return;

    const m = mulMat(parentMat, this.getLocalMatrix());
    ctx.save();
    ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
    ctx.globalAlpha = alpha;

    for (let i = 0; i < sh.layers.length; i++) {
      const lay = sh.layers[i];
      for (let j = 0; j < lay.fills.length; j++) {
        const f = lay.fills[j];
        if (silhouetteBlack) {
          ctx.fillStyle = '#000000';
          ctx.fill(f.path, 'evenodd');
        } else if (f.s.t === 's') {
          ctx.fillStyle = f.s.c;
          ctx.fill(f.path, 'evenodd');
        } else if (f.s.t === 'b') {
          const img = RT.bitmaps.get(f.s.bid);
          if (img) {
            ctx.save();
            ctx.clip(f.path, 'evenodd');
            const bm = f.s.m;
            // SWF bitmap matrices are in twips-per-pixel (20 = 1:1 pixel)
            ctx.transform(bm[0] / 20, bm[1] / 20, bm[2] / 20, bm[3] / 20, bm[4], bm[5]);
            ctx.drawImage(img, 0, 0);
            ctx.restore();
          }
        }
      }
      for (let j = 0; j < lay.strokes.length; j++) {
        const l = lay.strokes[j];
        ctx.strokeStyle = silhouetteBlack ? '#000000' : l.s.c;
        ctx.lineWidth = l.s.w;
        ctx.lineCap = l.s.cap || 'round';
        ctx.lineJoin = l.s.join || 'round';
        if (l.s.miter) ctx.miterLimit = l.s.miter;
        ctx.stroke(l.path);
      }
    }
    ctx.restore();
  }
}

export class EditTextObject extends DisplayObject {
  constructor(cid) {
    super();
    this.cid = cid;
    this.def = RT.getEditTextDef(cid);
    this._text = this.def ? (this.def.text || '') : '';
    this._el = null;
  }

  get text() { return this._text; }
  set text(v) {
    this._text = String(v ?? '');
    if (this._el && this._el.value !== this._text) {
      this._el.value = this._text;
    }
  }

  _ensureOverlay() {
    if (this._el) return;
    const el = document.createElement('textarea');
    el.className = 'swf-edittext';
    el.spellcheck = false;
    el.readOnly = !!(this.def && this.def.readonly);
    el.value = this._text;
    el.addEventListener('input', () => {
      this._text = el.value;
    });
    el.addEventListener('focus', () => {
      if (el.readOnly) {
        setTimeout(() => el.select(), 0);
      }
    });
    RT.overlayEl.appendChild(el);
    RT.activeEditTexts.add(this);
    this._el = el;
  }

  _setOverlayVisible(show) {
    if (!this._el) return;
    this._el.style.display = show ? 'block' : 'none';
  }

  _isAttachedToRoot() {
    let p = this.parent;
    while (p) {
      if (p === RT.root) return true;
      p = p.parent;
    }
    return false;
  }

  _destroyOverlay() {
    if (this._el && this._el.parentNode) {
      this._el.parentNode.removeChild(this._el);
    }
    this._el = null;
    RT.activeEditTexts.delete(this);
  }

  _render(_ctx, parentMat, _parentAlpha, _silhouetteBlack, seenTexts) {
    if (!this.visible) return;
    this._ensureOverlay();
    seenTexts.add(this);
    const m = mulMat(parentMat, this.getLocalMatrix());
    const b = this.def.b;
    const tb = transformBounds(m, b);
    const el = this._el;
    el.style.display = 'block';
    el.style.left = ((tb[0] / 640) * 100) + '%';
    el.style.top = ((tb[1] / 480) * 100) + '%';
    el.style.width = (((tb[2] - tb[0]) / 640) * 100) + '%';
    el.style.height = (((tb[3] - tb[1]) / 480) * 100) + '%';
    const rect = RT.canvas.getBoundingClientRect();
    const scale = rect.width / 640;
    const fs = Math.max(10, (this.def.fontSize || 12) * scale);
    el.style.fontSize = fs + 'px';
    el.style.color = this.def.color || '#000000';
    if (el.value !== this._text && document.activeElement !== el) {
      el.value = this._text;
    }
  }
}

export class Sprite extends DisplayObject {
  constructor() {
    super();
    this._timelineChildren = []; // Sorted by SWF depth
    this._dynamicChildren = [];  // Added via addChild
  }

  addChild(child) {
    if (!child) return child;
    if (child.parent) child.parent.removeChild(child);
    child.parent = this;
    this._dynamicChildren.push(child);
    return child;
  }

  removeChild(child) {
    if (!child) return child;
    let idx = this._dynamicChildren.indexOf(child);
    if (idx >= 0) {
      this._dynamicChildren.splice(idx, 1);
      child.parent = null;
      return child;
    }
    idx = this._timelineChildren.indexOf(child);
    if (idx >= 0) {
      this._timelineChildren.splice(idx, 1);
      child.parent = null;
    }
    return child;
  }

  _getAllChildren() {
    if (this._timelineChildren.length === 0) return this._dynamicChildren;
    if (this._dynamicChildren.length === 0) return this._timelineChildren;
    return this._timelineChildren.concat(this._dynamicChildren);
  }

  _getLocalBounds() {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const all = this._getAllChildren();
    for (let i = 0; i < all.length; i++) {
      const ch = all[i];
      if (ch._isMask) continue;
      const cb = ch._getLocalBounds();
      if (!cb) continue;
      const tb = transformBounds(ch.getLocalMatrix(), cb);
      if (tb[0] < minX) minX = tb[0];
      if (tb[1] < minY) minY = tb[1];
      if (tb[2] > maxX) maxX = tb[2];
      if (tb[3] > maxY) maxY = tb[3];
    }
    if (minX === Infinity) return null;
    return [minX, minY, maxX, maxY];
  }

  _hitTestLocal(wx, wy, worldMat, shapeFlag) {
    // Test children (note: intentionally ignores visible, matching Flash hitTestPoint!)
    const tc = this._timelineChildren;
    for (let i = tc.length - 1; i >= 0; i--) {
      const ch = tc[i];
      if (ch._isMask) continue;
      const cm = mulMat(worldMat, ch.getLocalMatrix());
      if (ch._hitTestLocal(wx, wy, cm, shapeFlag)) return true;
    }
    const dc = this._dynamicChildren;
    for (let i = dc.length - 1; i >= 0; i--) {
      const ch = dc[i];
      if (ch._isMask) continue;
      const cm = mulMat(worldMat, ch.getLocalMatrix());
      if (ch._hitTestLocal(wx, wy, cm, shapeFlag)) return true;
    }
    return false;
  }

  _hitTestMouse(sx, sy, parentMat) {
    if (!this.visible || !this.mouseEnabled || this._isMask) return null;
    const m = mulMat(parentMat, this.getLocalMatrix());

    // If masked, point must be inside mask
    if (this.mask) {
      const mm = this.mask.getWorldMatrix();
      if (!this.mask._hitTestLocal(sx, sy, mm, true)) return null;
    }

    // Check dynamic children top-down first, then timeline children top-down
    const dc = this._dynamicChildren;
    for (let i = dc.length - 1; i >= 0; i--) {
      const hit = dc[i]._hitTestMouse(sx, sy, m);
      if (hit) return hit;
    }
    const tc = this._timelineChildren;
    for (let i = tc.length - 1; i >= 0; i--) {
      const hit = tc[i]._hitTestMouse(sx, sy, m);
      if (hit) return hit;
    }

    // If this container itself has mouse listeners, test if point hits any visible descendant shape
    if (this._hasMouseListeners()) {
      if (this._hitTestVisible(sx, sy, m)) return this;
    }
    return null;
  }

  _hitTestVisible(wx, wy, worldMat) {
    if (!this.visible || this._isMask) return false;
    const dc = this._dynamicChildren;
    for (let i = dc.length - 1; i >= 0; i--) {
      const ch = dc[i];
      if (!ch.visible || ch._isMask) continue;
      const cm = mulMat(worldMat, ch.getLocalMatrix());
      if (ch instanceof Sprite) {
        if (ch._hitTestVisible(wx, wy, cm)) return true;
      } else if (ch._hitTestLocal(wx, wy, cm, true)) {
        return true;
      }
    }
    const tc = this._timelineChildren;
    for (let i = tc.length - 1; i >= 0; i--) {
      const ch = tc[i];
      if (!ch.visible || ch._isMask) continue;
      const cm = mulMat(worldMat, ch.getLocalMatrix());
      if (ch instanceof Sprite) {
        if (ch._hitTestVisible(wx, wy, cm)) return true;
      } else if (ch._hitTestLocal(wx, wy, cm, true)) {
        return true;
      }
    }
    return false;
  }

  _applyClipPath(ctx, mat) {
    // Apply clip from first shape inside this sprite (used by BTN01_DESIGN.unit_mask)
    const tc = this._timelineChildren;
    for (let i = 0; i < tc.length; i++) {
      const ch = tc[i];
      const cm = mulMat(mat, ch.getLocalMatrix());
      if (ch instanceof ShapeObject) {
        ch._applyClipPath(ctx, cm);
        return;
      } else if (ch instanceof Sprite) {
        ch._applyClipPath(ctx, cm);
        return;
      }
    }
  }

  _render(ctx, parentMat, parentAlpha, silhouetteBlack, seenTexts) {
    if (!this.visible || this._isMask) return;
    const alpha = parentAlpha * this.alpha * this._cxAlpha;
    if (alpha <= 0.001) return;

    const m = mulMat(parentMat, this.getLocalMatrix());
    const ct = this.transform.colorTransform;
    const isBlack = silhouetteBlack || (ct && ct.redMultiplier === 0 && ct.greenMultiplier === 0 && ct.blueMultiplier === 0);

    if (this.mask) {
      const mm = this.mask.getWorldMatrix();
      ctx.save();
      this._clipWithMask(ctx, mm);
      this._renderChildren(ctx, m, alpha, isBlack, seenTexts);
      ctx.restore();
      return;
    }

    this._renderChildren(ctx, m, alpha, isBlack, seenTexts);
  }

  _clipWithMask(ctx, maskWorldMat) {
    const findShape = (obj, mat) => {
      if (obj instanceof ShapeObject) return { sh: obj.shapeDef, mat };
      if (obj instanceof Sprite) {
        for (const ch of obj._timelineChildren) {
          const res = findShape(ch, mulMat(mat, ch.getLocalMatrix()));
          if (res) return res;
        }
      }
      return null;
    };
    const found = findShape(this.mask, maskWorldMat);
    if (!found || !found.sh) return;
    const m = found.mat;
    const dpr = RT._dpr || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
    for (const lay of found.sh.layers) {
      for (const f of lay.fills) {
        ctx.clip(f.path, 'evenodd');
        break;
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _renderChildren(ctx, m, alpha, isBlack, seenTexts) {
    const tc = this._timelineChildren;
    for (let i = 0; i < tc.length; i++) {
      tc[i]._render(ctx, m, alpha, isBlack, seenTexts);
    }
    const dc = this._dynamicChildren;
    for (let i = 0; i < dc.length; i++) {
      dc[i]._render(ctx, m, alpha, isBlack, seenTexts);
    }
  }
}

export class MovieClip extends Sprite {
  constructor(cidOrName) {
    super();
    this.cid = typeof cidOrName === 'string' ? RT.getSymbolId(cidOrName) : cidOrName;
    this._def = this.cid ? RT.getSpriteDef(this.cid) : null;
    this._scripts = this.cid ? RT.getFrameScripts(this.cid) : null;
    this.totalFrames = this._def ? Math.max(1, this._def.fc) : 1;
    this.currentFrame = 1;
    this._playing = true;
    this._depthMap = new Map(); // depth -> { cid, obj }
    this._inScript = false;

    this._applyFrame(1, false);
  }

  _resolveFrame(f) {
    if (typeof f === 'string') {
      if (this._def && this._def.labels && this._def.labels[f] !== undefined) {
        return this._def.labels[f];
      }
      const n = Number(f);
      if (!isNaN(n)) return Math.max(1, Math.min(this.totalFrames, n));
      return 1;
    }
    const n = Math.floor(f);
    return Math.max(1, Math.min(this.totalFrames, n));
  }

  _applyFrame(frameNum, runScript = true) {
    this.currentFrame = frameNum;
    if (!this._def || !this._def.frames.length) return;
    const fidx = Math.min(frameNum - 1, this._def.frames.length - 1);
    const list = this._def.frames[fidx] || [];

    const nextDepths = new Set();
    const newTimeline = [];

    for (let i = 0; i < list.length; i++) {
      const desc = list[i];
      const depth = desc.d;
      const cid = desc.cid;
      nextDepths.add(depth);

      const existing = this._depthMap.get(depth);
      let obj;
      if (existing && existing.cid === cid) {
        obj = existing.obj;
        // Only overwrite transform if script hasn't taken ownership
        if (desc.m && obj._rawMatrix !== null) {
          obj._setPlaceMatrix(desc.m);
        }
        if (desc.cx) {
          obj._cxAlpha = desc.cx[3];
        } else {
          obj._cxAlpha = 1;
        }
      } else {
        obj = RT.createDisplayByCid(cid);
        obj.parent = this;
        if (desc.m) obj._setPlaceMatrix(desc.m);
        if (desc.cx) obj._cxAlpha = desc.cx[3];
        if (desc.name) obj.name = desc.name;
        this._depthMap.set(depth, { cid, obj });
      }
      if (desc.name) {
        this[desc.name] = obj;
      }
      newTimeline.push(obj);
    }

    // Clean up removed depths
    for (const [depth, entry] of this._depthMap.entries()) {
      if (!nextDepths.has(depth)) {
        entry.obj.parent = null;
        if (entry.obj.name && this[entry.obj.name] === entry.obj) {
          delete this[entry.obj.name];
        }
        this._depthMap.delete(depth);
      }
    }
    this._timelineChildren = newTimeline;

    if (runScript && this._scripts && !this._inScript) {
      const act = this._scripts[String(frameNum)];
      if (act) {
        this._inScript = true;
        this._runFrameAction(act);
        this._inScript = false;
      }
    }
  }

  _runFrameAction(act) {
    if (act === 'this.stop();') {
      this._playing = false;
      return;
    }
    const mPlay = act.match(/gotoAndPlay\((?:'([^']+)'|(\d+))\)/);
    if (mPlay) {
      const target = mPlay[1] !== undefined ? mPlay[1] : Number(mPlay[2]);
      this.gotoAndPlay(target);
      return;
    }
    const mStop = act.match(/gotoAndStop\((?:'([^']+)'|(\d+))\)/);
    if (mStop) {
      const target = mStop[1] !== undefined ? mStop[1] : Number(mStop[2]);
      this.gotoAndStop(target);
    }
  }

  stop() {
    this._playing = false;
  }

  play() {
    this._playing = true;
  }

  gotoAndStop(frame) {
    this._playing = false;
    const f = this._resolveFrame(frame);
    this._applyFrame(f, false);
  }

  gotoAndPlay(frame) {
    this._playing = true;
    const f = this._resolveFrame(frame);
    this._applyFrame(f, false);
  }

  nextFrame() {
    this._playing = false;
    const next = Math.min(this.totalFrames, this.currentFrame + 1);
    this._applyFrame(next, true);
  }

  prevFrame() {
    this._playing = false;
    const prev = Math.max(1, this.currentFrame - 1);
    this._applyFrame(prev, false);
  }
}
