import { EventEmitter2 } from "@nestjs/event-emitter";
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
import { settings } from "src/config";
import {
  Figurine,
  FigurineSchema,
} from "src/figurine/entities/figurine.entity";
import { Label, LabelSchema } from "src/label/entities/label.entity";
import { dayjs } from "src/lib/dayjs";
import { Tag, TagSchema } from "src/tag";
import { Trigger, TriggerSchema } from "src/trigger/entities/trigger.entity";

import { DataAggAggregationService } from "./data-agg.aggregation.service";
import { DataAggService } from "./data-agg.service";
import { CreateHourlyAggregationDto } from "./dto/create-hourly-aggregation.dto";
import {
  HourlyAggregation,
  HourlyAggregationSchema,
  HourlyAggregationType,
} from "./entities/hourly-aggregation.entity";

const characterId1 = new ObjectId().toString();
const characterId2 = new ObjectId().toString();
const gearId1 = new ObjectId().toString();
const gearId2 = new ObjectId().toString();
const userScope1 = "user scope 1";
const userScope2 = "user scope 2";
const series1 = 1;
const series2 = 2;
const expectTimezone = "Asia/Shanghai";
const chatTopicId1 = new ObjectId().toString();
const chatTopicId2 = new ObjectId().toString();

const mockCharactersData = () => [
  {
    _id: characterId1,
    type: CharacterType.IP,
    name: "Test Character 1",
    series: [series1],
    deviceNum: 5,
    animator: {
      name: "Test character animator",
      avatar: "https://picsum.photos/200",
    },
    avatar: "https://picsum.photos/200",
    bgColor: "xxx",
    designer: {
      name: "Test character designer",
      avatar: "https://picsum.photos/200",
    },
    intro: "xxx2",
    portraitPhotoUrl: "xxx3",
    prompt: "xxx4",
  },
  {
    _id: characterId2,
    type: CharacterType.PRESET,
    name: "Test Character 2",
    series: [series1, series2],
    deviceNum: 10,
    animator: {
      name: "Test character animator",
      avatar: "https://picsum.photos/200",
    },
    avatar: "https://picsum.photos/200",
    bgColor: "xxx",
    designer: {
      name: "Test character designer",
      avatar: "https://picsum.photos/200",
    },
    intro: "xxx2",
    portraitPhotoUrl: "xxx3",
    prompt: "xxx4",
  },
];

const mockHourlyAggData = (): CreateHourlyAggregationDto[] => [
  {
    characterId: characterId1,
    type: HourlyAggregationType.HOURLY_EVENT,
    startTime: dayjs.tz("2024-01-01 12:00:00", expectTimezone).toDate(),
    endTime: dayjs.tz("2024-01-01 12:59:59", expectTimezone).toDate(),
    onlineDevices: [gearId1],
    userScope: userScope1,
    series: series1,
    chatTopicId: chatTopicId1,
    humanInputWordsTotal: 350,
    aiOutputWordsTotal: 450,
    conversationCount: 20,
  },
  {
    type: HourlyAggregationType.GEAR_ACTIVE,
    startTime: dayjs.tz("2024-01-01 12:00:00", expectTimezone).toDate(),
    endTime: dayjs.tz("2024-01-01 12:59:59", expectTimezone).toDate(),
    activatedDevicesCount: 10,
    userScope: userScope1,
    series: series1,
  },
  {
    characterId: characterId1,
    type: HourlyAggregationType.HOURLY_EVENT,
    startTime: dayjs.tz("2024-01-01 14:00:00", expectTimezone).toDate(),
    endTime: dayjs.tz("2024-01-01 14:59:59", expectTimezone).toDate(),
    onlineDevices: [gearId2],
    userScope: userScope2,
    series: series2,
    chatTopicId: chatTopicId1,
    humanInputWordsTotal: 200,
    aiOutputWordsTotal: 450,
    conversationCount: 10,
  },
  {
    type: HourlyAggregationType.GEAR_ACTIVE,
    startTime: dayjs.tz("2024-01-01 14:00:00", expectTimezone).toDate(),
    endTime: dayjs.tz("2024-01-01 14:59:59", expectTimezone).toDate(),
    activatedDevicesCount: 13,
    userScope: userScope2,
    series: series2,
  },
  {
    characterId: characterId1,
    type: HourlyAggregationType.HOURLY_EVENT,
    startTime: dayjs.tz("2024-01-02 12:00:00", expectTimezone).toDate(),
    endTime: dayjs.tz("2024-01-02 12:59:59", expectTimezone).toDate(),
    onlineDevices: [gearId1],
    userScope: userScope1,
    series: series1,
    chatTopicId: chatTopicId1,
    humanInputWordsTotal: 300,
    aiOutputWordsTotal: 420,
    conversationCount: 10,
  },
  {
    type: HourlyAggregationType.GEAR_ACTIVE,
    startTime: dayjs.tz("2024-01-02 12:00:00", expectTimezone).toDate(),
    endTime: dayjs.tz("2024-01-02 12:59:59", expectTimezone).toDate(),
    activatedDevicesCount: 20,
    userScope: userScope1,
    series: series1,
  },
  {
    characterId: characterId2,
    type: HourlyAggregationType.HOURLY_EVENT,
    startTime: dayjs.tz("2024-01-02 12:00:00", expectTimezone).toDate(),
    endTime: dayjs.tz("2024-01-02 12:59:59", expectTimezone).toDate(),
    onlineDevices: [gearId1, gearId2],
    userScope: userScope2,
    series: series2,
    chatTopicId: chatTopicId2,
    humanInputWordsTotal: 330,
    aiOutputWordsTotal: 440,
    conversationCount: 30,
  },
  {
    type: HourlyAggregationType.GEAR_ACTIVE,
    startTime: dayjs.tz("2024-01-02 12:00:00", expectTimezone).toDate(),
    endTime: dayjs.tz("2024-01-02 12:59:59", expectTimezone).toDate(),
    activatedDevicesCount: 34,
    userScope: userScope2,
    series: series2,
  },
  {
    characterId: characterId2,
    type: HourlyAggregationType.HOURLY_EVENT,
    startTime: dayjs.tz("2024-01-03 12:00:00", expectTimezone).tz().toDate(),
    endTime: dayjs.tz("2024-01-03 12:59:59", expectTimezone).toDate(),
    onlineDevices: [gearId1, gearId2],
    userScope: userScope2,
    series: series2,
    chatTopicId: chatTopicId2,
    humanInputWordsTotal: 230,
    aiOutputWordsTotal: 140,
    conversationCount: 40,
  },
  {
    type: HourlyAggregationType.GEAR_ACTIVE,
    startTime: dayjs.tz("2024-01-03 12:00:00", expectTimezone).toDate(),
    endTime: dayjs.tz("2024-01-03 12:59:59", expectTimezone).toDate(),
    activatedDevicesCount: 0,
    userScope: userScope2,
    series: series2,
  },
  {
    characterId: characterId2,
    type: HourlyAggregationType.HOURLY_EVENT,
    startTime: dayjs.tz("2024-01-08 12:00:00", expectTimezone).tz().toDate(),
    endTime: dayjs.tz("2024-01-08 12:59:59", expectTimezone).toDate(),
    onlineDevices: [gearId1, gearId2],
    userScope: userScope2,
    series: series2,
    chatTopicId: chatTopicId2,
    humanInputWordsTotal: 230,
    aiOutputWordsTotal: 140,
    conversationCount: 40,
  },

  {
    characterId: characterId2,
    type: HourlyAggregationType.HOURLY_EVENT,
    startTime: dayjs.tz("2024-01-09 12:00:00", expectTimezone).tz().toDate(),
    endTime: dayjs.tz("2024-01-09 12:59:59", expectTimezone).toDate(),
    onlineDevices: [gearId1, gearId2],
    userScope: userScope2,
    series: series2,
    chatTopicId: chatTopicId2,
    humanInputWordsTotal: 230,
    aiOutputWordsTotal: 140,
    conversationCount: 40,
  },
];

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-data-agg-aggregation-service-test`;

describe("DataAggAggregationService", () => {
  let dataAggAggregationService: DataAggAggregationService;
  let dataAggService: DataAggService;
  let characterService: CharacterService;

  let mongoConnection: Connection;
  let hourlyAggregationModel: Model<HourlyAggregation>;
  let characterModel: Model<Character>;
  let tagModel: Model<Tag>;
  let labelModel: Model<Label>;
  let triggerModel: Model<Trigger>;
  let figurineModel: Model<Figurine>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    hourlyAggregationModel = mongoConnection.model<HourlyAggregation>(
      HourlyAggregation.name,
      HourlyAggregationSchema,
    );
    characterModel = mongoConnection.model<Character>(
      Character.name,
      CharacterSchema,
    );
    tagModel = mongoConnection.model<Tag>(Tag.name, TagSchema);
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);
    triggerModel = mongoConnection.model<Trigger>(Trigger.name, TriggerSchema);
    figurineModel = mongoConnection.model<Figurine>(
      Figurine.name,
      FigurineSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DataAggAggregationService,
        {
          provide: getModelToken(HourlyAggregation.name),
          useValue: hourlyAggregationModel,
        },
        {
          provide: getModelToken(Character.name),
          useValue: characterModel,
        },
        DataAggService,
        {
          provide: getModelToken(HourlyAggregation.name),
          useValue: hourlyAggregationModel,
        },
        CharacterService,
        {
          provide: getModelToken(Character.name),
          useValue: characterModel,
        },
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
        EventEmitter2,
      ],
    }).compile();
    dataAggAggregationService = module.get<DataAggAggregationService>(
      DataAggAggregationService,
    );
    dataAggService = module.get<DataAggService>(DataAggService);
    characterService = module.get<CharacterService>(CharacterService);
  });

  beforeAll(async () => {
    // 生成测试数据
    for (const dto of mockHourlyAggData()) {
      await dataAggService.createHourlyAggregation(dto);
    }

    for (const character of mockCharactersData()) {
      await characterService.create(character);
    }
  });

  afterAll(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }

    // drop the database
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
  });

  it("should be defined", () => {
    expect(hourlyAggregationModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("getCharStats", () => {
    it("should get character stats", async () => {
      // 真实计算结果
      const actualResult = await dataAggAggregationService.getCharStats({
        startTime: "2024-01-01",
        endTime: "2024-01-03",
        timezone: expectTimezone,
      });
      // 预期计算结果
      const expectedResult = [
        {
          characterId: characterId2,
          dailyAIWordsAgg: 290,
          dailyHumanWordsAgg: 280,
          dailyOnlineDevicesAgg: 2,
          dailyConversationCountAgg: 35,
          dailySessionsPerDeviceAgg: 18,
          rank: 1,
        },
        {
          characterId: characterId1,
          dailyAIWordsAgg: 660,
          dailyHumanWordsAgg: 425,
          dailyOnlineDevicesAgg: 2,
          dailyConversationCountAgg: 20,
          dailySessionsPerDeviceAgg: 13,
          rank: 2,
        },
      ];
      expect(actualResult.length).toEqual(expectedResult.length);
      expect(actualResult[0]).toMatchObject(expectedResult[0]);
      expect(actualResult[1]).toMatchObject(expectedResult[1]);
    });

    it("should get character stats by time", async () => {
      // 真实计算结果
      const actualResult = await dataAggAggregationService.getCharStats({
        startTime: "2024-02-01",
        endTime: "2024-03-03",
        timezone: expectTimezone,
      });
      expect(actualResult.length).toEqual(0);
    });

    it("should get character stats by character", async () => {
      // 真实计算结果
      const actualResult = await dataAggAggregationService.getCharStats({
        startTime: "2024-01-01",
        endTime: "2024-01-03",
        timezone: expectTimezone,
        characterId: characterId1,
      });
      // 预期计算结果
      const expectedResult = [
        {
          characterId: characterId1,
          dailyAIWordsAgg: 660,
          dailyHumanWordsAgg: 425,
          dailyOnlineDevicesAgg: 2,
          dailyConversationCountAgg: 20,
          dailySessionsPerDeviceAgg: 13,
          rank: 1,
        },
      ];
      expect(actualResult.length).toEqual(expectedResult.length);
      expect(actualResult[0]).toMatchObject(expectedResult[0]);
    });

    it("should get character stats by user scope", async () => {
      // 真实计算结果
      const actualResult = await dataAggAggregationService.getCharStats({
        startTime: "2024-01-01",
        endTime: "2024-01-03",
        timezone: expectTimezone,
        userScopes: [userScope1],
      });
      // 预期计算结果
      const expectedResult = [
        {
          characterId: characterId1,
          dailyConversationCountAgg: 15,
          dailyOnlineDevicesAgg: 1,
          dailySessionsPerDeviceAgg: 15,
          dailyHumanWordsAgg: 325,
          dailyAIWordsAgg: 435,
          rank: 1,
        },
      ];
      expect(actualResult.length).toEqual(expectedResult.length);
      expect(actualResult[0]).toMatchObject(expectedResult[0]);
    });

    it("should get character stats by series", async () => {
      // 真实计算结果
      const actualResult = await dataAggAggregationService.getCharStats({
        startTime: "2024-01-01",
        endTime: "2024-01-03",
        timezone: expectTimezone,
        series: [series2],
      });
      // 预期计算结果
      const expectedResult = [
        {
          characterId: characterId2,
          dailyConversationCountAgg: 35,
          dailyOnlineDevicesAgg: 2,
          dailySessionsPerDeviceAgg: 18,
          dailyHumanWordsAgg: 280,
          dailyAIWordsAgg: 290,
          rank: 1,
        },
        {
          characterId: characterId1,
          dailyConversationCountAgg: 10,
          dailyOnlineDevicesAgg: 1,
          dailySessionsPerDeviceAgg: 10,
          dailyHumanWordsAgg: 200,
          dailyAIWordsAgg: 450,
          rank: 2,
        },
      ];
      expect(actualResult.length).toEqual(expectedResult.length);
      expect(actualResult[0]).toMatchObject(expectedResult[0]);
      expect(actualResult[1]).toMatchObject(expectedResult[1]);
    });
  });

  describe("getCharRank", () => {
    it("should get character rank", async () => {
      const actualResult = await dataAggAggregationService.getCharRank({});
      const expectedResult = [
        {
          rank: 1,
          characterName: "Test Character 2",
          deviceNum: 10,
          deviceRatio: 66.67,
        },
        {
          rank: 2,
          characterName: "Test Character 1",
          deviceNum: 5,
          deviceRatio: 33.33,
        },
      ];
      expect(actualResult.length).toEqual(expectedResult.length);
      expect(actualResult[0]).toMatchObject(expectedResult[0]);
      expect(actualResult[0]["characterId"]).toBeTruthy();
      expect(actualResult[1]).toMatchObject(expectedResult[1]);
      expect(actualResult[1]["characterId"]).toBeTruthy();
    });

    it("should get character rank by series", async () => {
      const actualResult = await dataAggAggregationService.getCharRank({
        series: [series2],
      });
      const expectedResult = [
        {
          rank: 1,
          characterName: "Test Character 2",
          deviceNum: 10,
          deviceRatio: 100,
        },
      ];
      expect(actualResult.length).toEqual(expectedResult.length);
      expect(actualResult[0]).toMatchObject(expectedResult[0]);
      expect(actualResult[0]["characterId"]).toBeTruthy();
    });
  });

  // describe("getDailyTimeline", () => {
  //   it("should get daily timeline", async () => {
  //     const actualResult = await dataAggAggregationService.getDailyTimeline({
  //       timezone: expectTimezone,
  //     });
  //     const expectedResult = [
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 550,
  //         aiOutputWordsTotal: 900,
  //         activatedDevicesCount: 23,
  //         averageConversationRounds: 15,
  //         totalActivatedDevices: 23,
  //         onlineRate: 8.7,
  //         cutoffDate: "2024-01-01",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 630,
  //         aiOutputWordsTotal: 860,
  //         activatedDevicesCount: 54,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 77,
  //         onlineRate: 2.6,
  //         cutoffDate: "2024-01-02",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 77,
  //         onlineRate: 2.6,
  //         cutoffDate: "2024-01-03",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffDate: "2024-01-08",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffDate: "2024-01-09",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectedResult.length);
  //     expect(actualResult[0]).toMatchObject(expectedResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectedResult[1]);
  //     expect(actualResult[2]).toMatchObject(expectedResult[2]);
  //     expect(actualResult[3]).toMatchObject(expectedResult[3]);
  //     expect(actualResult[4]).toMatchObject(expectedResult[4]);
  //   });

  //   it("should get daily timeline by time", async () => {
  //     const actualResult = await dataAggAggregationService.getDailyTimeline({
  //       startTime: "2024-01-02",
  //       timezone: expectTimezone,
  //     });
  //     const expectedResult = [
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 630,
  //         aiOutputWordsTotal: 860,
  //         activatedDevicesCount: 54,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 77,
  //         onlineRate: 2.6,
  //         cutoffDate: "2024-01-02",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 77,
  //         onlineRate: 2.6,
  //         cutoffDate: "2024-01-03",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffDate: "2024-01-08",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffDate: "2024-01-09",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectedResult.length);
  //     expect(actualResult[0]).toMatchObject(expectedResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectedResult[1]);
  //     expect(actualResult[2]).toMatchObject(expectedResult[2]);
  //     expect(actualResult[3]).toMatchObject(expectedResult[3]);
  //   });

  //   it("should get daily timeline by characterId", async () => {
  //     const actualResult = await dataAggAggregationService.getDailyTimeline({
  //       characterId: characterId1,
  //       timezone: expectTimezone,
  //     });
  //     const expectedResult = [
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 550,
  //         aiOutputWordsTotal: 900,
  //         activatedDevicesCount: 23,
  //         averageConversationRounds: 15,
  //         totalActivatedDevices: 23,
  //         onlineRate: 8.7,
  //         cutoffDate: "2024-01-01",
  //       },
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 300,
  //         aiOutputWordsTotal: 420,
  //         activatedDevicesCount: 54,
  //         averageConversationRounds: 10,
  //         totalActivatedDevices: 77,
  //         onlineRate: 1.3,
  //         cutoffDate: "2024-01-02",
  //       },
  //       {
  //         onlineDevicesCount: 0,
  //         humanInputWordsTotal: 0,
  //         aiOutputWordsTotal: 0,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 0,
  //         totalActivatedDevices: 77,
  //         onlineRate: 0,
  //         cutoffDate: "2024-01-03",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectedResult.length);
  //     expect(actualResult[0]).toMatchObject(expectedResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectedResult[1]);
  //     expect(actualResult[2]).toMatchObject(expectedResult[2]);
  //   });

  //   it("should get daily timeline by chatTopicId", async () => {
  //     const actualResult = await dataAggAggregationService.getDailyTimeline({
  //       chatTopicId: chatTopicId1,
  //       timezone: expectTimezone,
  //     });
  //     const expectedResult = [
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 550,
  //         aiOutputWordsTotal: 900,
  //         activatedDevicesCount: 23,
  //         averageConversationRounds: 15,
  //         totalActivatedDevices: 23,
  //         onlineRate: 8.7,
  //         cutoffDate: "2024-01-01",
  //       },
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 300,
  //         aiOutputWordsTotal: 420,
  //         activatedDevicesCount: 54,
  //         averageConversationRounds: 10,
  //         totalActivatedDevices: 77,
  //         onlineRate: 1.3,
  //         cutoffDate: "2024-01-02",
  //       },
  //       {
  //         onlineDevicesCount: 0,
  //         humanInputWordsTotal: 0,
  //         aiOutputWordsTotal: 0,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 0,
  //         totalActivatedDevices: 77,
  //         onlineRate: 0,
  //         cutoffDate: "2024-01-03",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectedResult.length);
  //     expect(actualResult[0]).toMatchObject(expectedResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectedResult[1]);
  //     expect(actualResult[2]).toMatchObject(expectedResult[2]);
  //   });

  //   it("should get daily timeline by user scope", async () => {
  //     const actualResult = await dataAggAggregationService.getDailyTimeline({
  //       userScopes: [userScope1],
  //       timezone: expectTimezone,
  //     });
  //     const expectedResult = [
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 350,
  //         aiOutputWordsTotal: 450,
  //         activatedDevicesCount: 10,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 10,
  //         onlineRate: 10,
  //         cutoffDate: "2024-01-01",
  //       },
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 300,
  //         aiOutputWordsTotal: 420,
  //         activatedDevicesCount: 20,
  //         averageConversationRounds: 10,
  //         totalActivatedDevices: 30,
  //         onlineRate: 3.33,
  //         cutoffDate: "2024-01-02",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectedResult.length);
  //     expect(actualResult[0]).toMatchObject(expectedResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectedResult[1]);
  //   });

  //   it("should get daily timeline by series", async () => {
  //     const actualResult = await dataAggAggregationService.getDailyTimeline({
  //       series: [series1],
  //       timezone: expectTimezone,
  //     });
  //     const expectedResult = [
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 350,
  //         aiOutputWordsTotal: 450,
  //         activatedDevicesCount: 10,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 10,
  //         onlineRate: 10,
  //         cutoffDate: "2024-01-01",
  //       },
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 300,
  //         aiOutputWordsTotal: 420,
  //         activatedDevicesCount: 20,
  //         averageConversationRounds: 10,
  //         totalActivatedDevices: 30,
  //         onlineRate: 3.33,
  //         cutoffDate: "2024-01-02",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectedResult.length);
  //     expect(actualResult[0]).toMatchObject(expectedResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectedResult[1]);
  //   });
  // });

  // describe("getHourlyTimeline", () => {
  //   it("should get hourly timeline", async () => {
  //     const actualResult = await dataAggAggregationService.getHourlyTimeline({
  //       timezone: expectTimezone,
  //     });
  //     const expectedResult = [
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 350,
  //         aiOutputWordsTotal: 450,
  //         activatedDevicesCount: 10,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 10,
  //         onlineRate: 10,
  //         cutoffTime: "2024-01-01 12",
  //       },
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 200,
  //         aiOutputWordsTotal: 450,
  //         activatedDevicesCount: 13,
  //         averageConversationRounds: 10,
  //         totalActivatedDevices: 23,
  //         onlineRate: 4.35,
  //         cutoffTime: "2024-01-01 14",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 630,
  //         aiOutputWordsTotal: 860,
  //         activatedDevicesCount: 54,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 77,
  //         onlineRate: 2.6,
  //         cutoffTime: "2024-01-02 12",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 77,
  //         onlineRate: 2.6,
  //         cutoffTime: "2024-01-03 12",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffTime: "2024-01-08 12",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffTime: "2024-01-09 12",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectedResult.length);
  //     expect(actualResult[0]).toMatchObject(expectedResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectedResult[1]);
  //     expect(actualResult[2]).toMatchObject(expectedResult[2]);
  //     expect(actualResult[3]).toMatchObject(expectedResult[3]);
  //     expect(actualResult[4]).toMatchObject(expectedResult[4]);
  //     expect(actualResult[5]).toMatchObject(expectedResult[5]);
  //   });

  //   it("should get hourly timeline by time", async () => {
  //     const actualResult = await dataAggAggregationService.getHourlyTimeline({
  //       startTime: "2024-01-02 12",
  //       timezone: expectTimezone,
  //     });
  //     const expectedResult = [
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 630,
  //         aiOutputWordsTotal: 860,
  //         activatedDevicesCount: 54,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 77,
  //         onlineRate: 2.6,
  //         cutoffTime: "2024-01-02 12",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 77,
  //         onlineRate: 2.6,
  //         cutoffTime: "2024-01-03 12",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffTime: "2024-01-08 12",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffTime: "2024-01-09 12",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectedResult.length);
  //     expect(actualResult[0]).toMatchObject(expectedResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectedResult[1]);
  //     expect(actualResult[2]).toMatchObject(expectedResult[2]);
  //     expect(actualResult[3]).toMatchObject(expectedResult[3]);
  //   });

  //   it("should get hourly timeline by characterId", async () => {
  //     const actualResult = await dataAggAggregationService.getHourlyTimeline({
  //       characterId: characterId1,
  //       timezone: expectTimezone,
  //     });
  //     const expectedResult = [
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 350,
  //         aiOutputWordsTotal: 450,
  //         activatedDevicesCount: 10,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 10,
  //         onlineRate: 10,
  //         cutoffTime: "2024-01-01 12",
  //       },
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 200,
  //         aiOutputWordsTotal: 450,
  //         activatedDevicesCount: 13,
  //         averageConversationRounds: 10,
  //         totalActivatedDevices: 23,
  //         onlineRate: 4.35,
  //         cutoffTime: "2024-01-01 14",
  //       },
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 300,
  //         aiOutputWordsTotal: 420,
  //         activatedDevicesCount: 54,
  //         averageConversationRounds: 10,
  //         totalActivatedDevices: 77,
  //         onlineRate: 1.3,
  //         cutoffTime: "2024-01-02 12",
  //       },
  //       {
  //         onlineDevicesCount: 0,
  //         humanInputWordsTotal: 0,
  //         aiOutputWordsTotal: 0,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 0,
  //         totalActivatedDevices: 77,
  //         onlineRate: 0,
  //         cutoffTime: "2024-01-03 12",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectedResult.length);
  //     expect(actualResult[0]).toMatchObject(expectedResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectedResult[1]);
  //     expect(actualResult[2]).toMatchObject(expectedResult[2]);
  //     expect(actualResult[3]).toMatchObject(expectedResult[3]);
  //   });

  //   it("should get hourly timeline by chatTopicId", async () => {
  //     const actualResult = await dataAggAggregationService.getHourlyTimeline({
  //       chatTopicId: chatTopicId1,
  //       timezone: expectTimezone,
  //     });
  //     const expectedResult = [
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 350,
  //         aiOutputWordsTotal: 450,
  //         activatedDevicesCount: 10,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 10,
  //         onlineRate: 10,
  //         cutoffTime: "2024-01-01 12",
  //       },
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 200,
  //         aiOutputWordsTotal: 450,
  //         activatedDevicesCount: 13,
  //         averageConversationRounds: 10,
  //         totalActivatedDevices: 23,
  //         onlineRate: 4.35,
  //         cutoffTime: "2024-01-01 14",
  //       },
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 300,
  //         aiOutputWordsTotal: 420,
  //         activatedDevicesCount: 54,
  //         averageConversationRounds: 10,
  //         totalActivatedDevices: 77,
  //         onlineRate: 1.3,
  //         cutoffTime: "2024-01-02 12",
  //       },
  //       {
  //         onlineDevicesCount: 0,
  //         humanInputWordsTotal: 0,
  //         aiOutputWordsTotal: 0,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 0,
  //         totalActivatedDevices: 77,
  //         onlineRate: 0,
  //         cutoffTime: "2024-01-03 12",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectedResult.length);
  //     expect(actualResult[0]).toMatchObject(expectedResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectedResult[1]);
  //     expect(actualResult[2]).toMatchObject(expectedResult[2]);
  //     expect(actualResult[3]).toMatchObject(expectedResult[3]);
  //   });

  //   it("should get hourly timeline by user scope", async () => {
  //     const actualResult = await dataAggAggregationService.getHourlyTimeline({
  //       userScopes: [userScope1],
  //       timezone: expectTimezone,
  //     });
  //     const expectedResult = [
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 350,
  //         aiOutputWordsTotal: 450,
  //         activatedDevicesCount: 10,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 10,
  //         onlineRate: 10,
  //         cutoffTime: "2024-01-01 12",
  //       },
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 300,
  //         aiOutputWordsTotal: 420,
  //         activatedDevicesCount: 20,
  //         averageConversationRounds: 10,
  //         totalActivatedDevices: 30,
  //         onlineRate: 3.33,
  //         cutoffTime: "2024-01-02 12",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectedResult.length);
  //     expect(actualResult[0]).toMatchObject(expectedResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectedResult[1]);
  //   });

  //   it("should get hourly timeline by series", async () => {
  //     const actualResult = await dataAggAggregationService.getHourlyTimeline({
  //       series: [series2],
  //       timezone: expectTimezone,
  //     });
  //     const expectedResult = [
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 200,
  //         aiOutputWordsTotal: 450,
  //         activatedDevicesCount: 13,
  //         averageConversationRounds: 10,
  //         totalActivatedDevices: 13,
  //         onlineRate: 7.69,
  //         cutoffTime: "2024-01-01 14",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 330,
  //         aiOutputWordsTotal: 440,
  //         activatedDevicesCount: 34,
  //         averageConversationRounds: 15,
  //         totalActivatedDevices: 47,
  //         onlineRate: 4.26,
  //         cutoffTime: "2024-01-02 12",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 47,
  //         onlineRate: 4.26,
  //         cutoffTime: "2024-01-03 12",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffTime: "2024-01-08 12",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffTime: "2024-01-09 12",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectedResult.length);
  //     expect(actualResult[0]).toMatchObject(expectedResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectedResult[1]);
  //     expect(actualResult[2]).toMatchObject(expectedResult[2]);
  //     expect(actualResult[3]).toMatchObject(expectedResult[3]);
  //     expect(actualResult[4]).toMatchObject(expectedResult[4]);
  //   });
  // });

  // describe("getWeeklyTimeline", () => {
  //   it("should get weekly timeline", async () => {
  //     const actualResult = await dataAggAggregationService.getWeeklyTimeline({
  //       timezone: expectTimezone,
  //     });

  //     const expectResult = [
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 1410,
  //         aiOutputWordsTotal: 1900,
  //         activatedDevicesCount: 77,
  //         averageConversationRounds: 55,
  //         totalActivatedDevices: 77,
  //         onlineRate: 2.6,
  //         cutoffTime: "2024-01-01_2024-01-07",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 460,
  //         aiOutputWordsTotal: 280,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 40,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffTime: "2024-01-08_2024-01-14",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectResult.length);
  //     expect(actualResult[0]).toMatchObject(expectResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectResult[1]);
  //   });

  //   it("should get weekly timeline by time", async () => {
  //     const actualResult = await dataAggAggregationService.getWeeklyTimeline({
  //       startTime: "2024-01-03",
  //       endTime: "2024-01-10",
  //       timezone: expectTimezone,
  //     });

  //     const expectResult = [
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 230,
  //         aiOutputWordsTotal: 140,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffTime: "2024-01-03_2024-01-07",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 460,
  //         aiOutputWordsTotal: 280,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 40,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffTime: "2024-01-08_2024-01-10",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectResult.length);
  //     expect(actualResult[0]).toMatchObject(expectResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectResult[1]);
  //   });

  //   it("should get weekly timeline by characterId", async () => {
  //     const actualResult = await dataAggAggregationService.getWeeklyTimeline({
  //       characterId: characterId1,
  //       timezone: expectTimezone,
  //     });

  //     const expectResult = [
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 850,
  //         aiOutputWordsTotal: 1320,
  //         activatedDevicesCount: 77,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 77,
  //         onlineRate: 2.6,
  //         cutoffTime: "2024-01-01_2024-01-07",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectResult.length);
  //     expect(actualResult[0]).toMatchObject(expectResult[0]);
  //   });

  //   it("should get weekly timeline by chatTopicId", async () => {
  //     const actualResult = await dataAggAggregationService.getWeeklyTimeline({
  //       chatTopicId: chatTopicId1,
  //       timezone: expectTimezone,
  //     });

  //     const expectResult = [
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 850,
  //         aiOutputWordsTotal: 1320,
  //         activatedDevicesCount: 77,
  //         averageConversationRounds: 20,
  //         totalActivatedDevices: 77,
  //         onlineRate: 2.6,
  //         cutoffTime: "2024-01-01_2024-01-07",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectResult.length);
  //     expect(actualResult[0]).toMatchObject(expectResult[0]);
  //   });

  //   it("should get weekly timeline by user scope", async () => {
  //     const actualResult = await dataAggAggregationService.getWeeklyTimeline({
  //       userScopes: [userScope1],
  //       timezone: expectTimezone,
  //     });

  //     const expectResult = [
  //       {
  //         onlineDevicesCount: 1,
  //         humanInputWordsTotal: 650,
  //         aiOutputWordsTotal: 870,
  //         activatedDevicesCount: 30,
  //         averageConversationRounds: 30,
  //         totalActivatedDevices: 30,
  //         onlineRate: 3.33,
  //         cutoffTime: "2024-01-01_2024-01-07",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectResult.length);
  //     expect(actualResult[0]).toMatchObject(expectResult[0]);
  //   });

  //   it("should get weekly timeline by series", async () => {
  //     const actualResult = await dataAggAggregationService.getWeeklyTimeline({
  //       series: [series2],
  //       timezone: expectTimezone,
  //     });

  //     const expectResult = [
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 760,
  //         aiOutputWordsTotal: 1030,
  //         activatedDevicesCount: 47,
  //         averageConversationRounds: 40,
  //         totalActivatedDevices: 47,
  //         onlineRate: 4.26,
  //         cutoffTime: "2024-01-01_2024-01-07",
  //       },
  //       {
  //         onlineDevicesCount: 2,
  //         humanInputWordsTotal: 460,
  //         aiOutputWordsTotal: 280,
  //         activatedDevicesCount: 0,
  //         averageConversationRounds: 40,
  //         totalActivatedDevices: 0,
  //         onlineRate: 0,
  //         cutoffTime: "2024-01-08_2024-01-14",
  //       },
  //     ];

  //     expect(actualResult.length).toEqual(expectResult.length);
  //     expect(actualResult[0]).toMatchObject(expectResult[0]);
  //     expect(actualResult[1]).toMatchObject(expectResult[1]);
  //   });
  // });
});
