import type { Chapter } from '../types';

interface ChapterSidebarProps {
  chapters: Chapter[];
  activeChapterId: string;
  masteredIds: Set<string>;
  onSelectChapter: (chapterId: string) => void;
}

export function ChapterSidebar({
  chapters,
  activeChapterId,
  masteredIds,
  onSelectChapter,
}: ChapterSidebarProps) {
  return (
    <aside aria-label="课程章节目录" className="w-full lg:w-72 shrink-0">
      {/* Compact mobile chapter switcher */}
      <div className="lg:hidden bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-center gap-3">
        <label
          htmlFor="mobile-chapter-select"
          className="text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0"
        >
          切换教材
        </label>
        <select
          id="mobile-chapter-select"
          value={activeChapterId}
          onChange={(e) => onSelectChapter(e.target.value)}
          className="flex-1 min-w-0 h-9 px-2.5 text-sm font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-teal-600 focus:outline-none"
        >
          {chapters.map((chapter) => (
            <option key={chapter.id} value={chapter.id}>
              {String(chapter.order).padStart(2, '0')}. {chapter.title} ({chapter.audioCount} 原声)
            </option>
          ))}
        </select>
      </div>

      {/* Desktop sticky sidebar */}
      <div className="hidden lg:block bg-white border border-slate-200 rounded-xl p-4 sticky top-20">
        <div className="pb-3 mb-3 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">教材目录</h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            共 {chapters.length} 册 · 含原声与跟读练习
          </p>
        </div>

        <ul className="flex flex-col gap-1.5">
          {chapters.map((chapter) => {
            const isSelected = chapter.id === activeChapterId;
            const masteredCount = chapter.phrases.reduce(
              (acc, p) => acc + (masteredIds.has(p.id) ? 1 : 0),
              0,
            );
            const progressPct =
              chapter.phraseCount > 0 ? Math.round((masteredCount / chapter.phraseCount) * 100) : 0;

            return (
              <li key={chapter.id}>
                <button
                  type="button"
                  onClick={() => onSelectChapter(chapter.id)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
                    isSelected
                      ? 'bg-teal-50/90 text-teal-950 ring-1 ring-teal-200'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium truncate">
                      {String(chapter.order).padStart(2, '0')}. {chapter.title}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                    <span>{chapter.phraseCount} 句</span>
                    <span aria-hidden="true">·</span>
                    <span className={chapter.audioCount > 0 ? 'text-teal-700 font-medium' : ''}>
                      {chapter.audioCount} 原声
                    </span>
                    {masteredCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>已掌握 {masteredCount}</span>
                      </>
                    )}
                  </div>
                  {masteredCount > 0 && (
                    <div className="mt-2 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-600 transition-all"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
