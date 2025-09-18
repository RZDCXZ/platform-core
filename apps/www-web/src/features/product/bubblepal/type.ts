export type WebsiteContentStatus = "DRAFT" | "PUBLISHED";

export type BubblepalHero = {
  videoUrl?: string;
};

export type BubblepalPage = {
  hero?: BubblepalHero;
  lang: string;
};

export type BaseBubblepalPage = {
  langCode: string;
  hero?: BubblepalHero;
};
