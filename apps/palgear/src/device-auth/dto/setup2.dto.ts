import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class Setup2Request {
  /*
   * 口令
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    description: "口令",
    required: false,
  })
  token?: string;

  /*
   * 虚拟设备 ID
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    description: "虚拟设备 ID",
    required: false,
  })
  vid?: string;

  /*
   * 设备 SN
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: "设备 SN" })
  sn!: string;

  /*
   * 时间戳
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: "时间戳" })
  timestampMilli!: string;
}

export class Setup2Response {
  /*
   * KEY ID
   */
  @ApiProperty({ description: "KEY ID" })
  keyId!: string;

  /*
   * KEY
   */
  @ApiProperty({ description: "KEY" })
  key!: string;

  /*
   * 口令
   */
  @ApiProperty({ description: "口令" })
  token!: string;

  /*
   * 过期时间
   */
  @ApiProperty({ description: "过期时间" })
  expiryUnixSec!: number;

  /*
   * MQTT 地址
   */
  @ApiProperty({ description: "MQTT 地址" })
  mqttEndpoint!: string;

  /*
   * MQTT Scope
   */
  @ApiProperty({ description: "MQTT Scope" })
  mqttScope!: string;
}
