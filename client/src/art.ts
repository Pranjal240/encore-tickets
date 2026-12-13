import { Drama, Mic2, Presentation, Sparkles, Trophy, type LucideIcon } from 'lucide-react';
import { CITY_PHOTOS, TOPIC_PHOTOS, type Topic } from './photos';
import type { Category, EventItem } from './types';

/*
 * shortcut: events have no image column, so artwork is chosen here from what the event is.
 * Add `imageUrl` to the event model when organisers need to upload their own.
 */
export const CATEGORY_META: Record<
  Category,
  { label: string; tagline: string; icon: LucideIcon; topics: Topic[] }
> = {
  concert: { label: 'Concerts', tagline: 'Live gigs and festivals', icon: Mic2, topics: ['festival', 'rock', 'singer'] },
  sports: { label: 'Sports', tagline: 'Matches and races', icon: Trophy, topics: ['football', 'cricket', 'basketball'] },
  theatre: { label: 'Theatre', tagline: 'Plays and performances', icon: Drama, topics: ['theatre', 'dance'] },
  conference: { label: 'Conferences', tagline: 'Talks and summits', icon: Presentation, topics: ['conference', 'startup'] },
  other: { label: 'Experiences', tagline: 'Food, art and outdoors', icon: Sparkles, topics: ['food', 'art', 'workshop'] },
};

/** What the name says the event is. First match wins, so the narrower words come first. */
const BY_NAME: [RegExp, Topic][] = [
  [/comedy|stand-?up|laugh|open mic/i, 'comedy'],
  [/jazz|blues/i, 'jazz'],
  [/sufi|sitar|classical|raga|qawwali/i, 'classical'],
  [/orchestra|symphony|philharmonic/i, 'orchestra'],
  [/\bdj\b|edm|techno|club|neon/i, 'dj'],
  [/acoustic|unplugged|singer/i, 'singer'],
  [/rock|metal|band/i, 'rock'],
  [/fest(ival)?\b.*music|music.*fest/i, 'festival'],
  [/dance|kathak|bharatanatyam|ballet/i, 'dance'],
  [/film|cinema|movie|screening/i, 'cinema'],
  [/hack|code/i, 'hack'],
  [/startup|founder|pitch/i, 'startup'],
  [/cricket|\bt20\b|premier league/i, 'cricket'],
  [/basketball|hoops/i, 'basketball'],
  [/badminton|shuttle/i, 'badminton'],
  [/tennis/i, 'tennis'],
  [/cycl|ride\b|velo/i, 'cycling'],
  [/\b(run|marathon|\d+k)\b/i, 'running'],
  [/football|derby|soccer/i, 'football'],
  [/food|flavou?r|street eats|tasting/i, 'food'],
  [/\bart\b|gallery|exhibit/i, 'art'],
  [/yoga|wellness|meditation/i, 'yoga'],
  [/trek|hike|trail|summit climb/i, 'trek'],
  [/pottery|workshop|craft|masterclass/i, 'workshop'],
];

type Pictured = Pick<EventItem, 'id' | 'name' | 'category'>;

export const photoUrl = (id: string, width: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=70`;

export function topicOf(event: Pictured): Topic {
  const named = BY_NAME.find(([pattern]) => pattern.test(event.name));
  if (named) return named[1];
  const { topics } = CATEGORY_META[event.category];
  return topics[event.id % topics.length]!;
}

/** The pool of the event's topic, turned so each event starts on its own picture. */
function photosOf(event: Pictured) {
  const pool = TOPIC_PHOTOS[topicOf(event)];
  const start = event.id % pool.length;
  return [...pool.slice(start), ...pool.slice(0, start)];
}

export const artFor = (event: Pictured, width = 700) => photoUrl(photosOf(event)[0]!, width);

/** Further pictures of the same kind of event, never the one used as its poster. */
export const galleryFor = (event: Pictured) => photosOf(event).slice(1, 6);

export const categoryPhotos = (category: Category) =>
  CATEGORY_META[category].topics.flatMap((topic) => TOPIC_PHOTOS[topic]);

export function cityPhoto(city: string, width = 600, turn = 0) {
  const pool = CITY_PHOTOS[city] ?? TOPIC_PHOTOS.festival;
  return photoUrl(pool[turn % pool.length]!, width);
}

/** "Marine Grounds, Mumbai" is in Mumbai. */
export const cityOf = (venue: string) => venue.split(',').at(-1)!.trim();
