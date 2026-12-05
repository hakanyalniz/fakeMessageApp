import { h, icon } from '../dom';
import { icX } from '../icons';

export interface Lightbox {
  el: HTMLElement;
  show: (src: string) => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;
const DRAG_THRESHOLD = 4;

// Full-screen photo viewer inside the phone: scroll wheel zooms (anchored
// at the cursor), holding left mouse button and dragging pans. Close with
// the X, a click on the dark background, or Escape.
export function createLightbox(): Lightbox {
  const img = h('img', { class: 'lb-img', alt: 'Photo', draggable: 'false' });
  const closeBtn = h('button', { class: 'lb-close', type: 'button', title: 'Close' }, icon(icX));
  const el = h('div', { class: 'lightbox' }, closeBtn, img);

  let scale = 1;
  let tx = 0;
  let ty = 0;
  let dragging = false;
  let dragMoved = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;

  function apply(): void {
    img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    el.classList.toggle('zoomed', scale > 1.01);
  }

  function reset(): void {
    scale = 1;
    tx = 0;
    ty = 0;
    apply();
  }

  // Zoom so the point under (clientX, clientY) stays fixed.
  function zoomAt(clientX: number, clientY: number, next: number): void {
    const clamped = Math.min(MAX_SCALE, Math.max(MIN_SCALE, next));
    const r = img.getBoundingClientRect();
    // Focal point relative to the image's untransformed top-left corner.
    const gx = clientX - r.left + tx;
    const gy = clientY - r.top + ty;
    const k = clamped / scale;
    tx = gx - (gx - tx) * k;
    ty = gy - (gy - ty) * k;
    scale = clamped;
    if (scale <= 1.001) reset();
    else apply();
  }

  function close(): void {
    el.classList.remove('open');
    img.removeAttribute('src');
    reset();
  }

  function show(src: string): void {
    img.src = src;
    reset();
    el.classList.add('open');
  }

  el.addEventListener(
    'wheel',
    (e: WheelEvent) => {
      e.preventDefault();
      zoomAt(e.clientX, e.clientY, scale * (e.deltaY < 0 ? 1.2 : 1 / 1.2));
    },
    { passive: false },
  );

  el.addEventListener('pointerdown', (e: PointerEvent) => {
    if (e.button !== 0) return;
    // Don't start a drag (or capture the pointer) on the close button,
    // otherwise the click gets retargeted and the X stops working when
    // the zoomed photo sits underneath it.
    if ((e.target as HTMLElement).closest('.lb-close')) return;
    dragging = true;
    dragMoved = false;
    startX = lastX = e.clientX;
    startY = lastY = e.clientY;
    el.setPointerCapture(e.pointerId);
  });

  el.addEventListener('pointermove', (e: PointerEvent) => {
    if (!dragging) return;
    if (!dragMoved) {
      if (Math.hypot(e.clientX - startX, e.clientY - startY) < DRAG_THRESHOLD) return;
      dragMoved = true;
      el.classList.add('panning');
    }
    tx += e.clientX - lastX;
    ty += e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    apply();
  });

  function endDrag(): void {
    dragging = false;
    el.classList.remove('panning');
  }
  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', endDrag);

  el.addEventListener('click', (e: MouseEvent) => {
    if (dragMoved) {
      // This click ends a pan — don't treat it as a close.
      dragMoved = false;
      return;
    }
    // Pointer capture retargets clicks to the overlay, so decide by
    // position: only a click on the dark background (outside the photo)
    // closes the viewer.
    const r = img.getBoundingClientRect();
    const inside =
      e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) close();
  });

  closeBtn.addEventListener('click', close);
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape' && el.classList.contains('open')) close();
  });

  return { el, show };
}