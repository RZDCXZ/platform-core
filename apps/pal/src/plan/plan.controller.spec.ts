import { Test, TestingModule } from "@nestjs/testing";

import {
  Plan,
  PlanChannel,
  PlanPeriod,
  PlanType,
} from "./entities/plan.entity";
import { PlanController } from "./plan.controller";
import { PlanService } from "./plan.service";

const mockPlan = (id: string): Plan => ({
  id: id,
  name: "test plan name",
  channels: [PlanChannel.TEST],
  channelItems: [
    {
      channel: PlanChannel.TEST,
      config: "sss",
    },
  ],
  type: PlanType.ONE_TIME,
  period: PlanPeriod.MONTH,
  originalPrice: "20",
  discountPrice: "18.9",
  firsttimePrice: "10.9",
  enableFirsttimePrice: true,
});

describe("PlanController", () => {
  let controller: PlanController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlanController],
      providers: [
        {
          provide: PlanService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockPlan("plan-id")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest.fn().mockResolvedValue(mockPlan("plan-id")),
            get: jest.fn().mockResolvedValue(mockPlan("plan-id")),
            update: jest.fn().mockResolvedValue(mockPlan("plan-id")),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<PlanController>(PlanController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createPlan", () => {
    it("should create a Plan", async () => {
      const toBeCreated = mockPlan("plan-id");
      const plan = await controller.create(toBeCreated);
      expect(plan).toBeDefined();
      expect(plan).toMatchObject(toBeCreated);
    });
  });

  describe("listPlan", () => {
    it("should list plans", async () => {
      const plans = await controller.list({} as any, response);
      expect(plans).toBeDefined();
      expect(plans).toHaveLength(1);
    });
  });

  describe("updatePlan", () => {
    it("should update a plan", async () => {
      const toBeUpdated = mockPlan("plan-id");
      const updated = await controller.update("plan-id", toBeUpdated);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deletePlan", () => {
    it("should delete a plan", async () => {
      const deleted = await controller.delete("plan-id");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getPlan", () => {
    it("should get a plan", async () => {
      const plan = await controller.get("plan-id");
      expect(plan).toBeDefined();
      expect(plan).toMatchObject(mockPlan("plan-id"));
    });
  });
});
