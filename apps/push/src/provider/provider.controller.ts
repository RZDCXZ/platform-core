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
  Put,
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
import { BaseDeleteDto } from "src/common/base-delete.dto";
import {
  ProjectGuardModule,
  WithProjectGuard,
} from "src/project/project.guard";

import { CreateProviderDto } from "./dto/create-provider.dto";
import { ListProviderQuery } from "./dto/list-provider.dto";
import { UpdateProviderQuotasDto } from "./dto/update-provider-quotas.dto";
import { UpdateProviderStatusDto } from "./dto/update-provider-status.dto";
import { UpdateProviderDto } from "./dto/update-provider.dto";
import { ProviderQuotaConfigDoc } from "./entities/provider-quotas.entity";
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
  @WithProjectGuard({ module: ProjectGuardModule.PROVIDER })
  @Post()
  async create(@Body() createDto: CreateProviderDto) {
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
  @WithProjectGuard({ module: ProjectGuardModule.PROVIDER })
  @Patch(":providerId")
  async update(
    @Param("providerId") providerId: string,
    @Body() updateDto: UpdateProviderDto,
  ) {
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
   * Update provider status
   */
  @ApiOperation({ operationId: "updateProviderStatus" })
  @ApiOkResponse({
    description: "Update provider status.",
    type: Provider,
  })
  @Patch(":providerId/status")
  async updateStatus(
    @Param("providerId") providerId: string,
    @Body() updateDto: UpdateProviderStatusDto,
  ) {
    const provider = await this.providerService.updateStatus(
      providerId,
      updateDto,
    );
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
   * Get provider quotas
   */
  @ApiOperation({ operationId: "getProviderQuotas" })
  @ApiOkResponse({
    description: "Get provider quotas.",
    type: ProviderQuotaConfigDoc,
  })
  @Get(":providerId/quotas")
  async getQuotas(@Param("providerId") providerId: string) {
    const quotas = await this.providerService.getQuotas(providerId);
    return quotas;
  }

  /**
   * Update provider quotas
   */
  @ApiOperation({ operationId: "updateProviderQuotas" })
  @ApiOkResponse({
    description: "Update provider quotas.",
    type: Provider,
  })
  @Put(":providerId/quotas")
  async updateQuotas(
    @Param("providerId") providerId: string,
    @Body() updateDto: UpdateProviderQuotasDto,
  ) {
    const provider = await this.providerService.updateQuotas(
      providerId,
      updateDto,
    );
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
