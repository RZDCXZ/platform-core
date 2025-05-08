import { faker } from "@faker-js/faker";
import {
  countProjectGearsByScope,
  listProjectGears,
} from "@haivivi/aiot-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { lodash } from "@repo/ts-utils/lodash";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import {
  DeviceLog,
  DeviceLogSchema,
  DeviceLogSource,
  DeviceLogType,
} from "src/device-log";

import { DataAggScheduleService } from "./data-agg.schedule.service";
import {
  HourlyAggregation,
  HourlyAggregationSchema,
} from "./entities/hourly-aggregation.entity";

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-data-agg-schedule-service-test`;
jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  listProjectGears: jest.fn(),
  countProjectGearsByScope: jest.fn(),
}));

describe("DataAggScheduleService", () => {
  let dataAggScheduleService: DataAggScheduleService;
  let mongoConnection: Connection;
  let hourlyAggregationModel: Model<HourlyAggregation>;
  let deviceLogModel: Model<DeviceLog>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    hourlyAggregationModel = mongoConnection.model<HourlyAggregation>(
      HourlyAggregation.name,
      HourlyAggregationSchema,
    );
    deviceLogModel = mongoConnection.model<DeviceLog>(
      DeviceLog.name,
      DeviceLogSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DataAggScheduleService,
        {
          provide: getModelToken(HourlyAggregation.name),
          useValue: hourlyAggregationModel,
        },
        {
          provide: getModelToken(DeviceLog.name),
          useValue: deviceLogModel,
        },
        {
          provide: getQueueToken("hourly-aggregation-processor"),
          useValue: {
            add: jest.fn(),
          },
        },
        {
          provide: "AIOT_CLIENT",
          useValue: {},
        },
      ],
    }).compile();

    dataAggScheduleService = module.get<DataAggScheduleService>(
      DataAggScheduleService,
    );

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
      data: [
        {
          id: new ObjectId().toString(),
          userScope: "scope",
          sn: "7G096XG0036R03BQ",
        },
        {
          id: new ObjectId().toString(),
          userScope: "scope",
          sn: "4R09DH000360023A",
        },
        {
          id: new ObjectId().toString(),
          userScope: "scope",
          sn: "7R092N00036M024Q",
        },
      ],
    });

    (countProjectGearsByScope as jest.Mock).mockResolvedValue({
      data: [
        {
          userScope: "scope",
          count: 3,
        },
      ],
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
    expect(hourlyAggregationModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("aggregateDataFromDeviceLog ", () => {
    const fromTime = "2024-01-01";
    const toTime = "2024-01-03";
    const generateDeviceLogs = async () => {
      const users = Array.from({
        length: faker.number.int({
          min: 100,
          max: 200,
        }),
      }).map(() => new ObjectId().toString());
      const scopes = Array.from({
        length: faker.number.int({
          min: 5,
          max: 10,
        }),
      }).map((_, i) => `scope-${i}`);
      const characters = Array.from({
        length: faker.number.int({
          min: 100,
          max: 200,
        }),
      }).map(() => new ObjectId().toString());
      const chatTopics = Array.from({
        length: faker.number.int({
          min: 100,
          max: 200,
        }),
      }).map(() => new ObjectId().toString());
      const gears = Array.from({
        length: faker.number.int({
          min: 100,
          max: 200,
        }),
      }).map(() => new ObjectId().toString());
      const deviceLogs = Array.from({
        length: faker.number.int({
          min: 100,
          max: 200,
        }),
      }).map(() => ({
        source: faker.helpers.arrayElement(Object.values(DeviceLogSource)),
        type: faker.helpers.arrayElement(Object.values(DeviceLogType)),
        userId: faker.helpers.arrayElement(users),
        userScope: faker.helpers.arrayElement(scopes),
        userIds: faker.helpers.arrayElements(
          users,
          faker.number.int({
            min: 2,
            max: 5,
          }),
        ),
        characterIds: faker.helpers.arrayElements(
          characters,
          faker.number.int({
            min: 2,
            max: 5,
          }),
        ),
        chatTopicIds: faker.helpers.arrayElements(
          chatTopics,
          faker.number.int({
            min: 2,
            max: 5,
          }),
        ),
        gearIds: faker.helpers.arrayElements(
          gears,
          faker.number.int({
            min: 2,
            max: 5,
          }),
        ),
        deviceSeries: faker.helpers.arrayElements(
          [1, 2, 3, 4, 5],
          faker.number.int({
            min: 1,
            max: 2,
          }),
        ),
        payload: JSON.stringify({
          text: faker.string.alphanumeric({
            length: {
              min: 10,
              max: 100,
            },
          }),
        }),
        createAt: faker.date.between({
          from: fromTime,
          to: toTime,
        }),
      }));
      await deviceLogModel.insertMany(deviceLogs);
      return deviceLogs;
    };

    const getExpectedResult = (
      deviceLogs: DeviceLog[],
      start: Date,
      end: Date,
    ) => {
      const aggregatedData = lodash
        .chain(deviceLogs)
        .filter(
          (v) =>
            dayjs.utc(v.createAt).diff(start) >= 0 &&
            dayjs.utc(v.createAt).diff(end) <= 0,
        )
        .flatMap((v) =>
          v.characterIds.map((c) => ({
            ...v,
            characterIds: c,
          })),
        )
        .flatMap((v) =>
          v.deviceSeries.map((c) => ({
            ...v,
            deviceSeries: c,
          })),
        )
        .flatMap((v) =>
          v.chatTopicIds.map((c) => ({
            ...v,
            chatTopicIds: c,
          })),
        )
        .groupBy(
          (v) =>
            `${v.userScope}:${v.characterIds}:${v.deviceSeries}:${v.chatTopicIds}`,
        )
        .mapValues((v, k) => {
          const [userScope, characterId, series, chatTopicId] = k.split(":");
          const onlineDevices = new Set();
          let aiOutputWordsTotal = 0;
          let humanInputWordsTotal = 0;
          let conversationCount = 0;
          for (const e of v) {
            if (e.type === DeviceLogType.AITO_OUTPUT_MESSAGE) {
              aiOutputWordsTotal += JSON.parse(e.payload).text.length;
            }
            if (e.type === DeviceLogType.AIOT_INPUT_MESSAGE) {
              humanInputWordsTotal += JSON.parse(e.payload).text.length;
            }
            if (
              e.payload &&
              (e.type === DeviceLogType.AITO_OUTPUT_MESSAGE ||
                e.type === DeviceLogType.AIOT_INPUT_MESSAGE)
            ) {
              conversationCount++;
            }
            e.gearIds.forEach((gearId) => onlineDevices.add(gearId));
          }
          return {
            userScope,
            characterId,
            chatTopicId,
            series: +series,
            onlineDevices: [...onlineDevices],
            onlineDevicesCount: onlineDevices.size,
            aiOutputWordsTotal,
            humanInputWordsTotal,
            conversationCount,
          };
        })
        .value();
      return aggregatedData;
    };

    it("should aggregate data from device log", async () => {
      await generateDeviceLogs();
      const startTime = faker.date.between({
        from: fromTime,
        to: toTime,
      });
      const start = dayjs(startTime).startOf("hour");
      const end = dayjs(startTime).endOf("hour");
      await dataAggScheduleService.aggregateDataFromDeviceLog(
        start.toDate(),
        end.toDate(),
      );
      const result = await hourlyAggregationModel
        .find({})
        .select(
          "-_id userScope characterId chatTopicId series onlineDevices onlineDevicesCount aiOutputWordsTotal humanInputWordsTotal conversationCount",
        )
        .lean();
      const deviceLogs = await deviceLogModel
        .find({})
        .sort({ createAt: 1 })
        .lean();
      const received = getExpectedResult(
        deviceLogs,
        start.toDate(),
        end.toDate(),
      );
      result.forEach((v) => {
        const key = `${v.userScope}:${v.characterId}:${v.series}:${v.chatTopicId}`;
        const expected = received[key];
        expect(expected).toBeDefined();
        expect({
          ...v,
          onlineDevices: v.onlineDevices.sort(),
        }).toEqual({
          ...expected,
          onlineDevices: expected.onlineDevices.sort(),
        });
      });
    });
  });

  // describe('aggregateDataFromAIot ', () => {
  //   it('should aggregate data from aiot', async () => {
  //     const startTime = faker.date.past();
  //     const start = dayjs(startTime).startOf('hour');
  //     const end = dayjs(startTime).endOf('hour');
  //     await dataAggScheduleService.aggregateDataFromAIot(start.toDate(), end.toDate());
  //     const deviceAgg = await hourlyAggregationModel
  //       .findOne({
  //         type: HourlyAggregationType.GEAR_ACTIVE,
  //       })
  //       .exec();
  //     expect(deviceAgg).toBeDefined();
  //     expect(deviceAgg.activatedDevicesCount).toBe(3);
  //     expect(deviceAgg.userScope).toBe('scope');
  //     expect(deviceAgg.series).toBe(1);
  //   });
  // });
});
