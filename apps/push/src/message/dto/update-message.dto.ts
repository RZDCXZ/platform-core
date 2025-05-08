import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { CreateMessageDto } from "./create-message.dto";
import { MessageDoc } from "../entities/message.entity";

export class UpdateMessageDto extends IntersectionType(
  PartialType(CreateMessageDto),
  PickType(MessageDoc, ["updateBy"]),
) {}
