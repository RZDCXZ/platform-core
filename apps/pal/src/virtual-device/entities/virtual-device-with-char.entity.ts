import { OmitType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional, ValidateNested } from "class-validator";

import { Character } from "src/character";

import { VirtualDevice } from "./virtual-device.entity";

export class VirtualDeviceWithChar extends OmitType(
  VirtualDevice,
  [] as const,
) {
  @IsOptional()
  @ValidateNested()
  @Type(() => Character)
  character?: Character;
}
