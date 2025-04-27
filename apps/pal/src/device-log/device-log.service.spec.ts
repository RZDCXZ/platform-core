import { listProjectGears } from "@haivivi/aiot-sdk-ts-fetch";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { NotFoundException, PreconditionFailedException } from "@nestjs/common";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { connect, Connection, Model, Types } from "mongoose";
import { createClient, RedisClientType } from "redis";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { UserService } from "src/user";
import { VirtualDevice } from "src/virtual-device";

import { DeviceLogBackupService } from "./device-log-backup.service";
import { DeviceLogService } from "./device-log.service";
import { CreateDeviceLogAiotInputCommandDto } from "./dto/create-device-aiot-input-command.dto";
import { CreateDeviceLogAiotInputMessageDto } from "./dto/create-device-aiot-input-message.dto";
import { CreateDeviceLogAiotOutputCommandDto } from "./dto/create-device-aiot-output-command.dto";
import { CreateDeviceLogAiotOutputMessageDto } from "./dto/create-device-aiot-output-message.dto";
import { CreateDeviceLogVdAchievementUpdatedDto } from "./dto/create-device-log-vd-achievement-updated.dto";
import { CreateDeviceLogVdBindingChangedDto } from "./dto/create-device-log-vd-binding-changed.dto";
import { CreateDeviceLogVdCreatedDto } from "./dto/create-device-log-vd-created.dto";
import { CreateDeviceLogVdDeletedDto } from "./dto/create-device-log-vd-deleted.dto";
import { CreateDeviceLogVdEpithetUpdatedDto } from "./dto/create-device-log-vd-epithet-updated.dto";
import { CreateDeviceLogVdUInvitationDto } from "./dto/create-device-log-vd-invitation.dto";
import { CreateDeviceLogVdJungTheoryUpdatedDto } from "./dto/create-device-log-vd-jung-theory-updated.dto";
import { CreateDeviceLogVdMitUpdatedDto } from "./dto/create-device-log-vd-mit-updated.dto";
import { CreateDeviceLogVdReportCreatedDto } from "./dto/create-device-log-vd-report-created.dto";
import { CreateDeviceLogVdUpdatedDto } from "./dto/create-device-log-vd-updated.dto";
import { CreateDeviceLogDto } from "./dto/create-device-log.dto";
import { Sort } from "./dto/list-device-log-by-timeline.dto";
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
import { AiotMessageEmotion } from "./entities/payload-aiot-input-message.entity";
import { VdInvitationType } from "./entities/payload-vd-invitation.entity";

const mockDeviceLog = (): CreateDeviceLogDto => ({
  source: DeviceLogSource.USER,
  type: DeviceLogType.VD_CREATED,
  userId: "659602f51c6b08c9d3f4ef43",
});

const mockAnotherDeviceLog = (): CreateDeviceLogDto => ({
  source: DeviceLogSource.SYSTEM,
  type: DeviceLogType.VD_CREATED,
  userId: "659602f51c6b08c9d3f4ef43",
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-device-log-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));
jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  listProjectGears: jest.fn(),
}));

const { host } = settings.redisLru;
describe("DeviceLogService", () => {
  let deviceLogBackupService: DeviceLogBackupService;
  let deviceLogService: DeviceLogService;
  let mongoConnection: Connection;
  let deviceLogModel: Model<DeviceLog>;
  let deviceLogBackupModel: Model<DeviceLogBackup>;
  let redisLruClient: RedisClientType;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    redisLruClient = createClient({ database: 2, url: `redis://${host}` });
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
        DeviceLogService,
        DeviceLogBackupService,
        {
          provide: getModelToken(DeviceLog.name),
          useValue: deviceLogModel,
        },
        {
          provide: getModelToken(DeviceLogBackup.name),
          useValue: deviceLogBackupModel,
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
  });

  afterAll(async () => {
    // drop the database
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
    await redisLruClient.disconnect();
  });

  afterEach(async () => {
    await redisLruClient.flushDb();
    jest.restoreAllMocks();
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it("should be defined", () => {
    expect(deviceLogService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createDeviceLog", () => {
    it("should create a device log", async () => {
      const toBeCreated = mockDeviceLog();
      const deviceLog = await deviceLogService.create(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject(toBeCreated);
    });

    it("should create a aiot input command log", async () => {
      const toBeCreated: CreateDeviceLogAiotInputCommandDto = {
        source: DeviceLogSource.AIOT,
        userId: new Types.ObjectId().toString(),
        payload: {
          gearId: new Types.ObjectId().toString(),
          virtualDeviceId: new Types.ObjectId().toString(),
          text: "message text",
          deviceVersion: "deviceVersion",
          agentVersion: "agentVersion",
        },
      };
      const deviceLog =
        await deviceLogService.createAiotInputCommandLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.AITO_INPUT_COMMAND);
    });

    it("should create a aiot output command log", async () => {
      const toBeCreated: CreateDeviceLogAiotOutputCommandDto = {
        source: DeviceLogSource.AIOT,
        userId: new Types.ObjectId().toString(),
        payload: {
          gearId: new Types.ObjectId().toString(),
          virtualDeviceId: new Types.ObjectId().toString(),
          text: "message text",
          responseToMessageId: new Types.UUID().toString(),
          agentVersion: "agentVersion",
        },
      };
      const deviceLog =
        await deviceLogService.createAiotOutputCommandLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.AITO_OUTPUT_COMMAND);
    });

    it("should create a aiot input message log", async () => {
      const toBeCreated: CreateDeviceLogAiotInputMessageDto = {
        source: DeviceLogSource.AIOT,
        userId: new Types.ObjectId().toString(),
        payload: {
          messageId: new Types.UUID().toString(),
          text: "message text",
          audioUrl: "message audioUrl",
          emotion: AiotMessageEmotion.ANGRY,
          deviceVersion: "deviceVersion",
          agentVersion: "agentVersion",
          gearId: new Types.ObjectId().toString(),
          virtualDeviceId: new Types.ObjectId().toString(),
        },
      };
      const deviceLog =
        await deviceLogService.createAiotInputMessageLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.AIOT_INPUT_MESSAGE);
    });

    it("should create a aiot output message log", async () => {
      const toBeCreated: CreateDeviceLogAiotOutputMessageDto = {
        source: DeviceLogSource.AIOT,
        userId: new Types.ObjectId().toString(),
        payload: {
          messageId: new Types.UUID().toString(),
          text: "message text",
          audioUrl: "message audioUrl",
          emotion: AiotMessageEmotion.ANGRY,
          responseToMessageId: new Types.UUID().toString(),
          agentVersion: "agentVersion",
          gearId: new Types.ObjectId().toString(),
          virtualDeviceId: new Types.ObjectId().toString(),
          virtualDeviceSnapshot: {} as VirtualDevice,
        },
      };
      const deviceLog =
        await deviceLogService.createAiotOutputMessageLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.AITO_OUTPUT_MESSAGE);
    });

    it("should create a virtual device achievement updated log", async () => {
      const toBeCreated: CreateDeviceLogVdAchievementUpdatedDto = {
        source: DeviceLogSource.USER,
        userId: new Types.ObjectId().toString(),
        payload: {
          virtualDeviceId: new Types.ObjectId().toString(),
          progressValue: 10.01,
        },
      };
      const deviceLog =
        await deviceLogService.createVdAchievementUpdatedLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.VD_ACHIEVEMENT_UPDATED);
    });

    it("should create a virtual device bingding updated log", async () => {
      const toBeCreated: CreateDeviceLogVdBindingChangedDto = {
        source: DeviceLogSource.USER,
        userId: new Types.ObjectId().toString(),
        payload: {
          virtualDeviceId: new Types.ObjectId().toString(),
          prevGearId: new Types.ObjectId().toString(),
        },
      };
      const deviceLog =
        await deviceLogService.createVdBindingChangedLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.VD_BINDING_CHANGED);
    });

    it("should create a virtual device created log", async () => {
      const toBeCreated: CreateDeviceLogVdCreatedDto = {
        source: DeviceLogSource.USER,
        userId: new Types.ObjectId().toString(),
        payload: {
          virtualDeviceId: new Types.ObjectId().toString(),
          virtualDevice: {} as VirtualDevice,
        },
      };
      const deviceLog = await deviceLogService.createVdCreatedLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.VD_CREATED);
    });

    it("should create a virtual device deleted log", async () => {
      const toBeCreated: CreateDeviceLogVdDeletedDto = {
        source: DeviceLogSource.USER,
        userId: new Types.ObjectId().toString(),
        payload: {
          virtualDeviceId: new Types.ObjectId().toString(),
        },
      };
      const deviceLog = await deviceLogService.createVdDeletedLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.VD_DELETED);
    });

    it("should create a virtual device invitation log", async () => {
      const toBeCreated: CreateDeviceLogVdUInvitationDto = {
        source: DeviceLogSource.USER,
        userId: new Types.ObjectId().toString(),
        payload: {
          virtualDeviceId: new Types.ObjectId().toString(),
          familyMemberId: new Types.ObjectId().toString(),
          invitationId: new Types.ObjectId().toString(),
          type: VdInvitationType.CANCEL,
        },
      };
      const deviceLog =
        await deviceLogService.createVdInvitationLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.VD_INVITATION);
    });

    it("should create a virtual device multiple intelligence theory score updated log", async () => {
      const toBeCreated: CreateDeviceLogVdMitUpdatedDto = {
        source: DeviceLogSource.USER,
        userId: new Types.ObjectId().toString(),
        payload: {
          virtualDeviceId: new Types.ObjectId().toString(),
          mitScore: {
            linguistic: 0,
            logical: 0,
            spatial: 0,
            kinesthetic: 0,
            musical: 0,
            interpersonal: 0,
            introspective: 0,
            naturalistic: 0,
            existential: 0,
            calculationState: "test",
          },
        },
      };
      const deviceLog =
        await deviceLogService.createVdMitUpdatedLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.VD_MIT_UPDATED);
    });

    it("should create a virtual device jung theory score updated log", async () => {
      const toBeCreated: CreateDeviceLogVdJungTheoryUpdatedDto = {
        source: DeviceLogSource.USER,
        userId: new Types.ObjectId().toString(),
        payload: {
          virtualDeviceId: new Types.ObjectId().toString(),
          jungTheoryScore: {
            extraThinking: 0,
            introThinking: 0,
            extraFeeling: 0,
            introFeeling: 0,
            extraSensing: 0,
            introSensing: 0,
            extraIntuition: 0,
            introIntuition: 0,
            calculationState: "test",
          },
        },
      };
      const deviceLog =
        await deviceLogService.createVdJungTheoryUpdatedLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.VD_JT_UPDATED);
    });

    it("should create a virtual device epithet updated log", async () => {
      const toBeCreated: CreateDeviceLogVdEpithetUpdatedDto = {
        source: DeviceLogSource.SYSTEM,
        userId: new Types.ObjectId().toString(),
        payload: {
          virtualDeviceId: new Types.ObjectId().toString(),
          epithet: {
            title: "title",
            description: "description",
            calculationState: "test",
          },
        },
      };
      const deviceLog =
        await deviceLogService.createVdEpithetUpdatedLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.VD_EPITHET_UPDATED);
    });

    it("should create a virtual device report created log", async () => {
      const toBeCreated: CreateDeviceLogVdReportCreatedDto = {
        source: DeviceLogSource.SYSTEM,
        userId: new Types.ObjectId().toString(),
        payload: {
          virtualDeviceId: new Types.ObjectId().toString(),
          reportId: new Types.ObjectId().toString(), // Report ID
        },
      };
      const deviceLog =
        await deviceLogService.createVdReportCreatedLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.VD_REPORT_CREATED);
    });

    it("should create a virtual device updated log", async () => {
      const toBeCreated: CreateDeviceLogVdUpdatedDto = {
        source: DeviceLogSource.USER,
        userId: new Types.ObjectId().toString(),
        payload: {
          virtualDeviceId: new Types.ObjectId().toString(),
          updateReq: {
            characterId: new Types.ObjectId().toString(),
            story: "xxxx",
          },
          virtualDevice: {
            characterId: new Types.ObjectId().toString(),
            story: "xxxx",
          },
        },
      };
      const deviceLog = await deviceLogService.createVdUpdatedLog(toBeCreated);
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject({
        ...toBeCreated,
        payload: JSON.stringify(toBeCreated.payload),
      });
      expect(deviceLog.type).toBe(DeviceLogType.VD_UPDATED);
    });
  });

  describe("updateDeviceLog", () => {
    it("should update a device log", async () => {
      const toBeCreated = mockDeviceLog();
      const deviceLog = await deviceLogService.create(toBeCreated);
      const updateDoc = { source: DeviceLogSource.SYSTEM };
      const updated = await deviceLogService.update(deviceLog.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listByTimeline", () => {
    it("should list device logs from both backup and database", async () => {
      const deviceLog = await deviceLogService.create(mockDeviceLog());
      await deviceLogBackupService.generate(
        dayjs().startOf("day").toDate(),
        dayjs().endOf("day").toDate(),
      );
      await deviceLogService.delete(deviceLog.id);
      const backup = await deviceLogBackupService.list({});
      const backupId = backup[0].id;
      await deviceLogBackupModel.findByIdAndUpdate(backupId, {
        status: DeviceLogBackupStatus.CLOSE,
      });

      await deviceLogService.create(mockDeviceLog());
      await deviceLogService.create(mockAnotherDeviceLog());

      jest
        .spyOn(deviceLogService, "getJsonl")
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        .mockImplementation(async (backupId) => {
          return JSON.stringify(deviceLog);
        });

      const deviceLogs = await deviceLogService.listByTimeline({
        userId: mockDeviceLog().userId,
        createAt_gt: new Date(0),
        createAt_lt: new Date(),
        _sort: Sort.CREATE_AT_ASC,
        _limit: 10,
      });

      expect(deviceLogs).toBeDefined();
      expect(deviceLogs).toHaveLength(3);
      expect(
        deviceLogs.filter((log) =>
          (log.id as string).startsWith(`backups/${backupId}`),
        ),
      ).toHaveLength(1);
    });
  });

  describe("listDeviceLog", () => {
    it("should list device log", async () => {
      await deviceLogService.create(mockDeviceLog());
      await deviceLogService.create(mockDeviceLog());
      await deviceLogService.create(mockDeviceLog());
      const DeviceLogs = await deviceLogService.list({});
      expect(DeviceLogs).toBeDefined();
      expect(DeviceLogs).toHaveLength(3);
    });
  });

  describe("countDeviceLog", () => {
    it("should count device log", async () => {
      await deviceLogService.create(mockDeviceLog());
      await deviceLogService.create(mockDeviceLog());
      await deviceLogService.create(mockDeviceLog());
      const count = await deviceLogService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getDeviceLog", () => {
    it("should get a device log", async () => {
      const toBeCreated = mockDeviceLog();
      const deviceLog = await deviceLogService.create(toBeCreated);
      const found = await deviceLogService.get(deviceLog.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe("deleteDeviceLog", () => {
    it("should delete a device log", async () => {
      const toBeCreated = mockDeviceLog();
      const deviceLog = await deviceLogService.create(toBeCreated);
      const deleted = await deviceLogService.delete(deviceLog.id);
      expect(deleted).toBeDefined();
    });
  });

  describe("setDeviceLogModeration", () => {
    it("should set a device log moderation", async () => {
      const toBeCreated = mockDeviceLog();
      const deviceLog = await deviceLogService.create(toBeCreated);
      expect(deviceLog.moderation).toBeUndefined();

      const moderationDoc = { flagged: true };
      const set = await deviceLogService.setModeration(deviceLog.id, {
        moderation: moderationDoc,
      });
      expect(set.moderation).toMatchObject(moderationDoc);

      const unset = await deviceLogService.setModeration(deviceLog.id, {
        moderation: null,
      });
      expect(unset.moderation).toBeUndefined();
    });
  });

  describe("listRecordsByBackupId", () => {
    it("should throw error", async () => {
      await expect(
        deviceLogService.listRecordsByBackupId("659602f51c6b08c9d3f4ef43"),
      ).rejects.toThrow(
        new NotFoundException({
          code: errCodes.DEVICE_LOG_BACKUP_NOT_FOUND,
          message: `Device log backup by 659602f51c6b08c9d3f4ef43 not found`,
          details: [
            {
              field: "deviceLogBackupId",
              message: `Device log backup by 659602f51c6b08c9d3f4ef43 not found`,
            },
          ],
        }),
      );

      await deviceLogService.create(mockDeviceLog());
      await deviceLogBackupService.generate(
        dayjs().startOf("day").toDate(),
        dayjs().endOf("day").toDate(),
      );
      const backup = await deviceLogBackupService.list({});
      const id = backup[0].id;

      await expect(deviceLogService.listRecordsByBackupId(id)).rejects.toThrow(
        new PreconditionFailedException({
          code: errCodes.BACKUP_STATUS_ERROR,
          message: `Status of device log backup ${id} is OPEN`,
        }),
      );
    });

    it("should list device logs from backup", async () => {
      const deviceLog = await deviceLogService.create(mockDeviceLog());
      await deviceLogBackupService.generate(
        dayjs().startOf("day").toDate(),
        dayjs().endOf("day").toDate(),
      );
      await deviceLogService.delete(deviceLog.id);
      const backup = await deviceLogBackupService.list({});
      const id = backup[0].id;
      await deviceLogBackupModel.findByIdAndUpdate(id, {
        status: DeviceLogBackupStatus.CLOSE,
      });
      jest
        .spyOn(deviceLogService, "getJsonl")
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        .mockImplementation(async (id) => {
          return JSON.stringify(deviceLog);
        });
      const deviceLogs = await deviceLogService.listRecordsByBackupId(id);
      expect(deviceLogs).toBeDefined();
      expect(deviceLogs).toHaveLength(1);
      expect(
        deviceLogs.filter((log) =>
          (log.id as string).startsWith(`backups/${id}`),
        ),
      ).toHaveLength(1);
    });
  });

  describe("getRecordByBackupId", () => {
    it("should throw error", async () => {
      await expect(
        deviceLogService.getRecordByBackupId(
          "659602f51c6b08c9d3f4ef43",
          "659602f51c6b08c9d3f4ef43",
        ),
      ).rejects.toThrow(
        new NotFoundException({
          code: errCodes.DEVICE_LOG_BACKUP_NOT_FOUND,
          message: `Device log backup by 659602f51c6b08c9d3f4ef43 not found`,
          details: [
            {
              field: "deviceLogBackupId",
              message: `Device log backup by 659602f51c6b08c9d3f4ef43 not found`,
            },
          ],
        }),
      );

      const deviceLog = await deviceLogService.create(mockDeviceLog());
      await deviceLogBackupService.generate(
        dayjs().startOf("day").toDate(),
        dayjs().endOf("day").toDate(),
      );
      await deviceLogService.delete(deviceLog.id);
      const backup = await deviceLogBackupService.list({});
      const id = backup[0].id;

      await expect(
        deviceLogService.getRecordByBackupId(id, "659602f51c6b08c9d3f4ef43"),
      ).rejects.toThrow(
        new PreconditionFailedException({
          code: errCodes.BACKUP_STATUS_ERROR,
          message: `Status of device log backup ${id} is OPEN`,
        }),
      );
      await deviceLogBackupModel.findByIdAndUpdate(id, {
        status: DeviceLogBackupStatus.CLOSE,
      });
      jest
        .spyOn(deviceLogService, "getJsonl")
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        .mockImplementation(async (id) => {
          return JSON.stringify(deviceLog);
        });
      await expect(
        deviceLogService.getRecordByBackupId(id, "659602f51c6b08c9d3f4ef43"),
      ).rejects.toThrow(
        new NotFoundException({
          code: errCodes.DEVICE_LOG_NOT_FOUND,
          message: `Device log 659602f51c6b08c9d3f4ef43 not found in backup ${id}`,
          details: [
            {
              field: "deviceLogId",
              message: `Device log 659602f51c6b08c9d3f4ef43 not found in backup ${id}`,
            },
          ],
        }),
      );
    });

    it("should get device logs from backup", async () => {
      const createdLog = await deviceLogService.create(mockDeviceLog());
      await deviceLogBackupService.generate(
        dayjs().startOf("day").toDate(),
        dayjs().endOf("day").toDate(),
      );
      await deviceLogService.delete(createdLog.id);
      const backup = await deviceLogBackupService.list({});
      const id = backup[0].id;
      await deviceLogBackupModel.findByIdAndUpdate(id, {
        status: DeviceLogBackupStatus.CLOSE,
      });
      jest
        .spyOn(deviceLogService, "getJsonl")
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        .mockImplementation(async (id) => {
          return JSON.stringify(createdLog);
        });

      const deviceLogs = await deviceLogService.listRecordsByBackupId(id);
      const deviceLogId = deviceLogs[0].id.split("device-logs/")[1];
      const deviceLog = await deviceLogService.getRecordByBackupId(
        id,
        deviceLogId,
      );
      expect(deviceLog).toBeDefined();
      expect(deviceLog.id).toBe(`backups/${id}/device-logs/${deviceLogId}`);
    });
  });
});
