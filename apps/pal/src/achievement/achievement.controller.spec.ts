import { Test, TestingModule } from "@nestjs/testing";

import { AchievementController } from "./achievement.controller";
import { AchievementService } from "./achievement.service";
import { CreateAchievementDto } from "./dto/create-achievement.dto";
import { Achievement } from "./entities/achievement.entity";

const mockAchievement = (id: string): Achievement => ({
  id: id,
  achievementType: {
    id: "achievementType-id",
    name: "achievementType1",
  },
  name: "Achievement1",
  matchingPrompt: "matchingPrompt1",
  summary: "summary1",
  detail: "detail1",
  badge: "badge1",
  badgeInactive: "badge1",
});

const toCreateAchievement = (cha: Achievement): CreateAchievementDto => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, achievementType, ...rest } = cha;
  return {
    ...rest,
    achievementTypeId: achievementType.id,
  };
};

describe("AchievementController", () => {
  let controller: AchievementController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AchievementController],
      providers: [
        {
          provide: AchievementService,
          useValue: {
            list: jest
              .fn()
              .mockResolvedValue([mockAchievement("achievement-id")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest
              .fn()
              .mockResolvedValue(mockAchievement("achievement-id")),
            get: jest.fn().mockResolvedValue(mockAchievement("achievement-id")),
            update: jest
              .fn()
              .mockResolvedValue(mockAchievement("achievement-id")),
            upsert: jest
              .fn()
              .mockResolvedValue(mockAchievement("achievement-id")),
            delete: jest.fn().mockResolvedValue(undefined),
            aggregate: jest.fn().mockResolvedValue({ count: 1 }),
          },
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<AchievementController>(AchievementController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createAchievement", () => {
    it("should create a Achievement", async () => {
      const toBeCreated = toCreateAchievement(
        mockAchievement("achievement-id"),
      );
      const achievement = await controller.create(toBeCreated);
      delete toBeCreated.achievementTypeId;
      expect(achievement).toBeDefined();
      expect(achievement).toMatchObject(toBeCreated);
    });
  });

  describe("listAchievement", () => {
    it("should list achievements", async () => {
      const achievement = await controller.list({} as any, response);
      expect(achievement).toBeDefined();
      expect(achievement).toHaveLength(1);
    });
  });

  describe("updateAchievement", () => {
    it("should update a achievement", async () => {
      const toBeUpdated = toCreateAchievement(
        mockAchievement("achievement-id"),
      );
      const updated = await controller.update("achievement-id", toBeUpdated);
      delete toBeUpdated.achievementTypeId;
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deleteAchievement", () => {
    it("should delete a achievement", async () => {
      const deleted = await controller.delete("achievement-id");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getAchievement", () => {
    it("should get a achievement", async () => {
      const achievement = await controller.get("achievement-id");
      expect(achievement).toBeDefined();
      expect(achievement).toMatchObject(mockAchievement("achievement-id"));
    });
  });

  describe("aggregate", () => {
    it("should aggregate", async () => {
      const result = await controller.aggregate({} as any, {});
      expect(result).toMatchObject({ count: 1 });
    });
  });
});
