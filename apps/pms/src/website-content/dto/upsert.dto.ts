import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { AboutUsPageDoc } from "../entities/about-us-page.entity";
import { ApplicationPageDoc } from "../entities/application-page.entity";
import {CocomatePageDoc} from "../entities/cocomate-page.entity";
import { FaqPageDoc } from "../entities/faq-page.entity";
import { GiztoyApplicationPageDoc } from "../entities/giztoy-application-page.entity";
import { HomePageDoc } from "../entities/home-page.entity";
import { ProductDetailPageDoc } from "../entities/product-detail-page.entity";
import { ShopDoc } from "../entities/shop.entity";

export class UpsertAboutUsPageDto extends OmitType(AboutUsPageDoc, [
  "langCode",
]) {}
export class UpsertApplicationPageDto extends OmitType(ApplicationPageDoc, [
  "langCode",
]) {}
export class UpsertFaqPageDto extends OmitType(FaqPageDoc, ["langCode"]) {}
export class UpsertHomePageDto extends OmitType(HomePageDoc, ["langCode"]) {}
export class UpsertProductDetailPageDto extends OmitType(ProductDetailPageDoc, [
  "langCode",
]) {}
export class UpsertCocomatePageDto extends OmitType(CocomatePageDoc, [
  "langCode",
]) {}
export class UpsertPrivacyPolicyPageDto {
  @IsOptional()
  @IsMongoId()
  markdownContentId?: string;
}
export class UpsertUserAgreementPageDto {
  @IsOptional()
  @IsMongoId()
  markdownContentId?: string;
}
export class UpsertShopDto extends OmitType(ShopDoc, ["langCode"]) {}

export class UpsertGiztoyApplicationPageDto extends OmitType(
  GiztoyApplicationPageDoc,
  ["langCode"],
) {}
