import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  countProjectGears,
  listProjectGears,
} from "@haivivi/aiot-sdk-ts-fetch";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { chain, uniqWith } from "lodash";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { Character, CharacterSchema, CharacterType } from "src/character";
import { CreateCharacterDto } from "src/character/dto/create-character.dto";
import { Gender } from "src/common/person";
import { settings } from "src/config";
import {
  DeviceLog,
  DeviceLogSchema,
  DeviceLogService,
  DeviceLogSource,
  DeviceLogType,
} from "src/device-log";
import { Label, LabelSchema } from "src/label/entities/label.entity";
import { dayjs } from "src/lib/dayjs";
import { Tag, TagSchema } from "src/tag";
import { UserService } from "src/user";

import { DataAggregationService } from "./data-aggregation.service";
import { CreateHourlyCharAggDto } from "./dto/create-hourly-character-aggregate.dto";
import {
  HourlyCharAgg,
  HourlyCharAggSchema,
  HourlyCharAggType,
} from "./entities/hourly-character-aggregate.entity";

const mockHourlyCharAgg = (): CreateHourlyCharAggDto => ({
  startTime: dayjs().subtract(1, "hour").toDate(),
  endTime: dayjs().toDate(),
  characterId: new ObjectId().toString(),
  onlineDevicesCount: 10,
  aiOutputWordsTotal: 200,
  humanInputWordsTotal: 300,
  activatedDevicesCount: 400,
  type: HourlyCharAggType.CHARACTER_EVENT,
});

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

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-data-aggregation-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));
jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  listProjectGears: jest.fn(),
  countProjectGears: jest.fn(),
}));

xdescribe("DataAggregationService", () => {
  let dataAggregationService: DataAggregationService;
  let mongoConnection: Connection;
  let hourlyCharAggModel: Model<HourlyCharAgg>;
  let deviceLogModel: Model<DeviceLog>;
  let characterModel: Model<Character>;
  let tagModel: Model<Tag>;
  let labelModel: Model<Label>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    hourlyCharAggModel = mongoConnection.model<HourlyCharAgg>(
      HourlyCharAgg.name,
      HourlyCharAggSchema,
    );
    deviceLogModel = mongoConnection.model<DeviceLog>(
      DeviceLog.name,
      DeviceLogSchema,
    );
    characterModel = mongoConnection.model<Character>(
      Character.name,
      CharacterSchema,
    );
    tagModel = mongoConnection.model<Tag>(Tag.name, TagSchema);
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DataAggregationService,
        {
          provide: getModelToken(HourlyCharAgg.name),
          useValue: hourlyCharAggModel,
        },
        DeviceLogService,
        {
          provide: getModelToken(DeviceLog.name),
          useValue: deviceLogModel,
        },
        {
          provide: "AIOT_CLIENT",
          useValue: {},
        },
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
        UserService,
      ],
    }).compile();

    dataAggregationService = module.get<DataAggregationService>(
      DataAggregationService,
    );

    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: new ObjectId().toString(),
        ns: settings.init.namespace.key,
        scope: "scope",
      },
    });

    (listProjectGears as jest.Mock).mockResolvedValue({
      response: {
        headers: {
          get: (header: string) => {
            if (header === "x-total-count") {
              return "3";
            }
            return null;
          },
        },
      },
    });

    (countProjectGears as jest.Mock).mockResolvedValue({
      data: { count: 3 },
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
    expect(hourlyCharAggModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createHourlyCharAgg", () => {
    it("should create a hourly character aggregate", async () => {
      const toBeCreated = mockHourlyCharAgg();
      const dataAggregation =
        await dataAggregationService.createHourlyCharAgg(toBeCreated);
      expect(dataAggregation).toBeDefined();
      expect(dataAggregation).toMatchObject(toBeCreated);
    });
  });

  describe("listHourlyCharAggs", () => {
    it("should list hourly character aggregates", async () => {
      await dataAggregationService.createHourlyCharAgg(mockHourlyCharAgg());
      await dataAggregationService.createHourlyCharAgg(mockHourlyCharAgg());
      await dataAggregationService.createHourlyCharAgg(mockHourlyCharAgg());
      const hourlyCharAggs = await dataAggregationService.listHourlyCharAgg({});
      expect(hourlyCharAggs).toBeDefined();
      expect(hourlyCharAggs).toHaveLength(3);
    });
  });

  describe("countHourlyCharAggs", () => {
    it("should count hourly character aggregates", async () => {
      await dataAggregationService.createHourlyCharAgg(mockHourlyCharAgg());
      await dataAggregationService.createHourlyCharAgg(mockHourlyCharAgg());
      await dataAggregationService.createHourlyCharAgg(mockHourlyCharAgg());
      const count = await dataAggregationService.countHourlyCharAgg({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("upsertHourlyCharAgg", () => {
    it("should upsert a hourly character aggregate", async () => {
      const toBeCreated = mockHourlyCharAgg();

      const upserted =
        await dataAggregationService.upsertHourlyCharAgg(toBeCreated);

      expect(upserted).toBeDefined();
      expect(upserted).toMatchObject(toBeCreated);

      toBeCreated.humanInputWordsTotal = 1000;

      await dataAggregationService.upsertHourlyCharAgg(toBeCreated);

      const found = await dataAggregationService.listHourlyCharAgg({});

      expect(found).toHaveLength(1);
      expect(found[0].humanInputWordsTotal).toBe(1000);
    });

    it("should upsert a hourly device aggregate", async () => {
      const toBeCreated = mockHourlyCharAgg();
      toBeCreated.type = HourlyCharAggType.GEAR_ACTIVE;
      delete toBeCreated.characterId;

      const upserted =
        await dataAggregationService.upsertHourlyCharAgg(toBeCreated);

      expect(upserted).toBeDefined();
      expect(upserted).toMatchObject(toBeCreated);

      toBeCreated.activatedDevicesCount = 1000;

      await dataAggregationService.upsertHourlyCharAgg(toBeCreated);

      const found = await dataAggregationService.listHourlyCharAgg({});

      expect(found).toHaveLength(1);
      expect(found[0].activatedDevicesCount).toBe(1000);
    });
  });

  describe("getStartOfHour", () => {
    it("should get startOfHours", () => {
      const startTime = dayjs("2024-01-01 12:15:00");
      const endTime = dayjs("2024-01-01 14:30:00");

      const ret = dataAggregationService.getStartOfHour(
        startTime.toDate(),
        endTime.toDate(),
      );

      expect(ret.length).toBe(1);
      // 13:00
      expect(ret[0].getHours()).toBe(13);
    });

    it("should not get startOfHours", () => {
      const startTime = dayjs("2024-01-01 15:15:00");
      const endTime = dayjs("2024-01-01 14:30:00");
      const ret = dataAggregationService.getStartOfHour(
        startTime.toDate(),
        endTime.toDate(),
      );
      expect(ret.length).toBe(0);
    });

    it("should get startOfHours", () => {
      const startTime = dayjs("2024-01-01 12:00:00");
      const endTime = dayjs("2024-01-01 14:00:00");

      const ret = dataAggregationService.getStartOfHour(
        startTime.toDate(),
        endTime.toDate(),
      );

      expect(ret.length).toBe(2);
      // 12:00
      expect(ret[0].getHours()).toBe(12);
      // 13:00
      expect(ret[1].getHours()).toBe(13);
    });

    it("should get startOfHours", () => {
      const startTime = dayjs("2024-01-01 12:00:00");
      const endTime = dayjs("2024-01-01 13:59:00").endOf("hour");

      const ret = dataAggregationService.getStartOfHour(
        startTime.toDate(),
        endTime.toDate(),
      );

      expect(ret.length).toBe(2);
      // 12:00
      expect(ret[0].getHours()).toBe(12);
      // 13:00
      expect(ret[1].getHours()).toBe(13);
    });
  });

  describe("generateHourlyCharAggData", () => {
    it("should generate hourly character aggregate data", async () => {
      const characterId1 = new ObjectId().toString();
      const characterId2 = new ObjectId().toString();
      const gearId: string = new ObjectId().toString();

      await deviceLogModel.insertMany([
        {
          source: DeviceLogSource.AIOT,
          type: DeviceLogType.AIOT_INPUT_MESSAGE,
          userId: new ObjectId().toString(),
          characterIds: [characterId1],
          gearIds: [gearId],
          payload: JSON.stringify({
            text: "xxx",
          }),
          createAt: new Date(),
        },
        {
          source: DeviceLogSource.AIOT,
          type: DeviceLogType.AIOT_INPUT_MESSAGE,
          userId: new ObjectId().toString(),
          payload: JSON.stringify({
            text: "xx",
          }),
          createAt: new Date(),
        },
        {
          source: DeviceLogSource.AIOT,
          type: DeviceLogType.AITO_OUTPUT_MESSAGE,
          userId: new ObjectId().toString(),
          characterIds: [characterId1, characterId2],
          gearIds: [gearId],
          payload: JSON.stringify({
            text: "xxxx",
          }),
          createAt: new Date(),
        },
      ]);

      const startTime = dayjs().startOf("hour").toDate();

      await dataAggregationService.generateHourlyCharAggData(startTime);

      const hourlyCharAggs = await dataAggregationService.listHourlyCharAgg({});
      expect(hourlyCharAggs).toHaveLength(3);

      const character1Agg = hourlyCharAggs.find(
        (agg) => agg.characterId === characterId1,
      );
      expect(character1Agg).toBeDefined();
      expect(character1Agg.onlineDevicesCount).toBe(1);
      expect(character1Agg.humanInputWordsTotal).toBe(3);
      expect(character1Agg.aiOutputWordsTotal).toBe(4);
      expect(character1Agg.conversationCount).toBe(2);

      const character2Agg = hourlyCharAggs.find(
        (agg) => agg.characterId === characterId2,
      );
      expect(character2Agg).toBeDefined();
      expect(character2Agg.onlineDevicesCount).toBe(1);
      expect(character2Agg.humanInputWordsTotal).toBe(0);
      expect(character2Agg.aiOutputWordsTotal).toBe(4);
      expect(character2Agg.conversationCount).toBe(1);

      const deviceAgg = hourlyCharAggs.find(
        (agg) => agg.type === HourlyCharAggType.GEAR_ACTIVE,
      );
      expect(deviceAgg).toBeDefined();
      expect(deviceAgg.activatedDevicesCount).toBe(3);
    });
  });

  describe("getCharDailyRank", () => {
    it("should aggregate daily activity", async () => {
      const characterId1 = new ObjectId().toString();
      const characterId2 = new ObjectId().toString();
      const gearId1 = new ObjectId().toString();
      const gearId2 = new ObjectId().toString();
      const timezone = "Asia/Shanghai";
      const data = [
        {
          characterId: characterId1,
          type: HourlyCharAggType.CHARACTER_EVENT,
          startTime: dayjs.tz("2024-01-01 12:00:00", timezone).toDate(),
          endTime: dayjs.tz("2024-01-01 12:59:59", timezone).toDate(),
          onlineDevices: [gearId1],
          humanInputWordsTotal: 350,
          aiOutputWordsTotal: 450,
          conversationCount: 20,
        },
        {
          characterId: characterId1,
          type: HourlyCharAggType.CHARACTER_EVENT,
          startTime: dayjs.tz("2024-01-01 14:00:00", timezone).toDate(),
          endTime: dayjs.tz("2024-01-01 14:59:59", timezone).toDate(),
          onlineDevices: [gearId2],
          humanInputWordsTotal: 200,
          aiOutputWordsTotal: 450,
          conversationCount: 10,
        },
        {
          characterId: characterId1,
          type: HourlyCharAggType.CHARACTER_EVENT,
          startTime: dayjs.tz("2024-01-02 12:00:00", timezone).toDate(),
          endTime: dayjs.tz("2024-01-02 12:59:59", timezone).toDate(),
          onlineDevices: [gearId1],
          humanInputWordsTotal: 300,
          aiOutputWordsTotal: 420,
          conversationCount: 10,
        },
        {
          characterId: characterId2,
          type: HourlyCharAggType.CHARACTER_EVENT,
          startTime: dayjs.tz("2024-01-02 12:00:00", timezone).toDate(),
          endTime: dayjs.tz("2024-01-02 12:59:59", timezone).toDate(),
          onlineDevices: [gearId1, gearId2],
          humanInputWordsTotal: 330,
          aiOutputWordsTotal: 440,
          conversationCount: 30,
        },
        {
          characterId: characterId2,
          type: HourlyCharAggType.CHARACTER_EVENT,
          startTime: dayjs.tz("2024-01-03 12:00:00", timezone).toDate(),
          endTime: dayjs.tz("2024-01-03 12:59:59", timezone).toDate(),
          onlineDevices: [gearId1, gearId2],
          humanInputWordsTotal: 230,
          aiOutputWordsTotal: 140,
          conversationCount: 40,
        },
      ];
      await hourlyCharAggModel.insertMany(data);

      const result = await dataAggregationService.getCharDailyRank({
        startTime: "2024-01-01",
        endTime: "2024-01-04",
        timezone,
      });

      const expectData = [
        ...[
          ...data
            .reduce((acc, v) => {
              const date = dayjs
                .utc(v.startTime)
                .tz(timezone)
                .format("YYYY-MM-DD");
              const key = `${v.characterId}-${date}`;
              if (acc.has(key)) {
                acc.get(key).aiOutputWordsTotal += v.aiOutputWordsTotal;
                acc.get(key).humanInputWordsTotal += v.humanInputWordsTotal;
                acc.get(key).onlineDevices.add(...v.onlineDevices);
                acc.get(key).conversationCount += v.conversationCount;
              } else {
                acc.set(key, {
                  aiOutputWordsTotal: v.aiOutputWordsTotal,
                  humanInputWordsTotal: v.humanInputWordsTotal,
                  onlineDevices: new Set(v.onlineDevices),
                  conversationCount: v.conversationCount,
                });
              }
              return acc;
            }, new Map())
            .entries(),
        ]
          .reduce((a, [k, v]) => {
            const [characterId] = k.split("-");
            if (a.has(characterId)) {
              a.get(characterId).dailyAIWordsAgg += v.aiOutputWordsTotal;
              a.get(characterId).dailyHumanInputWordsAgg +=
                v.humanInputWordsTotal;
              a.get(characterId).onlineDevicesCount += v.onlineDevices.size;
              a.get(characterId).dailyConversationCountAgg +=
                v.conversationCount;
              a.get(characterId).dayCount++;
            } else {
              a.set(characterId, {
                characterId,
                dailyAIWordsAgg: v.aiOutputWordsTotal,
                dailyHumanInputWordsAgg: v.humanInputWordsTotal,
                onlineDevicesCount: v.onlineDevices.size,
                dailyConversationCountAgg: v.conversationCount,
                dayCount: 1,
              });
            }
            return a;
          }, new Map())
          .values(),
      ]
        .map(
          ({
            characterId,
            dailyAIWordsAgg: ai,
            dailyHumanInputWordsAgg: human,
            onlineDevicesCount,
            dailyConversationCountAgg: conversation,
            dayCount,
          }) => {
            const dailyAIWordsAgg = +(ai / dayCount).toFixed(0);
            const dailyHumanWordsAgg = +(human / dayCount).toFixed(0);
            const dailyOnlineDevicesAgg = +(
              onlineDevicesCount / dayCount
            ).toFixed(0);
            const dailyConversationCountAgg = +(
              conversation / dayCount
            ).toFixed(0);
            const dailySessionsPerDeviceAgg = onlineDevicesCount
              ? +(
                  (dailyConversationCountAgg / onlineDevicesCount) *
                  dayCount
                ).toFixed(0)
              : 0;
            return {
              characterId,
              dailyAIWordsAgg,
              dailyHumanWordsAgg,
              dailyOnlineDevicesAgg,
              dailyConversationCountAgg,
              dailySessionsPerDeviceAgg,
            };
          },
        )
        .sort(
          (a, b) => b.dailyConversationCountAgg - a.dailyConversationCountAgg,
        )
        .map((v, i) => ({
          ...v,
          rank: i + 1,
        }));

      expect(result).toEqual(expectData);
    });
  });

  describe("aggregatePopularityRank", () => {
    const mockCharactersData = async (count: number) => {
      const charactersData = Array.from({ length: count }).map((_, i) => ({
        _id: new ObjectId().toString(),
        deviceNum: Math.floor(Math.random() * 1000) + 1,
        ...mockCharacter(`character-${i}`),
      }));

      await characterModel.insertMany(charactersData);
      return charactersData;
    };

    const getExpectedResult = (charactersData) => {
      const sortedData = charactersData.sort(
        (a, b) => b.deviceNum - a.deviceNum,
      );
      const deviceSum = charactersData.reduce((acc, v) => acc + v.deviceNum, 0);
      return sortedData.map(({ _id, name, deviceNum }, index) => ({
        rank: index + 1,
        characterId: _id,
        characterName: name,
        deviceNum,
        deviceRatio: deviceSum
          ? +((deviceNum / deviceSum) * 100).toFixed(2)
          : 0,
      }));
    };

    it("should aggregate popularity rank when character's count <= 14", async () => {
      const charactersData = await mockCharactersData(10);
      const result = await dataAggregationService.getCharRank();

      const expectData = getExpectedResult(charactersData);
      expect(result).toEqual(expectData);
    });

    it("should aggregate popularity rank when character's count > 14", async () => {
      const charactersData = await mockCharactersData(20);
      const result = await dataAggregationService.getCharRank();

      const expectData = getExpectedResult(charactersData);
      expect(result).toEqual(expectData);
    });
  });
  describe("aggregateDailyReport and aggregateTimeline", () => {
    const fromTime = "2024-01-01";
    const toTime = "2024-02-01";
    const timezone = "Asia/Shanghai";

    const generateData = async () => {
      const characters = Array.from({
        length: faker.number.int({
          min: 5,
          max: 10,
        }),
      }).map(() => new ObjectId().toString());

      const devices = Array.from({
        length: faker.number.int({
          min: 100,
          max: 200,
        }),
      }).map(() => new ObjectId().toString());

      const [min, max] = [200, 300];

      const characterData = uniqWith(
        Array.from({
          length: faker.number.int({
            min,
            max,
          }),
        }).map(() => {
          const time = dayjs(
            faker.date.between({
              from: fromTime,
              to: toTime,
            }),
          );
          const startTime = time.startOf("h").toDate();
          const endTime = time.endOf("h").toDate();
          const characterId =
            characters[
              faker.number.int({
                min: 0,
                max: characters.length - 1,
              })
            ];
          return {
            startTime,
            endTime,
            type: HourlyCharAggType.CHARACTER_EVENT,
            characterId,
            onlineDevices: devices.slice(
              faker.number.int({
                min: 0,
                max: 100,
              }),
              faker.number.int({
                min: 100,
                max: 200,
              }),
            ),
            humanInputWordsTotal: faker.number.int({
              min: 0,
              max: 1000,
            }),
            aiOutputWordsTotal: faker.number.int({
              min: 0,
              max: 1000,
            }),
            conversationCount: faker.number.int({
              min: 0,
              max: 100,
            }),
          };
        }),
        (a, b) =>
          dayjs(a.startTime).diff(b.startTime) === 0 &&
          a.characterId === b.characterId,
      );
      const gearData = uniqWith(
        Array.from({
          length: faker.number.int({
            min,
            max,
          }),
        }).map(() => {
          const time = dayjs(
            faker.date.between({
              from: fromTime,
              to: toTime,
            }),
          );
          const startTime = time.startOf("h").toDate();
          const endTime = time.endOf("h").toDate();
          return {
            startTime,
            endTime,
            type: HourlyCharAggType.GEAR_ACTIVE,
            activatedDevicesCount: faker.number.int({
              min: 0,
              max: 100,
            }),
          };
        }),
        (a, b) => dayjs(a.startTime).diff(b.startTime) === 0,
      );

      await hourlyCharAggModel.insertMany([...characterData, ...gearData]);
      return {
        characterData,
        gearData,
        characters,
      };
    };

    // 对应mongodb aggregation
    const aggregate = (
      characterData,
      gearData,
      {
        startTime,
        endTime,
        timezone = "UTC",
        characterId,
      }: {
        startTime?: string;
        endTime?: string;
        timezone?: string;
        characterId?: string;
      },
      by: "d" | "h" = "d",
    ) => {
      const aggCharacterData = chain(characterData)
        .filter((v) => {
          if (
            startTime &&
            dayjs.tz(startTime, timezone).diff(v.startTime) > 0
          ) {
            return false;
          }
          if (
            endTime &&
            dayjs.tz(endTime, timezone).endOf(by).diff(v.endTime) < 0
          ) {
            return false;
          }
          if (characterId && characterId !== v.characterId) {
            return false;
          }
          return true;
        })
        .groupBy((v) =>
          by === "d"
            ? dayjs.utc(v.startTime).tz(timezone).format("YYYY-MM-DD")
            : dayjs.utc(v.startTime).tz(timezone).format("YYYY-MM-DD HH"),
        )
        .map((v, k) => ({
          startTime: k,
          onlineDevicesCount: new Set(
            v.reduce((a, c) => a.concat(c.onlineDevices), []),
          ).size,
          humanInputWordsTotal: v.reduce(
            (a, c) => a + c.humanInputWordsTotal,
            0,
          ),
          aiOutputWordsTotal: v.reduce((a, c) => a + c.aiOutputWordsTotal, 0),
          conversationCount: v.reduce((a, c) => a + c.conversationCount, 0),
        }))
        .value();
      const aggGearData = chain(gearData)
        .filter((v) => {
          if (
            endTime &&
            dayjs.tz(endTime, timezone).endOf(by).diff(v.endTime) < 0
          ) {
            return false;
          }
          return true;
        })
        .groupBy((v) =>
          by === "d"
            ? dayjs.utc(v.startTime).tz(timezone).format("YYYY-MM-DD")
            : dayjs.utc(v.startTime).tz(timezone).format("YYYY-MM-DD HH"),
        )
        .map((v, k) => ({
          startTime: k,
          activatedDevicesCount: v.reduce(
            (a, c) => a + c.activatedDevicesCount,
            0,
          ),
        }))
        .value();
      const filteredAggGearData = aggGearData
        .map((v, i, arr) => {
          const { startTime, activatedDevicesCount } = v;
          const validGroups = arr.filter((c) => c.startTime <= startTime);
          const totalActivatedDevices = validGroups.reduce(
            (a, c) => a + c.activatedDevicesCount,
            0,
          );
          return {
            startTime,
            activatedDevicesCount,
            totalActivatedDevices,
          };
        })
        .filter((v) => {
          if (startTime && v.startTime < startTime) {
            return false;
          }
          return true;
        });
      return {
        aggCharacterData,
        aggGearData: filteredAggGearData,
      };
    };

    it("should aggregate daily timeline", async () => {
      const { characterData, gearData } = await generateData();
      const count = await hourlyCharAggModel.countDocuments();
      expect(count).toEqual(characterData.length + gearData.length);
      const items = await dataAggregationService.getDailyTimeline({});

      const { aggCharacterData, aggGearData } = aggregate(
        characterData,
        gearData,
        {},
      );
      const expectData = dataAggregationService.aggCharacterAndGearByTime(
        aggCharacterData,
        aggGearData,
        "d",
      );

      expect(items).toEqual(expectData);
    });

    it("should aggregate daily timeline by character", async () => {
      const { characterData, gearData, characters } = await generateData();
      const characterId = characters[0];
      const result = await dataAggregationService.getDailyTimeline({
        characterId,
      });

      const { aggCharacterData, aggGearData } = aggregate(
        characterData,
        gearData,
        { characterId },
      );
      const expectData = dataAggregationService.aggCharacterAndGearByTime(
        aggCharacterData,
        aggGearData,
        "d",
      );

      expect(result).toEqual(expectData);
    });

    it("should aggregate daily timeline by timezone", async () => {
      const { characterData, gearData } = await generateData();
      const result = await dataAggregationService.getDailyTimeline({
        timezone,
      });

      const { aggCharacterData, aggGearData } = aggregate(
        characterData,
        gearData,
        { timezone },
      );
      const expectData = dataAggregationService.aggCharacterAndGearByTime(
        aggCharacterData,
        aggGearData,
        "d",
      );

      expect(result).toEqual(expectData);
    });

    it("should aggregate daily timeline by time", async () => {
      const { characterData, gearData } = await generateData();
      const startTime = dayjs(
        faker.date.between({
          from: fromTime,
          to: toTime,
        }),
      )
        .startOf("d")
        .format("YYYY-MM-DD");
      const endTime = dayjs(
        faker.date.between({
          from: startTime,
          to: toTime,
        }),
      )
        .endOf("d")
        .format("YYYY-MM-DD");
      const result = await dataAggregationService.getDailyTimeline({
        startTime,
        endTime,
      });

      const { aggCharacterData, aggGearData } = aggregate(
        characterData,
        gearData,
        {
          startTime,
          endTime,
        },
      );
      const expectData = dataAggregationService.aggCharacterAndGearByTime(
        aggCharacterData,
        aggGearData,
        "d",
      );

      expect(result).toEqual(expectData);
    });

    it("should aggregate daily timeline by character and time", async () => {
      const { characterData, gearData, characters } = await generateData();
      const characterId = characters[0];
      const startTime = dayjs(
        faker.date.between({
          from: fromTime,
          to: toTime,
        }),
      )
        .startOf("d")
        .format("YYYY-MM-DD");
      const endTime = dayjs(
        faker.date.between({
          from: startTime,
          to: toTime,
        }),
      )
        .endOf("d")
        .format("YYYY-MM-DD");
      const result = await dataAggregationService.getDailyTimeline({
        characterId,
        startTime,
        endTime,
      });

      const { aggCharacterData, aggGearData } = aggregate(
        characterData,
        gearData,
        {
          characterId,
          startTime,
          endTime,
        },
      );
      const expectData = dataAggregationService.aggCharacterAndGearByTime(
        aggCharacterData,
        aggGearData,
        "d",
      );

      expect(result).toEqual(expectData);
    });

    it("should aggregate hourly timeline", async () => {
      const { characterData, gearData } = await generateData();
      const result = await dataAggregationService.getHourlyTimeline({});

      const { aggCharacterData, aggGearData } = aggregate(
        characterData,
        gearData,
        {},
        "h",
      );
      const expectData = dataAggregationService.aggCharacterAndGearByTime(
        aggCharacterData,
        aggGearData,
        "h",
      );

      expect(result).toEqual(expectData);
    });

    it("should aggregate hourly timeline by time", async () => {
      const { characterData, gearData } = await generateData();
      const s = dayjs(
        faker.date.between({
          from: fromTime,
          to: toTime,
        }),
      )
        .startOf("h")
        .toDate();

      const e = dayjs(
        faker.date.between({
          from: s,
          to: toTime,
        }),
      ).endOf("h");

      const startTime = dayjs(s).format("YYYY-MM-DD HH");
      const endTime = e.format("YYYY-MM-DD HH");

      const result = await dataAggregationService.getHourlyTimeline({
        startTime,
        endTime,
      });

      const { aggCharacterData, aggGearData } = aggregate(
        characterData,
        gearData,
        {
          startTime,
          endTime,
        },
        "h",
      );
      const expectData = dataAggregationService.aggCharacterAndGearByTime(
        aggCharacterData,
        aggGearData,
        "h",
      );

      expect(result).toEqual(expectData);
    });

    it("should aggregate hourly timeline by timezone", async () => {
      const { characterData, gearData } = await generateData();
      const result = await dataAggregationService.getHourlyTimeline({
        timezone,
      });

      const { aggCharacterData, aggGearData } = aggregate(
        characterData,
        gearData,
        { timezone },
        "h",
      );
      const expectData = dataAggregationService.aggCharacterAndGearByTime(
        aggCharacterData,
        aggGearData,
        "h",
      );

      expect(result).toEqual(expectData);
    });
  });
});
