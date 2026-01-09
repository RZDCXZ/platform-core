import { EventEmitter2, EventEmitterModule } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import {
  Character,
  CharacterSchema,
} from "src/character/entities/character.entity";
import { settings } from "src/config";
import {
  EVENT_CHAT_TOPIC_CREATED,
  EVENT_CHAT_TOPIC_DELETED,
  EVENT_CHAT_TOPIC_UPDATED,
} from "src/config/constants";
import { MqttService } from "src/mqtt/mqtt.service";
import { Trigger, TriggerSchema } from "src/trigger/entities/trigger.entity";
import { TunedLLM, TunedLLMSchema, TunedLLMService } from "src/tuned-llm";

import {
  ChatTopicCreatedEvent,
  ChatTopicDeletedEvent,
  ChatTopicUpdatedEvent,
} from "./chat-topic.events";
import { ChatTopicListener } from "./chat-topic.listener";
import { ChatTopicService } from "./chat-topic.service";
import { CreateChatTopicDto } from "./dto/create-chat-topic.dto";
import { UpdateChatTopicDto } from "./dto/update-chat-topic.dto";
import { ChatTopic, ChatTopicSchema } from "./entities/chat-topic.entity";
import { Label, LabelSchema } from "../label/entities/label.entity";

const mockChatTopic = (
  title: string,
  tunedLLMId?: string,
): CreateChatTopicDto => ({
  title,
  subtitle: "subtitle",
  avatarUrl: "avatarUrl",
  coverImageUrl: "coverImageUrl",
  description: "description",
  prompt: "Test chatTopic prompt",
  tunedLLMId: tunedLLMId || new ObjectId().toString(),
  tunedLLMBackupId: new ObjectId().toString(),
  themeColor: "#00ff00",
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
    cover: {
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

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-chat-topic-test`;

describe("ChatTopicService", () => {
  let chatTopicService: ChatTopicService;
  let tunedLLMService: TunedLLMService;
  let mongoConnection: Connection;
  let chatTopicModel: Model<ChatTopic>;
  let tunedLLMModel: Model<TunedLLM>;
  let labelModel: Model<Label>;
  let characterModel: Model<Character>;
  let triggerModel: Model<Trigger>;
  let eventEmitter: EventEmitter2;
  let chatTopicListener: ChatTopicListener;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    chatTopicModel = mongoConnection.model<ChatTopic>(
      ChatTopic.name,
      ChatTopicSchema,
    );
    tunedLLMModel = mongoConnection.model<TunedLLM>(
      TunedLLM.name,
      TunedLLMSchema,
    );
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);
    characterModel = mongoConnection.model<Character>(
      Character.name,
      CharacterSchema,
    );

    triggerModel = mongoConnection.model<Trigger>(Trigger.name, TriggerSchema);
    const module: TestingModule = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [
        ChatTopicService,
        ChatTopicListener,
        {
          provide: getModelToken(ChatTopic.name),
          useValue: chatTopicModel,
        },
        TunedLLMService,
        {
          provide: getModelToken(TunedLLM.name),
          useValue: tunedLLMModel,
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
          provide: getModelToken(Character.name),
          useValue: characterModel,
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

    chatTopicService = module.get<ChatTopicService>(ChatTopicService);
    chatTopicListener = module.get<ChatTopicListener>(ChatTopicListener);
    tunedLLMService = module.get<TunedLLMService>(TunedLLMService);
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
    expect(chatTopicModel).toBeDefined();
    expect(labelModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createChatTopic", () => {
    it("should create a chatTopic and trigger event handler", async () => {
      const toBeCreated = mockChatTopic("title1");

      const emitSpy = jest.spyOn(eventEmitter, "emit");
      const handleCreatedSpy = jest.spyOn(
        chatTopicListener,
        "handleChatTopicCreatedEvent",
      );

      const chatTopic = await chatTopicService.create(toBeCreated);
      expect(chatTopic).toBeDefined();
      const { tunedLLMId, tunedLLMBackupId, ...rest } = toBeCreated;
      expect(chatTopic).toMatchObject({
        ...rest,
        tunedLLM: await tunedLLMService.get(tunedLLMId),
        tunedLLMBackup: await tunedLLMService.get(tunedLLMBackupId),
      });
      expect(emitSpy).toHaveBeenCalledWith(
        EVENT_CHAT_TOPIC_CREATED,
        expect.any(ChatTopicCreatedEvent),
      );
      expect(handleCreatedSpy).toHaveBeenCalledWith(
        expect.any(ChatTopicCreatedEvent),
      );
    });
  });

  describe("updateChatTopic", () => {
    it("should update a chatTopic and trigger event handler", async () => {
      const toBeCreated = mockChatTopic("title1");
      const chatTopic = await chatTopicService.create(toBeCreated);
      const updateDoc: UpdateChatTopicDto = { title: "title2" };

      const emitSpy = jest.spyOn(eventEmitter, "emit");
      const handleUpdatedSpy = jest.spyOn(
        chatTopicListener,
        "handleChatTopicUpdatedEvent",
      );

      const updated = await chatTopicService.update(chatTopic.id, updateDoc);
      expect(updated).toBeDefined();
      const { tunedLLMId, tunedLLMBackupId, ...rest } = toBeCreated;
      expect(updated).toMatchObject({
        ...rest,
        tunedLLM: await tunedLLMService.get(tunedLLMId),
        tunedLLMBackup: await tunedLLMService.get(tunedLLMBackupId),
        ...updateDoc,
      });
      expect(emitSpy).toHaveBeenCalledWith(
        EVENT_CHAT_TOPIC_UPDATED,
        expect.any(ChatTopicUpdatedEvent),
      );
      expect(handleUpdatedSpy).toHaveBeenCalledWith(
        expect.any(ChatTopicUpdatedEvent),
      );
    });
  });

  describe("listChatTopic", () => {
    it("should list chatTopics", async () => {
      await chatTopicService.create(mockChatTopic("title1"));
      await chatTopicService.create(mockChatTopic("title2"));
      await chatTopicService.create(mockChatTopic("title3"));
      const chatTopics = await chatTopicService.list({});
      expect(chatTopics).toBeDefined();
      expect(chatTopics).toHaveLength(3);
    });
  });

  describe("countChatTopic", () => {
    it("should count chatTopics", async () => {
      await chatTopicService.create(mockChatTopic("title1"));
      await chatTopicService.create(mockChatTopic("title2"));
      await chatTopicService.create(mockChatTopic("title3"));
      const count = await chatTopicService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getChatTopic", () => {
    it("should get a chatTopic", async () => {
      const toBeCreated = mockChatTopic("title1");
      const chatTopic = await chatTopicService.create(toBeCreated);
      const found = await chatTopicService.get(chatTopic.id);
      expect(found).toBeDefined();
      const { tunedLLMId, tunedLLMBackupId, ...rest } = toBeCreated;
      expect(found).toMatchObject({
        ...rest,
        tunedLLM: await tunedLLMService.get(tunedLLMId),
        tunedLLMBackup: await tunedLLMService.get(tunedLLMBackupId),
      });
    });
  });

  describe("deleteChatTopic", () => {
    it("should delete a chatTopic and trigger event handler", async () => {
      const toBeCreated = mockChatTopic("title1");
      const chatTopic = await chatTopicService.create(toBeCreated);

      const emitSpy = jest.spyOn(eventEmitter, "emit");
      const handleDeletedSpy = jest.spyOn(
        chatTopicListener,
        "handleChatTopicDeletedEvent",
      );

      const deleted = await chatTopicService.delete(chatTopic.id);
      expect(deleted).toBeDefined();
      const { tunedLLMId, tunedLLMBackupId, ...rest } = toBeCreated;
      expect(deleted).toMatchObject({
        ...rest,
        tunedLLM: await tunedLLMService.get(tunedLLMId),
        tunedLLMBackup: await tunedLLMService.get(tunedLLMBackupId),
      });
      expect(emitSpy).toHaveBeenCalledWith(
        EVENT_CHAT_TOPIC_DELETED,
        expect.any(ChatTopicDeletedEvent),
      );
      expect(handleDeletedSpy).toHaveBeenCalledWith(
        expect.any(ChatTopicDeletedEvent),
      );
    });
  });
  describe("chatTopicSwitchTunedLLM", () => {
    it("should switch tuned LLM", async () => {
      const toBeCreated = mockChatTopic("switchTunedLLM");
      const chatTopic = await chatTopicService.create(toBeCreated);
      const updated = await chatTopicService.switchTunedLLM(chatTopic.id);
      const found = await chatTopicService.get(chatTopic.id);
      expect(chatTopic.tunedLLM).toBe(found.tunedLLMBackup);
      expect(chatTopic.tunedLLMBackup).toBe(found.tunedLLM);
    });
  });
});
