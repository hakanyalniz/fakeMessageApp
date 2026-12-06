import { getState, addContact, removeContact, findDuplicateContact } from '../store';
import { h, icon, toast } from '../dom';
import { icBack, icPlus, icTrash } from '../icons';
import { initials, avatarColor } from './chat';

export interface ContactsHandle {
  el: HTMLElement;
  update: () => void;
}

// Contacts app — the phone's address book. Add people (name + phone number
// or email) and remove them; removing a contact also removes their chat.
// Tapping a row opens the contact editor.
export function createContactsApp(opts: {
  onBack: () => void;
  onEditContact: (contactId: string) => void;
}): ContactsHandle {
  const backBtn = h('button', { class: 'head-btn', type: 'button', title: 'Back' }, icon(icBack));
  backBtn.addEventListener('click', opts.onBack);
  const addBtn = h('button', { class: 'head-btn', type: 'button', title: 'Add contact' }, icon(icPlus));

  const header = h(
    'div',
    { class: 'app-header' },
    backBtn,
    h('div', { class: 'head-title' }, 'Contacts'),
    h('div', { class: 'head-actions' }, addBtn),
  );

  // --- add form (slides in under the header) ---
  const nameInput = h('input', { class: 'set-input', type: 'text', placeholder: 'Name' });
  const numberInput = h('input', { class: 'set-input', type: 'tel', placeholder: 'Phone number' });
  const emailInput = h('input', { class: 'set-input', type: 'email', placeholder: 'Email (optional)' });
  const saveBtn = h('button', { class: 'btn btn-primary', type: 'button' }, 'Save');
  const cancelBtn = h('button', { class: 'btn btn-ghost', type: 'button' }, 'Cancel');
  const form = h(
    'div',
    { class: 'ct-form' },
    h('div', { class: 'f' }, 'NEW CONTACT'),
    nameInput,
    numberInput,
    emailInput,
    h('div', { class: 'ct-form-actions' }, saveBtn, cancelBtn),
  );
  form.hidden = true;

  let formOpen = false;
  function setForm(open: boolean): void {
    formOpen = open;
    form.hidden = !open;
    if (open) {
      nameInput.value = '';
      numberInput.value = '';
      emailInput.value = '';
      nameInput.focus();
    }
  }
  addBtn.addEventListener('click', () => setForm(!formOpen));
  cancelBtn.addEventListener('click', () => setForm(false));
  saveBtn.addEventListener('click', () => {
    const name = nameInput.value.trim();
    if (!name) {
      toast('Give the contact a name first.');
      nameInput.focus();
      return;
    }
    const number = numberInput.value.trim();
    const email = emailInput.value.trim();
    if (!number && !email) {
      toast('Add a phone number or an email.');
      numberInput.focus();
      return;
    }
    const dup = findDuplicateContact(number, email);
    if (dup) {
      toast(`${dup.contact.name} already uses this ${dup.field === 'phone' ? 'phone number' : 'email'}.`);
      return;
    }
    addContact(name, number, email);
    setForm(false);
    update();
  });
  nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveBtn.click();
  });

  const rows = h('div', { class: 'ct-rows' });
  const empty = h(
    'div',
    { class: 'ct-empty' },
    'No contacts yet.',
    h('br'),
    h('br'),
    'Tap + to add someone by name and phone number or email.',
  );
  const body = h('div', { class: 'ct-body' }, form, rows, empty);

  function render(): void {
    const { contacts } = getState();
    rows.replaceChildren(
      ...contacts.map((c) => {
        const av = h('div', { class: 'avatar ct-avatar' });
        if (c.avatar) {
          av.style.background = `center/cover url("${c.avatar}")`;
        } else {
          av.style.background = avatarColor(c.name);
          av.textContent = initials(c.name);
        }
        const main = h('div', { class: 'ct-main' }, h('div', { class: 'ct-name' }, c.name));
        if (c.number) main.append(h('div', { class: 'ct-number' }, c.number));
        if (c.email) main.append(h('div', { class: 'ct-number' }, c.email));
        const row = h('div', { class: 'ct-row' }, av, main);
        row.addEventListener('click', () => opts.onEditContact(c.id));
        const del = h('button', { class: 'ct-del', type: 'button', title: 'Remove contact' }, icon(icTrash));
        del.addEventListener('click', (e) => {
          e.stopPropagation();
          if (window.confirm(`Remove ${c.name}? Their chat will be deleted too.`)) {
            removeContact(c.id);
            update();
          }
        });
        row.append(del);
        return row;
      }),
    );
    empty.hidden = contacts.length > 0;
  }

  function update(): void {
    render();
  }
  update();

  return {
    el: h('div', { class: 'screen contacts', 'data-name': 'contacts' }, header, body),
    update,
  };
}