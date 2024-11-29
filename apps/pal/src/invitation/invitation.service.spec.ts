import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import { UserService } from 'src/user';

import { CreateInvitationDto } from './dto/create-invitation.dto';
import { UpdateInvitationDto } from './dto/update-invitation.dto';
import {
  Invitation,
  InvitationSchema,
  InvitationStatus,
} from './entities/invitation.entity';
import { InvitationService } from './invitation.service';

const mockInvitation = (): CreateInvitationDto => ({
  virtualDeviceId: new ObjectId().toString(),
  createBy: new ObjectId().toString(),
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-invitation-service-test`;

describe('InvitationService', () => {
  let invitationService: InvitationService;
  let mongoConnection: Connection;
  let invitationModel: Model<Invitation>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    invitationModel = mongoConnection.model<Invitation>(
      Invitation.name,
      InvitationSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InvitationService,
        {
          provide: getModelToken(Invitation.name),
          useValue: invitationModel,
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

    invitationService = module.get<InvitationService>(InvitationService);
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
    expect(invitationModel).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createInvitation', () => {
    it('should create a invitation', async () => {
      const toBeCreated = mockInvitation();
      const invitation = await invitationService.create(toBeCreated);
      expect(invitation).toBeDefined();
      expect(invitation).toMatchObject(toBeCreated);
      expect(invitation.status).toBe(InvitationStatus.PENDING);
    });
  });

  describe('updateInvitation', () => {
    it('should update a invitation', async () => {
      const toBeCreated = mockInvitation();
      const invitation = await invitationService.create(toBeCreated);
      const updateDoc: UpdateInvitationDto = {
        virtualDeviceId: new ObjectId().toString(),
      };
      const updated = await invitationService.update(invitation.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe('listInvitation', () => {
    it('should list invitations', async () => {
      await invitationService.create(mockInvitation());
      await invitationService.create(mockInvitation());
      await invitationService.create(mockInvitation());
      const invitations = await invitationService.list({});
      expect(invitations).toBeDefined();
      expect(invitations).toHaveLength(3);
    });
  });

  describe('countInvitation', () => {
    it('should count invitations', async () => {
      await invitationService.create(mockInvitation());
      await invitationService.create(mockInvitation());
      await invitationService.create(mockInvitation());
      const count = await invitationService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getInvitation', () => {
    it('should get a invitation', async () => {
      const toBeCreated = mockInvitation();
      const invitation = await invitationService.create(toBeCreated);
      const found = await invitationService.get(invitation.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe('deleteInvitation', () => {
    it('should delete a invitation', async () => {
      const toBeCreated = mockInvitation();
      const invitation = await invitationService.create(toBeCreated);
      const deleted = await invitationService.delete(invitation.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });

  describe('operations', () => {
    it('should approve a invitation', async () => {
      const toBeCreated = mockInvitation();
      const invitation = await invitationService.create(toBeCreated);

      const accepted = await invitationService.accept(invitation.id);

      expect(accepted).toBeDefined();
      expect(accepted.status).toBe(InvitationStatus.ACCEPTED);
    });

    it('should reject a invitation', async () => {
      const toBeCreated = mockInvitation();
      const invitation = await invitationService.create(toBeCreated);
      const rejected = await invitationService.reject(invitation.id);

      expect(rejected).toBeDefined();
      expect(rejected.status).toBe(InvitationStatus.REJECTED);
    });
  });
});
