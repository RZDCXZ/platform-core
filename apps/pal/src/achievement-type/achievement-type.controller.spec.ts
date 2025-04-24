import { Test, TestingModule } from "@nestjs/testing";

import { AchievementTypeController } from "./achievement-type.controller";
import { AchievementTypeService } from "./achievement-type.service";
import { CreateAchievementTypeDto } from "./dto/create-achievement-type.dto";
import { AchievementType } from "./entities/achievement-type.entity";

const mockAchievementType = (id: string): AchievementType => ({
  id: id,
  name: "Achievement1",
});

const toCreateAchievementType = (
  cha: AchievementType,
): CreateAchievementTypeDto => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, ...rest } = cha;
  return {
    ...rest,
  };
};

describe("AchievementTypeController", () => {
  let controller: AchievementTypeController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AchievementTypeController],
      providers: [
        {
          provide: AchievementTypeService,
          useValue: {
            list: jest
              .fn()
              .mockResolvedValue([mockAchievementType("achievementType-id")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest
              .fn()
              .mockResolvedValue(mockAchievementType("achievementType-id")),
            get: jest
              .fn()
              .mockResolvedValue(mockAchievementType("achievementType-id")),
            update: jest
              .fn()
              .mockResolvedValue(mockAchievementType("achievementType-id")),
            upsert: jest
              .fn()
              .mockResolvedValue(mockAchievementType("achievementType-id")),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<AchievementTypeController>(
      AchievementTypeController,
    );
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createAchievementType", () => {
    it("should create a AchievementType", async () => {
      const toBeCreated = toCreateAchievementType(
        mockAchievementType("achievementType-id"),
      );
      const achievementType = await controller.create(toBeCreated);
      expect(achievementType).toBeDefined();
      expect(achievementType).toMatchObject(toBeCreated);
    });
  });

  describe("listAchievementType", () => {
    it("should list achievementTypes", async () => {
      const achievementType = await controller.list({} as any, response);
      expect(achievementType).toBeDefined();
      expect(achievementType).toHaveLength(1);
    });
  });

  describe("updateAchievementType", () => {
    it("should update a achievementType", async () => {
      const toBeUpdated = toCreateAchievementType(
        mockAchievementType("achievementType-id"),
      );
      const updated = await controller.update(
        "achievementType-id",
        toBeUpdated,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deleteAchievementType", () => {
    it("should delete a achievementType", async () => {
      const deleted = await controller.delete("achievementType-id");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getAchievementType", () => {
    it("should get a achievementType", async () => {
      const achievementType = await controller.get("achievementType-id");
      expect(achievementType).toBeDefined();
      expect(achievementType).toMatchObject(
        mockAchievementType("achievementType-id"),
      );
    });
  });
});
