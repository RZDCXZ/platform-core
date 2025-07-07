import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsNotEmpty, IsString } from "class-validator";

/**
 * Provision device DTO
 */
export class ProvisionDeviceDto {
  @ApiProperty({
    description: "IMEI array for device provision",
    type: [String],
    example: ["123456789012345", "123456789012346"],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  imei: string[];
}

/**
 * Provision device result
 */
export class ProvisionDeviceResult {
  @ApiProperty({
    description: "Device serial number",
    example: "TEST987654321",
  })
  sn: string;

  @ApiProperty({
    description: "Device EID",
    example: "TEST002DEVICE002",
  })
  eid: string;

  @ApiProperty({
    description: "MIIT license numbers matching the IMEI array",
    type: [String],
    example: ["02-A999-888777", "02-A999-888778"],
  })
  miitLicenses: string[];
}
