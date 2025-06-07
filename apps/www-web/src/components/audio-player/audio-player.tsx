"use client";

import {
  Alignment,
  Fit,
  Layout,
  useRive,
  useStateMachineInput,
} from "@rive-app/react-canvas";
import { useAudioPlayer } from "react-use-audio-player";

interface Props {
  audioUrl: string;
  className?: string;
}

const RIVE_FILE = "/assets/stop-play.riv"; // 确保路径正确，比如放在 public 目录下
const STATE_MACHINE = "State Machine 1";
const BOOLEAN_INPUT = "play";

function AudioPlayer({ audioUrl, className }: Props) {
  const { play, pause } = useAudioPlayer(audioUrl, {
    autoplay: false,
  });

  const { rive, RiveComponent } = useRive(
    {
      src: RIVE_FILE,
      stateMachines: STATE_MACHINE,
      autoplay: true, // 启动状态机（不是动画播放）
      layout: new Layout({
        fit: Fit.FitWidth,
        alignment: Alignment.TopCenter,
      }),
    },
    // {
    //   shouldResizeCanvasToContainer: true,
    //   fitCanvasToArtboardHeight: true,
    //   useDevicePixelRatio: true,
    //   customDevicePixelRatio: 1,
    //   useOffscreenRenderer: false,
    //   shouldUseIntersectionObserver: true,
    // },
  );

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

  return (
    <div
      className={`h-10 w-full bg-transparent [&>div>canvas]:h-full [&>div>canvas]:w-full [&>div>canvas]:bg-transparent ${className}`}
      onClick={toggle}
    >
      <RiveComponent />
    </div>
  );
}

export default AudioPlayer;
