import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class PalInfoUser {
  /**
   * 用户注册时间
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  createAt?: string;

  /**
   * 手机号
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  phone?: string;

  /**
   * 手机区号
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  dialingPrefix?: string;

  /**
   * 玩具总数
   */
  @IsNotEmpty()
  @ApiProperty()
  vdTtl: number;

  /**
   * 设备总数
   */
  @IsNotEmpty()
  @ApiProperty()
  deviceTtl: number;

  /**
   * GTM 标签
   */
  @IsNotEmpty()
  @IsArray()
  @ApiProperty({ type: [String] })
  gtmLabels: string[];

  /**
   * 会员有效期
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  expireAt?: string;

  /**
   * 注册 IP
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  registerIp?: string;

  /**
   * 实名人证是否通过
   */
  @IsOptional()
  @IsBoolean()
  @ApiProperty({ required: false })
  idVerified?: boolean;
}
