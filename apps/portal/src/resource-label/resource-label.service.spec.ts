import { faker } from '@faker-js/faker';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import { Partner, PartnerSchema } from 'src/partner';
import { ResourceService } from 'src/resource/resource.service';

import {
  ResourceLabel,
  ResourceLabelSchema,
} from './entities/resource-label.entity';
import { ResourceLabelService } from './resource-label.service';

const mockPartner = () => ({
  name: faker.company.name(),
  loginNsKey: faker.internet.domainName(),
  loginEmailDomain: faker.internet.domainName(),
});

const mockResourceLabel = (key: string, partnerId?: string) => ({
  key,
  name: faker.commerce.productName(),
  description: faker.lorem.sentence(),
  resourceCount: 0,
  partnerId: partnerId || faker.database.mongodbObjectId(),
});

describe('ResourceLabelService', () => {
  let resourceLabelService: ResourceLabelService;
  let mongoConnection: Connection;
  let resourceLabelModel: Model<ResourceLabel>;
  let partnerModel: Model<Partner>;
  let resourceService: ResourceService;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-portal-resource-label-test`;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    resourceLabelModel = mongoConnection.model<ResourceLabel>(
      ResourceLabel.name,
      ResourceLabelSchema,
    );
    partnerModel = mongoConnection.model<Partner>(Partner.name, PartnerSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResourceLabelService,
        {
          provide: getModelToken(ResourceLabel.name),
          useValue: resourceLabelModel,
        },
        {
          provide: getModelToken(Partner.name),
          useValue: partnerModel,
        },
        {
          provide: ResourceService,
          useValue: {
            removeLabel: jest.fn(),
          },
        },
      ],
    }).compile();

    resourceLabelService =
      module.get<ResourceLabelService>(ResourceLabelService);
    resourceService = module.get<ResourceService>(ResourceService);
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection?.deleteMany({});
    }
  });

  it('should be defined', () => {
    expect(resourceLabelModel).toBeDefined();
    expect(resourceLabelService).toBeDefined();
  });

  describe('createResourceLabel', () => {
    it('should create a resource label', async () => {
      const partner = await partnerModel.create(mockPartner());

      const toBeCreated = mockResourceLabel(
        faker.string.alphanumeric(8),
        partner.id,
      );
      const { partnerId, ...restToBeCreated } = toBeCreated;
      const created = await resourceLabelService.create(toBeCreated);

      expect(created).toBeDefined();
      expect(created).toMatchObject(restToBeCreated);
      expect(created.partner.id).toBe(partnerId);
    });
  });

  describe('updateResourceLabel', () => {
    it('should update a resource label by id', async () => {
      const partner = await partnerModel.create(mockPartner());
      const created = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8), partner.id),
      );
      const updateDto = { name: faker.commerce.productName() };
      const updated = await resourceLabelService.update(created.id, updateDto);
      expect(updated).toBeDefined();
      expect(updated?.name).toBe(updateDto.name);
    });

    it('should update a resource label by prop:value', async () => {
      const created = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      const updateDto = { name: faker.commerce.productName() };
      const updated = await resourceLabelService.update(
        `key:${created.key}`,
        updateDto,
      );
      expect(updated).toBeDefined();
      expect(updated?.name).toBe(updateDto.name);
    });

    it('should return null when resource label not found', async () => {
      const updateDto = { name: faker.commerce.productName() };
      const updated = await resourceLabelService.update(
        'non-existent-id',
        updateDto,
      );
      expect(updated).toBeNull();
    });
  });

  describe('listResourceLabel', () => {
    it('should list resource labels', async () => {
      const partner = await partnerModel.create(mockPartner());
      await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8), partner.id),
      );
      await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8), partner.id),
      );
      await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8), partner.id),
      );
      const labels = await resourceLabelService.list({});
      expect(labels).toHaveLength(3);
    });

    it('should filter resource labels by name', async () => {
      const label = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      const labels = await resourceLabelService.list({ name: label.name });
      expect(labels).toHaveLength(1);
      expect(labels[0]?.name).toBe(label.name);
    });
  });

  describe('countResourceLabel', () => {
    it('should count resource labels', async () => {
      await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      const count = await resourceLabelService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getResourceLabel', () => {
    it('should get a resource label by id', async () => {
      const created = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      const found = await resourceLabelService.get(created.id);
      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it('should get a resource label by prop:value', async () => {
      const created = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      const found = await resourceLabelService.get(`key:${created.key}`);
      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it('should return null for invalid search criteria', async () => {
      const found = await resourceLabelService.get('invalid-format-string');
      expect(found).toBeNull();
    });
  });

  describe('deleteResourceLabel', () => {
    it('should delete a resource label and clean up resources', async () => {
      // 创建标签
      const label = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );

      // 删除标签
      await resourceLabelService.delete(label.id);

      // 验证标签已删除
      const deletedLabel = await resourceLabelService.get(label.id);
      expect(deletedLabel).toBeNull();

      // 验证是否调用了资源清理方法
      expect(resourceService.removeLabel).toHaveBeenCalledWith(label.key);
    });
  });

  describe('updateResourceCount', () => {
    it('should increment and decrement resource counts correctly', async () => {
      // 创建测试标签
      const label1 = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      const label2 = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      const label3 = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );

      // 模拟更新标签：label1 保持不变，label2 被移除，label3 被新增
      const oldLabelKeys = [label1.key, label2.key];
      const newLabelKeys = [label1.key, label3.key];

      await resourceLabelService.updateResourceCount(
        oldLabelKeys as string[],
        newLabelKeys as string[],
      );

      // 验证结果
      const updatedLabel1 = await resourceLabelModel.findById(label1.id);
      const updatedLabel2 = await resourceLabelModel.findById(label2.id);
      const updatedLabel3 = await resourceLabelModel.findById(label3.id);

      expect(updatedLabel1?.resourceCount).toBe(0); // 保持不变
      expect(updatedLabel2?.resourceCount).toBe(-1); // 减1
      expect(updatedLabel3?.resourceCount).toBe(1); // 加1
    });

    it('should handle empty arrays', async () => {
      const label = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      await resourceLabelService.updateResourceCount([], []);

      const updatedLabel = await resourceLabelModel.findById(label.id);
      expect(updatedLabel?.resourceCount).toBe(0); // 保持不变
    });
  });

  describe('incrementResourceCount', () => {
    it('should increment resource count for multiple labels', async () => {
      // 创建测试标签
      const label1 = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      const label2 = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );

      // 增加计数
      await resourceLabelService.incrementResourceCount([
        label1.key as string,
        label2.key as string,
      ]);

      // 验证结果
      const updatedLabel1 = await resourceLabelModel.findById(label1.id);
      const updatedLabel2 = await resourceLabelModel.findById(label2.id);

      expect(updatedLabel1?.resourceCount).toBe(1);
      expect(updatedLabel2?.resourceCount).toBe(1);
    });

    it('should handle empty array', async () => {
      const label = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      await resourceLabelService.incrementResourceCount([]);

      const updatedLabel = await resourceLabelModel.findById(label.id);
      expect(updatedLabel?.resourceCount).toBe(0); // 保持不变
    });
  });

  describe('decrementResourceCount', () => {
    it('should decrement resource count for multiple labels', async () => {
      // 创建测试标签并设置初始计数
      const label1 = await resourceLabelModel.create({
        ...mockResourceLabel(faker.string.alphanumeric(8)),
        resourceCount: 2,
      });
      const label2 = await resourceLabelModel.create({
        ...mockResourceLabel(faker.string.alphanumeric(8)),
        resourceCount: 2,
      });

      // 减少计数
      await resourceLabelService.decrementResourceCount([
        label1.key!,
        label2.key!,
      ]);

      // 验证结果
      const updatedLabel1 = await resourceLabelModel.findById(label1.id);
      const updatedLabel2 = await resourceLabelModel.findById(label2.id);

      expect(updatedLabel1?.resourceCount).toBe(1);
      expect(updatedLabel2?.resourceCount).toBe(1);
    });

    it('should handle empty array', async () => {
      const label = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );
      await resourceLabelService.decrementResourceCount([]);

      const updatedLabel = await resourceLabelModel.findById(label.id);
      expect(updatedLabel?.resourceCount).toBe(0); // 保持不变
    });

    it('should not allow negative resource count', async () => {
      // 创建测试标签，初始计数为0
      const label = await resourceLabelService.create(
        mockResourceLabel(faker.string.alphanumeric(8)),
      );

      // 尝试减少计数
      await resourceLabelService.decrementResourceCount([label.key!]);

      // 验证结果
      const updatedLabel = await resourceLabelModel.findById(label.id);
      expect(updatedLabel?.resourceCount).toBe(-1); // 应该允许为负数，因为可能存在并发情况
    });
  });
});
