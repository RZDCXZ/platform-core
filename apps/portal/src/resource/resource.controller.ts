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
import { PartnerService } from "src/partner/partner.service";
import { ResourceLabelService } from "src/resource-label/resource-label.service";

import { CreateResourceDto } from "./dto/create-resource.dto";
import { ListResourceQuery } from "./dto/list-resource.dto";
import { UpdateResourceDto } from "./dto/update-resource.dto";
import { Resource } from "./entities/resource.entity";
import { ResourceService } from "./resource.service";
@ApiTags("resource")
@ApiBearerAuth()
@Controller("resources")
export class ResourceController {
  constructor(
    private readonly resourceService: ResourceService,
    private readonly resourceLabelService: ResourceLabelService,
    private readonly partnerService: PartnerService,
  ) {}

  /**
   * Create resource
   */
  @ApiOperation({ operationId: "createResource" })
  @ApiCreatedResponse({
    description: "The resource has been successfully created.",
    type: Resource,
  })
  @Post()
  async create(@Body() createDto: CreateResourceDto) {
    if (createDto.labelIds) {
      await this.resourceLabelService.validateLabelIds(
        createDto.partnerId,
        createDto.labelIds,
      );
    }

    const partner = await this.partnerService.get(createDto.partnerId);
    if (!partner) {
      throw new NotFoundException({
        code: errCodes.PARTNER_NOT_FOUND,
        message: `Partner ${createDto.partnerId} not found.`,
        details: [
          {
            field: "partnerId",
            message: `Partner ${createDto.partnerId} not found.`,
          },
        ],
      });
    }
    return this.resourceService.create(createDto);
  }

  /**
   * List resources
   */
  @ApiOperation({ operationId: "listResource" })
  @ApiOkResponse({
    description: "A paged array of resources.",
    type: [Resource],
  })
  @Get()
  async list(@Query() query: ListResourceQuery, @Res() res: Response) {
    const data = await this.resourceService.list(query);

    if (query._count) {
      const count = await this.resourceService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find resource by id
   */
  @ApiOperation({ operationId: "getResource" })
  @ApiOkResponse({
    description: "The resource with expected id.",
    type: Resource,
  })
  @Get(":resourceId")
  async get(@Param("resourceId") resourceId: string) {
    const resource = await this.resourceService.get(resourceId);
    if (!resource)
      throw new NotFoundException({
        code: errCodes.RESOURCE_NOT_FOUND,
        message: `Resource ${resourceId} not found.`,
        details: [
          {
            field: "resourceId",
            message: `Resource ${resourceId} not found.`,
          },
        ],
      });
    return resource;
  }

  /**
   * Update resource
   */
  @ApiOperation({ operationId: "updateResource" })
  @ApiOkResponse({
    description: "The resource updated.",
    type: Resource,
  })
  @Patch(":resourceId")
  async update(
    @Param("resourceId") resourceId: string,
    @Body() updateDto: UpdateResourceDto,
  ) {
    const origin = await this.resourceService.get(resourceId);
    if (!origin)
      throw new NotFoundException({
        code: errCodes.RESOURCE_NOT_FOUND,
        message: `Resource ${resourceId} not found.`,
        details: [
          {
            field: "resourceId",
            message: `Resource ${resourceId} not found.`,
          },
        ],
      });
    if (updateDto.partnerId) {
      const partner = await this.partnerService.get(updateDto.partnerId);
      if (!partner) {
        throw new NotFoundException({
          code: errCodes.PARTNER_NOT_FOUND,
          message: `Partner ${updateDto.partnerId} not found.`,
          details: [
            {
              field: "partnerId",
              message: `Partner ${updateDto.partnerId} not found.`,
            },
          ],
        });
      }
    }
    if (updateDto.labelIds) {
      await this.resourceLabelService.validateLabelIds(
        updateDto.partnerId || origin.partner.id,
        updateDto.labelIds,
      );
    }

    const resource = await this.resourceService.update(resourceId, updateDto);

    return resource;
  }

  /**
   * Delete resource
   */
  @ApiOperation({ operationId: "deleteResource" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":resourceId")
  async delete(@Param("resourceId") resourceId: string) {
    await this.resourceService.delete(resourceId);
  }
}
