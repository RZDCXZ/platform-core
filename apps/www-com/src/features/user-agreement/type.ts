export interface MarkdownContent {
  name: string;
  content: string;
}

export interface UserAgreementPage {
  langCode: string;
  markdownContent: MarkdownContent;
}

export interface BaseUserAgreementPage {
  langCode: string;
  markdownContent?: MarkdownContent;
}
