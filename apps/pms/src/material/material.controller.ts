import {
  BadRequestException,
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
  Put,
  Query,
  Req,
  Res,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { ByWhoInterceptor } from "@repo/shared-module/auth/by-who.interceptor";
import { Response } from "express";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/mongo";

import { AddBomDto } from "./dto/add-bom.dto";
import { AddMaterialResourceDto } from "./dto/add-resource.dto";
import { CreateMaterialDto } from "./dto/create-material.dto";
import { ListMaterialQuery } from "./dto/list-material.dto";
import { SuggestCodeDto, SuggestCodeResponse } from "./dto/suggest-code.dto";
import { UpdateBomDto } from "./dto/update-bom.dto";
import { UpdateMaterialDto } from "./dto/update-material.dto";
import { UpdateMaterialResourceDto } from "./dto/update-resource.dto";
import { UpsertMaterialDto } from "./dto/upsert-material.dto";
import { BomItem } from "./entities/bom-item.entity";
import { Material } from "./entities/material.entity";
import { MaterialResource } from "./entities/resource.entity";
import { MaterialService } from "./material.service";

@ApiTags("material")
@ApiBearerAuth()
@Controller("materials")
@UseInterceptors(ByWhoInterceptor)
export class MaterialController {
  constructor(private readonly materialService: MaterialService) {}

  /**
   * Create Material
   */
  @ApiOperation({ operationId: "createMaterial" })
  @ApiCreatedResponse({
    description: "The Material has been successfully created.",
    type: Material,
  })
  @Post()
  create(@Body() createDto: CreateMaterialDto): Promise<Material> {
    return this.materialService.create(createDto);
  }

  /**
   * Upsert Material
   */
  @ApiOperation({ operationId: "upsertMaterial" })
  @ApiCreatedResponse({
    description: "The Material has been successfully upserted.",
    type: Material,
  })
  @Put()
  upsert(@Body() upsertDto: UpsertMaterialDto): Promise<Material> {
    return this.materialService.upsert(upsertDto);
  }

  /**
   * List Material
   */
  @ApiOperation({ operationId: "listMaterials" })
  @ApiOkResponse({
    description: "A paged array of Material.",
    type: [Material],
  })
  @Get()
  async list(
    @Query() query: ListMaterialQuery,
    @Res() res: Response,
  ): Promise<Material[]> {
    const data = await this.materialService.list(query);

    if (query._count) {
      const count = await this.materialService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Get Suggest Material Code
   */
  @ApiOperation({ operationId: "suggestCode" })
  @ApiOkResponse({
    description: "The suggest material code for input type.",
    type: SuggestCodeResponse,
  })
  @Get("@suggestCode")
  async suggestCode(
    @Query() query: SuggestCodeDto,
  ): Promise<SuggestCodeResponse> {
    const code = await this.materialService.generateCode(query);
    return { code };
  }

  /**
   * Find Material by id
   */
  @ApiOperation({ operationId: "getMaterial" })
  @ApiOkResponse({
    description: "The Material with expected id.",
    type: Material,
  })
  @Get(":materialId")
  async get(@Param("materialId") materialId: string): Promise<Material> {
    const material = await this.materialService.get(materialId);
    if (!material)
      throw new NotFoundException({
        code: errCodes.MATERIAL_NOT_FOUND,
        message: `Material ${materialId} not found.`,
        details: [
          {
            message: `Material ${materialId} not found.`,
            field: "materialId",
          },
        ],
      });
    return material;
  }

  /**
   * Update Material
   */
  @ApiOperation({ operationId: "updateMaterial" })
  @ApiOkResponse({
    description: "The Material updated.",
    type: Material,
  })
  @Patch(":materialId")
  async update(
    @Param("materialId") materialId: string,
    @Body() updateDto: UpdateMaterialDto,
  ): Promise<Material> {
    const material = await this.materialService.update(materialId, updateDto);
    if (!material)
      throw new NotFoundException({
        code: errCodes.MATERIAL_NOT_FOUND,
        message: `Material ${materialId} not found.`,
        details: [
          {
            message: `Material ${materialId} not found.`,
            field: "materialId",
          },
        ],
      });
    return material;
  }

  /**
   * Delete Material
   */
  @ApiOperation({ operationId: "deleteMaterial" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":materialId")
  async delete(@Param("materialId") materialId: string, @Req() req: Request) {
    const dto = req.body as BaseDeleteDto;
    await this.materialService.delete(materialId, dto);
  }

  /**
   * List bom item
   */
  @ApiOperation({ operationId: "listMaterialBomItems" })
  @ApiOkResponse({
    description: "The bom.",
    type: [BomItem],
  })
  @Get(":materialId/bom")
  async listBomItems(
    @Param("materialId") materialId: string,
  ): Promise<BomItem[]> {
    const material = await this.materialService.get(materialId);
    if (!material)
      throw new NotFoundException({
        code: errCodes.MATERIAL_NOT_FOUND,
        message: `Material ${materialId} not found.`,
        details: [
          {
            message: `Material ${materialId} not found.`,
            field: "materialId",
          },
        ],
      });
    return material.bom;
  }

  /**
   * Add bom item
   */
  @ApiOperation({ operationId: "addMaterialBomItem" })
  @ApiOkResponse({
    description: "The bom item has been added.",
    type: BomItem,
  })
  @Post(":materialId/bom")
  async addBomItem(
    @Param("materialId") materialId: string,
    @Body() addBomDto: AddBomDto,
  ): Promise<BomItem> {
    const material = await this.materialService.get(materialId);
    if (!material)
      throw new NotFoundException({
        code: errCodes.MATERIAL_NOT_FOUND,
        message: `Material ${materialId} not found.`,
        details: [
          {
            message: `Material ${materialId} not found.`,
            field: "materialId",
          },
        ],
      });
    const subMaterial = await this.materialService.get(addBomDto.materialId);
    if (!subMaterial)
      throw new NotFoundException({
        code: errCodes.MATERIAL_NOT_FOUND,
        message: `Material ${addBomDto.materialId} not found.`,
        details: [
          {
            message: `Material ${addBomDto.materialId} not found.`,
            field: "materialId",
          },
        ],
      });
    const bomItem = await this.materialService.addBomItem(
      materialId,
      addBomDto,
    );
    if (!bomItem)
      throw new BadRequestException({
        code: errCodes.MATERIAL_BOM_ITEM_NOT_FOUND,
        message: `Bom item with material id ${addBomDto.materialId} exists.`,
        details: [
          {
            message: `Bom item with material id ${addBomDto.materialId} exists.`,
            field: "materialId",
          },
        ],
      });
    return bomItem;
  }

  /**
   * Update bom item
   */
  @ApiOperation({ operationId: "updateMaterialBomItem" })
  @ApiOkResponse({
    description: "The bom item has been updated.",
    type: BomItem,
  })
  @Patch(":materialId/bom/:bomItemMid")
  async updateBomItem(
    @Param("materialId") materialId: string,
    @Param("bomItemMid") bomItemMid: string,
    @Body() updateBomDto: UpdateBomDto,
  ): Promise<BomItem> {
    const material = await this.materialService.get(materialId);
    if (!material)
      throw new NotFoundException({
        code: errCodes.MATERIAL_NOT_FOUND,
        message: `Material ${materialId} not found.`,
        details: [
          {
            message: `Material ${materialId} not found.`,
            field: "materialId",
          },
        ],
      });
    const bomItem = await this.materialService.updateBomItem(
      materialId,
      bomItemMid,
      updateBomDto,
    );
    if (!bomItem)
      throw new NotFoundException({
        code: errCodes.MATERIAL_BOM_ITEM_NOT_FOUND,
        message: `Bom item with material id ${bomItemMid} exists.`,
        details: [
          {
            message: `Bom item with material id ${bomItemMid} exists.`,
            field: "bomItemMid",
          },
        ],
      });
    return bomItem;
  }

  /**
   * Delete bom item
   */
  @ApiOperation({ operationId: "deleteMaterialBomItem" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":materialId/bom/:bomItemMid")
  async deleteBomItem(
    @Param("materialId") materialId: string,
    @Param("bomItemMid") bomItemMid: string,
  ) {
    const material = await this.materialService.get(materialId);
    if (!material)
      throw new NotFoundException({
        code: errCodes.MATERIAL_NOT_FOUND,
        message: `Material ${materialId} not found.`,
        details: [
          {
            message: `Material ${materialId} not found.`,
            field: "materialId",
          },
        ],
      });
    return this.materialService.deleteBomItem(materialId, bomItemMid);
  }

  /**
   * List resource
   */
  @ApiOperation({ operationId: "listMaterialResources" })
  @ApiOkResponse({
    description: "A array of resource.",
    type: [MaterialResource],
  })
  @Get(":materialId/resources")
  async listResources(
    @Param("materialId") materialId: string,
  ): Promise<MaterialResource[]> {
    const material = await this.materialService.get(materialId);
    if (!material)
      throw new NotFoundException({
        code: errCodes.MATERIAL_NOT_FOUND,
        message: `Material ${materialId} not found.`,
        details: [
          {
            message: `Material ${materialId} not found.`,
            field: "materialId",
          },
        ],
      });
    return material.resources;
  }

  /**
   * Add resource
   */
  @ApiOperation({ operationId: "addMaterialResource" })
  @ApiOkResponse({
    description: "The resource has been added.",
    type: MaterialResource,
  })
  @Post(":materialId/resources")
  async addResource(
    @Param("materialId") materialId: string,
    @Body() addDto: AddMaterialResourceDto,
  ): Promise<MaterialResource> {
    const material = await this.materialService.get(materialId);
    if (!material)
      throw new NotFoundException({
        code: errCodes.MATERIAL_NOT_FOUND,
        message: `Material ${materialId} not found.`,
        details: [
          {
            message: `Material ${materialId} not found.`,
            field: "materialId",
          },
        ],
      });
    return this.materialService.addResource(materialId, addDto);
  }

  /**
   * Update resource
   */
  @ApiOperation({ operationId: "updateMaterialResource" })
  @ApiOkResponse({
    description: "The resource has been updated.",
    type: MaterialResource,
  })
  @Patch(":materialId/resources/:resourceId")
  async updateResource(
    @Param("materialId") materialId: string,
    @Param("resourceId") resourceId: string,
    @Body() updateDto: UpdateMaterialResourceDto,
  ): Promise<MaterialResource> {
    const material = await this.materialService.get(materialId);
    if (!material)
      throw new NotFoundException({
        code: errCodes.MATERIAL_NOT_FOUND,
        message: `Material ${materialId} not found.`,
        details: [
          {
            message: `Material ${materialId} not found.`,
            field: "materialId",
          },
        ],
      });
    const resource = await this.materialService.updateResource(
      materialId,
      resourceId,
      updateDto,
    );
    if (!resource)
      throw new NotFoundException({
        code: errCodes.MATERIAL_RESOURCE_NOT_FOUND,
        message: `Material resource with id ${resourceId} not found.`,
        details: [
          {
            message: `Material resource with id ${resourceId} not found.`,
            field: "resourceId",
          },
        ],
      });
    return resource;
  }

  /**
   * Delete resource
   */
  @ApiOperation({ operationId: "deleteMaterialResource" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":materialId/resources/:resourceId")
  async deleteResource(
    @Param("materialId") materialId: string,
    @Param("resourceId") resourceId: string,
  ) {
    const material = await this.materialService.get(materialId);
    if (!material)
      throw new NotFoundException({
        code: errCodes.MATERIAL_NOT_FOUND,
        message: `Material ${materialId} not found.`,
        details: [
          {
            message: `Material ${materialId} not found.`,
            field: "materialId",
          },
        ],
      });
    return this.materialService.deleteResource(materialId, resourceId);
  }
}
