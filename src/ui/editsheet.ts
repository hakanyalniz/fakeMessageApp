import type { Message, Side, Tick } from '../types';
import { update, addMessage, deleteMessage } from '../store';
import { h } from '../dom';
import { toLocalInput, fromLocalInput } from '../format';

export interface EditSheet {
  el: HTMLElement;
  open: (m: Message | null) => void;
  close: () => void;
}

export function createEditSheet(): EditSheet {
  let editingId: string | null = null;
  let side: Side = 'them';
  let tick: Tick = 'sent';

  const title = h('div', { class: 'sheet-title' }, 'Edit message');

  const youBtn = h('button', { type: 'button' }, 'You');
  const themBtn = h('button', { type: 'button' }, 'Them');
  const seg = h('div', { class: 'seg' }, youBtn, themBtn);

  const textArea = h('textarea', { rows: '3', placeholder: 'Message text' });
  const timeInput = h('input', { type: 'datetime-local' });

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
    title.textContent = m ? 'Edit message' : 'New message';
    textArea.value = m?.text ?? '';
    timeInput.value = toLocalInput(m?.timestamp ?? Date.now());
    tickSel.value = tick;
    delBtn.hidden = !m;
    refreshSeg();
    overlay.classList.add('open');
    sheet.classList.add('open');
    textArea.focus();
  }

  overlay.addEventListener('click', close);
  cancelBtn.addEventListener('click', close);

  delBtn.addEventListener('click', () => {
    if (editingId) deleteMessage(editingId);
    close();
  });

  saveBtn.addEventListener('click', () => {
    const text = textArea.value.trim();
    if (!text) {
      textArea.focus();
      return;
    }
    const timestamp = fromLocalInput(timeInput.value);
    if (editingId) {
      update((s) => {
        const m = s.messages.find((x) => x.id === editingId);
        if (m) {
          m.text = text;
          m.side = side;
          m.timestamp = timestamp;
          m.tick = tick;
        }
      });
    } else {
      addMessage(side, text, timestamp, tick);
    }
    close();
  });

  return { el, open, close };
}