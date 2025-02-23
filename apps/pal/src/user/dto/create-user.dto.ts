import { CreateUserDto } from '@repo/shared-module/user/dto/create-user.dto';
import { IsOptional, IsString } from 'class-validator';

export class CreatePalUserDto extends CreateUserDto {
  /**
   * 姓名
   */
  @IsOptional()
  @IsString()
  name?: string;

  /**
   * 密码
   */
  @IsOptional()
  @IsString()
  password?: string;
}
