import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { CreatePresetPromptDto } from "@repo/shared-module/preset-prompt/dto/create-preset-prompt.dto";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import {
  PresetPrompt,
  PresetPromptSchema,
} from "./entities/preset-prompt.entity";
import { PresetPromptService } from "./preset-prompt.service";

const mockPresetPrompt = (title: string): CreatePresetPromptDto => ({
  title,
  prompt: "Test preset prompt",
  icon: "Test preset prompt icon",
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-preset-prompt-test`;

describe("PresetPromptService", () => {
  let presetPromptService: PresetPromptService;
  let mongoConnection: Connection;
  let presetPromptModel: Model<PresetPrompt>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    presetPromptModel = mongoConnection.model<PresetPrompt>(
      PresetPrompt.name,
      PresetPromptSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PresetPromptService,
        {
          provide: getModelToken(PresetPrompt.name),
          useValue: presetPromptModel,
        },
      ],
    }).compile();

    presetPromptService = module.get<PresetPromptService>(PresetPromptService);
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
    expect(presetPromptService).toBeDefined();
    expect(presetPromptModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createPresetPrompt", () => {
    it("should create a preset prompt", async () => {
      const toBeCreated = mockPresetPrompt("preset-prompt-id");
      const presetPrompt = await presetPromptService.create(toBeCreated);
      expect(presetPrompt).toBeDefined();
      expect(presetPrompt).toMatchObject(toBeCreated);
    });
  });

  describe("listPresetPrompt", () => {
    it("should list preset prompt", async () => {
      await presetPromptService.create(mockPresetPrompt("preset-prompt-id1"));
      await presetPromptService.create(mockPresetPrompt("preset-prompt-id2"));
      const presetPrompts = await presetPromptService.list({});
      expect(presetPrompts).toBeDefined();
      expect(presetPrompts).toHaveLength(2);
    });
  });

  describe("countPresetPrompt", () => {
    it("should count preset prompt", async () => {
      await presetPromptService.create(mockPresetPrompt("preset-prompt-id1"));
      await presetPromptService.create(mockPresetPrompt("preset-prompt-id2"));
      const count = await presetPromptService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(2);
    });
  });

  describe("getPresetPrompt", () => {
    it("should get preset prompt", async () => {
      const presetPrompt = await presetPromptService.create(
        mockPresetPrompt("preset-prompt-id"),
      );

      const found = await presetPromptService.get(presetPrompt.id);

      expect(found).toBeDefined();
      expect(found).toMatchObject(presetPrompt.toJSON());
    });
  });

  describe("updatePresetPrompt", () => {
    it("should update preset prompt", async () => {
      const presetPrompt = await presetPromptService.create(
        mockPresetPrompt("preset-prompt-id"),
      );
      const updateDoc = { title: "updated title" };
      const updated = await presetPromptService.update(
        presetPrompt.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("deletePresetPrompt", () => {
    it("should delete preset prompt", async () => {
      const presetPrompt = await presetPromptService.create(
        mockPresetPrompt("preset-prompt-id"),
      );
      await presetPromptService.delete(presetPrompt.id);
      const found = await presetPromptService.get(presetPrompt.id);
      expect(found).toBeNull();
    });
  });
});
