import { Test, TestingModule } from "@nestjs/testing";

import { DeviceMfrController } from "./device-mfr.controller";
import { DeviceMfrService } from "./device-mfr.service";
import { DeviceMfr } from "./entities/device-mfr.entity";

const mockDeviceMfr = (id: string): DeviceMfr => ({
  id,
  mfrName: "Test device manufacture",
  mfrNo: 1,
});

describe("DeviceMfrController", () => {
  let controller: DeviceMfrController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeviceMfrController],
      providers: [
        {
          provide: DeviceMfrService,
          useValue: {
            list: jest
              .fn()
              .mockResolvedValue([mockDeviceMfr("device-manufacture-id")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest
              .fn()
              .mockResolvedValue(mockDeviceMfr("device-manufacture-id")),
            get: jest
              .fn()
              .mockResolvedValue(mockDeviceMfr("device-manufacture-id")),
            update: jest
              .fn()
              .mockResolvedValue(mockDeviceMfr("device-manufacture-id")),
            upsert: jest
              .fn()
              .mockResolvedValue(mockDeviceMfr("device-manufacture-id")),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<DeviceMfrController>(DeviceMfrController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createDeviceMfr", () => {
    it("should create a device manufacture", async () => {
      const toBeCreated = mockDeviceMfr("device-manufacture-id");
      const deviceMfr = await controller.create(toBeCreated);
      expect(deviceMfr).toBeDefined();
      expect(deviceMfr).toMatchObject(toBeCreated);
    });
  });

  describe("listDeviceMfr", () => {
    it("should list device manufacture", async () => {
      const deviceMfrs = await controller.list({} as any, response);
      expect(deviceMfrs).toBeDefined();
      expect(deviceMfrs).toHaveLength(1);
    });
  });

  describe("updateDeviceMfr", () => {
    it("should update a device manufacture", async () => {
      const toBeUpdated = mockDeviceMfr("device-manufacture-id");
      const updated = await controller.update(
        "device-manufacture-id",
        toBeUpdated,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deleteDeviceMfr", () => {
    it("should delete a device manufacture", async () => {
      const deleted = await controller.delete("device-manufacture-id");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getDeviceMfr", () => {
    it("should get a device manufacture", async () => {
      const deviceMfr = await controller.get("device-manufacture-id");
      expect(deviceMfr).toBeDefined();
      expect(deviceMfr).toMatchObject(mockDeviceMfr("device-manufacture-id"));
    });
  });
});
