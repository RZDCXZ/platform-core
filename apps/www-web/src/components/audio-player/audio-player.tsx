"use client";

import { PlayIcon, PauseIcon } from "@heroicons/react/24/solid";
import {
  Alignment,
  Fit,
  Layout,
  useRive,
  useStateMachineInput,
} from "@rive-app/react-canvas";
import { useEffect, useState } from "react";
import { useAudioPlayer } from "react-use-audio-player";
import { cn } from "src/lib/utils";

interface Props {
  audioUrl: string;
  className?: string;
  autoPlay?: boolean;
}

const RIVE_FILE = "/assets/audio-play.riv"; // 确保路径正确，比如放在 public 目录下
const STATE_MACHINE = "State Machine 1";
const BOOLEAN_INPUT = "play";

function AudioPlayer({ audioUrl, className, autoPlay = false }: Props) {
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [riveError, setRiveError] = useState(false);
  const [riveReady, setRiveReady] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);
  const [shouldAutoPlay, setShouldAutoPlay] = useState(false);

  const { play, pause, isPlaying, isReady } = useAudioPlayer(audioUrl, {
    autoplay: autoPlay,
    html5: true,
  });

  const { rive, RiveComponent } = useRive({
    src: RIVE_FILE,
    stateMachines: STATE_MACHINE,
    autoplay: true, // 启动状态机（不是动画播放）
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

  // 初始化AudioContext (iOS Safari需要用户手势触发)
  const initAudioContext = async () => {
    if (!audioContext) {
      try {
        const ctx = new AudioContext();
        if (ctx.state === "suspended") {
          await ctx.resume();
        }
        setAudioContext(ctx);
      } catch (err) {
        console.warn("AudioContext initialization failed:", err);
      }
    }
  };

  const toggle = async () => {
    try {
      // 标记用户已交互
      setUserInteracted(true);

      // 确保AudioContext已激活 (iOS Safari要求)
      await initAudioContext();

      if (isPlaying) {
        pause();
      } else {
        // 如果音频还没准备好，标记应该自动播放
        if (!isReady) {
          setShouldAutoPlay(true);
        } else {
          play();
        }
      }
    } catch (err) {
      console.error("Audio playback failed:", err);
    }
  };

  // 播放状态变化时同步Rive动画
  useEffect(() => {
    if (playInput) {
      playInput.value = isPlaying;
    }
  }, [isPlaying, playInput]);

  // 当音频准备就绪且应该自动播放时自动播放
  useEffect(() => {
    if (isReady && shouldAutoPlay && !isPlaying) {
      setShouldAutoPlay(false);
      play();
    }
  }, [isReady, shouldAutoPlay, isPlaying, play]);

  // 显示加载状态：Rive未加载完成 或 (音频加载中且用户已交互)
  const showLoading =
    (!riveReady && !riveError) || (!isReady && userInteracted);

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
