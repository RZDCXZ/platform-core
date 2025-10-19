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

import { CreateSupplierDto } from "./dto/create-supplier.dto";
import { ListSupplierQuery } from "./dto/list-supplier.dto";
import { UpdateSupplierDto } from "./dto/update-supplier.dto";
import { Supplier } from "./entities/supplier.entity";
import { SupplierService } from "./supplier.service";

@ApiTags("suppliers")
@ApiBearerAuth()
@Controller("suppliers")
export class SupplierController {
  constructor(private readonly supplierService: SupplierService) {}

  /**
   * Create supplier
   */
  @ApiOperation({ operationId: "createSupplier" })
  @ApiCreatedResponse({
    description: "The supplier has been successfully created.",
    type: Supplier,
  })
  @Post()
  create(@Body() createDto: CreateSupplierDto) {
    return this.supplierService.create(createDto);
  }

  /**
   * List supplier
   */
  @ApiOperation({ operationId: "listSupplier" })
  @ApiOkResponse({
    description: "A paged array of supplier.",
    type: [Supplier],
  })
  @Get()
  async list(@Query() query: ListSupplierQuery, @Res() res: Response) {
    const data = await this.supplierService.list(query);

    if (query._count) {
      const count = await this.supplierService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find supplier by id
   */
  @ApiOperation({ operationId: "getSupplier" })
  @ApiOkResponse({
    description: "The supplier with expected id.",
    type: Supplier,
  })
  @Get(":supplierId")
  async get(@Param("supplierId") supplierId: string) {
    const supplier = await this.supplierService.get(supplierId);
    if (!supplier)
      throw new NotFoundException({
        code: errCodes.SUPPLIER_NOT_FOUND,
        message: `supplier ${supplierId} not found.`,
        details: [
          {
            message: `supplier ${supplierId} not found.`,
            field: "supplierId",
          },
        ],
      });
    return supplier;
  }

  /**
   * Update supplier
   */
  @ApiOperation({ operationId: "updateSupplier" })
  @ApiOkResponse({
    description: "The supplier updated.",
    type: Supplier,
  })
  @Patch(":supplierId")
  async update(
    @Param("supplierId") supplierId: string,
    @Body() updateDto: UpdateSupplierDto,
  ) {
    const supplier = await this.supplierService.update(supplierId, updateDto);
    if (!supplier)
      throw new NotFoundException({
        code: errCodes.SUPPLIER_NOT_FOUND,
        message: `supplier ${supplierId} not found.`,
        details: [
          {
            message: `supplier ${supplierId} not found.`,
            field: "supplierId",
          },
        ],
      });
    return supplier;
  }

  /**
   * Delete supplier
   */
  @ApiOperation({ operationId: "deleteSupplier" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":supplierId")
  async delete(@Param("supplierId") supplierId: string) {
    await this.supplierService.delete(supplierId);
  }
}
