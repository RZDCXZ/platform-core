import { PickType } from "@nestjs/swagger";

import { DeviceDoc } from "../entities/device.entity";

export class UpdateSalesOrderNoDto extends PickType(DeviceDoc, [
  "salesOrderNo",
] as const) {}
