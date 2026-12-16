export interface Phrase {
  id: string;
  chapterId: string;
  chapterTitle: string;
  index: number;
  text: string;
  jyutping: string | null;
  ru: string | null;
  en: string | null;
  unitCode: string | null;
  unitLabel: string | null;
  audioFile: string | null;
  audioUrl: string | null;
  hasAudio: boolean;
}

export interface UnitGroup {
  code: string;
  label: string;
  count: number;
  audioCount: number;
}

export interface Chapter {
  id: string;
  fileName: string;
  order: number;
  title: string;
  phraseCount: number;
  audioCount: number;
  units: UnitGroup[];
  phrases: Phrase[];
}

export interface CatalogData {
  chapters: Chapter[];
  totalPhrases: number;
  totalAudio: number;
  defaultChapterId: string;
}

export type StudyView = 'library' | 'focus' | 'bookmarks' | 'quiz';

export type PhraseFilter = 'all' | 'audio' | 'unmastered' | 'bookmarked';

export interface QuizQuestion {
  target: Phrase;
  options: Phrase[];
}
