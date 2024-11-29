import { faker } from '@faker-js/faker/locale/af_ZA';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';

import { CreateLeadsDto } from './dto/create-leads.dto';
import { Leads, LeadsSchema } from './entities/leads.entity';
import { LeadsService } from './leads.service';

const mockLeads = (): CreateLeadsDto => ({
  email: faker.internet.email(),
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-leads-test`;

describe('LeadsService', () => {
  let leadsService: LeadsService;
  let mongoConnection: Connection;
  let leadsModel: Model<Leads>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    leadsModel = mongoConnection.model<Leads>(Leads.name, LeadsSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeadsService,
        {
          provide: getModelToken(Leads.name),
          useValue: leadsModel,
        },
      ],
    }).compile();

    leadsService = module.get<LeadsService>(LeadsService);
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
    expect(leadsModel).toBeDefined();
    expect(leadsService).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createLeads', () => {
    it('should create a leads', async () => {
      const toBeCreated = mockLeads();
      const leads = await leadsService.create(toBeCreated);
      expect(leads).toBeDefined();
      expect(leads).toMatchObject(toBeCreated);
    });
  });

  describe('updateLeads', () => {
    it('should update a leads', async () => {
      const toBeCreated = mockLeads();
      const leads = await leadsService.create(toBeCreated);
      const updateDoc = { email: faker.internet.email() };
      const updated = await leadsService.update(leads.id, updateDoc);
      expect(updated).toMatchObject({
        ...toBeCreated,
        ...updateDoc,
      });
    });
  });

  describe('listLeads', () => {
    it('should list leadss', async () => {
      await leadsService.create(mockLeads());
      await leadsService.create(mockLeads());
      await leadsService.create(mockLeads());
      const leads = await leadsService.list({});
      expect(leads).toBeDefined();
      expect(leads).toHaveLength(3);
    });
  });

  describe('countLeads', () => {
    it('should count leadss', async () => {
      await leadsService.create(mockLeads());
      await leadsService.create(mockLeads());
      await leadsService.create(mockLeads());
      const count = await leadsService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getLeads', () => {
    it('should get a leads', async () => {
      const toBeCreated = mockLeads();
      const leads = await leadsService.create(toBeCreated);
      const found = await leadsService.get(leads.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe('deleteLeads', () => {
    it('should delete a leads', async () => {
      const toBeCreated = mockLeads();
      const leads = await leadsService.create(toBeCreated);
      const deleted = await leadsService.delete(leads.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});
