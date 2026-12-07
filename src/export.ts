// Rasterizes the phone frame (bezel + current screen) to a PNG.
// Approach: clone the phone node, embed the app's own stylesheet into an SVG
// <style> so the clone keeps its look (pseudo-elements included — images are
// already data URLs), rasterize via SVG foreignObject onto a 2x canvas and
// download. No runtime dependencies.

function stylesheetText(): string {
  const parts: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(sheet.cssRules)) parts.push(rule.cssText);
    } catch {
      // cross-origin sheet — nothing we can inline
    }
  }
  // Freeze animations and transitions in the raster: an SVG image starts at
  // t=0 of its own timeline, where e.g. the screen-in fade still has the
  // active screen at opacity 0 (a pitch-black screen in the export).
  const css = parts.join('\n') + '\n* { animation: none !important; transition: none !important; }';
  return css.replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

// Scroll containers (chat scroll, settings body) lose their offset in a clone;
// pull the content up with a negative margin so the export matches the view.
function fixScrollOffsets(orig: Element, copy: Element): void {
  const o = orig as HTMLElement;
  const c = copy as HTMLElement;
  if (o.scrollTop > 0 && c.firstElementChild) {
    (c.firstElementChild as HTMLElement).style.marginTop = `${-o.scrollTop}px`;
  }
  for (let i = 0; i < orig.children.length && i < copy.children.length; i++) {
    fixScrollOffsets(orig.children[i], copy.children[i]);
  }
}

export async function exportPhonePng(phoneEl: HTMLElement, screenName: string): Promise<void> {
  const clone = phoneEl.cloneNode(true) as HTMLElement;
  // Drop the drag transform, then neutralize the centering rules so the clone
  // sits exactly at the SVG origin.
  clone.removeAttribute('style');
  clone.style.position = 'static';
  clone.style.left = '0';
  clone.style.top = '0';
  clone.style.transform = 'none';
  // Body-level inheritance does not reach inside a foreignObject; copy the
  // few inherited properties that matter for text metrics.
  const bodyStyle = getComputedStyle(document.body);
  clone.style.fontFamily = bodyStyle.fontFamily;
  clone.style.lineHeight = bodyStyle.lineHeight;
  clone.style.letterSpacing = bodyStyle.letterSpacing;
  fixScrollOffsets(phoneEl, clone);

  const w = phoneEl.offsetWidth;
  const h = phoneEl.offsetHeight;
  clone.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
    `<defs><style>${stylesheetText()}</style></defs>` +
    `<foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(clone)}</foreignObject>` +
    `</svg>`;

  // Data URL, not blob URL: Chromium taints the canvas when drawing SVG
  // images loaded from blob: URLs ("Tainted canvases may not be
  // exported"); data: URLs are origin-clean by spec.
  const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('The browser could not rasterize this screen.'));
    img.src = svgUrl;
  });
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is unavailable in this browser.');
  ctx.scale(scale, scale);
  ctx.drawImage(img, 0, 0);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Canvas export failed.');
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `fakechat-${screenName}-${stamp}.png`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
