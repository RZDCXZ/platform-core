import { Body, Controller, Get, Param, Put, Query } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Public } from "@repo/shared-module/common/metadata";

import { ListWebsiteContentQuery } from "./dto/list.query";
import {
  UpsertAboutUsPageDto,
  UpsertApplicationPageDto,
  UpsertCocomatePageDto,
  UpsertFaqPageDto,
  UpsertGiztoyApplicationPageDto,
  UpsertHomePageDto,
  UpsertPrivacyPolicyPageDto,
  UpsertProductDetailPageDto,
  UpsertShopDto,
  UpsertUserAgreementPageDto,
} from "./dto/upsert.dto";
import { AboutUsPage } from "./entities/about-us-page.entity";
import { ApplicationPage } from "./entities/application-page.entity";
import { CocomatePage } from "./entities/cocomate-page.entity";
import { FaqPage } from "./entities/faq-page.entity";
import { GiztoyApplicationPage } from "./entities/giztoy-application-page.entity";
import { HomePage } from "./entities/home-page.entity";
import { PrivacyPolicyPage } from "./entities/privacy-policy-page.entity";
import { ProductDetailPage } from "./entities/product-detail-page.entity";
import { Shop } from "./entities/shop.entity";
import { UserAgreementPage } from "./entities/user-agreement-page.entity";
import { WebsiteContentService } from "./website-content.service";

@ApiTags("website-content")
@ApiBearerAuth()
@Controller("website-content")
export class WebsiteContentController {
  constructor(private readonly websiteContentService: WebsiteContentService) {}

  /**
   * List about us contents
   */
  @ApiOperation({ operationId: "listAboutUsContents" })
  @ApiOkResponse({
    description: "A paged array of about us contents.",
    type: [AboutUsPage],
  })
  @Public()
  @Get("/about-us-page")
  listAboutUsContents(
    @Query() query: ListWebsiteContentQuery,
  ): Promise<AboutUsPage[]> {
    return this.websiteContentService.listAboutUsPage(query);
  }

  /**
   * get website content about us page
   */
  @ApiOperation({ operationId: "getAboutUsContent" })
  @ApiOkResponse({
    description: "The website content about us page.",
    type: AboutUsPage,
  })
  @Public()
  @Get("/about-us-page/:langCode")
  getAboutUsPage(
    @Param("langCode") langCode: string,
    @Query() query: ListWebsiteContentQuery,
  ): Promise<AboutUsPage> {
    return this.websiteContentService.getAboutUsPage(langCode, query);
  }

  /**
   * Upsert website content about us page
   */
  @ApiOperation({ operationId: "upsertAboutUsContent" })
  @ApiOkResponse({
    description: "The website content about us page upserted.",
    type: AboutUsPage,
  })
  @Put("/about-us-page/:langCode")
  upsertAboutUsPage(
    @Param("langCode") langCode: string,
    @Body() dto: UpsertAboutUsPageDto,
  ): Promise<AboutUsPage> {
    return this.websiteContentService.upsertAboutUsPage(langCode, dto);
  }

  /**
   * List application contents
   */
  @ApiOperation({ operationId: "listApplicationContents" })
  @ApiOkResponse({
    description: "A paged array of application contents.",
    type: [ApplicationPage],
  })
  @Public()
  @Get("/application-page")
  listApplicationContents(
    @Query() query: ListWebsiteContentQuery,
  ): Promise<ApplicationPage[]> {
    return this.websiteContentService.listApplicationPage(query);
  }

  /**
   * get website content application page
   */
  @ApiOperation({ operationId: "getApplicationContent" })
  @ApiOkResponse({
    description: "The website content application page.",
    type: ApplicationPage,
  })
  @Public()
  @Get("/application-page/:langCode")
  getApplicationPage(
    @Param("langCode") langCode: string,
    @Query() query: ListWebsiteContentQuery,
  ): Promise<ApplicationPage> {
    return this.websiteContentService.getApplicationPage(langCode, query);
  }

  /**
   * Upsert website content application page
   */
  @ApiOperation({ operationId: "upsertApplicationContent" })
  @ApiOkResponse({
    description: "The website content application page upserted.",
    type: ApplicationPage,
  })
  @Put("/application-page/:langCode")
  upsertApplicationPage(
    @Param("langCode") langCode: string,
    @Body() dto: UpsertApplicationPageDto,
  ): Promise<ApplicationPage> {
    return this.websiteContentService.upsertApplicationPage(langCode, dto);
  }

  /**
   * List faq contents
   */
  @ApiOperation({ operationId: "listFaqContents" })
  @ApiOkResponse({
    description: "A paged array of faq contents.",
    type: [FaqPage],
  })
  @Public()
  @Get("/faq-page")
  listFaqContents(@Query() query: ListWebsiteContentQuery): Promise<FaqPage[]> {
    return this.websiteContentService.listFaqPage(query);
  }

  /**
   * get website content faq page
   */
  @ApiOperation({ operationId: "getFaqContent" })
  @ApiOkResponse({
    description: "The website content faq page.",
    type: FaqPage,
  })
  @Public()
  @Get("/faq-page/:langCode")
  getFaqPage(
    @Param("langCode") langCode: string,
    @Query() query: ListWebsiteContentQuery,
  ): Promise<FaqPage> {
    return this.websiteContentService.getFaqPage(langCode, query);
  }

  /**
   * Upsert website content faq page
   */
  @ApiOperation({ operationId: "upsertFaqContent" })
  @ApiOkResponse({
    description: "The website content faq page upserted.",
    type: FaqPage,
  })
  @Put("/faq-page/:langCode")
  upsertFaqPage(
    @Param("langCode") langCode: string,
    @Body() dto: UpsertFaqPageDto,
  ): Promise<FaqPage> {
    return this.websiteContentService.upsertFaqPage(langCode, dto);
  }

  /**
   * List home contents
   */
  @ApiOperation({ operationId: "listHomeContents" })
  @ApiOkResponse({
    description: "A paged array of home contents.",
    type: [HomePage],
  })
  @Public()
  @Get("/home-page")
  listHomeContents(
    @Query() query: ListWebsiteContentQuery,
  ): Promise<HomePage[]> {
    return this.websiteContentService.listHomePage(query);
  }

  /**
   * get website content home page
   */
  @ApiOperation({ operationId: "getHomeContent" })
  @ApiOkResponse({
    description: "The website content home page.",
    type: HomePage,
  })
  @Public()
  @Get("/home-page/:langCode")
  getHomePage(
    @Param("langCode") langCode: string,
    @Query() query: ListWebsiteContentQuery,
  ): Promise<HomePage> {
    return this.websiteContentService.getHomePage(langCode, query);
  }

  /**
   * Upsert website content home page
   */
  @ApiOperation({ operationId: "upsertHomeContent" })
  @ApiOkResponse({
    description: "The website content home page upserted.",
    type: HomePage,
  })
  @Put("/home-page/:langCode")
  upsertHomePage(
    @Param("langCode") langCode: string,
    @Body() dto: UpsertHomePageDto,
  ): Promise<HomePage> {
    return this.websiteContentService.upsertHomePage(langCode, dto);
  }

  /**
   * List product detail contents
   */
  @ApiOperation({ operationId: "listProductDetailContents" })
  @ApiOkResponse({
    description: "A paged array of product detail contents.",
    type: [ProductDetailPage],
  })
  @Public()
  @Get("/product-detail-page")
  async listProductDetailContents(
    @Query() query: ListWebsiteContentQuery,
  ): Promise<ProductDetailPage[]> {
    return this.websiteContentService.listProductDetailPage(query);
  }

  /**
   * get website content product detail page
   */
  @ApiOperation({ operationId: "getProductDetailContent" })
  @ApiOkResponse({
    description: "The website content product detail page.",
    type: ProductDetailPage,
  })
  @Public()
  @Get("/product-detail-page/:langCode")
  getProductDetailPage(
    @Param("langCode") langCode: string,
    @Query() query: ListWebsiteContentQuery,
  ): Promise<ProductDetailPage> {
    return this.websiteContentService.getProductDetailPage(langCode, query);
  }

  /**
   * Upsert website content product detail page
   */
  @ApiOperation({ operationId: "upsertProductDetailContent" })
  @ApiOkResponse({
    description: "The website content product detail page upserted.",
    type: ProductDetailPage,
  })
  @Put("/product-detail-page/:langCode")
  upsertProductDetailPage(
    @Param("langCode") langCode: string,
    @Body() dto: UpsertProductDetailPageDto,
  ): Promise<ProductDetailPage> {
    return this.websiteContentService.upsertProductDetailPage(langCode, dto);
  }

  /**
   * List cocomate contents
   */
  @ApiOperation({ operationId: "listCocomateContents" })
  @ApiOkResponse({
    description: "A paged array of cocomate contents.",
    type: [CocomatePage],
  })
  @Public()
  @Get("/cocomate-page")
  async listCocomateContents(): Promise<CocomatePage[]> {
    return this.websiteContentService.listCocomatePage();
  }

  /**
   * get website content cocomate page
   */
  @ApiOperation({ operationId: "getCocomateContent" })
  @ApiOkResponse({
    description: "The website content cocomate page.",
    type: CocomatePage,
  })
  @Public()
  @Get("/cocomate-page/:langCode")
  getCocomatePage(
    @Param("langCode") langCode: string,
    @Query() query: ListWebsiteContentQuery,
  ): Promise<CocomatePage> {
    return this.websiteContentService.getCocomatePage(langCode, query);
  }

  /**
   * Upsert website content cocomate page
   */
  @ApiOperation({ operationId: "upsertCocomateContent" })
  @ApiOkResponse({
    description: "The website content cocomate page upserted.",
    type: CocomatePage,
  })
  @Put("/cocomate-page/:langCode")
  upsertCocomatePage(
    @Param("langCode") langCode: string,
    @Body() dto: UpsertCocomatePageDto,
  ): Promise<CocomatePage> {
    return this.websiteContentService.upsertCocomatePage(langCode, dto);
  }

  /**
   * List privacy policy contents
   */
  @ApiOperation({ operationId: "listPrivacyPolicyContents" })
  @ApiOkResponse({
    description: "A paged array of privacy policy contents.",
    type: [PrivacyPolicyPage],
  })
  @Public()
  @Get("/privacy-policy-page")
  listPrivacyPolicyContents(
    @Query() query: ListWebsiteContentQuery,
  ): Promise<PrivacyPolicyPage[]> {
    return this.websiteContentService.listPrivacyPolicyPage(query);
  }

  /**
   * get website content privacy policy page
   */
  @ApiOperation({ operationId: "getPrivacyPolicyContent" })
  @ApiOkResponse({
    description: "The website content privacy policy page.",
    type: PrivacyPolicyPage,
  })
  @Public()
  @Get("/privacy-policy-page/:langCode")
  getPrivacyPolicyPage(
    @Param("langCode") langCode: string,
    @Query() query: ListWebsiteContentQuery,
  ): Promise<PrivacyPolicyPage> {
    return this.websiteContentService.getPrivacyPolicyPage(langCode, query);
  }

  /**
   * Upsert website content privacy policy page
   */
  @ApiOperation({ operationId: "upsertPrivacyPolicyContent" })
  @ApiOkResponse({
    description: "The website content privacy policy page upserted.",
    type: PrivacyPolicyPage,
  })
  @Put("/privacy-policy-page/:langCode")
  upsertPrivacyPolicyPage(
    @Param("langCode") langCode: string,
    @Body() dto: UpsertPrivacyPolicyPageDto,
  ): Promise<PrivacyPolicyPage> {
    return this.websiteContentService.upsertPrivacyPagePolicy(langCode, dto);
  }

  /**
   * List user agreement contents
   */
  @ApiOperation({ operationId: "listUserAgreementContents" })
  @ApiOkResponse({
    description: "A paged array of user agreement contents.",
    type: [UserAgreementPage],
  })
  @Public()
  @Get("/user-agreement-page")
  listUserAgreementContents(
    @Query() query: ListWebsiteContentQuery,
  ): Promise<UserAgreementPage[]> {
    return this.websiteContentService.listUserAgreementPage(query);
  }

  /**
   * get website content user agreement page
   */
  @ApiOperation({ operationId: "getUserAgreementContent" })
  @ApiOkResponse({
    description: "The website content user agreement page.",
    type: UserAgreementPage,
  })
  @Public()
  @Get("/user-agreement-page/:langCode")
  getUserAgreementPage(
    @Param("langCode") langCode: string,
    @Query() query: ListWebsiteContentQuery,
  ): Promise<UserAgreementPage> {
    return this.websiteContentService.getUserAgreementPage(langCode, query);
  }

  /**
   * Upsert website content user agreement page
   */
  @ApiOperation({ operationId: "upsertUserAgreementContent" })
  @ApiOkResponse({
    description: "The website content user agreement page upserted.",
    type: UserAgreementPage,
  })
  @Put("/user-agreement-page/:langCode")
  upsertUserAgreementPage(
    @Param("langCode") langCode: string,
    @Body() dto: UpsertUserAgreementPageDto,
  ): Promise<UserAgreementPage> {
    return this.websiteContentService.upsertUserAgreementPage(langCode, dto);
  }

  /**
   * List shops
   */
  @ApiOperation({ operationId: "listShops" })
  @ApiOkResponse({
    description: "A paged array of shops.",
    type: [Shop],
  })
  @Public()
  @Get("/shop")
  listShops(@Query() query: ListWebsiteContentQuery): Promise<Shop[]> {
    return this.websiteContentService.listShops(query);
  }

  /**
   * get website content shop
   */
  @ApiOperation({ operationId: "getShop" })
  @ApiOkResponse({
    description: "The website content shop.",
    type: Shop,
  })
  @Public()
  @Get("/shop/:langCode")
  getShop(
    @Param("langCode") langCode: string,
    @Query() query: ListWebsiteContentQuery,
  ): Promise<Shop> {
    return this.websiteContentService.getShop(langCode, query);
  }

  /**
   * Upsert website content shop
   */
  @ApiOperation({ operationId: "upsertShop" })
  @ApiOkResponse({
    description: "The website content shop upserted.",
    type: Shop,
  })
  @Put("/shop/:langCode")
  upsertShop(
    @Param("langCode") langCode: string,
    @Body() dto: UpsertShopDto,
  ): Promise<Shop> {
    return this.websiteContentService.upsertShop(langCode, dto);
  }

  /**
   * List giztoy application contents
   */
  @ApiOperation({ operationId: "listGiztoyApplicationContents" })
  @ApiOkResponse({
    description: "A paged array of giztoy application contents.",
    type: [GiztoyApplicationPage],
  })
  @Public()
  @Get("/giztoy-application-page")
  listGiztoyApplicationContents(
    @Query() query: ListWebsiteContentQuery,
  ): Promise<GiztoyApplicationPage[]> {
    return this.websiteContentService.listGiztoyApplicationPage(query);
  }

  /**
   * get website content giztoy application page
   */
  @ApiOperation({ operationId: "getGiztoyApplicationContent" })
  @ApiOkResponse({
    description: "The website content giztoy application page.",
    type: GiztoyApplicationPage,
  })
  @Public()
  @Get("/giztoy-application-page/:langCode")
  getGiztoyApplicationPage(
    @Param("langCode") langCode: string,
    @Query() query: ListWebsiteContentQuery,
  ): Promise<GiztoyApplicationPage> {
    return this.websiteContentService.getGiztoyApplicationPage(langCode, query);
  }

  /**
   * Upsert website content giztoy application page
   */
  @ApiOperation({ operationId: "upsertGiztoyApplicationContent" })
  @ApiOkResponse({
    description: "The website content giztoy application page upserted.",
    type: GiztoyApplicationPage,
  })
  @Put("/giztoy-application-page/:langCode")
  upsertGiztoyApplicationPage(
    @Param("langCode") langCode: string,
    @Body() dto: UpsertGiztoyApplicationPageDto,
  ): Promise<GiztoyApplicationPage> {
    return this.websiteContentService.upsertGiztoyApplicationPage(
      langCode,
      dto,
    );
  }
}
