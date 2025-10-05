import { Liff } from '@line/liff';

export interface LiffProfile {
  userId: string;
  displayName: string;
  pictureUrl?: string;
  statusMessage?: string;
}

export interface LiffContext {
  type: 'utou' | 'room' | 'group' | 'square_chat' | 'external';
  viewType: 'compact' | 'tall' | 'full';
  userId?: string;
  utouId?: string;
  roomId?: string;
  groupId?: string;
  squareChatId?: string;
}

export interface LiffData {
  os: 'ios' | 'android' | 'web';
  language: string;
  version: string;
  lineVersion?: string;
  isInClient: boolean;
  isLoggedIn: boolean;
  accessToken?: string;
}

export interface LiffState {
  liff: Liff | null;
  isReady: boolean;
  isLoggedIn: boolean;
  profile: LiffProfile | null;
  context: LiffContext | null;
  data: LiffData | null;
  error: string | null;
  loading: boolean;
}

export interface LiffHookReturn extends LiffState {
  login: () => Promise<void>;
  logout: () => Promise<void>;
  sendMessage: (message: string) => Promise<void>;
  openWindow: (url: string, external?: boolean) => void;
  closeWindow: () => void;
}