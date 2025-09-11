import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import {
  UpsertAboutUsPageDto,
  UpsertApplicationPageDto, UpsertCocomatePageDto,
  UpsertFaqPageDto,
  UpsertGiztoyApplicationPageDto,
  UpsertHomePageDto,
  UpsertPrivacyPolicyPageDto,
  UpsertProductDetailPageDto,
  UpsertShopDto,
  UpsertUserAgreementPageDto,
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
  CocomatePageDocument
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

  listAboutUsPage(): Promise<AboutUsPageDocument[]> {
    return this.aboutUsPageModel
      .find({ key: WebsiteContentKey.ABOUT_US })
      .exec();
  }

  getAboutUsPage(langCode: string): Promise<AboutUsPageDocument> {
    return this.aboutUsPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.ABOUT_US,
        langCode,
      },
      {
        $setOnInsert: { langCode },
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  upsertAboutUsPage(
    langCode: string,
    dto: UpsertAboutUsPageDto,
  ): Promise<AboutUsPageDocument> {
    return this.aboutUsPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.ABOUT_US,
        langCode,
      },
      {
        langCode,
        ...dto,
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  listApplicationPage(): Promise<ApplicationPageDocument[]> {
    return this.applicationPageModel
      .find({ key: WebsiteContentKey.APPLICATION })
      .exec();
  }

  getApplicationPage(langCode: string): Promise<ApplicationPageDocument> {
    return this.applicationPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.APPLICATION,
        langCode,
      },
      {
        $setOnInsert: { langCode },
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  upsertApplicationPage(
    langCode: string,
    dto: UpsertApplicationPageDto,
  ): Promise<ApplicationPageDocument> {
    return this.applicationPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.APPLICATION,
        langCode,
      },
      {
        langCode,
        ...dto,
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  listFaqPage(): Promise<FaqPageDocument[]> {
    return this.faqPageModel.find({ key: WebsiteContentKey.FAQ }).exec();
  }

  getFaqPage(langCode: string): Promise<FaqPageDocument> {
    return this.faqPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.FAQ,
        langCode,
      },
      {
        $setOnInsert: { langCode },
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  upsertFaqPage(
    langCode: string,
    dto: UpsertFaqPageDto,
  ): Promise<FaqPageDocument> {
    return this.faqPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.FAQ,
        langCode,
      },
      {
        langCode,
        ...dto,
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  listHomePage(): Promise<HomePageDocument[]> {
    return this.homePageModel.find({ key: WebsiteContentKey.HOME }).exec();
  }

  getHomePage(langCode: string): Promise<HomePageDocument> {
    return this.homePageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.HOME,
        langCode,
      },
      {
        $setOnInsert: { langCode },
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  upsertHomePage(
    langCode: string,
    dto: UpsertHomePageDto,
  ): Promise<HomePageDocument> {
    return this.homePageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.HOME,
        langCode,
      },
      {
        langCode,
        ...dto,
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  listProductDetailPage(): Promise<ProductDetailPageDocument[]> {
    return this.productDetailPageModel
      .find({ key: WebsiteContentKey.PRODUCT_DETAIL })
      .exec();
  }

  getProductDetailPage(langCode: string): Promise<ProductDetailPageDocument> {
    return this.productDetailPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.PRODUCT_DETAIL,
        langCode,
      },
      {
        $setOnInsert: { langCode },
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  upsertProductDetailPage(
    langCode: string,
    dto: UpsertProductDetailPageDto,
  ): Promise<ProductDetailPageDocument> {
    return this.productDetailPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.PRODUCT_DETAIL,
        langCode,
      },
      {
        langCode,
        ...dto,
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  listCocomatePage(): Promise<CocomatePageDocument[]> {
    return this.cocomatePageModel
      .find({ key: WebsiteContentKey.COCOMATE })
      .exec();
  }

  getCocomatePage(langCode: string): Promise<CocomatePageDocument> {
    return this.cocomatePageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.COCOMATE,
        langCode,
      },
      {
        $setOnInsert: { langCode },
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  upsertCocomatePage(
    langCode: string,
    dto: UpsertCocomatePageDto,
  ): Promise<CocomatePageDocument> {
    return this.cocomatePageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.COCOMATE,
        langCode,
      },
      {
        langCode,
        ...dto,
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  listPrivacyPolicyPage(): Promise<PrivacyPolicyPageDocument[]> {
    return this.privacyPolicyPageModel
      .find({ key: WebsiteContentKey.PRIVACY_POLICY })
      .exec();
  }

  getPrivacyPolicyPage(langCode: string): Promise<PrivacyPolicyPageDocument> {
    return this.privacyPolicyPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.PRIVACY_POLICY,
        langCode,
      },
      {
        $setOnInsert: { langCode },
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  upsertPrivacyPagePolicy(
    langCode: string,
    dto: UpsertPrivacyPolicyPageDto,
  ): Promise<PrivacyPolicyPageDocument> {
    const { markdownContentId } = dto;

    return this.privacyPolicyPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.PRIVACY_POLICY,
        langCode,
      },
      {
        langCode,
        markdownContent: markdownContentId,
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  listUserAgreementPage(): Promise<UserAgreementPageDocument[]> {
    return this.userAgreementPageModel
      .find({ key: WebsiteContentKey.USER_AGREEMENT })
      .exec();
  }

  getUserAgreementPage(langCode: string): Promise<UserAgreementPageDocument> {
    return this.userAgreementPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.USER_AGREEMENT,
        langCode,
      },
      {
        $setOnInsert: { langCode },
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  upsertUserAgreementPage(
    langCode: string,
    dto: UpsertUserAgreementPageDto,
  ): Promise<UserAgreementPageDocument> {
    const { markdownContentId } = dto;
    return this.userAgreementPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.USER_AGREEMENT,
        langCode,
      },
      {
        langCode,
        markdownContent: markdownContentId,
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  listShops(): Promise<ShopDocument[]> {
    return this.shopModel.find({ key: WebsiteContentKey.SHOP }).exec();
  }

  getShop(langCode: string): Promise<ShopDocument> {
    return this.shopModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.SHOP,
        langCode,
      },
      {
        $setOnInsert: { langCode },
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  upsertShop(langCode: string, dto: UpsertShopDto): Promise<ShopDocument> {
    return this.shopModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.SHOP,
        langCode,
      },
      {
        langCode,
        ...dto,
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  listGiztoyApplicationPage(): Promise<GiztoyApplicationPageDocument[]> {
    return this.giztoyApplicationPageModel
      .find({ key: WebsiteContentKey.GIZTOY_APPLICATION })
      .exec();
  }

  getGiztoyApplicationPage(
    langCode: string,
  ): Promise<GiztoyApplicationPageDocument> {
    return this.giztoyApplicationPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.GIZTOY_APPLICATION,
        langCode,
      },
      {
        $setOnInsert: { langCode },
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  upsertGiztoyApplicationPage(
    langCode: string,
    dto: UpsertGiztoyApplicationPageDto,
  ): Promise<ApplicationPageDocument> {
    return this.giztoyApplicationPageModel.findOneAndUpdate(
      {
        key: WebsiteContentKey.GIZTOY_APPLICATION,
        langCode,
      },
      {
        langCode,
        ...dto,
      },
      {
        upsert: true,
        new: true,
      },
    );
  }
}
