export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};

export type ReleaseType = 'Album' | 'EP' | 'Single' | 'Live' | 'Compilation';

export type Release = {
  id: string;
  title: string;
  type: ReleaseType;
  year: string;
};

export type ClaimState = 'unclaimed' | 'pending' | 'verified';

export type ArtistRecord = {
  mbid: string;
  name: string;
  claimState: ClaimState;
  releases: Release[];
};

export type DiscographyResponse = {
  type: 'discography';
  postId: string;
  artist: ArtistRecord;
};

export type MbArtistCandidate = {
  mbid: string;
  name: string;
  disambiguation?: string;
  score: string;
};

export type MusicBrainzSearchResponse = {
  type: 'musicbrainz-search';
  candidates: MbArtistCandidate[];
};

export type MusicBrainzSelectRequest = {
  mbid: string;
  name: string;
};
