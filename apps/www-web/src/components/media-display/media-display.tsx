"use client";

import { type MediaAssets } from "@haivivi/pal-sdk-ts-fetch";
import Rive from "@rive-app/react-canvas";
import Image from "next/image";
import React from "react";

interface Props {
  assets: MediaAssets;
  className?: string;
}

function MediaDisplay({ assets, className }: Props) {
  const { riv, mp4, gif, image } = assets;

  if (riv?.url) {
    return (
      <div className={`h-full w-full ${className}`}>
        <Rive src={riv.url} />
      </div>
    );
  }

  if (mp4?.url) {
    return (
      <video
        src={mp4.url}
        className={`h-full w-full ${className}`}
        autoPlay
        loop
        muted
        playsInline
      />
    );
  }

  if (gif?.url) {
    return (
      <Image
        fill
        src={gif.url}
        alt="gif"
        className={`h-full w-full object-contain ${className}`}
      />
    );
  }

  if (image?.url) {
    return (
      <Image
        fill
        src={image.url}
        alt="image"
        className={`h-full w-full object-contain ${className}`}
      />
    );
  }

  return null;
}

export default MediaDisplay;
