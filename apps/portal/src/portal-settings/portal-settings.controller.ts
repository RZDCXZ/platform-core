import { Body, Controller, Get, Put } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import {
  UpsertPortalAdDto,
  UpsertPortalAppListDto,
  UpsertPortalBaseInfoDto,
  UpsertPortalMenuDto,
} from './dto/upsert.dto';
import { PortalAd } from './entities/ad.entity';
import { PortalAppList } from './entities/app.entity';
import { PortalBaseInfo } from './entities/base-info.entity';
import { PortalMenu } from './entities/menu.entity';
import { PortalSettingsService } from './portal-settings.service';

@ApiTags('portal-settings')
@ApiBearerAuth()
@Controller('portal-settings')
export class PortalSettingsController {
  constructor(private readonly portalSettingsService: PortalSettingsService) {}

  /**
   * get portal base info
   */
  @ApiOperation({ operationId: 'getPortalBaseinfo' })
  @ApiOkResponse({
    description: 'The portal base info.',
    type: PortalBaseInfo,
  })
  @Get('/base-info')
  getPortalBaseInfo(): Promise<PortalBaseInfo | null> {
    return this.portalSettingsService.getBaseInfo();
  }

  /**
   * Upsert portal base info
   */
  @ApiOperation({ operationId: 'upsertPortalBaseinfo' })
  @ApiOkResponse({
    description: 'The portal base info upserted.',
    type: PortalBaseInfo,
  })
  @Put('/base-info')
  upsertPortalBaseInfo(
    @Body() dto: UpsertPortalBaseInfoDto,
  ): Promise<PortalBaseInfo> {
    return this.portalSettingsService.upsertBaseInfo(dto);
  }

  /**
   * get portal menu
   */
  @ApiOperation({ operationId: 'getPortalMenu' })
  @ApiOkResponse({
    description: 'The portal menu.',
    type: PortalMenu,
  })
  @Get('/menu')
  getPortalMenu(): Promise<PortalMenu | null> {
    return this.portalSettingsService.getMenu();
  }

  /**
   * Upsert menu
   */
  @ApiOperation({ operationId: 'upsertPortalMenu' })
  @ApiOkResponse({
    description: 'The portal menu upserted.',
    type: PortalMenu,
  })
  @Put('/menu')
  upsertPortalMenu(@Body() dto: UpsertPortalMenuDto): Promise<PortalMenu> {
    return this.portalSettingsService.upsertMenu(dto);
  }

  /**
   * get portal ad
   */
  @ApiOperation({ operationId: 'getPortalAd' })
  @ApiOkResponse({
    description: 'The portal ad.',
    type: PortalAd,
  })
  @Get('/ad')
  getPortalAd(): Promise<PortalAd | null> {
    return this.portalSettingsService.getAd();
  }

  /**
   * Upsert ad
   */
  @ApiOperation({ operationId: 'upsertPortalAd' })
  @ApiOkResponse({
    description: 'The portal ad upserted.',
    type: PortalAd,
  })
  @Put('/ad')
  upsertPortalAd(@Body() dto: UpsertPortalAdDto): Promise<PortalAd> {
    return this.portalSettingsService.upsertAd(dto);
  }

  /**
   * get portal app list
   */
  @ApiOperation({ operationId: 'getPortalAppList' })
  @ApiOkResponse({
    description: 'The portal app list.',
    type: PortalAppList,
  })
  @Get('/app-list')
  getPortalAppList(): Promise<PortalAppList | null> {
    return this.portalSettingsService.getAppList();
  }

  /**
   * Upsert  app list
   */
  @ApiOperation({ operationId: 'upsertPortalAppList' })
  @ApiOkResponse({
    description: 'The portal app list upserted.',
    type: PortalAppList,
  })
  @Put('/app-list')
  upsertPortalAppList(
    @Body() dto: UpsertPortalAppListDto,
  ): Promise<PortalAppList> {
    return this.portalSettingsService.upsertAppList(dto);
  }
}
