import { useEffect, useMemo, useState } from 'react';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { BookmarksView } from './components/BookmarksView';
import { ChapterSidebar } from './components/ChapterSidebar';
import { FocusStudyView } from './components/FocusStudyView';
import { HeaderBar, MobileNavBar } from './components/HeaderBar';
import { LibraryView } from './components/LibraryView';
import { ListeningQuizView } from './components/ListeningQuizView';
import { useCantoneseAudio } from './hooks/useCantoneseAudio';
import { useStudyProgress } from './hooks/useStudyProgress';
import type { CatalogData, Phrase, StudyView } from './types';

const PLAYBACK_RATES = [0.75, 1, 1.25] as const;

export function App() {
  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<StudyView>('library');
  const [activeChapterId, setActiveChapterId] = useState<string>('');
  const [focusIndex, setFocusIndex] = useState<number>(0);

  const {
    bookmarkedIds,
    masteredIds,
    playbackRate,
    toggleBookmark,
    toggleMastered,
    clearBookmarks,
    setPlaybackRate,
  } = useStudyProgress();

  useEffect(() => {
    let cancelled = false;

    async function fetchCatalog() {
      try {
        const res = await fetch('/api/catalog');
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data: CatalogData = await res.json();
        if (!cancelled) {
          setCatalog(data);
          setActiveChapterId(data.defaultChapterId || data.chapters[0]?.id || '');
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : '加载课程目录失败');
        }
      }
    }

    fetchCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  const allPhrases = useMemo(
    () => (catalog ? catalog.chapters.flatMap((c) => c.phrases) : []),
    [catalog],
  );

  const activeChapter = useMemo(() => {
    if (!catalog) return null;
    return catalog.chapters.find((c) => c.id === activeChapterId) ?? catalog.chapters[0] ?? null;
  }, [catalog, activeChapterId]);

  const bookmarkedPhrases = useMemo(
    () => allPhrases.filter((p) => bookmarkedIds.has(p.id)),
    [allPhrases, bookmarkedIds],
  );

  const currentPlaylist = useMemo(() => {
    if (activeView === 'bookmarks') return bookmarkedPhrases;
    return activeChapter?.phrases ?? [];
  }, [activeChapter, activeView, bookmarkedPhrases]);

  const {
    audioState,
    playPhrase,
    togglePlayPause,
    playNext,
    playPrev,
    seekTo,
    toggleLoopSingle,
    toggleAutoAdvance,
    startContinuousPlay,
  } = useCantoneseAudio({
    playbackRate,
    playlist: currentPlaylist,
  });

  const handleSelectChapter = (chapterId: string) => {
    setActiveChapterId(chapterId);
    setFocusIndex(0);
    if (activeView === 'bookmarks' || activeView === 'quiz') {
      setActiveView('library');
    }
  };

  const handleOpenFocusPhrase = (phrase: Phrase) => {
    setActiveChapterId(phrase.chapterId);
    const targetChapter = catalog?.chapters.find((c) => c.id === phrase.chapterId);
    const idx = targetChapter ? targetChapter.phrases.findIndex((p) => p.id === phrase.id) : 0;
    setFocusIndex(Math.max(0, idx));
    setActiveView('focus');
  };

  const handleCyclePlaybackRate = () => {
    const idx = PLAYBACK_RATES.indexOf(playbackRate as 0.75 | 1 | 1.25);
    const next = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length];
    setPlaybackRate(next);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <HeaderBar
        activeView={activeView}
        onChangeView={setActiveView}
        isContinuousPlaying={audioState.isPlaying && audioState.autoAdvance}
        onToggleContinuousPlay={startContinuousPlay}
        bookmarkCount={bookmarkedIds.size}
      />

      <MobileNavBar
        activeView={activeView}
        onChangeView={setActiveView}
        bookmarkCount={bookmarkedIds.size}
      />

      <main
        className={`flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 ${
          audioState.currentPhrase ? 'pb-24' : 'pb-10'
        }`}
      >
        {loadError ? (
          <div className="max-w-lg mx-auto bg-white border border-red-200 rounded-xl p-8 text-center mt-10">
            <h1 className="text-lg font-semibold text-slate-900">无法载入粤语教材目录</h1>
            <p className="text-sm text-slate-500 mt-2">{loadError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
            >
              重新加载
            </button>
          </div>
        ) : !catalog || !activeChapter ? (
          <div className="flex flex-col lg:flex-row gap-6 animate-pulse">
            <div className="w-full lg:w-72 h-96 bg-white border border-slate-200 rounded-xl" />
            <div className="flex-1 h-96 bg-white border border-slate-200 rounded-xl" />
          </div>
        ) : (
          <>
            {(activeView === 'library' || activeView === 'focus') && (
              <div className="flex flex-col lg:flex-row items-start gap-6">
                <ChapterSidebar
                  chapters={catalog.chapters}
                  activeChapterId={activeChapter.id}
                  masteredIds={masteredIds}
                  onSelectChapter={handleSelectChapter}
                />

                {activeView === 'library' ? (
                  <LibraryView
                    chapter={activeChapter}
                    allPhrases={allPhrases}
                    activePhraseId={audioState.currentPhrase?.id ?? null}
                    isPlaying={audioState.isPlaying}
                    bookmarkedIds={bookmarkedIds}
                    masteredIds={masteredIds}
                    onPlayPhrase={togglePlayPause}
                    onToggleBookmark={toggleBookmark}
                    onToggleMastered={toggleMastered}
                    onOpenFocusPhrase={handleOpenFocusPhrase}
                  />
                ) : (
                  <FocusStudyView
                    chapter={activeChapter}
                    focusIndex={focusIndex}
                    onChangeFocusIndex={setFocusIndex}
                    activePhraseId={audioState.currentPhrase?.id ?? null}
                    isPlaying={audioState.isPlaying}
                    loopSingle={audioState.loopSingle}
                    autoAdvance={audioState.autoAdvance}
                    bookmarkedIds={bookmarkedIds}
                    masteredIds={masteredIds}
                    onPlayPhrase={playPhrase}
                    onTogglePlayPause={togglePlayPause}
                    onToggleLoop={toggleLoopSingle}
                    onToggleAutoAdvance={toggleAutoAdvance}
                    onToggleBookmark={toggleBookmark}
                    onToggleMastered={toggleMastered}
                  />
                )}
              </div>
            )}

            {activeView === 'bookmarks' && (
              <BookmarksView
                bookmarkedPhrases={bookmarkedPhrases}
                activePhraseId={audioState.currentPhrase?.id ?? null}
                isPlaying={audioState.isPlaying}
                masteredIds={masteredIds}
                onPlayPhrase={togglePlayPause}
                onToggleBookmark={toggleBookmark}
                onToggleMastered={toggleMastered}
                onOpenFocusPhrase={handleOpenFocusPhrase}
                onClearBookmarks={clearBookmarks}
                onGoToLibrary={() => setActiveView('library')}
              />
            )}

            {activeView === 'quiz' && (
              <ListeningQuizView
                activeChapter={activeChapter}
                allPhrases={allPhrases}
                onPlayPhrase={playPhrase}
              />
            )}
          </>
        )}
      </main>

      <AudioPlayerBar
        audioState={audioState}
        playbackRate={playbackRate}
        maskPhraseText={activeView === 'quiz'}
        onTogglePlayPause={() => togglePlayPause()}
        onPlayPrev={playPrev}
        onPlayNext={playNext}
        onSeek={seekTo}
        onCyclePlaybackRate={handleCyclePlaybackRate}
        onToggleLoop={toggleLoopSingle}
      />
    </div>
  );
}

export default App;
