import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getNamespace, getUser } from "@haivivi/auth-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { Album, AlbumSchema, AlbumService } from "src/album";
import {
  AudioTrack,
  AudioTrackSchema,
  AudioTrackService,
} from "src/audio-track";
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
import { Order, OrderDocument, OrderSchema, OrderService } from "src/order";
import { Plan, PlanSchema, PlanService } from "src/plan";
import { Playlist, PlaylistSchema } from "src/playlist";
import { Podcast, PodcastSchema, PodcastService } from "src/podcast";
import { Tag, TagSchema, TagService } from "src/tag";
import { Trigger, TriggerSchema } from "src/trigger/entities/trigger.entity";
import { TunedLLM, TunedLLMSchema, TunedLLMService } from "src/tuned-llm";
import { UserService } from "src/user";
import {
  UserFigurineToken,
  UserFigurineTokenSchema,
} from "src/user-figurine-token/entities/user-figurine-token.entity";
import {
  VirtualDevice,
  VirtualDeviceSchema,
  VirtualDeviceService,
} from "src/virtual-device";
import { Voice, VoiceSchema, VoiceService } from "src/voice";

import { AccessPolicyScheduleService } from "./access-policy.schedule.service";
import { AccessPolicyService } from "./access-policy.service";
import {
  AccessPolicy,
  AccessPolicySchema,
  ResourceType,
  ScopeLevel,
} from "./entities/access-policy.entity";

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-access-policy-schedule-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getNamespace: jest.fn(),
  getUser: jest.fn(),
}));

jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  getProjectGear: jest.fn(),
}));

const mockCharacter = (name: string, tagIds: string[]): CreateCharacterDto => ({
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
  tagIds: tagIds,
  series: [],
});

describe("AccessPolicyScheduleService", () => {
  let accessPolicyScheduleService: AccessPolicyScheduleService;
  let accessPolicyService: AccessPolicyService;
  let characterService: CharacterService;
  let tagService: TagService;
  let mongoConnection: Connection;
  let accessPolicyModel: Model<AccessPolicy>;
  let characterModel: Model<Character>;
  let voiceModel: Model<Voice>;
  let tunedLLMModel: Model<TunedLLM>;
  let tagModel: Model<Tag>;
  let virtualDeviceModel: Model<VirtualDevice>;
  let orderModel: Model<OrderDocument>;
  let planModel: Model<Plan>;
  let chatTopicModel: Model<ChatTopic>;
  let podcastModel: Model<Podcast>;
  let userFigurineTokenModel: Model<UserFigurineToken>;
  let labelModel: Model<Label>;
  let triggerModel: Model<Trigger>;
  let figurineModel: Model<Figurine>;
  let playlistModel: Model<Playlist>;
  let audioTrackModel: Model<AudioTrack>;
  let albumModule: Model<Album>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    accessPolicyModel = mongoConnection.model<AccessPolicy>(
      AccessPolicy.name,
      AccessPolicySchema,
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
    virtualDeviceModel = mongoConnection.model<VirtualDevice>(
      VirtualDevice.name,
      VirtualDeviceSchema,
    );
    orderModel = mongoConnection.model<OrderDocument>(Order.name, OrderSchema);
    planModel = mongoConnection.model<Plan>(Plan.name, PlanSchema);
    chatTopicModel = mongoConnection.model<ChatTopic>(
      ChatTopic.name,
      ChatTopicSchema,
    );
    podcastModel = mongoConnection.model<Podcast>(Podcast.name, PodcastSchema);
    userFigurineTokenModel = mongoConnection.model<UserFigurineToken>(
      UserFigurineToken.name,
      UserFigurineTokenSchema,
    );
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);
    triggerModel = mongoConnection.model<Trigger>(Trigger.name, TriggerSchema);
    figurineModel = mongoConnection.model<Figurine>(
      Figurine.name,
      FigurineSchema,
    );
    playlistModel = mongoConnection.model<Playlist>(
      Playlist.name,
      PlaylistSchema,
    );
    audioTrackModel = mongoConnection.model<AudioTrack>(
      AudioTrack.name,
      AudioTrackSchema,
    );
    albumModule = mongoConnection.model<Album>(Album.name, AlbumSchema);

    const module: TestingModule = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [
        AccessPolicyScheduleService,
        {
          provide: getModelToken(AccessPolicy.name),
          useValue: accessPolicyModel,
        },
        {
          provide: getQueueToken("access-policy-sync-processor"),
          useValue: {
            add: jest.fn(),
          },
        },
        AccessPolicyService,
        {
          provide: getModelToken(UserFigurineToken.name),
          useValue: userFigurineTokenModel,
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
        VirtualDeviceService,
        {
          provide: getModelToken(VirtualDevice.name),
          useValue: virtualDeviceModel,
        },
        OrderService,
        {
          provide: getModelToken(Order.name),
          useValue: orderModel,
        },
        PlanService,
        {
          provide: getModelToken(Plan.name),
          useValue: planModel,
        },
        UserService,
        ChatTopicService,
        {
          provide: getModelToken(ChatTopic.name),
          useValue: chatTopicModel,
        },
        PodcastService,
        {
          provide: getModelToken(Podcast.name),
          useValue: podcastModel,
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
          provide: getModelToken(Playlist.name),
          useValue: playlistModel,
        },
        AudioTrackService,
        {
          provide: getModelToken(AudioTrack.name),
          useValue: audioTrackModel,
        },
        AlbumService,
        {
          provide: getModelToken(Album.name),
          useValue: albumModule,
        },
        {
          provide: "REDIS_CLIENT",
          useValue: {
            set: jest.fn(),
            get: jest.fn(),
            del: jest.fn(),
          },
        },
      ],
    }).compile();

    accessPolicyScheduleService = module.get<AccessPolicyScheduleService>(
      AccessPolicyScheduleService,
    );
    accessPolicyService = module.get<AccessPolicyService>(AccessPolicyService);
    characterService = module.get<CharacterService>(CharacterService);
    tagService = module.get<TagService>(TagService);

    (getNamespace as jest.Mock).mockResolvedValue({
      data: {
        id: new ObjectId().toString(),
        ns: settings.init.namespace.key,
        scope: "scope",
      },
      response: {
        status: 200,
      },
    });
    (getUser as jest.Mock).mockResolvedValue({
      data: {},
      response: {
        status: 200,
      },
    });
    (getProjectGear as jest.Mock).mockResolvedValue({
      data: {},
      response: {
        status: 200,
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
    expect(accessPolicyModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("syncFilterData ", () => {
    it("should sync filter data", async () => {
      const tag1 = await tagService.create({
        name: "tag-1",
        color: "#ffffff",
      });
      const tag2 = await tagService.create({
        name: "tag-2",
        color: "#ffffff",
      });
      const characterTagIds = [tag1.id.toString(), tag2.id.toString()];

      const character = await characterService.create(
        mockCharacter("character-name-1", characterTagIds),
      );

      const accessPolicy = await accessPolicyService.create({
        title: "access-policy",
        displayName: "displayName",
        scopeLevel: ScopeLevel.USER_SCOPE,
        scope: "key",
        resourceType: ResourceType.CHARACTER,
        resource: character.id,
        displayOrder: 1,
      });

      await accessPolicyScheduleService.syncAccessPolicyData();
      const result = await accessPolicyService.get(accessPolicy.id);
      expect(result.filters).toEqual([
        `type:${CharacterType.IP}`,
        `tagId:${characterTagIds[0]}`,
        `tagId:${characterTagIds[1]}`,
      ]);
    });
  });
});
