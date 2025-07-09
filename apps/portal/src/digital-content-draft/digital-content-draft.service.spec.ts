import { faker } from "@faker-js/faker";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import { DigitalContentDraftService } from "./digital-content-draft.service";
import { CreateDigitalContentDraftDto } from "./dto/create-digital-content-draft.dto";
import {
  DigitalContentDraft,
  DigitalContentDraftSchema,
  DigitalContentDraftStatus,
  DigitalContentDraftType,
} from "./entities/digital-content-draft.entity";

const mockDigitalContentDraft = (): CreateDigitalContentDraftDto => ({
  title: faker.string.alphanumeric(),
  url: faker.string.alphanumeric(),
  type: DigitalContentDraftType.AUDIO_TRACK,
  audioTrackMetadata: {
    title: faker.string.alphanumeric(),
  },
});

describe("DigitalContentDraftService", () => {
  let digitalContentDraftService: DigitalContentDraftService;
  let mongoConnection: Connection;
  let digitalContentDraftModel: Model<DigitalContentDraft>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-portal-digitalContentDraft-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    digitalContentDraftModel = mongoConnection.model<DigitalContentDraft>(
      DigitalContentDraft.name,
      DigitalContentDraftSchema,
    );

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DigitalContentDraftService,
        {
          provide: getModelToken(DigitalContentDraft.name),
          useValue: digitalContentDraftModel,
        },
      ],
    }).compile();

    digitalContentDraftService = module.get<DigitalContentDraftService>(
      DigitalContentDraftService,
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
    expect(digitalContentDraftModel).toBeDefined();
    expect(digitalContentDraftService).toBeDefined();
  });

  describe("createDigitalContentDraft", () => {
    it("should create a digitalContentDraft", async () => {
      const toBeCreated = mockDigitalContentDraft();
      const digitalContentDraft =
        await digitalContentDraftService.create(toBeCreated);

      expect(digitalContentDraft).toBeDefined();
      expect(digitalContentDraft).toMatchObject(toBeCreated);
    });
  });

  describe("updateDigitalContentDraft", () => {
    it("should update a digitalContentDraft by id", async () => {
      const digitalContentDraft = await digitalContentDraftService.create(
        mockDigitalContentDraft(),
      );
      const updateDto = {
        status: DigitalContentDraftStatus.REJECTED,
        updateBy: new ObjectId().toString(),
      };
      const updated = await digitalContentDraftService.update(
        digitalContentDraft.id,
        updateDto,
      );

      expect(updated).toBeDefined();
      expect(updated?.status).toBe(updateDto.status);
    });
  });

  describe("listDigitalContentDraft", () => {
    it("should list digitalContentDraft", async () => {
      await digitalContentDraftService.create(mockDigitalContentDraft());
      await digitalContentDraftService.create(mockDigitalContentDraft());
      await digitalContentDraftService.create(mockDigitalContentDraft());

      const digitalContentDrafts = await digitalContentDraftService.list({});
      expect(digitalContentDrafts).toBeDefined();
      expect(digitalContentDrafts).toHaveLength(3);
    });
  });

  describe("countDigitalContentDraft", () => {
    it("should count digitalContentDraft", async () => {
      await digitalContentDraftService.create(mockDigitalContentDraft());
      await digitalContentDraftService.create(mockDigitalContentDraft());
      await digitalContentDraftService.create(mockDigitalContentDraft());

      const count = await digitalContentDraftService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getDigitalContentDraft", () => {
    it("should get a digitalContentDraft by id", async () => {
      const created = await digitalContentDraftService.create(
        mockDigitalContentDraft(),
      );
      const found = await digitalContentDraftService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });
  });

  describe("deleteDigitalContentDraft", () => {
    it("should delete a digitalContentDraft by id", async () => {
      const digitalContentDraft = await digitalContentDraftService.create(
        mockDigitalContentDraft(),
      );
      const deleted = await digitalContentDraftService.delete(
        digitalContentDraft.id,
      );

      expect(deleted).toBeDefined();

      const found = await digitalContentDraftModel.findById(
        digitalContentDraft.id,
      );
      expect(found).toBeDefined();
    });
  });
});
