import { HomeComment } from "src/features/home";
import { HomeCommentWithWeb } from "./comment-desktop";
import { HomeCommentWithMobile } from "./comment-mobile";

export function CommentBanner({ comments }: { comments?: HomeComment[] }) {
  return (
    <>
      <HomeCommentWithWeb comments={comments} />
      <HomeCommentWithMobile comments={comments} />
    </>
  );
}
