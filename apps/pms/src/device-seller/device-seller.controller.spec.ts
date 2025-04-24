import { Test, TestingModule } from "@nestjs/testing";

import { DeviceSellerController } from "./device-seller.controller";
import { DeviceSellerService } from "./device-seller.service";
import { DeviceSeller } from "./entities/device-seller.entity";

const mockDeviceSeller = (id: string): DeviceSeller => ({
  id,
  sellerName: "Test device seller",
  sellerNo: 1,
});

describe("DeviceSellerController", () => {
  let controller: DeviceSellerController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeviceSellerController],
      providers: [
        {
          provide: DeviceSellerService,
          useValue: {
            list: jest
              .fn()
              .mockResolvedValue([mockDeviceSeller("device-seller-id")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest
              .fn()
              .mockResolvedValue(mockDeviceSeller("device-seller-id")),
            get: jest
              .fn()
              .mockResolvedValue(mockDeviceSeller("device-seller-id")),
            update: jest
              .fn()
              .mockResolvedValue(mockDeviceSeller("device-seller-id")),
            upsert: jest
              .fn()
              .mockResolvedValue(mockDeviceSeller("device-seller-id")),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<DeviceSellerController>(DeviceSellerController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createDeviceSeller", () => {
    it("should create a device seller", async () => {
      const toBeCreated = mockDeviceSeller("device-seller-id");
      const deviceSeller = await controller.create(toBeCreated);
      expect(deviceSeller).toBeDefined();
      expect(deviceSeller).toMatchObject(toBeCreated);
    });
  });

  describe("listDeviceSeller", () => {
    it("should list device seller", async () => {
      const deviceSellers = await controller.list({} as any, response);
      expect(deviceSellers).toBeDefined();
      expect(deviceSellers).toHaveLength(1);
    });
  });

  describe("updateDeviceSeller", () => {
    it("should update a device seller", async () => {
      const toBeUpdated = mockDeviceSeller("device-seller-id");
      const updated = await controller.update("device-seller-id", toBeUpdated);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deleteDeviceSeller", () => {
    it("should delete a device seller", async () => {
      const deleted = await controller.delete("device-seller-id");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getDeviceSeller", () => {
    it("should get a device seller", async () => {
      const deviceSeller = await controller.get("device-seller-id");
      expect(deviceSeller).toBeDefined();
      expect(deviceSeller).toMatchObject(mockDeviceSeller("device-seller-id"));
    });
  });
});
