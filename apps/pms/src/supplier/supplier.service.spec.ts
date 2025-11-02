import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { Material, MaterialSchema } from "src/material";

import { CreateSupplierDto } from "./dto/create-supplier.dto";
import { Supplier, SupplierSchema } from "./entities/supplier.entity";
import { SupplierService } from "./supplier.service";

const mockSupplier = (name: string): CreateSupplierDto => ({
  name,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-supplier-test`;

describe("SupplierService", () => {
  let supplierService: SupplierService;
  let mongoConnection: Connection;
  let supplierModel: Model<Supplier>;
  let materialModel: Model<Material>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    await mongoConnection.db.dropDatabase();
    supplierModel = mongoConnection.model<Supplier>(
      Supplier.name,
      SupplierSchema,
    );
    materialModel = mongoConnection.model<Material>(
      Material.name,
      MaterialSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SupplierService,
        {
          provide: getModelToken(Supplier.name),
          useValue: supplierModel,
        },
        {
          provide: getModelToken(Material.name),
          useValue: materialModel,
        },
      ],
    }).compile();

    supplierService = module.get<SupplierService>(SupplierService);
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
    expect(supplierService).toBeDefined();
    expect(materialModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createSupplier", () => {
    it("should create a supplier", async () => {
      const toBeCreated = mockSupplier("supplier-name-1");
      const supplier = await supplierService.create(toBeCreated);
      expect(supplier).toBeDefined();
      expect(supplier).toMatchObject(toBeCreated);
    });

    it("should not create a supplier with duplicate name", async () => {
      await supplierService.create({
        name: "name1",
      });

      try {
        await supplierService.create({
          name: "name1",
        });
      } catch (e) {
        // code 11000对应DuplicateKey异常
        expect(e).toMatchObject({ code: 11000 });
      }
    });
  });

  describe("updateSupplier", () => {
    it("should update a supplier", async () => {
      const toBeCreated = mockSupplier("supplier-name-1");
      const supplier = await supplierService.create(toBeCreated);
      const updateDoc = { name: "supplier-name-changed" };
      const updated = await supplierService.update(supplier.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listSupplier", () => {
    it("should list supplier", async () => {
      await supplierService.create(mockSupplier("supplier-name-1"));
      await supplierService.create(mockSupplier("supplier-name-2"));
      await supplierService.create(mockSupplier("supplier-name-3"));
      const suppliers = await supplierService.list({});
      expect(suppliers).toBeDefined();
      expect(suppliers).toHaveLength(3);
    });
  });

  describe("countSupplier", () => {
    it("should count supplier", async () => {
      await supplierService.create(mockSupplier("supplier-name-1"));
      await supplierService.create(mockSupplier("supplier-name-2"));
      await supplierService.create(mockSupplier("supplier-name-3"));
      const count = await supplierService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getSupplier", () => {
    it("should get a supplier", async () => {
      const toBeCreated = mockSupplier("supplier-name-1");
      const supplier = await supplierService.create(toBeCreated);
      const found = await supplierService.get(supplier.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe("deleteSupplier", () => {
    it("should delete a supplier", async () => {
      const toBeCreated = mockSupplier("supplier-name-1");
      const supplier = await supplierService.create(toBeCreated);
      const deleted = await supplierService.delete(supplier.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});
