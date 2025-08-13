import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  ValidateNested,
} from "class-validator";

import {
  DateTimeRange,
  DateTimeRangeSchema,
} from "../../common/entities/datetime-range.entity";

/**
 * 泡泡屋设置
 */
@Schema({ _id: false })
export class PodSettingDoc {
  /**
   * 成员加入泡泡屋时是否需要群主审核
   */
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "成员加入泡泡屋时是否需要群主审核",
    required: true,
  })
  requireApproval!: boolean;

  /**
   * 开放时间，运行聊天的时间区间
   */
  @IsOptional()
  @ValidateNested()
  @Type(() => DateTimeRange)
  @Prop({ type: DateTimeRangeSchema })
  @ApiProperty({
    type: DateTimeRange,
    description: "开放时间，运行聊天的时间区间",
    required: false,
  })
  openTime?: DateTimeRange;
}

export const PodSettingSchema = SchemaFactory.createForClass(PodSettingDoc);
export class PodSetting extends PodSettingDoc {}
