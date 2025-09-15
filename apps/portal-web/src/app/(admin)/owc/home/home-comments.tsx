"use client";

import { HomeComment } from "@/features/website-content";

import { AppendCard, CommentsCard } from "./home-comment-card";
import { HomeEditCommentDialog } from "./home-comment-edit-dialog";
import { SortList } from "./sort-list";
import { useHome } from "./use-home";

export default function HomeComments() {
  const {
    form: { watch, setValue },
  } = useHome();

  const comments = watch("comments");
  const handleReorderComments = (newComments: HomeComment[]) => {
    setValue("comments", newComments, { shouldDirty: true });
  };
  return (
    <>
      <div className="flex flex-wrap items-center justify-start gap-3">
        <AppendCard />
        <SortList
          items={comments || []}
          onItemsChange={handleReorderComments}
          renderItem={(comment, index) => (
            <CommentsCard key={index} comment={comment} index={index} />
          )}
          dragId="home-comments"
        />
      </div>
      <HomeEditCommentDialog />
    </>
  );
}
