import {
  ApiProperty,
  OmitType,
} from "@nestjs/swagger";
import { ListPresetPromptQuery } from "@repo/shared-module/preset-prompt/dto/list-preset-prompt.dto";
import { Type } from "class-transformer";
import { IsDate, IsOptional } from "class-validator";

export class PalAppListPresetPromptQuery extends OmitType(
  ListPresetPromptQuery, [
    "title",
  ] as const) {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createdAt?: Date;
}
