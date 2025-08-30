import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { PortalAd, PortalAdSchema } from "./entities/ad.entity";
import { PortalAppLisSchema, PortalAppList } from "./entities/app.entity";
import {
  PortalBaseInfo,
  PortalBaseInfoSchema,
} from "./entities/base-info.entity";
import { PortalMenu, PortalMenuSchema } from "./entities/menu.entity";
import {
  PortalSettings,
  PortalSettingsKey,
  PortalSettingsSchema,
} from "./entities/portal-settings.entity";
import {
  PortalPushConfig,
  PortalPushConfigSchema,
} from "./entities/push-config.entity";
import { PortalSettingsController } from "./portal-settings.controller";
import { PortalSettingsService } from "./portal-settings.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: PortalSettings.name,
        schema: PortalSettingsSchema,
        discriminators: [
          {
            name: PortalBaseInfo.name,
            schema: PortalBaseInfoSchema,
            value: PortalSettingsKey.BASE_INFO,
          },
          {
            name: PortalMenu.name,
            schema: PortalMenuSchema,
            value: PortalSettingsKey.MENU,
          },
          {
            name: PortalAd.name,
            schema: PortalAdSchema,
            value: PortalSettingsKey.AD,
          },
          {
            name: PortalAppList.name,
            schema: PortalAppLisSchema,
            value: PortalSettingsKey.APP_LIST,
          },
          {
            name: PortalPushConfig.name,
            schema: PortalPushConfigSchema,
            value: PortalSettingsKey.PUSH_CONFIG,
          },
        ],
      },
    ]),
  ],
  controllers: [PortalSettingsController],
  providers: [PortalSettingsService],
  exports: [],
})
export class PortalSettingsModule {}
