import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { ObjectId } from 'mongodb';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';

import { DataAggService } from './data-agg.service';
import { CreateHourlyAggregationDto } from './dto/create-hourly-aggregation.dto';
import {
  HourlyAggregation,
  HourlyAggregationSchema,
  HourlyAggregationType,
} from './entities/hourly-aggregation.entity';

dayjs.extend(utc);
dayjs.extend(timezone);

const mockHourlyAggregation = (): CreateHourlyAggregationDto => ({
  startTime: dayjs().subtract(1, 'hour').toDate(),
  endTime: dayjs().toDate(),
  characterId: new ObjectId().toString(),
  onlineDevicesCount: 10,
  aiOutputWordsTotal: 200,
  humanInputWordsTotal: 300,
  activatedDevicesCount: 400,
  type: HourlyAggregationType.HOURLY_EVENT,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-data-agg-service-test`;

describe('DataAggService', () => {
  let dataAggService: DataAggService;
  let mongoConnection: Connection;
  let hourlyAggregationModel: Model<HourlyAggregation>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    hourlyAggregationModel = mongoConnection.model<HourlyAggregation>(
      HourlyAggregation.name,
      HourlyAggregationSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DataAggService,
        {
          provide: getModelToken(HourlyAggregation.name),
          useValue: hourlyAggregationModel,
        },
      ],
    }).compile();

    dataAggService = module.get<DataAggService>(DataAggService);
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
    expect(hourlyAggregationModel).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createHourlyAggregation', () => {
    it('should create a hourly aggregate', async () => {
      const toBeCreated = mockHourlyAggregation();
      const dataAggregation =
        await dataAggService.createHourlyAggregation(toBeCreated);
      expect(dataAggregation).toBeDefined();
      expect(dataAggregation).toMatchObject(toBeCreated);
    });
  });

  describe('listHourlyAggregations', () => {
    it('should list hourly aggregates', async () => {
      await dataAggService.createHourlyAggregation(mockHourlyAggregation());
      await dataAggService.createHourlyAggregation(mockHourlyAggregation());
      await dataAggService.createHourlyAggregation(mockHourlyAggregation());
      const hourlyCharAggs = await dataAggService.listHourlyAggregation({});
      expect(hourlyCharAggs).toBeDefined();
      expect(hourlyCharAggs).toHaveLength(3);
    });
  });

  describe('countHourlyAggregations', () => {
    it('should count hourly aggregates', async () => {
      await dataAggService.createHourlyAggregation(mockHourlyAggregation());
      await dataAggService.createHourlyAggregation(mockHourlyAggregation());
      await dataAggService.createHourlyAggregation(mockHourlyAggregation());
      const count = await dataAggService.countHourlyAggregation({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('upsertHourlyAggregation', () => {
    it('should upsert a hourly aggregate', async () => {
      const toBeCreated = mockHourlyAggregation();

      const upserted =
        await dataAggService.upsertHourlyAggregation(toBeCreated);

      expect(upserted).toBeDefined();
      expect(upserted).toMatchObject(toBeCreated);

      toBeCreated.humanInputWordsTotal = 1000;

      await dataAggService.upsertHourlyAggregation(toBeCreated);

      const found = await dataAggService.listHourlyAggregation({});

      expect(found).toHaveLength(1);
      expect(found[0].humanInputWordsTotal).toBe(1000);
    });

    it('should upsert a hourly device aggregate', async () => {
      const toBeCreated = mockHourlyAggregation();
      toBeCreated.type = HourlyAggregationType.GEAR_ACTIVE;
      delete toBeCreated.characterId;

      const upserted =
        await dataAggService.upsertHourlyAggregation(toBeCreated);

      expect(upserted).toBeDefined();
      expect(upserted).toMatchObject(toBeCreated);

      toBeCreated.activatedDevicesCount = 1000;

      await dataAggService.upsertHourlyAggregation(toBeCreated);

      const found = await dataAggService.listHourlyAggregation({});

      expect(found).toHaveLength(1);
      expect(found[0].activatedDevicesCount).toBe(1000);
    });
  });
});
