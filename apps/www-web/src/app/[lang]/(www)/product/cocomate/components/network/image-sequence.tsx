"use client";

import { gsap } from "gsap";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "src/lib/utils";

type Props = {
  className?: string;
  /** Direct URLs take precedence over pathPattern */
  urls?: string[];
  /** Template like "/assets/seq/{index}.png" */
  pathPattern?: string;
  frameCount?: number; // used only with pathPattern
  startIndex?: number; // default 1
  padDigits?: number; // default 4
  fps?: number; // default 30
  clear?: boolean; // default true
  /** How to fit image into canvas area */
  fit?: "fill" | "contain" | "cover"; // default contain
};

export type ImageSequenceHandle = {
  play: () => void;
  pause: () => void;
  reset: () => void;
  seek: (frame: number) => void;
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
    const [images, setImages] = useState<HTMLImageElement[]>([]);
    const tweenRef = useRef<gsap.core.Tween | null>(null);
    const playheadRef = useRef({ frame: 0 });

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

    useEffect(() => {
      if (!urls.length) return;
      const imgs = urls.map((u, idx) => {
        const img = new Image();
        img.src = u;
        if (idx === 0) {
          img.onload = () => {
            // draw first frame once loaded
            const c = canvasRef.current;
            const ctx = c?.getContext("2d");
            if (!c || !ctx) return;
            const cssW = c.clientWidth || c.width;
            const cssH = c.clientHeight || c.height;
            if (clear) ctx.clearRect(0, 0, cssW, cssH);
            ctx.drawImage(img, 0, 0, cssW, cssH);
          };
        }
        return img;
      });
      setImages(imgs);
      return () => {
        // no special cleanup
      };
    }, [urls, clear]);

    // Size canvas to container and devicePixelRatio for crisp rendering
    // Important: redraw current frame after resize, since resizing clears the canvas.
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
        // Redraw the current frame to avoid the overlay disappearing after resize
        const i = Math.round(playheadRef.current.frame);
        draw(i);
      };
      resize();
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
      // eslint-disable-next-line react-hooks/exhaustive-deps -- intended
    }, [images, fit, clear]);

    const draw = (index: number) => {
      const c = canvasRef.current;
      if (!c) return;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      const img = images[index];
      if (!img) return;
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
    };

    const killTween = () => {
      if (tweenRef.current) tweenRef.current.kill();
      tweenRef.current = null;
    };

    useImperativeHandle(ref, () => ({
      play() {
        killTween();
        playheadRef.current.frame = 0;
        tweenRef.current = gsap.to(playheadRef.current, {
          frame: Math.max(0, images.length - 1),
          ease: "none",
          duration: (images.length || 1) / (fps || 30),
          onUpdate: () => {
            const i = Math.round(playheadRef.current.frame);
            draw(i);
          },
        });
      },
      pause() {
        if (tweenRef.current && tweenRef.current.pause)
          tweenRef.current.pause();
      },
      reset() {
        killTween();
        playheadRef.current.frame = 0;
        draw(0);
      },
      seek(frame: number) {
        playheadRef.current.frame = Math.max(
          0,
          Math.min(images.length - 1, frame),
        );
        draw(Math.round(playheadRef.current.frame));
      },
    }));

    return (
      <canvas ref={canvasRef} className={cn("h-full w-full", className)} />
    );
  },
);

ImageSequence.displayName = "ImageSequence";
