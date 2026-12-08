import type { Message, Side, Tick } from '../types';
import { update, addMessage, deleteMessage, getActiveChatId } from '../store';
import { h, toast } from '../dom';
import { toLocalInput, fromLocalInput } from '../format';
import { pickImage, compressImage } from '../image';

export interface EditSheet {
  el: HTMLElement;
  open: (m: Message | null) => void;
  close: () => void;
}

export function createEditSheet(): EditSheet {
  let editingId: string | null = null;
  let side: Side = 'them';
  let tick: Tick = 'sent';
  let image: string | undefined;

  const title = h('div', { class: 'sheet-title' }, 'Edit message');

  const youBtn = h('button', { type: 'button' }, 'You');
  const themBtn = h('button', { type: 'button' }, 'Them');
  const seg = h('div', { class: 'seg' }, youBtn, themBtn);

  const textArea = h('textarea', { rows: '3', placeholder: 'Message text (optional if there is an image)' });
  // step=1 keeps seconds in the value: minute-precision stamps would make
  // messages staged within the same minute sort before earlier composer
  // sends (the chat list sorts by timestamp).
  const timeInput = h('input', { type: 'datetime-local', step: '1' });

  const tickSel = h(
    'select',
    null,
    h('option', { value: 'sent' }, 'Sent (✓)'),
    h('option', { value: 'delivered' }, 'Delivered (✓✓)'),
    h('option', { value: 'read' }, 'Read (✓✓ blue)'),
  );
  tickSel.addEventListener('change', () => {
    tick = tickSel.value as Tick;
  });
  const tickField = h('div', { class: 'sheet-field' }, h('div', { class: 'f' }, 'TICKS'), tickSel);

  function refreshSeg(): void {
    youBtn.classList.toggle('on', side === 'me');
    themBtn.classList.toggle('on', side === 'them');
    tickField.hidden = side !== 'me';
  }
  youBtn.addEventListener('click', () => { side = 'me'; refreshSeg(); });
  themBtn.addEventListener('click', () => { side = 'them'; refreshSeg(); });

  // --- image field ---
  const imgPreview = h('img', { class: 'sheet-img-preview', alt: 'Image preview' });
  const imgChoose = h('button', { class: 'btn btn-ghost', type: 'button' }, 'Choose image…');
  const imgRemove = h('button', { class: 'btn btn-danger', type: 'button' }, 'Remove');

  function refreshImg(): void {
    if (image) {
      imgPreview.src = image;
      imgPreview.hidden = false;
      imgRemove.hidden = false;
      imgChoose.textContent = 'Replace image…';
    } else {
      imgPreview.hidden = true;
      imgRemove.hidden = true;
      imgChoose.textContent = 'Choose image…';
    }
  }

  imgChoose.addEventListener('click', async () => {
    const file = await pickImage();
    if (!file) return;
    try {
      image = await compressImage(file);
      refreshImg();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not read that image.');
    }
  });
  imgRemove.addEventListener('click', () => {
    image = undefined;
    refreshImg();
  });

  const imageField = h(
    'div',
    { class: 'sheet-field' },
    h('div', { class: 'f' }, 'IMAGE'),
    imgPreview,
    h('div', { class: 'sheet-img-actions' }, imgChoose, imgRemove),
  );

  const delBtn = h('button', { class: 'btn btn-danger', type: 'button' }, 'Delete');
  const cancelBtn = h('button', { class: 'btn btn-ghost', type: 'button' }, 'Cancel');
  const saveBtn = h('button', { class: 'btn btn-primary', type: 'button' }, 'Save');

  const sheet = h(
    'div',
    { class: 'sheet' },
    title,
    h('div', { class: 'f' }, 'SENDER'),
    seg,
    h('div', { class: 'f' }, 'MESSAGE'),
    textArea,
    imageField,
    h('div', { class: 'f' }, 'SENT TIME'),
    timeInput,
    tickField,
    h('div', { class: 'sheet-actions' }, delBtn, cancelBtn, saveBtn),
  );
  const overlay = h('div', { class: 'sheet-overlay' });
  const el = h('div', { class: 'sheet-root' }, overlay, sheet);

  function close(): void {
    overlay.classList.remove('open');
    sheet.classList.remove('open');
  }

  function open(m: Message | null): void {
    editingId = m?.id ?? null;
    side = m?.side ?? 'them';
    tick = m?.tick ?? 'sent';
    image = m?.image;
    title.textContent = m ? 'Edit message' : 'New message';
    textArea.value = m?.text ?? '';
    timeInput.value = toLocalInput(m?.timestamp ?? Date.now());
    tickSel.value = tick;
    delBtn.hidden = !m;
    refreshSeg();
    refreshImg();
    overlay.classList.add('open');
    sheet.classList.add('open');
    // preventScroll: the sheet slides in from below the fold; a plain focus()
    // makes the browser scroll the overflow:hidden phone screen to reach the
    // textarea, which shifts every absolutely-positioned sheet root upward.
    textArea.focus({ preventScroll: true });
  }

  overlay.addEventListener('click', close);
  cancelBtn.addEventListener('click', close);

  delBtn.addEventListener('click', () => {
    if (editingId) deleteMessage(editingId);
    close();
  });

  saveBtn.addEventListener('click', () => {
    const text = textArea.value.trim();
    if (!text && !image) {
      toast('Add some text or an image first.');
      textArea.focus({ preventScroll: true });
      return;
    }
    const timestamp = fromLocalInput(timeInput.value);
    if (editingId) {
      update((s) => {
        const conv = s.conversations.find((c) => c.contactId === getActiveChatId());
        const m = conv?.messages.find((x) => x.id === editingId);
        if (m) {
          m.text = text;
          m.side = side;
          m.timestamp = timestamp;
          m.tick = tick;
          m.image = image;
        }
      });
    } else {
      // Staged/authored message: the read-receipt simulation must not touch
      // the tick chosen here, whatever it is.
      addMessage(side, text, timestamp, tick, image, false);
    }
    close();
  });

  return { el, open, close };
}
