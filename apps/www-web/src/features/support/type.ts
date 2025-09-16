export type WebsiteContentStatus = "DRAFT" | "PUBLISHED";

export type FaqItem = {
    question?: string;
    answer?: string;
};

export type FaqSection = {
    title?: string;
    items?: Array<FaqItem>;
};

export type FaqPage = {
    langCode: string;
    content?: Array<FaqSection>;
};
