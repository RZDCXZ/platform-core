import { Test, TestingModule } from '@nestjs/testing';

import { Product } from './entities/product.entity';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

const mockProduct = (code: string): Product => ({
  id: code,
  name: 'Test Product',
  spu: 'Test Product SPU',
  sku: 'Test Product SKU',
  code,
  model: 'Test Product Model',
  barcode: 'Test Product Barcode',
  picture: 'https://picsum.photos/200',
});

describe('productController', () => {
  let controller: ProductController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductController],
      providers: [
        {
          provide: ProductService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockProduct('product-id')]),
            count: jest.fn().mockResolvedValue(1),
            create: jest.fn().mockResolvedValue(mockProduct('product-id')),
            get: jest.fn().mockResolvedValue(mockProduct('product-id')),
            update: jest.fn().mockResolvedValue(mockProduct('product-id')),
            upsert: jest.fn().mockResolvedValue(mockProduct('product-id')),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = { set: jest.fn(() => ({ json: jest.fn() })) };
    controller = module.get<ProductController>(ProductController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createproduct', () => {
    it('should create a product', async () => {
      const toBeCreated = mockProduct('product-id');
      const product = await controller.create(toBeCreated);
      expect(product).toBeDefined();
      expect(product).toMatchObject(toBeCreated);
    });
  });

  describe('listproduct', () => {
    it('should list products', async () => {
      const products = await controller.list({} as any, response);
      expect(products).toBeDefined();
      expect(products).toHaveLength(1);
    });
  });

  describe('updateproduct', () => {
    it('should update a product', async () => {
      const toBeUpdated = mockProduct('product-id');
      const updated = await controller.update('product-id', toBeUpdated);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe('deleteproduct', () => {
    it('should delete a product', async () => {
      const deleted = await controller.delete('product-id');
      expect(deleted).toBeUndefined();
    });
  });

  describe('getproduct', () => {
    it('should get a product', async () => {
      const product = await controller.get('product-id');
      expect(product).toBeDefined();
      expect(product).toMatchObject(mockProduct('product-id'));
    });
  });
});
