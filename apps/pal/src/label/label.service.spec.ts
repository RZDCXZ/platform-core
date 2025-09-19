import { EventEmitter2 } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { connect, Connection, Model } from "mongoose";

import { CharacterService } from "src/character/character.service";
import {
  Character,
  CharacterSchema,
} from "src/character/entities/character.entity";
import {
  ChatTopic,
  ChatTopicSchema,
} from "src/chat-topic/entities/chat-topic.entity";
import { settings } from "src/config";
import { Figurine, FigurineSchema } from "src/figurine";
import { Podcast, PodcastSchema } from "src/podcast";
import { Trigger, TriggerSchema } from "src/trigger/entities/trigger.entity";
import { Voice, VoiceSchema } from "src/voice/entities/voice.entity";
import { VoiceService } from "src/voice/voice.service";

import { CreateLabelDto } from "./dto/create-label.dto";
import { Label, LabelSchema } from "./entities/label.entity";
import { LabelService } from "./label.service";

const mockLabel = (name: string): CreateLabelDto => ({
  name,
  color: "#afafaf",
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-label-service-test`;

describe("LabelService", () => {
  let labelService: LabelService;
  let mongoConnection: Connection;
  let labelModel: Model<Label>;
  let characterModel: Model<Character>;
  let voiceModel: Model<Voice>;
  let podcastModel: Model<Podcast>;
  let chatTopicModel: Model<ChatTopic>;
  let triggerModel: Model<Trigger>;
  let figurineModel: Model<Figurine>;
  let eventEmitter: EventEmitter2;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);
    characterModel = mongoConnection.model<Character>(
      Character.name,
      CharacterSchema,
    );
    voiceModel = mongoConnection.model<Voice>(Voice.name, VoiceSchema);
    podcastModel = mongoConnection.model<Podcast>(Podcast.name, PodcastSchema);
    chatTopicModel = mongoConnection.model<ChatTopic>(
      ChatTopic.name,
      ChatTopicSchema,
    );
    triggerModel = mongoConnection.model<Trigger>(
      Trigger.name,
      TriggerSchema,
    );
    figurineModel = mongoConnection.model<Figurine>(
      Figurine.name,
      FigurineSchema,
    );
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LabelService,
        {
          provide: getModelToken(Label.name),
          useValue: labelModel,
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
        {
          provide: getModelToken(ChatTopic.name),
          useValue: chatTopicModel,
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
          provide: getModelToken(Podcast.name),
          useValue: podcastModel,
        },
        {
          provide: EventEmitter2,
          useValue: new EventEmitter2(),
        },
      ],
    }).compile();

    labelService = module.get<LabelService>(LabelService);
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
  });

  it("should be defined", () => {
    expect(labelService).toBeDefined();
    expect(characterModel).toBeDefined();
    expect(voiceModel).toBeDefined();
    expect(podcastModel).toBeDefined();
    expect(chatTopicModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createLabel", () => {
    it("should create a label", async () => {
      const toBeCreated = mockLabel("label-name-1");
      const label = await labelService.create(toBeCreated);
      expect(label).toBeDefined();
      expect(label).toMatchObject(toBeCreated);
    });
  });

  describe("listLabels", () => {
    it("should list labels", async () => {
      await labelService.create(mockLabel("label-name-1"));
      await labelService.create(mockLabel("label-name-2"));
      await labelService.create(mockLabel("label-name-3"));
      const label = await labelService.list({});
      expect(label).toBeDefined();
      expect(label).toHaveLength(3);
    });
  });

  describe("countLabels", () => {
    it("should count labels", async () => {
      await labelService.create(mockLabel("label-name-1"));
      await labelService.create(mockLabel("label-name-2"));
      await labelService.create(mockLabel("label-name-3"));
      const count = await labelService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getLabel", () => {
    it("should get a label", async () => {
      const toBeCreated = mockLabel("label-name-1");
      const label = await labelService.create(toBeCreated);
      const found = await labelService.get(label.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe("deleteLabel", () => {
    it("should delete a label", async () => {
      const toBeCreated = mockLabel("label-name-1");
      const label = await labelService.create(toBeCreated);
      const deleted = await labelService.delete(label.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });

  describe("updateLabel", () => {
    it("should update a label", async () => {
      const toBeCreated = mockLabel("label-name-1");
      const label = await labelService.create(toBeCreated);
      const updated = await labelService.update(label.id, {
        name: "update",
        color: "#fffaaa",
      });
      expect(label.id).toEqual(updated.id);
      expect(updated.name).toBe("update");
      expect(updated.color).toBe("#fffaaa");
    });
  });
});
