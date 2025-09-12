"use client";

import {
  OWCContent,
  OWCContentType,
} from "@/app/(admin)/owc/components/owc-content";

import HomeBanner from "./home-banner";
import HomeComments from "./home-comments";
import HomeSceneAssets from "./home-scene-assets";

const content: OWCContentType[] = [
  { key: "banner", title: "banner", children: <HomeBanner /> },
  { key: "assets", title: "使用场景素材", children: <HomeSceneAssets /> },
  { key: "comments", title: "用户评价", children: <HomeComments /> },
];

export function HomeContent() {
  return <OWCContent content={content} />;
}
