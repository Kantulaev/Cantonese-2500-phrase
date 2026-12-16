import { CheckCircle2, Gauge, RefreshCw, Volume2, XCircle } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { buildListeningQuizQuestion } from '../lib/studyLogic';
import type { Chapter, Phrase, QuizQuestion } from '../types';

interface ListeningQuizViewProps {
  activeChapter: Chapter;
  allPhrases: Phrase[];
  onPlayPhrase: (phrase: Phrase, overrideRate?: number) => void;
}

export function ListeningQuizView({
  activeChapter,
  allPhrases,
  onPlayPhrase,
}: ListeningQuizViewProps) {
  const [scope, setScope] = useState<'chapter' | 'all'>(() =>
    activeChapter.audioCount >= 4 ? 'chapter' : 'all',
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);

  const quizPool = useMemo(() => {
    if (scope === 'chapter' && activeChapter.audioCount >= 4) {
      return activeChapter.phrases;
    }
    return allPhrases;
  }, [activeChapter.audioCount, activeChapter.phrases, allPhrases, scope]);

  const [question, setQuestion] = useState<QuizQuestion | null>(() =>
    buildListeningQuizQuestion(quizPool),
  );

  const loadNextQuestion = useCallback(
    (pool: Phrase[], excludeId?: string, autoPlay = false) => {
      const next = buildListeningQuizQuestion(pool, excludeId);
      setQuestion(next);
      setSelectedId(null);
      if (autoPlay && next) {
        onPlayPhrase(next.target);
      }
    },
    [onPlayPhrase],
  );

  const handleScopeChange = (nextScope: 'chapter' | 'all') => {
    setScope(nextScope);
    const nextPool =
      nextScope === 'chapter' && activeChapter.audioCount >= 4
        ? activeChapter.phrases
        : allPhrases;
    loadNextQuestion(nextPool);
  };

  const handleChoose = (option: Phrase) => {
    if (!question || selectedId !== null) return;
    setSelectedId(option.id);
    setAnsweredCount((c) => c + 1);
    if (option.id === question.target.id) {
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
  };

  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  if (!question) {
    return (
      <section className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-xl p-10 text-center">
        <p className="text-slate-700 font-medium">暂无足够原声录音用于生成听力测验。</p>
      </section>
    );
  }

  const isCorrect = selectedId === question.target.id;

  return (
    <section aria-label="粤语原声听力测验" className="max-w-3xl mx-auto w-full">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        {/* Header & scope switch */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-teal-700">原声听辨训练</p>
            <h1 className="font-editorial text-2xl font-bold text-slate-900 mt-0.5">
              听录音选出对应粤语句子
            </h1>
          </div>

          <div
            role="group"
            aria-label="题库范围"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto"
          >
            <button
              type="button"
              disabled={activeChapter.audioCount < 4}
              onClick={() => handleScopeChange('chapter')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap disabled:opacity-40 ${
                scope === 'chapter' && activeChapter.audioCount >= 4
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              本册原声
            </button>
            <button
              type="button"
              onClick={() => handleScopeChange('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                scope === 'all' || activeChapter.audioCount < 4
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              全部原声题库
            </button>
          </div>
        </div>

        {/* Score strip */}
        <div className="py-3.5 border-b border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600 tabular-nums">
          <span>
            已答 <strong className="text-slate-900 font-semibold">{answeredCount}</strong> 题
          </span>
          <span aria-hidden="true">·</span>
          <span>
            正确率 <strong className="text-teal-700 font-semibold">{accuracy}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            连对 <strong className="text-slate-900 font-semibold">{streak}</strong> 题
          </span>
        </div>

        {/* Audio prompt */}
        <div className="py-8 text-center">
          <p className="text-sm text-slate-500">点击下方按钮收听原声粤语录音，再从四个选项中作答</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onPlayPhrase(question.target)}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>播放本题原声</span>
            </button>
            <button
              type="button"
              onClick={() => onPlayPhrase(question.target, 0.75)}
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
            >
              <Gauge className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>慢速 0.75x 重听</span>
            </button>
          </div>
        </div>

        {/* 4 choices */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {question.options.map((option, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const isSelected = selectedId === option.id;
            const isTarget = option.id === question.target.id;

            let optionClasses =
              'border-slate-200 bg-white text-slate-900 hover:border-teal-500 hover:bg-teal-50/30';
            if (selectedId !== null) {
              if (isTarget) {
                optionClasses = 'border-teal-600 bg-teal-50 text-teal-950';
              } else if (isSelected) {
                optionClasses = 'border-red-400 bg-red-50 text-red-950';
              } else {
                optionClasses = 'border-slate-200 bg-slate-50/60 text-slate-400';
              }
            }

            return (
              <button
                key={option.id}
                type="button"
                disabled={selectedId !== null}
                onClick={() => handleChoose(option)}
                className={`text-left p-4 rounded-xl border transition-colors flex items-start gap-3 ${optionClasses}`}
              >
                <span className="font-mono text-xs font-semibold mt-0.5 shrink-0 opacity-70">
                  {letter}.
                </span>
                <span className="flex-1 text-base font-medium leading-snug">{option.text}</span>
                {selectedId !== null && isTarget && (
                  <span className="text-xs font-semibold text-teal-800 whitespace-nowrap shrink-0 mt-0.5">
                    正确
                  </span>
                )}
                {selectedId !== null && isSelected && !isTarget && (
                  <span className="text-xs font-semibold text-red-700 whitespace-nowrap shrink-0 mt-0.5">
                    已选
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback & next action */}
        {selectedId !== null && (
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-2.5">
              {isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <p
                  className={`text-sm font-semibold ${isCorrect ? 'text-teal-800' : 'text-red-700'}`}
                >
                  {isCorrect ? '回答正确' : `正确答案：${question.target.text}`}
                </p>
                {question.target.jyutping && (
                  <p className="font-mono text-xs text-teal-800/90 mt-1 break-words">
                    {question.target.jyutping}
                  </p>
                )}
                {question.target.ru && (
                  <p className="text-sm text-slate-700 mt-1 leading-snug">
                    <span className="font-mono text-[11px] font-medium text-slate-400 mr-1.5 select-none">
                      RU
                    </span>
                    {question.target.ru}
                  </p>
                )}
                {question.target.en && (
                  <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                    <span className="font-mono text-[11px] font-medium text-slate-400 mr-1.5 select-none">
                      EN
                    </span>
                    {question.target.en}
                  </p>
                )}
                <p className="text-xs text-slate-500 mt-1">
                  出处：{question.target.chapterTitle}
                  {question.target.unitLabel ? ` · ${question.target.unitLabel}` : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => loadNextQuestion(quizPool, question.target.id, true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>下一题</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
