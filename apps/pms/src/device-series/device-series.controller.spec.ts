import { Test, TestingModule } from '@nestjs/testing';

import { DeviceSeriesController } from './device-series.controller';
import { DeviceSeriesService } from './device-series.service';
import { DeviceSeries } from './entities/device-series.entity';

const mockDeviceSeries = (id: string): DeviceSeries => ({
  id,
  seriesName: 'Test device series',
  seriesNo: 1,
  bu: 'Test device series business unit',
});

describe('DeviceSeriesController', () => {
  let controller: DeviceSeriesController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeviceSeriesController],
      providers: [
        {
          provide: DeviceSeriesService,
          useValue: {
            list: jest
              .fn()
              .mockResolvedValue([mockDeviceSeries('device-series-id')]),
            count: jest.fn().mockResolvedValue(1),
            create: jest
              .fn()
              .mockResolvedValue(mockDeviceSeries('device-series-id')),
            get: jest
              .fn()
              .mockResolvedValue(mockDeviceSeries('device-series-id')),
            update: jest
              .fn()
              .mockResolvedValue(mockDeviceSeries('device-series-id')),
            upsert: jest
              .fn()
              .mockResolvedValue(mockDeviceSeries('device-series-id')),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = { set: jest.fn(() => ({ json: jest.fn() })) };
    controller = module.get<DeviceSeriesController>(DeviceSeriesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createDeviceSeries', () => {
    it('should create a device series', async () => {
      const toBeCreated = mockDeviceSeries('device-series-id');
      const deviceSeries = await controller.create(toBeCreated);
      expect(deviceSeries).toBeDefined();
      expect(deviceSeries).toMatchObject(toBeCreated);
    });
  });

  describe('listDeviceSeries', () => {
    it('should list device series', async () => {
      const deviceSeriess = await controller.list({} as any, response);
      expect(deviceSeriess).toBeDefined();
      expect(deviceSeriess).toHaveLength(1);
    });
  });

  describe('updateDeviceSeries', () => {
    it('should update a device series', async () => {
      const toBeUpdated = mockDeviceSeries('device-series-id');
      const updated = await controller.update('device-series-id', toBeUpdated);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe('deleteDeviceSeries', () => {
    it('should delete a device series', async () => {
      const deleted = await controller.delete('device-series-id');
      expect(deleted).toBeUndefined();
    });
  });

  describe('getDeviceSeries', () => {
    it('should get a device series', async () => {
      const deviceSeries = await controller.get('device-series-id');
      expect(deviceSeries).toBeDefined();
      expect(deviceSeries).toMatchObject(mockDeviceSeries('device-series-id'));
    });
  });
});
