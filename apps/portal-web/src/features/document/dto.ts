import type { MarkdownContent } from "./type";
import type { MarkdownContent as BaseMarkdownContent } from "@haivivi/pms-sdk-ts-fetch";

export function toMarkdownContent(
  markdownContent: BaseMarkdownContent,
): MarkdownContent {
  return {
    id: markdownContent.id,
    createAt: markdownContent.createAt,
    updateAt: markdownContent.updateAt,
    createBy: markdownContent.createBy,
    updateBy: markdownContent.updateBy,
    name: markdownContent.name,
    content: markdownContent.content,
  };
}
