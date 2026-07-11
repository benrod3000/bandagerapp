import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import type {
  DecrementResponse,
  DiscographyResponse,
  IncrementResponse,
  InitResponse,
  MusicBrainzSearchResponse,
  MusicBrainzSelectRequest,
} from '../../shared/api';
import { getArtistForPost, saveArtistForPost } from '../core/artist';
import { getReleasesForArtist, searchArtists } from '../core/musicbrainz';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();

api.get('/init', async (c) => {
  const { postId } = context;

  if (!postId) {
    console.error('API Init Error: postId not found in devvit context');
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required but missing from context',
      },
      400
    );
  }

  try {
    const [count, username] = await Promise.all([
      redis.get('count'),
      reddit.getCurrentUsername(),
    ]);

    return c.json<InitResponse>({
      type: 'init',
      postId: postId,
      count: count ? parseInt(count) : 0,
      username: username ?? 'anonymous',
    });
  } catch (error) {
    console.error(`API Init Error for post ${postId}:`, error);
    let errorMessage = 'Unknown error during initialization';
    if (error instanceof Error) {
      errorMessage = `Initialization failed: ${error.message}`;
    }
    return c.json<ErrorResponse>(
      { status: 'error', message: errorMessage },
      400
    );
  }
});

api.get('/musicbrainz/search', async (c) => {
  const query = c.req.query('q');
  if (!query || query.trim().length === 0) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Query param "q" is required' },
      400
    );
  }

  try {
    const candidates = await searchArtists(query);
    return c.json<MusicBrainzSearchResponse>({
      type: 'musicbrainz-search',
      candidates,
    });
  } catch (error) {
    console.error(`MusicBrainz search failed for "${query}":`, error);
    let errorMessage = 'MusicBrainz search failed';
    if (error instanceof Error) errorMessage = error.message;
    return c.json<ErrorResponse>({ status: 'error', message: errorMessage }, 502);
  }
});

api.post('/musicbrainz/select', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'postId is required' },
      400
    );
  }

  const body = await c.req.json<MusicBrainzSelectRequest>();
  if (!body?.mbid || !body?.name) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Both "mbid" and "name" are required' },
      400
    );
  }

  try {
    const releases = await getReleasesForArtist(body.mbid);
    const artist = {
      mbid: body.mbid,
      name: body.name,
      claimState: 'unclaimed' as const,
      releases,
    };
    await saveArtistForPost(postId, artist);
    return c.json<DiscographyResponse>({
      type: 'discography',
      postId,
      artist,
    });
  } catch (error) {
    console.error(`MusicBrainz select failed for mbid ${body.mbid}:`, error);
    let errorMessage = 'Failed to fetch releases from MusicBrainz';
    if (error instanceof Error) errorMessage = error.message;
    return c.json<ErrorResponse>({ status: 'error', message: errorMessage }, 502);
  }
});

api.get('/discography', async (c) => {
  const { postId } = context;

  if (!postId) {
    console.error('API Discography Error: postId not found in devvit context');
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required but missing from context',
      },
      400
    );
  }

  try {
    const artist = await getArtistForPost(postId);
    return c.json<DiscographyResponse>({
      type: 'discography',
      postId,
      artist,
    });
  } catch (error) {
    console.error(`API Discography Error for post ${postId}:`, error);
    let errorMessage = 'Unknown error fetching discography';
    if (error instanceof Error) {
      errorMessage = `Discography fetch failed: ${error.message}`;
    }
    return c.json<ErrorResponse>(
      { status: 'error', message: errorMessage },
      400
    );
  }
});

api.post('/increment', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', 1);
  return c.json<IncrementResponse>({
    count,
    postId,
    type: 'increment',
  });
});

api.post('/decrement', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', -1);
  return c.json<DecrementResponse>({
    count,
    postId,
    type: 'decrement',
  });
});
