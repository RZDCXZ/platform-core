import { Test, TestingModule } from "@nestjs/testing";

import { AchievementTypeController } from "./achievement-type.controller";
import { AchievementTypeService } from "./achievement-type.service";
import { PalAppAchievementType } from "./entities/achievement-type.entity";

const mockAchievementType: PalAppAchievementType = {
  id: "xxxx",
  name: "Achievement1",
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
            list: jest.fn().mockResolvedValue({
              count: 1,
              list: [mockAchievementType],
            }),
            get: jest.fn().mockResolvedValue(mockAchievementType),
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

  describe("listAchievementType", () => {
    it("should list achievementTypes", async () => {
      const achievementType = await controller.list({} as any, response);
      expect(achievementType).toBeDefined();
      expect(achievementType).toHaveLength(1);
    });
  });

  describe("getAchievementType", () => {
    it("should get a achievementType", async () => {
      const achievementType = await controller.get("achievementType-id");
      expect(achievementType).toBeDefined();
      expect(achievementType).toMatchObject(mockAchievementType);
    });
  });
});
