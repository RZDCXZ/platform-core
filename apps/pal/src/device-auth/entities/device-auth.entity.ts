import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class DeviceAuth {
  /**
   * 为 Token 的 sub 字段
   */
  @IsNotEmpty()
  @IsString()
  keyId: string;

  /**
   * 为设备获取 Token 用的 Key
   */
  @IsNotEmpty()
  @IsString()
  key: string;

  /**
   * 为设备连接 MQTT 服务器使用的 Token，格式为 JWT
   */
  @IsNotEmpty()
  @IsString()
  token: string;

  /**
   * token 过期时间
   *
   * unix 时间戳，单位秒
   */
  @IsNotEmpty()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  expiryUnixSec: number;
}
