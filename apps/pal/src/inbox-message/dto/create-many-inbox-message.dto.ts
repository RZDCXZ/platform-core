import { PickType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { InboxMessageDoc } from "../entities/inbox-message.entity";

export class CreateInboxMessageItem extends PickType(InboxMessageDoc, [
  "uid",
  "type",
  "title",
  "subtitle",
] as const) {
  @IsNotEmpty()
  @IsMongoId()
  publishMessage: string;
}

export type CreateManyInboxMessageDto = CreateInboxMessageItem[];
