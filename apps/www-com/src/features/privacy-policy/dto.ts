import { t } from "@lingui/macro";
import { initLingui } from "src/lib/i18n";
import { replaceLink } from "src/lib/md";
import { getPrivacyPolicyMarkdownContent } from "./data";
import type {
  PrivacyPolicyPage,
  BasePrivacyPolicyPage,
  MarkdownContent,
} from "./type";

export async function toPrivacyPolicyPage(
  privacyPolicyPage: BasePrivacyPolicyPage,
): Promise<PrivacyPolicyPage> {
  const langCode = privacyPolicyPage.langCode;

  return {
    ...privacyPolicyPage,
    markdownContent: await toPrivacyPolicyMarkdownContent(
      privacyPolicyPage.markdownContent ||
        getPrivacyPolicyMarkdownContent(langCode),
      langCode,
    ),
  };
}

export async function toPrivacyPolicyMarkdownContent(
  markdownContent: MarkdownContent,
  langCode: string,
): Promise<MarkdownContent> {
  const { i18n, locale } = await initLingui(langCode);
  const tos = t(i18n)`服务条款`;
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
    `/${locale}/terms-of-service`,
    ` ${tos} `,
    true,
    true,
  );

  return {
    ...markdownContent,
    content,
  };
}
