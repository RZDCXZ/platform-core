export type WebsiteContentStatus = "DRAFT" | "PUBLISHED";

export type CocomateHero = {
  videoUrl?: string;
};
export type CocomatePage = {
  hero?: CocomateHero;
  lang: string;
};
