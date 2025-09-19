"use client";

import {
  OWCContent,
  OWCContentType,
} from "@/app/(admin)/owc/components/owc-content";

import { AboutUsImages } from "./about-us-images";

export function AboutUsContent() {
  const content: OWCContentType[] = [
    { key: "images", title: "图片素材", children: <AboutUsImages /> },
  ];

  return <OWCContent content={content} />;
}
