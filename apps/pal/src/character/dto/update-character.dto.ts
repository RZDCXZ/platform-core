import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { CreateCharacterDto } from './create-character.dto';

export class UpdateCharacterDto extends PartialType(CreateCharacterDto) {
  /**
   * 设计者姓名
   */
  @IsOptional()
  @IsString()
  'designer.name'?: string;

  /**
   * 设计者头像
   */
  @IsOptional()
  @IsString()
  'designer.avatar'?: string;

  /**
   * 动画作者姓名
   */
  @IsOptional()
  @IsString()
  'animator.name'?: string;

  /**
   * 动画作者头像
   */
  @IsOptional()
  @IsString()
  'animator.avatar'?: string;
}
