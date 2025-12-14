import { getCharacter } from "@haivivi/pal-sdk-ts-fetch";
import { getProduct } from "@haivivi/pms-sdk-ts-fetch";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { LoggerModule } from "@repo/shared-module/logger/logger.module";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { Partner, PartnerSchema, PartnerService } from "src/partner";

import { CreateResourcePolicyDto } from "./dto/create-resource-policy.dto";
import {
  ResourcePolicy,
  ResourcePolicyResourceType,
  ResourcePolicyResourceTypeText,
  ResourcePolicySchema,
  ResourcePolicyScopeLevel,
  ResourcePolicyScopeLevelText,
} from "./entities/resource-policy.entity";
import { ResourcePolicyService } from "./resource-policy.service";

const mockResourcePolicy = (
  resource: string,
  scopeLevel: ResourcePolicyScopeLevel = ResourcePolicyScopeLevel.PARTNER,
  scope?: string,
): CreateResourcePolicyDto => ({
  title: "resource-policy",
  displayName: "displayName",
  scopeLevel,
  scope: scope || new ObjectId().toString(),
  resourceType: ResourcePolicyResourceType.CHARACTER,
  resource: resource,
  displayOrder: 2,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-portal-resource-policy-test`;

jest.mock("@haivivi/pal-sdk-ts-fetch", () => ({
  getCharacter: jest.fn(),
}));

jest.mock("@haivivi/pms-sdk-ts-fetch", () => ({
  getProduct: jest.fn(),
}));

describe("ResourcePolicyService", () => {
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
      imports: [LoggerModule.forRoot({ config: "verbose" })],
      providers: [
        ResourcePolicyService,
        {
          provide: getModelToken(ResourcePolicy.name),
          useValue: resourcePolicyModel,
        },
        PartnerService,
        {
          provide: getModelToken(Partner.name),
          useValue: partnerModel,
        },
      ],
    }).compile();

    resourcePolicyService = module.get<ResourcePolicyService>(
      ResourcePolicyService,
    );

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

  describe("createResourcePolicy", () => {
    it("should create a resource policy", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner",
        loginNsKey: "test-partner",
        loginEmailDomain: "test.com",
      });
      const resourceId = new ObjectId().toString();
      const toBeCreated = mockResourcePolicy(
        resourceId,
        ResourcePolicyScopeLevel.PARTNER,
        partner.id,
      );
      const resourcePolicy = await resourcePolicyService.create(toBeCreated);

      expect(resourcePolicy).toBeDefined();
      expect(resourcePolicy).toMatchObject(toBeCreated);
    });

    it("should create a resource policy auto display name", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner",
        loginNsKey: "test-partner-2",
        loginEmailDomain: "test2.com",
      });
      const resourceId = new ObjectId().toString();
      const toBeCreated = mockResourcePolicy(
        resourceId,
        ResourcePolicyScopeLevel.PARTNER,
        partner.id,
      );
      delete toBeCreated.displayName;

      const resourcePolicy = await resourcePolicyService.create(toBeCreated);

      const expectDisplayName = `${ResourcePolicyScopeLevelText[toBeCreated.scopeLevel]} ${toBeCreated.scope} 的 ${ResourcePolicyResourceTypeText[toBeCreated.resourceType]} ${toBeCreated.resource} 的访问策略`;

      expect(resourcePolicy).toBeDefined();
      expect(resourcePolicy.displayName).toBe(expectDisplayName);
    });

    it("should create a resource policy auto character title", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner",
        loginNsKey: "test-partner-3",
        loginEmailDomain: "test3.com",
      });
      const resourceId = new ObjectId().toString();
      const toBeCreated = mockResourcePolicy(
        resourceId,
        ResourcePolicyScopeLevel.PARTNER,
        partner.id,
      );
      delete toBeCreated.title;

      const resourcePolicy = await resourcePolicyService.create(toBeCreated);

      expect(resourcePolicy).toBeDefined();
      expect(resourcePolicy.title).toBe("Test Character");
    });
  });

  describe("updateResourcePolicy", () => {
    it("should update a resource policy", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner",
        loginNsKey: "test-partner-4",
        loginEmailDomain: "test4.com",
      });
      const resourceId = new ObjectId().toString();
      const toBeCreated = mockResourcePolicy(
        resourceId,
        ResourcePolicyScopeLevel.PARTNER,
        partner.id,
      );
      const resourcePolicy = await resourcePolicyService.create(toBeCreated);
      const updateDoc = { title: "Updated Title" };
      const updated = await resourcePolicyService.update(
        resourcePolicy.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      expect(updated?.title).toBe("Updated Title");
    });

    it("should update a resource policy with empty title", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner",
        loginNsKey: "test-partner-5",
        loginEmailDomain: "test5.com",
      });
      const resourceId = new ObjectId().toString();
      const toBeCreated = mockResourcePolicy(
        resourceId,
        ResourcePolicyScopeLevel.PARTNER,
        partner.id,
      );
      const resourcePolicy = await resourcePolicyService.create(toBeCreated);

      const updateDoc = {
        title: "",
        resource: resourceId,
        resourceType: ResourcePolicyResourceType.PRODUCT,
      };
      const updated = await resourcePolicyService.update(
        resourcePolicy.id,
        updateDoc,
      );

      expect(updated).toBeDefined();
      expect(updated?.title).toBe("Test Product");
      expect(updated?.displayName).toBe(toBeCreated.displayName);
    });
  });

  describe("listResourcePolicy", () => {
    it("should list resource policy", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner",
        loginNsKey: "test-partner-6",
        loginEmailDomain: "test6.com",
      });
      const resourceId1 = new ObjectId().toString();
      const resourceId2 = new ObjectId().toString();
      const resourceId3 = new ObjectId().toString();

      await resourcePolicyService.create(
        mockResourcePolicy(
          resourceId1,
          ResourcePolicyScopeLevel.PARTNER,
          partner.id,
        ),
      );
      await resourcePolicyService.create(
        mockResourcePolicy(
          resourceId2,
          ResourcePolicyScopeLevel.PARTNER,
          partner.id,
        ),
      );
      await resourcePolicyService.create(
        mockResourcePolicy(
          resourceId3,
          ResourcePolicyScopeLevel.PARTNER,
          partner.id,
        ),
      );

      const resourcePolicy = await resourcePolicyService.list({});
      expect(resourcePolicy).toBeDefined();
      expect(resourcePolicy).toHaveLength(3);
    });

    it("should list resource policy with [scopeLevel:scope] scopes", async () => {
      const partner1 = await partnerModel.create({
        name: "Test Partner 1",
        loginNsKey: "test-partner-7",
        loginEmailDomain: "test7.com",
      });
      const partner2 = await partnerModel.create({
        name: "Test Partner 2",
        loginNsKey: "test-partner-8",
        loginEmailDomain: "test8.com",
      });

      const resourceId1 = new ObjectId().toString();
      const resourceId2 = new ObjectId().toString();
      const resourceId3 = new ObjectId().toString();

      await resourcePolicyService.create(
        mockResourcePolicy(
          resourceId1,
          ResourcePolicyScopeLevel.PARTNER,
          partner1.id,
        ),
      );
      await resourcePolicyService.create(
        mockResourcePolicy(
          resourceId2,
          ResourcePolicyScopeLevel.PARTNER,
          partner1.id,
        ),
      );
      await resourcePolicyService.create(
        mockResourcePolicy(
          resourceId3,
          ResourcePolicyScopeLevel.PARTNER,
          partner2.id,
        ),
      );

      const result = await resourcePolicyService.list({
        scopes: [`${ResourcePolicyScopeLevel.PARTNER}:${partner1.id}`],
      });
      expect(result).toHaveLength(2);
    });
  });

  describe("countResourcePolicy", () => {
    it("should count resource policy", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner",
        loginNsKey: "test-partner-9",
        loginEmailDomain: "test9.com",
      });
      const resourceId1 = new ObjectId().toString();
      const resourceId2 = new ObjectId().toString();
      const resourceId3 = new ObjectId().toString();

      await resourcePolicyService.create(
        mockResourcePolicy(
          resourceId1,
          ResourcePolicyScopeLevel.PARTNER,
          partner.id,
        ),
      );
      await resourcePolicyService.create(
        mockResourcePolicy(
          resourceId2,
          ResourcePolicyScopeLevel.PARTNER,
          partner.id,
        ),
      );
      await resourcePolicyService.create(
        mockResourcePolicy(
          resourceId3,
          ResourcePolicyScopeLevel.PARTNER,
          partner.id,
        ),
      );

      const count = await resourcePolicyService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getResourcePolicy", () => {
    it("should get a resource policy", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner",
        loginNsKey: "test-partner-10",
        loginEmailDomain: "test10.com",
      });
      const resourceId = new ObjectId().toString();
      const toBeCreated = mockResourcePolicy(
        resourceId,
        ResourcePolicyScopeLevel.PARTNER,
        partner.id,
      );
      const resourcePolicy = await resourcePolicyService.create(toBeCreated);
      const found = await resourcePolicyService.get(resourcePolicy.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe("deleteResourcePolicy", () => {
    it("should delete a resource policy", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner",
        loginNsKey: "test-partner-11",
        loginEmailDomain: "test11.com",
      });
      const resourceId = new ObjectId().toString();
      const toBeCreated = mockResourcePolicy(
        resourceId,
        ResourcePolicyScopeLevel.PARTNER,
        partner.id,
      );
      const resourcePolicy = await resourcePolicyService.create(toBeCreated);
      const deleted = await resourcePolicyService.delete(resourcePolicy.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });

  describe("syncResourcePolicy", () => {
    it("should sync resource policy", async () => {
      const partner = await partnerModel.create({
        name: "Test Partner",
        loginNsKey: "test-partner-12",
        loginEmailDomain: "test12.com",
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

      // Mock updated character data
      (getCharacter as jest.Mock).mockResolvedValueOnce({
        data: {
          id: characterId,
          name: "Updated Character Name",
          type: "PRESET",
          tags: [{ id: "newTag1" }, { id: "newTag2" }],
        },
        response: {
          status: 200,
        },
      });

      await resourcePolicyService.sync(resourcePolicy.id);
      const result = await resourcePolicyService.get(resourcePolicy.id);

      expect(result?.title).toBe("Updated Character Name");
      expect(result?.filters).toEqual([
        "type:PRESET",
        "tagId:newTag1",
        "tagId:newTag2",
      ]);
    });
  });
});
