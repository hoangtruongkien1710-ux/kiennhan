import type { ComponentType } from 'react';
import type { Section, SectionProps, SiteSettings } from '@/lib/types';
import Hero from './components/Hero';
import Couple from './components/Couple';
import Counter from './components/Counter';
import Story from './components/Story';
import Timeline from './components/Timeline';
import Gallery from './components/Gallery';
import Quote from './components/Quote';
import Sayings from './components/Sayings';
import Letter from './components/Letter';
import Bucket from './components/Bucket';
import Video from './components/Video';
import VideoGallery from './components/VideoGallery';
import Poem from './components/Poem';
import { Memory, Quiz, Catch, Scratch, Ask, Puzzle } from './components/Games';
import { Whack, Sequence, Odd } from './components/GamesMore';
import Wheel from './components/Wheel';
import Karaoke from './components/Karaoke';
import { DuoCaro, DuoMemory, DuoWheel } from './components/Duo';
import Slider from './components/Slider';
import { Stats, Reasons, Chat, Places, Playlist, Flip, Banner, RichText, Faq, Divider, Kiss } from './components/Extras';
import Footer from './components/Footer';

export const COMPONENTS: Record<string, ComponentType<SectionProps>> = {
  hero: Hero,
  couple: Couple,
  counter: Counter,
  story: Story,
  timeline: Timeline,
  gallery: Gallery,
  quote: Quote,
  sayings: Sayings,
  letter: Letter,
  bucket: Bucket,
  video: Video,
  poem: Poem,
  memory: Memory,
  quiz: Quiz,
  catch: Catch,
  duocaro: DuoCaro,
  duomemory: DuoMemory,
  duowheel: DuoWheel,
  karaoke: Karaoke,
  wheel: Wheel,
  whack: Whack,
  sequence: Sequence,
  odd: Odd,
  scratch: Scratch,
  ask: Ask,
  puzzle: Puzzle,
  videos: VideoGallery,
  slider: Slider,
  stats: Stats,
  reasons: Reasons,
  chat: Chat,
  places: Places,
  playlist: Playlist,
  flip: Flip,
  banner: Banner,
  richtext: RichText,
  faq: Faq,
  divider: Divider,
  kiss: Kiss,
  footer: Footer,
};

export function RenderSection({ section, settings }: { section: Section; settings: SiteSettings }) {
  const C = COMPONENTS[section.type];
  if (!C) return null;
  return <C data={section.data || {}} variant={section.variant} settings={settings} />;
}
