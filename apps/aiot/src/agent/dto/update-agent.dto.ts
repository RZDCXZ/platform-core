import { Prop } from "@nestjs/mongoose";
import { Type } from "class-transformer";
import { IsDate, IsOptional, IsString } from "class-validator";

export class UpdateAgentDto {
  /**
   * 更新时间小于改时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  updateAt_lte?: Date;

  /**
   * 自定义数据
   */
  @IsOptional()
  @IsString()
  @Prop()
  data?: string;
}
