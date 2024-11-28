import { Test, TestingModule } from '@nestjs/testing';

import { AchievementTypeService } from './achievement-type.service';
import { PalAppAchievementType } from './entities/achievement-type.entity';

const mockAchievementType: PalAppAchievementType = {
  id: 'xxxx',
  name: 'test AchievementType',
};

describe('AchievementTypeService', () => {
  let achievementTypeService: AchievementTypeService;
  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AchievementTypeService,
        {
          provide: 'PAL_CLIENT',
          useValue: {
            listAchievementType: jest.fn().mockResolvedValue({
              data: [mockAchievementType],
              headers: {
                'x-total-count': 3,
              },
            }),
            getAchievementType: jest.fn().mockResolvedValue({
              data: mockAchievementType,
            }),
          },
        },
      ],
    }).compile();

    achievementTypeService = module.get<AchievementTypeService>(
      AchievementTypeService,
    );
  });

  it('should be defined', () => {
    expect(AchievementTypeService).toBeDefined();
  });

  describe('listAchievementType', () => {
    it('should list AchievementType', async () => {
      const achievementTypesResult = await achievementTypeService.list({});
      expect(achievementTypesResult).toBeDefined();
      expect(achievementTypesResult.list).toHaveLength(1);
      expect(achievementTypesResult.count).toBe(3);
    });
  });

  describe('getAchievementType', () => {
    it('should get a AchievementType', async () => {
      const found = await achievementTypeService.get('xxxx');
      expect(found).toBeDefined();
      expect(found).toMatchObject(mockAchievementType);
    });
  });
});
