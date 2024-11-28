import { faker } from '@faker-js/faker';
import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';

import { settings } from 'src/config';

import { DeviceService } from './device.service';
import { CreatePalDeviceDto } from './dto/create-device.dto';
import { PalDeviceStatus } from './entities/device.entity';

const mockDevice: CreatePalDeviceDto = {
  name: '1234',
  eid: faker.string.uuid(),
  sn: '1234',
  sku: '1234',
  mfrId: new ObjectId().toString(),
  seriesId: new ObjectId().toString(),
  sellerId: new ObjectId().toString(),
  status: PalDeviceStatus.WAITING,
};

describe('DeviceService', () => {
  let deviceService: DeviceService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeviceService,
        {
          provide: 'PMS_CLIENT',
          useValue: {
            createDevice: jest.fn().mockResolvedValue({
              data: {
                id: 'xxxx',
                bu: settings.init.device.bu,
                ...mockDevice,
              },
            }),
            listDevices: jest.fn().mockResolvedValue({
              data: [
                { id: 'xxxx', bu: settings.init.device.bu, ...mockDevice },
              ],
              headers: {
                'x-total-count': 3,
              },
            }),
            getDevice: jest.fn().mockResolvedValue({
              data: { id: 'xxxx', bu: settings.init.device.bu, ...mockDevice },
            }),
            getDeviceByEid: jest.fn().mockResolvedValue({
              data: { id: 'xxxx', bu: settings.init.device.bu, ...mockDevice },
            }),
            updateDevice: jest.fn().mockResolvedValue({
              data: {
                id: 'xxxx',
                bu: settings.init.device.bu,
                ...mockDevice,
                name: 'updated name',
              },
            }),
            deleteDevice: jest.fn().mockResolvedValue({}),
          },
        },
      ],
    }).compile();

    deviceService = module.get<DeviceService>(DeviceService);
  });

  it('should be defined', () => {
    expect(deviceService).toBeDefined();
  });

  describe('createDevice', () => {
    it('should create a device', async () => {
      const device = await deviceService.create(mockDevice);
      expect(device).toBeDefined();
      expect(device).toMatchObject({
        bu: settings.init.device.bu,
        ...mockDevice,
      });
    });
  });

  describe('list', () => {
    it('should return array of devices', async () => {
      const devicesResult = await deviceService.list({});
      expect(devicesResult).toBeDefined();
      expect(devicesResult.list).toHaveLength(1);
      expect(devicesResult.count).toBe(3);
    });
  });

  describe('getByEid', () => {
    it('should return device which match the eid', async () => {
      const device = await deviceService.create(mockDevice);
      const found = await deviceService.getByEid(device.eid);
      expect(found).toBeDefined();
      expect(found).toMatchObject({
        bu: settings.init.device.bu,
        ...mockDevice,
      });
    });
  });

  describe('get', () => {
    it('should return device when there is one', async () => {
      const device = await deviceService.create(mockDevice);
      const found = await deviceService.get(device.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject({
        bu: settings.init.device.bu,
        ...mockDevice,
      });
    });
  });

  describe('update', () => {
    it('should update device', async () => {
      const device = await deviceService.create(mockDevice);
      const updateDto = { name: 'updated name' };
      const updated = await deviceService.update(device.id, updateDto);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDto);
    });
  });

  describe('delete', () => {
    it('should delete device', async () => {
      const device = await deviceService.create(mockDevice);
      expect(async () => await deviceService.delete(device.id)).not.toThrow();
    });
  });
});
