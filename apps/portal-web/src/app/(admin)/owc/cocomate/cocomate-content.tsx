"use client";

import {
  OWCContent,
  OWCContentType,
} from "@/app/(admin)/owc/components/owc-content";

import { CocomateVideo } from "./cocomate-video";

export function CocomateContent() {
  const content: OWCContentType[] = [
    { key: "video", title: "弹窗播放视频", children: <CocomateVideo /> },
  ];

  return <OWCContent content={content} />;
}
