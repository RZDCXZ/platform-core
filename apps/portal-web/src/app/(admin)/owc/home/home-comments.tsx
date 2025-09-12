"use client";

import { AppendCard, CommentsCard } from "./home-comment-card";
import { HomeEditCommentDialog } from "./home-comment-edit-dialog";
import { useHome } from "./use-home";

export default function HomeComments() {
  const {
    form: { watch },
  } = useHome();

  const comments = watch("comments");

  return (
    <>
      <div className="flex flex-wrap items-center justify-start gap-3">
        <AppendCard />
        {comments?.map((comment, index) => (
          <CommentsCard key={index} comment={comment} index={index} />
        ))}
      </div>
      <HomeEditCommentDialog />
    </>
  );
}
