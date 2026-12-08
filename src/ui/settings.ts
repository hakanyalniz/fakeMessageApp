import { getState, update, resetAll, replaceState } from '../store';
import { h, icon, toast } from '../dom';
import { icBack } from '../icons';
import { pickImage, compressImage } from '../image';
import type { BackgroundTheme } from '../types';

export interface SettingsHandle {
  el: HTMLElement;
  update: () => void;
}

const THEMES: { id: BackgroundTheme; label: string; swatch: string }[] = [
  { id: 'gray', label: 'Dark gray', swatch: '#2b2d31' },
  { id: 'frosted', label: 'Frosted dark glass', swatch: 'linear-gradient(135deg,#1d4438,#233a5c,#3d2350)' },
  { id: 'black', label: 'Solid black', swatch: '#0a0a0b' },
];

export function createSettingsApp(onBack: () => void): SettingsHandle {
  const backBtn = h('button', { class: 'head-btn', type: 'button', title: 'Back' }, icon(icBack));
  backBtn.addEventListener('click', onBack);
  const header = h('div', { class: 'app-header' }, backBtn, h('div', { class: 'head-title' }, 'Settings'));

  const body = h('div', { class: 'set-body' });

  function section(label: string): HTMLElement {
    return h('div', { class: 'set-section' }, label);
  }

  function row(labelText: string, ...controls: (Node | string)[]): HTMLElement {
    return h('div', { class: 'set-row' }, h('span', { class: 'set-label' }, labelText), ...controls);
  }

  function textInput(get: () => string, set: (v: string) => void, placeholder = ''): HTMLInputElement {
    const input = h('input', { class: 'set-input', type: 'text', placeholder });
    input.value = get();
    input.addEventListener('input', () => set(input.value));
    return input;
  }

  function toggle(get: () => boolean, set: (v: boolean) => void): { label: HTMLElement; input: HTMLInputElement } {
    const input = h('input', { type: 'checkbox' });
    input.checked = get();
    input.addEventListener('change', () => set(input.checked));
    const knob = h('span', { class: 'slider' });
    const label = h('label', { class: 'switch' }, input, knob);
    return { label, input };
  }

  // --- Status bar ---
  const freeze = toggle(
    () => getState().device.clockFrozen,
    (v) => update((s) => { s.device.clockFrozen = v; }),
  );
  const frozenTime = h('input', { class: 'set-input', type: 'time' });
  frozenTime.value = getState().device.frozenTime;
  frozenTime.addEventListener('input', () => update((s) => { s.device.frozenTime = frozenTime.value; }));

  const batteryRange = h('input', { class: 'set-range', type: 'range', min: '0', max: '100' });
  const batteryVal = h('span', { class: 'set-val' });
  batteryRange.addEventListener('input', () => {
    batteryVal.textContent = `${batteryRange.value}%`;
    update((s) => { s.device.battery = Number(batteryRange.value); });
  });

  const charging = toggle(
    () => getState().device.charging,
    (v) => update((s) => { s.device.charging = v; }),
  );
  const carrier = textInput(
    () => getState().device.carrier,
    (v) => update((s) => { s.device.carrier = v; }),
    'e.g. Turkcell',
  );

  body.append(
    section('STATUS BAR'),
    row('Freeze clock', freeze.label),
    row('Frozen time', frozenTime),
    row('Battery', batteryRange, batteryVal),
    row('Charging', charging.label),
    row('Carrier', carrier),
  );

  // --- Sound ---
  const soundRange = h('input', { class: 'set-range', type: 'range', min: '0', max: '100', step: '5' });
  const soundVal = h('span', { class: 'set-val' });
  soundRange.addEventListener('input', () => {
    soundVal.textContent = `${soundRange.value}%`;
    update((s) => { s.device.soundVolume = Number(soundRange.value); });
  });

  body.append(
    section('SOUND'),
    row('Phone sound', soundRange, soundVal),
    h('div', { class: 'set-note' }, 'Volume for the phone\'s click, send and app-open sounds. Drag to 0 to mute.'),
  );

  // --- Appearance ---
  const themeInputs: HTMLInputElement[] = [];
  const themeRows: HTMLElement[] = [];
  for (const t of THEMES) {
    const radio = h('input', { type: 'radio', name: 'theme' });
    radio.value = t.id;
    radio.checked = getState().theme === t.id;
    radio.addEventListener('change', () => update((s) => { s.theme = t.id; }));
    themeInputs.push(radio);
    const swatch = h('span', { class: 'theme-swatch' });
    swatch.style.background = t.swatch;
    themeRows.push(row(t.label, h('span', { class: 'set-spacer' }), swatch, radio));
  }

  const wallThumb = h('img', { class: 'wall-thumb', alt: 'Wallpaper preview' });
  const wallBtn = h('button', { class: 'btn btn-ghost', type: 'button' }, 'Choose…');
  const wallRemove = h('button', { class: 'btn btn-danger', type: 'button' }, 'Remove');

  wallBtn.addEventListener('click', async () => {
    const file = await pickImage();
    if (!file) return;
    try {
      const data = await compressImage(file, 1600, 0.85);
      update((s) => { s.wallpaper = data; });
    } catch (err) {
      wallBtn.textContent = 'Try another image';
      window.setTimeout(() => { wallBtn.textContent = 'Choose…'; }, 1600);
      void err;
    }
  });
  wallRemove.addEventListener('click', () => update((s) => { s.wallpaper = undefined; }));

  const wallRow = h(
    'div',
    { class: 'set-row wall-row' },
    h('span', { class: 'set-label' }, 'Home wallpaper'),
    wallThumb,
    h('span', { class: 'set-spacer' }),
    wallBtn,
    wallRemove,
  );

  body.append(
    section('APPEARANCE'),
    ...themeRows,
    wallRow,
    h('div', { class: 'set-note' }, 'Pick any image from your computer as the phone\'s home-screen wallpaper.'),
  );

  // --- Data ---
  const resetBtn = h('button', { class: 'btn btn-danger set-reset', type: 'button' }, 'Reset all data');
  resetBtn.addEventListener('click', () => {
    if (window.confirm('Reset all data? This restores the demo conversation and settings.')) resetAll();
  });

  const exportBtn = h('button', { class: 'btn set-data-btn', type: 'button' }, 'Export');
  exportBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: `fakechat-export-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  const importInput = h('input', { type: 'file', accept: '.json,application/json' });
  importInput.hidden = true;
  const importBtn = h('button', { class: 'btn set-data-btn', type: 'button' }, 'Import');
  importBtn.addEventListener('click', () => importInput.click());
  importInput.addEventListener('change', async () => {
    const file = importInput.files?.[0];
    importInput.value = '';
    if (!file) return;
    try {
      const data: unknown = JSON.parse(await file.text());
      if (replaceState(data)) toast('Conversation imported.');
      else toast('That file is not a valid FakeChat export.');
    } catch {
      toast('Could not read that file.');
    }
  });
  body.append(importInput);

  body.append(
    section('DATA'),
    h('div', { class: 'data-actions' }, exportBtn, importBtn),
    resetBtn,
    h('div', { class: 'set-note' }, 'Export downloads your full state as JSON; Import replaces everything with an exported file. Everything is stored locally in your browser.'),
  );

  function sync(): void {
    const { device, theme, wallpaper } = getState();
    if (document.activeElement !== freeze.input) freeze.input.checked = device.clockFrozen;
    if (document.activeElement !== frozenTime) frozenTime.value = device.frozenTime;
    if (document.activeElement !== batteryRange) batteryRange.value = String(device.battery);
    batteryVal.textContent = `${device.battery}%`;
    if (document.activeElement !== charging.input) charging.input.checked = device.charging;
    if (document.activeElement !== soundRange) soundRange.value = String(device.soundVolume);
    soundVal.textContent = `${device.soundVolume}%`;
    if (document.activeElement !== carrier) carrier.value = device.carrier;
    for (const r of themeInputs) r.checked = r.value === theme;
    if (wallpaper) {
      wallThumb.src = wallpaper;
      wallThumb.hidden = false;
      wallRemove.hidden = false;
    } else {
      wallThumb.hidden = true;
      wallRemove.hidden = true;
    }
  }
  sync();

  return {
    el: h('div', { class: 'screen settings', 'data-name': 'settings' }, header, body),
    update: sync,
  };
}
