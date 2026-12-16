import {
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Pause,
  Play,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { filterPhrases, paginateItems } from '../lib/studyLogic';
import type { Chapter, Phrase, PhraseFilter } from '../types';

interface LibraryViewProps {
  chapter: Chapter;
  allPhrases: Phrase[];
  activePhraseId: string | null;
  isPlaying: boolean;
  bookmarkedIds: Set<string>;
  masteredIds: Set<string>;
  onPlayPhrase: (phrase: Phrase) => void;
  onToggleBookmark: (phraseId: string) => void;
  onToggleMastered: (phraseId: string) => void;
  onOpenFocusPhrase: (phrase: Phrase) => void;
}

const FILTER_OPTIONS: Array<{ id: PhraseFilter; label: string }> = [
  { id: 'all', label: '全部词句' },
  { id: 'audio', label: '仅看原声' },
  { id: 'unmastered', label: '待掌握' },
  { id: 'bookmarked', label: '已收藏' },
];

const PAGE_SIZE = 40;

export function LibraryView({
  chapter,
  allPhrases,
  activePhraseId,
  isPlaying,
  bookmarkedIds,
  masteredIds,
  onPlayPhrase,
  onToggleBookmark,
  onToggleMastered,
  onOpenFocusPhrase,
}: LibraryViewProps) {
  const [query, setQuery] = useState('');
  const [searchAllChapters, setSearchAllChapters] = useState(false);
  const [filter, setFilter] = useState<PhraseFilter>('all');
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null);
  const [showTranslations, setShowTranslations] = useState(true);
  const [page, setPage] = useState(1);

  const effectiveUnit =
    selectedUnit && chapter.units.some((u) => u.code === selectedUnit) ? selectedUnit : null;

  const sourcePhrases = searchAllChapters && query.trim() ? allPhrases : chapter.phrases;

  const filtered = useMemo(
    () =>
      filterPhrases({
        phrases: sourcePhrases,
        query,
        filter,
        unitCode: searchAllChapters && query.trim() ? null : effectiveUnit,
        masteredIds,
        bookmarkedIds,
      }),
    [sourcePhrases, query, filter, searchAllChapters, effectiveUnit, masteredIds, bookmarkedIds],
  );

  const { items: pagePhrases, totalPages, currentPage } = useMemo(
    () => paginateItems(filtered, page, PAGE_SIZE),
    [filtered, page],
  );

  const chapterMasteredCount = useMemo(
    () => chapter.phrases.reduce((sum, p) => sum + (masteredIds.has(p.id) ? 1 : 0), 0),
    [chapter.phrases, masteredIds],
  );

  return (
    <section aria-label="课程词句列表" className="flex-1 min-w-0">
      {/* Chapter editorial heading */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-teal-700 tabular-nums">
              第 {String(chapter.order).padStart(2, '0')} 册教材
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-slate-900 mt-1 text-balance">
              {chapter.title}
            </h1>
            <p className="mt-2 text-sm text-slate-500 tabular-nums">
              <span>共 {chapter.phraseCount} 句</span>
              <span aria-hidden="true"> · </span>
              <span>{chapter.audioCount} 条本地原声录音</span>
              <span aria-hidden="true"> · </span>
              <span>已掌握 {chapterMasteredCount} 句</span>
              {chapter.audioCount < chapter.phraseCount && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>其余支持粤语语音合成跟读</span>
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const target = filtered[0] ?? chapter.phrases[0];
              if (target) onOpenFocusPhrase(target);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <BookOpen className="w-4 h-4 text-teal-700" aria-hidden="true" />
            <span>进入本册跟读</span>
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="pt-5 flex flex-col gap-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="phrase-search" className="sr-only">
                搜索粤语词句
              </label>
              <input
                id="phrase-search"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={
                  searchAllChapters
                    ? '搜索全部 8 册（粤语 / 粤拼 / 俄语 / 英语）…'
                    : '搜索本册（粤语 / 粤拼 / 俄语 / 英语）…'
                }
                className="w-full h-10 pl-10 pr-9 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-600 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setPage(1);
                  }}
                  aria-label="清空搜索"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 whitespace-nowrap shrink-0 cursor-pointer select-none px-1">
              <input
                type="checkbox"
                checked={searchAllChapters}
                onChange={(e) => {
                  setSearchAllChapters(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <span>跨全部教材搜索</span>
            </label>

            {/* Segmented filter controls */}
            <div
              role="group"
              aria-label="词句筛选"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start md:self-auto overflow-x-auto max-w-full"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setFilter(opt.id);
                      setPage(1);
                    }}
                    aria-pressed={active}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Topic Unit selector when chapter has multiple units */}
          {chapter.units.length > 1 && !(searchAllChapters && query.trim()) && (
            <div className="flex items-center gap-2 pt-1">
              <label
                htmlFor="unit-select"
                className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0"
              >
                主题单元
              </label>
              <select
                id="unit-select"
                value={effectiveUnit ?? ''}
                onChange={(e) => {
                  setSelectedUnit(e.target.value || null);
                  setPage(1);
                }}
                className="h-9 px-3 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:bg-white focus:border-teal-600 focus:outline-none max-w-xs"
              >
                <option value="">全部单元 ({chapter.units.length})</option>
                {chapter.units.map((u) => (
                  <option key={u.code} value={u.code}>
                    {u.label} ({u.count} 句)
                  </option>
                ))}
              </select>
              {effectiveUnit && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUnit(null);
                    setPage(1);
                  }}
                  className="text-xs text-teal-700 hover:underline whitespace-nowrap shrink-0"
                >
                  重置单元
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Phrase list */}
      <div className="mt-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
          <span>
            当前显示 {filtered.length} 条结果
            {totalPages > 1 ? ` · 第 ${currentPage} / ${totalPages} 页` : ''}
          </span>
          <button
            type="button"
            onClick={() => setShowTranslations((prev) => !prev)}
            aria-pressed={showTranslations}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-teal-800 transition-colors whitespace-nowrap"
          >
            {showTranslations ? (
              <>
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>隐藏俄英译文</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>显示俄英译文</span>
              </>
            )}
          </button>
        </div>

        {pagePhrases.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-base font-medium text-slate-800">未找到匹配的粤语词句</p>
            <p className="text-sm text-slate-500 mt-1">
              可以尝试切换筛选条件、清空搜索关键词，或勾选「跨全部教材搜索」。
            </p>
            {(query || filter !== 'all' || effectiveUnit) && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFilter('all');
                  setSelectedUnit(null);
                  setPage(1);
                }}
                className="mt-4 px-4 py-2 text-sm font-medium text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors"
              >
                重置全部筛选
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {pagePhrases.map((phrase) => {
              const isCurrent = activePhraseId === phrase.id;
              const isRowPlaying = isCurrent && isPlaying;
              const isBookmarked = bookmarkedIds.has(phrase.id);
              const isMastered = masteredIds.has(phrase.id);

              return (
                <li
                  key={phrase.id}
                  className={`px-4 sm:px-5 py-4 flex items-start gap-3 sm:gap-4 transition-colors ${
                    isCurrent ? 'bg-teal-50/50' : 'hover:bg-slate-50/80'
                  }`}
                >
                  {/* Play button */}
                  <button
                    type="button"
                    onClick={() => onPlayPhrase(phrase)}
                    aria-label={isRowPlaying ? `暂停「${phrase.text}」` : `播放「${phrase.text}」`}
                    className={`mt-0.5 w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${
                      isRowPlaying
                        ? 'bg-teal-700 text-white'
                        : phrase.hasAudio
                          ? 'bg-teal-50 text-teal-800 hover:bg-teal-700 hover:text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {isRowPlaying ? (
                      <Pause className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
                    )}
                  </button>

                  {/* Phrase content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                        {String(phrase.index).padStart(3, '0')}
                      </span>
                      <button
                        type="button"
                        onClick={() => onPlayPhrase(phrase)}
                        className={`text-left text-base leading-snug font-medium transition-colors ${
                          isCurrent
                            ? 'text-teal-900'
                            : isMastered
                              ? 'text-slate-500'
                              : 'text-slate-900 hover:text-teal-800'
                        }`}
                      >
                        {phrase.text}
                      </button>
                    </div>

                    {phrase.jyutping && (
                      <p className="mt-0.5 pl-8 font-mono text-xs text-teal-800/90 leading-relaxed break-words">
                        {phrase.jyutping}
                      </p>
                    )}

                    {showTranslations && (phrase.ru || phrase.en) && (
                      <div className="mt-1.5 pl-8 space-y-0.5">
                        {phrase.ru && (
                          <p className="text-sm text-slate-700 leading-snug">
                            <span className="font-mono text-[11px] font-medium text-slate-400 mr-1.5 select-none">
                              RU
                            </span>
                            {phrase.ru}
                          </p>
                        )}
                        {phrase.en && (
                          <p className="text-xs text-slate-500 leading-snug">
                            <span className="font-mono text-[11px] font-medium text-slate-400 mr-1.5 select-none">
                              EN
                            </span>
                            {phrase.en}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="mt-1.5 pl-8 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      {searchAllChapters && query.trim() && (
                        <>
                          <span>{phrase.chapterTitle}</span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      {phrase.unitLabel && (
                        <>
                          <span>{phrase.unitLabel}</span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span className={phrase.hasAudio ? 'text-teal-700' : 'text-slate-400'}>
                        {phrase.hasAudio ? '原声录音' : '语音合成'}
                      </span>
                      {isRowPlaying && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-teal-700 font-medium">
                            <Volume2 className="w-3 h-3" aria-hidden="true" />
                            播放中
                          </span>
                        </>
                      )}
                      {isMastered && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-600 font-medium">已掌握</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Row actions */}
                  <div className="flex items-center gap-1 shrink-0 mt-0.5">
                    <button
                      type="button"
                      onClick={() => onOpenFocusPhrase(phrase)}
                      aria-label={`跟读「${phrase.text}」`}
                      title="进入跟读卡片"
                      className="hidden sm:inline-flex items-center justify-center px-2.5 h-9 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
                    >
                      跟读
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(phrase.id)}
                      aria-label={
                        isBookmarked ? `取消收藏「${phrase.text}」` : `收藏「${phrase.text}」`
                      }
                      aria-pressed={isBookmarked}
                      className={`w-9 h-9 inline-flex items-center justify-center rounded-lg transition-colors ${
                        isBookmarked
                          ? 'text-amber-700 bg-amber-50 hover:bg-amber-100'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={isBookmarked ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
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
                          ? 'text-teal-700 bg-teal-50 hover:bg-teal-100'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>上一页</span>
            </button>

            <span className="text-xs text-slate-600 font-mono tabular-nums">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              <span>下一页</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
