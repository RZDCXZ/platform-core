import { Test, TestingModule } from "@nestjs/testing";

import { Gender } from "src/common/person";

import { CharacterController } from "./character.controller";
import { CharacterService } from "./character.service";
import { CreateCharacterDto } from "./dto/create-character.dto";
import { Character, CharacterType } from "./entities/character.entity";

const mockCharacter = (id: string): Character => ({
  id: id,
  animator: { name: "Test character animator" },
  bgColor: "#fff",
  designer: { name: "Test character designer" },
  type: CharacterType.IP,
  avatar: "https://picsum.photos/200",
  name: "Test character name",
  gender: Gender.FEMALE,
  intro: "Test character intro",
  voice: null,
  tunedLLM: null,
  deviceNum: 2,
  portraitPhotoUrl: "https://picsum.photos/200",
  prompt: "Test preset prompts",
  parameter: "Test Character parameter",
  story: "Test character story",
  tags: [],
});

const toCreateCharacter = (cha: Character): CreateCharacterDto => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, ...rest } = cha;
  return {
    ...rest,
    tunedLLMId: null,
    voiceId: null,
    tagIds: [],
  };
};

describe("CharacterController", () => {
  let controller: CharacterController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CharacterController],
      providers: [
        {
          provide: CharacterService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockCharacter("character-id")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest.fn().mockResolvedValue(mockCharacter("character-id")),
            get: jest.fn().mockResolvedValue(mockCharacter("character-id")),
            update: jest.fn().mockResolvedValue(mockCharacter("character-id")),
            upsert: jest.fn().mockResolvedValue(mockCharacter("character-id")),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<CharacterController>(CharacterController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createCharacter", () => {
    it("should create a Character", async () => {
      const toBeCreated = toCreateCharacter(mockCharacter("character-id"));
      const character = await controller.create(toBeCreated);
      delete toBeCreated.tunedLLMId;
      delete toBeCreated.voiceId;
      delete toBeCreated.tagIds;
      expect(character).toBeDefined();
      expect(character).toMatchObject(toBeCreated);
    });
  });

  describe("listCharacter", () => {
    it("should list characters", async () => {
      const character = await controller.list({} as any, response);
      expect(character).toBeDefined();
      expect(character).toHaveLength(1);
    });
  });

  describe("updateCharacter", () => {
    it("should update a character", async () => {
      const toBeUpdated = toCreateCharacter(mockCharacter("character-id"));
      const updated = await controller.update("character-id", toBeUpdated);
      delete toBeUpdated.tunedLLMId;
      delete toBeUpdated.voiceId;
      delete toBeUpdated.tagIds;
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deleteCharacter", () => {
    it("should delete a character", async () => {
      const deleted = await controller.delete("character-id");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getCharacter", () => {
    it("should get a character", async () => {
      const character = await controller.get("character-id");
      expect(character).toBeDefined();
      expect(character).toMatchObject(mockCharacter("character-id"));
    });
  });
});
