import { mergeObject } from "@repo/ts-utils/object";
import {
  ProductCharacter,
  ProductCharacterMobile,
  ProductConversation,
  ProductConversationMobile,
  ProductHero,
  ProductHeroMobile,
  ProductKnowledge,
  ProductKnowledgeMobile,
  ProductMoment,
  ProductMomentMobile,
  ProductProgress,
  ProductProgressMobile,
  ProductSafety,
  ProductSafetyMobile,
  ProductSpecification,
  ProductSpecificationMobile,
  ProductStory,
  ProductStoryMobile,
} from "src/app/[lang]/(www)/product/bubblepal/components";
import { Header } from "src/components/header";
import ShopNowButton from "src/components/shop-now";
import { settings } from "src/config";
import { getDictionary } from "src/dictionaries";

import { LANGUAGES } from "src/lib/i18n";
import { getProductData } from "./action";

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
  const productPrimary = await getProductData(lang, status);
  const productSecondary = await getProductData(
    lang === LANGUAGES.ZH ? LANGUAGES.EN : LANGUAGES.ZH,
    status,
  );
  const domain = settings.static.endpoint;
  const productDefault = {
    hero: {
      videoUrl:
        lang === LANGUAGES.ZH
          ? `${domain}/public/assets/videos/bubblepal_tvc_2405_s3_zh.webm`
          : `${domain}/public/assets/videos/bubblepal_tvc_2405_s3_en.webm`,
    },
  };
  const mergeProduct = mergeObject(
    productDefault,
    productSecondary,
    productPrimary,
  );
  return (
    <div className="flex flex-col items-center justify-start" id="product-page">
      <Header initTextWhite={false} />

      <ProductHero videoUrl={mergeProduct.hero.videoUrl} />
      <ProductHeroMobile videoUrl={mergeProduct.hero.videoUrl} />

      <ProductConversation />
      <ProductConversationMobile />

      <ProductCharacter />
      <ProductCharacterMobile />

      <ProductKnowledge dict={dict} />
      <ProductKnowledgeMobile />

      <ProductStory dict={dict} />
      <ProductStoryMobile dict={dict} />

      <ProductMoment dict={dict} />
      <ProductMomentMobile />

      <ProductProgress dict={dict} />
      <ProductProgressMobile />

      <ProductSafety dict={dict} />
      <ProductSafetyMobile dict={dict} />

      <ProductSpecification dict={dict} />
      <ProductSpecificationMobile dict={dict} />

      <ShopNowButton />
    </div>
  );
}
