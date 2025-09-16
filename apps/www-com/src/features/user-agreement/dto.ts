import { replaceLink } from "src/lib/md";
import { getUserAgreementMarkdownContent } from "./data";
import type {
  UserAgreementPage,
  BaseUserAgreementPage,
  MarkdownContent,
} from "./type";

export function toUserAgreementPage(
  userAgreementPage: BaseUserAgreementPage,
): UserAgreementPage {
  return {
    ...userAgreementPage,
    markdownContent: toUserAgreementMarkdownContent(
      userAgreementPage.markdownContent ||
        getUserAgreementMarkdownContent(userAgreementPage.langCode),
    ),
  };
}

export const toUserAgreementMarkdownContent = (
  markdownContent: MarkdownContent,
): MarkdownContent => {
  let content = markdownContent.content;
  content = replaceLink(
    content,
    "https://haivivi.com",
    "https://haivivi.com",
    "https://haivivi.com",
    true,
    true,
  );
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
