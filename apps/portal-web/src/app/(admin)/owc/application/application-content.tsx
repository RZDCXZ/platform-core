"use client";

import {
  OWCContent,
  OWCContentType,
} from "@/app/(admin)/owc/components/owc-content";

import { ApplicationDownload } from "./application-download";

export function ApplicationContent() {
  const content: OWCContentType[] = [
    { key: "download", title: "下载地址", children: <ApplicationDownload /> },
  ];

  return <OWCContent content={content} />;
}
