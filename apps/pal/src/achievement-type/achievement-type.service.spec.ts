import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connect, Connection, Model } from 'mongoose';

import { AchievementTypeService } from './achievement-type.service';
import { CreateAchievementTypeDto } from './dto/create-achievement-type.dto';
import {
  AchievementType,
  AchievementTypeSchema,
} from './entities/achievement-type.entity';

const mockAchievementType = (): CreateAchievementTypeDto => ({
  name: 'AchievementType1',
});

describe('AchievementTypeService', () => {
  let achievementTypeService: AchievementTypeService;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;
  let achievementTypeModel: Model<AchievementType>;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    mongoConnection = (await connect(uri)).connection;
    achievementTypeModel = mongoConnection.model<AchievementType>(
      AchievementType.name,
      AchievementTypeSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AchievementTypeService,
        {
          provide: getModelToken(AchievementType.name),
          useValue: achievementTypeModel,
        },
      ],
    }).compile();

    achievementTypeService = module.get<AchievementTypeService>(
      AchievementTypeService,
    );
  });

  afterAll(async () => {
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it('should be defined', () => {
    expect(achievementTypeModel).toBeDefined();
  });

  describe('createAchievementType', () => {
    it('should create a achievementType', async () => {
      const toBeCreated = mockAchievementType();
      const achievementType = await achievementTypeService.create(toBeCreated);

      expect(achievementType).toBeDefined();
      expect(achievementType).toMatchObject(toBeCreated);
    });
  });

  describe('updateAchievementType', () => {
    it('should update a achievementType', async () => {
      const toBeCreated = mockAchievementType();
      const achievementType = await achievementTypeService.create(toBeCreated);
      const updateDoc = { name: 'name2' };
      const updated = await achievementTypeService.update(
        achievementType.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe('listAchievementType', () => {
    it('should list achievementType', async () => {
      await achievementTypeService.create(mockAchievementType());
      await achievementTypeService.create(mockAchievementType());
      await achievementTypeService.create(mockAchievementType());
      const achievementType = await achievementTypeService.list({});
      expect(achievementType).toBeDefined();
      expect(achievementType).toHaveLength(3);
    });
  });

  describe('countAchievementType', () => {
    it('should count achievementType', async () => {
      await achievementTypeService.create(mockAchievementType());
      await achievementTypeService.create(mockAchievementType());
      await achievementTypeService.create(mockAchievementType());
      const count = await achievementTypeService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getAchievementType', () => {
    it('should get a achievementType', async () => {
      const toBeCreated = mockAchievementType();
      const achievementType = await achievementTypeService.create(toBeCreated);
      const found = await achievementTypeService.get(achievementType.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe('deleteAchievementType', () => {
    it('should delete a achievementType', async () => {
      const toBeCreated = mockAchievementType();
      const achievementType = await achievementTypeService.create(toBeCreated);
      const deleted = await achievementTypeService.delete(achievementType.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});
