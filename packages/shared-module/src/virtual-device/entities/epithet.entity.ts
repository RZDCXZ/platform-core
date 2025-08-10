import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

/**
 * 称号
 */
@Schema({ _id: false })
export class EpithetDoc {
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "标题",
    required: false,
  })
  title?: string;

  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "描述",
    required: false,
  })
  description?: string;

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
