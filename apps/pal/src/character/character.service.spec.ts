import { faker } from "@faker-js/faker/locale/af_ZA";
import { EventEmitter2, EventEmitterModule } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import {
  ChatTopic,
  ChatTopicSchema,
} from "src/chat-topic/entities/chat-topic.entity";
import { Gender } from "src/common/person";
import { settings } from "src/config";
import {
  EVENT_CHARACTER_CREATED,
  EVENT_CHARACTER_DELETED,
  EVENT_CHARACTER_UPDATED,
} from "src/config/constants";
import {
  Figurine,
  FigurineSchema,
} from "src/figurine/entities/figurine.entity";
import { MqttService } from "src/mqtt/mqtt.service";
import { Tag, TagSchema, TagService } from "src/tag";
import { Trigger, TriggerSchema } from "src/trigger/entities/trigger.entity";
import { TunedLLM, TunedLLMSchema, TunedLLMService } from "src/tuned-llm";
import { Voice, VoiceSchema, VoiceService } from "src/voice";

import {
  CharacterCreatedEvent,
  CharacterDeletedEvent,
  CharacterUpdatedEvent,
} from "./character.events";
import { CharacterListener } from "./character.listener";
import { CharacterService } from "./character.service";
import { CreateCharacterDto } from "./dto/create-character.dto";
import {
  Character,
  CharacterSchema,
  CharacterType,
} from "./entities/character.entity";
import { Label, LabelSchema } from "../label/entities/label.entity";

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
  voiceBackupId: new ObjectId().toString(),
  tunedLLMId: new ObjectId().toString(),
  tunedLLMBackupId: new ObjectId().toString(),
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

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-character-test`;

describe("CharacterService", () => {
  let characterService: CharacterService;
  let voiceService: VoiceService;
  let tunedLLMService: TunedLLMService;
  let tagService: TagService;
  let mongoConnection: Connection;
  let characterModel: Model<Character>;
  let voiceModel: Model<Voice>;
  let tunedLLMModel: Model<TunedLLM>;
  let tagModel: Model<Tag>;
  let labelModel: Model<Label>;
  let triggerModel: Model<Trigger>;
  let figurineModel: Model<Figurine>;
  let chatTopicModel: Model<ChatTopic>;
  let eventEmitter: EventEmitter2;
  let characterListener: CharacterListener;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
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
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);
    triggerModel = mongoConnection.model<Trigger>(Trigger.name, TriggerSchema);
    figurineModel = mongoConnection.model<Figurine>(
      Figurine.name,
      FigurineSchema,
    );
    chatTopicModel = mongoConnection.model<ChatTopic>(
      ChatTopic.name,
      ChatTopicSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [
        CharacterService,
        CharacterListener,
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
          provide: getModelToken(Label.name),
          useValue: labelModel,
        },
        {
          provide: getModelToken(Trigger.name),
          useValue: triggerModel,
        },
        {
          provide: getModelToken(Figurine.name),
          useValue: figurineModel,
        },
        {
          provide: getModelToken(ChatTopic.name),
          useValue: chatTopicModel,
        },
        {
          provide: "MQTT_CLIENT",
          useValue: {
            emit: jest.fn(),
          },
        },
        {
          provide: MqttService,
          useValue: {
            publish: jest.fn(),
          },
        },
      ],
    }).compile();

    await module.init();

    characterService = module.get<CharacterService>(CharacterService);
    voiceService = module.get<VoiceService>(VoiceService);
    tunedLLMService = module.get<TunedLLMService>(TunedLLMService);
    tagService = module.get<TagService>(TagService);
    characterListener = module.get<CharacterListener>(CharacterListener);
    eventEmitter = module.get<EventEmitter2>(EventEmitter2);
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
    jest.clearAllMocks();
  });

  it("should be defined", () => {
    expect(characterModel).toBeDefined();
    expect(voiceModel).toBeDefined();
    expect(tunedLLMModel).toBeDefined();
    expect(tagModel).toBeDefined();
    expect(labelModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createCharacter", () => {
    it("should create a character and trigger event handler", async () => {
      const toBeCreated = mockCharacter("character-name");
      const tag = await tagService.create({
        name: "tag-name",
        color: "red",
      });
      toBeCreated.tagIds = [tag.id];

      const emitSpy = jest.spyOn(eventEmitter, "emit");
      const handleCreatedSpy = jest.spyOn(
        characterListener,
        "handleCharacterCreatedEvent",
      );

      const character = await characterService.create(toBeCreated);
      expect(character).toBeDefined();

      const { voiceId, tunedLLMId, tunedLLMBackupId, voiceBackupId, ...rest } =
        toBeCreated;
      delete rest.tagIds;
      expect(character).toMatchObject({
        ...rest,
        voice: await voiceService.get(voiceId),
        voiceBackup: await voiceService.get(voiceBackupId),
        tunedLLM: await tunedLLMService.get(tunedLLMId),
        tunedLLMBackup: await tunedLLMService.get(tunedLLMBackupId),
        tags: [tag.toJSON()],
      });
      expect(emitSpy).toHaveBeenCalledWith(
        EVENT_CHARACTER_CREATED,
        expect.any(CharacterCreatedEvent),
      );
      expect(handleCreatedSpy).toHaveBeenCalledWith(
        expect.any(CharacterCreatedEvent),
      );
    }, 30000);
  });

  describe("updateCharacter", () => {
    it("should update a character and trigger event handler", async () => {
      const toBeCreated = mockCharacter("character-name");
      const character = await characterService.create(toBeCreated);
      const updateDoc = { name: "updated name" };

      const emitSpy = jest.spyOn(eventEmitter, "emit");
      const handleUpdatedSpy = jest.spyOn(
        characterListener,
        "handleCharacterUpdatedEvent",
      );

      const updated = await characterService.update(character.id, updateDoc);
      expect(updated).toBeDefined();
      const { voiceId, tunedLLMId, tunedLLMBackupId, voiceBackupId, ...rest } =
        toBeCreated;
      delete rest.tagIds;

      expect(character).toMatchObject({
        ...rest,
        voice: await voiceService.get(voiceId),
        voiceBackup: await voiceService.get(voiceBackupId),
        tunedLLM: await tunedLLMService.get(tunedLLMId),
        tunedLLMBackup: await tunedLLMService.get(tunedLLMBackupId),
      });
      expect(emitSpy).toHaveBeenCalledWith(
        EVENT_CHARACTER_UPDATED,
        expect.any(CharacterUpdatedEvent),
      );
      expect(handleUpdatedSpy).toHaveBeenCalledWith(
        expect.any(CharacterUpdatedEvent),
      );
    });
  });

  describe("listCharacter", () => {
    it("should list characters", async () => {
      await characterService.create(mockCharacter("character-name-1"));
      await characterService.create(mockCharacter("character-name-2"));
      await characterService.create(mockCharacter("character-name-3"));
      let characters = await characterService.list({});
      expect(characters).toBeDefined();
      expect(characters).toHaveLength(3);

      const series1 = faker.number.int({
        min: 1,
        max: 500,
      });
      const series2 = faker.number.int({
        min: 1,
        max: 500,
      });

      // list by seriesId
      const toBeCreated = mockCharacter("character-name-4", [series1, series2]);

      await characterService.create(toBeCreated);

      characters = await characterService.list({ series: [series2] });
      expect(characters).toBeDefined();
      expect(characters).toHaveLength(1);
    });

    it("should list characters with _ne", async () => {
      const mockCharacter1 = mockCharacter("character-name-1", [100, 200]);
      const mockCharacter2 = mockCharacter("character-name-2", [300, 400]);
      await characterService.create(mockCharacter1);
      await characterService.create(mockCharacter2);

      let characters = await characterService.list({
        tunedLLMId_ne: mockCharacter1.tunedLLMId,
      });

      expect(characters).toHaveLength(1);

      characters = await characterService.list({
        voiceIdId_ne: mockCharacter2.voiceId,
      });

      expect(characters).toHaveLength(1);
    });

    it("should list characters with _nin", async () => {
      const tag1 = await tagService.create({
        name: "tag1",
        color: "red",
      });
      const tag2 = await tagService.create({
        name: "tag2",
        color: "blue",
      });
      const tag3 = await tagService.create({
        name: "tag3",
        color: "green",
      });

      await characterService.create({
        ...mockCharacter("character-name-1", [100, 200]),
        tagIds: [tag1.id, tag2.id],
      });

      await characterService.create({
        ...mockCharacter("character-name-2", [300, 400]),
        tagIds: [tag3.id],
      });

      let characters = await characterService.list({
        tagIds_nin: [tag1.id],
      });
      expect(characters).toHaveLength(1);

      characters = await characterService.list({
        tagIds_nin: [tag2.id, tag3.id],
      });

      expect(characters).toHaveLength(0);

      characters = await characterService.list({
        series_nin: [100],
      });

      expect(characters).toHaveLength(1);

      characters = await characterService.list({
        series_nin: [100, 400],
      });

      expect(characters).toHaveLength(0);
    });
  });

  describe("countCharacter", () => {
    it("should count characters", async () => {
      await characterService.create(mockCharacter("character-name-1"));
      await characterService.create(mockCharacter("character-name-2"));
      await characterService.create(mockCharacter("character-name-3"));

      const count = await characterService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getCharacter", () => {
    it("should get a character", async () => {
      const toBeCreated = mockCharacter("character-name-1");
      const character = await characterService.create(toBeCreated);
      const found = await characterService.get(character.id);
      expect(found).toBeDefined();
      const { voiceId, tunedLLMId, tunedLLMBackupId, voiceBackupId, ...rest } =
        toBeCreated;
      delete rest.tagIds;
      expect(found).toMatchObject({
        ...rest,
        voice: await voiceService.get(voiceId),
        voiceBackup: await voiceService.get(voiceBackupId),
        tunedLLM: await tunedLLMService.get(tunedLLMId),
        tunedLLMBackup: await tunedLLMService.get(tunedLLMBackupId),
      });
    });
  });

  describe("deleteCharacter", () => {
    it("should delete a character and trigger event handler ", async () => {
      const toBeCreated = mockCharacter("character-name-1");
      const character = await characterService.create(toBeCreated);

      const emitSpy = jest.spyOn(eventEmitter, "emit");
      const handleDeletedSpy = jest.spyOn(
        characterListener,
        "handleCharacterDeletedEvent",
      );

      const deleted = await characterService.delete(character.id);
      expect(deleted).toBeDefined();
      expect(emitSpy).toHaveBeenCalledWith(
        EVENT_CHARACTER_DELETED,
        expect.any(CharacterDeletedEvent),
      );
      expect(handleDeletedSpy).toHaveBeenCalledWith(
        expect.any(CharacterDeletedEvent),
      );

      const { voiceId, tunedLLMId, tunedLLMBackupId, voiceBackupId, ...rest } =
        toBeCreated;
      delete rest.tagIds;
      expect(deleted).toMatchObject({
        ...rest,
        voice: await voiceService.get(voiceId),
        voiceBackup: await voiceService.get(voiceBackupId),
        tunedLLM: await tunedLLMService.get(tunedLLMId),
        tunedLLMBackup: await tunedLLMService.get(tunedLLMBackupId),
      });
    });
  });

  describe("updateDeviceNum", () => {
    it("should update device num", async () => {
      const toBeCreated = mockCharacter("111");
      const character = await characterService.create(toBeCreated);
      const updated = await characterService.updateDeviceNum(character.id, 10);
      expect(updated).toBeDefined();
      expect(updated.deviceNum).toBe(10);
    });
  });

  describe("switchTunedLLM", () => {
    it("should switch tuned LLM", async () => {
      const toBeCreated = mockCharacter("switchTunedLLM");
      const character = await characterService.create(toBeCreated);
      await characterService.switchTunedLLM(character.id);
      const found = await characterService.get(character.id);
      expect(character.tunedLLM).toBe(found.tunedLLMBackup);
      expect(character.tunedLLMBackup).toBe(found.tunedLLM);
    });
  });

  describe("switchVoice", () => {
    it("should switch voice", async () => {
      const toBeCreated = mockCharacter("switchVoice");
      const character = await characterService.create(toBeCreated);
      await characterService.switchVoice(character.id);
      const found = await characterService.get(character.id);
      expect(character.voice).toBe(found.voiceBackup);
      expect(character.voiceBackup).toBe(found.voice);
    });
  });
});
