import { useCallback, useEffect, useState } from 'react';

const BOOKMARKS_KEY = 'cantonese_studio_bookmarks_v1';
const MASTERED_KEY = 'cantonese_studio_mastered_v1';
const PLAYBACK_RATE_KEY = 'cantonese_studio_rate_v1';

function readIdSet(key: string): Set<string> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === 'string'));
    }
  } catch {
    // Ignore storage read issues in restricted contexts
  }
  return new Set();
}

function writeIdSet(key: string, ids: Set<string>) {
  try {
    window.localStorage.setItem(key, JSON.stringify(Array.from(ids)));
  } catch {
    // Ignore storage quota errors
  }
}

export function useStudyProgress() {
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => readIdSet(BOOKMARKS_KEY));
  const [masteredIds, setMasteredIds] = useState<Set<string>>(() => readIdSet(MASTERED_KEY));
  const [playbackRate, setPlaybackRateState] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem(PLAYBACK_RATE_KEY));
      if (saved === 0.75 || saved === 1 || saved === 1.25) return saved;
    } catch {
      // Ignore
    }
    return 1;
  });

  useEffect(() => {
    writeIdSet(BOOKMARKS_KEY, bookmarkedIds);
  }, [bookmarkedIds]);

  useEffect(() => {
    writeIdSet(MASTERED_KEY, masteredIds);
  }, [masteredIds]);

  const toggleBookmark = useCallback((phraseId: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(phraseId)) {
        next.delete(phraseId);
      } else {
        next.add(phraseId);
      }
      return next;
    });
  }, []);

  const toggleMastered = useCallback((phraseId: string) => {
    setMasteredIds((prev) => {
      const next = new Set(prev);
      if (next.has(phraseId)) {
        next.delete(phraseId);
      } else {
        next.add(phraseId);
      }
      return next;
    });
  }, []);

  const clearBookmarks = useCallback(() => {
    setBookmarkedIds(new Set());
  }, []);

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
    try {
      window.localStorage.setItem(PLAYBACK_RATE_KEY, String(rate));
    } catch {
      // Ignore
    }
  }, []);

  return {
    bookmarkedIds,
    masteredIds,
    playbackRate,
    toggleBookmark,
    toggleMastered,
    clearBookmarks,
    setPlaybackRate,
  };
}
