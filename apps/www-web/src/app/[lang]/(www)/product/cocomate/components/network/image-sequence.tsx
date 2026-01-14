"use client";

import { gsap } from "gsap";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "src/lib/utils";

type Props = {
  className?: string;
  urls?: string[];
  pathPattern?: string;
  frameCount?: number;
  startIndex?: number;
  padDigits?: number;
  fps?: number;
  clear?: boolean;
  fit?: "fill" | "contain" | "cover";
};

export type ImageSequenceHandle = {
  play: () => void;
  pause: () => void;
  reset: () => void;
  seek: (frame: number) => void;
  isReady: () => boolean;
};

export const ImageSequence = forwardRef<ImageSequenceHandle, Props>(
  (
    {
      className,
      urls: inputUrls,
      pathPattern,
      frameCount = 32,
      startIndex = 1,
      padDigits = 4,
      fps = 30,
      clear = true,
      fit = "contain",
    },
    ref,
  ) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const imagesRef = useRef<HTMLImageElement[]>([]);
    const [firstFrameLoaded, setFirstFrameLoaded] = useState(false);
    const [allFramesLoaded, setAllFramesLoaded] = useState(false);
    const tweenRef = useRef<gsap.core.Tween | null>(null);
    const playheadRef = useRef({ frame: 0 });
    const pendingPlayRef = useRef(false);

    const urls = useMemo(() => {
      if (inputUrls && inputUrls.length) return inputUrls;
      if (!pathPattern) return [] as string[];
      return Array.from({ length: frameCount }, (_, i) =>
        pathPattern.replace(
          "{index}",
          String(startIndex + i).padStart(padDigits, "0"),
        ),
      );
    }, [inputUrls, pathPattern, frameCount, startIndex, padDigits]);

    const drawImage = useCallback(
      (img: HTMLImageElement) => {
        const c = canvasRef.current;
        if (!c) return;
        const ctx = c.getContext("2d");
        if (!ctx) return;
        if (!img.complete || img.naturalWidth === 0) return;

        const cssW = c.clientWidth || c.width;
        const cssH = c.clientHeight || c.height;
        if (clear) ctx.clearRect(0, 0, cssW, cssH);

        const iw = img.naturalWidth;
        const ih = img.naturalHeight;

        if (fit === "fill") {
          ctx.drawImage(img, 0, 0, cssW, cssH);
        } else {
          const scale =
            fit === "contain"
              ? Math.min(cssW / iw, cssH / ih)
              : Math.max(cssW / iw, cssH / ih);
          const dw = iw * scale;
          const dh = ih * scale;
          const dx = Math.round((cssW - dw) / 2);
          const dy = Math.round((cssH - dh) / 2);
          ctx.drawImage(img, dx, dy, dw, dh);
        }
      },
      [clear, fit],
    );

    const draw = useCallback(
      (index: number) => {
        const img = imagesRef.current[index];
        if (img) drawImage(img);
      },
      [drawImage],
    );

    const startAnimation = useCallback(() => {
      const killTween = () => {
        if (tweenRef.current) tweenRef.current.kill();
        tweenRef.current = null;
      };

      killTween();
      playheadRef.current.frame = 0;
      tweenRef.current = gsap.to(playheadRef.current, {
        frame: Math.max(0, imagesRef.current.length - 1),
        ease: "none",
        duration: (imagesRef.current.length || 1) / (fps || 30),
        onUpdate: () => {
          const i = Math.round(playheadRef.current.frame);
          draw(i);
        },
      });
    }, [draw, fps]);

    useEffect(() => {
      if (!urls.length) return;

      setFirstFrameLoaded(false);
      setAllFramesLoaded(false);
      pendingPlayRef.current = false;

      let loadedCount = 0;
      const totalCount = urls.length;

      const imgs = urls.map((u, idx) => {
        const img = new Image();

        img.onload = () => {
          loadedCount++;

          if (idx === 0) {
            drawImage(img);
            setFirstFrameLoaded(true);
          }

          if (loadedCount === totalCount) {
            setAllFramesLoaded(true);
            if (pendingPlayRef.current) {
              pendingPlayRef.current = false;
              startAnimation();
            }
          }
        };

        img.src = u;
        return img;
      });

      imagesRef.current = imgs;
    }, [urls, drawImage, startAnimation]);

    useEffect(() => {
      const c = canvasRef.current;
      if (!c) return;

      const resize = () => {
        const rect = c.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        c.width = Math.max(1, Math.round(rect.width * dpr));
        c.height = Math.max(1, Math.round(rect.height * dpr));
        const ctx = c.getContext("2d");
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const i = Math.round(playheadRef.current.frame);
        draw(i);
      };

      resize();
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }, [firstFrameLoaded, fit, clear, draw]);

    const killTween = () => {
      if (tweenRef.current) tweenRef.current.kill();
      tweenRef.current = null;
    };

    useImperativeHandle(ref, () => ({
      play() {
        if (allFramesLoaded) {
          startAnimation();
        } else {
          pendingPlayRef.current = true;
        }
      },
      pause() {
        pendingPlayRef.current = false;
        if (tweenRef.current && tweenRef.current.pause)
          tweenRef.current.pause();
      },
      reset() {
        pendingPlayRef.current = false;
        killTween();
        playheadRef.current.frame = 0;
        draw(0);
      },
      seek(frame: number) {
        playheadRef.current.frame = Math.max(
          0,
          Math.min(imagesRef.current.length - 1, frame),
        );
        draw(Math.round(playheadRef.current.frame));
      },
      isReady() {
        return allFramesLoaded;
      },
    }));

    return (
      <canvas ref={canvasRef} className={cn("h-full w-full", className)} />
    );
  },
);

ImageSequence.displayName = "ImageSequence";
