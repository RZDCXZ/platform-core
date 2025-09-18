import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsString } from "class-validator";

export class RedeemByCodeBaseResult {
  /**
   * 促销 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  @ApiProperty({ type: String, description: "促销 ID", required: true })
  campaigId!: string;

  /**
   * 促销名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, description: "促销名称", required: true })
  campaigName!: string;
}
