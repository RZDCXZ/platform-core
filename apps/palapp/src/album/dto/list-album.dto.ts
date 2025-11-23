import { PartialType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { DigitalContentsQuery } from "src/common/digital-contents-query";

export class PalAppListAlbumQuery extends PartialType(DigitalContentsQuery) {
  /**
   * 角色 ID
   */
  @IsOptional()
  @IsMongoId()
  characterId?: string;

  /**
   * 虚拟设备 ID
   */
  @IsOptional()
  @IsMongoId()
  virtualDeviceId?: string;
}
