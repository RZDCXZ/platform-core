import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty, IsMongoId } from "class-validator";

import { UserFigurineTokenDoc } from "../entities/user-figurine-token.entity";

export class CreateUserFigurineTokenDto extends OmitType(UserFigurineTokenDoc, [
  "figurine",
  "figurineCard",
  "obtainAt",
  "transferringTo",
  "startTransferAt",
  "withdrawableAfter",
  "transferUnlockAt",
  "state",
] as const) {
  /**
   * 小塑像资源 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  figurineId: string;
}
