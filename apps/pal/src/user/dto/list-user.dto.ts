import { IntersectionType, PickType } from "@nestjs/swagger";
import { ListUserQuery } from "@repo/shared-module/user/dto/list-user.dto";
import { IsOptional, IsString } from "class-validator";

import { PalUserDoc } from "../entities/user.entity";

export class ListPalUserQuery extends IntersectionType(
  PickType(PalUserDoc, ["name"]),
  PickType(ListUserQuery, [
    "email",
    "phone",
    "registerRegion",
    "roles",
    "dialingPrefix",
    "name_like",
    "id",
    "nickname_like",
    "_sort",
    "_limit",
    "_offset",
    "_count",
  ] as const),
) {
  /**
   * 所属命名空间 模糊查询
   */
  @IsOptional()
  @IsString()
  ns_start?: string;
}
