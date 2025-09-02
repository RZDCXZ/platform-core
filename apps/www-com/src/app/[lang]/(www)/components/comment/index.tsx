"use client";

import { HomeCommentWithWeb } from "./comment-desktop";
import { HomeCommentWithMobile } from "./comment-mobile";

import type { HomeComment } from "src/features/pms";

export function Comment({
  lang,
  comments,
}: {
  lang: string;
  comments?: HomeComment[];
}) {
  return (
    <>
      <HomeCommentWithWeb lang={lang} comments={comments} />
      <HomeCommentWithMobile lang={lang} comments={comments} />
    </>
  );
}

export { HomeCommentWithWeb } from "./comment-desktop";
export { HomeCommentWithMobile } from "./comment-mobile";

