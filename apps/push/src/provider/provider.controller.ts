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
import { BaseDeleteDto } from "src/common/base-delete.dto";
import {
  ProjectGuardModule,
  WithProjectGuard,
} from "src/project/project.guard";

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
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const provider = await this.providerService.get(searchCriteria);
    if (!provider)
      throw new NotFoundException({
        code: errCodes.PROVIDER_NOT_FOUND,
        message: `provider ${searchCriteria} not found.`,
        details: [
          {
            field: "providerId",
            message: `provider ${searchCriteria} not found.`,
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
  @Patch(":searchCriteria")
  async update(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateDto: UpdateProviderDto,
  ) {
    const provider = await this.providerService.update(
      searchCriteria,
      updateDto,
    );

    return provider;
  }

  // /**
  //  * Update provider status
  //  */
  // @ApiOperation({ operationId: "updateProviderStatus" })
  // @ApiOkResponse({
  //   description: "Update provider status.",
  //   type: Provider,
  // })
  // @Patch(":providerId/status")
  // async updateStatus(
  //   @Param("providerId") providerId: string,
  //   @Body() updateDto: UpdateProviderStatusDto,
  // ) {
  //   const provider = await this.providerService.updateStatus(
  //     providerId,
  //     updateDto,
  //   );
  //   if (!provider)
  //     throw new NotFoundException({
  //       code: errCodes.PROVIDER_NOT_FOUND,
  //       message: `provider ${providerId} not found.`,
  //       details: [
  //         {
  //           field: "providerId",
  //           message: `provider ${providerId} not found.`,
  //         },
  //       ],
  //     });
  //   return provider;
  // }

  /**
   * Delete provider
   */
  @ApiOperation({ operationId: "deleteProvider" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async delete(
    @Param("searchCriteria") searchCriteria: string,
    @Body() deleteDto: BaseDeleteDto,
  ) {
    await this.providerService.delete(searchCriteria, deleteDto);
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
