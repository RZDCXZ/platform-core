import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { AlbumDoc } from "../entities/album.entity";

export class CreateAlbumDto extends OmitType(AlbumDoc, [
  "labels",
  "count",
] as const) {
  /**
   * 标签
   */
  @IsOptional()
  @IsMongoId({ each: true })
  labelIds?: string[];
}
