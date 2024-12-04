import { CharacterType } from '@haivivi-platform/pal-sdk-ts';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export const CharacterTypeEnum: { [K in CharacterType]: K } = {
  IP: 'IP',
  PRESET: 'PRESET',
};

export class PalInfoVirtualDevice {
  /**
   * 虚拟设备绑定的角色类型
   */
  @IsNotEmpty()
  @IsEnum(CharacterTypeEnum)
  @ApiProperty({ enum: CharacterTypeEnum, enumName: 'CharacterType' })
  characterType: CharacterType;

  /**
   * 虚拟设备绑定的角色名称
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  characterName: string;

  /**
   * 虚拟设备的设备绑定时间
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  bindAt?: string;

  /**
   * 虚拟设备的创建时间
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  createAt?: string;

  /**
   * 虚拟设备的更新时间
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  updateAt?: string;

  /**
   * 是否设置儿童信息
   */
  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty()
  hasKidInfo: boolean;

  /**
   * 声音作者
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  voicer: string;

  /**
   * 预设提示词数量
   */
  @IsNotEmpty()
  @IsNumber()
  @ApiProperty()
  presetPromptsNum: number;

  /**
   * 是否有自定义提示词
   */
  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty()
  hasPrompt: boolean;
}
