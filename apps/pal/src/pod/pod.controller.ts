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
import { Request, Response } from "express";

import { errCodes } from "../common";
import { CreatePodDto } from "./dto/create-pod.dto";
import { ListPodQuery } from "./dto/list-pod.dto";
import { SetOwnerDto } from "./dto/set-owner.dto";
import { UpdatePodDto } from "./dto/update-pod.dto";
import { Pod } from "./entities/pod.entity";
import { PodComplianceService } from "./pod-compliance.service";
import { PodService } from "./pod.service";

@ApiTags("pods")
@ApiBearerAuth()
@Controller("pods")
@UseInterceptors(ByWhoInterceptor)
export class PodController {
  constructor(
    private readonly podService: PodService,
    private readonly complianceService: PodComplianceService,
  ) {}

  /**
   * Create pod
   */
  @ApiOperation({ operationId: "createPod" })
  @ApiCreatedResponse({
    description: "The pod has been successfully created.",
    type: Pod,
  })
  @Post()
  async create(
    @Body() createDto: CreatePodDto,
    @Req() req: Request,
  ) {
    const data = await this.podService.create(createDto);

    // 只有来自 palapp 的请求才需要合规检查
    const source = req.headers["x-source"] || req.headers["X-Source"];
    if (source === "palapp") {
      await this.complianceService.triggerComplianceCheck(
        data.id,
        createDto,
      );
    }

    return data;
  }

  /**
   * List pods
   */
  @ApiOperation({ operationId: "listPods" })
  @ApiOkResponse({
    description: "A paged array of pods.",
    type: [Pod],
  })
  @Get()
  async list(@Query() query: ListPodQuery, @Res() res: Response) {
    const data = await this.podService.list(query);

    if (query._count) {
      const count = await this.podService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }
    return data;
  }

  /**
   * Find pod by id
   */
  @ApiOperation({ operationId: "getPod" })
  @ApiOkResponse({
    description: "The pod with expected id.",
    type: Pod,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const pod = await this.podService.getByIdOrDigitalld(searchCriteria);
    if (!pod)
      throw new NotFoundException({
        code: errCodes.POD_NOT_FOUND,
        message: `Pod ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Pod ${searchCriteria} not found.`,
          },
        ],
      });
    return pod;
  }

  /**
   * Update pod
   */
  @ApiOperation({ operationId: "updatePod" })
  @ApiOkResponse({
    description: "Update pod.",
    type: Pod,
  })
  @Patch(":searchCriteria")
  async updatePod(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateDto: UpdatePodDto,
    @Req() req: Request,
  ) {
    const podOrigin = await this.podService.getByIdOrDigitalld(searchCriteria);
    if (!podOrigin)
      throw new NotFoundException({
        code: errCodes.POD_NOT_FOUND,
        message: `Pod ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Pod ${searchCriteria} not found.`,
          },
        ],
      });

    const podUpdated = await this.podService.updateByIdOrDigitalld(searchCriteria, updateDto);

    // 只有来自 palapp 的请求才需要合规检查
    const source = req.headers["x-source"] || req.headers["X-Source"];
    if (source === "palapp") {
      await this.complianceService.triggerComplianceCheck(
        podUpdated.id,
        updateDto,
      );
    }

    return podUpdated;
  }

  /**
   * Delete pod
   */
  @ApiOperation({ operationId: "deletePod" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async deletePod(@Param("searchCriteria") searchCriteria: string) {
    await this.podService.deleteByIdOrDigitalld(searchCriteria);
  }

  /**
   * Set Pod Owner
   */
  @ApiOperation({ operationId: "setPodOwner" })
  @ApiOkResponse({ description: "Pod owner set successfully", type: Pod })
  @ApiNoContentResponse({
    description: "New owner is already the pod owner, no change needed",
  })
  @Post(":searchCriteria/@setOwner")
  async setPodOwner(
    @Param("searchCriteria") searchCriteria: string,
    @Body() body: SetOwnerDto,
    @Res() res: Response,
  ) {
    const pod = await this.podService.setOwnerByIdOrDigitalld(
      searchCriteria,
      body.ownerId,
    );
    if (!pod) {
      return res.status(HttpStatus.NO_CONTENT).send();
    }
    return res.json(pod);
  }

  /**
   * Update Member Thumbnail
   */
  @ApiOperation({ operationId: "updateMemberThumbnail" })
  @ApiOkResponse({
    description: "Pod member thumbnail updated successfully",
    type: Pod,
  })
  @Post(":searchCriteria/@updateMemberThumbnail")
  async updateMemberThumbnail(@Param("searchCriteria") searchCriteria: string) {
    return this.podService.updateMemberThumbnail(searchCriteria);
  }
}
