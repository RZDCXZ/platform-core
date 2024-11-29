import { EventEmitter2 } from '@nestjs/event-emitter';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import dayjs from 'dayjs';
import { ObjectId } from 'mongodb';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import { DeviceLogService } from 'src/device-log';
import { DeviceLogInterceptor } from 'src/device-log/device-log.interceptor';
import { OrderService } from 'src/order';
import { PlanService } from 'src/plan';
import { UserService } from 'src/user';
import {
  VirtualDevice,
  VirtualDeviceSchema,
  VirtualDeviceService,
} from 'src/virtual-device';

import { CreateReportDto } from './dto/create-report.dto';
import { Report, ReportSchema } from './entities/report.entity';
import { ReportService } from './report.service';

const mockReport = (): CreateReportDto => ({
  title: 'report title',
  virtualDeviceId: new ObjectId().toString(),
  startAt: dayjs().subtract(1, 'week').toDate(),
  endAt: dayjs().toDate(),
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

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-report-test`;

describe('ReportService', () => {
  let reportService: ReportService;
  let virtualDeviceService: VirtualDeviceService;
  let mongoConnection: Connection;
  let reportModel: Model<Report>;
  let virtualDeviceModel: Model<VirtualDevice>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    reportModel = mongoConnection.model<Report>(Report.name, ReportSchema);

    // 因为有 populate 所以需要在此处也声明 schema 供 mongodb-memory-server 使用
    virtualDeviceModel = mongoConnection.model<VirtualDevice>(
      VirtualDevice.name,
      VirtualDeviceSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportService,
        {
          provide: getModelToken(Report.name),
          useValue: reportModel,
        },
        VirtualDeviceService,
        {
          provide: getModelToken(VirtualDevice.name),
          useValue: virtualDeviceModel,
        },
        EventEmitter2,
        {
          provide: DeviceLogService,
          useValue: {},
        },
        {
          provide: DeviceLogInterceptor,
          useValue: {},
        },
        {
          provide: 'AIOT_CLIENT',
          useValue: {},
        },
        {
          provide: PlanService,
          useValue: {},
        },
        {
          provide: OrderService,
          useValue: {},
        },
        UserService,
        {
          provide: 'AUTH_CLIENT',
          useValue: {
            getUser: jest.fn().mockResolvedValue({
              data: {
                id: new ObjectId().toString(),
                ns: settings.init.namespace.key,
                scope: 'scope',
              },
            }),
          },
        },
      ],
    }).compile();

    reportService = module.get<ReportService>(ReportService);
    virtualDeviceService =
      module.get<VirtualDeviceService>(VirtualDeviceService);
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
    expect(reportService).toBeDefined();
    expect(virtualDeviceService).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createReport', () => {
    it('should create a report', async () => {
      const toBeCreated = mockReport();
      const report = await reportService.create(toBeCreated);

      expect(report).toBeDefined();

      const { virtualDeviceId, ...rest } = toBeCreated;
      expect(report).toMatchObject({
        ...rest,
        virtualDevice: await virtualDeviceService.get(virtualDeviceId),
      });
    });
  });

  describe('updateReport', () => {
    it('should update a report', async () => {
      const toBeCreated = mockReport();
      const report = await reportService.create(toBeCreated);
      const updateDoc = { uid: 'uid_2' };
      const updated = await reportService.update(report.id, updateDoc);
      expect(updated).toBeDefined();
      const { virtualDeviceId, ...rest } = toBeCreated;
      expect(report).toMatchObject({
        ...rest,
        virtualDevice: await virtualDeviceService.get(virtualDeviceId),
      });
    });
  });

  describe('listReport', () => {
    it('should list reports', async () => {
      await reportService.create(mockReport());
      await reportService.create(mockReport());
      await reportService.create(mockReport());
      const reports = await reportService.list({});
      expect(reports).toBeDefined();
      expect(reports).toHaveLength(3);
    });
  });

  describe('countReport', () => {
    it('should count reports', async () => {
      await reportService.create(mockReport());
      await reportService.create(mockReport());
      await reportService.create(mockReport());
      const count = await reportService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getReport', () => {
    it('should get a report', async () => {
      const toBeCreated = mockReport();
      const report = await reportService.create(toBeCreated);
      const found = await reportService.get(report.id);
      expect(found).toBeDefined();
      const { virtualDeviceId, ...rest } = toBeCreated;
      expect(found).toMatchObject({
        ...rest,
        virtualDevice: await virtualDeviceService.get(virtualDeviceId),
      });
    });
  });

  describe('deleteReport', () => {
    it('should delete a report', async () => {
      const toBeCreated = mockReport();
      const report = await reportService.create(toBeCreated);
      const deleted = await reportService.delete(report.id);
      expect(deleted).toBeDefined();
      const { virtualDeviceId, ...rest } = toBeCreated;
      expect(deleted).toMatchObject({
        ...rest,
        virtualDevice: await virtualDeviceService.get(virtualDeviceId),
      });
    });
  });
});
