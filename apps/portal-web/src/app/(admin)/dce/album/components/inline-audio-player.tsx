"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { useSound } from "use-sound";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SoundInstance {
  playing(): boolean;
  pause(): void;
  stop?(): void;
  on(event: string, handler: () => void): void;
  off(event: string, handler: () => void): void;
}

// 全局音频播放管理器,存储当前正在播放的 sound 实例
let currentPlayingSound: SoundInstance | null = null;

// 导出暂停当前播放音频的函数
export function pauseCurrentAudio() {
  if (currentPlayingSound?.playing()) {
    currentPlayingSound.pause();
  }
  currentPlayingSound = null;
}

interface InlineAudioPlayerProps {
  src: string;
}

export function InlineAudioPlayer({ src }: InlineAudioPlayerProps) {
  const [play, { pause, sound }] = useSound(src, { interrupt: true });
  const [isPlaying, setIsPlaying] = useState(false);

  // 监听 sound 对象的播放状态
  useEffect(() => {
    if (!sound) return;

    const handlePlay = () => {
      // 暂停其他正在播放的音频
      if (currentPlayingSound && currentPlayingSound !== sound) {
        currentPlayingSound.pause();
      }
      currentPlayingSound = sound;
      setIsPlaying(true);
    };

    const handleStop = () => {
      if (currentPlayingSound === sound) currentPlayingSound = null;
      setIsPlaying(false);
    };

    sound.on("play", handlePlay);
    sound.on("pause", handleStop);
    sound.on("stop", handleStop);
    sound.on("end", handleStop);

    return () => {
      sound.off("play", handlePlay);
      sound.off("pause", handleStop);
      sound.off("stop", handleStop);
      sound.off("end", handleStop);
      // 组件卸载时，如果正在播放则暂停
      if (currentPlayingSound === sound) {
        if (sound.playing()) {
          sound.pause();
        }
        currentPlayingSound = null;
      }
    };
  }, [sound]);

  const togglePlay = () => {
    if (sound?.playing()) {
      pause();
    } else {
      // 暂停其他音频
      if (currentPlayingSound && currentPlayingSound !== sound) {
        currentPlayingSound.pause();
      }
      play();
    }
  };

  return (
    <div className="flex items-center justify-center">
      <Tooltip>
        <TooltipTrigger asChild>
          <button onClick={togglePlay}>
            {isPlaying ? (
              <Pause className="size-4" />
            ) : (
              <Play className="size-4" />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent>
          {isPlaying ? "暂停" : "播放"}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

