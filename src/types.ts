export type Side = 'me' | 'them';
export type Tick = 'sent' | 'delivered' | 'read';
export type BackgroundTheme = 'gray' | 'frosted' | 'black';

export interface Message {
  id: string;
  side: Side;
  text: string;
  timestamp: number;
  tick: Tick;
  image?: string; // data URL
}

export interface DeviceSettings {
  clockFrozen: boolean;
  frozenTime: string; // "HH:MM"
  battery: number; // 0-100
  charging: boolean;
  carrier: string;
}

export interface Profile {
  name: string;
  status: string;
  avatar?: string; // data URL
}

export interface AppState {
  messages: Message[];
  device: DeviceSettings;
  contact: Profile;
  theme: BackgroundTheme;
  wallpaper?: string; // data URL for the home screen
}