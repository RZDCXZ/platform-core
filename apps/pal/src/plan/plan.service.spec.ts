import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connect, Connection, Model } from 'mongoose';

import { CreatePlanDto } from './dto/create-plan.dto';
import {
  Plan,
  PlanChannel,
  PlanPeriod,
  PlanSchema,
  PlanType,
} from './entities/plan.entity';
import { PlanService } from './plan.service';

const mockPlan = (name: string): CreatePlanDto => ({
  name: name,
  channelItems: [{ channel: PlanChannel.TEST, config: 'sss' }],
  type: PlanType.ONE_TIME,
  period: PlanPeriod.MONTH,
  originalPrice: '20',
  discountPrice: '18.9',
  firsttimePrice: '10.9',
  enableFirsttimePrice: true,
});

describe('PlanService', () => {
  let planService: PlanService;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;
  let planModel: Model<Plan>;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    mongoConnection = (await connect(uri)).connection;
    planModel = mongoConnection.model<Plan>(Plan.name, PlanSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlanService,
        {
          provide: getModelToken(Plan.name),
          useValue: planModel,
        },
      ],
    }).compile();

    planService = module.get<PlanService>(PlanService);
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
    expect(planModel).toBeDefined();
  });

  describe('createPlan', () => {
    it('should create a plan', async () => {
      const toBeCreated = mockPlan('plan-name');
      const plan = await planService.create(toBeCreated);
      expect(plan).toBeDefined();
      expect(plan).toMatchObject(toBeCreated);
    });
  });

  describe('updatePlan', () => {
    it('should update a plan', async () => {
      const toBeCreated = mockPlan('plan-name');
      const plan = await planService.create(toBeCreated);
      const updateDoc = { name: 'updated name' };
      const updated = await planService.update(plan.id, updateDoc);
      expect(updated).toMatchObject({
        ...toBeCreated,
        ...updateDoc,
      });
    });
  });

  describe('listPlan', () => {
    it('should list plans', async () => {
      await planService.create(mockPlan('plan-name-1'));
      await planService.create(mockPlan('plan-name-2'));
      await planService.create(mockPlan('plan-name-3'));
      const plans = await planService.list({});
      expect(plans).toBeDefined();
      expect(plans).toHaveLength(3);
    });
  });

  describe('countPlan', () => {
    it('should count plans', async () => {
      await planService.create(mockPlan('plan-name-1'));
      await planService.create(mockPlan('plan-name-2'));
      await planService.create(mockPlan('plan-name-3'));
      const count = await planService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getPlan', () => {
    it('should get a plan', async () => {
      const toBeCreated = mockPlan('plan-name-1');
      const plan = await planService.create(toBeCreated);
      const found = await planService.get(plan.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe('deletePlan', () => {
    it('should delete a plan', async () => {
      const toBeCreated = mockPlan('plan-name-1');
      const plan = await planService.create(toBeCreated);
      const deleted = await planService.delete(plan.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});
