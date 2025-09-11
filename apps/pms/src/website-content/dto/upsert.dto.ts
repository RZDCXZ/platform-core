import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { IsBoolean, IsMongoId, IsOptional } from "class-validator";

import { AboutUsPageDoc } from "../entities/about-us-page.entity";
import { ApplicationPageDoc } from "../entities/application-page.entity";
import { CocomatePageDoc } from "../entities/cocomate-page.entity";
import { FaqPageDoc } from "../entities/faq-page.entity";
import { GiztoyApplicationPageDoc } from "../entities/giztoy-application-page.entity";
import { HomePageDoc } from "../entities/home-page.entity";
import { ProductDetailPageDoc } from "../entities/product-detail-page.entity";
import { ShopDoc } from "../entities/shop.entity";

export class UpsertWebsiteContentDto {
  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    type: Boolean,
    required: false,
    description: "是否发布内容",
  })
  publish?: boolean;
}

export class UpsertAboutUsPageDto extends IntersectionType(
  OmitType(AboutUsPageDoc, ["langCode", "status"] as const),
  UpsertWebsiteContentDto,
) {}
export class UpsertApplicationPageDto extends IntersectionType(
  OmitType(ApplicationPageDoc, ["langCode", "status"] as const),
  UpsertWebsiteContentDto,
) {}
export class UpsertFaqPageDto extends IntersectionType(
  OmitType(FaqPageDoc, ["langCode", "status"] as const),
  UpsertWebsiteContentDto,
) {}
export class UpsertHomePageDto extends IntersectionType(
  OmitType(HomePageDoc, ["langCode", "status"] as const),
  UpsertWebsiteContentDto,
) {}
export class UpsertProductDetailPageDto extends IntersectionType(
  OmitType(ProductDetailPageDoc, ["langCode", "status"] as const),
  UpsertWebsiteContentDto,
) {}
export class UpsertPrivacyPolicyPageDto extends UpsertWebsiteContentDto {
  @IsOptional()
  @IsMongoId()
  markdownContentId?: string;
}
export class UpsertUserAgreementPageDto extends UpsertWebsiteContentDto {
  @IsOptional()
  @IsMongoId()
  markdownContentId?: string;
}
export class UpsertShopDto extends IntersectionType(
  OmitType(ShopDoc, ["langCode", "status"] as const),
  UpsertWebsiteContentDto,
) {}

export class UpsertGiztoyApplicationPageDto extends IntersectionType(
  OmitType(GiztoyApplicationPageDoc, ["langCode", "status"] as const),
  UpsertWebsiteContentDto,
) {}

export class UpsertCocomatePageDto extends IntersectionType(
  OmitType(CocomatePageDoc, ["langCode", "status"] as const),
  UpsertWebsiteContentDto,
) {}
