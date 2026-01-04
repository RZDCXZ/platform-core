import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";

/**
 * 荣格理论 Jung Theory
 */
@Schema({ _id: false })
export class JungTheoryDoc {
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "外向思维",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  extraThinking!: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "内向思维",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  introThinking!: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "外向情感",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  extraFeeling!: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "内向情感",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  introFeeling!: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "外向感觉",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  extraSensing!: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "内向感觉",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  introSensing!: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "外向直觉",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  extraIntuition!: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "内向直觉",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  introIntuition!: number;

  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "计算状态",
    required: false,
  })
  calculationState?: string;
}
