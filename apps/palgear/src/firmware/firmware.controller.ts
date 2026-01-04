import { Controller, Get, Query, Request } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import { GetLatestVersionDto } from "./dto/get-latest-version.dto";
import { Firmware } from "./entities/firmware.entity";
import { FirmwareService } from "./firmware.service";

@ApiTags("firmwares")
@ApiBearerAuth()
@Controller("firmwares")
export class FirmwareController {
  constructor(private readonly firmwareService: FirmwareService) {}
  /**
   * Get latest version
   */
  @ApiOperation({ operationId: "getLatestVersion" })
  @ApiOkResponse({
    description: "The firmware of latest version for sn",
    type: Firmware,
  })
  @Get("@latest")
  getLatestVersion(
    @Request() req: RequestWithPassport,
    @Query() query: GetLatestVersionDto,
  ) {
    const { uname: gearId } = req.user;
    return this.firmwareService.getLatestVersion(query, gearId);
  }
}
