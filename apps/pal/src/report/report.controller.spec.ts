import { Test, TestingModule } from '@nestjs/testing';
import dayjs from '@repo/ts-utils/dayjs';

import { DeviceLogService } from 'src/device-log';
import { DeviceLogInterceptor } from 'src/device-log/device-log.interceptor';

import { CreateReportDto } from './dto/create-report.dto';
import { Report } from './entities/report.entity';
import { ReportController } from './report.controller';
import { ReportService } from './report.service';

const mockReport = (id: string): Report => ({
  id: id,
  title: 'report title',
  virtualDevice: {
    id: '1234',
    characterId: '11111111',
    uid: '1234',
    name: 'kitty',
    avatar: 'kitty',
    presetPrompts: [],
  },
  deviceSn: 'device-sn',
  startAt: dayjs('2024-01-16T03:16:29.590Z').toDate(),
  endAt: dayjs('2024-01-09T03:16:29.573Z').toDate(),
  uid: 'uid_1',
  summary: [
    {
      title: 'title_1',
      content: 'content_1',
      color: '#ffffff',
      score: '1.2',
    },
  ],
  dailyDuration: [
    {
      date: dayjs().startOf('week').toDate(),
      minutes: 100,
    },
    {
      date: dayjs().startOf('week').add(1, 'd').toDate(),
      minutes: 200,
    },
    {
      date: dayjs().startOf('week').add(2, 'd').toDate(),
      minutes: 300,
    },
    {
      date: dayjs().startOf('week').add(3, 'd').toDate(),
      minutes: 400,
    },
    {
      date: dayjs().startOf('week').add(4, 'd').toDate(),
      minutes: 500,
    },
    {
      date: dayjs().startOf('week').add(5, 'd').toDate(),
      minutes: 600,
    },
    {
      date: dayjs().startOf('week').add(6, 'd').toDate(),
      minutes: 700,
    },
  ],
  weekDurationMetrics: '1.3',
  emotionStat: [
    {
      title: 'angry',
      content: '',
      percent: 10,
      color: '#ffffff',
    },
    {
      title: 'disgust',
      content: '',
      percent: 20,
      color: '#ffffff',
    },
    {
      title: 'fear',
      content: '',
      percent: 30,
      color: '#ffffff',
    },
  ],
  hightlightWord: [
    {
      word: 'football',
      unicodeIcon: '⚽️',
      iconUrl: '',
      color: '#fffff',
      score: '1.475',
    },
  ],
});

const toCreateReport = (cha: Report): CreateReportDto => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, ...rest } = cha;
  return {
    ...rest,
    virtualDeviceId: null,
  };
};

describe('ReportController', () => {
  let controller: ReportController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReportController],
      providers: [
        {
          provide: ReportService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockReport('report-id')]),
            count: jest.fn().mockResolvedValue(1),
            create: jest.fn().mockResolvedValue(mockReport('report-id')),
            get: jest.fn().mockResolvedValue(mockReport('report-id')),
            update: jest.fn().mockResolvedValue(mockReport('report-id')),
            upsert: jest.fn().mockResolvedValue(mockReport('report-id')),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: DeviceLogService,
          useValue: {},
        },
        {
          provide: DeviceLogInterceptor,
          useValue: {},
        },
      ],
    }).compile();

    response = { set: jest.fn(() => ({ json: jest.fn() })) };
    controller = module.get<ReportController>(ReportController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createReport', () => {
    it('should create a Report', async () => {
      const toBeCreated = toCreateReport(mockReport('report-id'));
      const report = await controller.create(toBeCreated);
      delete toBeCreated.virtualDeviceId;
      expect(report).toBeDefined();
      expect(report).toMatchObject(toBeCreated);
    });
  });

  describe('listReport', () => {
    it('should list reports', async () => {
      const report = await controller.list({} as any, response);
      expect(report).toBeDefined();
      expect(report).toHaveLength(1);
    });
  });

  describe('updateReport', () => {
    it('should update a report', async () => {
      const toBeUpdated = toCreateReport(mockReport('report-id'));
      const updated = await controller.update('report-id', toBeUpdated);
      delete toBeUpdated.virtualDeviceId;
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe('deleteReport', () => {
    it('should delete a report', async () => {
      const deleted = await controller.delete('report-id');
      expect(deleted).toBeUndefined();
    });
  });

  describe('getReport', () => {
    it('should get a report', async () => {
      const report = await controller.get('report-id');
      expect(report).toBeDefined();
      expect(report).toMatchObject(mockReport('report-id'));
    });
  });
});
