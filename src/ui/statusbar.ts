import { getState } from '../store';
import { formatClock } from '../format';
import { h, icon } from '../dom';
import { icSignal, icWifi, batterySvg } from '../icons';

export interface StatusBar {
  el: HTMLElement;
  update: () => void;
}

export function createStatusBar(): StatusBar {
  const carrier = h('span', { class: 'sb-carrier' });
  const time = h('span', { class: 'sb-time' });
  const right = h('span', { class: 'sb-right' });
  const el = h('div', { class: 'statusbar', title: 'Drag to move the phone' }, carrier, time, right);

  function update(): void {
    const { device } = getState();
    time.textContent = device.clockFrozen ? device.frozenTime : formatClock(new Date());
    carrier.textContent = device.carrier;
    right.replaceChildren(
      icon(icSignal, 'sb-ico'),
      icon(icWifi, 'sb-ico'),
      icon(batterySvg(device.battery, device.charging), 'sb-bat'),
    );
  }

  update();
  window.setInterval(update, 1000);
  return { el, update };
}