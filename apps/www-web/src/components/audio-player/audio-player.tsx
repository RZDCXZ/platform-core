"use client";

import {
  Alignment,
  Fit,
  Layout,
  useRive,
  useStateMachineInput,
} from "@rive-app/react-canvas";
import { useEffect } from "react";
import { useAudioPlayer } from "react-use-audio-player";

interface Props {
  audioUrl: string;
  className?: string;
}

const RIVE_FILE = "/assets/audio-play.riv"; // 确保路径正确，比如放在 public 目录下
const STATE_MACHINE = "State Machine 1";
const BOOLEAN_INPUT = "play";

function AudioPlayer({ audioUrl, className }: Props) {
  const { play, pause } = useAudioPlayer(audioUrl, {
    autoplay: false,
  });

  const { rive, RiveComponent } = useRive({
    src: RIVE_FILE,
    stateMachines: STATE_MACHINE,
    autoplay: true, // 启动状态机（不是动画播放）
    layout: new Layout({
      fit: Fit.FitWidth,
      alignment: Alignment.Center,
    }),
  });

  // 获取 play Boolean 输入
  const playInput = useStateMachineInput(rive, STATE_MACHINE, BOOLEAN_INPUT);

  const toggle = () => {
    if (playInput) {
      if (playInput.value) {
        pause();
      } else {
        play();
      }
      playInput.value = !playInput.value;
    }
  };

  useEffect(() => {
    if (playInput) {
      playInput.value = false;
    }
  }, [playInput]);

  return (
    <RiveComponent className={`h-10 w-10 ${className}`} onClick={toggle} />
  );
}

export default AudioPlayer;
