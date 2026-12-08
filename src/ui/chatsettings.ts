import { getState, update } from '../store';
import { h } from '../dom';

export interface ChatSettingsSheet {
  el: HTMLElement;
  open: () => void;
  close: () => void;
}

// Bottom sheet opened from the cog in the WhatsApp headers (chat list and
// open chat). It holds the settings that belong to WhatsApp itself rather
// than to the phone: currently the Messaging section (read receipts) from
// the phone Settings app, mirrored onto the same store fields so both
// controls stay in sync. Further WhatsApp-side entries will be added here.
export function createChatSettingsSheet(): ChatSettingsSheet {
  const title = h('div', { class: 'sheet-title' }, 'WhatsApp settings');

  const readInput = h('input', { type: 'checkbox' });
  readInput.addEventListener('change', () => {
    update((s) => { s.device.readReceipts = readInput.checked; });
  });
  const readSwitch = h('label', { class: 'switch' }, readInput, h('span', { class: 'slider' }));

  const body = h(
    'div',
    { class: 'cs-body' },
    h('div', { class: 'set-section' }, 'MESSAGING'),
    h('div', { class: 'set-row' }, h('span', { class: 'set-label' }, 'Read receipts'), readSwitch),
    h(
      'div',
      { class: 'set-note' },
      'When on, messages you send from the composer tick sent → delivered → read on their own, like a real chat.',
    ),
  );

  const sheet = h('div', { class: 'sheet' }, title, body);
  const overlay = h('div', { class: 'sheet-overlay' });
  const el = h('div', { class: 'sheet-root' }, overlay, sheet);

  function close(): void {
    overlay.classList.remove('open');
    sheet.classList.remove('open');
  }

  function open(): void {
    readInput.checked = getState().device.readReceipts !== false;
    overlay.classList.add('open');
    sheet.classList.add('open');
  }

  overlay.addEventListener('click', close);

  return { el, open, close };
}
