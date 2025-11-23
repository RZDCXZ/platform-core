import { Character } from "@haivivi/pal-sdk-ts-fetch";
import {
  DeviceGenRecord,
  DeviceMfr,
  DeviceSeller,
  DeviceSeries,
  Product,
  Reseller,
} from "@haivivi/pms-sdk-ts-fetch";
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
  reseller?: Reseller;

  @IsOptional()
  @ApiProperty()
  deviceSeller?: DeviceSeller;

  @IsOptional()
  @ApiProperty()
  deviceMfr?: DeviceMfr;

  @IsOptional()
  @ApiProperty()
  deviceGenRecord?: DeviceGenRecord;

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
