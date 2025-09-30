import { faker } from "@faker-js/faker";
import {
  getConnectionToken,
  getModelToken,
  MongooseModule,
  MongooseModuleOptions,
} from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { Connection, Model } from "mongoose";

import { settings } from "src/config";
import {
  MarkdownContent,
  MarkdownContentSchema,
  MarkdownContentService,
} from "src/markdown-content";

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
  WebsiteContentStatus,
} from "./entities/website-content.entity";
import { WebsiteContentService } from "./website-content.service";

const mockAboutUsPage = (): UpsertAboutUsPageDto => ({
  image: {
    webUrl: faker.image.url(),
  },
});

const mockApplicationPage = (): UpsertApplicationPageDto => ({
  qr: {
    download: faker.image.url(),
    downloadUrl: faker.image.url(),
  },
});

const mockGiztoyApplicationPage = (): UpsertGiztoyApplicationPageDto => ({
  qr: {
    download: faker.image.url(),
    downloadUrl: faker.image.url(),
  },
  download: {
    androidUrl: faker.image.url(),
    iosUrl: faker.image.url(),
  },
  slogan: "slogan",
});

const mockFaqPage = (): UpsertFaqPageDto => ({
  content: [
    {
      title: "11",
      items: [
        {
          question: "question",
          answer: "answer",
        },
      ],
    },
  ],
});

const mockHomePage = (): UpsertHomePageDto => ({
  hero: [
    {
      bgVideoWebUrl: faker.image.url(),
      bgImgMobileUrl: faker.image.url(),
      videoUrl: faker.image.url(),
    },
  ],
  feature: {
    imageWebUrls: [faker.image.url()],
  },
  app: {
    imageWebUrls: [faker.image.url()],
  },
  comments: [
    {
      type: "type",
      name: "name",
      content: "content",
      imageUrl: faker.image.url(),
    },
  ],
});

const mockProductDetailPage = (): UpsertProductDetailPageDto => ({
  hero: {
    videoUrl: faker.image.url(),
  },
});

const mockShop = (): UpsertShopDto => ({
  tmallUrl: faker.image.url(),
  tmallQr: faker.image.url(),
  tikTokCommand: faker.image.url(),
  tikTokQr: faker.image.url(),
  officialUrl: faker.image.url(),
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-website-content-test`;

describe("WebsiteContentService", () => {
  let websiteContentModule: Model<WebsiteContent>;
  let websiteContentService: WebsiteContentService;
  let markdownService: MarkdownContentService;
  let testModule: TestingModule;
  let mongoConnection: Connection;

  const rootMongooseTestModule = (options: MongooseModuleOptions = {}) =>
    MongooseModule.forRootAsync({
      useFactory: async () => ({
        uri: mongoUrl,
        ...options,
      }),
    });

  beforeAll(async () => {
    testModule = await Test.createTestingModule({
      imports: [
        rootMongooseTestModule(),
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
                name: GiztoyApplicationPage.name,
                schema: GiztoyApplicationPageSchema,
                value: WebsiteContentKey.GIZTOY_APPLICATION,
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
            ],
          },
          {
            name: MarkdownContent.name,
            schema: MarkdownContentSchema,
          },
        ]),
      ],
      providers: [WebsiteContentService, MarkdownContentService],
    }).compile();

    websiteContentModule = testModule.get(getModelToken(WebsiteContent.name));
    websiteContentService = testModule.get<WebsiteContentService>(
      WebsiteContentService,
    );
    markdownService = testModule.get<MarkdownContentService>(
      MarkdownContentService,
    );

    mongoConnection = testModule.get<Connection>(getConnectionToken());
  });

  afterAll(async () => {
    // drop the database
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it("should be defined", () => {
    expect(websiteContentService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("getAboutUsPage", () => {
    it("should get an about us page", async () => {
      let chnPage = await websiteContentService.getAboutUsPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage).toBeNull();
      const publishDto = mockAboutUsPage();
      await websiteContentService.upsertAboutUsPage("chn", {
        ...publishDto,
        publish: true,
      });

      chnPage = await websiteContentService.getAboutUsPage("chn", {
        status: WebsiteContentStatus.PUBLISHED,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(publishDto);

      const dto = mockAboutUsPage();
      await websiteContentService.upsertAboutUsPage("chn", {
        ...dto,
        publish: false,
      });

      chnPage = await websiteContentService.getAboutUsPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("upsertAboutUsPage", () => {
    it("should upsert an about us page", async () => {
      const dto = mockAboutUsPage();
      await websiteContentService.upsertAboutUsPage("chn", {
        ...dto,
        publish: false,
      });
      let chnPage = await websiteContentService.getAboutUsPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);

      dto.image.webUrl = "test";
      await websiteContentService.upsertAboutUsPage("chn", {
        ...dto,
        publish: false,
      });
      chnPage = await websiteContentService.getAboutUsPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("getApplicationPage", () => {
    it("should get an application page", async () => {
      let chnPage = await websiteContentService.getApplicationPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage).toBeNull();
      const publishDto = mockApplicationPage();
      await websiteContentService.upsertApplicationPage("chn", {
        ...publishDto,
        publish: true,
      });
      chnPage = await websiteContentService.getApplicationPage("chn", {
        status: WebsiteContentStatus.PUBLISHED,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(publishDto);

      const dto = mockApplicationPage();
      await websiteContentService.upsertApplicationPage("chn", {
        ...dto,
        publish: false,
      });

      chnPage = await websiteContentService.getApplicationPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("upsertApplicationPage", () => {
    it("should upsert an application page", async () => {
      const dto = mockApplicationPage();
      await websiteContentService.upsertApplicationPage("chn", {
        ...dto,
        publish: false,
      });
      let chnPage = await websiteContentService.getApplicationPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);

      dto.qr.download = "test";
      await websiteContentService.upsertApplicationPage("chn", {
        ...dto,
        publish: false,
      });
      chnPage = await websiteContentService.getApplicationPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("getFaqPage", () => {
    it("should get a faq page", async () => {
      let chnPage = await websiteContentService.getFaqPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage).toBeNull();

      const publishDto = mockFaqPage();
      await websiteContentService.upsertFaqPage("chn", {
        ...publishDto,
        publish: true,
      });
      chnPage = await websiteContentService.getFaqPage("chn", {
        status: WebsiteContentStatus.PUBLISHED,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(publishDto);

      const dto = mockFaqPage();
      await websiteContentService.upsertFaqPage("chn", {
        ...dto,
        publish: false,
      });

      chnPage = await websiteContentService.getFaqPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("upsertFaqPage", () => {
    it("should upsert a faq page", async () => {
      const dto = mockFaqPage();
      await websiteContentService.upsertFaqPage("chn", {
        ...dto,
        publish: false,
      });
      let chnPage = await websiteContentService.getFaqPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);

      dto.content[0].title = "test";
      await websiteContentService.upsertFaqPage("chn", {
        ...dto,
        publish: false,
      });
      chnPage = await websiteContentService.getFaqPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("getHomePage", () => {
    it("should get a home page", async () => {
      let chnPage = await websiteContentService.getHomePage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage).toBeNull();

      const publishDto = mockHomePage();
      await websiteContentService.upsertHomePage("chn", {
        ...publishDto,
        publish: true,
      });
      chnPage = await websiteContentService.getHomePage("chn", {
        status: WebsiteContentStatus.PUBLISHED,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(publishDto);

      const dto = mockHomePage();
      await websiteContentService.upsertHomePage("chn", {
        ...dto,
        publish: false,
      });

      chnPage = await websiteContentService.getHomePage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("upsertHomePage", () => {
    it("should upsert a home page", async () => {
      const dto = mockHomePage();
      await websiteContentService.upsertHomePage("chn", {
        ...dto,
        publish: false,
      });
      let chnPage = await websiteContentService.getHomePage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);

      dto.hero[0].videoUrl = "test";
      await websiteContentService.upsertHomePage("chn", {
        ...dto,
        publish: false,
      });
      chnPage = await websiteContentService.getHomePage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("getProductDetailPage", () => {
    it("should get a product detail page", async () => {
      let chnPage = await websiteContentService.getProductDetailPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage).toBeNull();

      const publishDto = mockProductDetailPage();
      await websiteContentService.upsertProductDetailPage("chn", {
        ...publishDto,
        publish: true,
      });
      chnPage = await websiteContentService.getProductDetailPage("chn", {
        status: WebsiteContentStatus.PUBLISHED,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(publishDto);

      const dto = mockProductDetailPage();
      await websiteContentService.upsertProductDetailPage("chn", {
        ...dto,
        publish: false,
      });

      chnPage = await websiteContentService.getProductDetailPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("upsertProductDetailPage", () => {
    it("should upsert a product detail page", async () => {
      const dto = mockProductDetailPage();
      await websiteContentService.upsertProductDetailPage("chn", {
        ...dto,
        publish: false,
      });
      let chnPage = await websiteContentService.getProductDetailPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });

      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);

      dto.hero.videoUrl = "test";
      await websiteContentService.upsertProductDetailPage("chn", {
        ...dto,
        publish: false,
      });
      chnPage = await websiteContentService.getProductDetailPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("privacyPolicyPage", () => {
    it("should get and upsert privacy policy page", async () => {
      let chnPage = await websiteContentService.getPrivacyPolicyPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage).toBeNull();

      const publishMarkdown = await markdownService.create({
        name: "publishmarkdown",
        content: "test",
      });

      const publishDto: UpsertPrivacyPolicyPageDto = {
        markdownContentId: publishMarkdown.id,
      };
      await websiteContentService.upsertPrivacyPagePolicy("chn", {
        ...publishDto,
        publish: true,
      });

      chnPage = await websiteContentService.getPrivacyPolicyPage("chn", {
        status: WebsiteContentStatus.PUBLISHED,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.status).toEqual("PUBLISHED");

      const markdown = await markdownService.create({
        name: "markdown1",
        content: "test",
      });

      const dto: UpsertPrivacyPolicyPageDto = {
        markdownContentId: markdown.id,
      };

      await websiteContentService.upsertPrivacyPagePolicy("chn", {
        ...dto,
        publish: false,
      });

      chnPage = await websiteContentService.getPrivacyPolicyPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });

      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.markdownContent.id).toBe(markdown.id);
      expect(chnPage.markdownContent.name).toBe(markdown.name);
      expect(chnPage.markdownContent.content).toBe(markdown.content);
    });
  });

  describe("userAgreementPage", () => {
    it("should get and upsert user agreement page", async () => {
      let chnPage = await websiteContentService.getUserAgreementPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage).toBeNull();
      const publishMarkdown = await markdownService.create({
        name: "publishmarkdown",
        content: "test",
      });
      const publishDto: UpsertUserAgreementPageDto = {
        markdownContentId: publishMarkdown.id,
      };
      await websiteContentService.upsertUserAgreementPage("chn", {
        ...publishDto,
        publish: true,
      });
      chnPage = await websiteContentService.getUserAgreementPage("chn", {
        status: WebsiteContentStatus.PUBLISHED,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.status).toEqual("PUBLISHED");

      const markdown = await markdownService.create({
        name: "markdown1",
        content: "test",
      });

      const dto: UpsertUserAgreementPageDto = {
        markdownContentId: markdown.id,
      };

      await websiteContentService.upsertUserAgreementPage("chn", {
        ...dto,
        publish: false,
      });

      chnPage = await websiteContentService.getUserAgreementPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });

      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.markdownContent.id).toBe(markdown.id);
      expect(chnPage.markdownContent.name).toBe(markdown.name);
      expect(chnPage.markdownContent.content).toBe(markdown.content);
    });
  });

  describe("upsertShop", () => {
    it("should upsert a shop", async () => {
      const dto = mockShop();
      await websiteContentService.upsertShop("chn", { ...dto, publish: false });
      let chnPage = await websiteContentService.getShop("chn", {
        status: WebsiteContentStatus.DRAFT,
      });

      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);

      dto.tikTokCommand = "test";
      await websiteContentService.upsertShop("chn", { ...dto, publish: true });
      chnPage = await websiteContentService.getShop("chn", {
        status: WebsiteContentStatus.PUBLISHED,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("getGiztoyApplicationPage", () => {
    it("should get an giztoy application page", async () => {
      let chnPage = await websiteContentService.getGiztoyApplicationPage(
        "chn",
        {
          status: WebsiteContentStatus.DRAFT,
        },
      );
      expect(chnPage).toBeNull();

      const publishDto = mockGiztoyApplicationPage();
      await websiteContentService.upsertGiztoyApplicationPage("chn", {
        ...publishDto,
        publish: false,
      });
      chnPage = await websiteContentService.getGiztoyApplicationPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(publishDto);

      const dto = mockGiztoyApplicationPage();
      await websiteContentService.upsertGiztoyApplicationPage("chn", {
        ...dto,
        publish: false,
      });

      chnPage = await websiteContentService.getGiztoyApplicationPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("upsertGiztoyApplicationPage", () => {
    it("should upsert an giztoy application page", async () => {
      const dto = mockGiztoyApplicationPage();
      await websiteContentService.upsertGiztoyApplicationPage("chn", {
        ...dto,
        publish: false,
      });
      let chnPage = await websiteContentService.getGiztoyApplicationPage(
        "chn",
        {
          status: WebsiteContentStatus.DRAFT,
        },
      );
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);

      dto.qr.download = "test";
      dto.slogan = "test_slogan";
      await websiteContentService.upsertGiztoyApplicationPage("chn", {
        ...dto,
        publish: false,
      });
      chnPage = await websiteContentService.getGiztoyApplicationPage("chn", {
        status: WebsiteContentStatus.DRAFT,
      });
      expect(chnPage.langCode).toEqual("chn");
      expect(chnPage.toObject()).toMatchObject(dto);
    });
  });

  describe("listContents", () => {
    it("should list contents correctly", async () => {
      await websiteContentService.upsertAboutUsPage("1", {
        ...mockAboutUsPage(),
        publish: false,
      });

      await websiteContentService.upsertApplicationPage("1", {
        ...mockApplicationPage(),
        publish: false,
      });
      await websiteContentService.upsertApplicationPage("2", {
        ...mockApplicationPage(),
        publish: false,
      });

      await websiteContentService.upsertFaqPage("1", {
        ...mockFaqPage(),
        publish: false,
      });
      await websiteContentService.upsertFaqPage("2", {
        ...mockFaqPage(),
        publish: false,
      });
      await websiteContentService.upsertFaqPage("3", {
        ...mockFaqPage(),
        publish: false,
      });

      await websiteContentService.upsertHomePage("1", {
        ...mockHomePage(),
        publish: false,
      });
      await websiteContentService.upsertHomePage("2", {
        ...mockHomePage(),
        publish: false,
      });
      await websiteContentService.upsertHomePage("3", {
        ...mockHomePage(),
        publish: false,
      });
      await websiteContentService.upsertHomePage("4", {
        ...mockHomePage(),
        publish: false,
      });

      await websiteContentService.upsertProductDetailPage("1", {
        ...mockProductDetailPage(),
        publish: false,
      });
      await websiteContentService.upsertProductDetailPage("2", {
        ...mockProductDetailPage(),
        publish: false,
      });
      await websiteContentService.upsertProductDetailPage("3", {
        ...mockProductDetailPage(),
        publish: false,
      });
      await websiteContentService.upsertProductDetailPage("4", {
        ...mockProductDetailPage(),
        publish: false,
      });
      await websiteContentService.upsertProductDetailPage("5", {
        ...mockProductDetailPage(),
        publish: false,
      });

      await websiteContentService.upsertGiztoyApplicationPage("1", {
        ...mockGiztoyApplicationPage(),
        publish: false,
      });
      await websiteContentService.upsertGiztoyApplicationPage("2", {
        ...mockGiztoyApplicationPage(),
        publish: false,
      });

      await websiteContentService.upsertPrivacyPagePolicy("1", {
        publish: false,
        markdownContentId: new ObjectId().toString(),
      });
      await websiteContentService.upsertPrivacyPagePolicy("2", {
        publish: false,
        markdownContentId: new ObjectId().toString(),
      });
      await websiteContentService.upsertPrivacyPagePolicy("3", {
        publish: false,
        markdownContentId: new ObjectId().toString(),
      });

      await websiteContentService.upsertUserAgreementPage("1", {
        publish: false,
        markdownContentId: new ObjectId().toString(),
      });
      await websiteContentService.upsertUserAgreementPage("2", {
        publish: false,
        markdownContentId: new ObjectId().toString(),
      });
      await websiteContentService.upsertUserAgreementPage("3", {
        publish: false,
        markdownContentId: new ObjectId().toString(),
      });

      await websiteContentService.upsertShop("1", {
        ...mockShop(),
        publish: false,
      });
      await websiteContentService.upsertShop("2", {
        ...mockShop(),
        publish: false,
      });

      const aboutUsContents = await websiteContentService.listAboutUsPage({
        status: WebsiteContentStatus.DRAFT,
      });
      expect(aboutUsContents).toBeDefined();
      expect(aboutUsContents).toHaveLength(1);

      const applicationContents =
        await websiteContentService.listApplicationPage({
          status: WebsiteContentStatus.DRAFT,
        });
      expect(applicationContents).toBeDefined();
      expect(applicationContents).toHaveLength(2);

      const faqContents = await websiteContentService.listFaqPage({
        status: WebsiteContentStatus.DRAFT,
      });
      expect(faqContents).toBeDefined();
      expect(faqContents).toHaveLength(3);

      const homeContents = await websiteContentService.listHomePage({
        status: WebsiteContentStatus.DRAFT,
      });
      expect(homeContents).toBeDefined();
      expect(homeContents).toHaveLength(4);

      const productDetailContents =
        await websiteContentService.listProductDetailPage({
          status: WebsiteContentStatus.DRAFT,
        });
      expect(productDetailContents).toBeDefined();
      expect(productDetailContents).toHaveLength(5);

      const privacyContents = await websiteContentService.listPrivacyPolicyPage(
        {
          status: WebsiteContentStatus.DRAFT,
        },
      );
      expect(privacyContents).toBeDefined();
      expect(privacyContents).toHaveLength(3);

      const userAgreementContents =
        await websiteContentService.listUserAgreementPage({
          status: WebsiteContentStatus.DRAFT,
        });
      expect(userAgreementContents).toBeDefined();
      expect(userAgreementContents).toHaveLength(3);

      const shops = await websiteContentService.listShops({
        status: WebsiteContentStatus.DRAFT,
      });
      expect(shops).toBeDefined();
      expect(shops).toHaveLength(2);

      const giztoyApplicationContents =
        await websiteContentService.listGiztoyApplicationPage({
          status: WebsiteContentStatus.DRAFT,
        });
      expect(giztoyApplicationContents).toBeDefined();
      expect(giztoyApplicationContents).toHaveLength(2);
    });
  });
});
