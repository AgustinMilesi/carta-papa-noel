export type SealStyle =
  | 'gold-santa'
  | 'crimson-star'
  | 'emerald-holly'
  | 'royal-snowflake';

export type PaperStyle = 'parchment' | 'velvet-ivory' | 'starlight-cream';

export type WishPriority = 'sueno' | 'deseado' | 'sorpresa';

export interface WishItem {
  id: string;
  title: string;
  mlUrl: string;
  imageUrl: string;
  note: string;
  priority: WishPriority;
  priceHint: string;
}

export interface LetterData {
  share_slug: string;
  salutation: string;
  sender_name: string;
  city: string;
  letter_date: string;
  intro: string;
  body: string;
  closing: string;
  signature: string;
  seal_style: SealStyle;
  paper_style: PaperStyle;
  wishes: WishItem[];
  updated_at?: string;
}

export interface UserAccount {
  id: string;
  username: string;
}

export interface AuthResponse {
  ok: boolean;
  error?: string;
  token?: string;
  user?: UserAccount;
  letter?: LetterData;
}

export interface LetterResponse {
  ok: boolean;
  error?: string;
  user?: UserAccount;
  letter?: LetterData;
}
