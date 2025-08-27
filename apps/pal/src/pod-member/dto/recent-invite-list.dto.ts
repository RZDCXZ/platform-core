import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional } from "class-validator";

export class RecentInviteListQuery {
  /**
   * Pod ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @ApiProperty({ description: "Pod ID" })
  podId: string;

  /**
   * 邀请者的虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @ApiProperty({ description: "邀请者的虚拟设备 ID" })
  inviterId: string;

  /**
   * 返回数量限制
   */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @ApiPropertyOptional({ default: 20, description: "返回数量限制" })
  _limit?: number = 20;
}
