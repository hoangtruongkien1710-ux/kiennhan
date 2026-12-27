import type { PageState, SiteSettings, Section } from './types';
import { makeSection } from '@/sections/registry';

export const DEFAULT_SETTINGS: SiteSettings = {
  siteTitle: 'Kỷ niệm của chúng mình',
  nameA: 'Minh',
  nameB: 'Lan',
  startDate: '2020-02-14',
  theme: 'rose',
  effect: 'petals',
  clickHearts: true,
  grain: false,
  imgFit: 'contain',
  musicUrl: '',
  musicTitle: 'Bài hát của chúng mình',
  musicAutoplay: false,
  description: 'Nơi lưu giữ những kỷ niệm đẹp nhất của hai chúng mình.',
};

export function seedPage(): PageState {
  const s = (type: string, variant?: string): Section => makeSection(type, variant);
  const storyRight = s('story', 'right');
  storyRight.data = {
    ...storyRight.data,
    eyebrow: 'Điều anh luôn nhớ',
    title: 'Những ngày bình thường',
    text: 'Không cần những điều lớn lao, chỉ cần cùng nhau ăn một bữa cơm, cùng nhau xem một bộ phim, cùng nhau đi qua những con phố quen.\n\nHạnh phúc hoá ra giản dị đến vậy.',
    image: 'https://picsum.photos/seed/kyniem-story2/900/1100',
  };
  return {
    settings: { ...DEFAULT_SETTINGS },
    sections: [
      s('hero', 'fullscreen'),
      s('counter', 'cards'),
      s('couple', 'side'),
      s('story', 'left'),
      s('timeline', 'zigzag'),
      s('quote', 'handwritten'),
      s('gallery', 'masonry'),
      storyRight,
      s('bucket', 'checklist'),
      s('counter', 'countdown'),
      s('letter', 'envelope'),
      s('footer'),
    ],
  };
}
