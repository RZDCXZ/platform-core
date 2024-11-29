import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import { Plan, PlanSchema, PlanService } from 'src/plan';
import { UserService } from 'src/user';

import { DiscountOrderTicketService } from './discount-order-ticket.service';
import { CreateDiscountOrderTicketDto } from './dto/create-discount-order-ticket.dto';
import { UpdateDiscountOrderTicketDto } from './dto/update-discount-order-ticket.dto';
import {
  DiscountOrderTicket,
  DiscountOrderTicketSchema,
  DOTOperationAction,
  DOTStatus,
} from './entities/discount-order-ticket.entity';

const mockDiscountOrderTicket = (): CreateDiscountOrderTicketDto => ({
  customerId: new ObjectId().toString(),
  customerName: 'customerName',
  deviceSn: 'deviceSn',
  planId: new ObjectId().toString(),
  note: 'note',
  images: ['images'],
});

const createtor = new ObjectId().toString();

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-discount-order-ticket-test`;

describe('DiscountOrderTicketService', () => {
  let dotService: DiscountOrderTicketService;
  let planService: PlanService;
  let mongoConnection: Connection;
  let dotModel: Model<DiscountOrderTicket>;
  let planModel: Model<Plan>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    dotModel = mongoConnection.model<DiscountOrderTicket>(
      DiscountOrderTicket.name,
      DiscountOrderTicketSchema,
    );
    planModel = mongoConnection.model<Plan>(Plan.name, PlanSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DiscountOrderTicketService,
        {
          provide: getModelToken(DiscountOrderTicket.name),
          useValue: dotModel,
        },
        PlanService,
        {
          provide: getModelToken(Plan.name),
          useValue: planModel,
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

    dotService = module.get<DiscountOrderTicketService>(
      DiscountOrderTicketService,
    );
    planService = module.get<PlanService>(PlanService);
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
    expect(dotModel).toBeDefined();
    expect(dotService).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createDiscountOrderTicket', () => {
    it('should create a DiscountOrderTicket', async () => {
      const toBeCreated = mockDiscountOrderTicket();
      const discountOrderTicket = await dotService.create(
        toBeCreated,
        createtor,
      );

      expect(discountOrderTicket).toBeDefined();

      const { planId, ...rest } = toBeCreated;

      expect(discountOrderTicket).toMatchObject({
        ...rest,
        plan: await planService.get(planId),
      });

      expect(discountOrderTicket.operations.length).toBe(1);
      expect(discountOrderTicket.operations[0].operatorId).toBe(createtor);
      expect(discountOrderTicket.operations[0].action).toBe(
        DOTOperationAction.SUBMIT,
      );
    });
  });

  describe('updateDiscountOrderTicket', () => {
    it('should update a DiscountOrderTicket', async () => {
      const toBeCreated = mockDiscountOrderTicket();
      const discountOrderTicket = await dotService.create(
        toBeCreated,
        createtor,
      );
      const updateDoc: UpdateDiscountOrderTicketDto = { note: 'new note' };
      const updated = await dotService.update(
        discountOrderTicket.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      const { planId, ...rest } = toBeCreated;

      expect(updated).toMatchObject({
        ...rest,
        plan: await planService.get(planId),
        ...updateDoc,
      });
    });
  });

  describe('listDiscountOrderTicket', () => {
    it('should list DiscountOrderTickets', async () => {
      await dotService.create(mockDiscountOrderTicket(), createtor);
      await dotService.create(mockDiscountOrderTicket(), createtor);
      await dotService.create(mockDiscountOrderTicket(), createtor);
      const DiscountOrderTickets = await dotService.list({});
      expect(DiscountOrderTickets).toBeDefined();
      expect(DiscountOrderTickets).toHaveLength(3);
    });
  });

  describe('countDiscountOrderTicket', () => {
    it('should count DiscountOrderTickets', async () => {
      await dotService.create(mockDiscountOrderTicket(), createtor);
      await dotService.create(mockDiscountOrderTicket(), createtor);
      await dotService.create(mockDiscountOrderTicket(), createtor);
      const count = await dotService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getDiscountOrderTicket', () => {
    it('should get a DiscountOrderTicket', async () => {
      const toBeCreated = mockDiscountOrderTicket();
      const discountOrderTicket = await dotService.create(
        toBeCreated,
        createtor,
      );
      const found = await dotService.get(discountOrderTicket.id);
      expect(found).toBeDefined();

      const { planId, ...rest } = toBeCreated;

      expect(found).toMatchObject({
        ...rest,
        plan: await planService.get(planId),
      });
    });
  });

  describe('deleteDiscountOrderTicket', () => {
    it('should delete a DiscountOrderTicket', async () => {
      const toBeCreated = mockDiscountOrderTicket();
      const discountOrderTicket = await dotService.create(
        toBeCreated,
        createtor,
      );
      const deleted = await dotService.delete(discountOrderTicket.id);
      expect(deleted).toBeDefined();

      const { planId, ...rest } = toBeCreated;

      expect(deleted).toMatchObject({
        ...rest,
        plan: await planService.get(planId),
      });
    });
  });

  describe('operations', () => {
    it('should approve a DiscountOrderTicket', async () => {
      const toBeCreated = mockDiscountOrderTicket();
      const discountOrderTicket = await dotService.create(
        toBeCreated,
        createtor,
      );
      const operatorId = new ObjectId().toString();
      const approved = await dotService.approve(
        discountOrderTicket.id,
        operatorId,
        {
          note: 'approved-note',
        },
      );

      expect(approved).toBeDefined();
      expect(approved.status).toBe(DOTStatus.APPROVED);
      expect(approved.operations.length).toBe(2);
      expect(approved.operations[1].operatorId).toBe(operatorId);
      expect(approved.operations[1].note).toBe('approved-note');
    });

    it('should reject a DiscountOrderTicket', async () => {
      const toBeCreated = mockDiscountOrderTicket();
      const discountOrderTicket = await dotService.create(
        toBeCreated,
        createtor,
      );
      const operatorId = new ObjectId().toString();
      const rejected = await dotService.reject(
        discountOrderTicket.id,
        operatorId,
        {
          note: 'rejected-note',
        },
      );

      expect(rejected).toBeDefined();
      expect(rejected.status).toBe(DOTStatus.REJECTED);
      expect(rejected.operations.length).toBe(2);
      expect(rejected.operations[1].operatorId).toBe(operatorId);
      expect(rejected.operations[1].note).toBe('rejected-note');
    });

    it('should reopen a DiscountOrderTicket', async () => {
      const toBeCreated = mockDiscountOrderTicket();
      const discountOrderTicket = await dotService.create(
        toBeCreated,
        createtor,
      );
      const operatorId = new ObjectId().toString();
      const reopened = await dotService.reopen(
        discountOrderTicket.id,
        operatorId,
        {
          note: 'reopened-note',
        },
      );

      expect(reopened).toBeDefined();
      expect(reopened.status).toBe(DOTStatus.PENDING);
      expect(reopened.operations.length).toBe(2);
      expect(reopened.operations[1].operatorId).toBe(operatorId);
      expect(reopened.operations[1].note).toBe('reopened-note');
    });
  });
});
