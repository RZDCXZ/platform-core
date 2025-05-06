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
  Query,
  Req,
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
import { lodash } from "@repo/ts-utils/lodash";
import { Response } from "express";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { Project } from "src/project/entities/project.entity";

import { CreateProviderDto } from "./dto/create-provider.dto";
import { ListProviderQuery } from "./dto/list-provider.dto";
import { UpdateProviderDto } from "./dto/update-provider.dto";
import { Provider } from "./entities/provider.entity";
import { ProviderService } from "./provider.service";

@ApiTags("provider")
@ApiBearerAuth()
@Controller("providers")
export class ProviderController {
  constructor(private readonly providerService: ProviderService) {}

  /**
   * Create provider
   */
  @ApiOperation({ operationId: "createProvider" })
  @ApiCreatedResponse({
    description: "Create provider.",
    type: Provider,
  })
  @Post()
  async create(@Req() req: Request, @Body() createDto: CreateProviderDto) {
    const project = lodash.get(req, "state.project") as unknown as Project;
    if (project.deleteAt) {
      throw new BadRequestException({
        code: errCodes.PROJECT_DELETED,
        message: `Project ${createDto.projectId} is deleted`,
        details: [
          {
            field: "projectId",
            message: `Project ${createDto.projectId} is deleted`,
          },
        ],
      });
    }
    const provider = await this.providerService.create(createDto);
    return provider;
  }

  /**
   * List providers
   */
  @ApiOperation({ operationId: "listProviders" })
  @ApiOkResponse({
    description: "List providers.",
    type: [Provider],
  })
  @Get()
  async list(@Query() query: ListProviderQuery, @Res() res: Response) {
    const data = await this.providerService.list(query);

    if (query._count) {
      const count = await this.providerService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find provider by id
   */
  @ApiOperation({ operationId: "getProvider" })
  @ApiOkResponse({
    description: "Get provider by provider.",
    type: Provider,
  })
  @Get(":providerId")
  async get(@Param("providerId") providerId: string) {
    const provider = await this.providerService.get(providerId);
    if (!provider)
      throw new NotFoundException({
        code: errCodes.PROVIDER_NOT_FOUND,
        message: `provider ${providerId} not found.`,
        details: [
          {
            field: "providerId",
            message: `provider ${providerId} not found.`,
          },
        ],
      });
    return provider;
  }

  /**
   * Update provider
   */
  @ApiOperation({ operationId: "updateProvider" })
  @ApiOkResponse({
    description: "Update provider.",
    type: Provider,
  })
  @Patch(":providerId")
  async update(
    @Req() req: Request,
    @Param("providerId") providerId: string,
    @Body() updateDto: UpdateProviderDto,
  ) {
    const project = lodash.get(req, "state.project") as unknown as Project;
    if (project && project.deleteAt) {
      throw new BadRequestException({
        code: errCodes.PROJECT_DELETED,
        message: `Project ${updateDto.projectId} is deleted`,
        details: [
          {
            field: "projectId",
            message: `Project ${updateDto.projectId} is deleted`,
          },
        ],
      });
    }
    const provider = await this.providerService.update(providerId, updateDto);
    if (!provider)
      throw new NotFoundException({
        code: errCodes.PROVIDER_NOT_FOUND,
        message: `provider ${providerId} not found.`,
        details: [
          {
            field: "providerId",
            message: `provider ${providerId} not found.`,
          },
        ],
      });
    return provider;
  }

  /**
   * Delete provider
   */
  @ApiOperation({ operationId: "deleteProvider" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":providerId")
  async delete(
    @Param("providerId") providerId: string,
    @Body() deleteDto: BaseDeleteDto,
  ) {
    await this.providerService.delete(providerId, deleteDto);
  }

  /**
   * restore provider
   */
  @ApiOperation({ operationId: "restoreProvider" })
  @ApiOkResponse({
    description: "Restore provider.",
    type: Provider,
  })
  @Post(":providerId/@restore")
  async restore(@Param("providerId") providerId: string) {
    return this.providerService.restore(providerId);
  }
}
