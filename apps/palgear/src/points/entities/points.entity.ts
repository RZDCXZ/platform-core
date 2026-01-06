import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";

export class PointRecord {
  @ApiProperty({
    description: "积分变动标题",
    example: "打卡获取",
  })
  title: string;

  @ApiProperty({
    description: "积分变动数量（正数为增加，负数为减少）",
    example: 5,
  })
  amount: number;
}

export class PointsResult {
  @ApiProperty({
    description: "当前总积分",
    example: 100,
  })
  total: number;

  @ApiProperty({
    description: "积分明细列表",
    type: [PointRecord],
  })
  @Type(() => PointRecord)
  list: PointRecord[];
}

export class PointsConsumeResult {
  @ApiProperty({
    description: "当前总积分",
    example: 100,
  })
  total: number;

  @ApiProperty({
    description: "积分是否不足",
    example: false,
  })
  insufficient?: boolean;
}

