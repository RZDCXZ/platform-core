import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import { Label, LabelSchema, LabelService } from 'src/label';

import { AssetService } from './asset.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { Asset, AssetSchema } from './entities/asset.entity';

const mockAsset = (): CreateAssetDto => ({
  name: 'Test Asset name',
  labelIds: [],
  content: 'https://picsum.photos/200',
  type: '视频',
});

describe('AssetService', () => {
  let assetService: AssetService;
  let mongoConnection: Connection;
  let assetModel: Model<Asset>;
  let labelService: LabelService;
  let labelModel: Model<Label>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pms-asset-service-spec`;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    assetModel = mongoConnection.model<Asset>(Asset.name, AssetSchema);
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssetService,
        {
          provide: getModelToken(Asset.name),
          useValue: assetModel,
        },
        {
          provide: getModelToken(Label.name),
          useValue: labelModel,
        },
        LabelService,
      ],
    }).compile();

    await module.init();

    assetService = module.get<AssetService>(AssetService);
    labelService = module.get<LabelService>(LabelService);
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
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
    expect(assetModel).toBeDefined();
    expect(assetService).toBeDefined();
    expect(labelModel).toBeDefined();
  });

  describe('createAsset', () => {
    it('should create a asset', async () => {
      const toBeCreated = mockAsset();

      const label = await labelService.create({
        name: 'Test Label',
        key: 'test-label',
        description: 'Test Label description',
      });
      toBeCreated.labelIds = [label.id];

      const asset = await assetService.create(toBeCreated);
      expect(asset).toBeDefined();

      const { ...rest } = toBeCreated;
      delete rest.labelIds;

      expect(asset).toMatchObject({ ...rest, labels: [label.toJSON()] });
    });
  });

  describe('updateAsset', () => {
    it('should update a asset', async () => {
      const toBeCreated = mockAsset();
      const asset = await assetService.create(toBeCreated);
      const updateDoc = {
        name: 'Test Update Asset name',
      };
      const updated = await assetService.update(asset.id, updateDoc);
      expect(updated).toBeDefined();

      const { ...rest } = toBeCreated;
      delete rest.labelIds;

      expect(updated).toMatchObject({ ...rest, ...updateDoc });
    });
  });

  describe('listAsset', () => {
    it('should list assets', async () => {
      await assetService.create(mockAsset());
      await assetService.create(mockAsset());
      await assetService.create(mockAsset());
      const asset = await assetService.list({});
      expect(asset).toBeDefined();
      expect(asset).toHaveLength(3);
    });

    it('should filter assets by name_like', async () => {
      await assetService.create({
        ...mockAsset(),
        name: 'Video Asset 1',
      });
      await assetService.create({
        ...mockAsset(),
        name: 'Video Asset 2',
      });
      await assetService.create({
        ...mockAsset(),
        name: 'Image Asset 3',
      });

      const assets = await assetService.list({ name_like: 'Video' });
      expect(assets).toHaveLength(2);
      assets.forEach((asset) => {
        expect(asset.name).toMatch(/Video/);
      });
    });

    it('should filter assets by type_not_start', async () => {
      await assetService.create({
        ...mockAsset(),
        type: 'video/mp4',
      });
      await assetService.create({
        ...mockAsset(),
        type: 'video/avi',
      });
      await assetService.create({
        ...mockAsset(),
        type: 'image/jpeg',
      });
      await assetService.create({
        ...mockAsset(),
        type: 'image/png',
      });

      const assets = await assetService.list({ type_not_start: ['video'] });
      expect(assets).toHaveLength(2);
      assets.forEach((asset) => {
        expect(asset.type).not.toMatch(/^video/);
      });

      // Test with multiple type_not_start values
      const assetsMultiFilter = await assetService.list({
        type_not_start: ['video', 'image'],
      });
      expect(assetsMultiFilter).toHaveLength(0);
    });
  });

  describe('countAsset', () => {
    it('should count assets', async () => {
      await assetService.create(mockAsset());
      await assetService.create(mockAsset());
      await assetService.create(mockAsset());
      const count = await assetService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getAsset', () => {
    it('should get a asset', async () => {
      const toBeCreated = mockAsset();
      const asset = await assetService.create(toBeCreated);
      const found = await assetService.get(asset.id);
      expect(found).toBeDefined();

      const { ...rest } = toBeCreated;
      delete rest.labelIds;

      expect(found).toMatchObject({ ...rest });
    });
  });

  describe('deleteAsset', () => {
    it('should delete a asset', async () => {
      const toBeCreated = mockAsset();
      const asset = await assetService.create(toBeCreated);
      const deleted = await assetService.delete(asset.id);
      expect(deleted).toBeDefined();

      const { ...rest } = toBeCreated;
      delete rest.labelIds;

      expect(deleted).toMatchObject({ ...rest });
    });
  });
});
