import { Bookmark, Check, Pause, Play, Trash2 } from 'lucide-react';
import type { Phrase } from '../types';

interface BookmarksViewProps {
  bookmarkedPhrases: Phrase[];
  activePhraseId: string | null;
  isPlaying: boolean;
  masteredIds: Set<string>;
  onPlayPhrase: (phrase: Phrase) => void;
  onToggleBookmark: (phraseId: string) => void;
  onToggleMastered: (phraseId: string) => void;
  onOpenFocusPhrase: (phrase: Phrase) => void;
  onClearBookmarks: () => void;
  onGoToLibrary: () => void;
}

export function BookmarksView({
  bookmarkedPhrases,
  activePhraseId,
  isPlaying,
  masteredIds,
  onPlayPhrase,
  onToggleBookmark,
  onToggleMastered,
  onOpenFocusPhrase,
  onClearBookmarks,
  onGoToLibrary,
}: BookmarksViewProps) {
  return (
    <section aria-label="生词与难句收藏" className="max-w-4xl mx-auto w-full">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-teal-700">个人复习本</p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              生词与重点句收藏
            </h1>
            <p className="text-sm text-slate-500 mt-1.5 tabular-nums">
              已收藏 {bookmarkedPhrases.length} 句 · 记录保存在本地浏览器中
            </p>
          </div>

          {bookmarkedPhrases.length > 0 && (
            <button
              type="button"
              onClick={onClearBookmarks}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-red-700 bg-slate-100 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>清空收藏</span>
            </button>
          )}
        </div>

        {bookmarkedPhrases.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Bookmark className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-800 mt-3">暂无收藏的粤语词句</h2>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              在课程列表或专注跟读页面点击书签按钮，即可把地道表达和难记句型收入复习本。
            </p>
            <button
              type="button"
              onClick={onGoToLibrary}
              className="mt-5 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
            >
              前往课程列表
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {bookmarkedPhrases.map((phrase) => {
              const isRowPlaying = activePhraseId === phrase.id && isPlaying;
              const isMastered = masteredIds.has(phrase.id);
              return (
                <li
                  key={phrase.id}
                  className="px-5 py-4 flex items-start gap-4 hover:bg-slate-50/80 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onPlayPhrase(phrase)}
                    aria-label={isRowPlaying ? `暂停「${phrase.text}」` : `播放「${phrase.text}」`}
                    className={`mt-0.5 w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${
                      isRowPlaying
                        ? 'bg-teal-700 text-white'
                        : 'bg-teal-50 text-teal-800 hover:bg-teal-700 hover:text-white'
                    }`}
                  >
                    {isRowPlaying ? (
                      <Pause className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className="text-base font-medium text-slate-900">{phrase.text}</p>
                    {phrase.jyutping && (
                      <p className="font-mono text-xs text-teal-800/90 mt-0.5 leading-relaxed break-words">
                        {phrase.jyutping}
                      </p>
                    )}
                    {phrase.ru && (
                      <p className="text-sm text-slate-700 mt-1.5 leading-snug">
                        <span className="font-mono text-[11px] font-medium text-slate-400 mr-1.5 select-none">
                          RU
                        </span>
                        {phrase.ru}
                      </p>
                    )}
                    {phrase.en && (
                      <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                        <span className="font-mono text-[11px] font-medium text-slate-400 mr-1.5 select-none">
                          EN
                        </span>
                        {phrase.en}
                      </p>
                    )}
                    <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
                      {phrase.chapterTitle}
                      {phrase.unitLabel ? ` · ${phrase.unitLabel}` : ''}
                      {' · '}#{String(phrase.index).padStart(3, '0')}
                      {' · '}
                      {phrase.hasAudio ? '原声录音' : '语音合成'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
                    <button
                      type="button"
                      onClick={() => onOpenFocusPhrase(phrase)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      跟读
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleMastered(phrase.id)}
                      aria-label={
                        isMastered
                          ? `取消已掌握「${phrase.text}」`
                          : `标记已掌握「${phrase.text}」`
                      }
                      aria-pressed={isMastered}
                      className={`w-9 h-9 inline-flex items-center justify-center rounded-lg transition-colors ${
                        isMastered
                          ? 'text-teal-700 bg-teal-50'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(phrase.id)}
                      aria-label={`移除收藏「${phrase.text}」`}
                      className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors"
                    >
                      <Bookmark className="w-4 h-4" fill="currentColor" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
