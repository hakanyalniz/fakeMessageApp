import './style.css';
import { getState, subscribe, setActiveChat, getActiveConversation } from './store';
import { h, toast } from './dom';
import { createPhone } from './ui/phone';
import { createHomeScreen } from './ui/homescreen';
import { createChatListApp } from './ui/chatlist';
import { createChatApp } from './ui/chat';
import { createContactsApp } from './ui/contacts';
import { createSettingsApp } from './ui/settings';
import { createAboutApp } from './ui/about';
import { createProfileApp } from './ui/profile';
import { createGalleryApp } from './ui/gallery';
import { createLightbox } from './ui/lightbox';
import { createEditSheet } from './ui/editsheet';
import { createChatSettingsSheet } from './ui/chatsettings';
import { exportPhonePng } from './export';
import { installSfxDelegate } from './sfx';

const stage = h('div', { class: 'stage', 'data-theme': getState().theme });
const phone = createPhone();
stage.append(phone.el);
document.getElementById('app')!.append(stage);

const sheet = createEditSheet();
const lightbox = createLightbox();
const chatSettings = createChatSettingsSheet();

const home = createHomeScreen((name) => phone.setScreen(name));
const chats = createChatListApp({
  onOpenChat: (contactId) => {
    setActiveChat(contactId);
    phone.setScreen('chat');
  },
  onOpenContacts: () => phone.setScreen('contacts'),
  onBack: () => phone.setScreen('home'),
  onChatSettings: () => chatSettings.open(),
});
const chat = createChatApp({
  onBack: () => phone.setScreen('chats'),
  onEdit: (m) => sheet.open(m),
  onAdd: () => sheet.open(null),
  onProfile: () => phone.setScreen('profile'),
  onImage: (src) => lightbox.show(src),
  onChatSettings: () => chatSettings.open(),
});
let editorContactId: string | null = null;

const contacts = createContactsApp({
  onBack: () => phone.setScreen('home'),
  onEditContact: (id) => openContactEditor(id),
});
const settings = createSettingsApp(() => phone.setScreen('home'));
const about = createAboutApp(() => phone.setScreen('home'));
const profile = createProfileApp({
  getContactId: () => getActiveConversation()?.contactId,
  onBack: () => phone.setScreen('chat'),
});
const contactEdit = createProfileApp({
  getContactId: () => editorContactId,
  onBack: () => phone.setScreen('contacts'),
  screenName: 'contact-edit',
});
const gallery = createGalleryApp(() => phone.setScreen('home'), (src) => lightbox.show(src));

// Open the contact editor from the Contacts app (hoisted function so the
// contacts wiring above can reference it).
function openContactEditor(id: string): void {
  editorContactId = id;
  phone.setScreen('contact-edit');
  contactEdit.update();
}

phone.screensEl.append(home.el, chats.el, chat.el, contacts.el, settings.el, about, profile.el, contactEdit.el, gallery.el);
phone.screenEl.append(lightbox.el, sheet.el, chatSettings.el);
installSfxDelegate(phone.screenEl);
phone.setScreen('home');

phone.indicator.addEventListener('click', () => phone.setScreen('home'));

phone.sideBtn.addEventListener('click', () => {
  exportPhonePng(phone.el, phone.getScreen())
    .then(() => toast('PNG saved.'))
    .catch((err: unknown) => toast(err instanceof Error ? err.message : 'PNG export failed.'));
});

subscribe(() => {
  phone.statusBar.update();
  home.update();
  chats.update();
  chat.update();
  contacts.update();
  settings.update();
  profile.update();
  contactEdit.update();
  gallery.update();
  stage.dataset.theme = getState().theme;
});
