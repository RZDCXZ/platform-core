import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import {
  Character,
  CharacterSchema,
  CharacterService,
  CharacterType,
} from "src/character";
import { CreateCharacterDto } from "src/character/dto/create-character.dto";
import { ChatTopic, ChatTopicSchema, ChatTopicService } from "src/chat-topic";
import { Gender } from "src/common/person";
import { settings } from "src/config";
import { Label, LabelSchema } from "src/label/entities/label.entity";
import { Tag, TagSchema, TagService } from "src/tag";
import { Trigger, TriggerSchema } from "src/trigger/entities/trigger.entity";
import { TunedLLM, TunedLLMSchema, TunedLLMService } from "src/tuned-llm";
import { Voice, VoiceSchema, VoiceService } from "src/voice";

import { CreateFigurineDto } from "./dto/create-figurine.dto";
import { Figurine, FigurineSchema } from "./entities/figurine.entity";
import { FigurineService } from "./figurine.service";

const mockFigurine = (characterId: string): CreateFigurineDto => ({
  characterId: characterId,
  figure: {
    image: {
      mimeType: "mime_type",
      url: "http://localhost",
      settings: "settings",
    },
    mp4: {
      mimeType: "mime_type",
      url: "http://localhost",
      settings: "settings",
    },
    gif: {
      mimeType: "mime_type",
      url: "http://localhost",
      settings: "settings",
    },
  },
});
const mockCharacter = (name: string, series = []): CreateCharacterDto => ({
  type: CharacterType.IP,
  animator: { name: "Test character animator" },
  bgColor: "#fff",
  designer: { name: "Test character designer" },
  avatar: "https://picsum.photos/200",
  name: name,
  gender: Gender.FEMALE,
  intro: "Test character intro",
  voiceId: new ObjectId().toString(),
  tunedLLMId: new ObjectId().toString(),
  prompt: "Test preset prompts",
  parameter: "Test Character parameter",
  portraitPhotoUrl: "https://picsum.photos/200",
  story: "Test character story",
  tagIds: [],
  series: series,
  mediaAssets: {
    avatar: {
      image: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
      mp4: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
      gif: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
    },
    background: {
      image: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
      mp4: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
      gif: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
    },
    portrait: {
      image: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
      mp4: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
      gif: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
    },
  },
});
const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-figurine-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

describe("FigurineService", () => {
  let figurineService: FigurineService;
  let mongoConnection: Connection;
  let figurineModel: Model<Figurine>;
  let characterService: CharacterService;
  let characterModel: Model<Character>;
  let voiceModel: Model<Voice>;
  let tunedLLMModel: Model<TunedLLM>;
  let tagModel: Model<Tag>;
  let triggerModel: Model<Trigger>;
  let chatTopicModel: Model<ChatTopic>;
  let labelModel: Model<Label>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    figurineModel = mongoConnection.model<Figurine>(
      Figurine.name,
      FigurineSchema,
    );
    characterModel = mongoConnection.model<Character>(
      Character.name,
      CharacterSchema,
    );
    voiceModel = mongoConnection.model<Voice>(Voice.name, VoiceSchema);
    tunedLLMModel = mongoConnection.model<TunedLLM>(
      TunedLLM.name,
      TunedLLMSchema,
    );
    tagModel = mongoConnection.model<Tag>(Tag.name, TagSchema);
    triggerModel = mongoConnection.model<Trigger>(Trigger.name, TriggerSchema);
    chatTopicModel = mongoConnection.model<ChatTopic>(
      ChatTopic.name,
      ChatTopicSchema,
    );
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);
    const module: TestingModule = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [
        FigurineService,
        {
          provide: getModelToken(Figurine.name),
          useValue: figurineModel,
        },
        CharacterService,
        {
          provide: getModelToken(Character.name),
          useValue: characterModel,
        },
        VoiceService,
        {
          provide: getModelToken(Voice.name),
          useValue: voiceModel,
        },
        TunedLLMService,
        {
          provide: getModelToken(TunedLLM.name),
          useValue: tunedLLMModel,
        },
        TagService,
        {
          provide: getModelToken(Tag.name),
          useValue: tagModel,
        },
        {
          provide: getModelToken(Trigger.name),
          useValue: triggerModel,
        },
        ChatTopicService,
        {
          provide: getModelToken(ChatTopic.name),
          useValue: chatTopicModel,
        },
        {
          provide: getModelToken(Label.name),
          useValue: labelModel,
        },
      ],
    }).compile();

    figurineService = module.get<FigurineService>(FigurineService);
    characterService = module.get<CharacterService>(CharacterService);
    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: new ObjectId().toString(),
        ns: settings.init.namespace.key,
        scope: "scope",
      },
    });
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
    expect(figurineModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createFigurine", () => {
    it("should create a figurine", async () => {
      const character = await characterService.create(
        mockCharacter("Test Character"),
      );
      const toBeCreated = mockFigurine(character.id);
      const figurine = await figurineService.create(toBeCreated);

      expect(figurine).toBeDefined();
      const expected = {
        characterId: toBeCreated.characterId,
        figure: toBeCreated.figure,
      };
      expect(expected).toMatchObject(toBeCreated);
    });
  });

  describe("updateFigurine", () => {
    it("should update a figurine", async () => {
      const character = await characterService.create(
        mockCharacter("Test Character"),
      );
      const toBeCreated = mockFigurine(character.id);
      const figurine = await figurineService.create(toBeCreated);
      const updateDoc = {
        figure: {
          image: {
            mimeType: "updated",
            url: "updated",
            settings: "updated",
          },
        },
      };
      const updated = await figurineService.update(figurine.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listFigurine", () => {
    it("should list figurine", async () => {
      const character = await characterService.create(
        mockCharacter("Test Character"),
      );
      await figurineService.create(mockFigurine(character.id));
      await figurineService.create(mockFigurine(character.id));
      await figurineService.create(mockFigurine(character.id));
      const figurine = await figurineService.list({});
      expect(figurine).toBeDefined();
      expect(figurine).toHaveLength(3);
    });
  });

  describe("countFigurine", () => {
    it("should count figurine", async () => {
      const character = await characterService.create(
        mockCharacter("Test Character"),
      );
      await figurineService.create(mockFigurine(character.id));
      await figurineService.create(mockFigurine(character.id));
      await figurineService.create(mockFigurine(character.id));
      const count = await figurineService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getFigurine", () => {
    it("should get a figurine", async () => {
      const character = await characterService.create(
        mockCharacter("Test Character"),
      );
      const toBeCreated = mockFigurine(character.id);
      const figurine = await figurineService.create(toBeCreated);
      const found = await figurineService.get(figurine.id);
      expect(found).toBeDefined();
      const expected = {
        characterId: toBeCreated.characterId,
        figure: toBeCreated.figure,
      };
      expect(expected).toMatchObject(toBeCreated);
    });
  });

  describe("deleteFigurine", () => {
    it("should delete a figurine", async () => {
      const character = await characterService.create(
        mockCharacter("Test Character"),
      );
      const toBeCreated = mockFigurine(character.id);
      const figurine = await figurineService.create(toBeCreated);
      const deleted = await figurineService.delete(figurine.id);
      expect(deleted.id).toBe(figurine.id);
      const found = await figurineModel.findById(figurine.id);
      expect(found).toBeNull();
    });
  });
});
