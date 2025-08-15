import { faker } from "@faker-js/faker";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { Partner, PartnerSchema } from "src/partner";

import { CreateLicenseImportRecordDto } from "./dto/create-license-import-record.dto";
import {
  LicenseImportRecord,
  LicenseImportRecordSchema,
  LicenseImportStatus,
} from "./entities/license-import-record.entity";
import { LicenseImportRecordService } from "./license-import-record.service";

// 模拟合作伙伴数据
const mockPartner = () => ({
  name: faker.company.name(),
  loginNsKey: faker.internet.domainName(),
  loginEmailDomain: faker.internet.domainName(),
});

// 模拟许可证导入记录数据
const mockLicenseImportRecord = (
  partnerId?: string,
): CreateLicenseImportRecordDto => ({
  input: faker.system.filePath(),
  filename: faker.system.fileName(),
  partner: partnerId || faker.database.mongodbObjectId(),
});

describe("LicenseImportRecordService", () => {
  let licenseImportRecordService: LicenseImportRecordService;
  let mongoConnection: Connection;
  let licenseImportRecordModel: Model<LicenseImportRecord>;
  let partnerModel: Model<Partner>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-portal-license-import-record-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    licenseImportRecordModel = mongoConnection.model<LicenseImportRecord>(
      LicenseImportRecord.name,
      LicenseImportRecordSchema,
    );
    partnerModel = mongoConnection.model<Partner>(Partner.name, PartnerSchema);

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LicenseImportRecordService,
        {
          provide: getModelToken(LicenseImportRecord.name),
          useValue: licenseImportRecordModel,
        },
        {
          provide: getModelToken(Partner.name),
          useValue: partnerModel,
        },
      ],
    }).compile();

    licenseImportRecordService = module.get<LicenseImportRecordService>(
      LicenseImportRecordService,
    );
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
    expect(licenseImportRecordModel).toBeDefined();
    expect(partnerModel).toBeDefined();
    expect(licenseImportRecordService).toBeDefined();
  });

  describe("createLicenseImportRecord", () => {
    it("should create a license import record with partner", async () => {
      const partner = await partnerModel.create(mockPartner());
      const toBeCreated = mockLicenseImportRecord(partner.id);
      const { partner: partnerId, ...restToBeCreated } = toBeCreated;
      const record = await licenseImportRecordService.create(toBeCreated);

      expect(record).toBeDefined();
      expect(record).toMatchObject(restToBeCreated);
      expect(record.partner.id).toBe(partnerId);
    });
  });

  describe("updateLicenseImportRecord", () => {
    it("should update license import record with new partner", async () => {
      // 创建初始记录
      const partner = await partnerModel.create(mockPartner());
      const record = await licenseImportRecordService.create(
        mockLicenseImportRecord(partner.id),
      );

      // 创建新的合作伙伴
      const newPartner = await partnerModel.create(mockPartner());

      // 更新记录
      const updateDto = {
        status: LicenseImportStatus.SUCCESS,
        partner: newPartner.id,
      };
      const updated = await licenseImportRecordService.update(
        record.id,
        updateDto,
      );

      expect(updated).toBeDefined();
      expect(updated?.status).toBe(updateDto.status);
      expect(updated?.partner.id).toBe(updateDto.partner);
    });
  });

  describe("listLicenseImportRecord", () => {
    it("should list license import records by partner", async () => {
      // 创建合作伙伴
      const partner1 = await partnerModel.create(mockPartner());
      const partner2 = await partnerModel.create(mockPartner());

      // 创建多个记录
      await licenseImportRecordService.create(
        mockLicenseImportRecord(partner1.id),
      );
      await licenseImportRecordService.create(
        mockLicenseImportRecord(partner1.id),
      );
      await licenseImportRecordService.create(
        mockLicenseImportRecord(partner2.id),
      );

      // 按合作伙伴筛选
      const records = await licenseImportRecordService.list({
        partner: partner1.id,
      });
      expect(records).toBeDefined();
      expect(records).toHaveLength(2);
      records.forEach((record) => {
        expect(record.partner.id).toBe(partner1.id);
      });
    });
  });

  describe("countLicenseImportRecord", () => {
    it("should count license import records by partner", async () => {
      // 创建合作伙伴
      const partner = await partnerModel.create(mockPartner());

      // 创建记录
      await licenseImportRecordService.create(
        mockLicenseImportRecord(partner.id),
      );
      await licenseImportRecordService.create(
        mockLicenseImportRecord(partner.id),
      );
      await licenseImportRecordService.create(mockLicenseImportRecord());

      const count = await licenseImportRecordService.count({
        partner: partner.id,
      });
      expect(count).toBeDefined();
      expect(count).toBe(2);
    });
  });

  describe("getLicenseImportRecord", () => {
    it("should get a license import record by id", async () => {
      const created = await licenseImportRecordService.create(
        mockLicenseImportRecord(),
      );
      const found = await licenseImportRecordService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it("should return null for non-existent record", async () => {
      const found = await licenseImportRecordService.get(
        faker.database.mongodbObjectId(),
      );
      expect(found).toBeNull();
    });
  });

  describe("deleteLicenseImportRecord", () => {
    it("should delete a license import record", async () => {
      const record = await licenseImportRecordService.create(
        mockLicenseImportRecord(),
      );
      await licenseImportRecordService.delete(record.id);

      const deleted = await licenseImportRecordModel.findById(record.id);
      expect(deleted).toBeNull();
    });
  });
});
