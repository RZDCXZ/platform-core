import { Type } from "class-transformer";
import { IsNumber, IsOptional } from "class-validator";

export class CharRankQuery {
  // 系列
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  series?: number[];
}
