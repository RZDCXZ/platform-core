import { faker } from "@faker-js/faker";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { Partner, PartnerSchema } from "src/partner";

import { CreateERPSyncRecordDto } from "./dto/create-erp-sync-record.dto";
import {
  ERPSyncRecord,
  ERPSyncRecordSchema,
  SyncSource,
  SyncStatus,
} from "./entities/erp-sync-record.entity";
import { ERPSyncRecordService } from "./erp-sync-record.service";

// 模拟合作伙伴数据
const mockPartner = () => ({
  name: faker.company.name(),
  loginNsKey: faker.internet.domainName(),
  loginEmailDomain: faker.internet.domainName(),
});

// 模拟同步记录数据
const mockERPSyncRecord = (partnerId?: string): CreateERPSyncRecordDto => ({
  input: faker.system.filePath(),
  filename: faker.system.fileName(),
  source: faker.helpers.arrayElement([SyncSource.WDT]),
  partnerId: partnerId || faker.database.mongodbObjectId(),
});

describe("ERPSyncRecordService", () => {
  let erpSyncRecordService: ERPSyncRecordService;
  let mongoConnection: Connection;
  let erpSyncRecordModel: Model<ERPSyncRecord>;
  let partnerModel: Model<Partner>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-portal-erp-sync-record-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    erpSyncRecordModel = mongoConnection.model<ERPSyncRecord>(
      ERPSyncRecord.name,
      ERPSyncRecordSchema,
    );
    partnerModel = mongoConnection.model<Partner>(Partner.name, PartnerSchema);

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ERPSyncRecordService,
        {
          provide: getModelToken(ERPSyncRecord.name),
          useValue: erpSyncRecordModel,
        },
        {
          provide: getModelToken(Partner.name),
          useValue: partnerModel,
        },
      ],
    }).compile();

    erpSyncRecordService =
      module.get<ERPSyncRecordService>(ERPSyncRecordService);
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
  });

  // 验证服务和模型是否正确定义
  it("should be defined", () => {
    expect(erpSyncRecordModel).toBeDefined();
    expect(partnerModel).toBeDefined();
    expect(erpSyncRecordService).toBeDefined();
  });

  describe("createERPSyncRecord", () => {
    it("should create a sync record with partner", async () => {
      const partner = await partnerModel.create(mockPartner());
      const toBeCreated = mockERPSyncRecord(partner.id);
      const { partnerId, ...restToBeCreated } = toBeCreated;
      const record = await erpSyncRecordService.create(toBeCreated);

      expect(record).toBeDefined();
      expect(record).toMatchObject(restToBeCreated);
      expect(record.partner.id).toBe(partnerId);
    });
  });

  describe("updateERPSyncRecord", () => {
    it("should update sync record with new partner", async () => {
      // 创建初始记录
      const partner = await partnerModel.create(mockPartner());
      const record = await erpSyncRecordService.create(
        mockERPSyncRecord(partner.id),
      );

      // 创建新的合作伙伴
      const newPartner = await partnerModel.create(mockPartner());

      // 更新记录
      const updateDto = {
        status: SyncStatus.SUCCESS,
        partnerId: newPartner.id,
      };
      const updated = await erpSyncRecordService.update(record.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.status).toBe(updateDto.status);
      expect(updated?.partner.id).toBe(updateDto.partnerId);
    });
  });

  describe("listERPSyncRecord", () => {
    it("should list sync records by partner", async () => {
      // 创建合作伙伴
      const partner1 = await partnerModel.create(mockPartner());
      const partner2 = await partnerModel.create(mockPartner());

      // 创建多个记录
      await erpSyncRecordService.create(mockERPSyncRecord(partner1.id));
      await erpSyncRecordService.create(mockERPSyncRecord(partner1.id));
      await erpSyncRecordService.create(mockERPSyncRecord(partner2.id));

      // 按合作伙伴筛选
      const records = await erpSyncRecordService.list({
        partnerId: partner1.id,
      });
      expect(records).toBeDefined();
      expect(records).toHaveLength(2);
      records.forEach((record) => {
        expect(record.partner.id).toBe(partner1.id);
      });
    });
  });

  describe("countERPSyncRecord", () => {
    it("should count sync records by partner", async () => {
      // 创建合作伙伴
      const partner = await partnerModel.create(mockPartner());

      // 创建记录
      await erpSyncRecordService.create(mockERPSyncRecord(partner.id));
      await erpSyncRecordService.create(mockERPSyncRecord(partner.id));
      await erpSyncRecordService.create(mockERPSyncRecord());

      const count = await erpSyncRecordService.count({ partnerId: partner.id });
      expect(count).toBeDefined();
      expect(count).toBe(2);
    });
  });

  describe("getERPSyncRecord", () => {
    it("should get a sync record by id", async () => {
      const created = await erpSyncRecordService.create(mockERPSyncRecord());
      const found = await erpSyncRecordService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it("should return null for non-existent record", async () => {
      const found = await erpSyncRecordService.get(
        faker.database.mongodbObjectId(),
      );
      expect(found).toBeNull();
    });
  });

  describe("deleteERPSyncRecord", () => {
    it("should delete a sync record", async () => {
      const record = await erpSyncRecordService.create(mockERPSyncRecord());
      await erpSyncRecordService.delete(record.id);

      const deleted = await erpSyncRecordModel.findById(record.id);
      expect(deleted).toBeNull();
    });
  });
});
