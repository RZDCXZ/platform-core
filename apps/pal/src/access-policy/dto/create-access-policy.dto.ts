import { OmitType } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { AccessPolicyDoc } from "../entities/access-policy.entity";

export class CreateAccessPolicyDto extends OmitType(AccessPolicyDoc, [
  "title",
  "displayName",
  "filters",
] as const) {
  /**
   * 显示名称
   */
  @IsOptional()
  @IsString()
  displayName?: string;

  /**
   * 标题
   */
  @IsOptional()
  @IsString()
  title?: string;
}
