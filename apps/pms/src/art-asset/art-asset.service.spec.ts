import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connect, Connection, Model } from 'mongoose';

import { Label, LabelSchema, LabelService } from 'src/label';

import { ArtAssetService } from './art-asset.service';
import { CreateArtAssetDto } from './dto/create-art-asset.dto';
import { ArtAsset, ArtAssetSchema } from './entities/art-asset.entity';

const mockArtAsset = (): CreateArtAssetDto => ({
  name: 'Test ArtAsset name',
  labelIds: [],
  content: 'https://picsum.photos/200',
  type: '视频',
});

describe('ArtAssetService', () => {
  let artAssetService: ArtAssetService;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;
  let artAssetModel: Model<ArtAsset>;
  let labelService: LabelService;
  let labelModel: Model<Label>;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    mongoConnection = (await connect(uri)).connection;
    artAssetModel = mongoConnection.model<ArtAsset>(
      ArtAsset.name,
      ArtAssetSchema,
    );

    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ArtAssetService,
        {
          provide: getModelToken(ArtAsset.name),
          useValue: artAssetModel,
        },
        {
          provide: getModelToken(Label.name),
          useValue: labelModel,
        },
        LabelService,
      ],
    }).compile();

    await module.init();

    artAssetService = module.get<ArtAssetService>(ArtAssetService);
    labelService = module.get<LabelService>(LabelService);
  });

  afterAll(async () => {
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it('should be defined', () => {
    expect(artAssetModel).toBeDefined();
    expect(artAssetService).toBeDefined();
    expect(labelModel).toBeDefined();
  });

  describe('createArtAsset', () => {
    it('should create a artAsset', async () => {
      const toBeCreated = mockArtAsset();

      const label = await labelService.create({
        name: 'Test Label',
        description: 'Test Label description',
      });
      toBeCreated.labelIds = [label.id];

      const artAsset = await artAssetService.create(toBeCreated);
      expect(artAsset).toBeDefined();

      const { ...rest } = toBeCreated;
      delete rest.labelIds;

      expect(artAsset).toMatchObject({ ...rest, labels: [label.toJSON()] });
    });
  });

  describe('updateArtAsset', () => {
    it('should update a artAsset', async () => {
      const toBeCreated = mockArtAsset();
      const artAsset = await artAssetService.create(toBeCreated);
      const updateDoc = {
        name: 'Test Update ArtAsset name',
      };
      const updated = await artAssetService.update(artAsset.id, updateDoc);
      expect(updated).toBeDefined();

      const { ...rest } = toBeCreated;
      delete rest.labelIds;

      expect(updated).toMatchObject({ ...rest, ...updateDoc });
    });
  });

  describe('listArtAsset', () => {
    it('should list artAssets', async () => {
      await artAssetService.create(mockArtAsset());
      await artAssetService.create(mockArtAsset());
      await artAssetService.create(mockArtAsset());
      const artAsset = await artAssetService.list({});
      expect(artAsset).toBeDefined();
      expect(artAsset).toHaveLength(3);
    });
  });

  describe('countArtAsset', () => {
    it('should count artAssets', async () => {
      await artAssetService.create(mockArtAsset());
      await artAssetService.create(mockArtAsset());
      await artAssetService.create(mockArtAsset());
      const count = await artAssetService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getArtAsset', () => {
    it('should get a artAsset', async () => {
      const toBeCreated = mockArtAsset();
      const artAsset = await artAssetService.create(toBeCreated);
      const found = await artAssetService.get(artAsset.id);
      expect(found).toBeDefined();

      const { ...rest } = toBeCreated;
      delete rest.labelIds;

      expect(found).toMatchObject({ ...rest });
    });
  });

  describe('deleteArtAsset', () => {
    it('should delete a artAsset', async () => {
      const toBeCreated = mockArtAsset();
      const artAsset = await artAssetService.create(toBeCreated);
      const deleted = await artAssetService.delete(artAsset.id);
      expect(deleted).toBeDefined();

      const { ...rest } = toBeCreated;
      delete rest.labelIds;

      expect(deleted).toMatchObject({ ...rest });
    });
  });
});
