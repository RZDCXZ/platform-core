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

import { CreateResourcePolicyDto } from "./dto/create-resource-policy.dto";
import { ListResourcePolicyQuery } from "./dto/list-resource-policy.dto";
import { ResourcePolicyListResult } from "./dto/resource-policy-list-result.dto";
import { UpdateResourcePolicyDto } from "./dto/update-resource-policy.dto";
import { ResourcePolicy } from "./entities/resource-policy.entity";
import { ResourcePolicyService } from "./resource-policy.service";

@ApiTags("resource-policies")
@ApiBearerAuth()
@Controller("resource-policies")
export class ResourcePolicyController {
  constructor(private readonly resourcePolicyService: ResourcePolicyService) {}

  /**
   * Create resourcePolicy
   */
  @ApiOperation({ operationId: "createResourcePolicy" })
  @ApiCreatedResponse({
    description: "The resourcePolicy has been successfully created.",
    type: ResourcePolicy,
  })
  @Post()
  create(@Body() createDto: CreateResourcePolicyDto) {
    return this.resourcePolicyService.create(createDto);
  }

  /**
   * List resourcePolicys
   */
  @ApiOperation({ operationId: "listResourcePolicy" })
  @ApiOkResponse({
    description: "A paged array of resourcePolicy.",
    type: [ResourcePolicyListResult],
  })
  @Get()
  async list(@Query() query: ListResourcePolicyQuery, @Res() res: Response) {
    const data = await this.resourcePolicyService.list(query);
    if (query._count) {
      const count = await this.resourcePolicyService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }
    return data;
  }

  /**
   * Find resourcePolicy by id
   */
  @ApiOperation({ operationId: "getResourcePolicy" })
  @ApiOkResponse({
    description: "The resourcePolicy with expected id.",
    type: ResourcePolicy,
  })
  @Get(":id")
  async get(@Param("id") id: string) {
    const resourcePolicy = await this.resourcePolicyService.get(id);
    if (!resourcePolicy)
      throw new NotFoundException({
        code: errCodes.RESOURCE_POLICY_NOT_FOUND,
        message: `ResourcePolicy ${id} not found.`,
        details: [
          {
            field: "id",
            message: `ResourcePolicy ${id} not found.`,
          },
        ],
      });
    return resourcePolicy;
  }

  /**
   * Update resourcePolicy
   */
  @ApiOperation({ operationId: "updateResourcePolicy" })
  @ApiOkResponse({
    description: "The resourcePolicy updated.",
    type: ResourcePolicy,
  })
  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateResourcePolicyDto,
  ) {
    const resourcePolicy = await this.resourcePolicyService.update(
      id,
      updateDto,
    );
    if (!resourcePolicy)
      throw new NotFoundException({
        code: errCodes.RESOURCE_POLICY_NOT_FOUND,
        message: `ResourcePolicy ${id} not found.`,
        details: [
          {
            field: "id",
            message: `ResourcePolicy ${id} not found.`,
          },
        ],
      });
    return resourcePolicy;
  }

  /**
   * Delete resourcePolicy
   */
  @ApiOperation({ operationId: "deleteResourcePolicy" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":id")
  async delete(@Param("id") id: string) {
    const deleted = await this.resourcePolicyService.delete(id);
    if (!deleted)
      throw new NotFoundException({
        code: errCodes.RESOURCE_POLICY_NOT_FOUND,
        message: `ResourcePolicy ${id} not found.`,
        details: [
          {
            field: "id",
            message: `ResourcePolicy ${id} not found.`,
          },
        ],
      });
  }

  /**
   * Sync resourcePolicy
   */
  @ApiOperation({ operationId: "syncResourcePolicy" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(":resourcePolicyId/@sync")
  async sync(@Param("resourcePolicyId") resourcePolicyId: string) {
    await this.resourcePolicyService.sync(resourcePolicyId);
  }
}
