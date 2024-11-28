import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { range } from 'lodash';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connect, Connection, Model } from 'mongoose';

import { CounterService } from './counter.service';
import { Counter, CounterSchema } from './entities/counter.entity';

describe('CounterService', () => {
  let counterService: CounterService;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;
  let CounterModel: Model<Counter>;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    mongoConnection = (await connect(uri)).connection;
    CounterModel = mongoConnection.model<Counter>(Counter.name, CounterSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CounterService,
        {
          provide: getModelToken(Counter.name),
          useValue: CounterModel,
        },
      ],
    }).compile();

    counterService = module.get<CounterService>(CounterService);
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
    expect(counterService).toBeDefined();
  });

  describe('incrementCounter', () => {
    it('should create a new counter', async () => {
      const count = await counterService.incrementCounter({
        name: 'model-name',
      });
      expect(count).toBeDefined();
      expect(count).toBe(1);
    });

    it('should increment a counter', async () => {
      await Promise.all(
        range(100).map(async () =>
          counterService.incrementCounter({ name: 'model-name' }),
        ),
      );
      const count = await counterService.incrementCounter({
        name: 'model-name',
      });
      expect(count).toBeDefined();
      expect(count).toBe(101);
    });
  });
});
