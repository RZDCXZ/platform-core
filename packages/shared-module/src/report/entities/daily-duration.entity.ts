import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsNumber, Min } from "class-validator";

@Schema({ _id: false })
export class DailyDurationDoc {
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "日期",
    required: true,
  })
  date!: Date;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "时长(分钟)",
    required: true,
  })
  minutes!: number;
}

export const DailyDurationSchema =
  SchemaFactory.createForClass(DailyDurationDoc);
export class DailyDuration extends DailyDurationDoc {}
