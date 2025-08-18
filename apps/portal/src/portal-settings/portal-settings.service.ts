import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import {
  UpsertPortalAdDto,
  UpsertPortalAppListDto,
  UpsertPortalBaseInfoDto,
  UpsertPortalMenuDto,
  UpsertPortalPushConfigDto,
} from "./dto/upsert.dto";
import { PortalAd, PortalAdDocument } from "./entities/ad.entity";
import { PortalAppList, PortalAppListDocument } from "./entities/app.entity";
import {
  PortalBaseInfo,
  PortalBaseInfoDocument,
} from "./entities/base-info.entity";
import { PortalMenu, PortalMenuDocument } from "./entities/menu.entity";
import {
  PortalSettings,
  PortalSettingsDocument,
  PortalSettingsKey,
} from "./entities/portal-settings.entity";
import {
  PortalPushConfig,
  PortalPushConfigDocument,
} from "./entities/push-config.entity";

@Injectable()
export class PortalSettingsService {
  constructor(
    @InjectModel(PortalSettings.name)
    private readonly portalSettingsModel: Model<PortalSettingsDocument>,
    @InjectModel(PortalBaseInfo.name)
    private readonly baseInfoModel: Model<PortalBaseInfoDocument>,
    @InjectModel(PortalMenu.name)
    private readonly menuModel: Model<PortalMenuDocument>,
    @InjectModel(PortalAd.name)
    private readonly adModel: Model<PortalAdDocument>,
    @InjectModel(PortalAppList.name)
    private readonly appListModel: Model<PortalAppListDocument>,
    @InjectModel(PortalPushConfig.name)
    private readonly pushModel: Model<PortalPushConfigDocument>,
  ) {}

  getBaseInfo(): Promise<PortalBaseInfoDocument | null> {
    return this.baseInfoModel.findOne({ key: PortalSettingsKey.BASE_INFO });
  }

  upsertBaseInfo(
    dto: UpsertPortalBaseInfoDto,
  ): Promise<PortalBaseInfoDocument> {
    return this.baseInfoModel.findOneAndUpdate(
      { key: PortalSettingsKey.BASE_INFO },
      dto,
      {
        upsert: true,
        new: true,
      },
    );
  }

  getMenu(): Promise<PortalMenuDocument | null> {
    return this.menuModel.findOne({ key: PortalSettingsKey.MENU });
  }

  upsertMenu(dto: UpsertPortalMenuDto): Promise<PortalMenuDocument> {
    return this.menuModel.findOneAndUpdate(
      { key: PortalSettingsKey.MENU },
      dto,
      {
        upsert: true,
        new: true,
      },
    );
  }

  getAd(): Promise<PortalAdDocument | null> {
    return this.adModel.findOne({ key: PortalSettingsKey.AD });
  }

  upsertAd(dto: UpsertPortalAdDto): Promise<PortalAdDocument> {
    return this.adModel.findOneAndUpdate({ key: PortalSettingsKey.AD }, dto, {
      upsert: true,
      new: true,
    });
  }

  getAppList(): Promise<PortalAppListDocument | null> {
    return this.appListModel.findOne({ key: PortalSettingsKey.APP_LIST });
  }

  upsertAppList(dto: UpsertPortalAppListDto): Promise<PortalAppListDocument> {
    return this.appListModel.findOneAndUpdate(
      { key: PortalSettingsKey.APP_LIST },
      dto,
      {
        upsert: true,
        new: true,
      },
    );
  }

  getPushConfig(): Promise<PortalPushConfigDocument | null> {
    return this.pushModel.findOne({ key: PortalSettingsKey.PUSH_CONFIG });
  }

  upsertPushConfig(
    dto: UpsertPortalPushConfigDto,
  ): Promise<PortalPushConfigDocument> {
    return this.pushModel.findOneAndUpdate(
      {
        key: PortalSettingsKey.PUSH_CONFIG,
      },
      dto,
      { upsert: true, new: true },
    );
  }
}
