import { Body, Controller, Post, Request } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";

import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import { PalAppCreateUserDeviceDto } from "./dto/create-user-device.dto";
import { PalAppUserDevice } from "./entities/user-device.entity";
import { UserDeviceService } from "./user-device.service";

@ApiTags("user-device")
@ApiBearerAuth()
@Controller("user-device")
export class UserDeviceController {
  constructor(private userDeviceService: UserDeviceService) {}

  /**
   * Create or update user device
   */
  @ApiOperation({ operationId: "upsertUserDevice" })
  @ApiCreatedResponse({
    description: "The user device has been successfully created or updated.",
    type: PalAppUserDevice,
  })
  @Post()
  upsert(
    @Request() req: RequestWithPassport,
    @Body() createDto: PalAppCreateUserDeviceDto,
  ) {
    return this.userDeviceService.upsert(req.user.subject, createDto);
  }
}
