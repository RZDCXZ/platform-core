import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { DeviceLogService } from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { OrderService } from "src/order";
import { PlanService } from "src/plan";
import { PresetPrompt, PresetPromptSchema } from "src/preset-prompt";
import { UserService } from "src/user";
import {
  VirtualDevice,
  VirtualDeviceSchema,
  VirtualDeviceService,
} from "src/virtual-device";

import { CreateReportDto } from "./dto/create-report.dto";
import { Report, ReportSchema, ReportStatus } from "./entities/report.entity";
import { ReportService } from "./report.service";

const mockReport = (virtualDeviceId?: string): CreateReportDto => ({
  title: "report title",
  subtitle: "report subtitle",
  virtualDeviceId: virtualDeviceId || new ObjectId().toString(),
  startAt: dayjs().subtract(1, "week").toDate(),
  endAt: dayjs().toDate(),
  summary: [
    {
      title: "title_1",
      content: "content_1",
      color: "#ffffff",
    },
  ],
  dailyDuration: [
    {
      date: dayjs().startOf("week").toDate(),
      minutes: 100,
    },
    {
      date: dayjs().startOf("week").add(1, "d").toDate(),
      minutes: 200,
    },
    {
      date: dayjs().startOf("week").add(2, "d").toDate(),
      minutes: 300,
    },
    {
      date: dayjs().startOf("week").add(3, "d").toDate(),
      minutes: 400,
    },
    {
      date: dayjs().startOf("week").add(4, "d").toDate(),
      minutes: 500,
    },
    {
      date: dayjs().startOf("week").add(5, "d").toDate(),
      minutes: 600,
    },
    {
      date: dayjs().startOf("week").add(6, "d").toDate(),
      minutes: 700,
    },
  ],
  emotionStat: [
    {
      title: "angry",
      content: "",
      percent: 10,
      color: "#ffffff",
    },
    {
      title: "disgust",
      content: "",
      percent: 20,
      color: "#ffffff",
    },
    {
      title: "fear",
      content: "",
      percent: 30,
      color: "#ffffff",
    },
  ],
  highlightWord: [
    {
      word: "football",
      unicodeIcon: "⚽️",
      iconUrl: "",
      color: "#fffff",
      percent: 1.475,
    },
  ],
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-report-test`;

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

describe("ReportService", () => {
  let reportService: ReportService;
  let virtualDeviceService: VirtualDeviceService;
  let mongoConnection: Connection;
  let reportModel: Model<Report>;
  let virtualDeviceModel: Model<VirtualDevice>;
  let presetPromptModel: Model<PresetPrompt>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    reportModel = mongoConnection.model<Report>(Report.name, ReportSchema);

    virtualDeviceModel = mongoConnection.model<VirtualDevice>(
      VirtualDevice.name,
      VirtualDeviceSchema,
    );
    presetPromptModel = mongoConnection.model<PresetPrompt>(
      PresetPrompt.name,
      PresetPromptSchema,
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
          provide: "AIOT_CLIENT",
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
          provide: getModelToken(PresetPrompt.name),
          useValue: presetPromptModel,
        },
      ],
    }).compile();

    reportService = module.get<ReportService>(ReportService);
    virtualDeviceService =
      module.get<VirtualDeviceService>(VirtualDeviceService);

    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: new ObjectId().toString(),
        ns: settings.init.namespace.key,
        scope: "scope",
      },
    });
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

  it("should be defined", () => {
    expect(reportService).toBeDefined();
    expect(virtualDeviceService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createReport", () => {
    it("should create a report", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const toBeCreated = mockReport(virtualDevice.id);
      const report = await reportService.create(toBeCreated);

      expect(report).toBeDefined();
      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 历史遗留问题，暂时不删除
      const { virtualDeviceId, ...rest } = toBeCreated;
      expect(report).toMatchObject({
        ...rest,
        virtualDevice: virtualDevice.toObject(),
      });
    });
  });

  describe("updateReport", () => {
    it("should update a report", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const toBeCreated = mockReport(virtualDevice.id);
      const report = await reportService.create(toBeCreated);
      const updateDoc = { title: "test2" };
      const updated = await reportService.update(report.id, updateDoc);
      expect(updated).toBeDefined();
      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 历史遗留问题，暂时不删除
      const { virtualDeviceId, ...rest } = toBeCreated;
      expect(report).toMatchObject({
        ...rest,
        virtualDevice: virtualDevice.toObject(),
      });
    });
  });

  describe("listReport", () => {
    it("should list reports", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      await reportService.create(mockReport(virtualDevice.id));
      await reportService.create(mockReport(virtualDevice.id));
      await reportService.create(mockReport(virtualDevice.id));
      const reports = await reportService.list({});
      expect(reports).toBeDefined();
      expect(reports).toHaveLength(3);
    });
  });

  describe("countReport", () => {
    it("should count reports", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      await reportService.create(mockReport(virtualDevice.id));
      await reportService.create(mockReport(virtualDevice.id));
      await reportService.create(mockReport(virtualDevice.id));
      const count = await reportService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getReport", () => {
    it("should get a report", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const toBeCreated = mockReport(virtualDevice.id);
      const report = await reportService.create(toBeCreated);
      const found = await reportService.get(report.id);
      expect(found).toBeDefined();
      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 历史遗留问题，暂时不删除
      const { virtualDeviceId, ...rest } = toBeCreated;
      expect(found).toMatchObject({
        ...rest,
        virtualDevice: virtualDevice.toObject(),
      });
    });
  });

  describe("deleteReport", () => {
    it("should delete a report", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const toBeCreated = mockReport(virtualDevice.id);
      const report = await reportService.create(toBeCreated);
      const deleted = await reportService.delete(report.id);
      expect(deleted).toBeDefined();
      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 历史遗留问题，暂时不删除
      const { virtualDeviceId, ...rest } = toBeCreated;
      expect(deleted).toMatchObject({
        ...rest,
        virtualDevice: virtualDevice.toObject(),
      });
    });
  });

  describe("relaeseReport", () => {
    it("should release a report", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const toBeCreated = mockReport(virtualDevice.id);
      const report = await reportService.create({
        ...toBeCreated,
        status: ReportStatus.GENERATED,
      });

      await reportService.release(report.id);
      const releasedReport = await reportService.get(report.id);
      expect(releasedReport.status).toBe(ReportStatus.RELEASED);
    });
  });

  it("should not release a report whitch not GENERATED ", async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: new ObjectId().toString(),
    });
    const toBeCreated = mockReport(virtualDevice.id);
    const report = await reportService.create({
      ...toBeCreated,
    });
    expect(reportService.release(report.id)).rejects.toThrowError(
      `Report ${report.id} not found or not in generated status`,
    ); // should throw an error
  });

  it("should not release a report whitch is not found", async () => {
    const id = new ObjectId().toString(); // generate a random id
    expect(reportService.release(id)).rejects.toThrowError(
      `Report ${id} not found or not in generated status`,
    ); // should throw an error
  });
});
