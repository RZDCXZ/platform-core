import { OmitType } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { ResourcePolicyDoc } from "../entities/resource-policy.entity";

export class CreateResourcePolicyDto extends OmitType(ResourcePolicyDoc, [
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
