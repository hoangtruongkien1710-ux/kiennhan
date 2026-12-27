export type ThemeId = 'rose' | 'wine' | 'lavender' | 'peach' | 'night';
export type EffectId = 'petals' | 'hearts' | 'sparkles' | 'none';

export interface SiteSettings {
  siteTitle: string;
  nameA: string;
  nameB: string;
  startDate: string; // YYYY-MM-DD
  theme: ThemeId;
  effect: EffectId;
  clickHearts: boolean;
  grain: boolean;
  imgFit?: 'contain' | 'top' | 'center';
  musicUrl: string;
  musicTitle: string;
  musicAutoplay: boolean;
  description: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Data = Record<string, any>;

export interface Section {
  id: string;
  type: string;
  variant: string;
  visible: boolean;
  data: Data;
}

export interface PageState {
  settings: SiteSettings;
  sections: Section[];
}

export interface SectionProps {
  data: Data;
  variant: string;
  settings: SiteSettings;
}

export interface MediaItem {
  id: number;
  name: string;
  mime: string;
  size: number;
  url: string;
  created_at: string;
  preview?: string | null;
  progress?: number | null;
}
