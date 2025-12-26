import { faker } from "@faker-js/faker";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { AccessPolicyService } from "src/access-policy";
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
import { Figurine, FigurineSchema, FigurineService } from "src/figurine";
import { CreateFigurineDto } from "src/figurine/dto/create-figurine.dto";
import { GearCheckInRecordService } from "src/gear-check-in-record/gear-check-in-record.service";
import { Label, LabelSchema } from "src/label/entities/label.entity";
import { MembershipService } from "src/membership";
import { Tag, TagSchema, TagService } from "src/tag";
import { Trigger, TriggerSchema } from "src/trigger/entities/trigger.entity";
import { TunedLLM, TunedLLMSchema, TunedLLMService } from "src/tuned-llm";
import { UserService } from "src/user/user.service";
import { VirtualDeviceService } from "src/virtual-device/virtual-device.service";
import { Voice, VoiceSchema, VoiceService } from "src/voice";

import { CreateUserFigurineTokenDto } from "./dto/create-user-figurine-token.dto";
import { UpdateUserFigurineTokenDto } from "./dto/update-user-figurine-token.dto";
import {
  UserFigurineToken,
  UserFigurineTokenSchema,
} from "./entities/user-figurine-token.entity";
import { UserFigurineTokenService } from "./user-figurine-token.service";

const mockCharacter = (name: string, series = []): CreateCharacterDto => ({
  type: CharacterType.IP,
  animator: {
    name: "Test character animator",
    avatar: "https://picsum.photos/200",
  },
  bgColor: "#fff",
  designer: {
    name: "Test character designer",
    avatar: "https://picsum.photos/200",
  },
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
});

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

const mockUserFigurineToken = (
  figurineId: string,
  owner: string = new ObjectId().toString(),
): CreateUserFigurineTokenDto => ({
  figurineId,
  owner,
});

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-user-figurine-token-service-test`;

describe("UserFigurineTokenService", () => {
  let userFigurineTokenService: UserFigurineTokenService;
  let characterService: CharacterService;
  let figurineService: FigurineService;
  let mongoConnection: Connection;
  let userFigurineTokenModel: Model<UserFigurineToken>;
  let figurineModel: Model<Figurine>;
  let characterModel: Model<Character>;
  let voiceModel: Model<Voice>;
  let tunedLLMModel: Model<TunedLLM>;
  let tagModel: Model<Tag>;
  let chatTopicModel: Model<ChatTopic>;
  let labelModel: Model<Label>;
  let triggerModel: Model<Trigger>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    userFigurineTokenModel = mongoConnection.model<UserFigurineToken>(
      UserFigurineToken.name,
      UserFigurineTokenSchema,
    );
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
    chatTopicModel = mongoConnection.model<ChatTopic>(
      ChatTopic.name,
      ChatTopicSchema,
    );
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);
    triggerModel = mongoConnection.model<Trigger>(Trigger.name, TriggerSchema);

    const module: TestingModule = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [
        UserFigurineTokenService,
        {
          provide: getModelToken(UserFigurineToken.name),
          useValue: userFigurineTokenModel,
        },
        FigurineService,
        {
          provide: getModelToken(Figurine.name),
          useValue: figurineModel,
        },
        UserService,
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
        ChatTopicService,
        {
          provide: getModelToken(ChatTopic.name),
          useValue: chatTopicModel,
        },
        {
          provide: getModelToken(Label.name),
          useValue: labelModel,
        },
        {
          provide: getModelToken(Trigger.name),
          useValue: triggerModel,
        },
        {
          provide: MembershipService,
          useValue: { get: jest.fn() },
        },
        {
          provide: GearCheckInRecordService,
          useValue: {
            create: jest.fn(),
          },
        },
        {
          provide: VirtualDeviceService,
          useValue: {
            getByGearId: jest.fn(),
          },
        },
        {
          provide: AccessPolicyService,
          useValue: { rebuildFromUFT: jest.fn() },
        },
      ],
    }).compile();

    userFigurineTokenService = module.get<UserFigurineTokenService>(
      UserFigurineTokenService,
    );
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
    expect(userFigurineTokenService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createUserFigurineToken", () => {
    it("should create a userFigurineToken", async () => {
      const character = await characterService.create(
        mockCharacter("character-name-1"),
      );
      const figurine = await figurineService.create(mockFigurine(character.id));
      const toBeCreated = mockUserFigurineToken(figurine.id);
      const userFigurineToken =
        await userFigurineTokenService.create(toBeCreated);
      const { figurineId, ...rest } = toBeCreated;
      expect(userFigurineToken).toBeDefined();
      expect(userFigurineToken).toMatchObject(rest);
      expect(userFigurineToken.figurine.id).toBe(figurineId);
    });
  });

  describe("updateUserFigurineToken", () => {
    it("should update a userFigurineToken", async () => {
      const character = await characterService.create(
        mockCharacter("character-name-1"),
      );
      const figurine = await figurineService.create(mockFigurine(character.id));
      const toBeCreated = mockUserFigurineToken(figurine.id);
      const userFigurineToken =
        await userFigurineTokenService.create(toBeCreated);

      const updateDoc: UpdateUserFigurineTokenDto = {
        withdrawableAfter: faker.date.future(),
      };
      const updated = await userFigurineTokenService.update(
        userFigurineToken.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      expect(updated.withdrawableAfter.toISOString()).toBe(
        updateDoc.withdrawableAfter.toISOString(),
      );
    });
  });

  describe("listUserFigurineToken", () => {
    it("should list userFigurineToken", async () => {
      const character = await characterService.create(
        mockCharacter("character-name-1"),
      );
      const figurine = await figurineService.create(mockFigurine(character.id));

      await userFigurineTokenService.create(mockUserFigurineToken(figurine.id));
      await userFigurineTokenService.create(mockUserFigurineToken(figurine.id));
      await userFigurineTokenService.create(mockUserFigurineToken(figurine.id));
      const userFigurineTokens = await userFigurineTokenService.list({});
      expect(userFigurineTokens).toBeDefined();
      expect(userFigurineTokens).toHaveLength(3);
    });
  });

  describe("getUserFigurineToken", () => {
    it("should get a userFigurineToken", async () => {
      const character = await characterService.create(
        mockCharacter("character-name-1"),
      );
      const figurine = await figurineService.create(mockFigurine(character.id));

      const toBeCreated = mockUserFigurineToken(figurine.id);

      const userFigurineToken =
        await userFigurineTokenService.create(toBeCreated);
      const found = await userFigurineTokenService.get(userFigurineToken.id);
      const { figurineId, ...rest } = toBeCreated;
      expect(found).toBeDefined();
      expect(found).toMatchObject(rest);
      expect(found.figurine.id).toBe(figurineId);
    });
  });

  describe("deleteUserFigurineToken", () => {
    it("should delete a userFigurineToken", async () => {
      const character = await characterService.create(
        mockCharacter("character-name-1"),
      );
      const figurine = await figurineService.create(mockFigurine(character.id));

      const toBeCreated = mockUserFigurineToken(figurine.id);
      const userFigurineToken =
        await userFigurineTokenService.create(toBeCreated);
      const deleted = await userFigurineTokenService.delete(
        userFigurineToken.id,
      );
      const { figurineId, ...rest } = toBeCreated;
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(rest);
      expect(deleted.figurine.id).toBe(figurineId);
    });
  });
});
