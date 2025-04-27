import { Test, TestingModule } from "@nestjs/testing";

import { BomItem } from "./entities/bom-item.entity";
import {
  Material,
  MaterialColor,
  MaterialTexture,
  MaterialType,
} from "./entities/material.entity";
import { MaterialResource } from "./entities/resource.entity";
import { MaterialController } from "./material.controller";
import { MaterialService } from "./material.service";

const mockMaterial = (id: string): Material => ({
  id,
  code: "xxxxx",
  name: "Test Material",
  description: "Test Material Description",
  type: MaterialType.AA,
  picture: "https://picsum.photos/200",
  bom: [],
  resources: [],
  texture: MaterialTexture.AAA,
  color: MaterialColor.A,
  week: 0,
});

const mockBomItem = (): BomItem => ({
  material: mockMaterial("yyy"),
  quantity: 1,
});

const createBomItemDoc = {
  materialId: "yyy",
  quantity: 1,
};

const mockResource = (): MaterialResource => ({
  id: "zzz",
  name: "Test Resource",
  url: "https://picsum.photos/200",
});

describe("MaterialController", () => {
  let controller: MaterialController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MaterialController],
      providers: [
        {
          provide: MaterialService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockMaterial("xxx")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest.fn().mockResolvedValue(mockMaterial("xxx")),
            get: jest.fn().mockResolvedValue(mockMaterial("xxx")),
            update: jest.fn().mockResolvedValue(mockMaterial("xxx")),
            upsert: jest.fn().mockResolvedValue(mockMaterial("xxx")),
            delete: jest.fn().mockResolvedValue(undefined),
            listBomItem: jest.fn().mockResolvedValue([mockBomItem()]),
            addBomItem: jest.fn().mockResolvedValue(mockBomItem()),
            updateBomItem: jest.fn().mockResolvedValue(mockBomItem()),
            deleteBomItem: jest.fn().mockResolvedValue(undefined),
            addResource: jest.fn().mockResolvedValue(mockResource()),
            updateResource: jest.fn().mockResolvedValue(mockResource()),
            deleteResource: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<MaterialController>(MaterialController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createMaterial", () => {
    it("should create a material", async () => {
      const toBeCreated = mockMaterial("xxx");
      const material = await controller.create(toBeCreated);
      expect(material).toBeDefined();
      expect(material).toMatchObject(toBeCreated);
    });
  });

  describe("listMaterial", () => {
    it("should list materials", async () => {
      const materials = await controller.list({} as any, response);
      expect(materials).toBeDefined();
      expect(materials).toHaveLength(1);
    });
  });

  describe("updateMaterial", () => {
    it("should update a material", async () => {
      const toBeUpdated = mockMaterial("xxx");
      const updated = await controller.update("xxx", toBeUpdated);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deleteMaterial", () => {
    it("should delete a material", async () => {
      const deleted = await controller.delete("xxx");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getMaterial", () => {
    it("should get a material", async () => {
      const material = await controller.get("xxx");
      expect(material).toBeDefined();
      expect(material).toMatchObject(mockMaterial("xxx"));
    });
  });

  describe("addBomItem", () => {
    it("should add a bom item", async () => {
      const bomItem = await controller.addBomItem("xxx", createBomItemDoc);
      expect(bomItem).toBeDefined();
      expect(bomItem).toMatchObject(mockBomItem());
    });
  });

  describe("updateBomItem", () => {
    it("should update a bom item", async () => {
      const bomItem = await controller.updateBomItem(
        "xxx",
        "yyy",
        createBomItemDoc,
      );
      expect(bomItem).toBeDefined();
      expect(bomItem).toMatchObject(mockBomItem());
    });
  });

  describe("deleteBomItem", () => {
    it("should delete a bom item", async () => {
      const deleted = await controller.deleteBomItem("xxx", "yyy");
      expect(deleted).toBeUndefined();
    });
  });

  describe("addResource", () => {
    it("should add a resource", async () => {
      const resource = await controller.addResource("xxx", mockResource());
      expect(resource).toBeDefined();
      expect(resource).toMatchObject(mockResource());
    });
  });

  describe("updateResource", () => {
    it("should update a resource", async () => {
      const resource = await controller.updateResource(
        "xxx",
        "zzz",
        mockResource(),
      );
      expect(resource).toBeDefined();
      expect(resource).toMatchObject(mockResource());
    });
  });

  describe("deleteResource", () => {
    it("should delete a resource", async () => {
      const deleted = await controller.deleteResource("xxx", "zzz");
      expect(deleted).toBeUndefined();
    });
  });
});
