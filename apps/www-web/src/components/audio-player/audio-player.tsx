"use client";

import { PlayIcon, PauseIcon } from "@heroicons/react/24/solid";
import {
  Alignment,
  Fit,
  Layout,
  useRive,
  useStateMachineInput,
} from "@rive-app/react-canvas";
import { useEffect, useState, useRef, useCallback } from "react";
import { useAudioPlayer } from "react-use-audio-player";
import { useAudio } from "src/contexts/audio-context";
import { cn } from "src/lib/utils";

interface Props {
  audioUrl: string;
  className?: string;
  autoPlay?: boolean;
}

const RIVE_FILE = "/assets/audio-play.riv";
const STATE_MACHINE = "State Machine 1";
const BOOLEAN_INPUT = "play";

function AudioPlayer({ audioUrl, className, autoPlay = false }: Props) {
  const [riveError, setRiveError] = useState(false);
  const [riveReady, setRiveReady] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);
  const [shouldAutoPlay, setShouldAutoPlay] = useState(false);

  // 检测是否为 Edge 移动浏览器
  const isEdgeMobile = useCallback(() => {
    const ua = navigator.userAgent;
    return /Edg/i.test(ua) && /Mobile|Android|iPhone|iPad/i.test(ua);
  }, []);

  // 原生音频状态
  const [nativeIsPlaying, setNativeIsPlaying] = useState(false);
  const [nativeIsReady, setNativeIsReady] = useState(false);
  const nativeAudioRef = useRef<HTMLAudioElement | null>(null);

  // 使用原生音频还是 useAudioPlayer
  const useNativeAudio = isEdgeMobile();

  const {
    play,
    pause,
    isPlaying: audioPlayerIsPlaying,
    isReady: audioPlayerIsReady,
  } = useAudioPlayer(audioUrl, {
    autoplay: autoPlay && !useNativeAudio,
    html5: true,
  });

  // AudioContext注册
  const { registerAudioController, unregisterAudioController } = useAudio();

  // 初始化原生音频
  useEffect(() => {
    if (useNativeAudio && !nativeAudioRef.current) {
      const audio = new Audio(audioUrl);
      audio.preload = "metadata";

      audio.addEventListener("loadeddata", () => {
        setNativeIsReady(true);
      });

      audio.addEventListener("play", () => {
        setNativeIsPlaying(true);
      });

      audio.addEventListener("pause", () => {
        setNativeIsPlaying(false);
      });

      audio.addEventListener("ended", () => {
        setNativeIsPlaying(false);
      });

      nativeAudioRef.current = audio;

      if (autoPlay) {
        setShouldAutoPlay(true);
      }
    }
  }, [useNativeAudio, audioUrl, autoPlay]);

  // 暂停函数
  const pauseAudio = useCallback(() => {
    if (useNativeAudio) {
      nativeAudioRef.current?.pause();
    } else {
      pause();
    }
  }, [useNativeAudio, pause]);

  // 检查是否正在播放
  const isPlayingNow = useCallback(() => {
    return useNativeAudio ? nativeIsPlaying : audioPlayerIsPlaying;
  }, [useNativeAudio, nativeIsPlaying, audioPlayerIsPlaying]);

  // 注册到AudioContext
  useEffect(() => {
    const controllerId = `audio-player-${Math.random()}`;
    registerAudioController(controllerId, {
      pause: pauseAudio,
      isPlaying: isPlayingNow,
    });

    return () => {
      unregisterAudioController(controllerId);
    };
  }, [
    registerAudioController,
    unregisterAudioController,
    pauseAudio,
    isPlayingNow,
  ]);

  // 播放切换函数
  const toggle = useCallback(async () => {
    try {
      setUserInteracted(true);

      if (useNativeAudio) {
        if (nativeIsPlaying) {
          nativeAudioRef.current?.pause();
        } else {
          if (!nativeIsReady) {
            setShouldAutoPlay(true);
          } else {
            await nativeAudioRef.current?.play();
          }
        }
      } else {
        if (audioPlayerIsPlaying) {
          pause();
        } else {
          if (!audioPlayerIsReady) {
            setShouldAutoPlay(true);
          } else {
            play();
          }
        }
      }
    } catch (err) {
      console.error("Audio playback failed:", err);
    }
  }, [
    useNativeAudio,
    nativeIsPlaying,
    nativeIsReady,
    audioPlayerIsPlaying,
    audioPlayerIsReady,
    play,
    pause,
  ]);

  // 当音频准备就绪且应该自动播放时自动播放
  useEffect(() => {
    if (useNativeAudio) {
      if (nativeIsReady && shouldAutoPlay && !nativeIsPlaying) {
        setShouldAutoPlay(false);
        nativeAudioRef.current?.play();
      }
    } else {
      if (audioPlayerIsReady && shouldAutoPlay && !audioPlayerIsPlaying) {
        setShouldAutoPlay(false);
        play();
      }
    }
  }, [
    nativeIsReady,
    shouldAutoPlay,
    nativeIsPlaying,
    audioPlayerIsReady,
    audioPlayerIsPlaying,
    play,
    useNativeAudio,
  ]);

  // 计算状态
  const isPlaying = useNativeAudio ? nativeIsPlaying : audioPlayerIsPlaying;
  const isReady = useNativeAudio ? nativeIsReady : audioPlayerIsReady;
  const isLoading = !userInteracted ? false : !isReady;

  const { rive, RiveComponent } = useRive({
    src: RIVE_FILE,
    stateMachines: STATE_MACHINE,
    autoplay: true,
    layout: new Layout({
      fit: Fit.FitWidth,
      alignment: Alignment.Center,
    }),
    onLoad: () => {
      setRiveReady(true);
    },
    onLoadError: (error) => {
      console.error("Rive animation failed to load:", error);
      setRiveError(true);
    },
  });

  // 获取 play Boolean 输入
  const playInput = useStateMachineInput(rive, STATE_MACHINE, BOOLEAN_INPUT);

  // 播放状态变化时同步Rive动画
  useEffect(() => {
    if (playInput) {
      playInput.value = isPlaying;
    }
  }, [isPlaying, playInput]);

  // 显示加载状态：Rive未加载完成 或 音频加载中
  const showLoading = (() => {
    if (!riveReady && !riveError) return true;
    return isLoading;
  })();

  // Rive加载失败时的fallback
  if (riveError && !showLoading) {
    return (
      <div
        className={`h-16 w-16 ${className} flex items-center justify-center text-[#50B9FA]`}
        onClick={toggle}
      >
        {isPlaying ? (
          <PauseIcon className="h-8 w-8" />
        ) : (
          <PlayIcon className="h-8 w-8" />
        )}
      </div>
    );
  }

  return (
    <>
      {showLoading ? (
        <div
          className={`h-16 w-16 ${className} flex items-center justify-center text-[#50B9FA]`}
        >
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-current" />
        </div>
      ) : null}
      <RiveComponent
        className={cn("h-16 w-16", className, showLoading && "hidden")}
        onClick={toggle}
      />
    </>
  );
}

export default AudioPlayer;
