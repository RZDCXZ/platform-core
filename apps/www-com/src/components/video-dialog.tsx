"use client";

import { Dialog, Transition } from "@headlessui/react";
import { PlayIcon, PauseIcon } from "@heroicons/react/24/solid";
import Image from "next/image";
import { Fragment, useState, useRef, useEffect } from "react";
import { useSubscribe } from "src/contexts";

interface ComponentProps {
  url: string;
  children: React.ReactNode;
}

export function VideoDialog({ url, children }: ComponentProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideControlsTimer = useRef<NodeJS.Timeout | null>(null);
  const { isPrompt, setIsPrompt } = useSubscribe();
  const previousIsPrompt = useRef<boolean>(false);

  const [useVideoControls, _setUseVideoControls] = useState(false);

  function closeModal() {
    setIsOpen(false);
    setShowControls(false);
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  }

  // 显示控制按钮并设置自动隐藏
  const showControlsTemporarily = () => {
    setShowControls(true);

    // 清除之前的定时器
    if (hideControlsTimer.current) {
      clearTimeout(hideControlsTimer.current);
      hideControlsTimer.current = null;
    }

    // 3秒后隐藏控制按钮
    hideControlsTimer.current = setTimeout(() => {
      setShowControls(false);
    }, 3000);
  };

  // 播放/暂停切换
  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  };

  // 处理视频加载完成后自动播放
  const handleVideoCanPlay = () => {
    if (videoRef.current && isOpen) {
      videoRef.current.play().catch(() => {
        // 自动播放失败时显示控制按钮
        !useVideoControls && showControlsTemporarily();
      });
    }
  };

  // 监听视频播放状态
  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  // 清理定时器
  useEffect(() => {
    return () => {
      if (hideControlsTimer.current) {
        clearTimeout(hideControlsTimer.current);
      }
    };
  }, []);

  // 视频弹窗打开时阻止订阅弹窗，关闭时恢复
  useEffect(() => {
    if (isOpen) {
      // 保存当前的 isPrompt 值
      previousIsPrompt.current = isPrompt;
      // 设置为 true 阻止订阅弹窗
      setIsPrompt(true);
    } else {
      // 视频弹窗关闭时，恢复之前的 isPrompt 值
      setIsPrompt(previousIsPrompt.current);
    }
  }, [isOpen, isPrompt, setIsPrompt]);

  return (
    <>
      <button
        className="cursor-pointer"
        onClick={() => {
          setIsOpen(true);
        }}
      >
        {children}
      </button>

      <Transition appear as={Fragment as any} show={isOpen}>
        <Dialog
          as="div"
          className="relative z-10"
          onClose={() => setShowControls(false)}
        >
          <Transition.Child
            as={Fragment as any}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/25" onClick={closeModal} />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment as any}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className=" relative flex  bg-black transition-all  max-h-[80vh] max-w-[80vw] overflow-hidden ">
                  <div
                    className="absolute right-[4px] top-[4px] z-30 flex cursor-pointer justify-end"
                    onClick={closeModal}
                  >
                    <Image
                      alt="close"
                      height={24}
                      src="/assets/close-white.svg"
                      width={24}
                    />
                  </div>
                  {url && (
                    <div
                      className="relative w-full h-full"
                      onClick={
                        !useVideoControls ? showControlsTemporarily : undefined
                      }
                    >
                      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- caption is not needed */}
                      <video
                        ref={videoRef}
                        src={url}
                        autoPlay
                        preload="auto"
                        playsInline
                        controls={useVideoControls}
                        webkit-playsinline="true"
                        x5-playsinline="true"
                        x5-video-player-type="h5"
                        x5-video-player-fullscreen="true"
                        onCanPlay={handleVideoCanPlay}
                        onPlay={handlePlay}
                        onPause={handlePause}
                        className="w-full h-full object-contain"
                      />

                      {!useVideoControls && (
                        <div
                          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                            showControls
                              ? "opacity-100"
                              : "pointer-events-none opacity-0"
                          }`}
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePlayPause();
                            }}
                            className="rounded-full bg-black/50 p-4 transition-colors hover:bg-black/70 focus:outline-none"
                          >
                            {isPlaying ? (
                              <PauseIcon className="h-12 w-12 text-white" />
                            ) : (
                              <PlayIcon className="h-12 w-12 text-white" />
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
}
