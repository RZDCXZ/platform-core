import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class CharacterPrompts {
  /**
   * 欢迎语提示词
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "欢迎语提示词",
    required: false,
  })
  hello?: string;

  /**
   * 卡克兑换成功提示词
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "卡克兑换成功提示词",
    required: false,
  })
  redeem?: string;

  /**
   * 摇一摇唤醒提示词
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "摇一摇唤醒提示词",
    required: false,
  })
  wakeUp?: string;

  /**
   * 电量低提示词
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "电量低提示词",
    required: false,
  })
  lowBattery?: string;
}
