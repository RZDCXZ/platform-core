import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { errCodes } from "src/common";

import { CountProductDto } from "./dto/count-product.dto";
import { CreateProductDto } from "./dto/create-product.dto";
import { ListProductQuery } from "./dto/list-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { ProductCountResult } from "./entities/product-count.result.entity";
import { Product } from "./entities/product.entity";
import { ProductService } from "./product.service";

@ApiTags("product")
@ApiBearerAuth()
@Controller("products")
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  /**
   * Create Product
   */
  @ApiOperation({ operationId: "createProduct" })
  @ApiCreatedResponse({
    description: "The Product has been successfully created.",
    type: Product,
  })
  @Post()
  create(@Body() createDto: CreateProductDto) {
    return this.productService.create(createDto);
  }

  /**
   * List Product
   */
  @ApiOperation({ operationId: "listProducts" })
  @ApiOkResponse({
    description: "A paged array of Product.",
    type: [Product],
  })
  @Get()
  async list(@Query() query: ListProductQuery, @Res() res: Response) {
    const data = await this.productService.list(query);

    if (query._count) {
      const count = await this.productService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * count product
   */
  @ApiOperation({ operationId: "countProduct" })
  @ApiOkResponse({
    description: "The total number of product",
    type: ProductCountResult,
  })
  @Get("@count")
  async countProduct(@Query() query: CountProductDto) {
    const count = await this.productService.count(query);
    return { count };
  }

  /**
   * Find Product by id
   */
  @ApiOperation({ operationId: "getProduct" })
  @ApiOkResponse({
    description: "The Product with expected id.",
    type: Product,
  })
  @Get(":productId")
  async get(@Param("productId") productId: string) {
    const product = await this.productService.get(productId);
    if (!product)
      throw new NotFoundException({
        code: errCodes.PRODUCT_NOT_FOUND,
        message: `Product ${productId} not found.`,
        details: [
          {
            message: `Product ${productId} not found.`,
            field: "productId",
          },
        ],
      });
    return product;
  }

  /**
   * Update Product
   */
  @ApiOperation({ operationId: "updateProduct" })
  @ApiOkResponse({
    description: "The Product updated.",
    type: Product,
  })
  @Patch(":productId")
  async update(
    @Param("productId") productId: string,
    @Body() updateDto: UpdateProductDto,
  ) {
    const product = await this.productService.update(productId, updateDto);
    if (!product)
      throw new NotFoundException({
        code: errCodes.PRODUCT_NOT_FOUND,
        message: `Product ${productId} not found.`,
        details: [
          {
            message: `Product ${productId} not found.`,
            field: "productId",
          },
        ],
      });
    return product;
  }

  /**
   * Delete Product
   */
  @ApiOperation({ operationId: "deleteProduct" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":productId")
  async delete(@Param("productId") productId: string) {
    await this.productService.delete(productId);
  }
}
