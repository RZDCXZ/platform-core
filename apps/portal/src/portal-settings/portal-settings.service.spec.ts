import { faker } from "@faker-js/faker";
import {
  getConnectionToken,
  MongooseModule,
  MongooseModuleOptions,
} from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { Connection } from "mongoose";

import { settings } from "src/config";

import {
  UpsertPortalAdDto,
  UpsertPortalAppListDto,
  UpsertPortalBaseInfoDto,
  UpsertPortalMenuDto,
  UpsertPortalPushConfigDto,
} from "./dto/upsert.dto";
import { PortalAd, PortalAdSchema } from "./entities/ad.entity";
import { PortalAppLisSchema, PortalAppList } from "./entities/app.entity";
import {
  PortalBaseInfo,
  PortalBaseInfoSchema,
} from "./entities/base-info.entity";
import { PortalMenu, PortalMenuSchema } from "./entities/menu.entity";
import {
  PortalSettings,
  PortalSettingsKey,
  PortalSettingsSchema,
} from "./entities/portal-settings.entity";
import {
  PortalPushConfig,
  PortalPushConfigSchema,
} from "./entities/push-config.entity";
import { PortalSettingsService } from "./portal-settings.service";

const mockPortalBaseInfo = (): UpsertPortalBaseInfoDto => ({
  logo: faker.image.url(),
  contactNum: faker.phone.number(),
  welcomeMessage: faker.lorem.sentence(),
});

const mockPortalMenu = (): UpsertPortalMenuDto => ({
  items: [
    {
      title: faker.lorem.word(),
      url: faker.internet.url(),
    },
    {
      title: faker.lorem.word(),
      url: faker.internet.url(),
      children: [
        {
          title: faker.lorem.word(),
          url: faker.internet.url(),
        },
      ],
    },
  ],
});

const mockPortalAd = (): UpsertPortalAdDto => ({
  images: [faker.image.url(), faker.image.url(), faker.image.url()],
});

const mockPortalAppList = (): UpsertPortalAppListDto => ({
  items: [
    {
      name: faker.lorem.word(),
      icon: faker.internet.url(),
      notes: faker.lorem.sentence(),
      appId: faker.string.uuid(),
      runParams: faker.lorem.sentence(),
      appPermId: faker.string.uuid(),
      showInList: faker.datatype.boolean(),
    },
    {
      name: faker.lorem.word(),
      icon: faker.internet.url(),
      notes: faker.lorem.sentence(),
      appId: faker.string.uuid(),
      runParams: faker.lorem.sentence(),
      appPermId: faker.string.uuid(),
      showInList: faker.datatype.boolean(),
    },
    {
      name: faker.lorem.word(),
      icon: faker.internet.url(),
      notes: faker.lorem.sentence(),
      appId: faker.string.uuid(),
      runParams: faker.lorem.sentence(),
      appPermId: faker.string.uuid(),
      showInList: faker.datatype.boolean(),
    },
  ],
});

const mockPortalPush = (): UpsertPortalPushConfigDto => ({
  projectId: faker.database.mongodbObjectId(),
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-portal-portal-settings-test`;

describe("PortalSettingsService", () => {
  let portalSettingsService: PortalSettingsService;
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
            name: PortalSettings.name,
            schema: PortalSettingsSchema,
            discriminators: [
              {
                name: PortalBaseInfo.name,
                schema: PortalBaseInfoSchema,
                value: PortalSettingsKey.BASE_INFO,
              },
              {
                name: PortalMenu.name,
                schema: PortalMenuSchema,
                value: PortalSettingsKey.MENU,
              },
              {
                name: PortalAd.name,
                schema: PortalAdSchema,
                value: PortalSettingsKey.AD,
              },
              {
                name: PortalAppList.name,
                schema: PortalAppLisSchema,
                value: PortalSettingsKey.APP_LIST,
              },
              {
                name: PortalPushConfig.name,
                schema: PortalPushConfigSchema,
                value: PortalSettingsKey.PUSH_CONFIG,
              },
            ],
          },
        ]),
      ],
      providers: [PortalSettingsService],
    }).compile();

    portalSettingsService = testModule.get<PortalSettingsService>(
      PortalSettingsService,
    );

    mongoConnection = testModule.get<Connection>(getConnectionToken());
  });

  afterAll(async () => {
    // drop the database
    await mongoConnection.db?.dropDatabase();
    await mongoConnection.close();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection?.deleteMany({});
    }
  });

  it("should be defined", () => {
    expect(portalSettingsService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("getPortalBaseInfo", () => {
    it("should get base info", async () => {
      const dto = mockPortalBaseInfo();
      await portalSettingsService.upsertBaseInfo(dto);
      const find = await portalSettingsService.getBaseInfo();
      expect(find).toMatchObject(dto);
    });
  });

  describe("upsertPortalBaseInfo", () => {
    it("should upsert base info", async () => {
      const dto = mockPortalBaseInfo();
      await portalSettingsService.upsertBaseInfo(dto);
      const origin = await portalSettingsService.getBaseInfo();
      expect(origin).toMatchObject(dto);

      dto.welcomeMessage = "test";
      await portalSettingsService.upsertBaseInfo(dto);
      const upserted = await portalSettingsService.getBaseInfo();
      expect(upserted).toMatchObject(dto);
    });
  });

  describe("getMenu", () => {
    it("should get menu", async () => {
      const dto = mockPortalMenu();
      await portalSettingsService.upsertMenu(dto);
      const find = await portalSettingsService.getMenu();
      expect(find?.items.length).toEqual(dto.items.length);
      expect(find?.items[0]).toMatchObject(dto.items[0]!);
    });
  });

  describe("upsertMenu", () => {
    it("should upsert menu", async () => {
      const dto = mockPortalMenu();
      await portalSettingsService.upsertMenu(dto);
      const origin = await portalSettingsService.getMenu();
      expect(origin?.items.length).toEqual(dto.items.length);

      dto.items[0] = {
        title: "test",
        url: "test",
      };
      await portalSettingsService.upsertMenu(dto);
      const upserted = await portalSettingsService.getMenu();
      expect(upserted?.items[0]).toMatchObject(dto.items[0]);
    });
  });

  describe("getAd", () => {
    it("should get ad", async () => {
      const dto = mockPortalAd();
      await portalSettingsService.upsertAd(dto);
      const find = await portalSettingsService.getAd();
      expect(find?.images.length).toEqual(dto.images.length);
      expect(find?.images[0]).toEqual(dto.images[0]);
    });
  });

  describe("upsertAd", () => {
    it("should upsert ad", async () => {
      const dto = mockPortalAd();
      await portalSettingsService.upsertAd(dto);
      const origin = await portalSettingsService.getAd();
      expect(origin?.images.length).toEqual(dto.images.length);

      dto.images[0] = faker.image.url();
      await portalSettingsService.upsertAd(dto);
      const upserted = await portalSettingsService.getAd();
      expect(upserted?.images[0]).toEqual(dto.images[0]);
    });
  });

  describe("getAppList", () => {
    it("should get app list", async () => {
      const dto = mockPortalAppList();
      await portalSettingsService.upsertAppList(dto);
      const find = await portalSettingsService.getAppList();
      expect(find?.items.length).toEqual(dto.items.length);
      expect(find?.items[0]).toMatchObject(dto.items[0]!);
    });
  });

  describe("upsertAppList", () => {
    it("should upsert applist", async () => {
      const dto = mockPortalAppList();
      await portalSettingsService.upsertAppList(dto);
      const origin = await portalSettingsService.getAppList();
      expect(origin?.items.length).toEqual(dto.items.length);

      dto.items[0] = {
        name: faker.lorem.word(),
        icon: faker.internet.url(),
        notes: faker.lorem.sentence(),
        appId: faker.string.uuid(),
        runParams: faker.lorem.sentence(),
        appPermId: faker.string.uuid(),
        showInList: faker.datatype.boolean(),
      };
      await portalSettingsService.upsertAppList(dto);
      const upserted = await portalSettingsService.getAppList();
      expect(upserted?.items[0]).toMatchObject(dto.items[0]);
    });
  });

  describe("getPushConfig", () => {
    it("should get push config", async () => {
      const dto = mockPortalPush();
      await portalSettingsService.upsertPushConfig(dto);
      const find = await portalSettingsService.getPushConfig();
      expect(find?.projectId).toEqual(dto.projectId);
    });
  });

  describe("upsertPushConfig", () => {
    it("should upsert push config", async () => {
      const dto = mockPortalPush();
      await portalSettingsService.upsertPushConfig(dto);
      const origin = await portalSettingsService.getPushConfig();
      expect(origin?.projectId).toEqual(dto.projectId);

      const newDto = mockPortalPush();
      await portalSettingsService.upsertPushConfig(newDto);
      const upserted = await portalSettingsService.getPushConfig();
      expect(upserted?.projectId).toEqual(newDto.projectId);
    });
  });
});
