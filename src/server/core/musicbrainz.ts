import type { Release, ReleaseType } from '../../shared/api';

// MusicBrainz requires a descriptive User-Agent on every request, or it will
// rate-limit/block anonymous-looking traffic. Update the contact email
// before shipping this for real.
const USER_AGENT = 'Bandager/0.1 ( contact@example.com )';
const BASE_URL = 'https://musicbrainz.org/ws/2';

export type ArtistCandidate = {
  mbid: string;
  name: string;
  disambiguation?: string;
  score: string;
};

type MbArtistSearchResult = {
  artists: {
    id: string;
    name: string;
    disambiguation?: string;
    score: string;
  }[];
};

type MbReleaseGroup = {
  id: string;
  title: string;
  'primary-type': string | null;
  'secondary-types'?: string[];
  'first-release-date'?: string;
};

type MbReleaseGroupBrowse = {
  'release-groups': MbReleaseGroup[];
};

async function mbFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`MusicBrainz request failed: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export async function searchArtists(name: string): Promise<ArtistCandidate[]> {
  const query = encodeURIComponent(name);
  const data = await mbFetch<MbArtistSearchResult>(
    `/artist/?query=${query}&fmt=json&limit=5`
  );
  return data.artists.map((a) => ({
    mbid: a.id,
    name: a.name,
    disambiguation: a.disambiguation,
    score: a.score,
  }));
}

function mapReleaseType(rg: MbReleaseGroup): ReleaseType {
  const secondary = rg['secondary-types'] ?? [];
  if (secondary.includes('Live')) return 'Live';
  if (secondary.includes('Compilation')) return 'Compilation';
  if (rg['primary-type'] === 'EP') return 'EP';
  if (rg['primary-type'] === 'Single') return 'Single';
  return 'Album';
}

export async function getReleasesForArtist(mbid: string): Promise<Release[]> {
  const data = await mbFetch<MbReleaseGroupBrowse>(
    `/release-group?artist=${mbid}&fmt=json&limit=100`
  );
  return data['release-groups']
    .map((rg) => ({
      id: rg.id,
      title: rg.title,
      type: mapReleaseType(rg),
      year: rg['first-release-date']?.slice(0, 4) ?? 'Unknown',
    }))
    .sort((a, b) => a.year.localeCompare(b.year));
}
