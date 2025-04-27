import { Test, TestingModule } from "@nestjs/testing";

import { errCodes } from "src/common";
import { DeviceLogService } from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";

import { AchievementProgressController } from "./achievement-progress.controller";
import { AchievementProgressService } from "./achievement-progress.service";
import { CreateAchievementProgressDto } from "./dto/create-achievement-progress.dto";
import {
  AchievementProgress,
  ProgressStatus,
} from "./entities/achievement-progress.entity";

const mockAchievementProgress = (
  id: string,
  status = null,
): AchievementProgress => ({
  id: id,
  uid: "uid",
  virtualDevice: null,
  achievement: null,
  achievementType: null,
  status,
});

const toCreateAchievementProgress = (
  cha: AchievementProgress,
): CreateAchievementProgressDto => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, ...rest } = cha;
  return {
    ...rest,
    virtualDeviceId: null,
    achievementId: null,
    achievementTypeId: null,
  };
};

describe("AchievementProgressController", () => {
  let controller: AchievementProgressController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AchievementProgressController],
      providers: [
        {
          provide: AchievementProgressService,
          useValue: {
            list: jest
              .fn()
              .mockResolvedValue([
                mockAchievementProgress("AchievementProgress-id"),
              ]),
            count: jest.fn().mockResolvedValue(1),
            create: jest
              .fn()
              .mockResolvedValue(
                mockAchievementProgress("AchievementProgress-id"),
              ),
            get: jest
              .fn()
              .mockResolvedValue(
                mockAchievementProgress("AchievementProgress-id"),
              ),
            update: jest
              .fn()
              .mockResolvedValue(
                mockAchievementProgress("AchievementProgress-id"),
              ),
            upsert: jest
              .fn()
              .mockResolvedValue(
                mockAchievementProgress("AchievementProgress-id"),
              ),
            delete: jest.fn().mockResolvedValue(undefined),
            seal: jest
              .fn()
              .mockResolvedValue(
                mockAchievementProgress("AchievementProgress-id"),
              ),
          },
        },
        {
          provide: DeviceLogInterceptor,
          useValue: {},
        },
        {
          provide: DeviceLogService,
          useValue: {},
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<AchievementProgressController>(
      AchievementProgressController,
    );
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createAchievementProgress", () => {
    it("should create a AchievementProgress", async () => {
      const toBeCreated = toCreateAchievementProgress(
        mockAchievementProgress("AchievementProgress-id"),
      );
      const achievementProgress = await controller.create(toBeCreated);

      delete toBeCreated.achievementTypeId;
      delete toBeCreated.achievementId;
      delete toBeCreated.virtualDeviceId;

      expect(achievementProgress).toBeDefined();
      expect(achievementProgress).toMatchObject(toBeCreated);
    });
  });

  describe("listAchievementProgress", () => {
    it("should list AchievementProgress", async () => {
      const achievementProgress = await controller.list({} as any, response);
      expect(achievementProgress).toBeDefined();
      expect(achievementProgress).toHaveLength(1);
    });
  });

  describe("updateAchievementProgress", () => {
    it("should update a AchievementProgress", async () => {
      const toBeUpdated = toCreateAchievementProgress(
        mockAchievementProgress("AchievementProgress-id"),
      );
      const updated = await controller.update(
        "AchievementProgress-id",
        toBeUpdated,
      );

      delete toBeUpdated.achievementTypeId;
      delete toBeUpdated.achievementId;
      delete toBeUpdated.virtualDeviceId;

      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deleteAchievementProgress", () => {
    it("should delete a AchievementProgress", async () => {
      const deleted = await controller.delete("AchievementProgress-id");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getAchievementProgress", () => {
    it("should get a AchievementProgress", async () => {
      const achievementProgress = await controller.get(
        "AchievementProgress-id",
      );
      expect(achievementProgress).toBeDefined();
      expect(achievementProgress).toMatchObject(
        mockAchievementProgress("AchievementProgress-id"),
      );
    });
  });

  describe("sealAchievementProgress", () => {
    it("should seal a AchievementProgress", async () => {
      const achievementProgress = await controller.seal(
        "AchievementProgress-id",
      );
      expect(achievementProgress).toBeDefined();
      expect(achievementProgress).toMatchObject(
        mockAchievementProgress("AchievementProgress-id"),
      );
    });
  });
});

describe("AchievementProgressController with update a sealed entity", () => {
  let controller: AchievementProgressController;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AchievementProgressController],
      providers: [
        {
          provide: AchievementProgressService,
          useValue: {
            get: jest
              .fn()
              .mockResolvedValue(
                mockAchievementProgress(
                  "AchievementProgress-id",
                  ProgressStatus.SEALED,
                ),
              ),
            update: jest
              .fn()
              .mockResolvedValue(
                mockAchievementProgress("AchievementProgress-id"),
              ),
          },
        },
        {
          provide: DeviceLogInterceptor,
          useValue: {},
        },
        {
          provide: DeviceLogService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<AchievementProgressController>(
      AchievementProgressController,
    );
  });

  describe("updateAchievementProgress", () => {
    it("should not update a AchievementProgress with sealed status", async () => {
      const toBeUpdated = toCreateAchievementProgress(
        mockAchievementProgress("Updated-id"),
      );

      await controller
        .update("AchievementProgress-id", toBeUpdated)
        .catch((error) => {
          expect(error.status).toBe(412);
          expect(error.response.code).toBe(
            errCodes.ACHIEVEMENT_PROGRESS_SEALED,
          );
        });
    });
  });
});
