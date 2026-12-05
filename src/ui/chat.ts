import type { Message } from '../types';
import { getState, addMessage } from '../store';
import { clear, h, icon } from '../dom';
import { formatTime, dayLabel, sameDay } from '../format';
import { icBack, icPencil, icPlus, icSend, icTick1, icTick2 } from '../icons';

export interface ChatHandle {
  el: HTMLElement;
  update: () => void;
}

const AVATAR_COLORS = ['#6a9c89', '#a38bc7', '#c78b8b', '#8ba3c7', '#c7b28b'];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

function avatarColor(name: string): string {
  let sum = 0;
  for (const ch of name) sum += ch.codePointAt(0) ?? 0;
  return AVATAR_COLORS[sum % AVATAR_COLORS.length]!;
}

function bubbleEl(m: Message): HTMLElement {
  const row = h('div', { class: `msg-row ${m.side}` });
  const bubble = h('div', { class: `bubble ${m.side}`, 'data-id': m.id });
  bubble.append(h('span', { class: 'bubble-text' }, m.text));
  const meta = h('span', { class: 'bubble-meta' });
  meta.append(h('span', { class: 'bubble-time' }, formatTime(m.timestamp)));
  if (m.side === 'me') {
    meta.append(icon(m.tick === 'sent' ? icTick1 : icTick2, `tick ${m.tick}`));
  }
  bubble.append(meta);
  row.append(bubble);
  return row;
}

export function createChatApp(opts: {
  onBack: () => void;
  onEdit: (m: Message) => void;
  onAdd: () => void;
}): ChatHandle {
  let editMode = false;

  const backBtn = h('button', { class: 'head-btn', type: 'button', title: 'Back' }, icon(icBack));
  backBtn.addEventListener('click', opts.onBack);

  const avatarEl = h('div', { class: 'avatar' });
  const nameEl = h('div', { class: 'head-name' });
  const statusEl = h('div', { class: 'head-status' });

  const addBtn = h('button', { class: 'head-btn', type: 'button', title: 'New message' }, icon(icPlus));
  addBtn.addEventListener('click', opts.onAdd);
  const editBtn = h('button', { class: 'head-btn', type: 'button', title: 'Toggle edit mode' }, icon(icPencil));
  editBtn.addEventListener('click', () => {
    editMode = !editMode;
    refreshEditUI();
    renderList();
  });

  const header = h(
    'div',
    { class: 'app-header chat-header' },
    backBtn,
    avatarEl,
    h('div', { class: 'head-info' }, nameEl, statusEl),
    h('div', { class: 'head-actions' }, addBtn, editBtn),
  );

  const list = h('div', { class: 'chat-list' });
  const scroll = h('div', { class: 'chat-scroll' }, list);
  scroll.addEventListener('click', (e: MouseEvent) => {
    if (!editMode) return;
    const bubble = (e.target as HTMLElement).closest<HTMLElement>('.bubble');
    const id = bubble?.dataset.id;
    if (!id) return;
    const m = getState().messages.find((x) => x.id === id);
    if (m) opts.onEdit(m);
  });

  const textarea = h('textarea', { class: 'comp-text', placeholder: 'Message', rows: '1' });
  const sendBtn = h('button', { class: 'comp-send', type: 'button', title: 'Send' }, icon(icSend));

  function autoGrow(): void {
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 96)}px`;
  }
  textarea.addEventListener('input', autoGrow);
  textarea.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  });

  function send(): void {
    const text = textarea.value.trim();
    if (!text) return;
    addMessage('me', text);
    textarea.value = '';
    autoGrow();
    textarea.focus();
  }
  sendBtn.addEventListener('click', send);

  const composer = h(
    'div',
    { class: 'composer' },
    h('div', { class: 'comp-input' }, textarea),
    sendBtn,
  );

  const el = h('div', { class: 'screen chat', 'data-name': 'chat' }, header, scroll, composer);

  function refreshEditUI(): void {
    el.classList.toggle('editing', editMode);
    addBtn.hidden = !editMode;
    editBtn.classList.toggle('on', editMode);
  }

  function renderList(): void {
    const { messages, contact } = getState();
    nameEl.textContent = contact.name;
    statusEl.textContent = contact.status;
    avatarEl.textContent = initials(contact.name);
    avatarEl.style.background = avatarColor(contact.name);

    clear(list);
    const sorted = [...messages].sort((a, b) => a.timestamp - b.timestamp);
    let prev = 0;
    for (const m of sorted) {
      if (prev === 0 || !sameDay(m.timestamp, prev)) {
        list.append(h('div', { class: 'day-sep' }, h('span', null, dayLabel(m.timestamp))));
      }
      prev = m.timestamp;
      list.append(bubbleEl(m));
    }
    scroll.scrollTop = scroll.scrollHeight;
  }

  refreshEditUI();
  renderList();

  return { el, update: renderList };
}