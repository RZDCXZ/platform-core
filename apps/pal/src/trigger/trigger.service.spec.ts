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
import {
  Figurine,
  FigurineSchema,
} from "src/figurine/entities/figurine.entity";
import { Label, LabelSchema } from "src/label/entities/label.entity";
import { Tag, TagSchema, TagService } from "src/tag";
import { TunedLLM, TunedLLMSchema, TunedLLMService } from "src/tuned-llm";
import { Voice, VoiceSchema, VoiceService } from "src/voice";

import { Trigger, TriggerSchema, TriggerType } from "./entities/trigger.entity";
import { TriggerService } from "./trigger.service";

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
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-trigger-service-test`;

describe("TriggerService", () => {
  let triggerService: TriggerService;
  let characterService: CharacterService;
  let mongoConnection: Connection;
  let triggerModel: Model<Trigger>;
  let characterModel: Model<Character>;
  let voiceModel: Model<Voice>;
  let tunedLLMModel: Model<TunedLLM>;
  let tagModel: Model<Tag>;
  let figurineModel: Model<Figurine>;
  let chatTopicModel: Model<ChatTopic>;
  let labelModel: Model<Label>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    triggerModel = mongoConnection.model<Trigger>(Trigger.name, TriggerSchema);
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
    figurineModel = mongoConnection.model<Figurine>(
      Figurine.name,
      FigurineSchema,
    );
    chatTopicModel = mongoConnection.model<ChatTopic>(
      ChatTopic.name,
      ChatTopicSchema,
    );
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);

    const module: TestingModule = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [
        TriggerService,
        {
          provide: getModelToken(Trigger.name),
          useValue: triggerModel,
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
          provide: getModelToken(Figurine.name),
          useValue: figurineModel,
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

    triggerService = module.get<TriggerService>(TriggerService);
    characterService = module.get<CharacterService>(CharacterService);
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
    expect(triggerService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createTrigger", () => {
    it("should create a trigger", async () => {
      const character = await characterService.create(
        mockCharacter("character-name-1"),
      );
      const toBeCreated = {
        key: "trigger-key-1",
        type: TriggerType.CHARACTER,
        target: character.id,
      };
      const trigger = await triggerService.create(toBeCreated);
      expect(trigger).toBeDefined();
      expect(trigger).toMatchObject(toBeCreated);
    });
  });

  describe("updateTrigger", () => {
    it("should update a trigger", async () => {
      const character1 = await characterService.create(
        mockCharacter("character-name-1"),
      );
      const toBeCreated = {
        key: "trigger-key-1",
        type: TriggerType.CHARACTER,
        target: character1.id,
      };
      const trigger = await triggerService.create(toBeCreated);

      const character2 = await characterService.create(
        mockCharacter("character-name-2"),
      );
      const updateDoc = {
        key: "trigger-key-2",
        type: TriggerType.CHARACTER,
        target: character2.id,
      };
      const updated = await triggerService.update(trigger.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listTrigger", () => {
    it("should list trigger", async () => {
      const character1 = await characterService.create(
        mockCharacter("character-name-1"),
      );
      const character2 = await characterService.create(
        mockCharacter("character-name-2"),
      );
      const character3 = await characterService.create(
        mockCharacter("character-name-3"),
      );

      await triggerService.create({
        key: "trigger-key-1",
        type: TriggerType.CHARACTER,
        target: character1.id,
      });
      await triggerService.create({
        key: "trigger-key-2",
        type: TriggerType.CHARACTER,
        target: character2.id,
      });
      await triggerService.create({
        key: "trigger-key-3",
        type: TriggerType.CHARACTER,
        target: character3.id,
      });
      const triggers = await triggerService.list({});
      expect(triggers).toBeDefined();
      expect(triggers).toHaveLength(3);
    });
  });

  describe("getTrigger", () => {
    it("should get a trigger", async () => {
      const character = await characterService.create(
        mockCharacter("character-name-1"),
      );
      const toBeCreated = {
        key: "trigger-key-1",
        type: TriggerType.CHARACTER,
        target: character.id,
      };
      const trigger = await triggerService.create(toBeCreated);
      const found = await triggerService.get(trigger.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe("deleteTrigger", () => {
    it("should delete a trigger", async () => {
      const character = await characterService.create(
        mockCharacter("character-name-1"),
      );
      const toBeCreated = {
        key: "trigger-key-1",
        type: TriggerType.CHARACTER,
        target: character.id,
      };
      const trigger = await triggerService.create(toBeCreated);
      const deleted = await triggerService.delete(trigger.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});
