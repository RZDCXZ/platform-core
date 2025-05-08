import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { UpdateUserDto } from "./update-user.dto";
import { QueryDto } from "../../common/query.dto";
import { getSortParams } from "../../common/sortable";
import { UserBaseDoc } from "../entities/user.entity";

const sortParams = getSortParams(UserBaseDoc);

class ListUserQueryOptional {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @ApiProperty({
    type: [String],
    description: "按id筛选",
  })
  id?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "名称 模糊查询",
  })
  name_like?: string;

  /**
   * 用户名
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "用户名",
  })
  username?: string;

  /**
   * 用户名 模糊查询
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "用户名 模糊查询",
  })
  username_like?: string;

  /**
   * 昵称 模糊查询
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "昵称 模糊查询",
  })
  nickname_like?: string;

  /**
   * 所属命名空间的 ns 本级查询
   */
  @IsOptional()
  @IsString({ each: true })
  @ApiProperty({
    description: "ns",
    type: [String],
  })
  ns?: string[];

  /**
   * 所属命名空间的 scope 子集查询
   */
  @IsOptional()
  @IsString({ each: true })
  @ApiProperty({
    description: "ns scope",
    type: [String],
  })
  ns_scope?: string[];

  /**
   * 所属 scope 查询
   */
  @IsOptional()
  @IsString({ each: true })
  @ApiProperty({
    description: "scope",
    type: [String],
  })
  scope?: string[];

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    enum: sortParams,
    type: String,
    description: "排序参数",
  })
  _sort?: (typeof sortParams)[number];
}

export class ListUserQuery extends IntersectionType(
  PickType(UpdateUserDto, [
    "email",
    "phone",
    "registerRegion",
    "roles",
    "dialingPrefix",
  ] as const),
  PartialType(ListUserQueryOptional),
  OmitType(QueryDto, ["_sort"]),
) {}
