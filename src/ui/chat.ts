import type { Message } from '../types';
import { addMessage, findMessage, getActiveConversation, getContact, setTyping } from '../store';
import { clear, h, icon, toast } from '../dom';
import { formatTime, dayLabel, sameDay } from '../format';
import { icBack, icPencil, icPlus, icSend, icTick1, icTick2, icClip, icTyping, icCog } from '../icons';
import { pickImage, compressImage } from '../image';
import { playSfx } from '../sfx';

export interface ChatHandle {
  el: HTMLElement;
  update: () => void;
}

const AVATAR_COLORS = ['#6a9c89', '#a38bc7', '#c78b8b', '#8ba3c7', '#c7b28b'];

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

export function avatarColor(name: string): string {
  let sum = 0;
  for (const ch of name) sum += ch.codePointAt(0) ?? 0;
  return AVATAR_COLORS[sum % AVATAR_COLORS.length]!;
}

function bubbleEl(m: Message): HTMLElement {
  const row = h('div', { class: `msg-row ${m.side}` });
  const bubble = h('div', {
    class: `bubble ${m.side}${m.image ? ' image' : ''}${m.image && !m.text ? ' only-img' : ''}`,
    'data-id': m.id,
  });
  if (m.image) {
    bubble.append(h('img', { class: 'bubble-img', src: m.image, alt: 'Shared photo' }));
  }
  if (m.text) {
    bubble.append(h('span', { class: 'bubble-text' }, m.text));
  }
  // Invisible spacer reserves the WhatsApp-style notch so the timestamp
  // always has its own empty area (text wraps around it on the last line).
  bubble.append(h('span', { class: 'bubble-meta-spacer' }));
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
  onProfile: () => void;
  onImage: (src: string) => void;
  onChatSettings: () => void;
}): ChatHandle {
  let editMode = false;

  const backBtn = h('button', { class: 'head-btn', type: 'button', title: 'Back' }, icon(icBack));
  backBtn.addEventListener('click', opts.onBack);

  const avatarEl = h('div', { class: 'avatar', title: 'Contact info' });
  const nameEl = h('div', { class: 'head-name' });
  const statusEl = h('div', { class: 'head-status' });
  const headInfo = h('div', { class: 'head-info', title: 'Contact info' }, nameEl, statusEl);
  avatarEl.addEventListener('click', opts.onProfile);
  headInfo.addEventListener('click', opts.onProfile);

  const addBtn = h('button', { class: 'head-btn', type: 'button', title: 'New message' }, icon(icPlus));
  addBtn.addEventListener('click', opts.onAdd);
  const editBtn = h('button', { class: 'head-btn', type: 'button', title: 'Toggle edit mode' }, icon(icPencil));
  editBtn.addEventListener('click', () => {
    editMode = !editMode;
    refreshEditUI();
    renderList();
  });
  const typingBtn = h('button', { class: 'head-btn', type: 'button', title: 'Toggle typing indicator' }, icon(icTyping));
  typingBtn.addEventListener('click', () => {
    const c = getActiveConversation();
    if (c) setTyping(c.contactId, !c.typing);
  });
  // Cog sits right of the pencil: edit mode extends +/typing to the left of
  // the pencil, so neither the pencil nor the cog moves when it toggles.
  const cogBtn = h('button', { class: 'head-btn', type: 'button', title: 'WhatsApp settings' }, icon(icCog));
  cogBtn.addEventListener('click', opts.onChatSettings);

  const header = h(
    'div',
    { class: 'app-header chat-header' },
    backBtn,
    avatarEl,
    headInfo,
    h('div', { class: 'head-actions' }, addBtn, typingBtn, editBtn, cogBtn),
  );

  const list = h('div', { class: 'chat-list' });
  const scroll = h('div', { class: 'chat-scroll' }, list);
  scroll.addEventListener('click', (e: MouseEvent) => {
    const bubble = (e.target as HTMLElement).closest<HTMLElement>('.bubble');
    const id = bubble?.dataset.id;
    if (!id) return;
    const m = findMessage(id);
    if (!m) return;
    if (editMode) {
      opts.onEdit(m);
      return;
    }
    // Pristine mode: image bubbles open the full-screen viewer.
    if (m.image) opts.onImage(m.image);
  });

  const textarea = h('textarea', { class: 'comp-text', placeholder: 'Message', rows: '1' });
  const attachBtn = h('button', { class: 'comp-attach', type: 'button', title: 'Send a photo' }, icon(icClip));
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
    playSfx('send');
    textarea.value = '';
    autoGrow();
    textarea.focus();
  }
  sendBtn.addEventListener('click', send);

  attachBtn.addEventListener('click', async () => {
    const file = await pickImage();
    if (!file) return;
    try {
      const data = await compressImage(file);
      addMessage('me', '', Date.now(), 'sent', data);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not attach that image.');
    }
  });

  const composer = h(
    'div',
    { class: 'composer' },
    h('div', { class: 'comp-input' }, attachBtn, textarea),
    sendBtn,
  );

  const el = h('div', { class: 'screen chat', 'data-name': 'chat' }, header, scroll, composer);

  function refreshEditUI(): void {
    el.classList.toggle('editing', editMode);
    addBtn.hidden = !editMode;
    editBtn.classList.toggle('on', editMode);
    typingBtn.hidden = !editMode;
  }

  function renderList(): void {
    const conv = getActiveConversation();
    const contact = getContact(conv?.contactId);
    if (!conv || !contact) {
      clear(list);
      nameEl.textContent = '';
      statusEl.textContent = '';
      return;
    }
    nameEl.textContent = contact.name;
    statusEl.textContent = conv.typing ? 'typing…' : contact.status;
    if (contact.avatar) {
      avatarEl.textContent = '';
      avatarEl.style.background = `center/cover url("${contact.avatar}")`;
    } else {
      avatarEl.style.background = avatarColor(contact.name);
      avatarEl.textContent = initials(contact.name);
    }

    clear(list);
    const sorted = [...conv.messages].sort((a, b) => a.timestamp - b.timestamp);
    let prev = 0;
    for (const m of sorted) {
      if (prev === 0 || !sameDay(m.timestamp, prev)) {
        list.append(h('div', { class: 'day-sep' }, h('span', null, dayLabel(m.timestamp))));
      }
      prev = m.timestamp;
      list.append(bubbleEl(m));
    }
    typingBtn.classList.toggle('on', !!conv.typing);
    if (conv.typing) {
      // Scene element, not a message: pulsing dots bubble at the end.
      const row = h('div', { class: 'msg-row them' });
      const dots = h('div', { class: 'bubble them typing-bubble' });
      dots.append(h('span', { class: 'tdot' }), h('span', { class: 'tdot' }), h('span', { class: 'tdot' }));
      row.append(dots);
      list.append(row);
    }
    scroll.scrollTop = scroll.scrollHeight;
  }

  refreshEditUI();
  renderList();

  return { el, update: renderList };
}
