import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connect, Connection, Model } from 'mongoose';

import { CreateTagDto } from './dto/create-tag.dto';
import { Tag, TagSchema } from './entities/tag.entity';
import { TagService } from './tag.service';

const mockTag = (name: string): CreateTagDto => ({
  name,
  color: '#ffffff',
});

describe('TagService', () => {
  let tagService: TagService;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;
  let tagModel: Model<Tag>;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    mongoConnection = (await connect(uri)).connection;
    tagModel = mongoConnection.model<Tag>(Tag.name, TagSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TagService,
        {
          provide: getModelToken(Tag.name),
          useValue: tagModel,
        },
      ],
    }).compile();

    tagService = module.get<TagService>(TagService);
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
    expect(tagService).toBeDefined();
  });

  describe('createTag', () => {
    it('should create a tag', async () => {
      const toBeCreated = mockTag('tag-name-1');
      const tag = await tagService.create(toBeCreated);
      expect(tag).toBeDefined();
      expect(tag).toMatchObject(toBeCreated);
    });
  });

  describe('updateTag', () => {
    it('should update a tag', async () => {
      const toBeCreated = mockTag('tag-name-1');
      const tag = await tagService.create(toBeCreated);
      const updateDoc = { name: 'updated tag name' };
      const updated = await tagService.update(tag.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe('listTag', () => {
    it('should list tag', async () => {
      await tagService.create(mockTag('tag-name-1'));
      await tagService.create(mockTag('tag-name-2'));
      await tagService.create(mockTag('tag-name-3'));
      const tags = await tagService.list({});
      expect(tags).toBeDefined();
      expect(tags).toHaveLength(3);
    });
  });

  describe('countTag', () => {
    it('should count tag', async () => {
      await tagService.create(mockTag('tag-name-1'));
      await tagService.create(mockTag('tag-name-2'));
      await tagService.create(mockTag('tag-name-3'));
      const count = await tagService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getTag', () => {
    it('should get a tag', async () => {
      const toBeCreated = mockTag('tag-name-1');
      const tag = await tagService.create(toBeCreated);
      const found = await tagService.get(tag.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe('deleteTag', () => {
    it('should delete a tag', async () => {
      const toBeCreated = mockTag('tag-name-1');
      const tag = await tagService.create(toBeCreated);
      const deleted = await tagService.delete(tag.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });

  describe('upsertTag', () => {
    it('should upsert a tag', async () => {
      const toBeCreated = mockTag('tag-name-1');
      const tag1 = await tagService.upsert(toBeCreated);
      const tag2 = await tagService.upsert({
        ...toBeCreated,
        color: 'updated tag color',
      });
      expect(tag1).toBeDefined();
      expect(tag1.name).toBe(tag2.name);
      expect(tag1.id).toBe(tag2.id);
    });
  });
});
