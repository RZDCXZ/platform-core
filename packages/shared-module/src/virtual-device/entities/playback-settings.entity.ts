import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsOptional } from "class-validator";

/**
 * 播放设置
 */
@Schema({ _id: false })
export class PlaybackSettingsDoc {
  /**
   * 播放截止时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "播放截止时间",
    required: false,
  })
  stopPlayDeadline?: Date;
}
