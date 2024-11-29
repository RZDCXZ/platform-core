import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import { Counter, CounterSchema, CounterService } from 'src/counter';

import { DeviceSellerService } from './device-seller.service';
import { CreateDeviceSellerDto } from './dto/create-device-seller.dto';
import {
  DeviceSeller,
  DeviceSellerSchema,
} from './entities/device-seller.entity';

const mockDeviceSeller = (sellerName: string): CreateDeviceSellerDto => ({
  sellerName,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-device-seller-test`;

describe('DeviceSellerService', () => {
  let deviceSellerService: DeviceSellerService;
  let mongoConnection: Connection;
  let deviceSellerModel: Model<DeviceSeller>;
  let counterModel: Model<Counter>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    deviceSellerModel = mongoConnection.model<DeviceSeller>(
      DeviceSeller.name,
      DeviceSellerSchema,
    );
    counterModel = mongoConnection.model<Counter>(Counter.name, CounterSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeviceSellerService,
        {
          provide: getModelToken(DeviceSeller.name),
          useValue: deviceSellerModel,
        },
        CounterService,
        {
          provide: getModelToken(Counter.name),
          useValue: counterModel,
        },
      ],
    }).compile();

    deviceSellerService = module.get<DeviceSellerService>(DeviceSellerService);
  });

  afterAll(async () => {
    // drop the database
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

  it('should be defined', () => {
    expect(deviceSellerService).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createDeviceSeller', () => {
    it('should create a device seller', async () => {
      const toBeCreated = mockDeviceSeller('seller-name-1');
      const deviceSeller = await deviceSellerService.create(toBeCreated);
      expect(deviceSeller).toBeDefined();
      expect(deviceSeller).toMatchObject(toBeCreated);
    });

    it('should create a device seller with increment mfrNo', async () => {
      for (let i = 1; i <= 30; i++) {
        await deviceSellerService.create(mockDeviceSeller('seller-name'));
      }

      const deviceSeller = await deviceSellerService.create(
        mockDeviceSeller('seller-name'),
      );
      expect(deviceSeller.sellerNo).toBe(31);
    });
  });

  describe('updateDeviceSeller', () => {
    it('should update a device seller', async () => {
      const toBeCreated = mockDeviceSeller('seller-name-1');
      const DeviceSeller = await deviceSellerService.create(toBeCreated);
      const updateDoc = { sellerName: 'updated seller name' };
      const updated = await deviceSellerService.update(
        DeviceSeller.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe('listDeviceSeller', () => {
    it('should list device seller', async () => {
      await deviceSellerService.create(mockDeviceSeller('seller-name-1'));
      await deviceSellerService.create(mockDeviceSeller('seller-name-2'));
      await deviceSellerService.create(mockDeviceSeller('seller-name-3'));
      const deviceSellers = await deviceSellerService.list({});
      expect(deviceSellers).toBeDefined();
      expect(deviceSellers).toHaveLength(3);
    });
  });

  describe('countDeviceSeller', () => {
    it('should count device seller', async () => {
      await deviceSellerService.create(mockDeviceSeller('seller-name-1'));
      await deviceSellerService.create(mockDeviceSeller('seller-name-2'));
      await deviceSellerService.create(mockDeviceSeller('seller-name-3'));
      const count = await deviceSellerService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getDeviceSeller', () => {
    it('should get a device seller', async () => {
      const toBeCreated = mockDeviceSeller('seller-name-1');
      const deviceSeller = await deviceSellerService.create(toBeCreated);
      const found = await deviceSellerService.get(deviceSeller.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe('deleteDeviceSeller', () => {
    it('should delete a device seller', async () => {
      const toBeCreated = mockDeviceSeller('seller-name-1');
      const deviceSeller = await deviceSellerService.create(toBeCreated);
      const deleted = await deviceSellerService.delete(deviceSeller.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});
