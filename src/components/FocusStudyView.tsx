import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Gauge,
  Pause,
  Play,
  Repeat,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Chapter, Phrase } from '../types';

interface FocusStudyViewProps {
  chapter: Chapter;
  focusIndex: number;
  onChangeFocusIndex: (index: number) => void;
  activePhraseId: string | null;
  isPlaying: boolean;
  loopSingle: boolean;
  autoAdvance: boolean;
  bookmarkedIds: Set<string>;
  masteredIds: Set<string>;
  onPlayPhrase: (phrase: Phrase, overrideRate?: number) => void;
  onTogglePlayPause: (phrase: Phrase) => void;
  onToggleLoop: () => void;
  onToggleAutoAdvance: () => void;
  onToggleBookmark: (phraseId: string) => void;
  onToggleMastered: (phraseId: string) => void;
}

export function FocusStudyView({
  chapter,
  focusIndex,
  onChangeFocusIndex,
  activePhraseId,
  isPlaying,
  loopSingle,
  autoAdvance,
  bookmarkedIds,
  masteredIds,
  onPlayPhrase,
  onTogglePlayPause,
  onToggleLoop,
  onToggleAutoAdvance,
  onToggleBookmark,
  onToggleMastered,
}: FocusStudyViewProps) {
  const [showTranslations, setShowTranslations] = useState(true);
  const total = chapter.phrases.length;
  const safeIndex = Math.min(Math.max(0, focusIndex), Math.max(0, total - 1));
  const phrase = chapter.phrases[safeIndex];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (!phrase) return;

      if (e.code === 'Space') {
        e.preventDefault();
        onTogglePlayPause(phrase);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIdx = (safeIndex + 1) % total;
        onChangeFocusIndex(nextIdx);
        onPlayPhrase(chapter.phrases[nextIdx]);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIdx = (safeIndex - 1 + total) % total;
        onChangeFocusIndex(prevIdx);
        onPlayPhrase(chapter.phrases[prevIdx]);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        onPlayPhrase(phrase);
      } else if (e.key.toLowerCase() === 't') {
        e.preventDefault();
        setShowTranslations((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [chapter.phrases, onChangeFocusIndex, onPlayPhrase, onTogglePlayPause, phrase, safeIndex, total]);

  if (!phrase) {
    return (
      <section className="flex-1 bg-white border border-slate-200 rounded-xl p-10 text-center">
        <p className="text-slate-600">当前教材暂无可跟读词句。</p>
      </section>
    );
  }

  const isCurrentPlaying = activePhraseId === phrase.id && isPlaying;
  const isBookmarked = bookmarkedIds.has(phrase.id);
  const isMastered = masteredIds.has(phrase.id);

  const handleStep = (delta: number) => {
    const nextIdx = (safeIndex + delta + total) % total;
    onChangeFocusIndex(nextIdx);
    onPlayPhrase(chapter.phrases[nextIdx]);
  };

  return (
    <section aria-label="专注跟读模式" className="flex-1 min-w-0">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10">
        {/* Top quiet metadata bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-6 border-b border-slate-100 text-xs text-slate-500 tabular-nums">
          <div>
            <span className="font-medium text-slate-800">{chapter.title}</span>
            {phrase.unitLabel && (
              <>
                <span aria-hidden="true"> · </span>
                <span>{phrase.unitLabel}</span>
              </>
            )}
            <span aria-hidden="true"> · </span>
            <span className={phrase.hasAudio ? 'text-teal-700 font-medium' : ''}>
              {phrase.hasAudio ? '本地原声录音' : '粤语语音合成'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowTranslations((prev) => !prev)}
              aria-pressed={showTranslations}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-teal-800 transition-colors whitespace-nowrap"
            >
              {showTranslations ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>隐藏译文</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>显示译文</span>
                </>
              )}
            </button>
            <div className="font-mono">
              {safeIndex + 1} / {total}
            </div>
          </div>
        </div>

        {/* Main featured Cantonese phrase */}
        <div className="py-10 sm:py-14 text-center max-w-3xl mx-auto">
          <p className="font-mono text-xs text-slate-400 tabular-nums mb-4">
            第 {String(phrase.index).padStart(3, '0')} 句
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-slate-900 leading-snug tracking-tight text-balance">
            {phrase.text}
          </h1>

          {phrase.jyutping && (
            <p className="mt-4 font-mono text-sm sm:text-base text-teal-700 leading-relaxed break-words">
              {phrase.jyutping}
            </p>
          )}

          {showTranslations && (phrase.ru || phrase.en) && (
            <div className="mt-6 pt-5 border-t border-slate-100 max-w-2xl mx-auto space-y-2">
              {phrase.ru && (
                <p className="text-base sm:text-lg text-slate-800 leading-relaxed">
                  <span className="font-mono text-xs font-medium text-slate-400 mr-2 select-none">
                    RU
                  </span>
                  {phrase.ru}
                </p>
              )}
              {phrase.en && (
                <p className="text-sm sm:text-base text-slate-500 leading-relaxed">
                  <span className="font-mono text-xs font-medium text-slate-400 mr-2 select-none">
                    EN
                  </span>
                  {phrase.en}
                </p>
              )}
            </div>
          )}

          {/* Primary playback controls */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onTogglePlayPause(phrase)}
              className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors whitespace-nowrap"
            >
              {isCurrentPlaying ? (
                <>
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  <span>暂停播放</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>播放朗读</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onPlayPhrase(phrase, 0.75)}
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
            >
              <Gauge className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>慢速 0.75x 跟读</span>
            </button>

            <button
              type="button"
              onClick={onToggleLoop}
              aria-pressed={loopSingle}
              className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-xl transition-colors whitespace-nowrap ${
                loopSingle
                  ? 'bg-teal-50 text-teal-800 ring-1 ring-teal-200'
                  : 'text-slate-700 bg-slate-100 hover:bg-slate-200'
              }`}
            >
              <Repeat className="w-4 h-4" aria-hidden="true" />
              <span>{loopSingle ? '单句循环中' : '单句循环'}</span>
            </button>
          </div>
        </div>

        {/* Bottom navigation & study status controls */}
        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>上一句</span>
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>下一句</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoAdvance}
                onChange={onToggleAutoAdvance}
                className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <span>播完自动下一句</span>
            </label>

            <button
              type="button"
              onClick={() => onToggleBookmark(phrase.id)}
              aria-pressed={isBookmarked}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                isBookmarked
                  ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Bookmark
                className="w-4 h-4"
                fill={isBookmarked ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{isBookmarked ? '已收藏' : '加入收藏'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleMastered(phrase.id)}
              aria-pressed={isMastered}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                isMastered
                  ? 'bg-teal-50 text-teal-800 ring-1 ring-teal-200'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{isMastered ? '已掌握' : '标记掌握'}</span>
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-slate-400 hidden sm:block">
          快捷键：空格键播放或暂停 · 左右方向键切换词句 · R 键重听本句 · T 键切换译文
        </p>
      </div>
    </section>
  );
}
