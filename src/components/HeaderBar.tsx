import { Pause, Play } from 'lucide-react';
import type { StudyView } from '../types';

interface HeaderBarProps {
  activeView: StudyView;
  onChangeView: (view: StudyView) => void;
  isContinuousPlaying: boolean;
  onToggleContinuousPlay: () => void;
  bookmarkCount: number;
}

const NAV_ITEMS: Array<{ id: StudyView; label: string }> = [
  { id: 'library', label: '课程列表' },
  { id: 'focus', label: '专注跟读' },
  { id: 'bookmarks', label: '生词收藏' },
  { id: 'quiz', label: '听力测验' },
];

export function HeaderBar({
  activeView,
  onChangeView,
  isContinuousPlaying,
  onToggleContinuousPlay,
  bookmarkCount,
}: HeaderBarProps) {
  return (
    <div className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-30 md:sticky">
      <header className="max-w-[1440px] mx-auto px-4 sm:px-6 h-12 md:h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onChangeView('library');
          }}
          className="font-editorial text-lg md:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          粤声馆
        </a>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav aria-label="主导航" className="hidden md:flex items-center gap-7 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const label =
              item.id === 'bookmarks' && bookmarkCount > 0
                ? `${item.label} (${bookmarkCount})`
                : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 ${
                  isActive
                    ? 'text-teal-700 border-teal-700 font-semibold'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onToggleContinuousPlay}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            {isContinuousPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                <span>暂停连播</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                <span>连续播放</span>
              </>
            )}
          </button>
        </div>
      </header>
    </div>
  );
}

export function MobileNavBar({
  activeView,
  onChangeView,
  bookmarkCount,
}: Pick<HeaderBarProps, 'activeView' | 'onChangeView' | 'bookmarkCount'>) {
  return (
    <nav
      aria-label="移动端主导航"
      className="md:hidden bg-white border-b border-slate-200 px-3 flex items-center justify-between gap-1 overflow-x-auto"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChangeView(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`px-2.5 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              isActive
                ? 'text-teal-700 border-teal-700 font-semibold'
                : 'text-slate-600 border-transparent'
            }`}
          >
            {item.id === 'bookmarks' && bookmarkCount > 0
              ? `${item.label} (${bookmarkCount})`
              : item.label}
          </button>
        );
      })}
    </nav>
  );
}
