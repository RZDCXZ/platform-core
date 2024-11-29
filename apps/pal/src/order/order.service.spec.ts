import { EventEmitter2 } from '@nestjs/event-emitter';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import { Plan, PlanChannel, PlanSchema, PlanService } from 'src/plan';
import { UserService } from 'src/user';

import { CreateOrderDto } from './dto/create-order.dto';
import { Order, OrderSchema } from './entities/order.entity';
import { OrderService } from './order.service';

const mockOrder = (): CreateOrderDto => ({
  uid: new ObjectId().toString(),
  planId: new ObjectId().toString(),
  channel: PlanChannel.TEST,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-order-service-test`;

describe('OrderService', () => {
  let orderService: OrderService;
  let planService: PlanService;
  let mongoConnection: Connection;
  let orderModel: Model<Order>;
  let planModel: Model<Plan>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    orderModel = mongoConnection.model<Order>(Order.name, OrderSchema);

    // 因为有 populate 所以需要在此处也声明 schema 供 mongodb-memory-server 使用
    planModel = mongoConnection.model<Plan>(Plan.name, PlanSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        {
          provide: getModelToken(Order.name),
          useValue: orderModel,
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
        EventEmitter2,
      ],
    }).compile();

    orderService = module.get<OrderService>(OrderService);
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
    expect(orderService).toBeDefined();
    expect(planService).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createOrder', () => {
    it('should create a order', async () => {
      const toBeCreated = mockOrder();
      const order = await orderService.create(toBeCreated);
      expect(order).toBeDefined();
      const { planId, ...rest } = toBeCreated;
      expect(order).toMatchObject({
        ...rest,
        plan: await planService.get(planId),
      });
    });
  });

  describe('updateOrder', () => {
    it('should update a order', async () => {
      const toBeCreated = mockOrder();
      const order = await orderService.create(toBeCreated);
      const updateDoc = { planId: new ObjectId().toString() };
      const updated = await orderService.update(order.id, updateDoc);
      expect(updated).toBeDefined();
      const { planId, ...rest } = updateDoc;
      expect(order).toMatchObject({
        ...rest,
        plan: await planService.get(planId),
      });
    });
  });

  describe('listOrder', () => {
    it('should list order', async () => {
      await orderService.create(mockOrder());
      await orderService.create(mockOrder());
      await orderService.create(mockOrder());
      const orders = await orderService.list({});
      expect(orders).toBeDefined();
      expect(orders).toHaveLength(3);
    });
  });

  describe('countOrder', () => {
    it('should count order', async () => {
      await orderService.create(mockOrder());
      await orderService.create(mockOrder());
      await orderService.create(mockOrder());
      const count = await orderService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getOrder', () => {
    it('should get a order', async () => {
      const toBeCreated = mockOrder();
      const order = await orderService.create(toBeCreated);
      const found = await orderService.get(order.id);
      expect(found).toBeDefined();
      const { planId, ...rest } = toBeCreated;
      expect(order).toMatchObject({
        ...rest,
        plan: await planService.get(planId),
      });
    });
  });

  describe('deleteOrder', () => {
    it('should delete a order', async () => {
      const toBeCreated = mockOrder();
      const order = await orderService.create(toBeCreated);
      const deleted = await orderService.delete(order.id);
      expect(deleted).toBeDefined();
      const { planId, ...rest } = toBeCreated;
      expect(order).toMatchObject({
        ...rest,
        plan: await planService.get(planId),
      });
    });
  });
});
