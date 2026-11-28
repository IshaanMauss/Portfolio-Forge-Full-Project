import { createPortal } from 'react-dom';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { coverScale, clampOffset, MIN_ZOOM, MAX_ZOOM } from '../utils/cropMath';
import './ImageCropper.css';

const PREVIEW = 480;
const OUTPUT = 800;
const DEFAULTS = { zoom: 1, ox: 0, oy: 0, rotation: 0, flip: false, brightness: 100, contrast: 100 };

// Preview, crop, zoom, rotate, flip and tune a picture before it is uploaded. The result is re-drawn on a
// canvas, so the uploaded file is a clean square JPEG with no camera metadata (location, device) left in it.
export default function ImageCropper({ file, onCancel, onConfirm }) {
  const canvasRef = useRef(null);
  const dialogRef = useRef(null);
  const imgRef = useRef(null);
  const drag = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [s, setS] = useState(DEFAULTS);

  const draw = useCallback((canvas, size, state) => {
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    const w = img.width; const h = img.height;
    const k = coverScale(w, h, state.rotation, size, state.zoom);
    ctx.save();
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    if ('filter' in ctx) ctx.filter = `brightness(${state.brightness}%) contrast(${state.contrast}%)`;
    ctx.translate(size / 2 + state.ox * size, size / 2 + state.oy * size);
    ctx.rotate((state.rotation * Math.PI) / 180);
    ctx.scale(state.flip ? -k : k, k);
    ctx.drawImage(img, -w / 2, -h / 2);
    ctx.restore();
  }, []);

  // Load with EXIF orientation applied so phone photos are not sideways.
  useEffect(() => {
    let cancelled = false; let url;
    (async () => {
      try {
        let bmp;
        if (window.createImageBitmap) {
          try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { bmp = null; }
        }
        if (!bmp) {
          url = URL.createObjectURL(file);
          bmp = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
        }
        if (cancelled) return;
        imgRef.current = bmp; setReady(true);
      } catch (e) { if (!cancelled) setFailed(true); }
    })();
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url); };
  }, [file]);

  useEffect(() => { if (ready) draw(canvasRef.current, PREVIEW, s); }, [ready, s, draw]);

  // Esc closes; focus moves into the dialog.
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', onKey);
    dialogRef.current?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const update = (patch) => setS((cur) => {
    const next = { ...cur, ...patch };
    const img = imgRef.current;
    if (!img) return next;
    return { ...next, ...clampOffset({ w: img.width, h: img.height, rotation: next.rotation, size: PREVIEW, zoom: next.zoom, ox: next.ox, oy: next.oy }) };
  });

  const onPointerDown = (e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, ox: s.ox, oy: s.oy, w: e.currentTarget.getBoundingClientRect().width || PREVIEW }; };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    update({ ox: drag.current.ox + (e.clientX - drag.current.x) / drag.current.w, oy: drag.current.oy + (e.clientY - drag.current.y) / drag.current.w });
  };
  const onPointerUp = () => { drag.current = null; };
  const onWheel = (e) => update({ zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, s.zoom - e.deltaY * 0.002)) });
  const onKeyNudge = (e) => {
    const step = 0.02; const map = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (map[e.key]) { e.preventDefault(); update({ ox: s.ox + map[e.key][0], oy: s.oy + map[e.key][1] }); }
    if (e.key === '+' || e.key === '=') update({ zoom: Math.min(MAX_ZOOM, s.zoom + 0.1) });
    if (e.key === '-') update({ zoom: Math.max(MIN_ZOOM, s.zoom - 0.1) });
  };

  const confirm = () => {
    setBusy(true);
    const out = document.createElement('canvas');
    out.width = OUTPUT; out.height = OUTPUT;
    draw(out, OUTPUT, s);
    out.toBlob((blob) => { setBusy(false); if (blob) onConfirm(blob); else setFailed(true); }, 'image/jpeg', 0.9);
  };

  const modal = (
    <div className="crop-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="crop-dialog" role="dialog" aria-modal="true" aria-label="Edit profile picture" tabIndex={-1} ref={dialogRef} onKeyDown={onKeyNudge}>
        <div className="crop-head">
          <h3>Edit your picture</h3>
          <button type="button" className="crop-x" onClick={onCancel} aria-label="Close without saving">✕</button>
        </div>
        {failed ? <p className="crop-error">This image could not be opened. Try a different PNG, JPEG or WebP file.</p> : (
          <>
            <div className="crop-body">
              <div className="crop-stage">
                <canvas ref={canvasRef} width={PREVIEW} height={PREVIEW} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onWheel={onWheel} aria-label="Drag to reposition, scroll to zoom" />
                <div className="crop-mask" aria-hidden="true" />
                {!ready && <div className="crop-loading">Loading…</div>}
              </div>
              <div className="crop-side">
                <p className="crop-hint">Drag to move · scroll or slide to zoom. The circle is how it appears on your portfolio.</p>
                <div className="crop-row">
                  <span aria-hidden="true">🔍</span>
                  <input type="range" aria-label="Zoom" min={MIN_ZOOM} max={MAX_ZOOM} step="0.01" value={s.zoom} onChange={(e) => update({ zoom: Number(e.target.value) })} />
                </div>
                <div className="crop-tools">
                  <button type="button" onClick={() => update({ rotation: (s.rotation + 270) % 360 })}>⟲ Left</button>
                  <button type="button" onClick={() => update({ rotation: (s.rotation + 90) % 360 })}>⟳ Right</button>
                  <button type="button" onClick={() => update({ flip: !s.flip })} aria-pressed={s.flip}>⇋ Flip</button>
                  <button type="button" onClick={() => setS(DEFAULTS)}>Reset</button>
                </div>
                <details className="crop-adjust">
                  <summary>Brightness &amp; contrast</summary>
                  <label>Brightness<input type="range" min="60" max="140" step="1" value={s.brightness} onChange={(e) => update({ brightness: Number(e.target.value) })} /></label>
                  <label>Contrast<input type="range" min="60" max="140" step="1" value={s.contrast} onChange={(e) => update({ contrast: Number(e.target.value) })} /></label>
                </details>
                <p className="crop-privacy">Saved as a clean 800 × 800 copy. Camera details such as location are removed.</p>
              </div>
            </div>
          </>
        )}
        <div className="crop-actions">
          <button type="button" className="crop-cancel" onClick={onCancel}>Cancel</button>
          {!failed && <button type="button" className="crop-save" onClick={confirm} disabled={!ready || busy}>{busy ? 'Preparing…' : 'Use this picture'}</button>}
        </div>
      </div>
    </div>
  );
  // Rendered on <body> so no editor-panel styles can reach it.
  return createPortal(modal, document.body);
}
