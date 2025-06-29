import {
  PartialType,
  PickType,
  IntersectionType,
  OmitType,
} from "@nestjs/swagger";

import { CreateMessageDto } from "./create-message.dto";

export class UpdateMessageDto extends IntersectionType(
  PickType(CreateMessageDto, [
    "channelConfig",
    "expiresAt",
    "publish",
  ] as const),
  PartialType(
    OmitType(CreateMessageDto, ["channelConfig", "expiresAt", "publish"]),
  ),
) {}
