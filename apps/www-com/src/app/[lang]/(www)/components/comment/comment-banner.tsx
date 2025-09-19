import { HomeComment } from "src/features/home";
import { HomeCommentDesktop } from "./comment-desktop";
import { HomeCommentMobile } from "./comment-mobile";

interface HomeCommentBannerProps {
  comments?: HomeComment[];
}

export function HomeCommentBanner({ comments }: HomeCommentBannerProps) {
  return (
    <>
      <HomeCommentDesktop comments={comments} />
      <HomeCommentMobile comments={comments} />
    </>
  );
}
