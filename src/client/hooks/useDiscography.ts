import { useEffect, useState } from 'react';
import type { ArtistRecord, DiscographyResponse } from '../../shared/api';

interface DiscographyState {
  artist: ArtistRecord | null;
  loading: boolean;
  error: string | null;
}

export const useDiscography = () => {
  const [state, setState] = useState<DiscographyState>({
    artist: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch('/api/discography');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: DiscographyResponse = await res.json();
        if (data.type !== 'discography') throw new Error('Unexpected response');
        setState({ artist: data.artist, loading: false, error: null });
      } catch (err) {
        console.error('Failed to load discography', err);
        setState({
          artist: null,
          loading: false,
          error: err instanceof Error ? err.message : 'Unknown error',
        });
      }
    };
    void init();
  }, []);

  return state;
};
