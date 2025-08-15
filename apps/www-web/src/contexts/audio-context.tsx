"use client";

import {
  createContext,
  useContext,
  useRef,
  useCallback,
  ReactNode,
} from "react";

interface AudioContextType {
  // 全局暂停功能
  pauseAudio: () => void;

  // 注册/取消注册音频控制器
  registerAudioController: (id: string, controller: AudioController) => void;
  unregisterAudioController: (id: string) => void;
}

interface AudioController {
  pause: () => void;
  isPlaying: () => boolean;
}

const AudioContext = createContext<AudioContextType | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const controllersRef = useRef<Map<string, AudioController>>(new Map());

  const registerAudioController = useCallback(
    (id: string, controller: AudioController) => {
      controllersRef.current.set(id, controller);
    },
    [],
  );

  const unregisterAudioController = useCallback((id: string) => {
    controllersRef.current.delete(id);
  }, []);

  const pauseAudio = useCallback(() => {
    controllersRef.current.forEach((controller) => {
      controller.pause();
    });
  }, []);

  const value: AudioContextType = {
    pauseAudio,
    registerAudioController,
    unregisterAudioController,
  };

  return (
    <AudioContext.Provider value={value}>{children}</AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useAudio must be used within AudioProvider");
  }
  return context;
}
