"use client";

import { useEffect, useState } from "react";

import Image from "next/image";

import styles from "./story.module.css";

interface ComponentProps {
  shouldAnimate: boolean;
  size: number;
  stroke?: number;
}

export function WaveButton({
  shouldAnimate,
  size,
  stroke = 2,
}: ComponentProps) {
  const [isAnimated, setIsAnimated] = useState(false);
  useEffect(() => {
    if (shouldAnimate) {
      setIsAnimated(true);
    } else {
      setIsAnimated(false);
    }
  }, [shouldAnimate]);
  return (
    <div className="flex items-center justify-center relative ">
      <div
        className="flex justify-center items-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        <div
          className={isAnimated ? styles.grow : ""}
          style={{ borderWidth: stroke, borderColor: "#2cade4" }}
        />
      </div>
      <div
        className="flex justify-center items-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        <div
          className={isAnimated ? styles.grow : ""}
          style={{
            animationDelay: "300ms",
            borderWidth: stroke,
            borderColor: "#2cade4",
          }}
        />
      </div>
      <div
        className="flex justify-center items-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        <div
          className={isAnimated ? styles.grow : ""}
          style={{
            animationDelay: "600ms",
            borderWidth: stroke,
            borderColor: "#2cade4",
          }}
        />
      </div>
      <div
        className="flex justify-center items-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        <div
          className={isAnimated ? styles.grow : ""}
          style={{
            animationDelay: "900ms",
            borderWidth: stroke,
            borderColor: "#2cade4",
          }}
        />
      </div>
      <div
        className=" flex justify-center items-center"
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        <div
          className={`rounded-full bg-[#2CADE4] w-full h-full flex justify-center items-center ${isAnimated ? styles.tap : ""}`}
        >
          <Image
            alt="little"
            height={(size * 12) / 25}
            src="/assets/little-button.svg"
            width={(size * 12) / 25}
          />
        </div>
      </div>
    </div>
  );
}

export function ContextGrid({
  className,
  context,
  isMoving,
}: {
  className: string;
  context: string;
  isMoving: boolean;
}) {
  const [displayedText, setDisplayedText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!isMoving) {
      setDisplayedText("");
      setCurrentIndex(0);
    }
    const interval = setInterval(() => {
      if (currentIndex < context.length && isMoving) {
        setDisplayedText((prevText) => prevText + context[currentIndex]);
        setCurrentIndex((prevIndex) => prevIndex + 1);
      } else {
        clearInterval(interval);
      }
    }, 50);

    return () => {
      clearInterval(interval);
    };
  }, [context, currentIndex, isMoving]);

  return <pre className={className}>{displayedText}</pre>;
}
