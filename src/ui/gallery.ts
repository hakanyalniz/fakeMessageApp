import { getState } from '../store';
import { h, icon } from '../dom';
import { icBack } from '../icons';

export interface GalleryHandle {
  el: HTMLElement;
  update: () => void;
}

// Gallery app — shows every image exchanged in the chat (both sides),
// newest first. Clicking a photo opens the full-screen viewer.
export function createGalleryApp(onBack: () => void, onView: (src: string) => void): GalleryHandle {
  const backBtn = h('button', { class: 'head-btn', type: 'button', title: 'Back' }, icon(icBack));
  backBtn.addEventListener('click', onBack);
  const header = h('div', { class: 'app-header' }, backBtn, h('div', { class: 'head-title' }, 'Photos'));

  const grid = h('div', { class: 'gal-grid' });
  const empty = h(
    'div',
    { class: 'gal-empty' },
    'No photos yet.',
    h('br'),
    h('br'),
    'Send or receive an image in the chat and it will appear here.',
  );
  const body = h('div', { class: 'gal-body' }, grid, empty);

  function update(): void {
    const photos = getState()
      .conversations.flatMap((c) => c.messages)
      .filter((m) => m.image)
      .sort((a, b) => b.timestamp - a.timestamp);
    grid.replaceChildren(
      ...photos.map((m) => {
        const src = m.image!;
        const btn = h('button', { class: 'gal-item', type: 'button', title: 'View photo' }, h('img', { src, alt: '' }));
        btn.addEventListener('click', () => onView(src));
        return btn;
      }),
    );
    empty.hidden = photos.length > 0;
  }
  update();

  return {
    el: h('div', { class: 'screen gallery', 'data-name': 'gallery' }, header, body),
    update,
  };
}
