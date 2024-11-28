import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { range } from 'lodash';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connect, Connection, Model } from 'mongoose';

import { Counter, CounterSchema, CounterService } from 'src/counter';

import { DeviceMfrService } from './device-mfr.service';
import { CreateDeviceMfrDto } from './dto/create-device-mfr.dto';
import { DeviceMfr, DeviceMfrSchema } from './entities/device-mfr.entity';

const mockDeviceMfr = (mfrName: string): CreateDeviceMfrDto => ({
  mfrName,
});

describe('DeviceMfrService', () => {
  let deviceMfrService: DeviceMfrService;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;
  let deviceMfrModel: Model<DeviceMfr>;
  let counterModel: Model<Counter>;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    mongoConnection = (await connect(uri)).connection;
    deviceMfrModel = mongoConnection.model<DeviceMfr>(
      DeviceMfr.name,
      DeviceMfrSchema,
    );
    counterModel = mongoConnection.model<Counter>(Counter.name, CounterSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeviceMfrService,
        {
          provide: getModelToken(DeviceMfr.name),
          useValue: deviceMfrModel,
        },
        CounterService,
        {
          provide: getModelToken(Counter.name),
          useValue: counterModel,
        },
      ],
    }).compile();

    deviceMfrService = module.get<DeviceMfrService>(DeviceMfrService);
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
    expect(deviceMfrService).toBeDefined();
  });

  describe('createDeviceMfr', () => {
    it('should create a device manufacture', async () => {
      const toBeCreated = mockDeviceMfr('manufacture-no-1');
      const deviceMfr = await deviceMfrService.create(toBeCreated);
      expect(deviceMfr).toBeDefined();
      expect(deviceMfr).toMatchObject(toBeCreated);
    });

    it('should create a device manufacture with increment mfrNo', async () => {
      await Promise.all(
        range(30).map(async () =>
          deviceMfrService.create(mockDeviceMfr('manufacture-no')),
        ),
      );
      const deviceMfr = await deviceMfrService.create(
        mockDeviceMfr('manufacture-no'),
      );
      expect(deviceMfr.mfrNo).toBe(31);
    });
  });

  describe('updateDeviceMfr', () => {
    it('should update a device manufacture', async () => {
      const toBeCreated = mockDeviceMfr('manufacture-no-1');
      const deviceMfr = await deviceMfrService.create(toBeCreated);
      const updateDoc = { mfrName: 'updated manufacture name' };
      const updated = await deviceMfrService.update(deviceMfr.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe('listDeviceMfr', () => {
    it('should list device manufacture', async () => {
      await deviceMfrService.create(mockDeviceMfr('manufacture-no-1'));
      await deviceMfrService.create(mockDeviceMfr('manufacture-no-2'));
      await deviceMfrService.create(mockDeviceMfr('manufacture-no-3'));
      const deviceMfrs = await deviceMfrService.list({});
      expect(deviceMfrs).toBeDefined();
      expect(deviceMfrs).toHaveLength(3);
    });
  });

  describe('countDeviceMfr', () => {
    it('should count device manufacture', async () => {
      await deviceMfrService.create(mockDeviceMfr('manufacture-no-1'));
      await deviceMfrService.create(mockDeviceMfr('manufacture-no-2'));
      await deviceMfrService.create(mockDeviceMfr('manufacture-no-3'));
      const count = await deviceMfrService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getDeviceMfr', () => {
    it('should get a device manufacture', async () => {
      const toBeCreated = mockDeviceMfr('manufacture-no-1');
      const deviceMfr = await deviceMfrService.create(toBeCreated);
      const found = await deviceMfrService.get(deviceMfr.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe('deleteDeviceMfr', () => {
    it('should delete a device manufacture', async () => {
      const toBeCreated = mockDeviceMfr('manufacture-no-1');
      const deviceMfr = await deviceMfrService.create(toBeCreated);
      const deleted = await deviceMfrService.delete(deviceMfr.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});
