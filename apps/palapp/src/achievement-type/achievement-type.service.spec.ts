import {
  getAchievementType,
  listAchievementType,
} from "@haivivi/pal-sdk-ts-fetch";
import { Test, TestingModule } from "@nestjs/testing";

import { AchievementTypeService } from "./achievement-type.service";
import { PalAppAchievementType } from "./entities/achievement-type.entity";

jest.mock("@haivivi/pal-sdk-ts-fetch", () => ({
  listAchievementType: jest.fn(),
  getAchievementType: jest.fn(),
}));

const mockAchievementType: PalAppAchievementType = {
  id: "xxxx",
  name: "test AchievementType",
};

describe("AchievementTypeService", () => {
  let achievementTypeService: AchievementTypeService;
  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AchievementTypeService,
        {
          provide: "PAL_CLIENT",
          useValue: {},
        },
      ],
    }).compile();

    achievementTypeService = module.get<AchievementTypeService>(
      AchievementTypeService,
    );

    (listAchievementType as jest.Mock).mockResolvedValue({
      data: [mockAchievementType],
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

    (getAchievementType as jest.Mock).mockResolvedValue({
      data: mockAchievementType,
    });
  });

  it("should be defined", () => {
    expect(AchievementTypeService).toBeDefined();
  });

  describe("listAchievementType", () => {
    it("should return a list of achievement types", async () => {
      const result = await achievementTypeService.list({ _count: true });
      expect(result).toBeDefined();
      expect(result.list).toHaveLength(1);
      expect(result.count).toBe(3);
    });
  });

  describe("getAchievementType", () => {
    it("should return an achievement type", async () => {
      const result = await achievementTypeService.get("xxxx");
      expect(result).toBeDefined();
      expect(result).toMatchObject(mockAchievementType);
    });
  });
});
