import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';

import { CreateLabelDto } from './dto/create-label.dto';
import { Label, LabelSchema } from './entities/label.entity';
import { LabelService } from './label.service';

const mockLabel = (name?: string): CreateLabelDto => ({
  name: name || 'Test Label name',
  key: (name || 'test-label').toLowerCase().replace(/\s+/g, '-'),
  description: 'Test Label description',
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-label-test`;

describe('LabelService', () => {
  let labelService: LabelService;
  let mongoConnection: Connection;
  let labelModel: Model<Label>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LabelService,
        {
          provide: getModelToken(Label.name),
          useValue: labelModel,
        },
      ],
    }).compile();

    labelService = module.get<LabelService>(LabelService);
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
    expect(labelModel).toBeDefined();
    expect(labelService).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createLabel', () => {
    it('should create a label', async () => {
      const toBeCreated = mockLabel();
      const label = await labelService.create(toBeCreated);
      expect(label).toBeDefined();
      expect(label).toMatchObject(toBeCreated);
    });
  });

  describe('updateLabel', () => {
    it('should update a label', async () => {
      const toBeCreated = mockLabel();
      const label = await labelService.create(toBeCreated);
      const updateDoc = {
        name: 'Test Label Update name',
        key: 'test-label-update',
        description: 'Test Label Update description',
      };
      const updated = await labelService.update(label.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe('listLabel', () => {
    it('should list labels', async () => {
      await labelService.create(mockLabel('label 1'));
      await labelService.create(mockLabel('label 2'));
      await labelService.create(mockLabel('label 3'));
      const label = await labelService.list({});
      expect(label).toBeDefined();
      expect(label).toHaveLength(3);
    });

    it('should filter labels by key', async () => {
      await labelService.create(mockLabel('Label One'));
      await labelService.create(mockLabel('Label Two'));
      await labelService.create(mockLabel('Other Three'));

      const labelsByKey = await labelService.list({
        key: ['label-one', 'label-two'],
      });
      expect(labelsByKey).toHaveLength(2);
      expect(labelsByKey.map((l) => l.key)).toEqual(['label-one', 'label-two']);
    });
  });

  describe('countLabel', () => {
    it('should count labels', async () => {
      await labelService.create(mockLabel('label 1'));
      await labelService.create(mockLabel('label 2'));
      await labelService.create(mockLabel('label 3'));
      const count = await labelService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getLabel', () => {
    it('should get a label', async () => {
      const toBeCreated = mockLabel();
      const label = await labelService.create(toBeCreated);
      const found = await labelService.get(label.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe('deleteLabel', () => {
    it('should delete a label', async () => {
      const toBeCreated = mockLabel();
      const label = await labelService.create(toBeCreated);
      const deleted = await labelService.delete(label.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});
