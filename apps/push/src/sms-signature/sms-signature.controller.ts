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

import { CreateSMSSignatureDto } from "./dto/create-sms-signature.dto";
import { ListSMSSignatureQuery } from "./dto/list-sms-signature.dto";
import { UpdateSMSSignatureDto } from "./dto/update-sms-signature.dto";
import { SMSSignature } from "./entities/sms-signature.entity";
import { SMSSignatureService } from "./sms-signature.service";

@ApiTags("sms-signature")
@ApiBearerAuth()
@Controller("sms-signatures")
export class SMSSignatureController {
  constructor(private readonly smsSignatureService: SMSSignatureService) {}

  /**
   * Create smsSignature
   */
  @ApiOperation({ operationId: "createSMSSignature" })
  @ApiCreatedResponse({
    description: "Create smsSignature.",
    type: SMSSignature,
  })
  @WithProjectGuard({
    module: ProjectGuardModule.SMS_SIGNATURE,
    checkDeleted: true,
  })
  @WithProviderGuard({
    module: ProviderGuardModule.SMS_SIGNATURE,
    checkDeleted: true,
  })
  @Post()
  async create(@Req() _req: Request, @Body() createDto: CreateSMSSignatureDto) {
    return await this.smsSignatureService.create(createDto);
  }

  /**
   * List smsSignatures
   */
  @ApiOperation({ operationId: "listSMSSignatures" })
  @ApiOkResponse({
    description: "List smsSignatures.",
    type: [SMSSignature],
  })
  @Get()
  async list(@Query() query: ListSMSSignatureQuery, @Res() res: Response) {
    const data = await this.smsSignatureService.list(query);

    if (query._count) {
      const count = await this.smsSignatureService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }
  }

  /**
   * Find smsSignature by id
   */
  @ApiOperation({ operationId: "getSMSSignature" })
  @ApiOkResponse({
    description: "Get smsSignature by id.",
    type: SMSSignature,
  })
  @Get(":smsSignatureId")
  async get(@Param("smsSignatureId") smsSignatureId: string) {
    return await this.smsSignatureService.get(smsSignatureId);
  }

  /**
   * Update smsSignature
   */
  @ApiOperation({ operationId: "updateSMSSignature" })
  @ApiOkResponse({
    description: "Update smsSignature.",
    type: SMSSignature,
  })
  @WithProjectGuard({
    module: ProjectGuardModule.SMS_SIGNATURE,
    checkDeleted: true,
  })
  @WithProviderGuard({
    module: ProviderGuardModule.SMS_SIGNATURE,
    checkDeleted: true,
  })
  @Patch(":smsSignatureId")
  async update(
    @Param("smsSignatureId") smsSignatureId: string,
    @Body() updateDto: UpdateSMSSignatureDto,
  ) {
    return await this.smsSignatureService.update(smsSignatureId, updateDto);
  }

  /**
   * Delete smsSignature
   */
  @ApiOperation({ operationId: "deleteSMSSignature" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":smsSignatureId")
  async delete(
    @Param("smsSignatureId") smsSignatureId: string,
    @Req() req: Request,
  ) {
    const dto = req.body as BaseDeleteDto;
    await this.smsSignatureService.delete(smsSignatureId, dto);
  }

  /**
   * restore smsSignature
   */
  @ApiOperation({ operationId: "restoreSMSSignature" })
  @ApiOkResponse({
    description: "Restore smsSignature.",
    type: SMSSignature,
  })
  @Post(":smsSignatureId/@restore")
  async restore(@Param("smsSignatureId") smsSignatureId: string) {
    return this.smsSignatureService.restore(smsSignatureId);
  }
}
