import { replaceLink } from "src/lib/md";
import { MarkdownContent } from "./type";

export const toTermsOfServiceMarkdownContent = (
  markdownContent: MarkdownContent,
): MarkdownContent => {
  let content = markdownContent.content;
  content = replaceLink(
    content,
    "legal@haivivi.com",
    "mailto:legal@haivivi.com",
    "legal@haivivi.com",
    true,
    true,
  );
  markdownContent.content = content;
  return markdownContent;
};
