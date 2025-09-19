import { Test, TestingModule } from "@nestjs/testing";
import { CreatePresetPromptDto } from "@repo/shared-module/preset-prompt/dto/create-preset-prompt.dto";

import { PresetPromptController } from "./preset-prompt.controller";
import { PresetPromptService } from "./preset-prompt.service";

const mockPresetPrompt = (title: string): CreatePresetPromptDto => ({
  title,
  prompt: "1234",
  icon: "1234",
});

describe("PresetPromptController", () => {
  let controller: PresetPromptController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PresetPromptController],
      providers: [
        {
          provide: PresetPromptService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockPresetPrompt("title-1")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest.fn().mockResolvedValue(mockPresetPrompt("title-1")),
            get: jest.fn().mockResolvedValue(mockPresetPrompt("title-1")),
            update: jest.fn().mockResolvedValue(mockPresetPrompt("title-1")),
            upsert: jest.fn().mockResolvedValue(mockPresetPrompt("title-1")),
            delete: jest.fn().mockResolvedValue(undefined),
            aggregate: jest.fn().mockResolvedValue({ count: 1 }),
          },
        },
      ],
    }).compile();

    controller = module.get<PresetPromptController>(PresetPromptController);
    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createPresetPrompt", () => {
    it("should create a preset prompt", async () => {
      const toBeCreated = mockPresetPrompt("title-1");
      const presetPrompt = await controller.create(toBeCreated);
      expect(presetPrompt).toBeDefined();
      expect(presetPrompt).toMatchObject(toBeCreated);
    });
  });

  describe("listPresetPrompts", () => {
    it("should list preset prompts", async () => {
      const presetPrompts = await controller.list({} as any, response);
      expect(presetPrompts).toBeDefined();
      expect(presetPrompts).toHaveLength(1);
    });
  });

  describe("getPresetPrompt", () => {
    it("should get preset prompt", async () => {
      const presetPrompt = await controller.get("title-1");
      expect(presetPrompt).toBeDefined();
    });
  });

  describe("updatePresetPrompt", () => {
    it("should update preset prompt", async () => {
      const toBeUpdated = mockPresetPrompt("title-1");
      const updated = await controller.update("title-1", toBeUpdated);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deletePresetPrompt", () => {
    it("should delete preset prompt", async () => {
      const deleted = await controller.delete("title-1");
      expect(deleted).toBeUndefined();
    });
  });
});
