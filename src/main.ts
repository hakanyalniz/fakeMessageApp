import './style.css';
import { getState, subscribe, setActiveChat } from './store';
import { h } from './dom';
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

const stage = h('div', { class: 'stage', 'data-theme': getState().theme });
const phone = createPhone();
stage.append(phone.el);
document.getElementById('app')!.append(stage);

const sheet = createEditSheet();
const lightbox = createLightbox();

const home = createHomeScreen((name) => phone.setScreen(name));
const chats = createChatListApp({
  onOpenChat: (contactId) => {
    setActiveChat(contactId);
    phone.setScreen('chat');
  },
  onOpenContacts: () => phone.setScreen('contacts'),
  onBack: () => phone.setScreen('home'),
});
const chat = createChatApp({
  onBack: () => phone.setScreen('chats'),
  onEdit: (m) => sheet.open(m),
  onAdd: () => sheet.open(null),
  onProfile: () => phone.setScreen('profile'),
  onImage: (src) => lightbox.show(src),
});
const contacts = createContactsApp(() => phone.setScreen('home'));
const settings = createSettingsApp(() => phone.setScreen('home'));
const about = createAboutApp(() => phone.setScreen('home'));
const profile = createProfileApp(() => phone.setScreen('chat'));
const gallery = createGalleryApp(() => phone.setScreen('home'), (src) => lightbox.show(src));

phone.screensEl.append(home.el, chats.el, chat.el, contacts.el, settings.el, about, profile.el, gallery.el);
phone.screenEl.append(lightbox.el, sheet.el);
phone.setScreen('home');

phone.indicator.addEventListener('click', () => phone.setScreen('home'));

subscribe(() => {
  phone.statusBar.update();
  home.update();
  chats.update();
  chat.update();
  contacts.update();
  settings.update();
  profile.update();
  gallery.update();
  stage.dataset.theme = getState().theme;
});
