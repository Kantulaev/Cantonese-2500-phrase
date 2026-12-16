import { Pause, Play, Repeat, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import type { AudioState } from '../hooks/useCantoneseAudio';
import { formatTimeSeconds } from '../lib/studyLogic';

interface AudioPlayerBarProps {
  audioState: AudioState;
  playbackRate: number;
  maskPhraseText?: boolean;
  onTogglePlayPause: () => void;
  onPlayPrev: () => void;
  onPlayNext: () => void;
  onSeek: (seconds: number) => void;
  onCyclePlaybackRate: () => void;
  onToggleLoop: () => void;
}

export function AudioPlayerBar({
  audioState,
  playbackRate,
  maskPhraseText = false,
  onTogglePlayPause,
  onPlayPrev,
  onPlayNext,
  onSeek,
  onCyclePlaybackRate,
  onToggleLoop,
}: AudioPlayerBarProps) {
  const { currentPhrase, isPlaying, isUsingSpeech, currentTime, duration, loopSingle } = audioState;

  if (!currentPhrase) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="底部音频播放器"
      className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 shadow-[0_-2px_12px_rgba(15,23,42,0.05)]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4">
        {/* Phrase info */}
        <div className="min-w-0 flex-1 max-w-md">
          <p className="text-sm font-semibold text-slate-900 truncate">
            {maskPhraseText ? '听力测验原声录音' : currentPhrase.text}
          </p>
          <p className="text-xs text-slate-500 truncate mt-0.5 tabular-nums">
            {maskPhraseText ? (
              <span>作答期间已隐藏原句文本</span>
            ) : (
              <>
                {currentPhrase.jyutping && (
                  <>
                    <span className="font-mono text-teal-800/90">{currentPhrase.jyutping}</span>
                    <span aria-hidden="true"> · </span>
                  </>
                )}
                {currentPhrase.chapterTitle}
                <span aria-hidden="true"> · </span>#{String(currentPhrase.index).padStart(3, '0')}
                <span aria-hidden="true"> · </span>
                {isUsingSpeech ? '语音合成朗读' : '原声录音'}
              </>
            )}
          </p>
        </div>

        {/* Transport controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onPlayPrev}
            aria-label="上一句"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <SkipBack className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onTogglePlayPause}
            aria-label={isPlaying ? '暂停播放' : '继续播放'}
            className="w-10 h-10 inline-flex items-center justify-center rounded-full bg-teal-700 hover:bg-teal-800 text-white transition-colors"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onPlayNext}
            aria-label="下一句"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <SkipForward className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Seek scrubber & speed controls (desktop) */}
        <div className="hidden md:flex items-center gap-4 flex-1 max-w-md justify-end">
          {!isUsingSpeech ? (
            <div className="flex items-center gap-2.5 flex-1">
              <span className="text-xs font-mono tabular-nums text-slate-500 w-9 text-right">
                {formatTimeSeconds(currentTime)}
              </span>
              <input
                type="range"
                aria-label="播放进度"
                min={0}
                max={duration > 0 ? duration : 1}
                step={0.05}
                value={Math.min(currentTime, duration > 0 ? duration : 1)}
                onChange={(e) => onSeek(Number(e.target.value))}
                className="w-full accent-teal-700 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              />
              <span className="text-xs font-mono tabular-nums text-slate-500 w-9">
                {formatTimeSeconds(duration)}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>粤语语音合成</span>
            </div>
          )}

          <button
            type="button"
            onClick={onCyclePlaybackRate}
            aria-label={`切换倍速，当前 ${playbackRate} 倍`}
            className="px-2.5 py-1.5 text-xs font-mono font-medium tabular-nums text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            {playbackRate}x
          </button>

          <button
            type="button"
            onClick={onToggleLoop}
            aria-label={loopSingle ? '关闭单句循环' : '开启单句循环'}
            aria-pressed={loopSingle}
            className={`w-9 h-9 inline-flex items-center justify-center rounded-lg transition-colors ${
              loopSingle
                ? 'bg-teal-50 text-teal-700 ring-1 ring-teal-200'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Repeat className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
