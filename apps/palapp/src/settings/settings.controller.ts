import { Controller, Get, Param } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";

import { Public } from "@repo/shared-module/common/metadata";

import { GearSettings } from "./entities/gear-settings.entity";
import { ProjectSettings } from "./entities/project-settings.entity";
import { SettingsService } from "./settings.service";

@ApiTags("settings")
@Controller("settings")
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  /**
   * Get project settings
   */
  @ApiOperation({ operationId: "getProjectSettings" })
  @ApiOkResponse({
    description: "project settings.",
    type: ProjectSettings,
  })
  @Public()
  @Get()
  getProjectSettings() {
    return this.settingsService.getProjectSettings();
  }

  /**
   * Get gear settings by gear id
   */
  @ApiOperation({ operationId: "getGearSettingsById" })
  @ApiOkResponse({
    description: "gear settings.",
    type: GearSettings,
  })
  @Public()
  @Get(":gearId")
  getGearSettingsById(@Param("gearId") gearId: string) {
    return this.settingsService.getGearSettingsById(gearId);
  }

  /**
   * Get gear settings by gear sn
   */
  @ApiOperation({ operationId: "getGearSettingsBySn" })
  @ApiOkResponse({
    description: "gear settings.",
    type: GearSettings,
  })
  @Public()
  @Get("@byDeviceSn/:sn")
  getGearSettingsBySn(@Param("sn") sn: string) {
    return this.settingsService.getGearSettingsBySn(sn);
  }
}
