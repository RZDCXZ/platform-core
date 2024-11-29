import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';
import { connect, Connection, Model } from 'mongoose';

import {
  AchievementType,
  AchievementTypeSchema,
  AchievementTypeService,
} from 'src/achievement-type';
import { settings } from 'src/config';

import { AchievementService } from './achievement.service';
import { CreateAchievementDto } from './dto/create-achievement.dto';
import { Achievement, AchievementSchema } from './entities/achievement.entity';

const mockAchievement = (): CreateAchievementDto => ({
  achievementTypeId: new ObjectId().toString(),
  name: 'Achievement1',
  matchingPrompt: 'matchingPrompt1',
  summary: 'summary1',
  detail: 'detail1',
  badge: 'badge1',
  badgeInactive: 'badge1',
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-achievement-test`;

describe('AchievementService', () => {
  let achievementService: AchievementService;
  let achievementTypeService: AchievementTypeService;
  let mongoConnection: Connection;
  let achievementModel: Model<Achievement>;
  let achievementTypeModel: Model<AchievementType>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    achievementModel = mongoConnection.model<Achievement>(
      Achievement.name,
      AchievementSchema,
    );

    // 因为有 populate 所以需要在此处也声明 schema 供 mongodb-memory-server 使用
    achievementTypeModel = mongoConnection.model<AchievementType>(
      AchievementType.name,
      AchievementTypeSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AchievementService,
        {
          provide: getModelToken(Achievement.name),
          useValue: achievementModel,
        },
        AchievementTypeService,
        {
          provide: getModelToken(AchievementType.name),
          useValue: achievementTypeModel,
        },
      ],
    }).compile();

    achievementService = module.get<AchievementService>(AchievementService);
    achievementTypeService = module.get<AchievementTypeService>(
      AchievementTypeService,
    );
  });

  afterAll(async () => {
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

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  it('should be defined', () => {
    expect(achievementModel).toBeDefined();
    expect(achievementTypeModel).toBeDefined();
  });

  describe('createAchievement', () => {
    it('should create a achievement', async () => {
      const toBeCreated = mockAchievement();
      const achievement = await achievementService.create(toBeCreated);

      expect(achievement).toBeDefined();

      const { achievementTypeId, ...rest } = toBeCreated;

      expect(achievement).toMatchObject({
        ...rest,
        achievementType: await achievementTypeService.get(achievementTypeId),
      });
    });
  });

  describe('updateAchievement', () => {
    it('should update a achievement', async () => {
      const toBeCreated = mockAchievement();
      const achievement = await achievementService.create(toBeCreated);
      const updateDoc = { name: 'name_2' };
      const updated = await achievementService.update(
        achievement.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      const { achievementTypeId, ...rest } = toBeCreated;

      expect(updated).toMatchObject({
        ...rest,
        ...updateDoc,
        achievementType: await achievementTypeService.get(achievementTypeId),
      });
    });
  });

  describe('listAchievement', () => {
    it('should list achievements', async () => {
      await achievementService.create(mockAchievement());
      await achievementService.create(mockAchievement());
      await achievementService.create(mockAchievement());
      const achievements = await achievementService.list({});
      expect(achievements).toBeDefined();
      expect(achievements).toHaveLength(3);
    });
  });

  describe('countAchievement', () => {
    it('should count achievements', async () => {
      await achievementService.create(mockAchievement());
      await achievementService.create(mockAchievement());
      await achievementService.create(mockAchievement());
      const count = await achievementService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getAchievement', () => {
    it('should get a achievement', async () => {
      const toBeCreated = mockAchievement();
      const achievement = await achievementService.create(toBeCreated);
      const found = await achievementService.get(achievement.id);
      expect(found).toBeDefined();

      const { achievementTypeId, ...rest } = toBeCreated;

      expect(found).toMatchObject({
        ...rest,
        achievementType: await achievementTypeService.get(achievementTypeId),
      });
    });
  });

  describe('deleteAchievement', () => {
    it('should delete a achievement', async () => {
      const toBeCreated = mockAchievement();
      const achievement = await achievementService.create(toBeCreated);
      const deleted = await achievementService.delete(achievement.id);
      expect(deleted).toBeDefined();

      const { achievementTypeId, ...rest } = toBeCreated;

      expect(deleted).toMatchObject({
        ...rest,
        achievementType: await achievementTypeService.get(achievementTypeId),
      });
    });
  });

  describe('aggregate', () => {
    it('should return empty array when no device', async () => {
      expect(await achievementService.aggregate({}, {})).toEqual([]);
    });

    it('should return array of devices', async () => {
      await achievementService.create(mockAchievement());
      await achievementService.create(mockAchievement());
      const aggResult = await achievementService.aggregate({}, {});
      expect(aggResult).toMatchObject([{ count: 2 }]);
    });
  });
});
