import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { ReportDoc } from "../entities/report.entity";

export class CreateReportDto extends OmitType(ReportDoc, [
  "uid",
  "virtualDevice",
  "userScope",
] as const) {
  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId: string;
}
