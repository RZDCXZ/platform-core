"use client";

import { useEffect } from "react";

import {
  OWCContent,
  OWCContentType,
} from "@/app/(admin)/owc/components/owc-content";

import HomeBanner from "./home-banner";
import HomeComments from "./home-comments";
import HomeSceneAssets from "./home-scene-assets";
import { useHome } from "./use-home";

export function HomeContent() {
  const { selectedContent, setSelectedContent } = useHome();

  const content: OWCContentType[] = [
    { key: "banner", title: "banner", children: <HomeBanner /> },
    { key: "assets", title: "使用场景素材", children: <HomeSceneAssets /> },
    { key: "comments", title: "用户评价", children: <HomeComments /> },
  ];

  // 初始化时设置第一个完整对象
  useEffect(() => {
    if (selectedContent && !selectedContent.children) {
      setSelectedContent(content[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intended
  }, []);

  return (
    <OWCContent
      content={content}
      selected={selectedContent}
      onSelectedChange={setSelectedContent}
    />
  );
}
