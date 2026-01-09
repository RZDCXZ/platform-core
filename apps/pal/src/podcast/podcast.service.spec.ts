import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import {
  Character,
  CharacterSchema,
} from "src/character/entities/character.entity";
import {
  ChatTopic,
  ChatTopicSchema,
} from "src/chat-topic/entities/chat-topic.entity";
import { settings } from "src/config";
import { TunedLLM, TunedLLMSchema, TunedLLMService } from "src/tuned-llm";

import { CreatePodcastDto } from "./dto/create-podcast.dto";
import { Podcast, PodcastSchema } from "./entities/podcast.entity";
import { PodcastService } from "./podcast.service";
import { Label, LabelSchema } from "../label/entities/label.entity";

const mockPodcast = (title: string): CreatePodcastDto => ({
  title: title,
  description: "Test podcast description",
  prompt: "Test podcast prompt",
  virtualDeviceCount: 0,
  tunedLLM: new ObjectId().toString(),
  tunedLLMBackup: new ObjectId().toString(),
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-podcast-test`;

describe("podcastService", () => {
  let podcastService: PodcastService;
  let tunedLLMService: TunedLLMService;
  let mongoConnection: Connection;
  let podcastModel: Model<Podcast>;
  let tunedLLMModel: Model<TunedLLM>;
  let labelModel: Model<Label>;
  let characterModel: Model<Character>;
  let chatTopicModel: Model<ChatTopic>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    podcastModel = mongoConnection.model<Podcast>(Podcast.name, PodcastSchema);
    tunedLLMModel = mongoConnection.model<TunedLLM>(
      TunedLLM.name,
      TunedLLMSchema,
    );
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);
    characterModel = mongoConnection.model<Character>(
      Character.name,
      CharacterSchema,
    );
    chatTopicModel = mongoConnection.model<ChatTopic>(
      ChatTopic.name,
      ChatTopicSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PodcastService,
        {
          provide: getModelToken(Podcast.name),
          useValue: podcastModel,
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
          provide: getModelToken(Character.name),
          useValue: characterModel,
        },
        {
          provide: getModelToken(ChatTopic.name),
          useValue: chatTopicModel,
        },
      ],
    }).compile();

    await module.init();

    podcastService = module.get<PodcastService>(PodcastService);
    tunedLLMService = module.get<TunedLLMService>(TunedLLMService);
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
    expect(podcastModel).toBeDefined();
    expect(labelModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createPodcast", () => {
    it("should create a Podcast", async () => {
      const toBeCreated = mockPodcast("podcast-title");

      const podcast = await podcastService.create(toBeCreated);
      expect(podcast).toBeDefined();
      expect(podcast.toObject()).toMatchObject(toBeCreated);
    });
  });

  describe("updatePodcast", () => {
    it("should update a Podcast", async () => {
      const toBeCreated = mockPodcast("podcast-title");
      const podcast = await podcastService.create(toBeCreated);
      const updateDoc = { title: "updated title" };

      const updated = await podcastService.update(podcast.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated.toObject()).toMatchObject({
        ...toBeCreated,
        ...updateDoc,
      });
    });
  });

  describe("listPodcast", () => {
    it("should list Podcasts", async () => {
      await podcastService.create(mockPodcast("podcast-title-1"));
      await podcastService.create(mockPodcast("podcast-title-2"));
      await podcastService.create(mockPodcast("podcast-title-3"));
      const podcasts = await podcastService.list({});
      expect(podcasts).toBeDefined();
      expect(podcasts).toHaveLength(3);
    });
  });

  describe("countPodcast", () => {
    it("should count Podcasts", async () => {
      await podcastService.create(mockPodcast("podcast-title-1"));
      await podcastService.create(mockPodcast("podcast-title-2"));
      await podcastService.create(mockPodcast("podcast-title-3"));
      const count = await podcastService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getPodcast", () => {
    it("should get a Podcast", async () => {
      const toBeCreated = mockPodcast("podcast-title-1");
      const podcast = await podcastService.create(toBeCreated);
      const found = await podcastService.get(podcast.id);
      expect(found).toBeDefined();
      expect(found.toObject()).toMatchObject(toBeCreated);
    });
  });

  describe("deletePodcast", () => {
    it("should delete a Podcast", async () => {
      const toBeCreated = mockPodcast("podcast-title-1");
      const podcast = await podcastService.create(toBeCreated);

      const deleted = await podcastService.delete(podcast.id);
      expect(deleted).toBeDefined();
      expect(deleted.toObject()).toMatchObject(toBeCreated);
    });
  });

  describe.only("test query by openTime", () => {
    beforeEach(async () => {
      await podcastService.create({
        ...mockPodcast("podcast-title-1"),
        settings: {
          openTime: {
            start: "08:00",
            end: "20:00",
          },
        },
      });
      await podcastService.create({
        ...mockPodcast("podcast-title-2"),
        settings: {
          openTime: {
            start: "22:00",
            end: "04:00",
          },
        },
      });
      await podcastService.create({
        ...mockPodcast("podcast-title-3"),
        settings: {
          openTime: {
            start: "16:00",
            end: "23:00",
          },
        },
      });
      await podcastService.create({
        ...mockPodcast("podcast-title-4"),
      });
    });

    it("openTime not overlap", async () => {
      const podcasts = await podcastService.list({
        openTime: { start: "06:00", end: "14:00" },
      });
      expect(podcasts).toBeDefined();
      expect(podcasts).toHaveLength(1);
    });
    it("openTime overlap", async () => {
      const podcasts = await podcastService.list({
        openTime: { start: "22:30", end: "03:00" },
      });
      expect(podcasts).toBeDefined();
      expect(podcasts).toHaveLength(2);
    });
  });
  describe("podcastSwitchTunedLLM", () => {
    it("should switch tuned LLM", async () => {
      const toBeCreated = mockPodcast("switchTunedLLM");
      const podcast = await podcastService.create(toBeCreated);
      const updated = await podcastService.switchTunedLLM(podcast.id);
      const found = await podcastService.get(podcast.id);
      expect(podcast.tunedLLM).toBe(found.tunedLLMBackup);
      expect(podcast.tunedLLMBackup).toBe(found.tunedLLM);
    });
  });
});
