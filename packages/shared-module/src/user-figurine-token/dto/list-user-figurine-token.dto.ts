import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBooleanString,
  IsDate,
  IsMongoId,
  IsOptional,
} from "class-validator";

export class ListUserFigurineTokenBaseQuery {
  /**
   * 是否在交易状态
   */
  @ApiProperty({
    type: Boolean,
    required: false,
    description: "是否在交易状态",
  })
  @IsOptional()
  @IsBooleanString()
  transferringTo_exists?: boolean;

  /**
   * 角色ID
   */
  @ApiProperty({
    type: String,
    required: false,
    description: "角色ID",
  })
  @IsOptional()
  @IsMongoId()
  characterId?: string;

  /**
   * 解除锁定时间大于等于该时间
   */
  @ApiProperty({
    type: Date,
    required: false,
    description: "解除锁定时间大于等于该时间",
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "transferUnlockAt_gte"?: Date;

  /**
   * 解除锁定时间大于该时间
   */
  @ApiProperty({
    type: Date,
    required: false,
    description: "解除锁定时间大于该时间",
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "transferUnlockAt_gt"?: Date;

  /**
   * 解除锁定时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    required: false,
    description: "解除锁定时间小于该时间",
  })
  "transferUnlockAt_lt"?: Date;

  /**
   * 解除锁定时间小于等于该时间
   */
  @ApiProperty({
    type: Date,
    required: false,
    description: "解除锁定时间小于等于该时间",
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "transferUnlockAt_lte"?: Date;

  /**
   * 可撤销转移时间大于等于该时间
   */
  @ApiProperty({
    type: Date,
    required: false,
    description: "可撤销转移时间大于等于该时间",
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "withdrawableAfter_gte"?: Date;

  /**
   * 可撤销转移时间大于该时间
   */
  @ApiProperty({
    type: Date,
    required: false,
    description: "可撤销转移时间大于该时间",
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "withdrawableAfter_gt"?: Date;

  /**
   * 可撤销转移时间小于该时间
   */
  @ApiProperty({
    type: Date,
    required: false,
    description: "可撤销转移时间小于该时间",
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "withdrawableAfter_lt"?: Date;

  /**
   * 可撤销转移时间小于等于该时间
   */
  @ApiProperty({
    type: Date,
    required: false,
    description: "可撤销转移时间小于等于该时间",
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "withdrawableAfter_lte"?: Date;
}
