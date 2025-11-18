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
import {
  ProviderGuardModule,
  WithProviderGuard,
} from "src/provider/provider.guard";
import { WithSMSSignatureGuard } from "src/sms-signature/sms-signature.guard";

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
  @WithProjectGuard({
    module: ProjectGuardModule.SMS_TEMPLATE,
    checkDeleted: true,
  })
  @WithProviderGuard({
    module: ProviderGuardModule.SMS_TEMPLATE,
    checkDeleted: true,
  })
  @WithSMSSignatureGuard()
  @Post()
  async create(@Req() _req: Request, @Body() createDto: CreateSMSTemplateDto) {
    return await this.smsTemplateService.create(createDto);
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
    return await this.smsTemplateService.get(smsTemplateId);
  }

  /**
   * Update smsTemplate
   */
  @ApiOperation({ operationId: "updateSMSTemplate" })
  @ApiOkResponse({
    description: "Update smsTemplate.",
    type: SMSTemplate,
  })
  @WithProjectGuard({
    module: ProjectGuardModule.SMS_TEMPLATE,
    checkDeleted: true,
  })
  @WithProviderGuard({
    module: ProviderGuardModule.SMS_TEMPLATE,
    checkDeleted: true,
  })
  @WithSMSSignatureGuard(true)
  @Patch(":smsTemplateId")
  async update(
    @Param("smsTemplateId") smsTemplateId: string,
    @Body() updateDto: UpdateSMSTemplateDto,
  ) {
    return await this.smsTemplateService.update(smsTemplateId, updateDto);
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
    @Req() req: Request,
  ) {
    const deleteDto = req.body as BaseDeleteDto;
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
