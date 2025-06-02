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

import { AccessPolicyService } from "./access-policy.service";
import { AccessPolicyListResult } from "./dto/access-policy-list-result.dto";
import { CreateAccessPolicyDto } from "./dto/create-access-policy.dto";
import { ListAccessPolicyQuery } from "./dto/list-access-policy.dto";
import { RebuildAccessPoliciesDto } from "./dto/rebuild-access-policies.dto";
import { UpdateAccessPolicyDto } from "./dto/update-access-policy.dto";
import { AccessPolicy } from "./entities/access-policy.entity";
import { RebuildAccessPoliciesResult } from "./entities/rebuild-access-policies-result.entity";

@ApiTags("access-policies")
@ApiBearerAuth()
@Controller("access-policies")
export class AccessPolicyController {
  constructor(private readonly accessPolicyService: AccessPolicyService) {}

  /**
   * Create accessPolicy
   */
  @ApiOperation({ operationId: "createAccessPolicy" })
  @ApiCreatedResponse({
    description: "The accessPolicy has been successfully created.",
    type: AccessPolicy,
  })
  @Post()
  create(@Body() createDto: CreateAccessPolicyDto) {
    return this.accessPolicyService.create(createDto);
  }

  /**
   * List accessPolicys
   */
  @ApiOperation({ operationId: "listAccessPolicy" })
  @ApiOkResponse({
    description: "A paged array of accessPolicy.",
    type: [AccessPolicyListResult],
  })
  @Get()
  async list(@Query() query: ListAccessPolicyQuery, @Res() res: Response) {
    const data = await this.accessPolicyService.list(query);

    if (query._count) {
      const count = await this.accessPolicyService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find accessPolicy by id
   */
  @ApiOperation({ operationId: "getAccessPolicy" })
  @ApiOkResponse({
    description: "The accessPolicy with expected id.",
    type: AccessPolicy,
  })
  @Get(":accessPolicyId")
  async get(@Param("accessPolicyId") accessPolicyId: string) {
    const accessPolicy = await this.accessPolicyService.get(accessPolicyId);
    if (!accessPolicy)
      throw new NotFoundException({
        code: errCodes.ACCESS_POLICY_NOT_FOUND,
        message: `AccessPolicy ${accessPolicyId} not found.`,
        details: [
          {
            field: "accessPolicyId",
            message: `AccessPolicy ${accessPolicyId} not found.`,
          },
        ],
      });
    return accessPolicy;
  }

  /**
   * Update accessPolicy
   */
  @ApiOperation({ operationId: "updateAccessPolicy" })
  @ApiOkResponse({
    description: "The accessPolicy updated.",
    type: AccessPolicy,
  })
  @Patch(":accessPolicyId")
  async update(
    @Param("accessPolicyId") accessPolicyId: string,
    @Body() updateDto: UpdateAccessPolicyDto,
  ) {
    const accessPolicy = await this.accessPolicyService.update(
      accessPolicyId,
      updateDto,
    );
    if (!accessPolicy)
      throw new NotFoundException({
        code: errCodes.ACCESS_POLICY_NOT_FOUND,
        message: `AccessPolicy ${accessPolicyId} not found.`,
        details: [
          {
            field: "accessPolicyId",
            message: `AccessPolicy ${accessPolicyId} not found.`,
          },
        ],
      });
    return accessPolicy;
  }

  /**
   * Delete accessPolicy
   */
  @ApiOperation({ operationId: "deleteAccessPolicy" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":accessPolicyId")
  async delete(@Param("accessPolicyId") accessPolicyId: string) {
    await this.accessPolicyService.delete(accessPolicyId);
  }

  /**
   * Sync accessPolicy
   */
  @ApiOperation({ operationId: "syncAccessPolicy" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(":accessPolicyId/@sync")
  async sync(@Param("accessPolicyId") accessPolicyId: string) {
    await this.accessPolicyService.sync(accessPolicyId);
  }

  /**
   * Update accessPolicy
   */
  @ApiOperation({ operationId: "rebuildAccessPoliciesFromUFT" })
  @ApiOkResponse({
    description: "The accessPolicy updated.",
    type: RebuildAccessPoliciesResult,
  })
  @Post("@rebuildFromUFT")
  async rebuildFromUFT(@Body() dto: RebuildAccessPoliciesDto) {
    return await this.accessPolicyService.rebuildFromUFT(dto.uid);
  }
}
