import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Document, Model } from "mongoose";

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
  UpsertWebsiteContentDto,
} from "./dto/upsert.dto";
import {
  AboutUsPage,
  AboutUsPageDocument,
} from "./entities/about-us-page.entity";
import {
  ApplicationPage,
  ApplicationPageDocument,
} from "./entities/application-page.entity";
import {
  CocomatePage,
  CocomatePageDocument,
} from "./entities/cocomate-page.entity";
import { FaqPage, FaqPageDocument } from "./entities/faq-page.entity";
import {
  GiztoyApplicationPage,
  GiztoyApplicationPageDocument,
} from "./entities/giztoy-application-page.entity";
import { HomePage, HomePageDocument } from "./entities/home-page.entity";
import {
  PrivacyPolicyPage,
  PrivacyPolicyPageDocument,
} from "./entities/privacy-policy-page.entity";
import {
  ProductDetailPage,
  ProductDetailPageDocument,
} from "./entities/product-detail-page.entity";
import { Shop, ShopDocument } from "./entities/shop.entity";
import {
  UserAgreementPage,
  UserAgreementPageDocument,
} from "./entities/user-agreement-page.entity";
import {
  WebsiteContentStatus,
  WebsiteContent,
  WebsiteContentDocument,
  WebsiteContentKey,
} from "./entities/website-content.entity";

@Injectable()
export class WebsiteContentService {
  constructor(
    @InjectModel(WebsiteContent.name)
    private readonly websiteContentModel: Model<WebsiteContentDocument>,
    @InjectModel(AboutUsPage.name)
    private readonly aboutUsPageModel: Model<AboutUsPageDocument>,
    @InjectModel(ApplicationPage.name)
    private readonly applicationPageModel: Model<ApplicationPageDocument>,
    @InjectModel(FaqPage.name)
    private readonly faqPageModel: Model<FaqPageDocument>,
    @InjectModel(HomePage.name)
    private readonly homePageModel: Model<HomePageDocument>,
    @InjectModel(ProductDetailPage.name)
    private readonly productDetailPageModel: Model<ProductDetailPageDocument>,
    @InjectModel(CocomatePage.name)
    private readonly cocomatePageModel: Model<CocomatePageDocument>,
    @InjectModel(PrivacyPolicyPage.name)
    private readonly privacyPolicyPageModel: Model<PrivacyPolicyPageDocument>,
    @InjectModel(UserAgreementPage.name)
    private readonly userAgreementPageModel: Model<UserAgreementPageDocument>,
    @InjectModel(Shop.name)
    private readonly shopModel: Model<ShopDocument>,
    @InjectModel(GiztoyApplicationPage.name)
    private readonly giztoyApplicationPageModel: Model<GiztoyApplicationPageDocument>,
  ) {}

  listAboutUsPage(
    query?: ListWebsiteContentQuery,
  ): Promise<AboutUsPageDocument[]> {
    return this.listWebsiteContent(
      this.aboutUsPageModel,
      WebsiteContentKey.ABOUT_US,
      query,
    );
  }

  getAboutUsPage(
    langCode: string,
    query?: ListWebsiteContentQuery,
  ): Promise<AboutUsPageDocument> {
    return this.getWebsiteContent(
      this.aboutUsPageModel,
      WebsiteContentKey.ABOUT_US,
      langCode,
      query,
    );
  }

  upsertAboutUsPage(
    langCode: string,
    dto: UpsertAboutUsPageDto,
  ): Promise<AboutUsPageDocument> {
    return this.upsertWebsiteContent(
      this.aboutUsPageModel,
      WebsiteContentKey.ABOUT_US,
      langCode,
      dto,
    );
  }

  listApplicationPage(
    query?: ListWebsiteContentQuery,
  ): Promise<ApplicationPageDocument[]> {
    return this.listWebsiteContent(
      this.applicationPageModel,
      WebsiteContentKey.APPLICATION,
      query,
    );
  }

  getApplicationPage(
    langCode: string,
    query?: ListWebsiteContentQuery,
  ): Promise<ApplicationPageDocument> {
    return this.getWebsiteContent(
      this.applicationPageModel,
      WebsiteContentKey.APPLICATION,
      langCode,
      query,
    );
  }

  upsertApplicationPage(
    langCode: string,
    dto: UpsertApplicationPageDto,
  ): Promise<ApplicationPageDocument> {
    return this.upsertWebsiteContent(
      this.applicationPageModel,
      WebsiteContentKey.APPLICATION,
      langCode,
      dto,
    );
  }

  listFaqPage(query?: ListWebsiteContentQuery): Promise<FaqPageDocument[]> {
    return this.listWebsiteContent(
      this.faqPageModel,
      WebsiteContentKey.FAQ,
      query,
    );
  }

  getFaqPage(
    langCode: string,
    query?: ListWebsiteContentQuery,
  ): Promise<FaqPageDocument> {
    return this.getWebsiteContent(
      this.faqPageModel,
      WebsiteContentKey.FAQ,
      langCode,
      query,
    );
  }

  upsertFaqPage(
    langCode: string,
    dto: UpsertFaqPageDto,
  ): Promise<FaqPageDocument> {
    return this.upsertWebsiteContent(
      this.faqPageModel,
      WebsiteContentKey.FAQ,
      langCode,
      dto,
    );
  }

  listHomePage(query?: ListWebsiteContentQuery): Promise<HomePageDocument[]> {
    return this.listWebsiteContent(
      this.homePageModel,
      WebsiteContentKey.HOME,
      query,
    );
  }

  getHomePage(
    langCode: string,
    query?: ListWebsiteContentQuery,
  ): Promise<HomePageDocument> {
    return this.getWebsiteContent(
      this.homePageModel,
      WebsiteContentKey.HOME,
      langCode,
      query,
    );
  }

  upsertHomePage(
    langCode: string,
    dto: UpsertHomePageDto,
  ): Promise<HomePageDocument> {
    return this.upsertWebsiteContent(
      this.homePageModel,
      WebsiteContentKey.HOME,
      langCode,
      dto,
    );
  }

  listProductDetailPage(
    query?: ListWebsiteContentQuery,
  ): Promise<ProductDetailPageDocument[]> {
    return this.listWebsiteContent(
      this.productDetailPageModel,
      WebsiteContentKey.PRODUCT_DETAIL,
      query,
    );
  }

  getProductDetailPage(
    langCode: string,
    query?: ListWebsiteContentQuery,
  ): Promise<ProductDetailPageDocument> {
    return this.getWebsiteContent(
      this.productDetailPageModel,
      WebsiteContentKey.PRODUCT_DETAIL,
      langCode,
      query,
    );
  }

  upsertProductDetailPage(
    langCode: string,
    dto: UpsertProductDetailPageDto,
  ): Promise<ProductDetailPageDocument> {
    return this.upsertWebsiteContent(
      this.productDetailPageModel,
      WebsiteContentKey.PRODUCT_DETAIL,
      langCode,
      dto,
    );
  }

  listCocomatePage(
    query?: ListWebsiteContentQuery,
  ): Promise<CocomatePageDocument[]> {
    return this.listWebsiteContent(
      this.cocomatePageModel,
      WebsiteContentKey.COCOMATE,
      query,
    );
  }

  getCocomatePage(
    langCode: string,
    query?: ListWebsiteContentQuery,
  ): Promise<CocomatePageDocument> {
    return this.getWebsiteContent(
      this.cocomatePageModel,
      WebsiteContentKey.COCOMATE,
      langCode,
      query,
    );
  }

  upsertCocomatePage(
    langCode: string,
    dto: UpsertCocomatePageDto,
  ): Promise<CocomatePageDocument> {
    return this.upsertWebsiteContent(
      this.cocomatePageModel,
      WebsiteContentKey.COCOMATE,
      langCode,
      dto,
    );
  }

  listPrivacyPolicyPage(
    query?: ListWebsiteContentQuery,
  ): Promise<PrivacyPolicyPageDocument[]> {
    return this.listWebsiteContent(
      this.privacyPolicyPageModel,
      WebsiteContentKey.PRIVACY_POLICY,
      query,
    );
  }

  getPrivacyPolicyPage(
    langCode: string,
    query?: ListWebsiteContentQuery,
  ): Promise<PrivacyPolicyPageDocument> {
    return this.getWebsiteContent(
      this.privacyPolicyPageModel,
      WebsiteContentKey.PRIVACY_POLICY,
      langCode,
      query,
    );
  }

  upsertPrivacyPagePolicy(
    langCode: string,
    dto: UpsertPrivacyPolicyPageDto,
  ): Promise<PrivacyPolicyPageDocument> {
    const { markdownContentId, ...restDto } = dto;

    // 如果 markdownContentId 为空，则删除该字段；否则设置该字段
    const processedDto = markdownContentId
      ? { markdownContent: markdownContentId, ...restDto }
      : { $unset: { markdownContent: true }, ...restDto };

    return this.upsertWebsiteContent(
      this.privacyPolicyPageModel,
      WebsiteContentKey.PRIVACY_POLICY,
      langCode,
      processedDto,
    );
  }

  listUserAgreementPage(
    query?: ListWebsiteContentQuery,
  ): Promise<UserAgreementPageDocument[]> {
    return this.listWebsiteContent(
      this.userAgreementPageModel,
      WebsiteContentKey.USER_AGREEMENT,
      query,
    );
  }

  getUserAgreementPage(
    langCode: string,
    query?: ListWebsiteContentQuery,
  ): Promise<UserAgreementPageDocument> {
    return this.getWebsiteContent(
      this.userAgreementPageModel,
      WebsiteContentKey.USER_AGREEMENT,
      langCode,
      query,
    );
  }

  upsertUserAgreementPage(
    langCode: string,
    dto: UpsertUserAgreementPageDto,
  ): Promise<UserAgreementPageDocument> {
    const { markdownContentId, ...restDto } = dto;

    // 如果 markdownContentId 为空，则删除该字段；否则设置该字段
    const processedDto = markdownContentId
      ? { markdownContent: markdownContentId, ...restDto }
      : { $unset: { markdownContent: true }, ...restDto };

    return this.upsertWebsiteContent(
      this.userAgreementPageModel,
      WebsiteContentKey.USER_AGREEMENT,
      langCode,
      processedDto,
    );
  }

  listShops(query?: ListWebsiteContentQuery): Promise<ShopDocument[]> {
    return this.listWebsiteContent(
      this.shopModel,
      WebsiteContentKey.SHOP,
      query,
    );
  }

  getShop(
    langCode: string,
    query?: ListWebsiteContentQuery,
  ): Promise<ShopDocument> {
    return this.getWebsiteContent(
      this.shopModel,
      WebsiteContentKey.SHOP,
      langCode,
      query,
    );
  }

  upsertShop(langCode: string, dto: UpsertShopDto): Promise<ShopDocument> {
    return this.upsertWebsiteContent(
      this.shopModel,
      WebsiteContentKey.SHOP,
      langCode,
      dto,
    );
  }

  listGiztoyApplicationPage(
    query?: ListWebsiteContentQuery,
  ): Promise<GiztoyApplicationPageDocument[]> {
    return this.listWebsiteContent(
      this.giztoyApplicationPageModel,
      WebsiteContentKey.GIZTOY_APPLICATION,
      query,
    );
  }

  getGiztoyApplicationPage(
    langCode: string,
    query?: ListWebsiteContentQuery,
  ): Promise<GiztoyApplicationPageDocument> {
    return this.getWebsiteContent(
      this.giztoyApplicationPageModel,
      WebsiteContentKey.GIZTOY_APPLICATION,
      langCode,
      query,
    );
  }

  upsertGiztoyApplicationPage(
    langCode: string,
    dto: UpsertGiztoyApplicationPageDto,
  ): Promise<GiztoyApplicationPageDocument> {
    return this.upsertWebsiteContent(
      this.giztoyApplicationPageModel,
      WebsiteContentKey.GIZTOY_APPLICATION,
      langCode,
      dto,
    );
  }

  /**
   * 通用列表查询方法
   */
  private listWebsiteContent<T extends Document>(
    model: Model<T>,
    key: WebsiteContentKey,
    queryDto?: ListWebsiteContentQuery,
  ) {
    const { status } = queryDto ?? {};
    const query = {
      key,
      ...(status ? { status } : {}),
    };
    return model.find(query).exec();
  }

  /**
   * 通用获取内容方法
   */
  private async getWebsiteContent<T extends Document>(
    model: Model<T>,
    key: WebsiteContentKey,
    langCode: string,
    queryDto?: ListWebsiteContentQuery,
  ) {
    const { status = WebsiteContentStatus.PUBLISHED } = queryDto ?? {};
    if (status === WebsiteContentStatus.DRAFT) {
      // 先查找已发布内容作为草稿模板（排除系统字段）
      const published = await model
        .findOne({
          key,
          langCode,
          status: WebsiteContentStatus.PUBLISHED,
        })
        .select("-_id -createAt -updateAt -createBy -updateBy -__v")
        .lean();

      // 使用 findOneAndUpdate 实现 upsert
      const draft = await model.findOneAndUpdate(
        { key, langCode, status: WebsiteContentStatus.DRAFT },
        {
          $setOnInsert: published
            ? { ...published, status: WebsiteContentStatus.DRAFT }
            : { key, langCode, status: WebsiteContentStatus.DRAFT },
        },
        { new: true, upsert: true },
      );

      return draft;
    }

    // 返回已发布内容，如果不存在则返回null
    return model.findOne({
      key,
      langCode,
      status: WebsiteContentStatus.PUBLISHED,
    });
  }

  /**
   * 通用更新内容方法
   */
  private async upsertWebsiteContent<T extends Document>(
    model: Model<T>,
    key: WebsiteContentKey,
    langCode: string,
    dto: UpsertWebsiteContentDto & { $unset?: Record<string, any> },
  ) {
    const { publish = false, $unset, ...dataDto } = dto;

    const status = publish
      ? WebsiteContentStatus.PUBLISHED
      : WebsiteContentStatus.DRAFT;

    // 构建更新操作
    const updateOp = {
      $set: {
        ...dataDto,
        key,
        langCode,
        status,
      },
      ...($unset ? { $unset } : {}),
    };

    const result = await model.findOneAndUpdate(
      { key, langCode, status },
      updateOp,
      { upsert: true, new: true },
    );

    if (publish) {
      // 发布时清理所有草稿
      await model.deleteMany({
        key,
        langCode,
        status: WebsiteContentStatus.DRAFT,
      });
    }

    return result;
  }
}
