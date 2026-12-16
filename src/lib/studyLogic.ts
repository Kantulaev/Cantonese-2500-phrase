import type { Phrase, PhraseFilter, QuizQuestion } from '../types.ts';

export interface FilterPhrasesParams {
  phrases: Phrase[];
  query: string;
  filter: PhraseFilter;
  unitCode: string | null;
  masteredIds: Set<string>;
  bookmarkedIds: Set<string>;
}

export function filterPhrases({
  phrases,
  query,
  filter,
  unitCode,
  masteredIds,
  bookmarkedIds,
}: FilterPhrasesParams): Phrase[] {
  const normalizedQuery = query.trim().toLowerCase();

  return phrases.filter((phrase) => {
    if (unitCode && phrase.unitCode !== unitCode) {
      return false;
    }

    if (filter === 'audio' && !phrase.hasAudio) {
      return false;
    }
    if (filter === 'unmastered' && masteredIds.has(phrase.id)) {
      return false;
    }
    if (filter === 'bookmarked' && !bookmarkedIds.has(phrase.id)) {
      return false;
    }

    if (normalizedQuery) {
      const haystack =
        `${phrase.text} ${phrase.jyutping ?? ''} ${phrase.ru ?? ''} ${phrase.en ?? ''} ${phrase.unitLabel ?? ''} ${phrase.chapterTitle}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number,
): {
  items: T[];
  totalPages: number;
  currentPage: number;
} {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safePageSize;
  return {
    items: items.slice(start, start + safePageSize),
    totalPages,
    currentPage,
  };
}

export function formatTimeSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function buildListeningQuizQuestion(
  pool: Phrase[],
  excludeTargetId?: string,
  rng: () => number = Math.random,
): QuizQuestion | null {
  const audioPool = pool.filter((p) => p.hasAudio && p.text.trim().length > 0);
  // Deduplicate by exact phrase text so options are never identical strings.
  const uniqueByText = new Map<string, Phrase>();
  for (const phrase of audioPool) {
    if (!uniqueByText.has(phrase.text)) {
      uniqueByText.set(phrase.text, phrase);
    }
  }
  const uniquePhrases = Array.from(uniqueByText.values());
  if (uniquePhrases.length < 4) return null;

  const targetCandidates = uniquePhrases.filter((p) => p.id !== excludeTargetId);
  const source = targetCandidates.length > 0 ? targetCandidates : uniquePhrases;
  const target = source[Math.floor(rng() * source.length)];

  const distractors: Phrase[] = [];
  const remaining = uniquePhrases.filter((p) => p.id !== target.id);
  while (distractors.length < 3 && remaining.length > 0) {
    const pickIdx = Math.floor(rng() * remaining.length);
    const [picked] = remaining.splice(pickIdx, 1);
    distractors.push(picked);
  }

  const options = [target, ...distractors];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  return { target, options };
}
