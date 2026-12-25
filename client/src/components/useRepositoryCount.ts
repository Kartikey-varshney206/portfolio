import { useEffect, useState } from 'react';
import { snapshot } from '../editorial/studioData';

let pending: Promise<number> | undefined;
export function useRepositoryCount() {
  const [count, setCount] = useState(snapshot.repositories);
  useEffect(() => {
    let active = true;
    pending ??= fetch('https://api.github.com/users/Kartikey-varshney206', { signal: AbortSignal.timeout(5000) })
      .then(response => { if (!response.ok) throw new Error('GitHub count unavailable'); return response.json(); })
      .then(value => Number.isInteger(value.public_repos) && value.public_repos >= 0 ? value.public_repos as number : snapshot.repositories)
      .catch(() => snapshot.repositories);
    pending.then(value => { if (active) setCount(value); });
    return () => { active = false; };
  }, []);
  return count;
}
