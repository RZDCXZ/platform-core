import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import { CreateProductDto } from "./dto/create-product.dto";
import { Product, ProductSchema } from "./entities/product.entity";
import { ProductService } from "./product.service";

const mockProduct = (code: string, sku?: string): CreateProductDto => ({
  name: "Test Product",
  spu: "Test Product SPU",
  sku: sku || "Test Product SKU",
  code,
  model: "Test Product Model",
  barcode: "Test Product Barcode",
  picture: "https://picsum.photos/200",
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-product-service-test`;

describe("ProductService", () => {
  let productService: ProductService;
  let mongoConnection: Connection;
  let productModel: Model<Product>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    productModel = mongoConnection.model<Product>(Product.name, ProductSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          provide: getModelToken(Product.name),
          useValue: productModel,
        },
      ],
    }).compile();

    productService = module.get<ProductService>(ProductService);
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
    expect(productService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createproduct", () => {
    it("should create a product", async () => {
      const toBeCreated = mockProduct("material-code");
      const product = await productService.create(toBeCreated);
      expect(product).toBeDefined();
      expect(product).toMatchObject(toBeCreated);
    });
  });

  describe("updateproduct", () => {
    it("should update a product", async () => {
      const toBeCreated = mockProduct("material-code");
      const product = await productService.create(toBeCreated);
      const updateDoc = { name: "updated name" };
      const updated = await productService.update(product.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listproduct", () => {
    it("should list products", async () => {
      await productService.create(mockProduct("material-code-1"));
      await productService.create(mockProduct("material-code-2"));
      await productService.create(mockProduct("material-code-3"));
      const products = await productService.list({});
      expect(products).toBeDefined();
      expect(products).toHaveLength(3);
    });
  });

  describe("countproduct", () => {
    it("should count products", async () => {
      await productService.create(mockProduct("material-code-1"));
      await productService.create(mockProduct("material-code-2"));
      await productService.create(mockProduct("material-code-3"));
      const count = await productService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });

    it("should count products by sku", async () => {
      await productService.create(mockProduct("material-code-1", "sku-1"));
      await productService.create(mockProduct("material-code-2", "sku-2"));
      await productService.create(mockProduct("material-code-3", "sku-3"));
      expect(await productService.count({ sku: ["sku-2", "sku-3"] })).toBe(2);
    });
  });

  describe("getproduct", () => {
    it("should get a product", async () => {
      const toBeCreated = mockProduct("material-code-1");
      const product = await productService.create(toBeCreated);
      const found = await productService.get(product.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe("deleteproduct", () => {
    it("should delete a product", async () => {
      const toBeCreated = mockProduct("material-code-1");
      const product = await productService.create(toBeCreated);
      const deleted = await productService.delete(product.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });

  describe("upsertproduct", () => {
    it("should upsert a product", async () => {
      const toBeCreated = mockProduct("material-code-1");
      const product1 = await productService.upsert(toBeCreated);
      const product2 = await productService.upsert({
        ...toBeCreated,
        name: "updated name",
      });
      expect(product1).toBeDefined();
      expect(product1.code).toBe(product2.code);
      expect(product1.id).toBe(product2.id);
    });
  });
});
