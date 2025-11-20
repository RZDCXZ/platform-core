import { EventEmitter2 } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

// eslint-disable-next-line import/order -- ignore next line
import {
  AchievementType,
  AchievementTypeSchema,
  AchievementTypeService,
} from "src/achievement-type";
import { AchievementService } from "src/achievement/achievement.service";
import {
  Achievement,
  AchievementSchema,
} from "src/achievement/entities/achievement.entity";
import { settings } from "src/config";
import { DeviceLogService } from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { OrderService } from "src/order";
import { PlanService } from "src/plan";
import { Playlist, PlaylistSchema } from "src/playlist";
import { UserService } from "src/user";
import {
  VirtualDevice,
  VirtualDeviceSchema,
  VirtualDeviceService,
} from "src/virtual-device";

import { AchievementProgressService } from "./achievement-progress.service";
import { CreateAchievementProgressDto } from "./dto/create-achievement-progress.dto";
import {
  AchievementProgress,
  AchievementProgressSchema,
  ProgressStatus,
} from "./entities/achievement-progress.entity";

const uid = new ObjectId().toString();

const mockAchievementProgress = (
  status: ProgressStatus = ProgressStatus.UNFINISHED,
  progress = 0,
): CreateAchievementProgressDto => ({
  uid,
  virtualDeviceId: new ObjectId().toString(),
  achievementId: new ObjectId().toString(),
  achievementTypeId: new ObjectId().toString(),
  status,
  progress,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-achievement-progress-test`;

describe("AchievementProgressService", () => {
  let achievementProgressService: AchievementProgressService;
  let achievementTypeService: AchievementTypeService;
  let achievementService: AchievementService;
  let virtualDeviceService: VirtualDeviceService;
  let userService: UserService;
  let mongoConnection: Connection;
  let achievementProgressModel: Model<AchievementProgress>;
  let achievementTypeModel: Model<AchievementType>;
  let achievementModel: Model<Achievement>;
  let virtualDeviceModel: Model<VirtualDevice>;
  let playlistModel: Model<Playlist>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;

    achievementProgressModel = mongoConnection.model<AchievementProgress>(
      AchievementProgress.name,
      AchievementProgressSchema,
    );
    achievementTypeModel = mongoConnection.model<AchievementType>(
      AchievementType.name,
      AchievementTypeSchema,
    );
    achievementModel = mongoConnection.model<Achievement>(
      Achievement.name,
      AchievementSchema,
    );
    virtualDeviceModel = mongoConnection.model<VirtualDevice>(
      VirtualDevice.name,
      VirtualDeviceSchema,
    );
    playlistModel = mongoConnection.model<Playlist>(
      Playlist.name,
      PlaylistSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AchievementProgressService,
        {
          provide: getModelToken(AchievementProgress.name),
          useValue: achievementProgressModel,
        },
        AchievementTypeService,
        {
          provide: getModelToken(AchievementType.name),
          useValue: achievementTypeModel,
        },
        AchievementService,
        {
          provide: getModelToken(Achievement.name),
          useValue: achievementModel,
        },
        VirtualDeviceService,
        {
          provide: getModelToken(VirtualDevice.name),
          useValue: virtualDeviceModel,
        },
        EventEmitter2,
        {
          provide: DeviceLogInterceptor,
          useValue: {},
        },
        {
          provide: DeviceLogService,
          useValue: {},
        },
        {
          provide: "AIOT_CLIENT",
          useValue: {},
        },
        {
          provide: PlanService,
          useValue: {},
        },
        {
          provide: OrderService,
          useValue: {},
        },
        {
          provide: getModelToken(Playlist.name),
          useValue: playlistModel,
        },
        UserService,
      ],
    }).compile();

    achievementProgressService = module.get<AchievementProgressService>(
      AchievementProgressService,
    );
    achievementService = module.get<AchievementService>(AchievementService);
    achievementTypeService = module.get<AchievementTypeService>(
      AchievementTypeService,
    );
    virtualDeviceService =
      module.get<VirtualDeviceService>(VirtualDeviceService);
    userService = module.get<UserService>(UserService);
    userService.get = jest.fn().mockReturnValue({
      id: uid,
      ns: settings.init.namespace.key,
      scope: "scope",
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

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  it("should be defined", () => {
    expect(achievementProgressModel).toBeDefined();
  });

  describe("createAchievementProgress", () => {
    it("should create a AchievementProgress", async () => {
      const toBeCreated = mockAchievementProgress();
      const achievementProgress =
        await achievementProgressService.create(toBeCreated);

      const {
        achievementId,
        virtualDeviceId,
        achievementTypeId,
        uid,
        ...rest
      } = toBeCreated;
      expect(achievementProgress).toBeDefined();
      expect(achievementProgress).toMatchObject({
        ...rest,
        achievement: await achievementService.get(achievementId),
        virtualDevice: await virtualDeviceService.get(virtualDeviceId),
        achievementType: await achievementTypeService.get(achievementTypeId),
        userScope: (await userService.get(uid)).scope,
      });
    });
  });

  describe("updateAchievementProgress", () => {
    it("should update a AchievementProgress", async () => {
      const toBeCreated = mockAchievementProgress();
      const AchievementProgress =
        await achievementProgressService.create(toBeCreated);
      const updateDoc = {
        progress: 10,
      };
      const updated = await achievementProgressService.update(
        AchievementProgress.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listAchievementProgress", () => {
    it("should list AchievementProgress", async () => {
      await achievementProgressService.create(mockAchievementProgress());
      await achievementProgressService.create(mockAchievementProgress());
      await achievementProgressService.create(mockAchievementProgress());
      const achievementProgress = await achievementProgressService.list({});
      expect(achievementProgress).toBeDefined();
      expect(achievementProgress).toHaveLength(3);
    });
  });

  describe("countAchievementProgress", () => {
    it("should count AchievementProgress", async () => {
      await achievementProgressService.create(mockAchievementProgress());
      await achievementProgressService.create(mockAchievementProgress());
      await achievementProgressService.create(mockAchievementProgress());
      const count = await achievementProgressService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getAchievementProgress", () => {
    it("should get a AchievementProgress", async () => {
      const toBeCreated = mockAchievementProgress();
      const achievementProgress =
        await achievementProgressService.create(toBeCreated);
      const found = await achievementProgressService.get(
        achievementProgress.id,
      );

      const { achievementId, virtualDeviceId, achievementTypeId, ...rest } =
        toBeCreated;

      expect(found).toBeDefined();
      expect(found).toMatchObject({
        ...rest,
        achievement: await achievementService.get(achievementId),
        virtualDevice: await virtualDeviceService.get(virtualDeviceId),
        achievementType: await achievementTypeService.get(achievementTypeId),
      });
    });
  });

  describe("deleteAchievementProgress", () => {
    it("should delete a AchievementProgress", async () => {
      const toBeCreated = mockAchievementProgress();
      const achievementProgress =
        await achievementProgressService.create(toBeCreated);
      const deleted = await achievementProgressService.delete(
        achievementProgress.id,
      );

      const { achievementId, virtualDeviceId, achievementTypeId, ...rest } =
        toBeCreated;

      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject({
        ...rest,
        achievement: await achievementService.get(achievementId),
        virtualDevice: await virtualDeviceService.get(virtualDeviceId),
        achievementType: await achievementTypeService.get(achievementTypeId),
      });
    });
  });

  describe("sealAchievementProgress", () => {
    it("should seal a finished AchievementProgress", async () => {
      const toBeCreated = mockAchievementProgress(
        ProgressStatus.UNFINISHED,
        100,
      );
      const achievementProgress =
        await achievementProgressService.create(toBeCreated);

      const sealed = await achievementProgressService.seal(
        achievementProgress.id,
      );

      expect(sealed).toBeDefined();
      expect(sealed.status).toBe(ProgressStatus.FINISHED);
      expect(sealed.finishedNo).toBe(1);

      // const achievementProgress1 = await achievementProgressService.create(
      //   mockAchievementProgress(ProgressStatus.UNFINISHED, 100)
      // );
      const sealed1 = await achievementProgressService.seal(
        achievementProgress.id,
      );
      expect(sealed1).toBeDefined();
      expect(sealed1.status).toBe(ProgressStatus.FINISHED);
      expect(sealed1.finishedNo).toBe(2);
    });

    it("should seal a unfinished AchievementProgress", async () => {
      const toBeCreated = mockAchievementProgress(
        ProgressStatus.UNFINISHED,
        80,
      );
      const achievementProgress =
        await achievementProgressService.create(toBeCreated);

      const sealed = await achievementProgressService.seal(
        achievementProgress.id,
      );

      expect(sealed).toBeDefined();
      expect(sealed.status).toBe(ProgressStatus.SEALED);
      expect(sealed.finishedNo).toBeUndefined();
    });
  });
});
