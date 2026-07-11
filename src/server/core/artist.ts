import { redis } from '@devvit/web/server';
import type { ArtistRecord } from '../../shared/api';

// Placeholder artist until a real claim flow / MusicBrainz lookup is wired in.
// Swap this out once fetchArtistFromMusicBrainz() exists.
const FALLBACK_ARTIST: ArtistRecord = {
  mbid: 'placeholder-mbid',
  name: 'Unclaimed Artist',
  claimState: 'unclaimed',
  releases: [
    { id: '1', title: 'Out Come the Wolves', type: 'Album', year: '1995' },
    { id: '2', title: "Let's Go", type: 'Album', year: '1994' },
    { id: '3', title: 'Life Won\'t Wait', type: 'Album', year: '1998' },
  ],
};

const artistKey = (postId: string) => `artist:${postId}`;

export async function getArtistForPost(
  postId: string
): Promise<ArtistRecord> {
  const raw = await redis.get(artistKey(postId));
  if (!raw) return FALLBACK_ARTIST;
  return JSON.parse(raw) as ArtistRecord;
}

export async function saveArtistForPost(
  postId: string,
  artist: ArtistRecord
): Promise<void> {
  await redis.set(artistKey(postId), JSON.stringify(artist));
}
