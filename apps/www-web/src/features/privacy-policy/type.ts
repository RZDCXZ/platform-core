export interface MarkdownContent {
  name: string;
  content: string;
}

export interface PrivacyPolicyPage {
  langCode: string;
  markdownContent: MarkdownContent;
}

export interface BasePrivacyPolicyPage {
  langCode: string;
  markdownContent?: MarkdownContent;
}
