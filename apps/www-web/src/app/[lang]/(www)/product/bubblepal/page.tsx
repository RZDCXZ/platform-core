import { t } from "@lingui/core/macro";
import {
  ProductCharacterBanner,
  ProductConversationBanner,
  ProductHeroBanner,
  ProductKnowledgeBanner,
  ProductMomentBanner,
  ProductProgressBanner,
  ProductSafetyBanner,
  ProductSpecificationBanner,
  ProductStoryBanner,
} from "src/app/[lang]/(www)/product/bubblepal/components";
import { Header } from "src/components/header";
import ShopNowButton from "src/components/shop-now";

import { getBubblepalContent } from "src/features/product/bubblepal";
import type { Metadata } from "next";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
  searchParams: Promise<{
    preview?: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: t`Product Page Title`,
    description: t`Product Page Description`,
  };
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;
  const searchParams = await props.searchParams;

  const { lang } = params;
  const isPreview = searchParams.preview !== undefined;
  const status = isPreview ? "DRAFT" : "PUBLISHED";

  const bubblepalContent = await getBubblepalContent(lang, status);

  return (
    <div className="flex flex-col items-center justify-start" id="product-page">
      <Header initTextWhite={false} />

      <ProductHeroBanner videoUrl={bubblepalContent?.hero?.videoUrl} />

      <ProductConversationBanner />

      <ProductCharacterBanner />

      <ProductKnowledgeBanner />

      <ProductStoryBanner />

      <ProductMomentBanner />

      <ProductProgressBanner />

      <ProductSafetyBanner />

      <ProductSpecificationBanner />

      <ShopNowButton />
    </div>
  );
}
