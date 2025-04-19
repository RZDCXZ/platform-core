import { OmitType } from "@nestjs/swagger";

import { GearDoc } from "../entities/gear.entity";

export class CreateGearDto extends OmitType(GearDoc, [
  "projectId",
  "createBy",
  "updateBy",
]) {}
