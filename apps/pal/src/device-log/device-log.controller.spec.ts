import { Test, TestingModule } from '@nestjs/testing';

import { DeviceLogController } from './device-log.controller';
import { DeviceLogService } from './device-log.service';
import {
  DeviceLog,
  DeviceLogSource,
  DeviceLogType,
} from './entities/device-log.entity';

const mockDeviceLog = (id: string): DeviceLog => ({
  id,
  source: DeviceLogSource.AIOT,
  type: DeviceLogType.AIOT_INPUT_MESSAGE,
  userId: '659602f51c6b08c9d3f4ef43',
});

describe('DeviceLogController', () => {
  let controller: DeviceLogController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeviceLogController],
      providers: [
        {
          provide: DeviceLogService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockDeviceLog('device-log-id')]),
            count: jest.fn().mockResolvedValue(1),
            create: jest.fn().mockResolvedValue(mockDeviceLog('device-log-id')),
            get: jest.fn().mockResolvedValue(mockDeviceLog('device-log-id')),
            update: jest.fn().mockResolvedValue(mockDeviceLog('device-log-id')),
            upsert: jest.fn().mockResolvedValue(mockDeviceLog('device-log-id')),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = { set: jest.fn(() => ({ json: jest.fn() })) };
    controller = module.get<DeviceLogController>(DeviceLogController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createDeviceLog', () => {
    it('should create a device operation', async () => {
      const toBeCreated = mockDeviceLog('device-log-id');
      const deviceLog = await controller.create({ ...toBeCreated, userId: '' });
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject(toBeCreated);
    });
  });

  describe('listDeviceLog', () => {
    it('should list device operation', async () => {
      const deviceLogs = await controller.list({} as any, response);
      expect(deviceLogs).toBeDefined();
      expect(deviceLogs).toHaveLength(1);
    });
  });

  describe('getDeviceLog', () => {
    it('should get a device operation', async () => {
      const deviceLog = await controller.get('device-log-id');
      expect(deviceLog).toBeDefined();
      expect(deviceLog).toMatchObject(mockDeviceLog('device-log-id'));
    });
  });
});
