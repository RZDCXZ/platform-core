import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional, ValidateNested } from "class-validator";

import {
  DateTimeRange,
  DateTimeRangeSchema,
} from "../../common/entities/datetime-range.entity";

@Schema({ _id: false })
export class PodcastSettingDoc {
  /**
   * 开放时间
   */
  @IsOptional()
  @ValidateNested()
  @Type(() => DateTimeRange)
  @Prop({ type: DateTimeRangeSchema })
  @ApiProperty({
    type: DateTimeRange,
    description: "开放时间",
    required: false,
  })
  openTime?: DateTimeRange;
}

export const PodcastSettingSchema =
  SchemaFactory.createForClass(PodcastSettingDoc);
export class PodcastSetting extends PodcastSettingDoc {}
