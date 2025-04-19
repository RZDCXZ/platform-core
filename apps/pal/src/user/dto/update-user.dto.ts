import { PartialType } from "@nestjs/swagger";

import { CreatePalUserDto } from "./create-user.dto";

export class UpdatePalUserDto extends PartialType(CreatePalUserDto) {}
