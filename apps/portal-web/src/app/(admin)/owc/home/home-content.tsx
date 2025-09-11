"use client";

import {
  OWCContent,
  OWCContentType,
} from "@/app/(admin)/owc/components/owc-content";

import HomeSceneAssets from "./home-scene-assets";
import { useHome } from "./use-home";

function BannerConfig() {
  const { language } = useHome();
  return <span>banner-语言: {language}</span>;
}

function CommentsConfig() {
  const { language } = useHome();
  return <span>用户评价-语言: {language}</span>;
}

const content: OWCContentType[] = [
  { key: "banner", title: "banner", children: <BannerConfig /> },
  { key: "assets", title: "使用场景素材", children: <HomeSceneAssets /> },
  { key: "comments", title: "用户评价", children: <CommentsConfig /> },
];

export function HomeContent() {
  return <OWCContent content={content} />;
}
