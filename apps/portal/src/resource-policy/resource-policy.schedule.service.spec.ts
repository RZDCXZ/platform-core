import { getCharacter, listCharacters } from "@haivivi/pal-sdk-ts-fetch";
import { getProduct } from "@haivivi/pms-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { LoggerModule } from "@repo/shared-module/logger/logger.module";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { CRON_RESOURCE_POLICY_SYNC } from "src/config/constants";
import { Partner, PartnerSchema, PartnerService } from "src/partner";

import {
  ResourcePolicy,
  ResourcePolicyResourceType,
  ResourcePolicySchema,
  ResourcePolicyScopeLevel,
} from "./entities/resource-policy.entity";
import { ResourcePolicyScheduleService } from "./resource-policy.schedule.service";
import { ResourcePolicyService } from "./resource-policy.service";

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-portal-resource-policy-schedule-service-test`;

jest.mock("@haivivi/pal-sdk-ts-fetch", () => ({
  getCharacter: jest.fn(),
  listCharacters: jest.fn(),
}));

jest.mock("@haivivi/pms-sdk-ts-fetch", () => ({
  getProduct: jest.fn(),
}));

describe("ResourcePolicyScheduleService", () => {
  let resourcePolicyScheduleService: ResourcePolicyScheduleService;
  let resourcePolicyService: ResourcePolicyService;
  let mongoConnection: Connection;
  let resourcePolicyModel: Model<ResourcePolicy>;
  let partnerModel: Model<Partner>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    resourcePolicyModel = mongoConnection.model<ResourcePolicy>(
      ResourcePolicy.name,
      ResourcePolicySchema,
    );
    partnerModel = mongoConnection.model<Partner>(Partner.name, PartnerSchema);

    const module: TestingModule = await Test.createTestingModule({
      imports: [LoggerModule.forRoot({ config: settings.log.level })],
      providers: [
        ResourcePolicyScheduleService,
        {
          provide: getModelToken(ResourcePolicy.name),
          useValue: resourcePolicyModel,
        },
        {
          provide: getQueueToken(CRON_RESOURCE_POLICY_SYNC),
          useValue: {
            add: jest.fn(),
          },
        },
        ResourcePolicyService,
        PartnerService,
        {
          provide: getModelToken(Partner.name),
          useValue: partnerModel,
        },
      ],
    }).compile();

    resourcePolicyScheduleService = module.get<ResourcePolicyScheduleService>(
      ResourcePolicyScheduleService,
    );
    resourcePolicyService = module.get<ResourcePolicyService>(
      ResourcePolicyService,
    );

    // Setup default mock responses
    (getCharacter as jest.Mock).mockResolvedValue({
      data: {
        id: new ObjectId().toString(),
        name: "Test Character",
        type: "IP",
        tags: [{ id: "tag1" }, { id: "tag2" }],
      },
      response: {
        status: 200,
      },
    });

    (getProduct as jest.Mock).mockResolvedValue({
      data: {
        id: new ObjectId().toString(),
        name: "Test Product",
      },
      response: {
        status: 200,
      },
    });
  });

  afterAll(async () => {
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
    expect(resourcePolicyModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("syncResourcePolicyData", () => {
    it("should sync filter data", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner",
        loginNsKey: "test-partner",
        loginEmailDomain: "test.com",
      });

      const characterId = new ObjectId().toString();
      const resourcePolicy = await resourcePolicyService.create({
        title: "resource-policy",
        displayName: "displayName",
        scopeLevel: ResourcePolicyScopeLevel.PARTNER,
        scope: partner.id,
        resourceType: ResourcePolicyResourceType.CHARACTER,
        resource: characterId,
        displayOrder: 1,
      });

      // Mock character data response
      (listCharacters as jest.Mock).mockResolvedValue({
        data: [
          {
            id: characterId,
            name: "Updated Character Name",
            type: "PRESET",
            tags: [{ id: "tag1" }, { id: "tag2" }],
          },
        ],
        response: {
          status: 200,
        },
      });

      await resourcePolicyScheduleService.syncResourcePolicyData();
      const result = await resourcePolicyService.get(resourcePolicy.id);

      expect(result?.title).toBe("Updated Character Name");
      expect(result?.filters).toEqual([
        "type:PRESET",
        "tagId:tag1",
        "tagId:tag2",
      ]);
    });

    it("should delete policy when character not found", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner 2",
        loginNsKey: "test-partner-2",
        loginEmailDomain: "test2.com",
      });

      const characterId = new ObjectId().toString();
      const resourcePolicy = await resourcePolicyService.create({
        title: "resource-policy",
        displayName: "displayName",
        scopeLevel: ResourcePolicyScopeLevel.PARTNER,
        scope: partner.id,
        resourceType: ResourcePolicyResourceType.CHARACTER,
        resource: characterId,
        displayOrder: 1,
      });

      // Mock empty character data response (character not found)
      (listCharacters as jest.Mock).mockResolvedValue({
        data: [],
        response: {
          status: 200,
        },
      });

      await resourcePolicyScheduleService.syncResourcePolicyData();
      const result = await resourcePolicyService.get(resourcePolicy.id);

      // Should be deleted when character not found
      expect(result).toBeNull();
    });

    it("should handle API error response", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner 3",
        loginNsKey: "test-partner-3",
        loginEmailDomain: "test3.com",
      });

      const characterId = new ObjectId().toString();
      const resourcePolicy = await resourcePolicyService.create({
        title: "resource-policy",
        displayName: "displayName",
        scopeLevel: ResourcePolicyScopeLevel.PARTNER,
        scope: partner.id,
        resourceType: ResourcePolicyResourceType.CHARACTER,
        resource: characterId,
        displayOrder: 1,
      });

      // Mock API error response
      (listCharacters as jest.Mock).mockResolvedValue({
        data: [],
        response: {
          status: 500,
        },
      });

      await resourcePolicyScheduleService.syncResourcePolicyData();
      const result = await resourcePolicyService.get(resourcePolicy.id);

      // Should remain unchanged
      expect(result?.title).toBe("resource-policy");
    });
  });
});
