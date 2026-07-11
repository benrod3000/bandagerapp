import { useCallback, useState } from 'react';
import type {
  ArtistRecord,
  DiscographyResponse,
  MbArtistCandidate,
  MusicBrainzSearchResponse,
} from '../../shared/api';

export const useMusicBrainzSearch = (onSelected: (artist: ArtistRecord) => void) => {
  const [query, setQuery] = useState('');
  const [candidates, setCandidates] = useState<MbArtistCandidate[]>([]);
  const [searching, setSearching] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async () => {
    if (!query.trim()) return;
    setSearching(true);
    setError(null);
    try {
      const res = await fetch(`/api/musicbrainz/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: MusicBrainzSearchResponse = await res.json();
      setCandidates(data.candidates);
    } catch (err) {
      console.error('MusicBrainz search failed', err);
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setSearching(false);
    }
  }, [query]);

  const select = useCallback(
    async (candidate: MbArtistCandidate) => {
      setSelecting(true);
      setError(null);
      try {
        const res = await fetch('/api/musicbrainz/select', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mbid: candidate.mbid, name: candidate.name }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: DiscographyResponse = await res.json();
        onSelected(data.artist);
        setCandidates([]);
      } catch (err) {
        console.error('MusicBrainz select failed', err);
        setError(err instanceof Error ? err.message : 'Failed to load releases');
      } finally {
        setSelecting(false);
      }
    },
    [onSelected]
  );

  return { query, setQuery, candidates, searching, selecting, error, search, select };
};
