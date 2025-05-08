import { Test, TestingModule } from "@nestjs/testing";

import { Voice } from "./entities/voice.entity";
import { VoiceController } from "./voice.controller";
import { VoiceService } from "./voice.service";

const mockVoice = (id: string): Voice => ({
  id: id,
  name: "Test voice name",
  voicer: "Test voicer",
  ttsModel: null,
  parameter: "Test voice parameter",
  showcase: "Test voice showcase",
});

describe("VoiceController", () => {
  let controller: VoiceController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VoiceController],
      providers: [
        {
          provide: VoiceService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockVoice("voice-id")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest.fn().mockResolvedValue(mockVoice("voice-id")),
            get: jest.fn().mockResolvedValue(mockVoice("voice-id")),
            update: jest.fn().mockResolvedValue(mockVoice("voice-id")),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<VoiceController>(VoiceController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createVoice", () => {
    it("should create a voice", async () => {
      const toBeCreated = mockVoice("voice-id");
      const voice = await controller.create({
        ...toBeCreated,
        ttsModelId: "",
      });
      expect(voice).toBeDefined();
      expect(voice).toMatchObject(toBeCreated);
    });
  });

  describe("listVoice", () => {
    it("should list voices", async () => {
      const voices = await controller.list({} as any, response);
      expect(voices).toBeDefined();
      expect(voices).toHaveLength(1);
    });
  });

  describe("updateVoice", () => {
    it("should update a voice", async () => {
      const toBeUpdated = mockVoice("voice-id");
      const updated = await controller.update("voice-id", toBeUpdated);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deleteVoice", () => {
    it("should delete a voice", async () => {
      const deleted = await controller.delete("voice-id");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getVoice", () => {
    it("should get a voice", async () => {
      const voice = await controller.get("voice-id");
      expect(voice).toBeDefined();
      expect(voice).toMatchObject(mockVoice("voice-id"));
    });
  });
});
