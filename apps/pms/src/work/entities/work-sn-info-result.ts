import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class WorkSnInfoResult {
  /**
   * 查询到的设备 SN 编码
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  sn: string;

  /**
   * 系列/模型 编码
   */
  @IsNotEmpty()
  @IsNumber()
  @ApiProperty()
  seriesNo: number;

  /**
   * 制造商编码
   */
  @IsNotEmpty()
  @IsNumber()
  @ApiProperty()
  mfrNo: number;

  /**
   * 销售渠道编码
   */
  @IsNotEmpty()
  @IsNumber()
  @ApiProperty()
  sellerNo: number;

  /**
   * 年份
   */
  @IsNotEmpty()
  @IsNumber()
  @ApiProperty()
  year: number;

  /**
   * 周次
   */
  @IsNotEmpty()
  @IsNumber()
  @ApiProperty()
  week: number;
}
