import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { range } from 'lodash';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connect, Connection, Model } from 'mongoose';

import { Counter, CounterSchema, CounterService } from 'src/counter';

import { DeviceSeriesService } from './device-series.service';
import { CreateDeviceSeriesDto } from './dto/create-device-series.dto';
import {
  DeviceSeries,
  DeviceSeriesSchema,
} from './entities/device-series.entity';

const mockDeviceSeries = (seriesName: string): CreateDeviceSeriesDto => ({
  seriesName,
  bu: 'Test device series business unit',
});

describe('DeviceSeriesService', () => {
  let deviceSeriesService: DeviceSeriesService;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;
  let deviceSeriesModel: Model<DeviceSeries>;
  let counterModel: Model<Counter>;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    mongoConnection = (await connect(uri)).connection;
    deviceSeriesModel = mongoConnection.model<DeviceSeries>(
      DeviceSeries.name,
      DeviceSeriesSchema,
    );
    counterModel = mongoConnection.model<Counter>(Counter.name, CounterSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeviceSeriesService,
        {
          provide: getModelToken(DeviceSeries.name),
          useValue: deviceSeriesModel,
        },
        CounterService,
        {
          provide: getModelToken(Counter.name),
          useValue: counterModel,
        },
      ],
    }).compile();

    deviceSeriesService = module.get<DeviceSeriesService>(DeviceSeriesService);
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
    expect(deviceSeriesService).toBeDefined();
  });

  describe('createDeviceSeries', () => {
    it('should create a device series', async () => {
      const toBeCreated = mockDeviceSeries('series-name-1');
      const deviceSeries = await deviceSeriesService.create(toBeCreated);
      expect(deviceSeries).toBeDefined();
      expect(deviceSeries).toMatchObject(toBeCreated);
    });

    it('should create a device seller with increment mfrNo', async () => {
      await Promise.all(
        range(30).map(async () =>
          deviceSeriesService.create(mockDeviceSeries('series-name')),
        ),
      );
      const deviceSeries = await deviceSeriesService.create(
        mockDeviceSeries('series-name'),
      );
      expect(deviceSeries.seriesNo).toBe(31);
    });
  });

  describe('updateDeviceSeries', () => {
    it('should update a device series', async () => {
      const toBeCreated = mockDeviceSeries('series-name-1');
      const deviceSeries = await deviceSeriesService.create(toBeCreated);
      const updateDoc = { seriesName: 'updated series name' };
      const updated = await deviceSeriesService.update(
        deviceSeries.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe('listDeviceSeries', () => {
    it('should list device series', async () => {
      await deviceSeriesService.create(mockDeviceSeries('series-name-1'));
      await deviceSeriesService.create(mockDeviceSeries('series-name-2'));
      await deviceSeriesService.create(mockDeviceSeries('series-name-3'));
      const deviceSeriess = await deviceSeriesService.list({});
      expect(deviceSeriess).toBeDefined();
      expect(deviceSeriess).toHaveLength(3);
    });
  });

  describe('countDeviceSeries', () => {
    it('should count device series', async () => {
      await deviceSeriesService.create(mockDeviceSeries('series-name-1'));
      await deviceSeriesService.create(mockDeviceSeries('series-name-2'));
      await deviceSeriesService.create(mockDeviceSeries('series-name-3'));
      const count = await deviceSeriesService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getDeviceSeries', () => {
    it('should get a device series', async () => {
      const toBeCreated = mockDeviceSeries('series-name-1');
      const deviceSeries = await deviceSeriesService.create(toBeCreated);
      const found = await deviceSeriesService.get(deviceSeries.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe('deleteDeviceSeries', () => {
    it('should delete a device series', async () => {
      const toBeCreated = mockDeviceSeries('series-name-1');
      const deviceSeries = await deviceSeriesService.create(toBeCreated);
      const deleted = await deviceSeriesService.delete(deviceSeries.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});
