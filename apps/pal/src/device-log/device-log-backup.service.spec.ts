import { listProjectGears } from "@haivivi/aiot-sdk-ts-fetch";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";
import { createClient, RedisClientType } from "redis";

import { settings } from "src/config";
import { JOB_COMPLIANCE_CHECK_DEVICE_LOG } from "src/config/constants";
import { dayjs } from "src/lib/dayjs";
import { mutiload } from "src/lib/s3";
import { UserService } from "src/user";

import { DeviceLogBackupService } from "./device-log-backup.service";
import { DeviceLogComplianceService } from "./device-log-compliance.service";
import { DeviceLogService } from "./device-log.service";
import { CreateDeviceLogBackupDto } from "./dto/create-device-log-backups.dto";
import { CreateDeviceLogDto } from "./dto/create-device-log.dto";
import {
  DeviceLogBackup,
  DeviceLogBackupSchema,
  DeviceLogBackupStatus,
} from "./entities/device-log-backup.entity";
import {
  DeviceLog,
  DeviceLogSchema,
  DeviceLogSource,
  DeviceLogType,
} from "./entities/device-log.entity";

const mockDeviceLog = (): CreateDeviceLogDto => ({
  source: DeviceLogSource.USER,
  type: DeviceLogType.VD_CREATED,
  userId: "659602f51c6b08c9d3f4ef43",
  deviceSeries: [1],
});

const mockDeviceLog2 = (): CreateDeviceLogDto => ({
  source: DeviceLogSource.SYSTEM,
  type: DeviceLogType.VD_ACHIEVEMENT_UPDATED,
  userId: "659602f51c6b08c9d3f4ef44",
  characterIds: ["659602f51c6b08c9d3f4ef64"],
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-device-log-backup-service-test`;
const { host } = settings.redisLru;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));
jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  listProjectGears: jest.fn(),
}));
jest.mock("src/lib/s3", () => ({
  mutiload: jest.fn(),
}));

describe("DeviceLogBackupService", () => {
  let deviceLogBackupService: DeviceLogBackupService;
  let deviceLogService: DeviceLogService;
  let mongoConnection: Connection;
  let deviceLogModel: Model<DeviceLog>;
  let deviceLogBackupModel: Model<DeviceLogBackup>;
  let redisLruClient: RedisClientType;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    redisLruClient = createClient({
      database: 2,
      url: `redis://${host}`,
    });
    await redisLruClient.connect();
    deviceLogModel = mongoConnection.model<DeviceLog>(
      DeviceLog.name,
      DeviceLogSchema,
    );
    deviceLogBackupModel = mongoConnection.model<DeviceLogBackup>(
      DeviceLogBackup.name,
      DeviceLogBackupSchema,
    );
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeviceLogBackupService,
        {
          provide: getModelToken(DeviceLog.name),
          useValue: deviceLogModel,
        },
        {
          provide: getModelToken(DeviceLogBackup.name),
          useValue: deviceLogBackupModel,
        },
        DeviceLogService,
        DeviceLogComplianceService,
        {
          provide: getQueueToken(JOB_COMPLIANCE_CHECK_DEVICE_LOG),
          useValue: {
            add: jest.fn(),
          },
        },
        UserService,
        {
          provide: "AIOT_CLIENT",
          useValue: {},
        },
        {
          provide: "REDIS_LRU_CLIENT",
          useValue: redisLruClient,
        },
        {
          provide: "REDIS_CLIENT",
          useValue: redisLruClient,
        },
      ],
    }).compile();

    deviceLogService = module.get<DeviceLogService>(DeviceLogService);
    deviceLogBackupService = module.get<DeviceLogBackupService>(
      DeviceLogBackupService,
    );
    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: "659602f51c6b08c9d3f4ef43",
        ns: settings.init.namespace.key,
        scope: "scope",
      },
    });

    (listProjectGears as jest.Mock).mockResolvedValue({
      data: [
        {
          sn: "4G08260002RC02J8",
        },
      ],
    });
    (mutiload as jest.Mock).mockResolvedValue({
      errCode: 0,
    });
  });

  afterAll(async () => {
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
    await redisLruClient.disconnect();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    await redisLruClient.flushDb();
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it("should be defined", () => {
    expect(deviceLogBackupService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("generateDeviceLogBackups", () => {
    it("should generate device log backups", async () => {
      const deviceLog1 = await deviceLogService.create(mockDeviceLog());
      const deviceLog2 = await deviceLogService.create(mockDeviceLog());
      const deviceLog3 = await deviceLogService.create(mockDeviceLog());
      const deviceLog4 = await deviceLogService.create(mockDeviceLog2());
      await deviceLogBackupService.generate(
        dayjs().startOf("day").toDate(),
        dayjs().endOf("day").toDate(),
      );
      const backupsBefore = await deviceLogBackupService.list({});
      expect(backupsBefore).toBeDefined();
      expect(backupsBefore.length).toEqual(2);

      const backup1 = await deviceLogBackupService.list({
        source: DeviceLogSource.USER,
      });
      expect(backup1[0].type).toBe(DeviceLogType.VD_CREATED);
      expect(backup1[0].size).toEqual(3);
      expect(backup1[0].logIds.map((v) => v.toString())).toMatchObject([
        deviceLog1.id.toString(),
        deviceLog2.id.toString(),
        deviceLog3.id.toString(),
      ]);

      const backup2 = await deviceLogBackupService.list({
        userId: "659602f51c6b08c9d3f4ef44",
      });
      expect(backup2[0].type).toBe(DeviceLogType.VD_ACHIEVEMENT_UPDATED);
      expect(backup2[0].size).toEqual(1);
      expect(backup2[0].logIds.map((v) => v.toString())).toMatchObject([
        deviceLog4.id.toString(),
      ]);
    });
  });

  describe("listDeviceLogBackups", () => {
    it("should list device log backups", async () => {
      await deviceLogService.create(mockDeviceLog());
      await deviceLogService.create(mockDeviceLog2());
      await deviceLogBackupService.generate(
        dayjs().startOf("day").toDate(),
        dayjs().endOf("day").toDate(),
      );
      const backups = await deviceLogBackupService.list({});
      expect(backups).toBeDefined();
      expect(backups).toHaveLength(2);
    });
  });

  describe("countDeviceLogBackups", () => {
    it("should count device log backups", async () => {
      await deviceLogService.create(mockDeviceLog());
      await deviceLogService.create(mockDeviceLog2());
      await deviceLogBackupService.generate(
        dayjs().startOf("day").toDate(),
        dayjs().endOf("day").toDate(),
      );
      const backups = await deviceLogBackupService.count({});
      expect(backups).toBeDefined();
      expect(backups).toEqual(2);
    });
  });

  describe("getDeviceLogBackups", () => {
    it("should get device log backup", async () => {
      await deviceLogService.create(mockDeviceLog());
      await deviceLogBackupService.generate(
        dayjs().startOf("day").toDate(),
        dayjs().endOf("day").toDate(),
      );
      const backups = await deviceLogBackupService.list({});
      const id = backups[0].id;
      const found = await deviceLogBackupService.get(id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(backups[0]);
    });
  });

  describe("deleteDeviceLogBackups", () => {
    it("should delete device log backup", async () => {
      await deviceLogService.create(mockDeviceLog());
      await deviceLogBackupService.generate(
        dayjs().startOf("day").toDate(),
        dayjs().endOf("day").toDate(),
      );
      const backups = await deviceLogBackupService.list({});
      const id = backups[0].id;
      const deleted = await deviceLogBackupService.delete(id);
      expect(deleted).toBeDefined();
    });
  });

  describe("clearDeviceLogBackups", () => {
    it("should clear device log backups", async () => {
      await deviceLogService.create(mockDeviceLog());
      await deviceLogService.create(mockDeviceLog2());
      await deviceLogBackupService.generate(
        dayjs().startOf("day").toDate(),
        dayjs().endOf("day").toDate(),
      );
      await deviceLogBackupModel.findOneAndUpdate(
        {
          type: DeviceLogType.VD_ACHIEVEMENT_UPDATED,
        },
        { status: DeviceLogBackupStatus.CLOSE },
      );
      const backups = await deviceLogBackupService.list({});
      expect(backups).toBeDefined();
      expect(backups).toHaveLength(2);

      await deviceLogBackupService.clear();
      const afterClear = await deviceLogBackupService.list({});
      expect(afterClear).toBeDefined();
      expect(afterClear).toHaveLength(1);
      expect(afterClear[0].status).toBe(DeviceLogBackupStatus.CLOSE);
    });
  });

  describe("saveDeviceLogBackupsToDisk", () => {
    it("should save device log backups to disk", async () => {
      const deviceLog = await deviceLogService.create(mockDeviceLog());
      await deviceLogBackupService.generate(
        dayjs().startOf("day").toDate(),
        dayjs().endOf("day").toDate(),
      );

      const backups = await deviceLogBackupService.list({});
      const deviceLogsCountBefore = await deviceLogModel.countDocuments({});
      expect(backups.length).toBe(1);
      expect(backups[0].logIds.length).toBe(1);
      expect(backups[0].logIds[0].toString()).toBe(deviceLog.id.toString());
      expect(deviceLogsCountBefore).toBe(1);

      let backup = backups[0];
      await deviceLogBackupService.saveToDisk(backup.id);

      const deviceLogsCount = await deviceLogModel.countDocuments({});
      backup = await deviceLogBackupModel.findById(backup.id);
      expect(backup.status).toBe(DeviceLogBackupStatus.CLOSE);
      expect(backup.logIds.length).toBe(0);
      expect(deviceLogsCount).toBe(0);
    });

    // it("should handle saving large amount of device log backups to disk", async () => {
    //   // 批量插入 1000 条 device log
    //   const logs: any[] = [];
    //   for (let i = 0; i < 20000; i++) {
    //     logs.push({
    //       ...mockDeviceLog(),
    //       payload: `payload-${i}`,
    //     });
    //   }
    //   await deviceLogModel.insertMany(logs);

    //   // 生成备份
    //   await deviceLogBackupService.generate(
    //     dayjs().startOf("day").toDate(),
    //     dayjs().endOf("day").toDate(),
    //   );

    //   const backups = await deviceLogBackupService.list({});
    //   const deviceLogsCountBefore = await deviceLogModel.countDocuments({});
    //   expect(backups.length).toBe(1);
    //   expect(backups[0].logIds.length).toBe(20000);
    //   expect(deviceLogsCountBefore).toBe(20000);

    //   let backup = backups[0];
    //   await deviceLogBackupService.saveToDisk(backup.id);

    //   const deviceLogsCount = await deviceLogModel.countDocuments({});
    //   backup = await deviceLogBackupModel.findById(backup.id);
    //   expect(backup.status).toBe(DeviceLogBackupStatus.CLOSE);
    //   expect(backup.logIds.length).toBe(0);
    //   expect(deviceLogsCount).toBe(0);
    // }, 30000);
  });

  describe("createDeviceLogBackup", () => {
    it("should throw error while no log matched", async () => {
      await expect(
        deviceLogBackupService.create({
          source: DeviceLogSource.USER,
          type: DeviceLogType.VD_CREATED,
          userId: "659602f51c6b08c9d3f4ef43",
          virtualDeviceIds: "659602f51c6b08c9d3f4ef43",
          start: dayjs().startOf("day").toDate(),
          end: dayjs().endOf("day").toDate(),
        }),
      ).rejects.toThrowError("No device logs found.");
    });

    it("should create device log backup", async () => {
      const dto: CreateDeviceLogBackupDto = {
        source: DeviceLogSource.USER,
        type: DeviceLogType.AIOT_INPUT_MESSAGE,
        userId: new ObjectId().toString(),
        virtualDeviceIds: new ObjectId().toString(),
        start: dayjs().startOf("day").toDate(),
        end: dayjs().endOf("day").toDate(),
      };
      await deviceLogService.create({
        source: DeviceLogSource.USER,
        type: DeviceLogType.AIOT_INPUT_MESSAGE,
        userId: dto.userId,
        virtualDeviceIds: [dto.virtualDeviceIds],
        payload: "test 1",
      });
      await deviceLogService.create({
        source: DeviceLogSource.USER,
        type: DeviceLogType.AIOT_INPUT_MESSAGE,
        userId: dto.userId,
        virtualDeviceIds: [dto.virtualDeviceIds],
        payload: "test",
      });
      await deviceLogService.create({
        source: DeviceLogSource.SYSTEM,
        type: DeviceLogType.VD_DELETED,
        userId: dto.userId,
        virtualDeviceIds: [dto.virtualDeviceIds],
      });
      const created = await deviceLogBackupService.create(dto);
      expect(created).toBeDefined();
      expect(created.size).toBe(2);
      expect(created.status).toBe(DeviceLogBackupStatus.OPEN);
    });
  });
});
