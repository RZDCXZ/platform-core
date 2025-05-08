import { Test, TestingModule } from "@nestjs/testing";

import { PlanChannel } from "src/plan";

import { Order, OrderStatus } from "./entities/order.entity";
import { OrderController } from "./order.controller";
import { OrderService } from "./order.service";

const mockOrder = (id: string): Order => ({
  id,
  uid: "xxxxx",
  plan: null,
  channel: PlanChannel.TEST,
  externalId: "000000",
  status: OrderStatus.CREATED,
  planId: "xxxx",
});

describe("OrderController", () => {
  let controller: OrderController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [
        {
          provide: OrderService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockOrder("order-id")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest.fn().mockResolvedValue(mockOrder("order-id")),
            get: jest.fn().mockResolvedValue(mockOrder("order-id")),
            update: jest.fn().mockResolvedValue(mockOrder("order-id")),
            upsert: jest.fn().mockResolvedValue(mockOrder("order-id")),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<OrderController>(OrderController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createOrder", () => {
    it("should create a order", async () => {
      const toBeCreated = mockOrder("order-id");
      const order = await controller.create({
        ...toBeCreated,
        planId: "xxxx",
      });
      expect(order).toBeDefined();
      expect(order).toMatchObject(toBeCreated);
    });
  });

  describe("listOrders", () => {
    it("should list order", async () => {
      const orders = await controller.list({} as any, response);
      expect(orders).toBeDefined();
      expect(orders).toHaveLength(1);
    });
  });

  describe("updateOrder", () => {
    it("should update a order", async () => {
      const toBeUpdated = mockOrder("order-id");
      const updated = await controller.update("order-id", toBeUpdated);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deleteOrder", () => {
    it("should delete a order", async () => {
      const deleted = await controller.delete("order-id");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getOrder", () => {
    it("should get a order", async () => {
      const Order = await controller.get("order-id");
      expect(Order).toBeDefined();
      expect(Order).toMatchObject(mockOrder("order-id"));
    });
  });
});
