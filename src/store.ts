import type { AppState, Message, Side, Tick } from './types';
import { demoPhoto } from './assets';
import { toast } from './dom';

const KEY = 'fcs-state-v1';

function uid(): string {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}

function seed(): AppState {
  const now = Date.now();
  const H = 3_600_000;
  return {
    messages: [
      { id: uid(), side: 'them', text: 'Hey! Are we still on for tomorrow?', timestamp: now - 26 * H, tick: 'read' },
      { id: uid(), side: 'me', text: 'Yes! 7pm at the usual place?', timestamp: now - 25.7 * H, tick: 'read' },
      { id: uid(), side: 'them', text: 'Perfect, see you there! 🎉', timestamp: now - 25.5 * H, tick: 'read' },
      { id: uid(), side: 'me', text: 'Should I book something?', timestamp: now - 2 * H, tick: 'delivered' },
      { id: uid(), side: 'them', text: '', timestamp: now - 1.7 * H, tick: 'sent', image: demoPhoto() },
      { id: uid(), side: 'them', text: 'No need, I got it 😄', timestamp: now - 1.6 * H, tick: 'sent' },
    ],
    device: { clockFrozen: false, frozenTime: '21:30', battery: 82, charging: false, carrier: 'Turkcell' },
    contact: { name: 'Deniz', status: 'online' },
    theme: 'gray',
  };
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      if (Array.isArray(parsed.messages) && parsed.device && parsed.contact && parsed.theme) {
        return parsed as AppState;
      }
    }
  } catch {
    // corrupted save — fall through to seed
  }
  return seed();
}

let state: AppState = load();
const listeners = new Set<() => void>();
let storageWarned = false;

function persist(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage full — keep running in memory, warn once
    if (!storageWarned) {
      storageWarned = true;
      toast('Storage is full — changes are kept in memory only.');
    }
  }
}

function emit(): void {
  for (const fn of listeners) fn();
}

export function getState(): AppState {
  return state;
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function update(mutate: (s: AppState) => void): void {
  const next = structuredClone(state);
  mutate(next);
  state = next;
  persist();
  emit();
}

export function addMessage(
  side: Side,
  text: string,
  timestamp = Date.now(),
  tick: Tick = 'sent',
  image?: string,
): void {
  update((s) => {
    const m: Message = { id: uid(), side, text, timestamp, tick };
    if (image) m.image = image;
    s.messages.push(m);
  });
}

export function deleteMessage(id: string): void {
  update((s) => {
    s.messages = s.messages.filter((m) => m.id !== id);
  });
}

export function resetAll(): void {
  state = seed();
  persist();
  emit();
}

// Replaces the whole state from parsed JSON (Settings → Import).
// Returns false when the data doesn't look like a FakeChat export.
export function replaceState(data: unknown): boolean {
  const parsed = data as Partial<AppState> | null;
  if (!parsed || typeof parsed !== 'object') return false;
  if (!Array.isArray(parsed.messages) || !parsed.device || !parsed.contact || !parsed.theme) return false;
  state = parsed as AppState;
  persist();
  emit();
  return true;
}