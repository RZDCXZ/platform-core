import { ApiProperty } from "@nestjs/swagger";

export class DeviceProvistionResult {
  @ApiProperty({ description: "设备SN" })
  sn: string;

  @ApiProperty({ description: "设备EID" })
  eid: string;
}
