import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { Counter, CounterSchema, CounterService } from "src/counter";
import {
  Supplier,
  SupplierSchema,
} from "src/supplier/entities/supplier.entity";

import { CreateMaterialDto } from "./dto/create-material.dto";
import {
  Material,
  MaterialColor,
  MaterialSchema,
  MaterialTexture,
  MaterialType,
} from "./entities/material.entity";
import { MaterialService } from "./material.service";

const MockedMaterialType = MaterialType.PT_PRODUCT_WITH_PACKAGING;

const mockMaterial = (name: string): CreateMaterialDto => ({
  name,
  description: "Test Material Description",
  type: MockedMaterialType,
  picture: "https://picsum.photos/200",
  texture: MaterialTexture.AAA,
  color: MaterialColor.A,
  week: new Date(),
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-material-test`;

describe("MaterialService", () => {
  let materialService: MaterialService;
  let mongoConnection: Connection;
  let materialModel: Model<Material>;
  let counterModel: Model<Counter>;
  let supplierModel: Model<Supplier>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    materialModel = mongoConnection.model<Material>(
      Material.name,
      MaterialSchema,
    );
    counterModel = mongoConnection.model<Counter>(Counter.name, CounterSchema);
    supplierModel = mongoConnection.model<Supplier>(
      Supplier.name,
      SupplierSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MaterialService,
        {
          provide: getModelToken(Material.name),
          useValue: materialModel,
        },
        CounterService,
        {
          provide: getModelToken(Counter.name),
          useValue: counterModel,
        },
        {
          provide: getModelToken(Supplier.name),
          useValue: supplierModel,
        },
      ],
    }).compile();

    materialService = module.get<MaterialService>(MaterialService);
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

  it("should be defined", () => {
    expect(materialService).toBeDefined();
    expect(supplierModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createMaterial", () => {
    it("should create a material", async () => {
      const toBeCreated = mockMaterial("111");
      const material = await materialService.create(toBeCreated);
      expect(material).toBeDefined();
      expect(material).toMatchObject(toBeCreated);
    });
  });

  describe("updateMaterial", () => {
    it("should update a material", async () => {
      const toBeCreated = mockMaterial("111");
      const material = await materialService.create(toBeCreated);
      const updateDoc = { name: "updated name" };
      const updated = await materialService.update(material.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listMaterial", () => {
    it("should list materials", async () => {
      await materialService.create(mockMaterial("111"));
      await materialService.create(mockMaterial("222"));
      await materialService.create(mockMaterial("333"));
      const materials = await materialService.list({});
      expect(materials).toBeDefined();
      expect(materials).toHaveLength(3);
    });
  });

  describe("countMaterial", () => {
    it("should count materials", async () => {
      await materialService.create(mockMaterial("111"));
      await materialService.create(mockMaterial("222"));
      await materialService.create(mockMaterial("333"));
      const count = await materialService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("upsertMaterial", () => {
    it("should upsert a material", async () => {
      const toBeCreated = mockMaterial("111");
      const material1 = await materialService.create(toBeCreated);
      const material2 = await materialService.upsert({
        name: "updated name",
        code: material1.code,
      });
      expect(material1).toBeDefined();
      expect(material1.code).toBe(material2.code);
      expect(material1.id).toBe(material2.id);

      const material3 = await materialService.upsert({
        name: "updated name",
        code: `${MockedMaterialType}9999`,
      });
      expect(material3).toBeNull();
    });
  });

  describe("getMaterial", () => {
    it("should get a material", async () => {
      const toBeCreated = mockMaterial("111");
      const material = await materialService.create(toBeCreated);
      const found = await materialService.get(material.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe("deleteMaterial", () => {
    it("should delete a material", async () => {
      const toBeCreated = mockMaterial("111");
      const material = await materialService.create(toBeCreated);
      const deleted = await materialService.delete(material.id, {
        deleteAt: new Date(),
      });
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });

  describe("generateCode", () => {
    it("should generate a code", async () => {
      const code = await materialService.generateCode({
        type: MockedMaterialType,
      });
      expect(code).toBeDefined();
      expect(code.slice(0, 4)).toBe(MockedMaterialType);
      expect(code.slice(4, 8)).toBe("0001");
    });

    it("should generate the next incremental material code", async () => {
      const toBeCreated1 = mockMaterial("111");
      const material1 = await materialService.create(toBeCreated1);
      const code1 = material1.code;
      expect(code1).toBeDefined();
      const code2 = await materialService.generateCode({
        type: MockedMaterialType,
      });
      expect(code1.slice(0, 4)).toEqual(code2.slice(0, 4));
      expect(Number(code2.slice(4, 8))).toEqual(Number(code1.slice(4, 8)) + 1);
      const toBeCreated2 = mockMaterial("222");
      await materialService.create({
        ...toBeCreated2,
        code: code2,
      });
      const toBeCreated3 = mockMaterial("333");
      await materialService.create({
        ...toBeCreated3,
        code: "11010003",
      });

      const code4 = await materialService.generateCode({
        type: MockedMaterialType,
      });
      expect(Number(code4.slice(4, 8))).toBe(4);
    });

    it("should throw error of over limit", async () => {
      await counterModel.findOneAndUpdate(
        {
          name: `${Material.name}-type-${MockedMaterialType}`,
        },
        { count: 9999 },
        { new: true, upsert: true },
      );
      try {
        await materialService.generateCode({ type: MockedMaterialType });
      } catch (error: any) {
        expect(error.message).toBe(
          "All material codes for this type are occupied.",
        );
      }
    });
  });

  describe("addBomItem", () => {
    it("should add a bom item", async () => {
      const toBeCreated1 = mockMaterial("111");
      const toBeCreated2 = mockMaterial("222");
      const material1 = await materialService.create(toBeCreated1);
      const material2 = await materialService.create(toBeCreated2);
      const bomItem = await materialService.addBomItem(material1.id, {
        materialId: material2.id,
        quantity: 3,
      });
      expect(bomItem).toBeDefined();
      expect(bomItem.material.id).toBe(material2.id);
      expect(bomItem.quantity).toBe(3);
    });
  });

  describe("updateBomItem", () => {
    it("should update a bom item", async () => {
      const toBeCreated1 = mockMaterial("111");
      const toBeCreated2 = mockMaterial("222");
      const material1 = await materialService.create(toBeCreated1);
      const material2 = await materialService.create(toBeCreated2);
      const bomItem = await materialService.addBomItem(material1.id, {
        materialId: material2.id,
        quantity: 3,
      });
      const updated = await materialService.updateBomItem(
        material1.id,
        bomItem.material.id,
        {
          quantity: 5,
        },
      );
      expect(updated).toBeDefined();
      expect(updated.material.id).toBe(material2.id);
      expect(updated.quantity).toBe(5);
    });
  });

  describe("deleteBomItem", () => {
    it("should delete a bom item", async () => {
      const toBeCreated1 = mockMaterial("111");
      const toBeCreated2 = mockMaterial("222");
      const material1 = await materialService.create(toBeCreated1);
      const material2 = await materialService.create(toBeCreated2);
      const bomItem = await materialService.addBomItem(material1.id, {
        materialId: material2.id,
        quantity: 3,
      });
      const toBeDelete = await materialService.getBomItem(
        material1.id,
        bomItem.material.id,
      );
      await materialService.deleteBomItem(material1.id, bomItem.material.id);
      const deleted = await materialService.getBomItem(
        material1.id,
        bomItem.material.id,
      );
      expect(toBeDelete).toBeDefined();
      expect(deleted).toBeUndefined();
    });
  });

  describe("getBomItem", () => {
    it("should get a bom item", async () => {
      const toBeCreated1 = mockMaterial("111");
      const toBeCreated2 = mockMaterial("222");
      const material1 = await materialService.create(toBeCreated1);
      const material2 = await materialService.create(toBeCreated2);
      const bomItem = await materialService.addBomItem(material1.id, {
        materialId: material2.id,
        quantity: 3,
      });
      const found = await materialService.getBomItem(
        material1.id,
        bomItem.material.id,
      );
      expect(found).toBeDefined();
      expect(found.material.id).toBe(bomItem.material.id);
    });
  });

  describe("addResrouce", () => {
    it("should add a resource", async () => {
      const mDoc = mockMaterial("111");
      const material = await materialService.create(mDoc);
      const resource = await materialService.addResource(material.id, {
        name: "resource name",
        url: "https://www.google.com",
      });
      expect(resource).toBeDefined();
      expect(resource.updateAt).toBeDefined();
    });
  });

  describe("updateResource", () => {
    it("should update a resource", async () => {
      const mDoc = mockMaterial("111");
      const material = await materialService.create(mDoc);
      const resource = await materialService.addResource(material.id, {
        name: "resource name",
        url: "https://www.google.com",
      });
      const updated = await materialService.updateResource(
        material.id,
        resource.id,
        {
          name: "updated name",
        },
      );
      expect(updated.id).toBe(resource.id);
      expect(updated.name).toBe("updated name");
    });
  });

  describe("deleteResource", () => {
    it("should delete a resource", async () => {
      const mDoc = mockMaterial("111");
      const material = await materialService.create(mDoc);
      const resource = await materialService.addResource(material.id, {
        name: "resource name",
        url: "https://www.google.com",
      });
      await materialService.deleteResource(material.id, resource.id);
      const materialAfterDelete = await materialService.get(material.id);
      const found = materialAfterDelete.resources.find(
        (item) => item.id == resource.id,
      );
      expect(found).toBeUndefined();
    });
  });
});
