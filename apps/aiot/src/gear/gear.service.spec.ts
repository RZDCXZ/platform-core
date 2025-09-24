import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "dayjs";
import { connect, Connection, Model, Types } from "mongoose";
import { createClient, RedisClientType } from "redis";

import { settings } from "src/config";

import { CreateGearDto } from "./dto/create-gear.dto";
import { GearStateDto } from "./dto/gear-state.dto";
import { GearState } from "./entities/gear-state.entity";
import { GearStats } from "./entities/gear-stats.entity";
import { Gear, GearSchema } from "./entities/gear.entity";
import { GearService, mergeState, mergeStats } from "./gear.service";

const { host } = settings.redis;

const mockGearStateDto: GearStateDto = {
  v: 1,
  t: 1704627672474,
  s: "sleeping",
  ut: 1704627672474,
};

const mockGearState: GearState = {
  time: 1704627672474,
  state: "sleeping",
  update_at: 1704627672474,
};

const mergeStateSrc: GearStateDto = {
  v: 1,
  t: 1704627673474,
  s: "ready",
  ut: 1704627673474,
};

const mergeStateDest: GearState = {
  time: 1704627672474,
  state: "sleeping",
  update_at: 1704627672474,
};

const mockGearStats: GearStats = {
  time: 1704627672474,
  last_reset_at: 1704627672474,
  volume: {
    percentage: 27,
    update_at: 1704627672474,
  },
  battery: {
    percentage: 27,
    is_charging: false,
    voltage: 3700,
    temperature: 30.5,
    original_capacity: 3000,
    current_capacity: 2100,
    cycle_count: 150,
  },
  wifi_network: {
    ip: "192.168.1.2",
    gateway: "192.168.1.1/24",
    dns: ["192.168.1.1"],
    ssid: "HAIVIVI-IoT",
    security: "WPA2",
    rssi: -30,
    mac: "4a:81:d4:8a:4a:93",
  },
  system_version: {
    current_build: 1386,
    currenct_version: "1.0.0",
    update_at: 1704627672474,
    installing_build: 1456,
    installing_version: "1.0.0",
    installing_percentage: 20,
  },
  wifi_store: {
    list: [
      {
        ssid: "Network1",
        security: "WPA2",
        last_connect_at: 1704627672474,
      },
    ],
    update_at: 1704627672474,
  },
  system_cpu: {
    load_avg: 1.8,
    cores: 4,
    temperature: 20,
  },
  system_mem: {
    total: 4096,
    free: 2048,
    used: 1024,
  },
  system_disk: [
    {
      total: 128000,
      available: 100000,
    },
  ],
};

const mergeStatsData: GearStats = {
  time: 1704627672474,
  last_reset_at: 1704627672474,
  volume: {
    percentage: 27,
    update_at: 1704627672474,
  },
  battery: {
    percentage: 27,
    is_charging: false,
    voltage: 3700,
    temperature: 30.5,
    original_capacity: 3000,
    current_capacity: 2100,
    cycle_count: 150,
  },
};

const mockGear: CreateGearDto = {
  eid: "eid",
  sn: "sn",
};
const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-aiot-gear-service-test`;

describe("GearService", () => {
  let mongoConnection: Connection;
  let service: GearService;
  let gearModel: Model<Gear>;
  let redisClient: RedisClientType;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    gearModel = mongoConnection.model<Gear>(Gear.name, GearSchema);
    redisClient = createClient({
      database: 2,
      url: `redis://${host}`,
    });
    await redisClient.connect();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GearService,
        {
          provide: getModelToken(Gear.name),
          useValue: gearModel,
        },
        {
          provide: "REDIS_CLIENT",
          useValue: redisClient,
        },
        {
          provide: "AUTH_CLIENT",
          useValue: {
            getUser: jest.fn().mockResolvedValue({
              data: {
                id: "xxxx",
                scope: "mock",
              },
            }),
          },
        },
      ],
    }).compile();

    service = module.get<GearService>(GearService);
    await gearModel.syncIndexes();
  });

  afterAll(async () => {
    await redisClient.disconnect();
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
  });

  afterEach(async () => {
    await redisClient.flushDb();
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createGear", () => {
    it("should create a gear", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      const gear = await service.create(projectId, createBy, mockGear);

      expect(gear).toBeDefined();
      expect(gear).toMatchObject({
        ...mockGear,
        projectId,
      });
    });
  });

  describe("countGear", () => {
    it("should count gears", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      await service.create(projectId, createBy, mockGear);

      let count = await service.count(projectId, {});
      expect(count).toBe(1);

      // count with updateAt
      count = await service.count(projectId, {
        updateAt_gte: dayjs().subtract(2, "hour").toDate(),
        updateAt_lte: dayjs().subtract(1, "hour").toDate(),
      });
      expect(count).toBe(0);

      count = await service.count(projectId, {
        updateAt_gte: dayjs().subtract(1, "hour").toDate(),
        updateAt_lte: dayjs().add(1, "hour").toDate(),
      });

      expect(count).toBe(1);
    });
  });

  describe("listGears", () => {
    it("should list gears", async () => {
      const projectId1 = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      await service.create(projectId1, createBy, mockGear);

      const projectId2 = new Types.ObjectId().toString();
      await service.create(projectId2, createBy, {
        eid: "eid2",
        sn: "sn2",
      });

      let gears = await service.list(projectId1, {});

      expect(gears).toHaveLength(1);

      // list with updateAt
      gears = await service.list(projectId1, {
        updateAt_gte: dayjs().subtract(2, "hour").toDate(),
        updateAt_lte: dayjs().subtract(1, "hour").toDate(),
      });

      expect(gears).toHaveLength(0);

      gears = await service.list(projectId1, {
        updateAt_gte: dayjs().subtract(1, "hour").toDate(),
        updateAt_lte: dayjs().add(1, "hour").toDate(),
      });

      expect(gears).toHaveLength(1);
    });
  });

  describe("getGear", () => {
    it("should get a gear", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      const gear = await service.create(projectId, createBy, mockGear);
      const found = await service.get(gear.id);

      expect(found).toBeDefined();
      expect(found).toMatchObject({
        ...mockGear,
        projectId,
      });
    });
  });

  describe("getGearByEid", () => {
    it("should get a gear", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      const gear = await service.create(projectId, createBy, mockGear);
      const found = await service.getBySearchCriteria(
        projectId,
        `eid:${gear.eid}`,
      );

      expect(found).toBeDefined();
      expect(found).toMatchObject({
        ...mockGear,
        projectId,
      });
    });
  });

  describe("updateGear", () => {
    it("should update a gear", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      const gear = await service.create(projectId, createBy, mockGear);
      const updateDoc = { eid: "eid2" };
      const updated = await service.update(gear.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("deleteGear", () => {
    it("should delete a gear", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      const gear = await service.create(projectId, createBy, mockGear);
      await service.delete(gear.id);
      const found = await service.get(gear.id);
      expect(found).toEqual(null);
    });
  });

  describe("saveGearState", () => {
    it("should create gear state", async () => {
      await service.saveGearState("123", mockGearStateDto);
      expect(await service.getGearStateResult("123")).toMatchObject({
        state: mockGearState,
      });
    });

    it("should update gear state", async () => {
      await service.saveGearState("1234", mockGearStateDto);
      await service.saveGearState("1234", {
        s: "ready",
        t: mockGearStateDto.t + 1000,
        ut: mockGearStateDto.ut + 1000,
        v: 1,
      });
      expect(await service.getGearStateResult("1234")).toMatchObject({
        state: {
          ...mockGearState,
          state: "ready",
          time: mockGearStateDto.t + 1000,
          update_at: mockGearStateDto.ut + 1000,
        },
      });
    });

    it("should not update gear state", async () => {
      await service.saveGearState("1234", mockGearStateDto);

      // 版本不匹配
      await expect(
        service.saveGearState("1234", {
          s: "ready",
          t: mockGearStateDto.t + 1000,
          ut: mockGearStateDto.ut + 1000,
          v: 2,
        }),
      ).rejects.toThrowError();

      // 消息延迟
      await service.saveGearState("1234", {
        s: "ready",
        t: mockGearStateDto.t - 1000,
        ut: mockGearStateDto.ut + 1000,
        v: 1,
      });
      expect(await service.getGearStateResult("1234")).toMatchObject({
        state: mockGearState,
      });

      await service.saveGearState("1234", {
        s: "ready",
        t: mockGearStateDto.t + 1000,
        ut: mockGearStateDto.ut - 1000,
        v: 1,
      });
      expect(await service.getGearStateResult("1234")).toMatchObject({
        state: mockGearState,
      });
    });

    it("should add gear state", async () => {
      await service.saveGearStats("1234", {
        ...mockGearStats,
        version: 1,
      });
      await service.saveGearState("1234", mockGearStateDto);
      expect(await service.getGearStateResult("1234")).toMatchObject({
        state: mockGearState,
        stats: mockGearStats,
      });
    });
  });

  describe("saveGearStats", () => {
    it("should create gear stats", async () => {
      await service.saveGearStats("1234", {
        ...mockGearStats,
        version: 1,
      });
      expect(await service.getGearStateResult("1234")).toMatchObject({
        stats: mockGearStats,
      });
    });

    it("should update gear state", async () => {
      await service.saveGearStats("1234", {
        ...mockGearStats,
        version: 1,
      });
      await service.saveGearStats("1234", {
        version: 1,
        volume: {
          update_at: mockGearStats.volume.update_at + 1000,
          percentage: 98,
        },
        time: mockGearStats.time + 1000,
      });
      expect(await service.getGearStateResult("1234")).toMatchObject({
        stats: {
          ...mockGearStats,
          volume: {
            update_at: mockGearStats.volume.update_at + 1000,
            percentage: 98,
          },
          time: mockGearStats.time + 1000,
        },
      });
    });

    it("should not update gear state", async () => {
      // 版本不匹配
      await expect(
        service.saveGearStats("1234", {
          ...mockGearStats,
          version: 2,
        }),
      ).rejects.toThrowError();

      await service.saveGearStats("1234", {
        ...mockGearStats,
        version: 1,
      });

      await service.saveGearStats("1234", {
        version: 1,
        volume: {
          update_at: mockGearStats.volume.update_at + 1000,
          percentage: 98,
        },
        time: mockGearStats.time - 1000,
      });
      expect(await service.getGearStateResult("1234")).toMatchObject({
        stats: mockGearStats,
      });

      await service.saveGearStats("1234", {
        version: 1,
        time: mockGearStats.time + 1000,
      });
      expect(await service.getGearStateResult("1234")).toMatchObject({
        stats: {
          ...mockGearStats,
          time: mockGearStats.time + 1000,
        },
      });
    });

    it("should add gear stats", async () => {
      await service.saveGearState("1234", mockGearStateDto);
      await service.saveGearStats("1234", {
        ...mockGearStats,
        version: 1,
      });
      expect(await service.getGearStateResult("1234")).toMatchObject({
        stats: mockGearStats,
        state: mockGearState,
      });
    });

    it("should handle MQTT message with wifi_scan field gracefully", async () => {
      // 模拟包含 wifi_scan 的 MQTT 消息（旧设备可能发送的数据）
      const mqttPayloadWithWifiScan = {
        version: 1,
        time: Date.now(),
        wifi_scan: {
          list: [
            {
              ssid: "TestNetwork",
              rssi: -45,
              security: "WPA2",
              bssid: "aa:bb:cc:dd:ee:ff",
            },
          ],
          update_at: Date.now(),
        },
        volume: {
          percentage: 50,
          update_at: Date.now(),
        },
        battery: {
          percentage: 80,
          is_charging: false,
          voltage: 3700,
          temperature: 25.5,
          original_capacity: 3000,
          current_capacity: 2400,
          cycle_count: 120,
        },
      };

      // 应该能正常保存包含 wifi_scan 的数据
      await service.saveGearStats("test-gear-id", mqttPayloadWithWifiScan);

      // 验证数据被正确保存
      const result = await service.getGearStateResult("test-gear-id");

      // 其他字段应该正常保存
      expect(result.stats.volume).toBeDefined();
      expect(result.stats.volume.percentage).toBe(50);
      expect(result.stats.battery).toBeDefined();
      expect(result.stats.battery.percentage).toBe(80);

      // wifi_scan 字段应该也被保存（作为动态字段）
      expect(result.stats.wifi_scan).toBeDefined();
      expect(result.stats.wifi_scan.list).toHaveLength(1);
      expect(result.stats.wifi_scan.list[0].ssid).toBe("TestNetwork");

      // 验证时间戳正确更新
      expect(result.stats.time).toBe(mqttPayloadWithWifiScan.time);
    });
  });

  describe("getGearStateResult", () => {
    it("should get gear state result to be null", async () => {
      expect(await service.getGearStateResult("1234")).toMatchObject({});
    });

    it("should get gear state result to be real", async () => {
      await service.saveGearState("1234", mockGearStateDto);
      await service.saveGearStats("1234", {
        ...mockGearStats,
        version: 1,
      });
      expect(await service.getGearStateResult("1234")).toMatchObject({
        stats: mockGearStats,
        state: mockGearState,
      });
    });
  });

  describe("mergeState", () => {
    it("src version should equal 1", () => {
      const src = {
        ...mergeStateSrc,
        v: 2,
      };
      const dest = mergeStateDest;
      expect(mergeState(dest, src)).toEqual(dest);
    });

    it("src t should more than dest time", () => {
      const src = {
        ...mergeStateSrc,
        t: mergeStateSrc.t - 2000,
      };
      const dest = mergeStateDest;
      expect(mergeState(dest, src)).toEqual(dest);
    });

    it("src ut should no less than dest update_at", () => {
      const src = {
        ...mergeStateSrc,
        t: mergeStateSrc.ut - 2000,
      };
      const dest = mergeStateDest;
      expect(mergeState(dest, src)).toEqual(dest);
    });

    it("should update", () => {
      const src = mergeStateSrc;
      const dest = mergeStateDest;
      expect(mergeState(dest, src)).toMatchObject({
        time: src.t,
        state: src.s,
        update_at: src.ut,
      });
    });
  });

  describe("mergeStats", () => {
    it("src version should equal 1", () => {
      const src = {
        ...mergeStatsData,
        time: mockGearStats.time + 1000,
        version: 2,
      };
      const dest = mergeStatsData;
      expect(mergeStats(dest, src)).toEqual(dest);
    });

    it("src t should more than dest time", () => {
      const src = {
        ...mergeStatsData,
        time: mergeStatsData.time - 1000,
        version: 1,
      };
      const dest = mergeStatsData;
      expect(mergeStats(dest, src)).toEqual(dest);
    });

    it("add key if not exist", () => {
      const src = {
        time: mergeStatsData.time + 1000,
        last_reset_at: mergeStatsData.last_reset_at,
        version: 1,
        battery: mergeStatsData.battery,
      };
      const dest = {
        time: mergeStatsData.time,
        last_reset_at: mergeStatsData.last_reset_at,
      };
      const result = mergeStats(dest, src);
      expect(result.battery).toEqual(src.battery);
    });

    it("keep last_reset_at if no more than dest", () => {
      const src = {
        time: mergeStatsData.time + 1000,
        last_reset_at: mergeStatsData.last_reset_at - 1000,
        version: 1,
      };
      const dest = {
        time: mergeStatsData.time,
        last_reset_at: mergeStatsData.last_reset_at,
      };
      expect(mergeStats(dest, src).last_reset_at).toEqual(dest.last_reset_at);
    });

    it("update last_reset_at if more than dest", () => {
      const src = {
        time: mergeStatsData.time + 1000,
        last_reset_at: mergeStatsData.last_reset_at + 1000,
        version: 1,
      };
      const dest = {
        time: mergeStatsData.time,
        last_reset_at: mergeStatsData.last_reset_at,
      };
      expect(mergeStats(dest, src).last_reset_at).toEqual(src.last_reset_at);
    });

    it("key key if no shouldUpdate and no isInvalid", () => {
      const src = {
        time: mergeStatsData.time + 1000,
        last_reset_at: mergeStatsData.last_reset_at,
        version: 1,
        volume: mergeStatsData.volume,
      };
      const dest = {
        time: mergeStatsData.time,
        last_reset_at: mergeStatsData.last_reset_at,
        volume: mergeStatsData.volume,
      };

      // !shouldUpdate && !isInvalid 不更新
      src.volume.update_at = mergeStatsData.volume.update_at - 1000;
      dest.volume.update_at = Date.now();
      expect(mergeStats(dest, src).volume.update_at).toEqual(
        dest.volume.update_at,
      );
    });

    it("update key if shouldUpdate", () => {
      const src = {
        time: mergeStatsData.time + 1000,
        last_reset_at: mergeStatsData.last_reset_at,
        version: 1,
        volume: mergeStatsData.volume,
      };
      const dest = {
        time: mergeStatsData.time,
        last_reset_at: mergeStatsData.last_reset_at,
        volume: mergeStatsData.volume,
      };

      // shouldUpdate 更新
      src.volume.update_at = mergeStatsData.volume.update_at + 1000;
      expect(mergeStats(dest, src).volume).toEqual(src.volume);
    });

    it("update key if no shouldUpdate but isInvalid", () => {
      const src = {
        time: mergeStatsData.time + 1000,
        last_reset_at: mergeStatsData.last_reset_at,
        version: 1,
        volume: mergeStatsData.volume,
      };
      const dest = {
        time: mergeStatsData.time,
        last_reset_at: mergeStatsData.last_reset_at,
        volume: mergeStatsData.volume,
      };

      // no shouldUpdate but isInvalid 更新
      src.volume.update_at = mergeStatsData.volume.update_at - 1000;
      dest.volume.update_at = Date.now() + 20 * 60 * 1000;
      expect(mergeStats(dest, src).volume).toEqual(src.volume);
    });
  });

  describe("updateConnectionState", () => {
    let gear: Gear;
    const firstSeenAt = 1725347957561;
    const firstSeenIp = "192.168.0.10";
    const lastSeenAt = 1725348313286;
    const lastSeenIp = "192.168.0.11";

    beforeEach(async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      gear = await service.create(projectId, createBy, mockGear);
    });

    it("should update gear firstSeenIp and firstSeenAt", async () => {
      await service.updateConnectState(gear.id, firstSeenIp, firstSeenAt);
      const result = await service.get(gear.id);
      expect({
        firstSeenIp: result.firstSeenIp,
        firstSeenAt: new Date(result.firstSeenAt).getTime(),
        lastSeenIp: result.lastSeenIp,
        lastSeenAt: new Date(result.lastSeenAt).getTime(),
      }).toMatchObject({
        firstSeenIp,
        firstSeenAt,
        lastSeenIp: firstSeenIp,
        lastSeenAt: firstSeenAt,
      });
    });

    it("should update gear lastSeenIp and lastSeenAt", async () => {
      await service.updateConnectState(gear.id, firstSeenIp, firstSeenAt);
      const firstResult = await service.get(gear.id);
      await service.updateConnectState(gear.id, lastSeenIp, lastSeenAt);
      const lastResult = await service.get(gear.id);

      expect(firstResult.firstSeenIp).toEqual(lastResult.firstSeenIp);
      expect(firstResult.firstSeenAt).toEqual(lastResult.firstSeenAt);

      expect({
        firstSeenIp: lastResult.firstSeenIp,
        firstSeenAt: new Date(lastResult.firstSeenAt).getTime(),
        lastSeenIp: lastResult.lastSeenIp,
        lastSeenAt: new Date(lastResult.lastSeenAt).getTime(),
      }).toMatchObject({
        firstSeenIp,
        firstSeenAt,
        lastSeenIp,
        lastSeenAt,
      });
    });
  });
});
