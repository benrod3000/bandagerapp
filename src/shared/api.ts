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
