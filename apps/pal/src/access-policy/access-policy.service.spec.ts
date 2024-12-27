import { EventEmitterModule } from '@nestjs/event-emitter';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';
import { connect, Connection, Model } from 'mongoose';

import { Character, CharacterSchema, CharacterService } from 'src/character';
import { settings } from 'src/config';
import { Tag, TagSchema } from 'src/tag';
import { Voice, VoiceSchema, VoiceService } from 'src/voice';

import { AccessPolicyService } from './access-policy.service';
import { CreateAccessPolicyDto } from './dto/create-access-policy.dto';
import {
  AccessPolicy,
  AccessPolicySchema,
  ResourceType,
  ResourceTypeText,
  ScopeLevel,
  ScopeLevelText,
} from './entities/access-policy.entity';

const mockAccessPolicy = (): CreateAccessPolicyDto => ({
  title: 'access-policy',
  displayName: 'displayName',
  scopeLevel: ScopeLevel.NAMESPACE,
  scope: new ObjectId().toString(),
  resourceType: ResourceType.CHARACTER,
  resource: new ObjectId().toString(),
  displayOrder: 2,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-access-policy-test`;

describe('AccessPolicyService', () => {
  let accessPolicyService: AccessPolicyService;
  let mongoConnection: Connection;
  let accessPolicyModel: Model<AccessPolicy>;
  let characterModel: Model<Character>;
  let voiceModel: Model<Voice>;
  let tagModel: Model<Tag>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    accessPolicyModel = mongoConnection.model<AccessPolicy>(
      AccessPolicy.name,
      AccessPolicySchema,
    );

    characterModel = mongoConnection.model<Character>(
      Character.name,
      CharacterSchema,
    );

    voiceModel = mongoConnection.model<Voice>(Voice.name, VoiceSchema);
    tagModel = mongoConnection.model<Tag>(Tag.name, TagSchema);

    const module: TestingModule = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [
        AccessPolicyService,
        {
          provide: getModelToken(AccessPolicy.name),
          useValue: accessPolicyModel,
        },
        CharacterService,
        {
          provide: getModelToken(Character.name),
          useValue: characterModel,
        },
        VoiceService,
        {
          provide: getModelToken(Voice.name),
          useValue: voiceModel,
        },
        {
          provide: getModelToken(Tag.name),
          useValue: tagModel,
        },
      ],
    }).compile();

    accessPolicyService = module.get<AccessPolicyService>(AccessPolicyService);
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
    expect(accessPolicyModel).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createAccessPolicy', () => {
    it('should create a accessPolicy', async () => {
      const toBeCreated = mockAccessPolicy();
      const accessPolicy = await accessPolicyService.create(toBeCreated);

      expect(accessPolicy).toBeDefined();

      expect(accessPolicy).toMatchObject(toBeCreated);
    });

    it('should create a accessPolicy auto display name', async () => {
      const toBeCreated = mockAccessPolicy();
      delete toBeCreated.displayName;

      const accessPolicy = await accessPolicyService.create(toBeCreated);

      const expectDisplayName = `${ScopeLevelText[toBeCreated.scopeLevel]}${toBeCreated.scope}的${ResourceTypeText[toBeCreated.resourceType]}${toBeCreated.resource}的访问策略`;

      expect(accessPolicy).toBeDefined();
      expect(accessPolicy.displayName).toBe(expectDisplayName);
    });

    it('should create a accessPolicy auto charactor title', async () => {
      const toBeCreated = mockAccessPolicy();
      delete toBeCreated.title;

      const charactor = await characterModel.create({
        name: 'character',
      });
      toBeCreated.resource = charactor.id;
      toBeCreated.resourceType = ResourceType.CHARACTER;

      const accessPolicy = await accessPolicyService.create(toBeCreated);

      expect(accessPolicy).toBeDefined();
      expect(accessPolicy.title).toBe('character');
    });

    it('should create a accessPolicy auth voice title', async () => {
      const toBeCreated = mockAccessPolicy();
      delete toBeCreated.title;

      const voice = await voiceModel.create({
        name: 'voice',
      });
      toBeCreated.resource = voice.id;
      toBeCreated.resourceType = ResourceType.VOICE;
      const accessPolicy = await accessPolicyService.create(toBeCreated);

      expect(accessPolicy).toBeDefined();
      expect(accessPolicy.title).toBe('voice');
    });
  });

  describe('updateAccessPolicy', () => {
    it('should update a accessPolicy', async () => {
      const toBeCreated = mockAccessPolicy();
      const accessPolicy = await accessPolicyService.create(toBeCreated);
      const updateDoc = { title: 'title2' };
      const updated = await accessPolicyService.update(
        accessPolicy.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });

    it('should update a accessPolicy with empty title', async () => {
      const toBeCreated = mockAccessPolicy();
      const accessPolicy = await accessPolicyService.create(toBeCreated);

      const voice = await voiceModel.create({
        name: 'voice',
      });

      const updateDoc = {
        title: '',
        resource: voice.id,
        resourceType: ResourceType.VOICE,
      };
      const updated = await accessPolicyService.update(
        accessPolicy.id,
        updateDoc,
      );

      expect(updated).toBeDefined();
      expect(updated.title).toBe('voice');
      expect(updated.displayName).toBe(toBeCreated.displayName);
    });

    it('should update a accessPolicy with empty displayName', async () => {
      const toBeCreated = mockAccessPolicy();
      const accessPolicy = await accessPolicyService.create(toBeCreated);
      const updateDoc = {
        displayName: '',
        resource: new ObjectId().toString(),
        resourceType: ResourceType.VOICE,
      };

      const updated = await accessPolicyService.update(
        accessPolicy.id,
        updateDoc,
      );

      const expectDisplayName = `${ScopeLevelText[toBeCreated.scopeLevel]}${toBeCreated.scope}的${ResourceTypeText[updateDoc.resourceType]}${updateDoc.resource}的访问策略`;

      expect(updated.displayName).toBe(expectDisplayName);
      expect(updated.title).toBe(toBeCreated.title);
    });
  });

  describe('listAccessPolicy', () => {
    it('should list accessPolicy', async () => {
      await accessPolicyService.create(mockAccessPolicy());
      await accessPolicyService.create(mockAccessPolicy());
      await accessPolicyService.create(mockAccessPolicy());
      const accessPolicy = await accessPolicyService.list({});
      expect(accessPolicy).toBeDefined();
      expect(accessPolicy).toHaveLength(3);
    });
  });

  describe('countAccessPolicy', () => {
    it('should count accessPolicy', async () => {
      await accessPolicyService.create(mockAccessPolicy());
      await accessPolicyService.create(mockAccessPolicy());
      await accessPolicyService.create(mockAccessPolicy());
      const count = await accessPolicyService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getAccessPolicy', () => {
    it('should get a accessPolicy', async () => {
      const toBeCreated = mockAccessPolicy();
      const accessPolicy = await accessPolicyService.create(toBeCreated);
      const found = await accessPolicyService.get(accessPolicy.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe('deleteAccessPolicy', () => {
    it('should delete a accessPolicy', async () => {
      const toBeCreated = mockAccessPolicy();
      const accessPolicy = await accessPolicyService.create(toBeCreated);
      const deleted = await accessPolicyService.delete(accessPolicy.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});
