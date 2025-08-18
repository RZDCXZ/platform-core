import { PortalAdDoc } from "../entities/ad.entity";
import { PortalAppListDoc } from "../entities/app.entity";
import { PortalBaseInfoDoc } from "../entities/base-info.entity";
import { PortalMenuDoc } from "../entities/menu.entity";
import { PortalPushConfigDoc } from "../entities/push-config.entity";

export class UpsertPortalBaseInfoDto extends PortalBaseInfoDoc {}

export class UpsertPortalMenuDto extends PortalMenuDoc {}

export class UpsertPortalAdDto extends PortalAdDoc {}

export class UpsertPortalAppListDto extends PortalAppListDoc {}

export class UpsertPortalPushConfigDto extends PortalPushConfigDoc {}
