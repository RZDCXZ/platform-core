"use client";

import {
  OWCContent,
  OWCContentType,
} from "@/app/(admin)/owc/components/owc-content";

import { useBubblePal } from "./use-bubblepal";

function BubblePalVideo() {
  const { language } = useBubblePal();
  return <span>弹窗播放视频-语言: {language}</span>;
}

const content: OWCContentType[] = [
  { key: "video", title: "弹窗播放视频", children: <BubblePalVideo /> },
];

export function BubblePalContent() {
  return <OWCContent content={content} />;
}
