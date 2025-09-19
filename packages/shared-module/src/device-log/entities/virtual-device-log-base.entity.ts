import { ApiProperty } from "@nestjs/swagger";
import { IsJSON, IsMongoId, IsOptional } from "class-validator";

export class VirtualDeviceLogBaseDoc {
  /**
   * 虚拟设备 ID
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({
    type: String,
    description: "虚拟设备 ID",
    required: false,
  })
  virtualDeviceId?: string;

  /**
   * 设备 ID
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({
    type: String,
    description: "设备 ID",
    required: false,
  })
  gearId?: string;

  /**
   * 角色 ID
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({
    type: String,
    description: "角色 ID",
    required: false,
  })
  characterId?: string;

  /**
   * 聊天主题 ID
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({
    type: String,
    description: "聊天主题 ID",
    required: false,
  })
  chatTopicId?: string;

  /**
   * 成就 ID
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({
    type: String,
    description: "成就 ID",
    required: false,
  })
  achievementId?: string;

  /**
   * UFT ID
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({
    type: String,
    description: "UFT ID",
    required: false,
  })
  userFigurineTokenId?: string;

  /**
   * 日志详情
   */
  @IsOptional()
  @IsJSON()
  @ApiProperty({
    type: String,
    description: "日志详情",
    required: false,
  })
  payload?: string;
}
