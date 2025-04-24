import { Test, TestingModule } from "@nestjs/testing";

import { Reseller } from "./entities/reseller.entity";
import { ResellerController } from "./reseller.controller";
import { ResellerService } from "./reseller.service";

const mockReseller = (id: string): Reseller => ({
  id,
  name: "Test reseller name",
  description: "Test reseller description",
  bu: "xxxx",
});

describe("ResellerController", () => {
  let controller: ResellerController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ResellerController],
      providers: [
        {
          provide: ResellerService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockReseller("reseller-id")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest.fn().mockResolvedValue(mockReseller("reseller-id")),
            get: jest.fn().mockResolvedValue(mockReseller("reseller-id")),
            update: jest.fn().mockResolvedValue(mockReseller("reseller-id")),
            upsert: jest.fn().mockResolvedValue(mockReseller("reseller-id")),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<ResellerController>(ResellerController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createReseller", () => {
    it("should create a reseller", async () => {
      const toBeCreated = mockReseller("reseller-id");
      const reseller = await controller.create(toBeCreated);
      expect(reseller).toBeDefined();
      expect(reseller).toMatchObject(toBeCreated);
    });
  });

  describe("listReseller", () => {
    it("should list reseller", async () => {
      const resellers = await controller.list({} as any, response);
      expect(resellers).toBeDefined();
      expect(resellers).toHaveLength(1);
    });
  });

  describe("updateReseller", () => {
    it("should update a seller", async () => {
      const toBeUpdated = mockReseller("reseller-id");
      const updated = await controller.update("reseller-id", toBeUpdated);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("upsertReseller", () => {
    it("should upsert a seller", async () => {
      const toBeUpserted = mockReseller("reseller-id");
      const upserted = await controller.upsert(toBeUpserted);
      expect(upserted).toBeDefined();
      expect(upserted).toMatchObject(toBeUpserted);
    });
  });

  describe("deleteReseller", () => {
    it("should delete a seller", async () => {
      const deleted = await controller.delete("reseller-id");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getReseller", () => {
    it("should get a seller", async () => {
      const reseller = await controller.get("reseller-id");
      expect(reseller).toBeDefined();
      expect(reseller).toMatchObject(mockReseller("reseller-id"));
    });
  });
});
