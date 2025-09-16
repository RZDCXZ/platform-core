import { t } from "@lingui/macro";
import { switchLang } from "src/lib/i18n";
import { replaceLink } from "src/lib/md";
import { getPrivacyPolicyMarkdownContent } from "./data";
import type {
  PrivacyPolicyPage,
  BasePrivacyPolicyPage,
  MarkdownContent,
} from "./type";

export function toPrivacyPolicyPage(
  privacyPolicyPage: BasePrivacyPolicyPage,
): PrivacyPolicyPage {
  return {
    ...privacyPolicyPage,
    markdownContent: toPrivacyPolicyMarkdownContent(
      privacyPolicyPage.markdownContent ||
        getPrivacyPolicyMarkdownContent(privacyPolicyPage.langCode),
      privacyPolicyPage.langCode,
    ),
  };
}

export function toPrivacyPolicyMarkdownContent(
  markdownContent: MarkdownContent,
  langCode: string,
): MarkdownContent {
  switchLang(langCode);
  const tos = t`服务条款`;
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
  content = replaceLink(
    content,
    tos,
    `/${langCode}/terms-of-service`,
    ` ${tos} `,
    true,
    true,
  );
  markdownContent.content = content;
  return markdownContent;
}
