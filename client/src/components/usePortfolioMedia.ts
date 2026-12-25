import { useEffect, useState } from 'react';

export type PortfolioMedia = {
  achievements: Record<string, string[]>;
  documents: { resume: string[]; cv: string[] };
};
const emptyMedia: PortfolioMedia = { achievements: {}, documents: { resume: [], cv: [] } };
let request: Promise<PortfolioMedia> | undefined;

export function usePortfolioMedia(): PortfolioMedia {
  const [media, setMedia] = useState<PortfolioMedia>(emptyMedia);
  useEffect(() => {
    let mounted = true;
    request ??= fetch(`${import.meta.env.BASE_URL}portfolio-media.json`, { cache: 'no-store' })
      .then(response => { if (!response.ok) throw new Error('Media index unavailable'); return response.json(); })
      .then((value: PortfolioMedia) => value && value.achievements && value.documents ? value : emptyMedia)
      .catch(() => emptyMedia);
    request.then(value => { if (mounted) setMedia(value); });
    return () => { mounted = false; };
  }, []);
  return media;
}
