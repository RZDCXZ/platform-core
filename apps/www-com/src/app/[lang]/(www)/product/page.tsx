import { mergeObject } from "@repo/ts-utils/helpers";
import type { Metadata } from "next";

import { Header } from "src/components/header";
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
} from "src/components/product-banners";
import ShopNowButton from "src/components/shop-now";
import { settings } from "src/config";
import { getDictionary } from "src/dictionaries";

import { getProductData } from "./action";

interface ComponentProps {
  params: {
    lang: string;
  };
}

export async function generateMetadata({
  params,
}: {
  params: { lang: string };
}): Promise<Metadata> {
  const { lang } = params;
  const dict = await getDictionary(lang);

  return {
    title: dict["Product Page Title"],
    description: dict["Product Page Description"],
  };
}

export default async function ProductPage({
  params: { lang },
}: ComponentProps) {
  const dict = await getDictionary(lang);
  const productPrimary = await getProductData(lang);
  const productSecondary = await getProductData(lang === "zh" ? "en" : "zh");
  const domain = settings.static.endpoint;
  const productDefault = {
    hero: {
      videoUrl:
        lang === "zh"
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
    <div className="flex flex-col justify-start items-center" id="product-page">
      <Header initTextWhite={false} lang={lang} />

      <ProductHero lang={lang} videoUrl={mergeProduct.hero.videoUrl} />
      <ProductHeroMobile lang={lang} videoUrl={mergeProduct.hero.videoUrl} />

      <ProductConversation dict={dict} lang={lang} />
      <ProductConversationMobile dict={dict} lang={lang} />

      <ProductCharacter lang={lang} />
      <ProductCharacterMobile lang={lang} />

      <ProductKnowledge dict={dict} lang={lang} />
      <ProductKnowledgeMobile dict={dict} lang={lang} />

      <ProductStory dict={dict} lang={lang} />
      <ProductStoryMobile dict={dict} lang={lang} />

      <ProductMoment dict={dict} lang={lang} />
      <ProductMomentMobile dict={dict} lang={lang} />

      <ProductProgress dict={dict} lang={lang} />
      <ProductProgressMobile dict={dict} lang={lang} />

      <ProductSafety dict={dict} lang={lang} />
      <ProductSafetyMobile dict={dict} lang={lang} />

      <ProductSpecification dict={dict} lang={lang} />
      <ProductSpecificationMobile dict={dict} lang={lang} />

      <ShopNowButton lang={lang} />
    </div>
  );
}
