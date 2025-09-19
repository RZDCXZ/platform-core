"use client";

import {
  OWCContent,
  OWCContentType,
} from "@/app/(admin)/owc/components/owc-content";

import { ApplicationDownload } from "./application-download";
import { ApplicationImages } from "./application-images";

export function ApplicationContent() {
  const content: OWCContentType[] = [
    { key: "download", title: "下载地址", children: <ApplicationDownload /> },
    { key: "images", title: "图片素材", children: <ApplicationImages /> },
  ];

  return <OWCContent content={content} />;
}
