import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";

import { PlanChannel } from "src/plan";

import {
  Subscription,
  SubscriptionStatus,
} from "./entities/subscription.entity";
import { SubscriptionController } from "./subscription.controller";
import { SubscriptionService } from "./subscription.service";

const mockSubscription = (id: string): Subscription => ({
  id,
  uid: "xxxxx",
  plan: null,
  nextRenewAt: dayjs("2023-04-23 12:00:34").add(1, "month").toDate(),
  status: SubscriptionStatus.CREATED,
  channel: PlanChannel.TEST,
});

describe("SubscriptionController", () => {
  let controller: SubscriptionController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubscriptionController],
      providers: [
        {
          provide: SubscriptionService,
          useValue: {
            list: jest
              .fn()
              .mockResolvedValue([mockSubscription("subscription-id")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest
              .fn()
              .mockResolvedValue(mockSubscription("subscription-id")),
            get: jest
              .fn()
              .mockResolvedValue(mockSubscription("subscription-id")),
            update: jest
              .fn()
              .mockResolvedValue(mockSubscription("subscription-id")),
            upsert: jest
              .fn()
              .mockResolvedValue(mockSubscription("subscription-id")),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<SubscriptionController>(SubscriptionController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createSubscription", () => {
    it("should create a subscription", async () => {
      const toBeCreated = mockSubscription("subscription-id");
      const subscription = await controller.create({
        ...toBeCreated,
        planId: "xxxx",
      });
      expect(subscription).toBeDefined();
      expect(subscription).toMatchObject(toBeCreated);
    });
  });

  describe("listSubscriptions", () => {
    it("should list subscription", async () => {
      const subscriptions = await controller.list({} as any, response);
      expect(subscriptions).toBeDefined();
      expect(subscriptions).toHaveLength(1);
    });
  });

  describe("updateSubscription", () => {
    it("should update a subscription", async () => {
      const toBeUpdated = mockSubscription("subscription-id");
      const updated = await controller.update("subscription-id", toBeUpdated);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deleteSubscription", () => {
    it("should delete a subscription", async () => {
      const deleted = await controller.delete("subscription-id");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getSubscription", () => {
    it("should get a subscription", async () => {
      const subscription = await controller.get("subscription-id");
      expect(subscription).toBeDefined();
      expect(subscription).toMatchObject(mockSubscription("subscription-id"));
    });
  });
});
