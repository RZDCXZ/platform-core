"use client";

import {
  OWCContent,
  OWCContentType,
} from "@/app/(admin)/owc/components/owc-content";

import { BubblePalVideo } from "./bubblepal-video";

export function BubblePalContent() {
  const content: OWCContentType[] = [
    { key: "video", title: "弹窗播放视频", children: <BubblePalVideo /> },
  ];

  return <OWCContent content={content} />;
}
