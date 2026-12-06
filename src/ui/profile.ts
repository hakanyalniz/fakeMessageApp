import { getActiveConversation, getContact, updateContact } from '../store';
import { h, icon, toast } from '../dom';
import { icBack, icCamera } from '../icons';
import { initials, avatarColor } from './chat';
import { pickImage, compressImage } from '../image';

export interface ProfileHandle {
  el: HTMLElement;
  update: () => void;
}

// Contact info screen — opened by tapping the avatar/name in the chat header.
// Edits the contact of the currently open conversation.
export function createProfileApp(onBack: () => void): ProfileHandle {
  const backBtn = h('button', { class: 'head-btn', type: 'button', title: 'Back' }, icon(icBack));
  backBtn.addEventListener('click', onBack);
  const header = h('div', { class: 'app-header' }, backBtn, h('div', { class: 'head-title' }, 'Contact info'));

  const avatarImg = h('img', { class: 'profile-avatar-img', alt: 'Contact photo' });
  avatarImg.hidden = true; // hidden until sync() knows there is a photo
  const initialsEl = h('span', { class: 'profile-initials' });
  const badge = h('span', { class: 'profile-badge' }, icon(icCamera));
  const avatarBtn = h('button', { class: 'profile-avatar', type: 'button', title: 'Change photo' }, avatarImg, initialsEl, badge);
  const hint = h('div', { class: 'profile-hint' }, 'Tap the photo to change it');
  const removeBtn = h('button', { class: 'btn btn-danger profile-remove', type: 'button' }, 'Remove photo');

  function activeContact() {
    return getContact(getActiveConversation()?.contactId);
  }

  const nameInput = h('input', { class: 'set-input', type: 'text', placeholder: 'Name' });
  const statusInput = h('input', { class: 'set-input', type: 'text', placeholder: 'Status (e.g. online)' });
  const numberInput = h('input', { class: 'set-input', type: 'tel', placeholder: 'Phone number' });

  nameInput.addEventListener('input', () => {
    const c = activeContact();
    if (c) updateContact(c.id, { name: nameInput.value });
  });
  statusInput.addEventListener('input', () => {
    const c = activeContact();
    if (c) updateContact(c.id, { status: statusInput.value });
  });
  numberInput.addEventListener('input', () => {
    const c = activeContact();
    if (c) updateContact(c.id, { number: numberInput.value });
  });

  avatarBtn.addEventListener('click', async () => {
    const file = await pickImage();
    if (!file) return;
    try {
      const data = await compressImage(file, 512, 0.85);
      const c = activeContact();
      if (c) updateContact(c.id, { avatar: data });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not read that image.');
    }
  });
  removeBtn.addEventListener('click', () => {
    const c = activeContact();
    if (c) updateContact(c.id, { avatar: undefined });
  });

  function sync(): void {
    const contact = activeContact();
    if (!contact) return;
    if (document.activeElement !== nameInput) nameInput.value = contact.name;
    if (document.activeElement !== statusInput) statusInput.value = contact.status;
    if (document.activeElement !== numberInput) numberInput.value = contact.number;
    if (contact.avatar) {
      avatarImg.src = contact.avatar;
      avatarImg.hidden = false;
      initialsEl.hidden = true;
      removeBtn.hidden = false;
    } else {
      avatarImg.hidden = true;
      initialsEl.hidden = false;
      initialsEl.textContent = initials(contact.name);
      avatarBtn.style.background = avatarColor(contact.name);
      removeBtn.hidden = true;
    }
  }
  sync();

  const body = h(
    'div',
    { class: 'profile-body' },
    avatarBtn,
    hint,
    removeBtn,
    h(
      'div',
      { class: 'profile-fields' },
      h('div', { class: 'set-row' }, h('span', { class: 'set-label' }, 'Name'), nameInput),
      h('div', { class: 'set-row' }, h('span', { class: 'set-label' }, 'Status'), statusInput),
      h('div', { class: 'set-row' }, h('span', { class: 'set-label' }, 'Number'), numberInput),
    ),
  );

  return {
    el: h('div', { class: 'screen profile', 'data-name': 'profile' }, header, body),
    update: sync,
  };
}
