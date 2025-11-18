import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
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
import { Response } from "express";

import { BaseDeleteDto } from "src/common/base-delete.dto";
import {
  ProjectGuardModule,
  WithProjectGuard,
} from "src/project/project.guard";

import { CreateProviderDto } from "./dto/create-provider.dto";
import { ListProviderQuery } from "./dto/list-provider.dto";
import { UpdateProviderChannelDto } from "./dto/update-provider-channel.dto";
import { UpdateProviderQuotasDto } from "./dto/update-provider-quotas.dto";
import { UpdateProviderStatusDto } from "./dto/update-provider-status.dto";
import { UpdateProviderDto } from "./dto/update-provider.dto";
import { Provider } from "./entities/provider.entity";
import { Quotas } from "./entities/quotas.entity";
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
  @WithProjectGuard({
    module: ProjectGuardModule.PROVIDER,
    checkDeleted: true,
  })
  @Post()
  async create(@Body() createDto: CreateProviderDto) {
    return await this.providerService.create(createDto);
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
  }

  /**
   * Find provider by id
   */
  @ApiOperation({ operationId: "getProvider" })
  @ApiOkResponse({
    description: "Get provider by provider.",
    type: Provider,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    return await this.providerService.get(searchCriteria);
  }

  /**
   * Update provider
   */
  @ApiOperation({ operationId: "updateProvider" })
  @ApiOkResponse({
    description: "Update provider.",
    type: Provider,
  })
  @WithProjectGuard({
    module: ProjectGuardModule.PROVIDER,
    checkDeleted: true,
  })
  @Patch(":searchCriteria")
  async update(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateDto: UpdateProviderDto,
  ) {
    return await this.providerService.update(searchCriteria, updateDto);
  }

  /**
   * Update provider status
   */
  @ApiOperation({ operationId: "updateProviderStatus" })
  @ApiOkResponse({
    description: "Update provider status.",
    type: Provider,
  })
  @Patch(":searchCriteria/@status")
  async updateStatus(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateStatusDto: UpdateProviderStatusDto,
  ) {
    return await this.providerService.updateStatus(
      searchCriteria,
      updateStatusDto,
    );
  }

  /**
   * Delete provider
   */
  @ApiOperation({ operationId: "deleteProvider" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async delete(
    @Param("searchCriteria") searchCriteria: string,
    @Req() req: Request,
  ) {
    const dto = req.body as BaseDeleteDto;
    await this.providerService.delete(searchCriteria, dto);
  }

  /**
   * restore provider
   */
  @ApiOperation({ operationId: "restoreProvider" })
  @ApiOkResponse({
    description: "Restore provider.",
    type: Provider,
  })
  @Post(":searchCriteria/@restore")
  async restore(@Param("searchCriteria") searchCriteria: string) {
    return this.providerService.restore(searchCriteria);
  }

  /**
   * Get provider quotas
   */
  @ApiOperation({ operationId: "getProviderQuotas" })
  @ApiOkResponse({
    description: "Get provider quotas.",
    type: [Quotas],
  })
  @Get(":searchCriteria/quotas")
  async getQuotas(
    @Param("searchCriteria") searchCriteria: string,
  ): Promise<Quotas[]> {
    return this.providerService.getQuotas(searchCriteria);
  }

  /**
   * Update provider quotas
   */
  @ApiOperation({ operationId: "updateProviderQuotas" })
  @ApiOkResponse({
    description: "Update provider quotas.",
    type: Quotas,
  })
  @Post(":searchCriteria/@quotas")
  async updateQuotas(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateQuotasDto: UpdateProviderQuotasDto,
  ): Promise<Quotas> {
    return this.providerService.updateQuotas(searchCriteria, updateQuotasDto);
  }

  /**
   * Update provider channel config
   */
  @ApiOperation({ operationId: "updateProviderChannel" })
  @ApiOkResponse({
    description: "Update provider channel config.",
    type: Provider,
  })
  @Post(":searchCriteria/:channelType/@update")
  async updateProviderChannel(
    @Param("searchCriteria") searchCriteria: string,
    @Param("channelType") channelType: string,
    @Body() updateProviderChannelDto: UpdateProviderChannelDto,
  ) {
    return this.providerService.updateChannel(
      searchCriteria,
      channelType,
      updateProviderChannelDto,
    );
  }
}
