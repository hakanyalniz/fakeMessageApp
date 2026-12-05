import './style.css';
import { getState, subscribe } from './store';
import { h } from './dom';
import { createPhone } from './ui/phone';
import { createHomeScreen } from './ui/homescreen';
import { createChatApp } from './ui/chat';
import { createSettingsApp } from './ui/settings';
import { createAboutApp } from './ui/about';
import { createProfileApp } from './ui/profile';
import { createEditSheet } from './ui/editsheet';

const stage = h('div', { class: 'stage', 'data-theme': getState().theme });
const phone = createPhone();
stage.append(phone.el);
document.getElementById('app')!.append(stage);

const sheet = createEditSheet();

const home = createHomeScreen((name) => phone.setScreen(name));
const chat = createChatApp({
  onBack: () => phone.setScreen('home'),
  onEdit: (m) => sheet.open(m),
  onAdd: () => sheet.open(null),
  onProfile: () => phone.setScreen('profile'),
});
const settings = createSettingsApp(() => phone.setScreen('home'));
const about = createAboutApp(() => phone.setScreen('home'));
const profile = createProfileApp(() => phone.setScreen('chat'));

phone.screensEl.append(home.el, chat.el, settings.el, about, profile.el);
phone.screenEl.append(sheet.el);
phone.setScreen('home');

phone.indicator.addEventListener('click', () => phone.setScreen('home'));

subscribe(() => {
  phone.statusBar.update();
  home.update();
  chat.update();
  settings.update();
  profile.update();
  stage.dataset.theme = getState().theme;
});