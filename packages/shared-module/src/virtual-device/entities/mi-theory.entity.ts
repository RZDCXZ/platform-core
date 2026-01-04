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
 * 数值 多元智能理论（multiple intelligence theory）
 */
@Schema({ _id: false })
export class MITheoryDoc {
  /**
   * 语言智能（Linguistic Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "语言智能（Linguistic Intelligence）",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  linguistic!: number;

  /**
   * 逻辑-数学智能（Logical-Mathematical Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "逻辑-数学智能（Logical-Mathematical Intelligence）",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  logical!: number;

  /**
   * 空间智能（Spatial Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "空间智能（Spatial Intelligence）",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  spatial!: number;

  /**
   * 身体-动觉智能（Bodily-Kinesthetic Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "身体-动觉智能（Bodily-Kinesthetic Intelligence）",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  kinesthetic!: number;

  /**
   * 音乐智能（Musical Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "音乐智能（Musical Intelligence）",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  musical!: number;

  /**
   * 人际智能（Interpersonal Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "人际智能（Interpersonal Intelligence）",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  interpersonal!: number;

  /**
   * 内省智能（Intrapersonal Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "内省智能（Intrapersonal Intelligence）",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  introspective!: number;

  /**
   * 自然观察智能（Naturalistic Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "自然观察智能（Naturalistic Intelligence）",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  naturalistic!: number;

  /**
   * 存在智能（Existential Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "存在智能（Existential Intelligence）",
    required: true,
    minimum: 0,
    maximum: 1,
  })
  existential!: number;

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
