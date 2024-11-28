import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshTokenDto {
  /**
   * 授权 key
   */
  @IsNotEmpty()
  @IsString()
  key: string;
}
