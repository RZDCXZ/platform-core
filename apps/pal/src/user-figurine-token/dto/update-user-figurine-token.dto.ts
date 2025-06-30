import { PartialType, PickType } from "@nestjs/swagger";

import { UserFigurineTokenDoc } from "../entities/user-figurine-token.entity";

export class UpdateUserFigurineTokenDto extends PartialType(
  PickType(UserFigurineTokenDoc, [
    "transferUnlockAt",
    "withdrawableAfter",
    "startTransferAt",
    "updateBy",
    "state",
    "nickname",
  ]),
) {}
