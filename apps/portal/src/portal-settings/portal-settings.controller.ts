import { Body, Controller, Get, NotFoundException, Put } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";

import { errCodes } from "src/common";

import {
  UpsertPortalAdDto,
  UpsertPortalAppListDto,
  UpsertPortalBaseInfoDto,
  UpsertPortalMenuDto,
  UpsertPortalPushConfigDto,
} from "./dto/upsert.dto";
import { PortalAd } from "./entities/ad.entity";
import { PortalAppList } from "./entities/app.entity";
import { PortalBaseInfo } from "./entities/base-info.entity";
import { PortalMenu } from "./entities/menu.entity";
import { PortalPushConfig } from "./entities/push-config.entity";
import { PortalSettingsService } from "./portal-settings.service";

@ApiTags("portal-settings")
@ApiBearerAuth()
@Controller("portal-settings")
export class PortalSettingsController {
  constructor(private readonly portalSettingsService: PortalSettingsService) {}

  /**
   * get portal base info
   */
  @ApiOperation({ operationId: "getPortalBaseinfo" })
  @ApiOkResponse({
    description: "The portal base info.",
    type: PortalBaseInfo,
  })
  @Get("/base-info")
  async getPortalBaseInfo(): Promise<PortalBaseInfo> {
    const baseInfo = await this.portalSettingsService.getBaseInfo();
    if (!baseInfo) {
      throw new NotFoundException({
        code: errCodes.PORTAL_SETTINGS_BASE_INFO_NOT_FOUND,
        message: "Portal base info not found.",
      });
    }
    return baseInfo;
  }

  /**
   * Upsert portal base info
   */
  @ApiOperation({ operationId: "upsertPortalBaseinfo" })
  @ApiOkResponse({
    description: "The portal base info upserted.",
    type: PortalBaseInfo,
  })
  @Put("/base-info")
  upsertPortalBaseInfo(
    @Body() dto: UpsertPortalBaseInfoDto,
  ): Promise<PortalBaseInfo> {
    return this.portalSettingsService.upsertBaseInfo(dto);
  }

  /**
   * get portal menu
   */
  @ApiOperation({ operationId: "getPortalMenu" })
  @ApiOkResponse({
    description: "The portal menu.",
    type: PortalMenu,
  })
  @Get("/menu")
  async getPortalMenu(): Promise<PortalMenu> {
    const menu = await this.portalSettingsService.getMenu();
    if (!menu) {
      throw new NotFoundException({
        code: errCodes.PORTAL_SETTINGS_MENU_NOT_FOUND,
        message: "Portal menu not found.",
      });
    }
    return menu;
  }

  /**
   * Upsert menu
   */
  @ApiOperation({ operationId: "upsertPortalMenu" })
  @ApiOkResponse({
    description: "The portal menu upserted.",
    type: PortalMenu,
  })
  @Put("/menu")
  upsertPortalMenu(@Body() dto: UpsertPortalMenuDto): Promise<PortalMenu> {
    return this.portalSettingsService.upsertMenu(dto);
  }

  /**
   * get portal ad
   */
  @ApiOperation({ operationId: "getPortalAd" })
  @ApiOkResponse({
    description: "The portal ad.",
    type: PortalAd,
  })
  @Get("/ad")
  async getPortalAd(): Promise<PortalAd> {
    const ad = await this.portalSettingsService.getAd();
    if (!ad) {
      throw new NotFoundException({
        code: errCodes.PORTAL_SETTINGS_AD_NOT_FOUND,
        message: "Portal ad not found.",
      });
    }
    return ad;
  }

  /**
   * Upsert ad
   */
  @ApiOperation({ operationId: "upsertPortalAd" })
  @ApiOkResponse({
    description: "The portal ad upserted.",
    type: PortalAd,
  })
  @Put("/ad")
  upsertPortalAd(@Body() dto: UpsertPortalAdDto): Promise<PortalAd> {
    return this.portalSettingsService.upsertAd(dto);
  }

  /**
   * get portal app list
   */
  @ApiOperation({ operationId: "getPortalAppList" })
  @ApiOkResponse({
    description: "The portal app list.",
    type: PortalAppList,
  })
  @Get("/app-list")
  async getPortalAppList(): Promise<PortalAppList> {
    const appList = await this.portalSettingsService.getAppList();
    if (!appList) {
      throw new NotFoundException({
        code: errCodes.PORTAL_SETTINGS_APP_LIST_NOT_FOUND,
        message: "Portal app list not found.",
      });
    }
    return appList;
  }

  /**
   * Upsert  app list
   */
  @ApiOperation({ operationId: "upsertPortalAppList" })
  @ApiOkResponse({
    description: "The portal app list upserted.",
    type: PortalAppList,
  })
  @Put("/app-list")
  upsertPortalAppList(
    @Body() dto: UpsertPortalAppListDto,
  ): Promise<PortalAppList> {
    return this.portalSettingsService.upsertAppList(dto);
  }

  /**
   * get push
   */
  @ApiOperation({ operationId: "getPortalPushConfig" })
  @ApiOkResponse({
    description: "The portal push config.",
    type: PortalPushConfig,
  })
  @Get("/push-config")
  async getPortalPushConfig(): Promise<PortalPushConfig> {
    const push = await this.portalSettingsService.getPushConfig();
    if (!push) {
      throw new NotFoundException({
        code: errCodes.PORTAL_PUSH_CONFIG_NOT_FOUND,
        message: "Portal push config not found.",
      });
    }
    return push;
  }

  /**
   * Upsert push
   */
  @ApiOperation({ operationId: "upsertPortalPushConfig" })
  @ApiOkResponse({
    description: "The portal push config upserted.",
    type: PortalPushConfig,
  })
  @Put("/push-config")
  upsertPortalPushConfig(
    @Body() dto: UpsertPortalPushConfigDto,
  ): Promise<PortalPushConfig> {
    return this.portalSettingsService.upsertPushConfig(dto);
  }
}
