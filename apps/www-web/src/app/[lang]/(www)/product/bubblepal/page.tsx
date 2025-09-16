import {
  ProductKnowledgeBanner,
  ProductHeroBanner,
  ProductConversationBanner,
  ProductCharacterBanner,
  ProductMomentBanner,
  ProductStoryBanner,
  ProductProgressBanner,
  ProductSafetyBanner,
  ProductSpecificationBanner,
} from "src/app/[lang]/(www)/product/bubblepal/components";
import { Header } from "src/components/header";
import ShopNowButton from "src/components/shop-now";
import { getDictionary } from "src/dictionaries";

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

export async function generateMetadata(props: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const { lang } = params;
  const dict = await getDictionary(lang);

  return {
    title: dict["Product Page Title"],
    description: dict["Product Page Description"],
  };
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;
  const searchParams = await props.searchParams;

  const { lang } = params;
  const isPreview = searchParams.preview !== undefined;
  const status = isPreview ? "DRAFT" : "PUBLISHED";

  const dict = await getDictionary(lang);

  const bubblepalContent = await getBubblepalContent(lang, status);

  return (
    <div className="flex flex-col items-center justify-start" id="product-page">
      <Header initTextWhite={false} />

      <ProductHeroBanner videoUrl={bubblepalContent?.hero?.videoUrl} />

      <ProductConversationBanner />

      <ProductCharacterBanner />

      <ProductKnowledgeBanner dict={dict} />

      <ProductStoryBanner dict={dict} />

      <ProductMomentBanner dict={dict} />

      <ProductProgressBanner dict={dict} />

      <ProductSafetyBanner dict={dict} />

      <ProductSpecificationBanner dict={dict} />

      <ShopNowButton />
    </div>
  );
}
