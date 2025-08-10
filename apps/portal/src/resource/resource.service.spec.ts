import { faker } from "@faker-js/faker";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { Partner, PartnerSchema } from "src/partner";
import { ResourceLabelService } from "src/resource-label";
import {
  ResourceLabel,
  ResourceLabelSchema,
} from "src/resource-label/entities/resource-label.entity";

import { CreateResourceDto } from "./dto/create-resource.dto";
import { Resource, ResourceSchema } from "./entities/resource.entity";
import { ResourceService } from "./resource.service";

// 模拟合作伙伴数据
const mockPartner = () => ({
  name: faker.company.name(),
  loginNsKey: faker.internet.domainName(),
  loginEmailDomain: faker.internet.domainName(),
});

// 模拟资源数据
const mockResource = (partnerId?: string): CreateResourceDto => ({
  name: faker.commerce.productName(),
  url: faker.internet.url(),
  contentType: faker.system.mimeType(),
  labelIds: [new ObjectId().toString(), new ObjectId().toString()],
  partnerId: partnerId || faker.database.mongodbObjectId(),
});

// 模拟资源标签数据
const mockResourceLabel = (id: string, key?: string) => ({
  _id: id,
  key: key || faker.string.alphanumeric(8),
  name: faker.commerce.productName(),
  description: faker.lorem.sentence(),
  resourceCount: 0,
});

describe("ResourceService", () => {
  let resourceService: ResourceService;
  let mongoConnection: Connection;
  let resourceModel: Model<Resource>;
  let resourceLabelModel: Model<ResourceLabel>;
  let partnerModel: Model<Partner>;
  let resourceLabelService: ResourceLabelService;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-portal-resource-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    resourceModel = mongoConnection.model<Resource>(
      Resource.name,
      ResourceSchema,
    );
    resourceLabelModel = mongoConnection.model<ResourceLabel>(
      ResourceLabel.name,
      ResourceLabelSchema,
    );
    partnerModel = mongoConnection.model<Partner>(Partner.name, PartnerSchema);

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResourceService,
        {
          provide: getModelToken(ResourceLabel.name),
          useValue: resourceLabelModel,
        },
        {
          provide: getModelToken(Resource.name),
          useValue: resourceModel,
        },
        {
          provide: getModelToken(Partner.name),
          useValue: partnerModel,
        },
        {
          provide: ResourceLabelService,
          useValue: {
            incrementResourceCount: jest.fn(),
            decrementResourceCount: jest.fn(),
            updateResourceCount: jest.fn(),
            validateLabelIds: jest.fn(),
          },
        },
      ],
    }).compile();

    resourceService = module.get<ResourceService>(ResourceService);
    resourceLabelService =
      module.get<ResourceLabelService>(ResourceLabelService);
  });

  // 所有测试完成后清理数据库连接
  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
  });

  // 每个测试用例后清理数据
  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection?.deleteMany({});
    }
    jest.clearAllMocks();
  });

  // 验证服务和模型是否正确定义
  it("should be defined", () => {
    expect(resourceModel).toBeDefined();
    expect(resourceLabelModel).toBeDefined();
    expect(resourceService).toBeDefined();
    expect(resourceLabelService).toBeDefined();
  });

  describe("createResource", () => {
    it("should create a resource and update label counts", async () => {
      // 创建合作伙伴
      const partner = await partnerModel.create(mockPartner());

      // 创建资源标签
      const toBeCreated = mockResource(partner.id);
      await Promise.all(
        toBeCreated.labelIds!.map((id) =>
          resourceLabelModel.create(mockResourceLabel(id)),
        ),
      );

      // 创建资源
      const resource = await resourceService.create(toBeCreated);
      expect(resource).toBeDefined();

      // 验证资源基本信息
      const { partnerId, labelIds, ...restToBeCreated } = toBeCreated;
      expect(resource).toMatchObject(restToBeCreated);
      expect(resource.partner.id).toBe(partnerId);

      // 验证标签是否被正确关联
      expect(resource.labels).toBeDefined();
      expect(resource.labels?.length).toBe(labelIds!.length);
      resource.labels?.forEach((label) => {
        expect(labelIds).toContain(label.id);
      });

      // 验证标签计数是否更新
      expect(resourceLabelService.incrementResourceCount).toHaveBeenCalledWith(
        labelIds,
      );
    });
  });

  describe("updateResource", () => {
    it("should update resource and adjust label counts", async () => {
      // 创建初始资源和标签
      const toBeCreated = mockResource();
      await Promise.all(
        toBeCreated.labelIds!.map((id) =>
          resourceLabelModel.create(mockResourceLabel(id)),
        ),
      );

      const resource = await resourceService.create(toBeCreated);

      // 创建新标签
      const newLabelId = new ObjectId().toString();
      await resourceLabelModel.create(mockResourceLabel(newLabelId));

      // 更新资源的标签
      const updateDto = {
        labelIds: [toBeCreated.labelIds![0]!, newLabelId],
      };
      const updated = await resourceService.update(resource.id, updateDto);
      expect(updated).toBeDefined();
      expect(updated?.labels?.map((v) => v.id)).toEqual(updateDto.labelIds);

      // 验证标签计数更新
      expect(resourceLabelService.updateResourceCount).toHaveBeenCalledWith(
        resource.labels!.map((v) => v.id),
        updateDto.labelIds,
      );
    });
  });

  describe("deleteResource", () => {
    it("should delete resource and decrease label counts", async () => {
      // 创建资源和标签
      const toBeCreated = mockResource();
      await Promise.all(
        toBeCreated.labelIds!.map((id) =>
          resourceLabelModel.create(mockResourceLabel(id)),
        ),
      );

      const resource = await resourceService.create(toBeCreated);

      // 删除资源
      await resourceService.delete(resource.id);

      // 验证资源是否被删除
      const deletedResource = await resourceModel.findById(resource.id);
      expect(deletedResource).toBeNull();

      // 验证标签计数是否减少
      expect(resourceLabelService.decrementResourceCount).toHaveBeenCalledWith(
        toBeCreated.labelIds,
      );
    });
  });

  describe("listResource", () => {
    it("should list resources with populated labels", async () => {
      // 创建测试数据
      const partner = await partnerModel.create(mockPartner());
      const toBeCreated = mockResource(partner.id);
      await Promise.all(
        toBeCreated.labelIds!.map((id) =>
          resourceLabelModel.create(mockResourceLabel(id)),
        ),
      );

      // 创建多个资源
      await resourceService.create(toBeCreated);
      await resourceService.create(mockResource());
      await resourceService.create(mockResource());

      // 获取资源列表
      const resources = await resourceService.list({});
      expect(resources).toBeDefined();
      expect(resources).toHaveLength(3);

      // 验证标签填充
      const resourceWithLabels = resources.find(
        (r) => r.labels![0]!.id === toBeCreated.labelIds![0],
      );
      expect(resourceWithLabels?.labels).toBeDefined();
      expect(resourceWithLabels?.labels?.length).toBe(
        toBeCreated.labelIds!.length,
      );
    });

    it("should filter resources by contentType", async () => {
      // 创建不同内容类型的资源
      const contentType = "image/jpeg";
      await resourceService.create({
        ...mockResource(),
        contentType,
      });
      await resourceService.create({
        ...mockResource(),
        contentType: "video/mp4",
      });

      // 按内容类型过滤
      const resources = await resourceService.list({ contentType });
      expect(resources).toHaveLength(1);
      resources.forEach((resource) => {
        expect(resource.contentType).toBe(contentType);
      });
    });

    it("should filter resources by contentType_start", async () => {
      // 创建测试数据
      await resourceService.create({
        ...mockResource(),
        contentType: "image/jpeg",
      });
      await resourceService.create({
        ...mockResource(),
        contentType: "image/png",
      });
      await resourceService.create({
        ...mockResource(),
        contentType: "video/mp4",
      });

      await resourceService.create({
        ...mockResource(),
        contentType: "custom/type",
      });

      // 测试前缀匹配
      const resources = await resourceService.list({
        contentType_start: ["image/", "video/"],
      });
      expect(resources).toHaveLength(3);
      resources.forEach((resource) => {
        expect(resource.contentType).toMatch(/^image|video\//);
      });

      // 测试前缀不匹配
      const _resources = await resourceService.list({
        contentType_not_start: ["image/", "video/"],
      });
      expect(_resources).toHaveLength(1);
      _resources.forEach((resource) => {
        expect(resource.contentType).not.toMatch(/^image|video\//);
      });
    });

    it("should filter images but exclude GIFs using combined contentType_start and contentType_not_start", async () => {
      // 创建不同类型的资源
      await resourceService.create({
        ...mockResource(),
        contentType: "image/jpeg",
      });
      await resourceService.create({
        ...mockResource(),
        contentType: "image/png",
      });
      await resourceService.create({
        ...mockResource(),
        contentType: "image/gif",
      });
      await resourceService.create({
        ...mockResource(),
        contentType: "image/webp",
      });
      await resourceService.create({
        ...mockResource(),
        contentType: "video/mp4",
      });
      await resourceService.create({
        ...mockResource(),
        contentType: "application/pdf",
      });

      // 测试图片类型但排除GIF的查询
      const resources = await resourceService.list({
        contentType_start: ["image/"],
        contentType_not_start: ["image/gif"],
      });

      // 应该返回3个图片资源（jpeg, png, webp），但不包括GIF
      expect(resources).toHaveLength(3);
      resources.forEach((resource) => {
        expect(resource.contentType).toMatch(/^image\//);
        expect(resource.contentType).not.toBe("image/gif");
      });

      // 验证返回的具体内容类型
      const contentTypes = resources.map((r) => r.contentType).sort();
      expect(contentTypes).toEqual(["image/jpeg", "image/png", "image/webp"]);
    });
  });

  describe("countResource", () => {
    it("should count resources", async () => {
      // 创建测试数据
      await resourceService.create(mockResource());
      await resourceService.create(mockResource());
      await resourceService.create(mockResource());

      // 验证资源计数
      const count = await resourceService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getResource", () => {
    it("should get a resource with populated labels", async () => {
      // 创建资源和标签
      const toBeCreated = mockResource();
      await Promise.all(
        toBeCreated.labelIds!.map((id) =>
          resourceLabelModel.create(mockResourceLabel(id)),
        ),
      );

      // 创建资源并获取
      const resource = await resourceService.create(toBeCreated);
      const found = await resourceService.get(resource.id);

      // 验证资源和标签
      expect(found).toBeDefined();
      expect(found?.labels).toBeDefined();
      expect(found?.labels?.length).toBe(toBeCreated.labelIds!.length);
    });
  });

  describe("removeLabel", () => {
    it("should remove label from all resources", async () => {
      // 创建测试标签
      const labelId1 = new ObjectId().toString();
      await resourceLabelModel.create(mockResourceLabel(labelId1));
      const labelId2 = new ObjectId().toString();
      await resourceLabelModel.create(mockResourceLabel(labelId2));
      const labelId3 = new ObjectId().toString();
      await resourceLabelModel.create(mockResourceLabel(labelId3));

      // 创建多个使用此标签的资源
      const resource1 = await resourceService.create({
        ...mockResource(),
        labelIds: [labelId1],
      });
      const resource2 = await resourceService.create({
        ...mockResource(),
        labelIds: [labelId1, labelId2],
      });
      const resource3 = await resourceService.create({
        ...mockResource(),
        labelIds: [labelId3], // 不包含要删除的标签
      });

      // 移除标签
      await resourceService.removeLabel(labelId1);

      // 获取更新后的资源
      const updatedResource1 = await resourceModel.findById(resource1.id);
      const updatedResource2 = await resourceModel.findById(resource2.id);
      const updatedResource3 = await resourceModel.findById(resource3.id);

      // 验证标签是否被正确移除
      expect(updatedResource1?.labels?.map((v) => v.id)).not.toContain(
        labelId1,
      );
      expect(updatedResource2?.labels?.map((v) => v.id)).not.toContain(
        labelId1,
      );
      expect(updatedResource3?.labels?.map((v) => v.id)).toEqual(
        resource3.labels?.map((v) => v.id),
      );

      // 验证其他标签是否保持不变
      expect(updatedResource2?.labels?.map((v) => v.id)).toContain(
        resource2.labels![1]!.id,
      );
    });

    it("should handle non-existent label", async () => {
      const toBeCreated = mockResource();
      await Promise.all(
        toBeCreated.labelIds!.map((id) =>
          resourceLabelModel.create(mockResourceLabel(id)),
        ),
      );

      // 创建测试资源
      const resource = await resourceService.create(toBeCreated);

      // 尝试移除不存在的标签
      const nonExistentLabel = new ObjectId().toString();
      await resourceService.removeLabel(nonExistentLabel);

      // 验证资源未被修改
      const updatedResource = await resourceModel.findById(resource.id);
      expect(updatedResource?.labels?.map((v) => v.id)).toEqual(
        resource.labels?.map((v) => v.id),
      );
    });
  });
});
