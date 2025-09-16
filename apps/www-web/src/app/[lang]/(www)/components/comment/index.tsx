"use client";

import { HomeCommentWithWeb } from "./comment-desktop";
import { HomeCommentWithMobile } from "./comment-mobile";

import type { HomeComment } from "src/features/pms";

export function Comment({
  comments,
}: {
  comments?: HomeComment[];
}) {
  return (
    <>
      <HomeCommentWithWeb comments={comments} />
      <HomeCommentWithMobile comments={comments} />
    </>
  );
}

export { HomeCommentWithWeb } from "./comment-desktop";
export { HomeCommentWithMobile } from "./comment-mobile";
