import { useCallback, useEffect, useRef, useState } from 'react';
import type { Phrase } from '../types';

export interface AudioState {
  currentPhrase: Phrase | null;
  isPlaying: boolean;
  isUsingSpeech: boolean;
  currentTime: number;
  duration: number;
  loopSingle: boolean;
  autoAdvance: boolean;
  errorMessage: string | null;
}

interface UseCantoneseAudioOptions {
  playbackRate: number;
  playlist: Phrase[];
}

export function useCantoneseAudio({ playbackRate, playlist }: UseCantoneseAudioOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playlistRef = useRef<Phrase[]>(playlist);
  const playbackRateRef = useRef<number>(playbackRate);
  const loopSingleRef = useRef<boolean>(false);
  const autoAdvanceRef = useRef<boolean>(false);
  const currentPhraseRef = useRef<Phrase | null>(null);
  const playPhraseRef = useRef<(phrase: Phrase, overrideRate?: number) => void>(() => {});

  const [state, setState] = useState<AudioState>({
    currentPhrase: null,
    isPlaying: false,
    isUsingSpeech: false,
    currentTime: 0,
    duration: 0,
    loopSingle: false,
    autoAdvance: false,
    errorMessage: null,
  });

  useEffect(() => {
    playlistRef.current = playlist;
  }, [playlist]);

  useEffect(() => {
    playbackRateRef.current = playbackRate;
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const advanceToNext = useCallback(() => {
    const active = currentPhraseRef.current;
    const list = playlistRef.current;
    if (!active || list.length === 0) return;
    const idx = list.findIndex((p) => p.id === active.id);
    if (idx >= 0 && idx + 1 < list.length) {
      playPhraseRef.current(list[idx + 1]);
    } else {
      setState((prev) => ({ ...prev, isPlaying: false }));
    }
  }, []);

  const speakCantoneseFallback = useCallback(
    (phrase: Phrase, rate: number) => {
      stopSpeech();
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setState((prev) => ({
          ...prev,
          currentPhrase: phrase,
          isPlaying: false,
          isUsingSpeech: true,
          currentTime: 0,
          duration: 0,
          errorMessage: '当前浏览器不支持语音合成，且该句暂无本地录音文件。',
        }));
        return;
      }

      const utterance = new SpeechSynthesisUtterance(phrase.text);
      utterance.lang = 'zh-HK';
      utterance.rate = rate;

      const voices = window.speechSynthesis.getVoices();
      const cantoneseVoice =
        voices.find((v) => v.lang.toLowerCase().includes('zh-hk')) ||
        voices.find((v) => v.lang.toLowerCase().includes('yue')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
      if (cantoneseVoice) {
        utterance.voice = cantoneseVoice;
      }

      currentPhraseRef.current = phrase;
      setState((prev) => ({
        ...prev,
        currentPhrase: phrase,
        isPlaying: true,
        isUsingSpeech: true,
        currentTime: 0,
        duration: 0,
        errorMessage: null,
      }));

      utterance.onend = () => {
        if (loopSingleRef.current && currentPhraseRef.current?.id === phrase.id) {
          speakCantoneseFallback(phrase, playbackRateRef.current);
          return;
        }
        if (autoAdvanceRef.current && currentPhraseRef.current?.id === phrase.id) {
          advanceToNext();
          return;
        }
        setState((prev) => ({ ...prev, isPlaying: false }));
      };

      utterance.onerror = () => {
        setState((prev) => ({
          ...prev,
          isPlaying: false,
          errorMessage: null,
        }));
      };

      window.speechSynthesis.speak(utterance);
    },
    [advanceToNext, stopSpeech],
  );

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const handleTimeUpdate = () => {
      setState((prev) => ({
        ...prev,
        currentTime: audio.currentTime,
        duration: Number.isFinite(audio.duration) ? audio.duration : prev.duration,
      }));
    };

    const handleLoadedMetadata = () => {
      setState((prev) => ({
        ...prev,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      }));
    };

    const handleEnded = () => {
      if (loopSingleRef.current) {
        audio.currentTime = 0;
        audio.play().catch(() => {
          setState((prev) => ({ ...prev, isPlaying: false }));
        });
        return;
      }
      if (autoAdvanceRef.current) {
        advanceToNext();
        return;
      }
      setState((prev) => ({ ...prev, isPlaying: false, currentTime: prev.duration }));
    };

    const handleError = () => {
      const active = currentPhraseRef.current;
      if (active) {
        speakCantoneseFallback(active, playbackRateRef.current);
      } else {
        setState((prev) => ({
          ...prev,
          isPlaying: false,
          errorMessage: '录音加载失败，请重试。',
        }));
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      stopSpeech();
    };
  }, [advanceToNext, speakCantoneseFallback, stopSpeech]);

  const playPhrase = useCallback(
    (phrase: Phrase, overrideRate?: number) => {
      const rate = overrideRate ?? playbackRateRef.current;
      const audio = audioRef.current;
      stopSpeech();

      if (phrase.hasAudio && phrase.audioUrl && audio) {
        currentPhraseRef.current = phrase;
        audio.pause();
        audio.src = phrase.audioUrl;
        audio.playbackRate = rate;
        audio.currentTime = 0;

        setState((prev) => ({
          ...prev,
          currentPhrase: phrase,
          isPlaying: true,
          isUsingSpeech: false,
          currentTime: 0,
          duration: 0,
          errorMessage: null,
        }));

        audio.play().catch(() => {
          setState((prev) => ({
            ...prev,
            isPlaying: false,
          }));
        });
      } else {
        if (audio) {
          audio.pause();
          audio.removeAttribute('src');
        }
        speakCantoneseFallback(phrase, rate);
      }
    },
    [speakCantoneseFallback, stopSpeech],
  );

  useEffect(() => {
    playPhraseRef.current = playPhrase;
  }, [playPhrase]);

  const togglePlayPause = useCallback(
    (phrase?: Phrase) => {
      const target = phrase ?? currentPhraseRef.current ?? playlistRef.current[0];
      if (!target) return;

      if (currentPhraseRef.current?.id === target.id && state.isPlaying) {
        if (state.isUsingSpeech) {
          stopSpeech();
        } else {
          audioRef.current?.pause();
        }
        setState((prev) => ({ ...prev, isPlaying: false }));
        return;
      }

      if (
        currentPhraseRef.current?.id === target.id &&
        !state.isPlaying &&
        !state.isUsingSpeech &&
        audioRef.current?.src
      ) {
        if (audioRef.current.ended) {
          audioRef.current.currentTime = 0;
        }
        audioRef.current.playbackRate = playbackRateRef.current;
        audioRef.current
          .play()
          .then(() => {
            setState((prev) => ({ ...prev, isPlaying: true }));
          })
          .catch(() => {
            setState((prev) => ({ ...prev, isPlaying: false }));
          });
        return;
      }

      playPhrase(target);
    },
    [playPhrase, state.isPlaying, state.isUsingSpeech, stopSpeech],
  );

  const playNext = useCallback(() => {
    const list = playlistRef.current;
    if (list.length === 0) return;
    const active = currentPhraseRef.current;
    const idx = active ? list.findIndex((p) => p.id === active.id) : -1;
    const nextIdx = idx >= 0 ? (idx + 1) % list.length : 0;
    playPhrase(list[nextIdx]);
  }, [playPhrase]);

  const playPrev = useCallback(() => {
    const list = playlistRef.current;
    if (list.length === 0) return;
    const active = currentPhraseRef.current;
    const idx = active ? list.findIndex((p) => p.id === active.id) : 0;
    const prevIdx = idx > 0 ? idx - 1 : list.length - 1;
    playPhrase(list[prevIdx]);
  }, [playPhrase]);

  const seekTo = useCallback((seconds: number) => {
    if (audioRef.current && Number.isFinite(seconds)) {
      audioRef.current.currentTime = seconds;
      setState((prev) => ({ ...prev, currentTime: seconds }));
    }
  }, []);

  const toggleLoopSingle = useCallback(() => {
    setState((prev) => {
      const next = !prev.loopSingle;
      loopSingleRef.current = next;
      return { ...prev, loopSingle: next };
    });
  }, []);

  const toggleAutoAdvance = useCallback(() => {
    setState((prev) => {
      const next = !prev.autoAdvance;
      autoAdvanceRef.current = next;
      return { ...prev, autoAdvance: next };
    });
  }, []);

  const startContinuousPlay = useCallback(() => {
    if (state.isPlaying && autoAdvanceRef.current) {
      if (state.isUsingSpeech) {
        stopSpeech();
      } else {
        audioRef.current?.pause();
      }
      setState((prev) => ({ ...prev, isPlaying: false }));
      return;
    }

    autoAdvanceRef.current = true;
    loopSingleRef.current = false;
    setState((prev) => ({ ...prev, autoAdvance: true, loopSingle: false }));

    const list = playlistRef.current;
    const target =
      (currentPhraseRef.current && list.some((p) => p.id === currentPhraseRef.current?.id)
        ? currentPhraseRef.current
        : list.find((p) => p.hasAudio) ?? list[0]) ?? null;

    if (target) {
      playPhrase(target);
    }
  }, [playPhrase, state.isPlaying, state.isUsingSpeech, stopSpeech]);

  return {
    audioState: state,
    playPhrase,
    togglePlayPause,
    playNext,
    playPrev,
    seekTo,
    toggleLoopSingle,
    toggleAutoAdvance,
    startContinuousPlay,
  };
}
