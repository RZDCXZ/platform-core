import { faker } from "@faker-js/faker";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { lodash } from "@repo/ts-utils/lodash";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import { CreatePartnerDto } from "./dto/create-partner.dto";
import { UpdatePartnerDto } from "./dto/update-partner.dto";
import {
  OutboundType,
  Partner,
  PartnerSchema,
  WarehouseType,
} from "./entities/partner.entity";
import { PartnerService } from "./partner.service";

const mockPartner = (name?: string): CreatePartnerDto => ({
  name: name || faker.company.name(),
  loginNsKey: faker.internet.domainName(),
  loginEmailDomain: faker.internet.domainName(),
  acl: {
    roles: faker.helpers.arrayElements(
      lodash.range(10).map(() => faker.internet.domainWord()),
    ),
    namespaces: faker.helpers.arrayElements(
      lodash.range(10).map(() => faker.internet.domainWord()),
    ),
    products: faker.helpers.arrayElements(
      lodash.range(10).map(() => faker.database.mongodbObjectId()),
    ),
  },
  fullName: faker.company.name(),
  usciCode: faker.finance.iban(),
  contactName: faker.person.fullName(),
  contactNum: faker.phone.number(),
  licensePic: faker.image.url(),
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-portal-partner-test`;

describe("PartnerService", () => {
  let partnerService: PartnerService;
  let mongoConnection: Connection;
  let partnerModel: Model<Partner>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    partnerModel = mongoConnection.model<Partner>(Partner.name, PartnerSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PartnerService,
        {
          provide: getModelToken(Partner.name),
          useValue: partnerModel,
        },
      ],
    }).compile();

    partnerService = module.get<PartnerService>(PartnerService);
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
    expect(partnerModel).toBeDefined();
    expect(partnerService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createPartner", () => {
    it("should create a partner", async () => {
      const toBeCreated = mockPartner();
      const partner = await partnerService.create(toBeCreated);
      expect(partner).toBeDefined();
      expect(partner).toMatchObject(toBeCreated);
    });
  });

  describe("updatePartner", () => {
    it("should update a partner", async () => {
      const toBeCreated = mockPartner();
      const partner = await partnerService.create(toBeCreated);
      const updateDoc = {
        name: "Test Partner Update name",
        acl: {
          roles: faker.helpers.arrayElements(
            lodash.range(10).map(() => faker.internet.domainWord()),
          ),
        },
      };
      const updated = await partnerService.update(partner.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });

    it("should update syncConfigWdtWeiWaiXuLie of partner", async () => {
      const toBeCreated = mockPartner();
      const partner = await partnerService.create(toBeCreated);
      // 更新仓库
      const updateWarehouse: UpdatePartnerDto = {
        syncConfigWdtWeiWaiXuLie: {
          warehouse: [
            {
              type: WarehouseType.NORMAL,
              name: "warehouse1",
            },
            {
              type: WarehouseType.AFTER_SALE,
              name: "warehouse2",
            },
          ],
        },
      };
      let updated = await partnerService.update(partner.id, updateWarehouse);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateWarehouse);
      // 更新店铺
      const updateStore: UpdatePartnerDto = {
        syncConfigWdtWeiWaiXuLie: {
          store: [
            {
              outboundType: OutboundType.WHOLESALE,
              reseller: new ObjectId().toString(),
              name: "store1",
            },
            {
              outboundType: OutboundType.RETAIL,
              reseller: new ObjectId().toString(),
              name: "store2",
            },
          ],
        },
      };
      updated = await partnerService.update(partner.id, updateStore);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject({
        ...updateWarehouse,
        ...updateStore,
      });
    });
  });

  describe("listPartner", () => {
    it("should list partners", async () => {
      await partnerService.create(mockPartner("partner 1"));
      await partnerService.create(mockPartner("partner 2"));
      await partnerService.create(mockPartner("partner 3"));
      const partner = await partnerService.list({});
      expect(partner).toBeDefined();
      expect(partner).toHaveLength(3);
    });
  });

  describe("countPartner", () => {
    it("should count partners", async () => {
      await partnerService.create(mockPartner("partner 1"));
      await partnerService.create(mockPartner("partner 2"));
      await partnerService.create(mockPartner("partner 3"));
      const count = await partnerService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getPartner", () => {
    it("should get a partner with id", async () => {
      const toBeCreated = mockPartner();
      const partner = await partnerService.create(toBeCreated);
      const found = await partnerService.get(partner.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
    it("should get a partner with email domain", async () => {
      const toBeCreated = mockPartner();
      const partner = await partnerService.create(toBeCreated);
      const found = await partnerService.get(
        "loginEmailDomain:" + partner.loginEmailDomain,
      );
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });

    it("should not get a partner with wrong search criteria", async () => {
      const toBeCreated = mockPartner();
      const partner = await partnerService.create(toBeCreated);
      const found = await partnerService.get(
        "loginEmailDomain" + partner.loginEmailDomain,
      );
      expect(found).toBeNull();
    });
  });

  describe("deletePartner", () => {
    it("should delete a partner", async () => {
      const toBeCreated = mockPartner();
      const partner = await partnerService.create(toBeCreated);
      const deleted = await partnerService.delete(partner.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});
