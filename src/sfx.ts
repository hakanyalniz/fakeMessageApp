import { getState } from './store';

export type SfxName = 'click' | 'send' | 'open';

// Tiny UI sounds live in public/sfx (regenerate with scripts/gen-sfx.mjs).
const BASE = '/sfx/';

let ctx: AudioContext | null = null;
const buffers = new Map<SfxName, Promise<AudioBuffer | null>>();

function load(name: SfxName): Promise<AudioBuffer | null> {
  let pending = buffers.get(name);
  if (!pending) {
    pending = fetch(`${BASE}${name}.wav`)
      .then((res) => {
        if (!res.ok) throw new Error(`sfx ${name}: ${res.status}`);
        return res.arrayBuffer();
      })
      .then((ab) => {
        if (!ctx) ctx = new AudioContext();
        return ctx.decodeAudioData(ab);
      })
      .catch(() => null);
    buffers.set(name, pending);
  }
  return pending;
}

/** Play a cue at the phone's current volume; volume 0 (mute) plays nothing. */
export function playSfx(name: SfxName): void {
  const volume = getState().device.soundVolume;
  if (!(volume > 0)) return;
  void load(name).then((buffer) => {
    if (!buffer || !ctx || ctx.state === 'closed') return;
    if (ctx.state === 'suspended') void ctx.resume();
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = volume / 100;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  });
}

/**
 * One delegated listener for the whole phone screen: every button clicks,
 * home-screen apps chime, and the composer send button is left to send(),
 * which plays its own cue (Enter key included).
 */
export function installSfxDelegate(root: HTMLElement): void {
  root.addEventListener('click', (e) => {
    const btn = (e.target as Element | null)?.closest('button');
    if (!btn || btn.disabled) return;
    if (btn.classList.contains('comp-send')) return;
    playSfx(btn.classList.contains('app') ? 'open' : 'click');
  });
}
