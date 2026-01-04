import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  AboutUsPage,
  AboutUsPageSchema,
} from "./entities/about-us-page.entity";
import {
  ApplicationPage,
  ApplicationPageSchema,
} from "./entities/application-page.entity";
import {
  CocomatePage,
  CocomatePageSchema,
} from "./entities/cocomate-page.entity";
import { FaqPage, FaqPageSchema } from "./entities/faq-page.entity";
import {
  GiztoyApplicationPage,
  GiztoyApplicationPageSchema,
} from "./entities/giztoy-application-page.entity";
import { HomePage, HomePageSchema } from "./entities/home-page.entity";
import {
  PrivacyPolicyPage,
  PrivacyPolicyPageSchema,
} from "./entities/privacy-policy-page.entity";
import {
  ProductDetailPage,
  ProductDetailPageSchema,
} from "./entities/product-detail-page.entity";
import { Shop, ShopSchema } from "./entities/shop.entity";
import {
  UserAgreementPage,
  UserAgreementPageSchema,
} from "./entities/user-agreement-page.entity";
import {
  WebsiteContent,
  WebsiteContentKey,
  WebsiteContentSchema,
} from "./entities/website-content.entity";
import { WebsiteContentController } from "./website-content.controller";
import { WebsiteContentService } from "./website-content.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: WebsiteContent.name,
        schema: WebsiteContentSchema,
        discriminators: [
          {
            name: AboutUsPage.name,
            schema: AboutUsPageSchema,
            value: WebsiteContentKey.ABOUT_US,
          },
          {
            name: ApplicationPage.name,
            schema: ApplicationPageSchema,
            value: WebsiteContentKey.APPLICATION,
          },
          {
            name: FaqPage.name,
            schema: FaqPageSchema,
            value: WebsiteContentKey.FAQ,
          },
          {
            name: HomePage.name,
            schema: HomePageSchema,
            value: WebsiteContentKey.HOME,
          },
          {
            name: ProductDetailPage.name,
            schema: ProductDetailPageSchema,
            value: WebsiteContentKey.PRODUCT_DETAIL,
          },
          {
            name: CocomatePage.name,
            schema: CocomatePageSchema,
            value: WebsiteContentKey.COCOMATE,
          },
          {
            name: PrivacyPolicyPage.name,
            schema: PrivacyPolicyPageSchema,
            value: WebsiteContentKey.PRIVACY_POLICY,
          },
          {
            name: UserAgreementPage.name,
            schema: UserAgreementPageSchema,
            value: WebsiteContentKey.USER_AGREEMENT,
          },
          {
            name: Shop.name,
            schema: ShopSchema,
            value: WebsiteContentKey.SHOP,
          },
          {
            name: GiztoyApplicationPage.name,
            schema: GiztoyApplicationPageSchema,
            value: WebsiteContentKey.GIZTOY_APPLICATION,
          },
        ],
      },
    ]),
  ],
  controllers: [WebsiteContentController],
  providers: [WebsiteContentService],
  exports: [],
})
export class WebsiteContentModule {}
