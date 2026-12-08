import type { Contact, Message } from '../types';
import { getState, getContact, startConversation, removeConversation } from '../store';
import { h, icon } from '../dom';
import { formatTime, dayLabel, sameDay } from '../format';
import { initials, avatarColor } from './chat';
import { icBack, icPlus, icPencil, icTrash, icCog } from '../icons';

export interface ChatListHandle {
  el: HTMLElement;
  update: () => void;
}

function avatarEl(name: string, avatar: string | undefined): HTMLElement {
  const a = h('div', { class: 'avatar cl-avatar' });
  if (avatar) {
    a.style.background = `center/cover url("${avatar}")`;
  } else {
    a.style.background = avatarColor(name);
    a.textContent = initials(name);
  }
  return a;
}

// WhatsApp-style chat list — the WhatsApp app's home screen. Rows open the
// conversation; the pencil toggles a remove mode; the plus picks a contact
// to start a new chat with.
export function createChatListApp(opts: {
  onOpenChat: (contactId: string) => void;
  onOpenContacts: () => void;
  onBack: () => void;
  onChatSettings: () => void;
}): ChatListHandle {
  let editMode = false;

  const backBtn = h('button', { class: 'head-btn', type: 'button', title: 'Back' }, icon(icBack));
  backBtn.addEventListener('click', opts.onBack);
  const addBtn = h('button', { class: 'head-btn', type: 'button', title: 'New chat' }, icon(icPlus));
  const editBtn = h('button', { class: 'head-btn', type: 'button', title: 'Edit chat list' }, icon(icPencil));
  const cogBtn = h('button', { class: 'head-btn', type: 'button', title: 'WhatsApp settings' }, icon(icCog));
  cogBtn.addEventListener('click', opts.onChatSettings);
  const header = h(
    'div',
    { class: 'app-header' },
    backBtn,
    h('div', { class: 'head-title' }, 'WhatsApp'),
    h('div', { class: 'head-actions' }, addBtn, editBtn, cogBtn),
  );

  const rows = h('div', { class: 'cl-rows' });
  const empty = h(
    'div',
    { class: 'cl-empty' },
    'No chats yet.',
    h('br'),
    h('br'),
    'Tap + to start a chat with someone from your Contacts app.',
  );
  const body = h('div', { class: 'cl-body' }, rows, empty);

  // --- "new chat" picker ---
  const pickerList = h('div', { class: 'picker-list' });
  const pickerEmpty = h('div', { class: 'picker-empty' }, 'No contacts to chat with yet.');
  const contactsBtn = h('button', { class: 'btn btn-ghost picker-contacts', type: 'button' }, 'Open Contacts app');
  contactsBtn.addEventListener('click', () => {
    closePicker();
    opts.onOpenContacts();
  });
  const picker = h(
    'div',
    { class: 'cl-picker' },
    h('div', { class: 'picker-backdrop' }),
    h(
      'div',
      { class: 'picker-panel' },
      h('div', { class: 'picker-title' }, 'New chat'),
      pickerList,
      pickerEmpty,
      contactsBtn,
    ),
  );
  const backdrop = picker.querySelector<HTMLElement>('.picker-backdrop')!;
  backdrop.addEventListener('click', closePicker);

  function closePicker(): void {
    picker.classList.remove('open');
  }

  function openPicker(): void {
    renderPicker();
    picker.classList.add('open');
  }

  addBtn.addEventListener('click', openPicker);
  editBtn.addEventListener('click', () => {
    editMode = !editMode;
    editBtn.classList.toggle('on', editMode);
    update();
  });

  function renderPicker(): void {
    const { contacts, conversations } = getState();
    const chatWith = new Set(conversations.map((c) => c.contactId));
    const addable = contacts.filter((c) => !chatWith.has(c.id));
    pickerList.replaceChildren(
      ...addable.map((c) => {
        const row = h(
          'button',
          { class: 'picker-row', type: 'button' },
          avatarEl(c.name, c.avatar),
          h('div', { class: 'picker-main' }, h('div', { class: 'cl-name' }, c.name), h('div', { class: 'cl-number' }, c.number)),
        );
        row.addEventListener('click', () => {
          startConversation(c.id);
          closePicker();
          opts.onOpenChat(c.id);
        });
        return row;
      }),
    );
    pickerEmpty.hidden = addable.length > 0;
  }

  function render(): void {
    const { conversations } = getState();
    type Row = { contact: Contact; last: Message | undefined };
    const withLast: Row[] = [];
    for (const conv of conversations) {
      const contact = getContact(conv.contactId);
      if (!contact) continue;
      withLast.push({ contact, last: conv.messages.length ? conv.messages[conv.messages.length - 1] : undefined });
    }
    withLast.sort((a, b) => (b.last?.timestamp ?? 0) - (a.last?.timestamp ?? 0));

    rows.replaceChildren(
      ...withLast.map(({ contact, last }) => {
        const row = h('button', { class: 'cl-row', type: 'button' }, avatarEl(contact.name, contact.avatar));
        const preview = last
          ? (last.side === 'me' ? 'You: ' : '') + (last.image && !last.text ? '📷 Photo' : last.text)
          : 'Tap to start chatting';
        const time = last ? (sameDay(last.timestamp, Date.now()) ? formatTime(last.timestamp) : dayLabel(last.timestamp)) : '';
        row.append(
          h(
            'div',
            { class: 'cl-main' },
            h('div', { class: 'cl-name' }, contact.name),
            h('div', { class: 'cl-preview' }, preview),
          ),
          h('div', { class: 'cl-side' }, time && h('div', { class: 'cl-time' }, time)),
        );
        if (editMode) {
          const del = h('button', { class: 'cl-del', type: 'button', title: 'Remove chat' }, icon(icTrash));
          del.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.confirm(`Remove the chat with ${contact.name}? They stay in your Contacts app.`)) {
              removeConversation(contact.id);
              update();
            }
          });
          row.append(del);
          row.classList.add('editing');
        } else {
          row.addEventListener('click', () => opts.onOpenChat(contact.id));
        }
        return row;
      }),
    );
    empty.hidden = withLast.length > 0;
  }

  const el = h('div', { class: 'screen chats', 'data-name': 'chats' }, header, body, picker);

  function update(): void {
    render();
    if (picker.classList.contains('open')) renderPicker();
  }
  update();

  return { el, update };
}
