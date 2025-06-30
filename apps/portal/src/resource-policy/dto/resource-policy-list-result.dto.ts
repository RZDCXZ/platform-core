import { Character } from "@haivivi/pal-sdk-ts-fetch";
import { Device, DeviceSeries, Product } from "@haivivi/pms-sdk-ts-fetch";
import { ApiProperty } from "@nestjs/swagger";
import { IsOptional } from "class-validator";

import { ResourcePolicyDoc } from "../entities/resource-policy.entity";

export class ResourcePolicyListResult extends ResourcePolicyDoc {
  @IsOptional()
  @ApiProperty()
  character?: Character;

  @IsOptional()
  @ApiProperty()
  deviceSeries?: DeviceSeries;

  @IsOptional()
  @ApiProperty()
  product?: Product;

  @IsOptional()
  @ApiProperty()
  device?: Device;

  @IsOptional()
  @ApiProperty()
  id?: string;

  @IsOptional()
  @ApiProperty()
  createAt?: Date;

  @IsOptional()
  @ApiProperty()
  updateAt?: Date;
}
