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

import { CreateSMSTemplateDto } from "./dto/create-sms-template.dto";
import { ListSMSTemplateQuery } from "./dto/list-sms-template.dto";
import { UpdateSMSTemplateDto } from "./dto/update-sms-template.dto";
import { SMSTemplate } from "./entities/sms-template.entity";
import { SMSTemplateService } from "./sms-template.service";
@ApiTags("sms-template")
@ApiBearerAuth()
@Controller("sms-templates")
export class SMSTemplateController {
  constructor(private readonly smsTemplateService: SMSTemplateService) {}

  /**
   * Create smsTemplate
   */
  @ApiOperation({ operationId: "createSMSTemplate" })
  @ApiCreatedResponse({
    description: "Create smsTemplate.",
    type: SMSTemplate,
  })
  @Post()
  async create(@Req() req: Request, @Body() createDto: CreateSMSTemplateDto) {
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

    const smsTemplate = await this.smsTemplateService.create(createDto);
    return smsTemplate;
  }

  /**
   * List smsTemplates
   */
  @ApiOperation({ operationId: "listSMSTemplates" })
  @ApiOkResponse({
    description: "List smsTemplates.",
    type: [SMSTemplate],
  })
  @Get()
  async list(@Query() query: ListSMSTemplateQuery, @Res() res: Response) {
    const data = await this.smsTemplateService.list(query);

    if (query._count) {
      const count = await this.smsTemplateService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find smsTemplate by id
   */
  @ApiOperation({ operationId: "getSMSTemplate" })
  @ApiOkResponse({
    description: "Get smsTemplate by id.",
    type: SMSTemplate,
  })
  @Get(":smsTemplateId")
  async get(@Param("smsTemplateId") smsTemplateId: string) {
    const smsTemplate = await this.smsTemplateService.get(smsTemplateId);
    if (!smsTemplate)
      throw new NotFoundException({
        code: errCodes.SMS_TEMPLATE_NOT_FOUND,
        message: `smsTemplate ${smsTemplateId} not found.`,
        details: [
          {
            field: "smsTemplateId",
            message: `smsTemplate ${smsTemplateId} not found.`,
          },
        ],
      });
    return smsTemplate;
  }

  /**
   * Update smsTemplate
   */
  @ApiOperation({ operationId: "updateSMSTemplate" })
  @ApiOkResponse({
    description: "Update smsTemplate.",
    type: SMSTemplate,
  })
  @Patch(":smsTemplateId")
  async update(
    @Req() req: Request,
    @Param("smsTemplateId") smsTemplateId: string,
    @Body() updateDto: UpdateSMSTemplateDto,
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

    const smsTemplate = await this.smsTemplateService.update(
      smsTemplateId,
      updateDto,
    );
    if (!smsTemplate)
      throw new NotFoundException({
        code: errCodes.SMS_TEMPLATE_NOT_FOUND,
        message: `smsTemplate ${smsTemplateId} not found.`,
        details: [
          {
            field: "smsTemplateId",
            message: `smsTemplate ${smsTemplateId} not found.`,
          },
        ],
      });
    return smsTemplate;
  }

  /**
   * Delete smsTemplate
   */
  @ApiOperation({ operationId: "deleteSMSTemplate" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":smsTemplateId")
  async delete(
    @Param("smsTemplateId") smsTemplateId: string,
    @Body() deleteDto: BaseDeleteDto,
  ) {
    await this.smsTemplateService.delete(smsTemplateId, deleteDto);
  }

  /**
   * restore smsTemplate
   */
  @ApiOperation({ operationId: "restoreSMSTemplate" })
  @ApiOkResponse({
    description: "Restore smsTemplate.",
    type: SMSTemplate,
  })
  @Post(":smsTemplateId/@restore")
  async restore(@Param("smsTemplateId") smsTemplateId: string) {
    return this.smsTemplateService.restore(smsTemplateId);
  }
}
