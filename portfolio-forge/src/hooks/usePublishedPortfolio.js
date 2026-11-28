import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

// Loads the public, sanitized copy of a portfolio version.
export function usePublishedPortfolio(userId, versionId) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ data: null, loading: true, error: null });

    (async () => {
      try {
        if (!userId) throw new Error('Missing user id');
        // The meta doc and the default version are requested together; a second read happens only when
        // the owner's active version is something else.
        const [metaSnap, defaultSnap] = await Promise.all([
          versionId ? null : getDoc(doc(db, 'published', userId)),
          getDoc(doc(db, 'published', userId, 'versions', versionId || 'default')),
        ]);
        const active = versionId || (metaSnap && metaSnap.exists() && metaSnap.data().activeVersion) || 'default';
        const snap = active === (versionId || 'default') ? defaultSnap : await getDoc(doc(db, 'published', userId, 'versions', active));
        if (!cancelled) {
          setState({ data: snap.exists() ? snap.data() : null, loading: false, error: null });
        }
      } catch (error) {
        console.error('Failed to load published portfolio', error);
        if (!cancelled) setState({ data: null, loading: false, error });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, versionId]);

  return state;
}
